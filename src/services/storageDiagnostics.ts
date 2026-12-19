import firebaseConfig from '../../firebase-applet-config.json';
import { auth } from './googleAuth';
import { safeLog } from '../utils/safeLogger';

export type StorageFailureDiagnosis =
  | 'bucket_not_found'
  | 'storage_unauthorized'
  | 'unauthenticated'
  | 'quota_exceeded'
  | 'canceled'
  | 'network_or_cors'
  | 'unknown_storage_error';

export interface StorageFailureDiagnosticRecord {
  stage: string;
  projectId: string;
  bucketName: string;
  uploadPath: string;
  requestUrl: string;
  mimeType: string;
  fileSize: number;
  authState: 'authenticated_firebase' | 'anonymous_firebase' | 'unauthenticated';
  firebaseErrorCode: string;
  httpStatus: number | null;
  serverResponseBody: string;
  diagnosis: StorageFailureDiagnosis;
  userMessage: string;
  timestamp: string;
}

const MAX_RECENT_DIAGNOSTICS = 20;
const recentDiagnostics: StorageFailureDiagnosticRecord[] = [];
const bucketProbeCache = new Map<
  string,
  { status: number | null; body: string; bucketMissing: boolean; checkedAt: number }
>();
const BUCKET_PROBE_TTL_MS = 60_000;

export function redactSensitiveUrl(rawUrl: string): string {
  if (!rawUrl) return '';
  return rawUrl
    .replace(/([?&](?:key|token|access_token|id_token|upload_id|signature|X-Goog-Signature)=)[^&]+/gi, '$1[REDACTED]')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]');
}

export function resolveSafeImageMime(fileOrBlob: Blob, fileName?: string): string {
  const raw = String(fileOrBlob?.type || '').split(';')[0].trim().toLowerCase();
  if (raw.startsWith('image/')) return raw;
  const lowerName = String(fileName || (fileOrBlob instanceof File ? fileOrBlob.name : '')).toLowerCase();
  if (lowerName.endsWith('.png')) return 'image/png';
  if (lowerName.endsWith('.webp')) return 'image/webp';
  if (lowerName.endsWith('.gif')) return 'image/gif';
  if (lowerName.endsWith('.heic')) return 'image/heic';
  if (lowerName.endsWith('.heif')) return 'image/heif';
  return 'image/jpeg';
}

export function getRecentStorageDiagnostics(): StorageFailureDiagnosticRecord[] {
  return [...recentDiagnostics];
}

async function probeBucketExistence(bucketName: string): Promise<{
  status: number | null;
  body: string;
  bucketMissing: boolean;
}> {
  if (!bucketName || typeof fetch !== 'function') {
    return { status: null, body: '', bucketMissing: false };
  }
  const cached = bucketProbeCache.get(bucketName);
  if (cached && Date.now() - cached.checkedAt < BUCKET_PROBE_TTL_MS) {
    return { status: cached.status, body: cached.body, bucketMissing: cached.bucketMissing };
  }

  const probeUrl = `https://storage.googleapis.com/storage/v1/b/${encodeURIComponent(bucketName)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const resp = await fetch(probeUrl, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    });
    const text = (await resp.text().catch(() => '')).slice(0, 600);
    const bucketMissing =
      resp.status === 404 && /does not exist|notFound|not found/i.test(text);
    const entry = { status: resp.status, body: text, bucketMissing, checkedAt: Date.now() };
    bucketProbeCache.set(bucketName, entry);
    return { status: entry.status, body: entry.body, bucketMissing: entry.bucketMissing };
  } catch (err: any) {
    const msg = String(err?.message || 'network_error').slice(0, 200);
    return { status: 0, body: msg, bucketMissing: false };
  } finally {
    clearTimeout(timer);
  }
}

export function buildStorageUploadUrlForLog(bucketName: string, uploadPath: string): string {
  const safeBucket = encodeURIComponent(bucketName || 'unknown-bucket');
  const safePath = encodeURIComponent(uploadPath || '');
  return redactSensitiveUrl(
    `https://firebasestorage.googleapis.com/v0/b/${safeBucket}/o?uploadType=resumable&name=${safePath}`
  );
}

export function decorateStorageError(
  originalErr: any,
  record: StorageFailureDiagnosticRecord
): Error {
  const err = new Error(record.userMessage) as Error & {
    code?: string;
    diagnosis?: StorageFailureDiagnosis;
    httpStatus?: number | null;
    diagnostic?: StorageFailureDiagnosticRecord;
  };
  err.code = record.firebaseErrorCode || originalErr?.code;
  err.diagnosis = record.diagnosis;
  err.httpStatus = record.httpStatus;
  err.diagnostic = record;
  return err;
}

export async function diagnoseFirebaseStorageFailure(params: {
  err: any;
  stage: string;
  uploadPath: string;
  mimeType: string;
  fileSize: number;
  bucketName?: string;
}): Promise<StorageFailureDiagnosticRecord> {
  const bucketName = String(
    params.bucketName || firebaseConfig.storageBucket || ''
  ).trim();
  const projectId = String(firebaseConfig.projectId || '').trim();
  const code = String(params.err?.code || 'unknown').toLowerCase();
  const sdkServerResponse = String(
    params.err?.customData?.serverResponse || ''
  ).slice(0, 600);
  const currentUser = auth?.currentUser ?? null;
  const authState: StorageFailureDiagnosticRecord['authState'] = !currentUser
    ? 'unauthenticated'
    : currentUser.isAnonymous
      ? 'anonymous_firebase'
      : 'authenticated_firebase';

  let httpStatus: number | null = null;
  let serverResponseBody = sdkServerResponse;
  let diagnosis: StorageFailureDiagnosis = 'unknown_storage_error';
  let userMessage =
    params.err?.message ||
    'Cloud Storage upload failed. Please check Firebase Storage configuration.';

  if (code === 'storage/canceled') {
    diagnosis = 'canceled';
    userMessage = 'Upload cancelled.';
  } else if (code === 'storage/unauthenticated') {
    diagnosis = 'unauthenticated';
    httpStatus = 401;
    userMessage = 'Session authentication expired or missing. Please sign in and try again.';
  } else if (code === 'storage/unauthorized') {
    diagnosis = 'storage_unauthorized';
    httpStatus = 403;
    userMessage = 'Firebase Storage permission denied by security rules for this account or path.';
  } else if (code === 'storage/quota-exceeded') {
    diagnosis = 'quota_exceeded';
    userMessage = 'Firebase Storage quota exceeded.';
  } else if (code === 'storage/retry-limit-exceeded') {
    diagnosis = 'network_or_cors';
    userMessage = 'Network interrupted during upload. Check your internet connection and retry.';
  } else if (code === 'storage/unknown' || code === 'storage/bucket-not-found') {
    const probe = await probeBucketExistence(bucketName);
    httpStatus = probe.status;
    if (!serverResponseBody && probe.body) {
      serverResponseBody = probe.body;
    }
    if (code === 'storage/bucket-not-found' || probe.bucketMissing) {
      diagnosis = 'bucket_not_found';
      userMessage = `Firebase Storage bucket "${bucketName}" does not exist yet (HTTP 404). Open Firebase Console → Storage for project "${projectId}" and click "Get started" to create the default bucket.`;
    } else if (probe.status === 0) {
      diagnosis = 'network_or_cors';
      userMessage = 'Unable to reach Firebase Storage (network or CORS restriction).';
    } else if (probe.status === 403) {
      diagnosis = 'storage_unauthorized';
      userMessage = `Firebase Storage rejected access (HTTP 403) for bucket "${bucketName}". Check billing, API enablement, and Storage rules.`;
    } else {
      diagnosis = 'unknown_storage_error';
      userMessage = `Firebase Storage upload failed (${code}${httpStatus ? `, HTTP ${httpStatus}` : ''}) on bucket "${bucketName}".`;
    }
  }

  const record: StorageFailureDiagnosticRecord = {
    stage: params.stage,
    projectId,
    bucketName,
    uploadPath: params.uploadPath,
    requestUrl: buildStorageUploadUrlForLog(bucketName, params.uploadPath),
    mimeType: params.mimeType,
    fileSize: params.fileSize,
    authState,
    firebaseErrorCode: code,
    httpStatus,
    serverResponseBody: redactSensitiveUrl(serverResponseBody),
    diagnosis,
    userMessage,
    timestamp: new Date().toISOString(),
  };

  recentDiagnostics.unshift(record);
  if (recentDiagnostics.length > MAX_RECENT_DIAGNOSTICS) {
    recentDiagnostics.length = MAX_RECENT_DIAGNOSTICS;
  }

  safeLog('Upload', 'error', 'Firebase Storage failure diagnosed', {
    stage: record.stage,
    projectId: record.projectId,
    bucketName: record.bucketName,
    uploadPath: record.uploadPath,
    requestUrl: record.requestUrl,
    mimeType: record.mimeType,
    fileSize: record.fileSize,
    authState: record.authState,
    firebaseErrorCode: record.firebaseErrorCode,
    httpStatus: record.httpStatus,
    diagnosis: record.diagnosis,
    serverResponseBody: record.serverResponseBody.slice(0, 300),
  });

  return record;
}

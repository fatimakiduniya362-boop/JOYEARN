/**
 * JoyEarn Cloudflare-Native Social, Media, Auth & Notifications API
 *
 * Designed exclusively for Cloudflare Workers + D1 + private R2 + Queues.
 * - Zero Firebase dependencies.
 * - Zero R2 access keys or provider secrets exposed to clients.
 * - Server-verified HMAC-SHA256 signed guest sessions (never trusts client UIDs).
 * - Owner-scoped private R2 keys with Range (206) streaming and visibility enforcement.
 * - Idempotent publishing and Queue-backed notification jobs.
 */

export interface CfD1PreparedStatement {
  bind(...values: unknown[]): CfD1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  run(): Promise<{ success: boolean; meta?: { changes?: number } }>;
  all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
}

export interface CfD1Database {
  prepare(query: string): CfD1PreparedStatement;
  batch?(statements: CfD1PreparedStatement[]): Promise<unknown[]>;
}

export interface CfR2ObjectBody {
  key: string;
  size: number;
  httpMetadata?: { contentType?: string; cacheControl?: string };
  body: ReadableStream | Uint8Array | ArrayBuffer;
  arrayBuffer(): Promise<ArrayBuffer>;
}

export interface CfR2UploadedPart {
  partNumber: number;
  etag: string;
}

export interface CfR2MultipartUpload {
  uploadId: string;
  uploadPart(partNumber: number, value: ArrayBuffer | Uint8Array): Promise<CfR2UploadedPart>;
  complete(parts: CfR2UploadedPart[]): Promise<{ key: string; size?: number }>;
  abort(): Promise<void>;
}

export interface CfR2Bucket {
  put(
    key: string,
    value: ArrayBuffer | Uint8Array | ReadableStream | string,
    options?: { httpMetadata?: { contentType?: string; cacheControl?: string } }
  ): Promise<{ key: string; size?: number } | null>;
  get(
    key: string,
    options?: { range?: { offset: number; length: number } }
  ): Promise<CfR2ObjectBody | null>;
  delete(keys: string | string[]): Promise<void>;
  createMultipartUpload?(
    key: string,
    options?: { httpMetadata?: { contentType?: string; cacheControl?: string } }
  ): Promise<CfR2MultipartUpload>;
  resumeMultipartUpload?(key: string, uploadId: string): CfR2MultipartUpload;
}

export interface CfQueueBinding {
  send(message: unknown): Promise<void>;
}

export interface CloudflareSocialEnv {
  JOYEARN_DB?: CfD1Database;
  JOYEARN_MEDIA?: CfR2Bucket;
  NOTIFICATION_QUEUE?: CfQueueBinding;
  SESSION_HMAC_SECRET?: string;
  ADMIN_EMAIL?: string;
  // Optional provider-agnostic push secrets (server-only, never sent to client)
  ONESIGNAL_APP_ID?: string;
  ONESIGNAL_REST_API_KEY?: string;
  PUSH_WEBHOOK_URL?: string;
  PUSH_WEBHOOK_SECRET?: string;
  NTFY_TOPIC_URL?: string;
  // Keeps Firebase as wallet/withdrawal source of truth unless explicitly set to 'true'
  D1_WALLET_ENABLED?: string;
  // Server-only Cloudinary credentials (never exposed to clients)
  CLOUDINARY_CLOUD_NAME?: string;
  CLOUDINARY_API_KEY?: string;
  CLOUDINARY_API_SECRET?: string;
}

export interface CfVerifiedCaller {
  uid: string;
  name: string;
  photoURL: string;
  isGuest: boolean;
  isAdmin: boolean;
  iat: number;
  exp: number;
}

export interface CfNotificationJob {
  kind: 'single' | 'new_post_broadcast' | 'announcement_broadcast';
  notification?: {
    targetUid: string;
    actorUid: string;
    actorName: string;
    type: string;
    category: string;
    title: string;
    message: string;
    postId?: string;
    commentId?: string;
    targetType?: string;
    targetId?: string;
    idempotencyKey: string;
  };
  post?: {
    id: string;
    uid: string;
    creatorName: string;
    title: string;
    mediaKind: 'video' | 'photo' | 'carousel' | 'audio';
  };
  announcement?: {
    id: string;
    actorUid: string;
    title: string;
    message: string;
    type: string;
  };
}

const SESSION_COOKIE_NAME = 'joyearn_guest_sid';
const SESSION_TTL_SEC = 60 * 60 * 24 * 30; // 30 days
const SAFE_ID_REGEX = /^[A-Za-z0-9_-]{4,120}$/;

const MAX_VIDEO_BYTES = 150 * 1024 * 1024;
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_AUDIO_BYTES = 25 * 1024 * 1024;

const ALLOWED_MEDIA_MIMES: Record<string, { kind: 'video' | 'image' | 'audio'; ext: string; maxBytes: number }> = {
  'video/mp4': { kind: 'video', ext: 'mp4', maxBytes: MAX_VIDEO_BYTES },
  'video/quicktime': { kind: 'video', ext: 'mov', maxBytes: MAX_VIDEO_BYTES },
  'video/webm': { kind: 'video', ext: 'webm', maxBytes: MAX_VIDEO_BYTES },
  'video/3gpp': { kind: 'video', ext: '3gp', maxBytes: MAX_VIDEO_BYTES },
  'video/x-m4v': { kind: 'video', ext: 'm4v', maxBytes: MAX_VIDEO_BYTES },
  'image/jpeg': { kind: 'image', ext: 'jpg', maxBytes: MAX_IMAGE_BYTES },
  'image/jpg': { kind: 'image', ext: 'jpg', maxBytes: MAX_IMAGE_BYTES },
  'image/png': { kind: 'image', ext: 'png', maxBytes: MAX_IMAGE_BYTES },
  'image/webp': { kind: 'image', ext: 'webp', maxBytes: MAX_IMAGE_BYTES },
  'image/gif': { kind: 'image', ext: 'gif', maxBytes: MAX_IMAGE_BYTES },
  'image/heic': { kind: 'image', ext: 'heic', maxBytes: MAX_IMAGE_BYTES },
  'image/heif': { kind: 'image', ext: 'heif', maxBytes: MAX_IMAGE_BYTES },
  'audio/mpeg': { kind: 'audio', ext: 'mp3', maxBytes: MAX_AUDIO_BYTES },
  'audio/mp3': { kind: 'audio', ext: 'mp3', maxBytes: MAX_AUDIO_BYTES },
  'audio/mp4': { kind: 'audio', ext: 'm4a', maxBytes: MAX_AUDIO_BYTES },
  'audio/x-m4a': { kind: 'audio', ext: 'm4a', maxBytes: MAX_AUDIO_BYTES },
  'audio/wav': { kind: 'audio', ext: 'wav', maxBytes: MAX_AUDIO_BYTES },
  'audio/x-wav': { kind: 'audio', ext: 'wav', maxBytes: MAX_AUDIO_BYTES },
  'audio/ogg': { kind: 'audio', ext: 'ogg', maxBytes: MAX_AUDIO_BYTES },
  'audio/aac': { kind: 'audio', ext: 'aac', maxBytes: MAX_AUDIO_BYTES },
  'audio/webm': { kind: 'audio', ext: 'webm', maxBytes: MAX_AUDIO_BYTES },
};

const VALID_CATEGORIES = new Set([
  'cooking',
  'gardening',
  'home and family',
  'health',
  'nature',
  'learning',
  'travel',
  'funny and wholesome',
  'other',
]);

const BLOCKED_SAFETY_TERMS = [
  'porn', 'xxx', 'nude', 'nudity', 'sex video', 'onlyfans', 'casino', 'gambling', 'betting', 'malware', 'phishing',
];

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64u: string): Uint8Array {
  const padded = b64u.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (b64u.length % 4)) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

function getSigningSecret(env: CloudflareSocialEnv): string {
  // Secret MUST be set in production via `wrangler secret put SESSION_HMAC_SECRET`.
  // Local ephemeral fallback keeps unit/dev isolates working without crashing.
  if (env.SESSION_HMAC_SECRET && env.SESSION_HMAC_SECRET.trim().length >= 16) {
    return env.SESSION_HMAC_SECRET.trim();
  }
  return 'joyearn_local_dev_hmac_secret_do_not_use_in_prod';
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return globalThis.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export async function signGuestSessionToken(
  payload: Omit<CfVerifiedCaller, 'iat' | 'exp'>,
  env: CloudflareSocialEnv
): Promise<string> {
  const nowSec = Math.floor(Date.now() / 1000);
  const full: CfVerifiedCaller = {
    ...payload,
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SEC,
  };
  const body = bytesToBase64Url(new TextEncoder().encode(JSON.stringify(full)));
  const key = await importHmacKey(getSigningSecret(env));
  const sigBuf = await globalThis.crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body));
  return `${body}.${bytesToBase64Url(new Uint8Array(sigBuf))}`;
}

export async function verifyGuestSessionToken(
  token: string,
  env: CloudflareSocialEnv
): Promise<CfVerifiedCaller | null> {
  if (!token || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  try {
    const key = await importHmacKey(getSigningSecret(env));
    const sigBytes = base64UrlToBytes(parts[1]);
    const valid = await globalThis.crypto.subtle.verify(
      'HMAC',
      key,
      new Uint8Array(sigBytes).buffer,
      new TextEncoder().encode(parts[0])
    );
    if (!valid) return null;
    const decoded = JSON.parse(new TextDecoder().decode(base64UrlToBytes(parts[0]))) as CfVerifiedCaller;
    if (!decoded || typeof decoded.uid !== 'string' || !decoded.uid || typeof decoded.exp !== 'number') {
      return null;
    }
    if (decoded.exp <= Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}

function parseCookieValue(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match && match[1] ? decodeURIComponent(match[1]) : null;
}

export async function resolveCfCaller(
  request: Request,
  env: CloudflareSocialEnv
): Promise<CfVerifiedCaller | null> {
  const authHeader = request.headers.get('authorization') || '';
  if (authHeader.startsWith('Bearer ')) {
    const verified = await verifyGuestSessionToken(authHeader.slice(7).trim(), env);
    if (verified) return verified;
  }
  const cookieToken = parseCookieValue(request.headers.get('cookie'), SESSION_COOKIE_NAME);
  if (cookieToken) {
    return verifyGuestSessionToken(cookieToken, env);
  }
  return null;
}

function isSafeMediaUrl(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 2000) return false;
  if (trimmed.startsWith('/api/v1/media/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function checkContentSafety(inputs: Array<string | undefined>): { ok: boolean; reason?: string } {
  const combined = inputs.filter(Boolean).join(' ').toLowerCase();
  for (const term of BLOCKED_SAFETY_TERMS) {
    if (combined.includes(term)) {
      return { ok: false, reason: 'Post blocked by Family Safety Guidelines.' };
    }
  }
  return { ok: true };
}

export const MAX_CLOUDINARY_VIDEO_BYTES = 100 * 1024 * 1024; // 100 MB Cloudinary Free Plan cap
const CLOUDINARY_CLOUD_NAME_REGEX = /^[a-zA-Z0-9_-]{2,80}$/;

export interface CloudinaryServerConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

export function getCloudinaryConfig(env: CloudflareSocialEnv): CloudinaryServerConfig | null {
  const cloudName = String(env.CLOUDINARY_CLOUD_NAME || '').trim();
  const apiKey = String(env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = String(env.CLOUDINARY_API_SECRET || '').trim();
  if (!cloudName || !apiKey || !apiSecret) return null;
  if (!CLOUDINARY_CLOUD_NAME_REGEX.test(cloudName)) return null;
  return { cloudName, apiKey, apiSecret };
}

export async function computeCloudinarySignature(
  paramsToSign: Record<string, string | number>,
  apiSecret: string
): Promise<string> {
  const canonical = Object.keys(paramsToSign)
    .filter((k) => {
      const val = paramsToSign[k];
      return val !== undefined && val !== null && String(val).length > 0;
    })
    .sort()
    .map((k) => `${k}=${paramsToSign[k]}`)
    .join('&');
  const data = new TextEncoder().encode(`${canonical}${apiSecret}`);
  const digest = await globalThis.crypto.subtle.digest('SHA-1', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function sanitizeCloudinaryFolderUid(uid: string): string {
  const cleaned = String(uid || '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80);
  return cleaned || 'user';
}

export function isValidCloudinarySecureUrl(
  secureUrl: unknown,
  cloudName: string,
  expectedFullPublicId: string
): secureUrl is string {
  if (typeof secureUrl !== 'string') return false;
  const trimmed = secureUrl.trim();
  if (!trimmed || trimmed.length > 2000) return false;
  if (trimmed.includes('..') || trimmed.includes('\\') || /%2e%2e|%2f|%5c/i.test(trimmed)) return false;
  if (!CLOUDINARY_CLOUD_NAME_REGEX.test(cloudName)) return false;
  if (!expectedFullPublicId || expectedFullPublicId.includes('..')) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.hostname.toLowerCase() !== 'res.cloudinary.com') return false;
    if (parsed.username || parsed.password || (parsed.port && parsed.port !== '443')) return false;
    const prefix = `/${cloudName}/video/upload/`;
    if (!parsed.pathname.startsWith(prefix)) return false;
    if (parsed.pathname.includes('..')) return false;
    const rest = parsed.pathname.slice(prefix.length);
    if (!rest) return false;
    const normalizedExpected = expectedFullPublicId.replace(/^\/+/, '');
    return (
      rest.endsWith(`/${normalizedExpected}`) ||
      rest === normalizedExpected ||
      rest.includes(`/${normalizedExpected}.`) ||
      rest.startsWith(`${normalizedExpected}.`)
    );
  } catch {
    return false;
  }
}

function randomId(prefix: string): string {
  const bytes = new Uint8Array(6);
  globalThis.crypto.getRandomValues(bytes);
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `${prefix}_${Date.now()}_${hex}`;
}

function inferMimeFromFileName(fileName: string | null | undefined): string | null {
  const clean = String(fileName || '').trim().toLowerCase();
  const match = clean.match(/\.([a-z0-9]+)$/);
  if (!match) return null;
  switch (match[1]) {
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'png':
      return 'image/png';
    case 'webp':
      return 'image/webp';
    case 'gif':
      return 'image/gif';
    case 'heic':
      return 'image/heic';
    case 'heif':
      return 'image/heif';
    case 'mp4':
      return 'video/mp4';
    case 'mov':
      return 'video/quicktime';
    case 'webm':
      return 'video/webm';
    case '3gp':
      return 'video/3gpp';
    case 'm4v':
      return 'video/x-m4v';
    case 'mp3':
      return 'audio/mpeg';
    case 'm4a':
      return 'audio/mp4';
    case 'wav':
      return 'audio/wav';
    case 'ogg':
      return 'audio/ogg';
    case 'aac':
      return 'audio/aac';
    default:
      return null;
  }
}

function resolveUploadSpec(rawMime: string, fileName?: string | null) {
  let clean = String(rawMime || '').split(';')[0].trim().toLowerCase();
  if (!clean || clean === 'application/octet-stream') {
    const inferred = inferMimeFromFileName(fileName);
    if (inferred) clean = inferred;
  }
  const hit = ALLOWED_MEDIA_MIMES[clean];
  if (!hit) return null;
  return { cleanMime: clean === 'image/jpg' ? 'image/jpeg' : clean === 'audio/mp3' ? 'audio/mpeg' : clean, ...hit };
}

function extractMediaIdFromUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const m = url.match(/\/api\/v1\/media\/([A-Za-z0-9_-]{4,120})/);
  return m ? m[1] : null;
}

function mapPostRow(row: Record<string, any>) {
  let hashtags: string[] = [];
  let photoUrls: string[] = [];
  try { hashtags = JSON.parse(String(row.hashtags_json || '[]')); } catch {}
  try { photoUrls = JSON.parse(String(row.photo_urls_json || '[]')); } catch {}
  return {
    id: String(row.id),
    uid: String(row.uid),
    creatorName: String(row.creator_name || 'Guest'),
    creatorPhotoURL: String(row.creator_photo_url || ''),
    title: String(row.title || ''),
    description: String(row.description || ''),
    category: String(row.category || 'other'),
    entertainmentCategory: row.entertainment_category ? String(row.entertainment_category) : undefined,
    hashtags: Array.isArray(hashtags) ? hashtags : [],
    captionsText: String(row.captions_text || ''),
    audioTrack: String(row.audio_track || ''),
    mediaKind: String(row.media_kind || 'video'),
    videoType: String(row.video_type || row.media_kind || 'video'),
    videoId: row.video_id ? String(row.video_id) : undefined,
    videoUrl: row.video_url ? String(row.video_url) : undefined,
    photoUrls: Array.isArray(photoUrls) ? photoUrls : [],
    audioUrl: row.audio_url ? String(row.audio_url) : undefined,
    audioDuration: row.audio_duration ? String(row.audio_duration) : undefined,
    videoVolume: Number(row.video_volume ?? 1),
    voiceVolume: Number(row.voice_volume ?? 1),
    thumbnail: String(row.thumbnail || ''),
    duration: String(row.duration || '0:00'),
    isShort: Boolean(Number(row.is_short ?? 1)),
    visibility: String(row.visibility || 'public'),
    commentPrivacy: String(row.comment_privacy || 'public'),
    status: String(row.status || 'approved'),
    reportCount: Number(row.report_count || 0),
    likeCount: Number(row.like_count || 0),
    commentCount: Number(row.comment_count || 0),
    viewCount: Number(row.view_count || 0),
    shareCount: Number(row.share_count || 0),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at || row.created_at),
  };
}

function getPushProviderStatus(env: CloudflareSocialEnv): { configured: boolean; provider: string } {
  if (env.ONESIGNAL_APP_ID && env.ONESIGNAL_REST_API_KEY) {
    return { configured: true, provider: 'onesignal' };
  }
  if (env.PUSH_WEBHOOK_URL) {
    return { configured: true, provider: 'webhook' };
  }
  if (env.NTFY_TOPIC_URL) {
    return { configured: true, provider: 'ntfy' };
  }
  return { configured: false, provider: 'in_app_only' };
}

function mapTypeToCategory(type: string): string {
  switch (type) {
    case 'new_post':
    case 'new_video':
    case 'new_photo':
    case 'new_audio':
      return 'new_content';
    case 'like':
      return 'likes';
    case 'comment':
      return 'comments';
    case 'reply':
    case 'mention':
      return 'replies';
    case 'announcement':
    case 'platform_update':
      return 'announcements';
    case 'security':
    case 'safety':
    case 'appeal':
      return 'security';
    default:
      return 'account_notices';
  }
}

function isPrefAllowed(prefRow: Record<string, any> | null, category: string): boolean {
  if (category === 'security') return true; // Always locked ON
  if (!prefRow) return true;
  if (category === 'new_content') return Number(prefRow.new_content ?? 1) === 1;
  if (category === 'likes') return Number(prefRow.likes ?? 1) === 1;
  if (category === 'comments') return Number(prefRow.comments ?? 1) === 1;
  if (category === 'replies') return Number(prefRow.replies ?? 1) === 1;
  if (category === 'announcements') return Number(prefRow.announcements ?? 1) === 1;
  if (category === 'account_notices') return Number(prefRow.account_notices ?? 1) === 1;
  return true;
}

async function dispatchExternalPush(
  env: CloudflareSocialEnv,
  db: CfD1Database,
  targetUid: string,
  title: string,
  message: string,
  data: Record<string, string>
): Promise<string> {
  const providerInfo = getPushProviderStatus(env);
  if (!providerInfo.configured) {
    return 'in_app_only';
  }

  const subsRes = await db
    .prepare('SELECT provider, token_or_endpoint FROM push_subscriptions WHERE uid = ? LIMIT 10')
    .bind(targetUid)
    .all<{ provider: string; token_or_endpoint: string }>();
  const subs = subsRes.results || [];
  if (subs.length === 0) return 'in_app_only';

  try {
    if (providerInfo.provider === 'onesignal' && env.ONESIGNAL_APP_ID && env.ONESIGNAL_REST_API_KEY) {
      const playerIds = subs
        .filter((s) => s.provider === 'onesignal')
        .map((s) => s.token_or_endpoint);
      if (playerIds.length === 0) return 'in_app_only';
      const resp = await fetch('https://api.onesignal.com/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Key ${env.ONESIGNAL_REST_API_KEY}`,
        },
        body: JSON.stringify({
          app_id: env.ONESIGNAL_APP_ID,
          include_subscription_ids: playerIds,
          headings: { en: title },
          contents: { en: message },
          data,
        }),
      });
      return resp.ok ? 'push_sent' : 'push_failed';
    }

    if (providerInfo.provider === 'webhook' && env.PUSH_WEBHOOK_URL) {
      const resp = await fetch(env.PUSH_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(env.PUSH_WEBHOOK_SECRET ? { 'X-JoyEarn-Push-Secret': env.PUSH_WEBHOOK_SECRET } : {}),
        },
        body: JSON.stringify({
          targetUid,
          title,
          message,
          data,
          subscriptions: subs,
        }),
      });
      return resp.ok ? 'push_sent' : 'push_failed';
    }

    if (providerInfo.provider === 'ntfy' && env.NTFY_TOPIC_URL) {
      const resp = await fetch(env.NTFY_TOPIC_URL, {
        method: 'POST',
        headers: { Title: title },
        body: message,
      });
      return resp.ok ? 'push_sent' : 'push_failed';
    }
  } catch {
    return 'push_failed';
  }
  return 'in_app_only';
}

async function insertNotificationIfAllowed(
  env: CloudflareSocialEnv,
  db: CfD1Database,
  notif: NonNullable<CfNotificationJob['notification']>
): Promise<boolean> {
  if (!notif.targetUid || notif.targetUid === notif.actorUid) {
    return false;
  }
  const pref = await db
    .prepare('SELECT * FROM notification_preferences WHERE uid = ?')
    .bind(notif.targetUid)
    .first<Record<string, any>>();
  if (!isPrefAllowed(pref, notif.category)) {
    return false;
  }

  const existing = await db
    .prepare('SELECT id FROM notifications WHERE idempotency_key = ?')
    .bind(notif.idempotencyKey)
    .first<{ id: string }>();
  if (existing) return false;

  const deliveryStatus = await dispatchExternalPush(env, db, notif.targetUid, notif.title, notif.message, {
    type: notif.type,
    postId: notif.postId || '',
    commentId: notif.commentId || '',
    targetType: notif.targetType || '',
    targetId: notif.targetId || '',
  });

  await db
    .prepare(
      `INSERT OR IGNORE INTO notifications
       (id, target_uid, actor_uid, actor_name, type, category, title, message, post_id, comment_id, target_type, target_id, idempotency_key, delivery_status, is_read, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`
    )
    .bind(
      randomId('ntf'),
      notif.targetUid,
      notif.actorUid,
      notif.actorName,
      notif.type,
      notif.category,
      notif.title,
      notif.message,
      notif.postId || null,
      notif.commentId || null,
      notif.targetType || null,
      notif.targetId || null,
      notif.idempotencyKey,
      deliveryStatus,
      new Date().toISOString()
    )
    .run();
  return true;
}

export async function processNotificationJob(
  job: CfNotificationJob,
  env: CloudflareSocialEnv
): Promise<void> {
  const db = env.JOYEARN_DB;
  if (!db) return;

  if (job.kind === 'single' && job.notification) {
    await insertNotificationIfAllowed(env, db, job.notification);
    return;
  }

  if (job.kind === 'new_post_broadcast' && job.post) {
    const p = job.post;
    const notifType =
      p.mediaKind === 'photo' || p.mediaKind === 'carousel'
        ? 'new_photo'
        : p.mediaKind === 'audio'
          ? 'new_audio'
          : 'new_video';
    const recipients = await db
      .prepare('SELECT uid FROM users WHERE uid != ? ORDER BY updated_at DESC LIMIT 100')
      .bind(p.uid)
      .all<{ uid: string }>();
    for (const row of recipients.results || []) {
      await insertNotificationIfAllowed(env, db, {
        targetUid: row.uid,
        actorUid: p.uid,
        actorName: p.creatorName,
        type: notifType,
        category: 'new_content',
        title: `New ${p.mediaKind === 'audio' ? 'voice post' : p.mediaKind === 'video' ? 'video' : 'photo'} on JoyEarn`,
        message: `${p.creatorName} posted "${p.title}"`,
        postId: p.id,
        targetType: 'post',
        targetId: p.id,
        idempotencyKey: `new_post:${p.id}:${row.uid}`,
      });
    }
    return;
  }

  if (job.kind === 'announcement_broadcast' && job.announcement) {
    const ann = job.announcement;
    const recipients = await db
      .prepare('SELECT uid FROM users ORDER BY updated_at DESC LIMIT 500')
      .all<{ uid: string }>();
    for (const row of recipients.results || []) {
      await insertNotificationIfAllowed(env, db, {
        targetUid: row.uid,
        actorUid: ann.actorUid,
        actorName: 'JoyEarn',
        type: ann.type,
        category: mapTypeToCategory(ann.type),
        title: ann.title,
        message: ann.message,
        targetType: 'announcement',
        targetId: ann.id,
        idempotencyKey: `ann:${ann.id}:${row.uid}`,
      });
    }
  }
}

export async function processNotificationQueueBatch(
  batch: { messages: Array<{ body: CfNotificationJob; ack(): void; retry(): void }> },
  env: CloudflareSocialEnv
): Promise<void> {
  for (const msg of batch.messages) {
    try {
      await processNotificationJob(msg.body, env);
      msg.ack();
    } catch {
      msg.retry();
    }
  }
}

async function enqueueOrRunNotification(
  job: CfNotificationJob,
  env: CloudflareSocialEnv,
  waitUntil?: (p: Promise<unknown>) => void
): Promise<void> {
  if (env.NOTIFICATION_QUEUE) {
    try {
      await env.NOTIFICATION_QUEUE.send(job);
      return;
    } catch {
      // Fallback to inline processing if queue publish temporarily fails
    }
  }
  const task = processNotificationJob(job, env).catch(() => {});
  if (waitUntil) waitUntil(task);
  else await task;
}

function json(body: Record<string, unknown>, status: number, corsHeaders: Record<string, string>, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...corsHeaders,
      ...extra,
    },
  });
}

async function ensureUserRow(db: CfD1Database, uid: string, name = 'Guest', photoURL = '', isGuest = true): Promise<void> {
  const now = new Date().toISOString();
  await db
    .prepare(
      `INSERT OR IGNORE INTO users (uid, display_name, bio, photo_url, is_guest, source, created_at, updated_at)
       VALUES (?, ?, '', ?, ?, ?, ?, ?)`
    )
    .bind(uid, name, photoURL, isGuest ? 1 : 0, isGuest ? 'cloudflare_guest' : 'migrated', now, now)
    .run();
}

function parseRangeHeader(header: string | null, totalSize: number): { start: number; end: number } | null {
  if (!header || !header.startsWith('bytes=') || totalSize <= 0) return null;
  const spec = header.slice(6).trim().split(',')[0];
  const [rawStart, rawEnd] = spec.split('-');
  const start = rawStart ? Number(rawStart) : 0;
  const end = rawEnd ? Math.min(Number(rawEnd), totalSize - 1) : totalSize - 1;
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start > end || start >= totalSize) {
    return null;
  }
  return { start, end };
}

export async function dispatchCloudflareSocialApi(params: {
  request: Request;
  url: URL;
  env: CloudflareSocialEnv;
  corsHeaders: Record<string, string>;
  waitUntil?: (p: Promise<unknown>) => void;
  verifiedCallerOverride?: CfVerifiedCaller | null;
}): Promise<Response | null> {
  const { request, url, env, corsHeaders, waitUntil, verifiedCallerOverride } = params;
  const pathname = url.pathname;
  const method = request.method.toUpperCase();

  // Only match Cloudflare-native social, media, auth, notification, push, wallet, and withdrawal routes
  const handled =
    pathname.startsWith('/api/v1/auth/') ||
    pathname.startsWith('/api/v1/uploads') ||
    pathname.startsWith('/api/v1/media') ||
    pathname.startsWith('/api/v1/vlogs') ||
    pathname.startsWith('/api/v1/channels') ||
    pathname.startsWith('/api/v1/notifications') ||
    pathname.startsWith('/api/v1/push') ||
    pathname.startsWith('/api/v1/wallet') ||
    pathname.startsWith('/api/v1/admin/withdrawals') ||
    pathname.startsWith('/api/v1/admin/announcements') ||
    pathname === '/api/v1/analytics/view' ||
    pathname === '/api/v1/health/cloudflare';

  if (!handled) return null;

  if (method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: { 'Cache-Control': 'no-store', ...corsHeaders },
    });
  }

  const d1WalletEnabled = String(env.D1_WALLET_ENABLED ?? '').trim().toLowerCase() === 'true';

  // Honest health probe showing which Cloudflare bindings are active
  if (pathname === '/api/v1/health/cloudflare' && method === 'GET') {
    const pushInfo = getPushProviderStatus(env);
    const r2Bound = Boolean(env.JOYEARN_MEDIA);
    const cloudinaryConfigured = Boolean(getCloudinaryConfig(env));
    return json(
      {
        backend: 'cloudflare',
        d1Bound: Boolean(env.JOYEARN_DB),
        r2Bound,
        cloudinaryConfigured,
        mediaStorage: r2Bound ? 'r2' : cloudinaryConfigured ? 'cloudinary' : 'none',
        queueBound: Boolean(env.NOTIFICATION_QUEUE),
        hmacSecretConfigured: Boolean(env.SESSION_HMAC_SECRET && env.SESSION_HMAC_SECRET.length >= 16),
        pushProvider: pushInfo.provider,
        pushConfigured: pushInfo.configured,
        walletBackend: d1WalletEnabled ? 'cloudflare_d1' : 'firebase_default',
      },
      200,
      corsHeaders
    );
  }

  // Keep Firebase as the wallet & withdrawal source of truth until D1 migration and reconciliation are verified.
  // Blocks older cached bundles from initializing zero-balance D1 rows or returning empty withdrawal lists.
  if (
    (pathname.startsWith('/api/v1/wallet') || pathname.startsWith('/api/v1/admin/withdrawals')) &&
    !d1WalletEnabled
  ) {
    return json(
      {
        error: 'Wallet and withdrawals remain on Firebase until D1 migration and reconciliation are verified.',
        code: 'wallet_on_firebase',
      },
      503,
      corsHeaders
    );
  }

  const db = env.JOYEARN_DB;
  const r2 = env.JOYEARN_MEDIA;

  if (!db) {
    return json(
      {
        error: 'Cloudflare D1 database binding (JOYEARN_DB) is not yet configured on this Worker.',
        code: 'd1_not_bound',
      },
      503,
      corsHeaders
    );
  }

  // ---------------------------------------------------------------------------
  // 1. PERSISTENT SIGNED GUEST IDENTITY (ZERO FIREBASE AUTH)
  // ---------------------------------------------------------------------------
  if (pathname === '/api/v1/auth/guest' && method === 'POST') {
    const existing = await resolveCfCaller(request, env);
    let uid = existing?.uid && /^guest_[A-Za-z0-9_-]{8,64}$/.test(existing.uid)
      ? existing.uid
      : `guest_${globalThis.crypto.randomUUID().replace(/-/g, '')}`;

    await ensureUserRow(db, uid, 'Guest', '', true);
    const userRow = await db
      .prepare('SELECT uid, display_name, bio, photo_url, is_guest, is_admin FROM users WHERE uid = ?')
      .bind(uid)
      .first<Record<string, any>>();

    const displayName = String(userRow?.display_name || 'Guest');
    const photoURL = String(userRow?.photo_url || '');
    const isAdmin = Boolean(Number(userRow?.is_admin || 0));

    const token = await signGuestSessionToken(
      { uid, name: displayName, photoURL, isGuest: true, isAdmin },
      env
    );
    const isHttps = url.protocol === 'https:';
    const cookieParts = [
      `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
      'Path=/',
      'HttpOnly',
      `Max-Age=${SESSION_TTL_SEC}`,
      ...(isHttps ? ['Secure', 'SameSite=None', 'Partitioned'] : ['SameSite=Lax']),
    ];

    return json(
      {
        token,
        uid,
        isGuest: true,
        isAdmin,
        displayName,
        bio: String(userRow?.bio || ''),
        photoURL,
        provider: 'cloudflare_signed_session',
      },
      200,
      corsHeaders,
      { 'Set-Cookie': cookieParts.join('; ') }
    );
  }

  if (pathname === '/api/v1/auth/me' && method === 'GET') {
    const caller = await resolveCfCaller(request, env);
    if (!caller) return json({ authenticated: false }, 401, corsHeaders);
    const userRow = await db
      .prepare('SELECT uid, display_name, bio, photo_url, is_guest, is_admin FROM users WHERE uid = ?')
      .bind(caller.uid)
      .first<Record<string, any>>();
    return json(
      {
        authenticated: true,
        uid: caller.uid,
        displayName: String(userRow?.display_name || caller.name || 'Guest'),
        bio: String(userRow?.bio || ''),
        photoURL: String(userRow?.photo_url || caller.photoURL || ''),
        isGuest: Boolean(Number(userRow?.is_guest ?? 1)),
        isAdmin: Boolean(Number(userRow?.is_admin ?? 0)),
      },
      200,
      corsHeaders
    );
  }

  if (pathname === '/api/v1/auth/logout' && method === 'POST') {
    return json(
      { ok: true },
      200,
      corsHeaders,
      { 'Set-Cookie': `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; Max-Age=0; SameSite=Lax` }
    );
  }

  // ---------------------------------------------------------------------------
  // 2. PRIVATE R2 MEDIA STREAMING (Range 206 + Visibility Enforcement)
  // ---------------------------------------------------------------------------
  const mediaGetMatch = pathname.match(/^\/api\/v1\/media\/([A-Za-z0-9_-]{4,120})$/);
  if (mediaGetMatch && method === 'GET') {
    if (!r2) {
      return json({ error: 'Cloudflare R2 bucket binding (JOYEARN_MEDIA) is not configured.' }, 503, corsHeaders);
    }
    const mediaId = mediaGetMatch[1];
    const meta = await db
      .prepare('SELECT * FROM media_objects WHERE media_id = ?')
      .bind(mediaId)
      .first<Record<string, any>>();
    if (!meta) return json({ error: 'Media not found.' }, 404, corsHeaders);

    if (String(meta.visibility) === 'private') {
      const caller = await resolveCfCaller(request, env);
      if (!caller || (caller.uid !== String(meta.owner_uid) && !caller.isAdmin)) {
        return json({ error: 'Forbidden.' }, 403, corsHeaders);
      }
    }

    const r2Key = String(meta.r2_key);
    const totalSize = Number(meta.size_bytes || 0);
    const mimeType = String(meta.mime_type || 'application/octet-stream');
    const range = parseRangeHeader(request.headers.get('range'), totalSize);

    if (range) {
      const length = range.end - range.start + 1;
      const obj = await r2.get(r2Key, { range: { offset: range.start, length } });
      if (!obj) return json({ error: 'Media object missing.' }, 404, corsHeaders);
      return new Response(obj.body as BodyInit, {
        status: 206,
        headers: {
          ...corsHeaders,
          'Content-Type': mimeType,
          'Content-Length': String(length),
          'Content-Range': `bytes ${range.start}-${range.end}/${totalSize}`,
          'Accept-Ranges': 'bytes',
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': meta.visibility === 'private' ? 'private, no-store' : 'public, max-age=31536000, immutable',
        },
      });
    }

    const obj = await r2.get(r2Key);
    if (!obj) return json({ error: 'Media object missing.' }, 404, corsHeaders);
    return new Response(obj.body as BodyInit, {
      status: 200,
      headers: {
        ...corsHeaders,
        'Content-Type': mimeType,
        'Content-Length': String(totalSize || obj.size),
        'Accept-Ranges': 'bytes',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': meta.visibility === 'private' ? 'private, no-store' : 'public, max-age=31536000, immutable',
      },
    });
  }

  // ---------------------------------------------------------------------------
  // 3. PUBLIC READS (Channels, Global Posts Feed, Likes, Comments)
  // ---------------------------------------------------------------------------
  const channelGetMatch = pathname.match(/^\/api\/v1\/channels\/([A-Za-z0-9_-]{4,120})$/);
  if (channelGetMatch && method === 'GET' && channelGetMatch[1] !== 'me') {
    const uid = channelGetMatch[1];
    const row = await db
      .prepare('SELECT uid, display_name, bio, photo_url, created_at FROM users WHERE uid = ?')
      .bind(uid)
      .first<Record<string, any>>();
    if (!row) return json({ error: 'Profile not found.' }, 404, corsHeaders);
    return json(
      {
        channel: {
          uid: String(row.uid),
          channelName: String(row.display_name || 'Guest'),
          bio: String(row.bio || ''),
          photoURL: String(row.photo_url || ''),
          createdAt: String(row.created_at),
        },
      },
      200,
      corsHeaders
    );
  }

  if (pathname === '/api/v1/vlogs' && method === 'GET') {
    const caller = await resolveCfCaller(request, env);
    const ownerFilter = (url.searchParams.get('uid') || url.searchParams.get('creatorUid') || '').trim();
    const limit = Math.max(1, Math.min(50, Number(url.searchParams.get('limit') || 30)));
    const mediaKindFilter = url.searchParams.get('mediaKind')?.trim().toLowerCase() || '';
    const beforeCursor = url.searchParams.get('before')?.trim() || '';
    const hasValidBefore = Boolean(beforeCursor && /^\d{4}-\d{2}-\d{2}T/.test(beforeCursor));

    let rows: Record<string, any>[] = [];
    if (ownerFilter) {
      const isOwn = Boolean(caller && (caller.uid === ownerFilter || caller.isAdmin));
      const res = isOwn
        ? hasValidBefore
          ? await db
              .prepare('SELECT * FROM posts WHERE uid = ? AND created_at < ? ORDER BY created_at DESC LIMIT ?')
              .bind(ownerFilter, beforeCursor, limit)
              .all<Record<string, any>>()
          : await db
              .prepare('SELECT * FROM posts WHERE uid = ? ORDER BY created_at DESC LIMIT ?')
              .bind(ownerFilter, limit)
              .all<Record<string, any>>()
        : hasValidBefore
          ? await db
              .prepare(
                "SELECT * FROM posts WHERE uid = ? AND status = 'approved' AND visibility = 'public' AND report_count < 3 AND created_at < ? ORDER BY created_at DESC LIMIT ?"
              )
              .bind(ownerFilter, beforeCursor, limit)
              .all<Record<string, any>>()
          : await db
              .prepare(
                "SELECT * FROM posts WHERE uid = ? AND status = 'approved' AND visibility = 'public' AND report_count < 3 ORDER BY created_at DESC LIMIT ?"
              )
              .bind(ownerFilter, limit)
              .all<Record<string, any>>();
      rows = res.results || [];
    } else if (mediaKindFilter && ['video', 'photo', 'carousel', 'audio'].includes(mediaKindFilter)) {
      const res = hasValidBefore
        ? await db
            .prepare(
              "SELECT * FROM posts WHERE status = 'approved' AND visibility = 'public' AND report_count < 3 AND media_kind = ? AND created_at < ? ORDER BY created_at DESC LIMIT ?"
            )
            .bind(mediaKindFilter, beforeCursor, limit)
            .all<Record<string, any>>()
        : await db
            .prepare(
              "SELECT * FROM posts WHERE status = 'approved' AND visibility = 'public' AND report_count < 3 AND media_kind = ? ORDER BY created_at DESC LIMIT ?"
            )
            .bind(mediaKindFilter, limit)
            .all<Record<string, any>>();
      rows = res.results || [];
    } else {
      const res = hasValidBefore
        ? await db
            .prepare(
              "SELECT * FROM posts WHERE status = 'approved' AND visibility = 'public' AND report_count < 3 AND created_at < ? ORDER BY created_at DESC LIMIT ?"
            )
            .bind(beforeCursor, limit)
            .all<Record<string, any>>()
        : await db
            .prepare(
              "SELECT * FROM posts WHERE status = 'approved' AND visibility = 'public' AND report_count < 3 ORDER BY created_at DESC LIMIT ?"
            )
            .bind(limit)
            .all<Record<string, any>>();
      rows = res.results || [];
    }

    const mapped = rows.map(mapPostRow);
    const nextCursor = mapped.length === limit ? mapped[mapped.length - 1]?.createdAt || null : null;
    const feedHeaders = ownerFilter
      ? corsHeaders
      : { ...corsHeaders, 'Cache-Control': 'public, max-age=10, stale-while-revalidate=30' };
    return json({ vlogs: mapped, total: mapped.length, nextCursor }, 200, feedHeaders);
  }

  if (pathname === '/api/v1/vlogs/likes' && method === 'GET') {
    const caller = await resolveCfCaller(request, env);
    const idsParam = String(url.searchParams.get('ids') || '').trim();
    const requestedIds = idsParam
      ? Array.from(new Set(idsParam.split(',').map((s) => s.trim()).filter(Boolean))).slice(0, 100)
      : null;

    let likedIds: string[] = [];
    if (caller) {
      const likedRes = await db
        .prepare('SELECT post_id FROM post_likes WHERE uid = ?')
        .bind(caller.uid)
        .all<{ post_id: string }>();
      const allLiked = (likedRes.results || []).map((r) => String(r.post_id));
      likedIds = requestedIds ? allLiked.filter((id) => requestedIds.includes(id)) : allLiked;
    }

    const counts: Record<string, number> = {};
    if (requestedIds && requestedIds.length > 0) {
      const placeholders = requestedIds.map(() => '?').join(',');
      const countRes = await db
        .prepare(
          `SELECT post_id, COUNT(*) AS cnt FROM post_likes WHERE post_id IN (${placeholders}) GROUP BY post_id`
        )
        .bind(...requestedIds)
        .all<{ post_id: string; cnt: number }>();
      for (const id of requestedIds) counts[id] = 0;
      for (const row of countRes.results || []) {
        counts[String(row.post_id)] = Number(row.cnt || 0);
      }
    } else {
      const countRes = await db
        .prepare('SELECT post_id, COUNT(*) AS cnt FROM post_likes GROUP BY post_id')
        .all<{ post_id: string; cnt: number }>();
      for (const row of countRes.results || []) {
        counts[String(row.post_id)] = Number(row.cnt || 0);
      }
    }

    return json({ likedIds, counts }, 200, corsHeaders);
  }

  // Private owner-only Saved Posts & Favorites list (must sit BEFORE vlogGetMatch)
  if (pathname === '/api/v1/vlogs/saved' && method === 'GET') {
    const caller = await resolveCfCaller(request, env);
    if (!caller) {
      return json({ error: 'Valid signed JoyEarn session required.' }, 401, corsHeaders);
    }
    const rawCol = String(url.searchParams.get('collection') || 'saved').trim();
    if (rawCol !== 'saved' && rawCol !== 'playlist') {
      return json({ error: 'Invalid collection.' }, 400, corsHeaders);
    }
    const collection: 'saved' | 'playlist' = rawCol;
    try {
      const savedRes = await db
        .prepare(
          'SELECT post_id FROM saved_posts WHERE uid = ? AND collection = ? ORDER BY created_at DESC LIMIT 500'
        )
        .bind(caller.uid, collection)
        .all<{ post_id: string }>();
      const savedIds = (savedRes.results || []).map((r) => String(r.post_id));
      return json(
        { savedIds, collection },
        200,
        { ...corsHeaders, 'Cache-Control': 'private, no-store' }
      );
    } catch (err: any) {
      const msg = String(err?.message || '');
      if (/no such table/i.test(msg)) {
        return json({ error: 'Saved items sync is temporarily unavailable.' }, 503, corsHeaders);
      }
      throw err;
    }
  }

  const vlogGetMatch = pathname.match(/^\/api\/v1\/vlogs\/([A-Za-z0-9_-]{4,120})$/);
  if (vlogGetMatch && method === 'GET') {
    const postId = vlogGetMatch[1];
    const row = await db.prepare('SELECT * FROM posts WHERE id = ?').bind(postId).first<Record<string, any>>();
    if (!row) return json({ error: 'Post not found.' }, 404, corsHeaders);
    const caller = await resolveCfCaller(request, env);
    const isOwnerOrAdmin = Boolean(caller && (caller.uid === String(row.uid) || caller.isAdmin));
    if (!isOwnerOrAdmin && (String(row.status) !== 'approved' || String(row.visibility) === 'private' || Number(row.report_count) >= 3)) {
      return json({ error: 'This post is private or unavailable.' }, 403, corsHeaders);
    }
    return json({ vlog: mapPostRow(row) }, 200, corsHeaders);
  }

  const commentsGetMatch = pathname.match(/^\/api\/v1\/vlogs\/([A-Za-z0-9_-]{4,120})\/comments$/);
  if (commentsGetMatch && method === 'GET') {
    const postId = commentsGetMatch[1];
    const post = await db.prepare('SELECT uid, comment_privacy FROM posts WHERE id = ?').bind(postId).first<Record<string, any>>();
    if (!post) return json({ error: 'Post not found.' }, 404, corsHeaders);
    const caller = await resolveCfCaller(request, env);
    const isOwnerOrAdmin = Boolean(caller && (caller.uid === String(post.uid) || caller.isAdmin));
    if (String(post.comment_privacy) === 'private' && !isOwnerOrAdmin) {
      return json(
        {
          privacy: 'private',
          canView: false,
          canPost: false,
          comments: [],
          totalCount: 0,
          privateComments: true,
          deniedMessage: 'Comments are private for this post.',
        },
        200,
        corsHeaders
      );
    }
    const res = await db
      .prepare(
        `SELECT c.*,
                (SELECT COUNT(*) FROM comment_likes cl WHERE cl.comment_id = c.id) AS exact_like_count
         FROM comments c
         WHERE c.post_id = ? AND c.report_count < 3
         ORDER BY c.created_at DESC
         LIMIT 100`
      )
      .bind(postId)
      .all<Record<string, any>>();

    const likedCommentIds = new Set<string>();
    if (caller && (res.results || []).length > 0) {
      try {
        const myLikes = await db
          .prepare(
            `SELECT cl.comment_id FROM comment_likes cl
             INNER JOIN comments c ON c.id = cl.comment_id
             WHERE c.post_id = ? AND cl.uid = ?`
          )
          .bind(postId, caller.uid)
          .all<{ comment_id: string }>();
        for (const r of myLikes.results || []) likedCommentIds.add(String(r.comment_id));
      } catch {}
    }

    const comments = (res.results || []).map((c) => {
      let mentions: string[] = [];
      try { mentions = JSON.parse(String(c.mentions_json || '[]')); } catch {}
      const id = String(c.id);
      return {
        id,
        vlogId: String(c.post_id),
        uid: String(c.uid),
        parentId: c.parent_id ? String(c.parent_id) : undefined,
        authorName: String(c.author_name || 'Learner'),
        authorPhotoURL: String(c.author_photo_url || ''),
        text: String(c.text || ''),
        mentions,
        likeCount: Number(c.exact_like_count ?? c.like_count ?? 0),
        likedByMe: likedCommentIds.has(id),
        createdAt: String(c.created_at),
      };
    });
    return json(
      {
        privacy: String(post.comment_privacy || 'public'),
        canView: true,
        canPost: String(post.comment_privacy || 'public') === 'public' || isOwnerOrAdmin,
        comments,
        totalCount: comments.length,
      },
      200,
      corsHeaders
    );
  }

  const shareMatch = pathname.match(/^\/api\/v1\/vlogs\/([A-Za-z0-9_-]{4,120})\/share$/);
  if (shareMatch && method === 'POST') {
    const postId = shareMatch[1];
    const exists = await db.prepare('SELECT id FROM posts WHERE id = ?').bind(postId).first<{ id: string }>();
    if (!exists) return json({ error: 'Post not found.' }, 404, corsHeaders);
    const caller = await resolveCfCaller(request, env);
    try {
      await db
        .prepare('INSERT INTO post_shares (id, post_id, actor_key, created_at) VALUES (?, ?, ?, ?)')
        .bind(randomId('shr'), postId, caller?.uid || null, new Date().toISOString())
        .run();
    } catch {
      // Safe fallback if migration 0005 not applied yet
    }
    await db.prepare('UPDATE posts SET share_count = share_count + 1 WHERE id = ?').bind(postId).run();
    const row = await db.prepare('SELECT share_count FROM posts WHERE id = ?').bind(postId).first<{ share_count: number }>();
    return json({ ok: true, vlogId: postId, shareCount: Number(row?.share_count || 0) }, 200, corsHeaders);
  }

  // Unique View & Watch-Time Analytics (one view per viewer per post; refresh never inflates)
  if (pathname === '/api/v1/analytics/view' && method === 'POST') {
    let body: any = {};
    try { body = await request.json(); } catch { return json({ error: 'Invalid JSON.' }, 400, corsHeaders); }
    const postId = typeof body.vlogId === 'string' ? body.vlogId.trim() : '';
    if (!postId) return json({ error: 'Post ID is required.' }, 400, corsHeaders);
    const post = await db.prepare('SELECT id, view_count FROM posts WHERE id = ?').bind(postId).first<{ id: string; view_count: number }>();
    if (!post) return json({ error: 'Post not found.' }, 404, corsHeaders);

    const caller = await resolveCfCaller(request, env);
    const viewerKey =
      caller?.uid ||
      (typeof body.viewerSessionId === 'string' && body.viewerSessionId.trim().slice(0, 64)) ||
      request.headers.get('cf-connecting-ip') ||
      'anon';
    const deltaSec = Math.max(0, Math.min(300, Number(body.watchSecondsDelta || 0)));
    const completed = body.completed ? 1 : 0;
    const now = new Date().toISOString();

    let totalViews = Number(post.view_count || 0);
    let uniqueViewers = totalViews;
    let totalWatchSeconds = 0;

    try {
      const insertRes = await db
        .prepare(
          `INSERT OR IGNORE INTO post_views (post_id, viewer_key, watch_seconds, completed, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?)`
        )
        .bind(postId, viewerKey, deltaSec, completed, now, now)
        .run();
      if (!Number(insertRes.meta?.changes || 0) && (deltaSec > 0 || completed)) {
        await db
          .prepare(
            `UPDATE post_views
             SET watch_seconds = watch_seconds + ?, completed = MAX(completed, ?), updated_at = ?
             WHERE post_id = ? AND viewer_key = ?`
          )
          .bind(deltaSec, completed, now, postId, viewerKey)
          .run();
      }
      const agg = await db
        .prepare(
          `SELECT COUNT(*) AS unique_cnt, COALESCE(SUM(watch_seconds), 0) AS watch_sec
           FROM post_views WHERE post_id = ?`
        )
        .bind(postId)
        .first<{ unique_cnt: number; watch_sec: number }>();
      totalViews = Number(agg?.unique_cnt || 0);
      uniqueViewers = totalViews;
      totalWatchSeconds = Number(Number(agg?.watch_sec || 0).toFixed(2));
      await db.prepare('UPDATE posts SET view_count = ? WHERE id = ?').bind(totalViews, postId).run();
    } catch {
      // Safe no-op if migration 0005 has not been applied yet
    }

    return json({ vlogId: postId, totalViews, uniqueViewers, totalWatchSeconds }, 200, corsHeaders);
  }

  // ---------------------------------------------------------------------------
  // 4. AUTHENTICATED ROUTES (Verified Server HMAC Session Required)
  // ---------------------------------------------------------------------------
  const caller =
    verifiedCallerOverride !== undefined
      ? verifiedCallerOverride
      : await resolveCfCaller(request, env);
  if (!caller) {
    return json({ error: 'Valid signed JoyEarn session required.' }, 401, corsHeaders);
  }
  await ensureUserRow(db, caller.uid, caller.name, caller.photoURL, caller.isGuest);

  // Merge legacy/local saved items non-destructively into the caller's private account list
  if (pathname === '/api/v1/vlogs/saved/sync' && method === 'POST') {
    let body: any = {};
    try { body = await request.json(); } catch { return json({ error: 'Invalid JSON.' }, 400, corsHeaders); }
    const rawCol = body.collection === undefined ? 'saved' : String(body.collection).trim();
    if (rawCol !== 'saved' && rawCol !== 'playlist') {
      return json({ error: 'Invalid collection.' }, 400, corsHeaders);
    }
    const collection: 'saved' | 'playlist' = rawCol;
    const rawIds = Array.isArray(body.ids) ? body.ids : [];
    const validIds = Array.from(
      new Set(
        rawIds
          .filter((v: unknown): v is string => typeof v === 'string')
          .map((s: string) => s.trim())
          .filter((s: string) => /^[A-Za-z0-9_-]{1,120}$/.test(s))
      )
    ).slice(0, 200);

    try {
      const baseMs = Date.now();
      for (let i = 0; i < validIds.length; i++) {
        // Slightly offset timestamps so input order stays deterministic on DESC reads
        const createdAt = new Date(baseMs - i).toISOString();
        await db
          .prepare(
            'INSERT OR IGNORE INTO saved_posts (uid, post_id, collection, created_at) VALUES (?, ?, ?, ?)'
          )
          .bind(caller.uid, validIds[i], collection, createdAt)
          .run();
      }
      const savedRes = await db
        .prepare(
          'SELECT post_id FROM saved_posts WHERE uid = ? AND collection = ? ORDER BY created_at DESC LIMIT 500'
        )
        .bind(caller.uid, collection)
        .all<{ post_id: string }>();
      const savedIds = (savedRes.results || []).map((r) => String(r.post_id));
      return json(
        { savedIds, collection },
        200,
        { ...corsHeaders, 'Cache-Control': 'private, no-store' }
      );
    } catch (err: any) {
      const msg = String(err?.message || '');
      if (/no such table/i.test(msg)) {
        return json({ error: 'Saved items sync is temporarily unavailable.' }, 503, corsHeaders);
      }
      throw err;
    }
  }

  // Profile update (/api/v1/channels/me or own /api/v1/channels/:uid)
  const channelUpdateMatch = pathname.match(/^\/api\/v1\/channels\/([^/]+)$/);
  if (channelUpdateMatch && (method === 'PUT' || method === 'PATCH')) {
    const targetUid = decodeURIComponent(channelUpdateMatch[1]);
    if (targetUid !== 'me' && targetUid !== caller.uid && !caller.isAdmin) {
      return json({ error: 'You can only update your own profile.' }, 403, corsHeaders);
    }
    let body: any = {};
    try { body = await request.json(); } catch { return json({ error: 'Invalid JSON.' }, 400, corsHeaders); }
    const nextName = typeof body.channelName === 'string' && body.channelName.trim()
      ? body.channelName.trim().slice(0, 60)
      : undefined;
    const nextBio = typeof body.bio === 'string' ? body.bio.trim().slice(0, 180) : undefined;
    const nextPhoto = typeof body.photoURL === 'string'
      ? (body.photoURL.trim() === '' || isSafeMediaUrl(body.photoURL) ? body.photoURL.trim() : undefined)
      : undefined;

    const current = await db
      .prepare('SELECT display_name, bio, photo_url FROM users WHERE uid = ?')
      .bind(caller.uid)
      .first<Record<string, any>>();
    const finalName = nextName ?? String(current?.display_name || 'Guest');
    const finalBio = nextBio ?? String(current?.bio || '');
    const finalPhoto = nextPhoto ?? String(current?.photo_url || '');
    const now = new Date().toISOString();

    await db
      .prepare('UPDATE users SET display_name = ?, bio = ?, photo_url = ?, updated_at = ? WHERE uid = ?')
      .bind(finalName, finalBio, finalPhoto, now, caller.uid)
      .run();

    return json(
      {
        channel: { uid: caller.uid, channelName: finalName, bio: finalBio, photoURL: finalPhoto, updatedAt: now },
      },
      200,
      corsHeaders
    );
  }

  // Single-shot R2 upload for photos/avatars/audio (<= 25 MB)
  if (pathname === '/api/v1/media/upload' && method === 'PUT') {
    if (!r2) return json({ error: 'Cloudflare R2 bucket (JOYEARN_MEDIA) is not configured.' }, 503, corsHeaders);
    const headerMime = (request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    const queryMime = (url.searchParams.get('mimeType') || '').split(';')[0].trim().toLowerCase();
    const queryFileName = url.searchParams.get('fileName') || '';
    const rawMime = headerMime && headerMime !== 'application/octet-stream' ? headerMime : queryMime;
    const spec = resolveUploadSpec(rawMime, queryFileName);
    if (!spec) {
      return json({ error: 'Unsupported media type.' }, 400, corsHeaders);
    }
    const maxSingle = Math.min(spec.maxBytes, 25 * 1024 * 1024);
    const buf = await request.arrayBuffer();
    if (buf.byteLength <= 0 || buf.byteLength > maxSingle) {
      return json({ error: `File size must be between 1 byte and ${Math.round(maxSingle / (1024 * 1024))} MB.` }, 400, corsHeaders);
    }

    const mediaId = randomId('med');
    const r2Key = `media/${caller.uid}/${mediaId}.${spec.ext}`;
    await r2.put(r2Key, buf, {
      httpMetadata: {
        contentType: spec.cleanMime,
        cacheControl: 'public, max-age=31536000, immutable',
      },
    });
    const now = new Date().toISOString();
    await db
      .prepare(
        `INSERT INTO media_objects (media_id, r2_key, owner_uid, mime_type, size_bytes, kind, visibility, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 'public', ?)`
      )
      .bind(mediaId, r2Key, caller.uid, spec.cleanMime, buf.byteLength, spec.kind, now)
      .run();

    return json(
      {
        mediaId,
        mediaUrl: `/api/v1/media/${mediaId}`,
        videoUrl: `/api/v1/media/${mediaId}`,
        url: `/api/v1/media/${mediaId}`,
        mimeType: spec.cleanMime,
        size: buf.byteLength,
        sizeBytes: buf.byteLength,
      },
      201,
      corsHeaders
    );
  }

  // Authenticated R2 rollback/cleanup for orphaned uploads not referenced by any post
  const mediaDeleteMatch = pathname.match(/^\/api\/v1\/media\/([A-Za-z0-9_-]{4,120})$/);
  if (mediaDeleteMatch && method === 'DELETE') {
    const mediaId = mediaDeleteMatch[1];
    const meta = await db
      .prepare('SELECT * FROM media_objects WHERE media_id = ?')
      .bind(mediaId)
      .first<Record<string, any>>();
    if (!meta) return json({ error: 'Media not found.' }, 404, corsHeaders);
    if (String(meta.owner_uid) !== caller.uid && !caller.isAdmin) {
      return json({ error: 'Forbidden.' }, 403, corsHeaders);
    }
    const r2Key = String(meta.r2_key);
    const mediaUrlRef = `%${mediaId}%`;
    const referenced = await db
      .prepare(
        'SELECT id FROM posts WHERE storage_keys_json LIKE ? OR video_url LIKE ? OR audio_url LIKE ? OR photo_urls_json LIKE ? LIMIT 1'
      )
      .bind(mediaUrlRef, mediaUrlRef, mediaUrlRef, mediaUrlRef)
      .first<{ id: string }>();
    if (referenced) {
      return json({ error: 'Media is still referenced by a published post.' }, 409, corsHeaders);
    }
    if (r2 && !r2Key.startsWith('cloudinary:')) {
      await r2.delete(r2Key).catch(() => {});
    }
    await db.prepare('DELETE FROM media_objects WHERE media_id = ?').bind(mediaId).run();
    return json({ ok: true, mediaId, deleted: true }, 200, corsHeaders);
  }

  // Thumbnail upload from data URL directly to private Cloudflare R2
  if (pathname === '/api/v1/media/thumbnail' && method === 'POST') {
    if (!r2) return json({ error: 'Cloudflare R2 bucket (JOYEARN_MEDIA) is not configured.' }, 503, corsHeaders);
    let body: any = {};
    try { body = await request.json(); } catch { return json({ error: 'Invalid JSON.' }, 400, corsHeaders); }
    const dataUrl = typeof body?.dataUrl === 'string' ? body.dataUrl.trim() : '';
    const match = dataUrl.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/i);
    if (!match) {
      return json({ error: 'Valid base64 JPG, PNG, or WebP thumbnail data URL required.' }, 400, corsHeaders);
    }
    const rawMime = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
    const spec = resolveUploadSpec(rawMime);
    if (!spec) return json({ error: 'Unsupported thumbnail image type.' }, 400, corsHeaders);
    const binaryStr = atob(match[2]);
    if (binaryStr.length <= 0 || binaryStr.length > 3 * 1024 * 1024) {
      return json({ error: 'Thumbnail must be smaller than 3 MB.' }, 400, corsHeaders);
    }
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i += 1) bytes[i] = binaryStr.charCodeAt(i);
    const mediaId = randomId('thmb');
    const r2Key = `media/${caller.uid}/${mediaId}.${spec.ext}`;
    await r2.put(r2Key, bytes, {
      httpMetadata: { contentType: spec.cleanMime, cacheControl: 'public, max-age=31536000, immutable' },
    });
    const now = new Date().toISOString();
    await db
      .prepare(
        `INSERT INTO media_objects (media_id, r2_key, owner_uid, mime_type, size_bytes, kind, visibility, created_at)
         VALUES (?, ?, ?, ?, ?, 'image', 'public', ?)`
      )
      .bind(mediaId, r2Key, caller.uid, spec.cleanMime, bytes.byteLength, now)
      .run();
    return json({ mediaId, thumbnailUrl: `/api/v1/media/${mediaId}` }, 201, corsHeaders);
  }

  // Signed direct video upload to Cloudinary (server-side SHA-1 signature; API secret never leaves backend)
  if (pathname === '/api/v1/uploads/cloudinary/sign' && method === 'POST') {
    const cloudinary = getCloudinaryConfig(env);
    if (!cloudinary) {
      return json(
        {
          error: 'Cloudinary video storage is not configured on this environment.',
          code: 'cloudinary_not_configured',
        },
        503,
        corsHeaders
      );
    }
    let body: any = {};
    try { body = await request.json(); } catch { return json({ error: 'Invalid JSON.' }, 400, corsHeaders); }
    const spec = resolveUploadSpec(String(body.mimeType || ''), String(body.fileName || ''));
    if (!spec || spec.kind !== 'video') {
      return json(
        { error: 'Unsupported video type. Allowed: MP4, MOV, WebM, 3GP, or M4V.' },
        400,
        corsHeaders
      );
    }
    const totalBytes = Number(body.totalBytes || 0);
    if (!Number.isFinite(totalBytes) || totalBytes <= 0) {
      return json({ error: 'Video file size must be greater than 0 bytes.' }, 400, corsHeaders);
    }
    if (totalBytes > MAX_CLOUDINARY_VIDEO_BYTES) {
      return json(
        {
          error: `Video size exceeds the ${Math.round(MAX_CLOUDINARY_VIDEO_BYTES / (1024 * 1024))} MB limit for Cloudinary uploads.`,
          code: 'file_too_large',
        },
        413,
        corsHeaders
      );
    }

    const uploadId = randomId('upl');
    const mediaId = randomId('med');
    const folder = `joyearn/${sanitizeCloudinaryFolderUid(caller.uid)}`;
    const fullPublicId = `${folder}/${mediaId}`;
    const timestamp = Math.floor(Date.now() / 1000);
    const fileName = String(body.fileName || `${mediaId}.${spec.ext}`).slice(0, 120);
    const signature = await computeCloudinarySignature(
      { folder, public_id: mediaId, timestamp },
      cloudinary.apiSecret
    );
    const now = new Date().toISOString();

    await db
      .prepare(
        `INSERT INTO uploads (upload_id, uid, r2_key, file_name, mime_type, kind, total_bytes, received_bytes, multipart_upload_id, parts_json, status, media_id, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, NULL, '[]', 'uploading', ?, ?, ?)`
      )
      .bind(uploadId, caller.uid, `cloudinary:${fullPublicId}`, fileName, spec.cleanMime, spec.kind, totalBytes, mediaId, now, now)
      .run();

    return json(
      {
        uploadId,
        mediaId,
        cloudName: cloudinary.cloudName,
        apiKey: cloudinary.apiKey,
        timestamp,
        signature,
        folder,
        publicId: mediaId,
        fullPublicId,
        resourceType: 'video',
        uploadUrl: `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudinary.cloudName)}/video/upload`,
        maxBytes: MAX_CLOUDINARY_VIDEO_BYTES,
      },
      201,
      corsHeaders
    );
  }

  // Verify & persist completed Cloudinary video upload into existing D1 uploads + media_objects tables
  if (pathname === '/api/v1/uploads/cloudinary/complete' && method === 'POST') {
    const cloudinary = getCloudinaryConfig(env);
    if (!cloudinary) {
      return json(
        {
          error: 'Cloudinary video storage is not configured on this environment.',
          code: 'cloudinary_not_configured',
        },
        503,
        corsHeaders
      );
    }
    let body: any = {};
    try { body = await request.json(); } catch { return json({ error: 'Invalid JSON.' }, 400, corsHeaders); }
    const uploadId = typeof body.uploadId === 'string' ? body.uploadId.trim() : '';
    if (!/^[A-Za-z0-9_-]{4,120}$/.test(uploadId)) {
      return json({ error: 'Valid uploadId is required.' }, 400, corsHeaders);
    }

    const row = await db.prepare('SELECT * FROM uploads WHERE upload_id = ?').bind(uploadId).first<Record<string, any>>();
    if (!row) return json({ error: 'Upload session not found.' }, 404, corsHeaders);
    if (String(row.uid) !== caller.uid && !caller.isAdmin) {
      return json({ error: 'Forbidden.' }, 403, corsHeaders);
    }
    const storedKey = String(row.r2_key || '');
    if (!storedKey.startsWith('cloudinary:')) {
      return json({ error: 'Upload session is not a Cloudinary upload.' }, 400, corsHeaders);
    }
    const expectedFullPublicId = storedKey.slice('cloudinary:'.length);
    const secureUrl = typeof body.secureUrl === 'string' ? body.secureUrl.trim() : '';
    if (!isValidCloudinarySecureUrl(secureUrl, cloudinary.cloudName, expectedFullPublicId)) {
      return json({ error: 'Invalid or untrusted Cloudinary video URL.' }, 400, corsHeaders);
    }
    if (typeof body.publicId === 'string' && body.publicId.trim() && body.publicId.trim() !== expectedFullPublicId) {
      return json({ error: 'Cloudinary public_id mismatch.' }, 400, corsHeaders);
    }

    const reportedBytes = Number(body.bytes);
    const sizeBytes =
      Number.isFinite(reportedBytes) && reportedBytes > 0 && reportedBytes <= MAX_CLOUDINARY_VIDEO_BYTES
        ? Math.round(reportedBytes)
        : Number(row.total_bytes || 0);
    const mediaId = String(row.media_id || randomId('med'));
    const now = new Date().toISOString();

    await db
      .prepare(
        `INSERT OR IGNORE INTO media_objects (media_id, r2_key, owner_uid, mime_type, size_bytes, kind, visibility, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 'public', ?)`
      )
      .bind(mediaId, storedKey, String(row.uid), String(row.mime_type || 'video/mp4'), sizeBytes, String(row.kind || 'video'), now)
      .run();

    await db
      .prepare("UPDATE uploads SET status = 'ready', received_bytes = ?, updated_at = ? WHERE upload_id = ?")
      .bind(sizeBytes, now, uploadId)
      .run();

    return json(
      {
        uploadId,
        mediaId,
        processingStatus: 'ready',
        storage: 'cloudinary',
        publicId: expectedFullPublicId,
        videoUrl: secureUrl,
        mediaUrl: secureUrl,
        url: secureUrl,
        mimeType: String(row.mime_type || 'video/mp4'),
        size: sizeBytes,
        sizeBytes,
      },
      200,
      corsHeaders
    );
  }

  // Chunked / Multipart Upload Init
  if (pathname === '/api/v1/uploads/init' && method === 'POST') {
    if (!r2) return json({ error: 'Cloudflare R2 bucket (JOYEARN_MEDIA) is not configured.' }, 503, corsHeaders);
    let body: any = {};
    try { body = await request.json(); } catch { return json({ error: 'Invalid JSON.' }, 400, corsHeaders); }
    const spec = resolveUploadSpec(String(body.mimeType || ''), String(body.fileName || ''));
    if (!spec) {
      return json({ error: 'Unsupported media type. Allowed: video (MP4/MOV/WebM/3GP), image (JPG/PNG/WebP/GIF/HEIC), audio (MP3/M4A/WAV/OGG/AAC/WebM).' }, 400, corsHeaders);
    }
    const totalBytes = Number(body.totalBytes || 0);
    if (!Number.isFinite(totalBytes) || totalBytes <= 0 || totalBytes > spec.maxBytes) {
      return json({ error: `File size must be between 1 byte and ${Math.round(spec.maxBytes / (1024 * 1024))} MB.` }, 400, corsHeaders);
    }

    const uploadId = randomId('upl');
    const mediaId = randomId('med');
    const r2Key = `media/${caller.uid}/${mediaId}.${spec.ext}`;
    const fileName = String(body.fileName || `${mediaId}.${spec.ext}`).slice(0, 120);
    const now = new Date().toISOString();

    let multipartId: string | null = null;
    if (totalBytes > 5 * 1024 * 1024 && typeof r2.createMultipartUpload === 'function') {
      const mp = await r2.createMultipartUpload(r2Key, {
        httpMetadata: { contentType: spec.cleanMime, cacheControl: 'public, max-age=31536000, immutable' },
      });
      multipartId = mp.uploadId;
    }

    await db
      .prepare(
        `INSERT INTO uploads (upload_id, uid, r2_key, file_name, mime_type, kind, total_bytes, received_bytes, multipart_upload_id, parts_json, status, media_id, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, '[]', 'uploading', ?, ?, ?)`
      )
      .bind(uploadId, caller.uid, r2Key, fileName, spec.cleanMime, spec.kind, totalBytes, multipartId, mediaId, now, now)
      .run();

    return json({ uploadId, mediaId, kind: spec.kind, chunkSize: 1024 * 1024, status: 'uploading' }, 201, corsHeaders);
  }

  const chunkMatch = pathname.match(/^\/api\/v1\/uploads\/([A-Za-z0-9_-]{4,120})\/chunk$/);
  if (chunkMatch && method === 'PUT') {
    if (!r2) return json({ error: 'Cloudflare R2 bucket (JOYEARN_MEDIA) is not configured.' }, 503, corsHeaders);
    const uploadId = chunkMatch[1];
    const row = await db.prepare('SELECT * FROM uploads WHERE upload_id = ?').bind(uploadId).first<Record<string, any>>();
    if (!row) return json({ error: 'Upload session not found.' }, 404, corsHeaders);
    if (String(row.uid) !== caller.uid && !caller.isAdmin) return json({ error: 'Forbidden.' }, 403, corsHeaders);
    if (String(row.status) === 'cancelled' || String(row.status) === 'ready') {
      return json({ error: `Upload already ${row.status}.` }, 409, corsHeaders);
    }

    const chunkBuf = new Uint8Array(await request.arrayBuffer());
    if (chunkBuf.byteLength === 0) return json({ error: 'Empty chunk.' }, 400, corsHeaders);

    const spec = resolveUploadSpec(String(row.mime_type));
    const maxBytes = spec?.maxBytes || MAX_VIDEO_BYTES;
    const currentReceived = Number(row.received_bytes || 0);
    if (currentReceived + chunkBuf.byteLength > maxBytes) {
      return json({ error: 'Upload exceeds maximum allowed size.' }, 413, corsHeaders);
    }

    const r2Key = String(row.r2_key);
    const multipartId = row.multipart_upload_id ? String(row.multipart_upload_id) : null;
    let parts: CfR2UploadedPart[] = [];
    try { parts = JSON.parse(String(row.parts_json || '[]')); } catch {}

    if (multipartId && typeof r2.resumeMultipartUpload === 'function') {
      const mp = r2.resumeMultipartUpload(r2Key, multipartId);
      const partNumber = parts.length + 1;
      const uploadedPart = await mp.uploadPart(partNumber, chunkBuf);
      parts.push(uploadedPart);
    } else {
      // Single-object incremental append for <= 5 MB uploads in Workers / local test adapters
      const prevObj = currentReceived > 0 ? await r2.get(r2Key) : null;
      const prevBytes = prevObj ? new Uint8Array(await prevObj.arrayBuffer()) : new Uint8Array(0);
      const combined = new Uint8Array(prevBytes.byteLength + chunkBuf.byteLength);
      combined.set(prevBytes, 0);
      combined.set(chunkBuf, prevBytes.byteLength);
      await r2.put(r2Key, combined, {
        httpMetadata: {
          contentType: String(row.mime_type),
          cacheControl: 'public, max-age=31536000, immutable',
        },
      });
    }

    const nextReceived = currentReceived + chunkBuf.byteLength;
    await db
      .prepare('UPDATE uploads SET received_bytes = ?, parts_json = ?, updated_at = ? WHERE upload_id = ?')
      .bind(nextReceived, JSON.stringify(parts), new Date().toISOString(), uploadId)
      .run();

    const total = Math.max(1, Number(row.total_bytes || 1));
    return json(
      { uploadId, receivedBytes: nextReceived, totalBytes: total, percent: Math.min(100, Math.round((nextReceived / total) * 100)) },
      200,
      corsHeaders
    );
  }

  const completeMatch = pathname.match(/^\/api\/v1\/uploads\/([A-Za-z0-9_-]{4,120})\/complete$/);
  if (completeMatch && method === 'POST') {
    if (!r2) return json({ error: 'Cloudflare R2 bucket (JOYEARN_MEDIA) is not configured.' }, 503, corsHeaders);
    const uploadId = completeMatch[1];
    const row = await db.prepare('SELECT * FROM uploads WHERE upload_id = ?').bind(uploadId).first<Record<string, any>>();
    if (!row) return json({ error: 'Upload session not found.' }, 404, corsHeaders);
    if (String(row.uid) !== caller.uid && !caller.isAdmin) return json({ error: 'Forbidden.' }, 403, corsHeaders);
    if (Number(row.received_bytes || 0) <= 0) return json({ error: 'No uploaded bytes received.' }, 400, corsHeaders);

    const r2Key = String(row.r2_key);
    const mediaId = String(row.media_id || randomId('med'));
    const multipartId = row.multipart_upload_id ? String(row.multipart_upload_id) : null;
    if (multipartId && typeof r2.resumeMultipartUpload === 'function') {
      let parts: CfR2UploadedPart[] = [];
      try { parts = JSON.parse(String(row.parts_json || '[]')); } catch {}
      const mp = r2.resumeMultipartUpload(r2Key, multipartId);
      await mp.complete(parts);
    }

    const now = new Date().toISOString();
    await db
      .prepare(
        `INSERT OR IGNORE INTO media_objects (media_id, r2_key, owner_uid, mime_type, size_bytes, kind, visibility, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 'public', ?)`
      )
      .bind(mediaId, r2Key, String(row.uid), String(row.mime_type), Number(row.received_bytes), String(row.kind), now)
      .run();

    await db
      .prepare("UPDATE uploads SET status = 'ready', updated_at = ? WHERE upload_id = ?")
      .bind(now, uploadId)
      .run();

    return json(
      {
        uploadId,
        mediaId,
        processingStatus: 'ready',
        videoUrl: `/api/v1/media/${mediaId}`,
        mediaUrl: `/api/v1/media/${mediaId}`,
        url: `/api/v1/media/${mediaId}`,
        mimeType: String(row.mime_type || 'video/mp4'),
        size: Number(row.received_bytes),
        sizeBytes: Number(row.received_bytes),
      },
      200,
      corsHeaders
    );
  }

  const cancelUploadMatch = pathname.match(/^\/api\/v1\/uploads\/([A-Za-z0-9_-]{4,120})$/);
  if (cancelUploadMatch && method === 'DELETE') {
    const uploadId = cancelUploadMatch[1];
    const row = await db.prepare('SELECT * FROM uploads WHERE upload_id = ?').bind(uploadId).first<Record<string, any>>();
    if (!row) return json({ error: 'Upload session not found.' }, 404, corsHeaders);
    if (String(row.uid) !== caller.uid && !caller.isAdmin) return json({ error: 'Forbidden.' }, 403, corsHeaders);
    if (r2 && !String(row.r2_key || '').startsWith('cloudinary:')) {
      if (row.multipart_upload_id && typeof r2.resumeMultipartUpload === 'function') {
        await r2.resumeMultipartUpload(String(row.r2_key), String(row.multipart_upload_id)).abort().catch(() => {});
      } else {
        await r2.delete(String(row.r2_key)).catch(() => {});
      }
    }
    await db.prepare("UPDATE uploads SET status = 'cancelled', updated_at = ? WHERE upload_id = ?").bind(new Date().toISOString(), uploadId).run();
    return json({ ok: true, uploadId, status: 'cancelled' }, 200, corsHeaders);
  }

  // Publish Post (video / photo / carousel / audio)
  if (pathname === '/api/v1/vlogs' && method === 'POST') {
    let body: any = {};
    try { body = await request.json(); } catch { return json({ error: 'Invalid JSON.' }, 400, corsHeaders); }
    const title = String(body.title || '').trim().slice(0, 120);
    const description = String(body.description || '').trim().slice(0, 400);

    const idempotencyKey =
      typeof body.idempotencyKey === 'string' && /^[A-Za-z0-9_:-]{6,120}$/.test(body.idempotencyKey.trim())
        ? body.idempotencyKey.trim()
        : null;

    if (idempotencyKey) {
      const existing = await db
        .prepare('SELECT * FROM posts WHERE uid = ? AND idempotency_key = ?')
        .bind(caller.uid, idempotencyKey)
        .first<Record<string, any>>();
      if (existing) {
        return json({ vlog: mapPostRow(existing), duplicate: true }, 200, corsHeaders);
      }
    }

    const hashtags = Array.isArray(body.hashtags) ? body.hashtags.map((h: unknown) => String(h || '').slice(0, 40)).slice(0, 12) : [];
    const safety = checkContentSafety([title, description, ...hashtags, String(body.captionsText || '')]);
    if (!safety.ok) return json({ error: safety.reason || 'Content rejected.' }, 400, corsHeaders);

    const rawKind = String(body.mediaKind || body.videoType || 'video').toLowerCase();
    const mediaKind: 'video' | 'photo' | 'carousel' | 'audio' =
      rawKind === 'carousel' ? 'carousel' : rawKind === 'photo' ? 'photo' : rawKind === 'audio' ? 'audio' : 'video';
    const visibility: 'public' | 'unlisted' | 'private' =
      body.visibility === 'private' || body.visibility === 'unlisted' ? body.visibility : 'public';
    const commentPrivacy: 'public' | 'private' = body.commentPrivacy === 'private' ? 'private' : 'public';
    const category = VALID_CATEGORIES.has(String(body.category)) ? String(body.category) : 'other';

    const videoUrl = isSafeMediaUrl(body.videoUrl) ? body.videoUrl.trim() : null;
    const audioUrl = isSafeMediaUrl(body.audioUrl) ? body.audioUrl.trim() : null;
    const photoUrls = Array.isArray(body.photoUrls)
      ? body.photoUrls.filter(isSafeMediaUrl).map((u: string) => u.trim()).slice(0, 10)
      : [];

    if (mediaKind === 'carousel' && photoUrls.length < 1) {
      return json({ error: 'At least one valid photo URL is required for a carousel post.' }, 400, corsHeaders);
    }
    if (mediaKind === 'audio' && !audioUrl && !videoUrl) {
      return json({ error: 'A valid audio URL is required for a voice post.' }, 400, corsHeaders);
    }
    if (mediaKind === 'photo' && !videoUrl && photoUrls.length === 0) {
      return json({ error: 'A valid photo URL is required.' }, 400, corsHeaders);
    }
    if (mediaKind === 'video' && !videoUrl && (!body.videoId || String(body.videoId).length !== 11)) {
      return json({ error: 'A valid video URL is required.' }, 400, corsHeaders);
    }

    // Collect owned media_ids to keep R2 visibility synchronized and allow deletion cleanup
    const linkedMediaIds = new Set<string>();
    for (const candidate of [videoUrl, audioUrl, ...photoUrls]) {
      const mid = extractMediaIdFromUrl(candidate);
      if (mid) linkedMediaIds.add(mid);
    }
    const storageKeys: string[] = [];
    for (const mid of linkedMediaIds) {
      const mRow = await db.prepare('SELECT r2_key, owner_uid FROM media_objects WHERE media_id = ?').bind(mid).first<Record<string, any>>();
      if (mRow) {
        if (String(mRow.owner_uid) !== caller.uid && !caller.isAdmin) {
          return json({ error: 'You cannot attach another user\'s uploaded media.' }, 403, corsHeaders);
        }
        storageKeys.push(String(mRow.r2_key));
        await db.prepare('UPDATE media_objects SET visibility = ? WHERE media_id = ?').bind(visibility, mid).run();
      }
    }

    const userRow = await db
      .prepare('SELECT display_name, photo_url FROM users WHERE uid = ?')
      .bind(caller.uid)
      .first<Record<string, any>>();
    const creatorName = String(body.creatorName || userRow?.display_name || caller.name || 'Guest').slice(0, 80);
    const creatorPhotoURL = String(body.creatorPhotoURL || userRow?.photo_url || caller.photoURL || '').slice(0, 500);

    const postId = typeof body.id === 'string' && SAFE_ID_REGEX.test(body.id) ? body.id : randomId('vlog');
    const primaryVideoUrl =
      mediaKind === 'audio' ? audioUrl || videoUrl : mediaKind === 'carousel' ? photoUrls[0] || videoUrl : videoUrl || photoUrls[0] || null;
    const rawThumb = typeof body.thumbnail === 'string' ? body.thumbnail.trim().slice(0, 2000) : '';
    const safeThumb = rawThumb && (isSafeMediaUrl(rawThumb) || /^data:image\/(png|jpeg|jpg|webp|svg\+xml)/i.test(rawThumb))
      ? rawThumb
      : mediaKind === 'photo' || mediaKind === 'carousel'
        ? primaryVideoUrl || ''
        : '';

    const effectiveVideoType =
      mediaKind === 'carousel' ? 'carousel' : mediaKind === 'photo' ? 'photo' : mediaKind === 'audio' ? 'audio' : body.videoType === 'youtube' ? 'youtube' : body.videoType === 'recorded' ? 'recorded' : 'upload';

    const now = new Date().toISOString();
    await db
      .prepare(
        `INSERT INTO posts
         (id, uid, creator_name, creator_photo_url, title, description, category, entertainment_category, hashtags_json, captions_text, audio_track, media_kind, video_type, video_id, video_url, photo_urls_json, audio_url, audio_duration, video_volume, voice_volume, thumbnail, duration, is_short, visibility, comment_privacy, status, storage_keys_json, idempotency_key, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'approved', ?, ?, ?, ?)`
      )
      .bind(
        postId,
        caller.uid,
        creatorName,
        creatorPhotoURL,
        title,
        description,
        category,
        body.entertainmentCategory ? String(body.entertainmentCategory).slice(0, 60) : null,
        JSON.stringify(hashtags),
        String(body.captionsText || '').slice(0, 1000),
        String(body.audioTrack || '').slice(0, 120),
        mediaKind,
        effectiveVideoType,
        body.videoId ? String(body.videoId).slice(0, 20) : null,
        primaryVideoUrl,
        JSON.stringify(photoUrls),
        audioUrl || (mediaKind === 'audio' ? primaryVideoUrl : null),
        body.audioDuration ? String(body.audioDuration).slice(0, 20) : null,
        Number.isFinite(Number(body.videoVolume)) ? Math.max(0, Math.min(1, Number(body.videoVolume))) : 1,
        Number.isFinite(Number(body.voiceVolume)) ? Math.max(0, Math.min(1, Number(body.voiceVolume))) : 1,
        safeThumb,
        String(body.duration || '0:00').slice(0, 20),
        body.isShort === false ? 0 : 1,
        visibility,
        commentPrivacy,
        JSON.stringify(storageKeys),
        idempotencyKey,
        now,
        now
      )
      .run();

    const saved = await db.prepare('SELECT * FROM posts WHERE id = ?').bind(postId).first<Record<string, any>>();
    if (visibility === 'public') {
      await enqueueOrRunNotification(
        {
          kind: 'new_post_broadcast',
          post: { id: postId, uid: caller.uid, creatorName, title, mediaKind },
        },
        env,
        waitUntil
      );
    }

    return json({ vlog: mapPostRow(saved!) }, 201, corsHeaders);
  }

  // Edit Post (Owner/Admin only)
  const vlogMutateMatch = pathname.match(/^\/api\/v1\/vlogs\/([A-Za-z0-9_-]{4,120})$/);
  if (vlogMutateMatch && (method === 'PATCH' || method === 'PUT')) {
    const postId = vlogMutateMatch[1];
    const existing = await db.prepare('SELECT * FROM posts WHERE id = ?').bind(postId).first<Record<string, any>>();
    if (!existing) return json({ error: 'Post not found.' }, 404, corsHeaders);
    if (String(existing.uid) !== caller.uid && !caller.isAdmin) {
      return json({ error: 'Not authorized to edit this post.' }, 403, corsHeaders);
    }

    let body: any = {};
    try { body = await request.json(); } catch { return json({ error: 'Invalid JSON.' }, 400, corsHeaders); }
    const nextTitle = typeof body.title === 'string' && body.title.trim() ? body.title.trim().slice(0, 120) : String(existing.title);
    const nextDesc = typeof body.description === 'string' ? body.description.trim().slice(0, 400) : String(existing.description);
    const nextVis = body.visibility === 'private' || body.visibility === 'unlisted' || body.visibility === 'public'
      ? body.visibility
      : String(existing.visibility);
    const nextCommentPriv = body.commentPrivacy === 'private' || body.commentPrivacy === 'public'
      ? body.commentPrivacy
      : String(existing.comment_privacy);
    const safety = checkContentSafety([nextTitle, nextDesc]);
    if (!safety.ok) return json({ error: safety.reason || 'Content rejected.' }, 400, corsHeaders);

    const now = new Date().toISOString();
    await db
      .prepare('UPDATE posts SET title = ?, description = ?, visibility = ?, comment_privacy = ?, updated_at = ? WHERE id = ?')
      .bind(nextTitle, nextDesc, nextVis, nextCommentPriv, now, postId)
      .run();

    // Sync media object visibility
    const linked = [existing.video_url, existing.audio_url].map((u) => extractMediaIdFromUrl(u ? String(u) : null)).filter(Boolean) as string[];
    try {
      const photos = JSON.parse(String(existing.photo_urls_json || '[]')) as string[];
      for (const pu of photos) {
        const mid = extractMediaIdFromUrl(pu);
        if (mid) linked.push(mid);
      }
    } catch {}
    for (const mid of new Set(linked)) {
      await db.prepare('UPDATE media_objects SET visibility = ? WHERE media_id = ?').bind(nextVis, mid).run();
    }

    const updated = await db.prepare('SELECT * FROM posts WHERE id = ?').bind(postId).first<Record<string, any>>();
    return json({ vlog: mapPostRow(updated!) }, 200, corsHeaders);
  }

  // Delete Post (Owner/Admin only; deletes private R2 objects)
  if (vlogMutateMatch && method === 'DELETE') {
    const postId = vlogMutateMatch[1];
    const existing = await db.prepare('SELECT * FROM posts WHERE id = ?').bind(postId).first<Record<string, any>>();
    if (!existing) return json({ error: 'Post not found.' }, 404, corsHeaders);
    if (String(existing.uid) !== caller.uid && !caller.isAdmin) {
      return json({ error: 'Not authorized to delete this post.' }, 403, corsHeaders);
    }

    if (r2) {
      let keys: string[] = [];
      try { keys = JSON.parse(String(existing.storage_keys_json || '[]')); } catch {}
      if (keys.length > 0) {
        await r2.delete(keys).catch(() => {});
      }
    }
    await db.prepare('DELETE FROM posts WHERE id = ?').bind(postId).run();
    return json({ ok: true, deletedId: postId }, 200, corsHeaders);
  }

  // Like / Unlike Post — Atomic & race-proof (one unique row per user per post; exact COUNT(*))
  const likeMatch = pathname.match(/^\/api\/v1\/vlogs\/([A-Za-z0-9_-]{4,120})\/like$/);
  if (likeMatch && method === 'POST') {
    const postId = likeMatch[1];
    const post = await db.prepare('SELECT id, uid, title FROM posts WHERE id = ?').bind(postId).first<Record<string, any>>();
    if (!post) return json({ error: 'Post not found.' }, 404, corsHeaders);

    const delRes = await db
      .prepare('DELETE FROM post_likes WHERE post_id = ? AND uid = ?')
      .bind(postId, caller.uid)
      .run();

    let liked = false;
    if (Number(delRes.meta?.changes || 0) === 0) {
      const insRes = await db
        .prepare('INSERT OR IGNORE INTO post_likes (post_id, uid, created_at) VALUES (?, ?, ?)')
        .bind(postId, caller.uid, new Date().toISOString())
        .run();
      liked = true;
      if (Number(insRes.meta?.changes || 0) > 0 && String(post.uid) !== caller.uid) {
        await enqueueOrRunNotification(
          {
            kind: 'single',
            notification: {
              targetUid: String(post.uid),
              actorUid: caller.uid,
              actorName: caller.name,
              type: 'like',
              category: 'likes',
              title: 'New Like',
              message: `${caller.name} liked "${String(post.title || 'your post')}"`,
              postId,
              targetType: 'post',
              targetId: postId,
              idempotencyKey: `like:${postId}:${caller.uid}`,
            },
          },
          env,
          waitUntil
        );
      }
    }

    const cntRow = await db
      .prepare('SELECT COUNT(*) AS cnt FROM post_likes WHERE post_id = ?')
      .bind(postId)
      .first<{ cnt: number }>();
    const exactCount = Number(cntRow?.cnt || 0);
    await db.prepare('UPDATE posts SET like_count = ? WHERE id = ?').bind(exactCount, postId).run();
    return json({ liked, likeCount: exactCount }, 200, corsHeaders);
  }

  // Save / Unsave Post or Watch item — Strictly private to caller.uid (never touches likes or notifications)
  const saveMatch = pathname.match(/^\/api\/v1\/vlogs\/([A-Za-z0-9_-]{1,120})\/save$/);
  if (saveMatch && method === 'POST') {
    const postId = saveMatch[1];
    let body: any = {};
    try {
      const text = await request.text();
      if (text.trim()) body = JSON.parse(text);
    } catch {
      return json({ error: 'Invalid JSON.' }, 400, corsHeaders);
    }
    const rawCol = body.collection === undefined ? 'saved' : String(body.collection).trim();
    if (rawCol !== 'saved' && rawCol !== 'playlist') {
      return json({ error: 'Invalid collection.' }, 400, corsHeaders);
    }
    const collection: 'saved' | 'playlist' = rawCol;
    const desiredSaved = typeof body.saved === 'boolean' ? body.saved : undefined;

    try {
      let saved: boolean;
      if (desiredSaved === true) {
        await db
          .prepare(
            'INSERT OR IGNORE INTO saved_posts (uid, post_id, collection, created_at) VALUES (?, ?, ?, ?)'
          )
          .bind(caller.uid, postId, collection, new Date().toISOString())
          .run();
        saved = true;
      } else if (desiredSaved === false) {
        await db
          .prepare('DELETE FROM saved_posts WHERE uid = ? AND post_id = ? AND collection = ?')
          .bind(caller.uid, postId, collection)
          .run();
        saved = false;
      } else {
        const delRes = await db
          .prepare('DELETE FROM saved_posts WHERE uid = ? AND post_id = ? AND collection = ?')
          .bind(caller.uid, postId, collection)
          .run();
        if (Number(delRes.meta?.changes || 0) > 0) {
          saved = false;
        } else {
          await db
            .prepare(
              'INSERT OR IGNORE INTO saved_posts (uid, post_id, collection, created_at) VALUES (?, ?, ?, ?)'
            )
            .bind(caller.uid, postId, collection, new Date().toISOString())
            .run();
          saved = true;
        }
      }

      const savedRes = await db
        .prepare(
          'SELECT post_id FROM saved_posts WHERE uid = ? AND collection = ? ORDER BY created_at DESC LIMIT 500'
        )
        .bind(caller.uid, collection)
        .all<{ post_id: string }>();
      const savedIds = (savedRes.results || []).map((r) => String(r.post_id));
      return json(
        { saved, savedIds, collection },
        200,
        { ...corsHeaders, 'Cache-Control': 'private, no-store' }
      );
    } catch (err: any) {
      const msg = String(err?.message || '');
      if (/no such table/i.test(msg)) {
        return json({ error: 'Saved items sync is temporarily unavailable.' }, 503, corsHeaders);
      }
      throw err;
    }
  }

  // Create Comment / Reply (duplicate-submission guard + exact COUNT(*))
  const commentPostMatch = pathname.match(/^\/api\/v1\/vlogs\/([A-Za-z0-9_-]{4,120})\/comments$/);
  if (commentPostMatch && method === 'POST') {
    const postId = commentPostMatch[1];
    const post = await db.prepare('SELECT id, uid, title, comment_privacy FROM posts WHERE id = ?').bind(postId).first<Record<string, any>>();
    if (!post) return json({ error: 'Post not found.' }, 404, corsHeaders);
    const isOwner = caller.uid === String(post.uid) || caller.isAdmin;
    if (String(post.comment_privacy) === 'private' && !isOwner) {
      return json({ error: 'Comments are private for this post.' }, 403, corsHeaders);
    }

    let body: any = {};
    try { body = await request.json(); } catch { return json({ error: 'Invalid JSON.' }, 400, corsHeaders); }
    const text = String(body.text || '').trim().slice(0, 400);
    if (!text) return json({ error: 'Comment text is required.' }, 400, corsHeaders);
    if (!checkContentSafety([text]).ok) {
      return json({ error: 'Comment blocked by Family Safety Guidelines.' }, 400, corsHeaders);
    }

    // Prevent rapid duplicate identical comment submissions from the same user
    const recentDup = await db
      .prepare(
        `SELECT id, created_at FROM comments
         WHERE post_id = ? AND uid = ? AND LOWER(text) = LOWER(?)
         ORDER BY created_at DESC LIMIT 1`
      )
      .bind(postId, caller.uid, text)
      .first<{ id: string; created_at: string }>();
    if (recentDup && Date.now() - new Date(recentDup.created_at).getTime() < 10_000) {
      return json({ error: 'You already posted this comment.' }, 409, corsHeaders);
    }

    const parentId = typeof body.parentId === 'string' && body.parentId.trim() ? body.parentId.trim().slice(0, 120) : null;
    const commentId = randomId('c');
    const authorName = String(body.authorName || caller.name || 'Learner').slice(0, 80);
    const authorPhotoURL = String(body.authorPhotoURL || caller.photoURL || '').slice(0, 500);
    const mentions = Array.from(new Set((text.match(/@([a-zA-Z0-9_.-]{2,32})/g) || []).map((m) => m.slice(1))));
    const now = new Date().toISOString();

    await db
      .prepare(
        `INSERT INTO comments (id, post_id, uid, parent_id, author_name, author_photo_url, text, mentions_json, like_count, report_count, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?)`
      )
      .bind(commentId, postId, caller.uid, parentId, authorName, authorPhotoURL, text, JSON.stringify(mentions), now)
      .run();

    const cntRow = await db
      .prepare('SELECT COUNT(*) AS cnt FROM comments WHERE post_id = ? AND report_count < 3')
      .bind(postId)
      .first<{ cnt: number }>();
    const commentCount = Number(cntRow?.cnt || 0);
    await db.prepare('UPDATE posts SET comment_count = ? WHERE id = ?').bind(commentCount, postId).run();

    if (parentId) {
      const parent = await db.prepare('SELECT uid FROM comments WHERE id = ?').bind(parentId).first<{ uid: string }>();
      if (parent && String(parent.uid) !== caller.uid) {
        await enqueueOrRunNotification(
          {
            kind: 'single',
            notification: {
              targetUid: String(parent.uid),
              actorUid: caller.uid,
              actorName: authorName,
              type: 'reply',
              category: 'replies',
              title: 'New Reply',
              message: `${authorName} replied to your comment on "${String(post.title || 'a post')}"`,
              postId,
              commentId,
              targetType: 'comment',
              targetId: commentId,
              idempotencyKey: `reply:${commentId}:${String(parent.uid)}`,
            },
          },
          env,
          waitUntil
        );
      }
    } else if (String(post.uid) !== caller.uid) {
      await enqueueOrRunNotification(
        {
          kind: 'single',
          notification: {
            targetUid: String(post.uid),
            actorUid: caller.uid,
            actorName: authorName,
            type: 'comment',
            category: 'comments',
            title: 'New Comment',
            message: `${authorName} commented on "${String(post.title || 'your post')}"`,
            postId,
            commentId,
            targetType: 'comment',
            targetId: commentId,
            idempotencyKey: `comment:${commentId}:${String(post.uid)}`,
          },
        },
        env,
        waitUntil
      );
    }

    return json(
      {
        comment: {
          id: commentId,
          vlogId: postId,
          uid: caller.uid,
          parentId,
          authorName,
          authorPhotoURL,
          text,
          mentions,
          likeCount: 0,
          likedByMe: false,
          createdAt: now,
        },
        commentCount,
      },
      201,
      corsHeaders
    );
  }

  // Edit Comment (author or admin only)
  const commentPatchMatch = pathname.match(/^\/api\/v1\/vlogs\/([A-Za-z0-9_-]{4,120})\/comments\/([A-Za-z0-9_-]{4,120})$/);
  if (commentPatchMatch && method === 'PATCH') {
    const [, postId, commentId] = commentPatchMatch;
    const row = await db.prepare('SELECT * FROM comments WHERE id = ? AND post_id = ?').bind(commentId, postId).first<Record<string, any>>();
    if (!row) return json({ error: 'Comment not found.' }, 404, corsHeaders);
    if (String(row.uid) !== caller.uid && !caller.isAdmin) {
      return json({ error: 'You can only edit your own comments.' }, 403, corsHeaders);
    }
    let body: any = {};
    try { body = await request.json(); } catch { return json({ error: 'Invalid JSON.' }, 400, corsHeaders); }
    const text = String(body.text || '').trim().slice(0, 400);
    if (!text) return json({ error: 'Comment text is required.' }, 400, corsHeaders);
    if (!checkContentSafety([text]).ok) {
      return json({ error: 'Comment blocked by Family Safety Guidelines.' }, 400, corsHeaders);
    }
    const mentions = Array.from(new Set((text.match(/@([a-zA-Z0-9_.-]{2,32})/g) || []).map((m) => m.slice(1))));
    await db
      .prepare('UPDATE comments SET text = ?, mentions_json = ? WHERE id = ? AND post_id = ?')
      .bind(text, JSON.stringify(mentions), commentId, postId)
      .run();
    const likeRow = await db
      .prepare('SELECT COUNT(*) AS cnt FROM comment_likes WHERE comment_id = ?')
      .bind(commentId)
      .first<{ cnt: number }>();
    return json(
      {
        comment: {
          id: commentId,
          vlogId: postId,
          uid: String(row.uid),
          parentId: row.parent_id ? String(row.parent_id) : undefined,
          authorName: String(row.author_name || 'Learner'),
          authorPhotoURL: String(row.author_photo_url || ''),
          text,
          mentions,
          likeCount: Number(likeRow?.cnt || 0),
          createdAt: String(row.created_at),
        },
      },
      200,
      corsHeaders
    );
  }

  // Toggle Comment Like (atomic, unique per user per comment)
  const commentLikeMatch = pathname.match(/^\/api\/v1\/vlogs\/([A-Za-z0-9_-]{4,120})\/comments\/([A-Za-z0-9_-]{4,120})\/like$/);
  if (commentLikeMatch && method === 'POST') {
    const [, postId, commentId] = commentLikeMatch;
    const exists = await db
      .prepare('SELECT id FROM comments WHERE id = ? AND post_id = ?')
      .bind(commentId, postId)
      .first<{ id: string }>();
    if (!exists) return json({ error: 'Comment not found.' }, 404, corsHeaders);

    const delRes = await db
      .prepare('DELETE FROM comment_likes WHERE comment_id = ? AND uid = ?')
      .bind(commentId, caller.uid)
      .run();
    let liked = false;
    if (Number(delRes.meta?.changes || 0) === 0) {
      await db
        .prepare('INSERT OR IGNORE INTO comment_likes (comment_id, uid, created_at) VALUES (?, ?, ?)')
        .bind(commentId, caller.uid, new Date().toISOString())
        .run();
      liked = true;
    }
    const cntRow = await db
      .prepare('SELECT COUNT(*) AS cnt FROM comment_likes WHERE comment_id = ?')
      .bind(commentId)
      .first<{ cnt: number }>();
    const likeCount = Number(cntRow?.cnt || 0);
    await db.prepare('UPDATE comments SET like_count = ? WHERE id = ?').bind(likeCount, commentId).run();
    return json({ liked, likeCount }, 200, corsHeaders);
  }

  // Delete Comment (comment author, post owner, or admin)
  const commentDelMatch = pathname.match(/^\/api\/v1\/vlogs\/([A-Za-z0-9_-]{4,120})\/comments\/([A-Za-z0-9_-]{4,120})$/);
  if (commentDelMatch && method === 'DELETE') {
    const [, postId, commentId] = commentDelMatch;
    const row = await db.prepare('SELECT uid FROM comments WHERE id = ? AND post_id = ?').bind(commentId, postId).first<{ uid: string }>();
    if (!row) return json({ error: 'Comment not found.' }, 404, corsHeaders);
    const post = await db.prepare('SELECT uid FROM posts WHERE id = ?').bind(postId).first<{ uid: string }>();
    if (String(row.uid) !== caller.uid && String(post?.uid || '') !== caller.uid && !caller.isAdmin) {
      return json({ error: 'Forbidden.' }, 403, corsHeaders);
    }
    await db.prepare('DELETE FROM comments WHERE id = ?').bind(commentId).run();
    const cntRow = await db
      .prepare('SELECT COUNT(*) AS cnt FROM comments WHERE post_id = ? AND report_count < 3')
      .bind(postId)
      .first<{ cnt: number }>();
    const commentCount = Number(cntRow?.cnt || 0);
    await db.prepare('UPDATE posts SET comment_count = ? WHERE id = ?').bind(commentCount, postId).run();
    return json({ ok: true, deleted: true, commentCount }, 200, corsHeaders);
  }

  // Real Follow / Unfollow Toggle (backed by user_follows)
  const followMatch = pathname.match(/^\/api\/v1\/channels\/([A-Za-z0-9_-]{3,120})\/follow$/);
  if (followMatch && method === 'POST') {
    const targetUid = followMatch[1];
    if (targetUid === caller.uid) {
      return json({ error: 'You cannot follow yourself.' }, 400, corsHeaders);
    }
    try {
      const delRes = await db
        .prepare('DELETE FROM user_follows WHERE follower_uid = ? AND target_uid = ?')
        .bind(caller.uid, targetUid)
        .run();
      let following = false;
      if (Number(delRes.meta?.changes || 0) === 0) {
        await db
          .prepare('INSERT OR IGNORE INTO user_follows (follower_uid, target_uid, created_at) VALUES (?, ?, ?)')
          .bind(caller.uid, targetUid, new Date().toISOString())
          .run();
        following = true;
      }
      const followerRow = await db
        .prepare('SELECT COUNT(*) AS cnt FROM user_follows WHERE target_uid = ?')
        .bind(targetUid)
        .first<{ cnt: number }>();
      return json({ following, followersCount: Number(followerRow?.cnt || 0) }, 200, corsHeaders);
    } catch {
      return json({ error: 'Follow service is not configured yet.' }, 503, corsHeaders);
    }
  }

  // Notifications Center
  if (pathname === '/api/v1/notifications' && method === 'GET') {
    const category = String(url.searchParams.get('category') || 'all').toLowerCase();
    const res = await db
      .prepare('SELECT * FROM notifications WHERE target_uid = ? ORDER BY created_at DESC LIMIT 80')
      .bind(caller.uid)
      .all<Record<string, any>>();
    const allMine = (res.results || []).map((n) => ({
      id: String(n.id),
      targetUid: String(n.target_uid),
      actorUid: String(n.actor_uid),
      actorName: String(n.actor_name),
      type: String(n.type),
      category: String(n.category),
      title: String(n.title),
      message: String(n.message),
      vlogId: n.post_id ? String(n.post_id) : undefined,
      postId: n.post_id ? String(n.post_id) : undefined,
      commentId: n.comment_id ? String(n.comment_id) : undefined,
      targetType: n.target_type ? String(n.target_type) : undefined,
      targetId: n.target_id ? String(n.target_id) : undefined,
      deliveryStatus: String(n.delivery_status || 'in_app_only'),
      read: Boolean(Number(n.is_read || 0)),
      createdAt: String(n.created_at),
    }));
    const filtered =
      category === 'social'
        ? allMine.filter((n) => ['new_content', 'likes', 'comments', 'replies'].includes(n.category))
        : category === 'official'
          ? allMine.filter((n) => ['announcements', 'account_notices', 'security'].includes(n.category))
          : allMine;
    const pushInfo = getPushProviderStatus(env);
    return json(
      {
        notifications: filtered,
        unreadCount: allMine.filter((n) => !n.read).length,
        totalCount: allMine.length,
        fcmConfigured: pushInfo.configured,
        pushConfigured: pushInfo.configured,
        pushProvider: pushInfo.provider,
        queueConfigured: Boolean(env.NOTIFICATION_QUEUE),
      },
      200,
      corsHeaders
    );
  }

  if (pathname === '/api/v1/notifications/read' && method === 'POST') {
    await db.prepare('UPDATE notifications SET is_read = 1 WHERE target_uid = ?').bind(caller.uid).run();
    return json({ ok: true, unreadCount: 0 }, 200, corsHeaders);
  }

  const notifReadOneMatch = pathname.match(/^\/api\/v1\/notifications\/([A-Za-z0-9_-]{4,120})\/read$/);
  if (notifReadOneMatch && method === 'POST') {
    const notifId = notifReadOneMatch[1];
    await db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND target_uid = ?').bind(notifId, caller.uid).run();
    const unreadRow = await db
      .prepare('SELECT COUNT(*) AS cnt FROM notifications WHERE target_uid = ? AND is_read = 0')
      .bind(caller.uid)
      .first<{ cnt: number }>();
    return json({ ok: true, notifId, unreadCount: Number(unreadRow?.cnt || 0) }, 200, corsHeaders);
  }

  // Push Subscription Registry (provider-agnostic: WebPush, OneSignal, ntfy, Webhook)
  if (pathname === '/api/v1/push/status' && method === 'GET') {
    const res = await db
      .prepare('SELECT platform, provider FROM push_subscriptions WHERE uid = ?')
      .bind(caller.uid)
      .all<{ platform: string; provider: string }>();
    const subs = res.results || [];
    const pushInfo = getPushProviderStatus(env);
    return json(
      {
        fcmConfigured: pushInfo.configured,
        pushConfigured: pushInfo.configured,
        pushProvider: pushInfo.provider,
        queueConfigured: Boolean(env.NOTIFICATION_QUEUE),
        registeredTokensCount: subs.length,
        platforms: Array.from(new Set(subs.map((s) => s.platform))),
      },
      200,
      corsHeaders
    );
  }

  if (pathname === '/api/v1/push/register' && method === 'POST') {
    let body: any = {};
    try { body = await request.json(); } catch { return json({ error: 'Invalid JSON.' }, 400, corsHeaders); }
    const token = typeof body.token === 'string' ? body.token.trim() : '';
    if (token.length < 16 || token.length > 1024 || /\s/.test(token)) {
      return json({ error: 'Valid push token or subscription endpoint required.' }, 400, corsHeaders);
    }
    const platform = body.platform === 'android' ? 'android' : 'web';
    const provider = ['webpush', 'onesignal', 'ntfy', 'webhook', 'fcm'].includes(body.provider)
      ? body.provider
      : platform === 'android'
        ? 'onesignal'
        : 'webpush';

    // Detach token from any previous UID on device account switch
    await db.prepare('DELETE FROM push_subscriptions WHERE token_or_endpoint = ? AND uid != ?').bind(token, caller.uid).run();
    await db
      .prepare(
        `INSERT OR REPLACE INTO push_subscriptions (id, uid, provider, platform, token_or_endpoint, keys_json, device_label, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        randomId('sub'),
        caller.uid,
        provider,
        platform,
        token,
        body.keys ? JSON.stringify(body.keys) : null,
        body.deviceLabel ? String(body.deviceLabel).slice(0, 60) : null,
        new Date().toISOString()
      )
      .run();

    const cntRow = await db
      .prepare('SELECT COUNT(*) AS cnt FROM push_subscriptions WHERE uid = ?')
      .bind(caller.uid)
      .first<{ cnt: number }>();
    const pushInfo = getPushProviderStatus(env);
    return json(
      {
        registered: true,
        provider,
        platform,
        registeredTokensCount: Number(cntRow?.cnt || 0),
        fcmConfigured: pushInfo.configured,
        pushConfigured: pushInfo.configured,
      },
      201,
      corsHeaders
    );
  }

  if (pathname === '/api/v1/push/unregister' && method === 'DELETE') {
    let body: any = {};
    try { body = await request.json(); } catch {}
    const token = typeof body?.token === 'string' ? body.token.trim() : '';
    if (token) {
      await db.prepare('DELETE FROM push_subscriptions WHERE uid = ? AND token_or_endpoint = ?').bind(caller.uid, token).run();
    } else {
      await db.prepare('DELETE FROM push_subscriptions WHERE uid = ?').bind(caller.uid).run();
    }
    return json({ unregistered: true }, 200, corsHeaders);
  }

  if (pathname === '/api/v1/push/preferences' && method === 'GET') {
    const row = await db.prepare('SELECT * FROM notification_preferences WHERE uid = ?').bind(caller.uid).first<Record<string, any>>();
    return json(
      {
        preferences: {
          newContent: row ? Number(row.new_content ?? 1) === 1 : true,
          likes: row ? Number(row.likes ?? 1) === 1 : true,
          comments: row ? Number(row.comments ?? 1) === 1 : true,
          replies: row ? Number(row.replies ?? 1) === 1 : true,
          announcements: row ? Number(row.announcements ?? 1) === 1 : true,
          accountNotices: row ? Number(row.account_notices ?? 1) === 1 : true,
          securityNotices: true,
          updatedAt: row ? String(row.updated_at) : new Date(0).toISOString(),
        },
      },
      200,
      corsHeaders
    );
  }

  if (pathname === '/api/v1/push/preferences' && method === 'PUT') {
    let body: any = {};
    try { body = await request.json(); } catch { return json({ error: 'Invalid JSON.' }, 400, corsHeaders); }
    const existing = await db.prepare('SELECT * FROM notification_preferences WHERE uid = ?').bind(caller.uid).first<Record<string, any>>();
    const prefs = {
      newContent: typeof body.newContent === 'boolean' ? body.newContent : existing ? Number(existing.new_content ?? 1) === 1 : true,
      likes: typeof body.likes === 'boolean' ? body.likes : existing ? Number(existing.likes ?? 1) === 1 : true,
      comments: typeof body.comments === 'boolean' ? body.comments : existing ? Number(existing.comments ?? 1) === 1 : true,
      replies: typeof body.replies === 'boolean' ? body.replies : existing ? Number(existing.replies ?? 1) === 1 : true,
      announcements: typeof body.announcements === 'boolean' ? body.announcements : existing ? Number(existing.announcements ?? 1) === 1 : true,
      accountNotices: typeof body.accountNotices === 'boolean' ? body.accountNotices : existing ? Number(existing.account_notices ?? 1) === 1 : true,
      securityNotices: true,
      updatedAt: new Date().toISOString(),
    };
    await db
      .prepare(
        `INSERT OR REPLACE INTO notification_preferences
         (uid, new_content, likes, comments, replies, announcements, account_notices, security_notices, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)`
      )
      .bind(
        caller.uid,
        prefs.newContent ? 1 : 0,
        prefs.likes ? 1 : 0,
        prefs.comments ? 1 : 0,
        prefs.replies ? 1 : 0,
        prefs.announcements ? 1 : 0,
        prefs.accountNotices ? 1 : 0,
        prefs.updatedAt
      )
      .run();
    return json({ preferences: prefs }, 200, corsHeaders);
  }

  // Official announcements (admin only)
  if (pathname === '/api/v1/admin/announcements' && method === 'POST') {
    if (!caller.isAdmin) return json({ error: 'Admin access required.' }, 403, corsHeaders);
    let body: any = {};
    try { body = await request.json(); } catch { return json({ error: 'Invalid JSON.' }, 400, corsHeaders); }
    const title = String(body.title || '').trim().slice(0, 120);
    const message = String(body.message || '').trim().slice(0, 500);
    const type = ['announcement', 'platform_update', 'security'].includes(body.type) ? body.type : 'announcement';
    if (!title || !message) return json({ error: 'Title and message required.' }, 400, corsHeaders);
    const annId = randomId('ann');
    const now = new Date().toISOString();
    await db
      .prepare('INSERT INTO announcements (id, title, message, type, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(annId, title, message, type, caller.uid, now)
      .run();
    await enqueueOrRunNotification(
      { kind: 'announcement_broadcast', announcement: { id: annId, actorUid: caller.uid, title, message, type } },
      env,
      waitUntil
    );
    return json({ id: annId, title, message, type, createdAt: now }, 201, corsHeaders);
  }

  // ---------------------------------------------------------------------------
  // 8. ATOMIC CLOUDFLARE D1 WALLET & IDEMPOTENT REWARD LEDGER
  // ---------------------------------------------------------------------------
  const WALLET_TX_ID_REGEX = /^[A-Za-z0-9_.:-]{4,140}$/;
  const WALLET_VALID_CATEGORIES = new Set([
    'verified_rewarded_ad',
    'task_reward',
    'activity_xp',
    'eligible_activity',
    'daily_reward',
    'referral',
    'general',
  ]);
  const isProhibitedWalletMint = (activityRef: string, reason: string): boolean => {
    const combined = `${activityRef} ${reason}`.toLowerCase();
    return (
      combined.includes('welcome_bonus') ||
      combined.includes('welcome bonus') ||
      combined.includes('signup_bonus') ||
      combined.includes('free_points') ||
      combined.includes('admob_reward') ||
      combined.includes('rewarded_ad') ||
      combined.includes('ad_bonus') ||
      combined.includes('interstitial_reward')
    );
  };
  const mapWalletRow = (row: Record<string, any> | null, todayKey: string) => {
    const points = Math.max(0, Number(row?.joy_points ?? 0));
    const totalEarned = Math.max(points, Number(row?.total_earned ?? points));
    const todayPoints =
      row && String(row.today_date_key || '') === todayKey
        ? Math.max(0, Number(row.today_points ?? 0))
        : 0;
    const eligibleUsdCents = Math.max(0, Number(row?.eligible_usd_cents ?? 0));
    const convertedUsdCents = Math.max(0, Number(row?.converted_usd_cents ?? 0));
    return {
      points,
      totalEarned,
      todayPoints,
      streakDays: Math.max(0, Number(row?.streak_days ?? 0)),
      taskPoints: Math.max(0, Number(row?.task_points ?? 0)),
      activityXp: Math.max(0, Number(row?.activity_xp ?? 0)),
      dailyRewardPoints: Math.max(0, Number(row?.daily_reward_points ?? 0)),
      referralPoints: Math.max(0, Number(row?.referral_points ?? 0)),
      eligiblePoints: Math.max(0, Number(row?.eligible_points ?? 0)),
      totalEligiblePointsEarned: Math.max(0, Number(row?.total_eligible_points_earned ?? 0)),
      convertedDollarBalance: +(convertedUsdCents / 100).toFixed(2),
      approvedBalanceUSD: +((Math.max(eligibleUsdCents, convertedUsdCents)) / 100).toFixed(2),
      conversionCount: Math.max(0, Number(row?.conversion_count ?? 0)),
    };
  };
  const mapLedgerRows = (rows: Record<string, any>[]) =>
    rows.map((r) => ({
      txId: String(r.tx_id),
      uid: String(r.uid),
      points: Number(r.delta_points ?? 0),
      balanceAfter: Number(r.balance_after ?? 0),
      reason: String(r.reason || 'Reward transaction'),
      activityRef: String(r.activity_ref || r.source || 'activity'),
      category: String(r.category || 'task_reward'),
      status: String(r.status || 'verified'),
      createdAt: String(r.created_at),
    }));

  if (pathname === '/api/v1/wallet/balance' && method === 'GET') {
    const todayKey = (url.searchParams.get('todayKey') || new Date().toISOString().slice(0, 10)).slice(0, 10);
    try {
      const accountRow = await db
        .prepare('SELECT * FROM wallet_accounts WHERE uid = ?')
        .bind(caller.uid)
        .first<Record<string, any>>();
      const ledgerRes = await db
        .prepare('SELECT * FROM wallet_ledger WHERE uid = ? ORDER BY created_at DESC LIMIT 150')
        .bind(caller.uid)
        .all<Record<string, any>>();
      return json(
        {
          ok: true,
          exists: Boolean(accountRow),
          syncStatus: 'verified',
          ...mapWalletRow(accountRow, todayKey),
          transactions: mapLedgerRows(ledgerRes.results || []),
        },
        200,
        corsHeaders
      );
    } catch (err: any) {
      const msg = String(err?.message || '');
      if (msg.toLowerCase().includes('no such column')) {
        return json(
          {
            error: 'Wallet schema migration 0002_wallet_ledger_expansion.sql is not yet applied.',
            code: 'migration_required',
          },
          503,
          corsHeaders
        );
      }
      return json({ error: 'Unable to load wallet balance.' }, 500, corsHeaders);
    }
  }

  if (pathname === '/api/v1/wallet/transactions' && method === 'POST') {
    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return json({ status: 'rejected', error: 'Invalid JSON payload.' }, 400, corsHeaders);
    }

    const txId = typeof body.txId === 'string' ? body.txId.trim() : '';
    if (!WALLET_TX_ID_REGEX.test(txId)) {
      return json({ status: 'rejected', error: 'Valid unique transaction ID is required.' }, 400, corsHeaders);
    }

    const rawDelta = Number(body.pointsDelta);
    const cleanDelta = Number.isFinite(rawDelta) ? Math.round(rawDelta) : 0;
    if (cleanDelta === 0 || cleanDelta < -100000 || cleanDelta > 1000) {
      return json({ status: 'rejected', error: 'Invalid points amount.' }, 400, corsHeaders);
    }

    const category = WALLET_VALID_CATEGORIES.has(body.category)
      ? String(body.category)
      : 'task_reward';
    const activityRef = String(body.activityRef || 'activity').trim().slice(0, 100) || 'activity';
    const reason = String(body.reason || 'Reward transaction').trim().slice(0, 200) || 'Reward transaction';
    const todayKey = /^\d{4}-\d{2}-\d{2}$/.test(String(body.todayKey || ''))
      ? String(body.todayKey)
      : new Date().toISOString().slice(0, 10);
    const sdkVerified = Boolean(body.sdkVerified);
    const streakDaysInput =
      typeof body.streakDays === 'number' && Number.isFinite(body.streakDays)
        ? Math.max(0, Math.min(3650, Math.floor(body.streakDays)))
        : null;

    // Enforce strict server-side reward integrity boundaries
    if (cleanDelta > 0) {
      if (category === 'verified_rewarded_ad') {
        return json(
          { status: 'rejected', reason: 'Rewarded Ads unlock non-cash in-app perks only and never award wallet points or cash.' },
          400,
          corsHeaders
        );
      }
      if (category === 'eligible_activity') {
        return json(
          { status: 'rejected', reason: 'Non-ad activities do not grant cash-convertible eligible points.' },
          400,
          corsHeaders
        );
      }
      if (category === 'task_reward' && (cleanDelta > 500 || isProhibitedWalletMint(activityRef, reason))) {
        return json(
          { status: 'rejected', reason: 'Task reward rejected: invalid amount or prohibited unverified ad/auto bonus source.' },
          400,
          corsHeaders
        );
      }
      if (category === 'general' && isProhibitedWalletMint(activityRef, reason)) {
        return json(
          { status: 'rejected', reason: 'Blocked unbacked automatic or ad bonus credit.' },
          400,
          corsHeaders
        );
      }
    }

    const walletDelta = category === 'task_reward' || cleanDelta < 0 ? cleanDelta : 0;
    const xpDelta = category === 'activity_xp' && cleanDelta > 0 ? cleanDelta : 0;
    const dailyDelta = category === 'daily_reward' && cleanDelta > 0 ? cleanDelta : 0;
    const referralDelta = category === 'referral' && cleanDelta > 0 ? cleanDelta : 0;
    const taskDelta = category === 'task_reward' && cleanDelta > 0 ? cleanDelta : 0;
    const nowIso = new Date().toISOString();

    try {
      await ensureUserRow(db, caller.uid, caller.name || 'Guest', caller.photoURL || '', caller.isGuest);

      // Fast ownership-safe idempotency check before mutation
      const existingTx = await db
        .prepare('SELECT tx_id, uid, delta_points, balance_after, reason, activity_ref, category, status, created_at FROM wallet_ledger WHERE tx_id = ?')
        .bind(txId)
        .first<Record<string, any>>();

      if (existingTx) {
        if (String(existingTx.uid) !== caller.uid) {
          return json({ status: 'rejected', error: 'Transaction ID conflict.' }, 409, corsHeaders);
        }
        const acct = await db.prepare('SELECT * FROM wallet_accounts WHERE uid = ?').bind(caller.uid).first<Record<string, any>>();
        return json(
          {
            status: 'duplicate',
            txId,
            ...mapWalletRow(acct, todayKey),
            entry: mapLedgerRows([existingTx])[0],
          },
          200,
          corsHeaders
        );
      }

      await db
        .prepare(
          `INSERT OR IGNORE INTO wallet_accounts
           (uid, joy_points, eligible_usd_cents, activity_xp, streak_days, total_earned, today_points, today_date_key, task_points, daily_reward_points, referral_points, eligible_points, total_eligible_points_earned, converted_usd_cents, conversion_count, migrated_from, updated_at)
           VALUES (?, 0, 0, 0, 0, 0, 0, ?, 0, 0, 0, 0, 0, 0, 0, 'cloudflare_d1', ?)`
        )
        .bind(caller.uid, todayKey, nowIso)
        .run();

      const updateStmt = db
        .prepare(
          `UPDATE wallet_accounts
           SET joy_points = joy_points + ?,
               total_earned = CASE WHEN ? > 0 THEN MAX(total_earned, joy_points) + ? ELSE total_earned END,
               today_points = CASE
                 WHEN today_date_key = ? THEN today_points + (CASE WHEN ? > 0 THEN ? ELSE 0 END)
                 ELSE (CASE WHEN ? > 0 THEN ? ELSE 0 END)
               END,
               today_date_key = ?,
               task_points = task_points + ?,
               activity_xp = activity_xp + ?,
               daily_reward_points = daily_reward_points + ?,
               referral_points = referral_points + ?,
               streak_days = CASE WHEN ? IS NOT NULL THEN MAX(streak_days, MIN(streak_days + 1, ?)) ELSE streak_days END,
               updated_at = ?
           WHERE uid = ?
             AND joy_points + ? >= 0
             AND NOT EXISTS (SELECT 1 FROM wallet_ledger WHERE tx_id = ?)`
        )
        .bind(
          walletDelta,
          walletDelta, walletDelta,
          todayKey, walletDelta, walletDelta,
          walletDelta, walletDelta,
          todayKey,
          taskDelta,
          xpDelta,
          dailyDelta,
          referralDelta,
          streakDaysInput, streakDaysInput ?? 0,
          nowIso,
          caller.uid,
          walletDelta,
          txId
        );

      const insertLedgerStmt = db
        .prepare(
          `INSERT OR IGNORE INTO wallet_ledger
           (tx_id, uid, delta_points, delta_xp, reason, source, balance_after, activity_ref, category, status, sdk_verified, created_at)
           SELECT ?, ?, ?, ?, ?, ?, a.joy_points, ?, ?, 'verified', ?, ?
           FROM wallet_accounts a
           WHERE a.uid = ? AND changes() > 0`
        )
        .bind(
          txId,
          caller.uid,
          walletDelta,
          xpDelta,
          reason,
          activityRef,
          activityRef,
          category,
          sdkVerified ? 1 : 0,
          nowIso,
          caller.uid
        );

      if (typeof db.batch === 'function') {
        await db.batch([updateStmt, insertLedgerStmt]);
      } else {
        await updateStmt.run();
        await insertLedgerStmt.run();
      }

      const committedTx = await db
        .prepare('SELECT tx_id, uid, delta_points, balance_after, reason, activity_ref, category, status, created_at FROM wallet_ledger WHERE tx_id = ?')
        .bind(txId)
        .first<Record<string, any>>();
      const finalAcct = await db
        .prepare('SELECT * FROM wallet_accounts WHERE uid = ?')
        .bind(caller.uid)
        .first<Record<string, any>>();

      if (!committedTx) {
        return json(
          {
            status: 'rejected',
            txId,
            ...mapWalletRow(finalAcct, todayKey),
            reason: 'Insufficient verified balance.',
          },
          400,
          corsHeaders
        );
      }

      if (String(committedTx.uid) !== caller.uid) {
        return json({ status: 'rejected', error: 'Transaction ID conflict.' }, 409, corsHeaders);
      }

      // Check if we actually inserted this tx or hit a concurrent duplicate
      const insertedNow = String(committedTx.created_at) === nowIso;
      return json(
        {
          status: insertedNow ? 'committed' : 'duplicate',
          txId,
          ...mapWalletRow(finalAcct, todayKey),
          entry: mapLedgerRows([committedTx])[0],
        },
        insertedNow ? 201 : 200,
        corsHeaders
      );
    } catch (err: any) {
      const msg = String(err?.message || '');
      if (msg.toLowerCase().includes('no such column')) {
        return json(
          {
            error: 'Wallet schema migration 0002_wallet_ledger_expansion.sql is not yet applied.',
            code: 'migration_required',
          },
          503,
          corsHeaders
        );
      }
      return json({ error: 'Wallet transaction could not be completed right now.' }, 500, corsHeaders);
    }
  }

  // ---------------------------------------------------------------------------
  // 9. SECURE CLOUDFLARE D1 WITHDRAWAL REQUESTS (OWNER-SCOPED & ADMIN REVIEW)
  // ---------------------------------------------------------------------------
  const WITHDRAW_POINTS_PER_DOLLAR = 10_000;
  const WITHDRAW_MIN_USD = 100;
  const WITHDRAW_MAX_USD = 500;
  const WITHDRAW_FEE_PERCENT = 2;
  const WITHDRAW_MAX_PER_MONTH = 2;
  const VALID_WITHDRAW_METHODS = new Set(['PayPal', 'Easypaisa', 'JazzCash', 'Bank', 'Bank transfer']);
  const VALID_WITHDRAW_STATUSES = new Set(['Submitted', 'Under review', 'Verified', 'Pending', 'Paid', 'Rejected']);
  const maskPayoutAccount = (methodName: string, account: string): string => {
    const clean = String(account || '').trim();
    if (!clean) return '';
    if (methodName === 'PayPal') {
      const parts = clean.split('@');
      if (parts.length === 2) {
        const name = parts[0];
        const maskedName = name.length <= 2 ? `${name}***` : `${name.slice(0, 2)}***${name.slice(-1)}`;
        return `${maskedName}@${parts[1]}`;
      }
      return `${clean.slice(0, 3)}***`;
    }
    if (methodName === 'Bank' || methodName === 'Bank transfer') {
      return clean.length > 8 ? `${clean.slice(0, 4)}****${clean.slice(-4)}` : clean;
    }
    if (clean.length === 11) return `${clean.slice(0, 4)}****${clean.slice(-3)}`;
    return clean.length > 6 ? `${clean.slice(0, 3)}****${clean.slice(-3)}` : clean;
  };
  const mapWithdrawalRow = (r: Record<string, any>, includeRawAccount = false) => {
    let timeline: Array<{ status: string; date: string; note?: string }> = [];
    try {
      const parsed = JSON.parse(String(r.timeline_json || '[]'));
      if (Array.isArray(parsed)) timeline = parsed;
    } catch {}
    return {
      id: String(r.id),
      userUid: String(r.uid),
      points: Number(r.points ?? 0),
      cashAmount: +(Number(r.cash_amount_cents ?? 0) / 100).toFixed(2),
      feePercent: Number(r.fee_percent ?? WITHDRAW_FEE_PERCENT),
      feeAmount: +(Number(r.fee_amount_cents ?? 0) / 100).toFixed(2),
      netAmount: +(Number(r.net_amount_cents ?? 0) / 100).toFixed(2),
      paidAmount: +(Number(r.paid_amount_cents ?? 0) / 100).toFixed(2),
      paymentMethod: String(r.payment_method || ''),
      maskedAccount: String(r.masked_account || ''),
      ...(includeRawAccount ? { accountDetails: String(r.account_details || '') } : {}),
      status: String(r.status || 'Submitted'),
      paymentReference: r.payment_reference ? String(r.payment_reference) : undefined,
      rejectionReason: r.rejection_reason ? String(r.rejection_reason) : undefined,
      adminNote: r.admin_note ? String(r.admin_note) : undefined,
      timeline,
      createdAt: String(r.created_at),
      statusUpdatedAt: String(r.status_updated_at || r.created_at),
      processedAt: r.processed_at ? String(r.processed_at) : undefined,
    };
  };

  if (pathname === '/api/v1/wallet/withdrawals' && method === 'GET') {
    try {
      const res = await db
        .prepare('SELECT * FROM withdrawals WHERE uid = ? ORDER BY created_at DESC LIMIT 100')
        .bind(caller.uid)
        .all<Record<string, any>>();
      return json(
        {
          ok: true,
          requests: (res.results || []).map((row) => mapWithdrawalRow(row, false)),
        },
        200,
        corsHeaders
      );
    } catch (err: any) {
      const msg = String(err?.message || '').toLowerCase();
      if (msg.includes('no such table')) {
        return json(
          { error: 'Withdrawal schema migration 0003_withdrawals_and_reconciliation.sql is not yet applied.', code: 'migration_required' },
          503,
          corsHeaders
        );
      }
      return json({ error: 'Unable to load withdrawal history.' }, 500, corsHeaders);
    }
  }

  if (pathname === '/api/v1/wallet/withdrawals' && method === 'POST') {
    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return json({ error: 'Invalid JSON payload.' }, 400, corsHeaders);
    }

    const paymentMethod = String(body.paymentMethod || '').trim();
    if (!VALID_WITHDRAW_METHODS.has(paymentMethod)) {
      return json({ error: 'Unsupported payment method.' }, 400, corsHeaders);
    }
    const accountDetails = String(body.accountDetails || '').trim().slice(0, 200);
    if (accountDetails.length < 4) {
      return json({ error: 'Valid payout account details are required.' }, 400, corsHeaders);
    }
    const rawUsd = Number(body.cashAmount);
    if (!Number.isFinite(rawUsd) || !Number.isInteger(rawUsd)) {
      return json({ error: 'Withdrawal amount must be a whole USD dollar amount.' }, 400, corsHeaders);
    }
    if (rawUsd < WITHDRAW_MIN_USD) {
      return json({ error: `Minimum withdrawal is $${WITHDRAW_MIN_USD}.00 USD (${(WITHDRAW_MIN_USD * WITHDRAW_POINTS_PER_DOLLAR).toLocaleString()} verified points).` }, 400, corsHeaders);
    }
    if (rawUsd > WITHDRAW_MAX_USD) {
      return json({ error: `Maximum withdrawal per request is $${WITHDRAW_MAX_USD}.00 USD.` }, 400, corsHeaders);
    }

    const idempotencyKeyRaw = typeof body.idempotencyKey === 'string' ? body.idempotencyKey.trim() : '';
    const idempotencyKey = idempotencyKeyRaw && WALLET_TX_ID_REGEX.test(idempotencyKeyRaw) ? idempotencyKeyRaw : null;

    const cashAmountCents = rawUsd * 100;
    const pointsRequired = rawUsd * WITHDRAW_POINTS_PER_DOLLAR;
    const feeAmountCents = Math.round((cashAmountCents * WITHDRAW_FEE_PERCENT) / 100);
    const netAmountCents = cashAmountCents - feeAmountCents;
    const maskedAccount = maskPayoutAccount(paymentMethod, accountDetails);
    const nowIso = new Date().toISOString();
    const currentMonth = nowIso.slice(0, 7);
    const newId = idempotencyKey ? `wd_${idempotencyKey.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 64)}` : `wd_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    const timelineJson = JSON.stringify([
      {
        status: 'Submitted',
        date: nowIso,
        note: `Withdrawal request submitted for verification ($${rawUsd.toFixed(2)} USD / ${pointsRequired.toLocaleString()} pts, ${WITHDRAW_FEE_PERCENT}% transfer fee $${(feeAmountCents / 100).toFixed(2)}, net $${(netAmountCents / 100).toFixed(2)})`,
      },
    ]);

    try {
      // Idempotency replay & cross-user conflict check
      if (idempotencyKey) {
        const dupRow = await db
          .prepare('SELECT * FROM withdrawals WHERE id = ? OR idempotency_key = ?')
          .bind(newId, idempotencyKey)
          .first<Record<string, any>>();
        if (dupRow) {
          if (String(dupRow.uid) !== caller.uid) {
            return json({ error: 'Withdrawal idempotency key conflict.' }, 409, corsHeaders);
          }
          return json({ ok: true, duplicate: true, request: mapWithdrawalRow(dupRow, false) }, 200, corsHeaders);
        }
      }

      // Active request check (one active withdrawal at a time)
      const activeRow = await db
        .prepare("SELECT id, status FROM withdrawals WHERE uid = ? AND status IN ('Submitted', 'Under review', 'Verified', 'Pending') LIMIT 1")
        .bind(caller.uid)
        .first<Record<string, any>>();
      if (activeRow) {
        return json(
          { error: 'A withdrawal request is currently in progress. You may only have one active request at a time.' },
          409,
          corsHeaders
        );
      }

      // Monthly limit check (max 2 non-rejected requests per calendar month)
      const monthlyRow = await db
        .prepare("SELECT COUNT(*) AS cnt FROM withdrawals WHERE uid = ? AND substr(created_at, 1, 7) = ? AND status != 'Rejected'")
        .bind(caller.uid, currentMonth)
        .first<{ cnt: number }>();
      if (Number(monthlyRow?.cnt ?? 0) >= WITHDRAW_MAX_PER_MONTH) {
        return json(
          { error: `Monthly limit reached: Maximum ${WITHDRAW_MAX_PER_MONTH} withdrawal requests allowed per calendar month.` },
          400,
          corsHeaders
        );
      }

      const acctBefore = await db
        .prepare('SELECT * FROM wallet_accounts WHERE uid = ?')
        .bind(caller.uid)
        .first<Record<string, any>>();
      if (!acctBefore) {
        return json({ error: 'Wallet account not found. Verified balance is required before withdrawing.' }, 400, corsHeaders);
      }

      const eligibleUsdCents = Math.max(0, Number(acctBefore.eligible_usd_cents ?? 0));
      const convertedUsdCents = Math.max(0, Number(acctBefore.converted_usd_cents ?? 0));
      const totalEligiblePts = Math.max(0, Number(acctBefore.total_eligible_points_earned ?? 0));
      const verifiedConvertedCents = Math.min(convertedUsdCents, Math.floor(totalEligiblePts / WITHDRAW_POINTS_PER_DOLLAR) * 100);
      const withdrawableCents = Math.max(eligibleUsdCents, verifiedConvertedCents);

      if (withdrawableCents < cashAmountCents) {
        return json(
          {
            error: `Insufficient verified balance: You have $${(withdrawableCents / 100).toFixed(2)} USD verified, but requested $${rawUsd.toFixed(2)} USD. Minimum withdrawal is $${WITHDRAW_MIN_USD}.00 USD in verified/approved balance.`,
          },
          400,
          corsHeaders
        );
      }

      // Atomic conditional balance deduction -> withdrawal insert -> ledger audit insert
      const updateAcctStmt = db
        .prepare(
          `UPDATE wallet_accounts
           SET eligible_usd_cents = MAX(0, eligible_usd_cents - ?),
               converted_usd_cents = MAX(0, converted_usd_cents - ?),
               joy_points = CASE WHEN joy_points >= ? THEN joy_points - ? ELSE joy_points END,
               updated_at = ?
           WHERE uid = ?
             AND MAX(
               eligible_usd_cents,
               MIN(converted_usd_cents, CAST(total_eligible_points_earned / ? AS INTEGER) * 100)
             ) >= ?
             AND NOT EXISTS (
               SELECT 1 FROM withdrawals
               WHERE uid = ? AND status IN ('Submitted', 'Under review', 'Verified', 'Pending')
             )`
        )
        .bind(
          cashAmountCents,
          cashAmountCents,
          pointsRequired,
          pointsRequired,
          nowIso,
          caller.uid,
          WITHDRAW_POINTS_PER_DOLLAR,
          cashAmountCents,
          caller.uid
        );

      const insertWdStmt = db
        .prepare(
          `INSERT OR IGNORE INTO withdrawals
           (id, uid, points, cash_amount_cents, fee_percent, fee_amount_cents, net_amount_cents, paid_amount_cents, payment_method, account_details, masked_account, status, timeline_json, idempotency_key, created_at, status_updated_at, migrated_from)
           SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Submitted', ?, ?, ?, ?, 'cloudflare_d1'
           FROM wallet_accounts
           WHERE uid = ? AND changes() > 0`
        )
        .bind(
          newId,
          caller.uid,
          pointsRequired,
          cashAmountCents,
          WITHDRAW_FEE_PERCENT,
          feeAmountCents,
          netAmountCents,
          netAmountCents,
          paymentMethod,
          accountDetails,
          maskedAccount,
          timelineJson,
          idempotencyKey,
          nowIso,
          nowIso,
          caller.uid
        );

      const insertWdLedgerStmt = db
        .prepare(
          `INSERT OR IGNORE INTO wallet_ledger
           (tx_id, uid, delta_points, delta_xp, reason, source, balance_after, activity_ref, category, status, sdk_verified, created_at)
           SELECT ?, ?, ?, 0, ?, ?, a.joy_points, ?, 'general', 'verified', 0, ?
           FROM wallet_accounts a
           WHERE a.uid = ?
             AND EXISTS (SELECT 1 FROM withdrawals w WHERE w.id = ? AND w.uid = ? AND w.created_at = ?)`
        )
        .bind(
          newId,
          caller.uid,
          Number(acctBefore.joy_points ?? 0) >= pointsRequired ? -pointsRequired : 0,
          `Withdrawal submitted ($${rawUsd.toFixed(2)} USD via ${paymentMethod})`,
          `withdrawal_${newId}`,
          `withdrawal_${newId}`,
          nowIso,
          caller.uid,
          newId,
          caller.uid,
          nowIso
        );

      if (typeof db.batch === 'function') {
        await db.batch([updateAcctStmt, insertWdStmt, insertWdLedgerStmt]);
      } else {
        await updateAcctStmt.run();
        await insertWdStmt.run();
        await insertWdLedgerStmt.run();
      }

      const createdRow = await db
        .prepare('SELECT * FROM withdrawals WHERE id = ?')
        .bind(newId)
        .first<Record<string, any>>();
      if (!createdRow) {
        return json(
          { error: 'Could not submit withdrawal due to insufficient balance or an active withdrawal request.' },
          409,
          corsHeaders
        );
      }
      if (String(createdRow.uid) !== caller.uid) {
        return json({ error: 'Withdrawal ID conflict.' }, 409, corsHeaders);
      }
      const acctAfter = await db
        .prepare('SELECT * FROM wallet_accounts WHERE uid = ?')
        .bind(caller.uid)
        .first<Record<string, any>>();

      return json(
        {
          ok: true,
          duplicate: String(createdRow.created_at) !== nowIso,
          request: mapWithdrawalRow(createdRow, false),
          wallet: mapWalletRow(acctAfter, nowIso.slice(0, 10)),
        },
        String(createdRow.created_at) === nowIso ? 201 : 200,
        corsHeaders
      );
    } catch (err: any) {
      const msg = String(err?.message || '').toLowerCase();
      if (msg.includes('no such table') || msg.includes('no such column')) {
        return json(
          { error: 'Withdrawal schema migration 0003_withdrawals_and_reconciliation.sql is not yet applied.', code: 'migration_required' },
          503,
          corsHeaders
        );
      }
      return json({ error: 'Withdrawal could not be processed right now. No balance was deducted.' }, 500, corsHeaders);
    }
  }

  if (pathname === '/api/v1/admin/withdrawals' && method === 'GET') {
    if (!caller.isAdmin) {
      return json({ error: 'Admin privileges required.' }, 403, corsHeaders);
    }
    const pageSize = Math.max(1, Math.min(100, Number(url.searchParams.get('limit') || 50) || 50));
    const beforeCreatedAt = (url.searchParams.get('beforeCreatedAt') || '').trim();
    try {
      const stmt = beforeCreatedAt
        ? db.prepare('SELECT * FROM withdrawals WHERE created_at < ? ORDER BY created_at DESC LIMIT ?').bind(beforeCreatedAt, pageSize)
        : db.prepare('SELECT * FROM withdrawals ORDER BY created_at DESC LIMIT ?').bind(pageSize);
      const res = await stmt.all<Record<string, any>>();
      const list = (res.results || []).map((row) => mapWithdrawalRow(row, false));
      return json(
        {
          ok: true,
          requests: list,
          hasMore: list.length === pageSize,
          lastCreatedAt: list.length > 0 ? list[list.length - 1].createdAt : undefined,
        },
        200,
        corsHeaders
      );
    } catch {
      return json({ error: 'Unable to load admin withdrawal queue.' }, 500, corsHeaders);
    }
  }

  const adminWdMatch = pathname.match(/^\/api\/v1\/admin\/withdrawals\/([^/]+)$/);
  if (adminWdMatch && method === 'PATCH') {
    if (!caller.isAdmin) {
      return json({ error: 'Admin privileges required.' }, 403, corsHeaders);
    }
    const reqId = decodeURIComponent(adminWdMatch[1]).trim();
    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return json({ error: 'Invalid JSON payload.' }, 400, corsHeaders);
    }
    const nextStatus = String(body.status || '').trim();
    if (!VALID_WITHDRAW_STATUSES.has(nextStatus)) {
      return json({ error: 'Invalid withdrawal status.' }, 400, corsHeaders);
    }
    const paymentReference = typeof body.paymentReference === 'string' ? body.paymentReference.trim().slice(0, 120) : '';
    const rejectionReason = typeof body.rejectionReason === 'string' ? body.rejectionReason.trim().slice(0, 300) : '';
    const note = typeof body.note === 'string' ? body.note.trim().slice(0, 300) : '';

    if (nextStatus === 'Paid' && !paymentReference) {
      return json({ error: 'A Payment Reference is required when marking a withdrawal as Paid.' }, 400, corsHeaders);
    }
    if (nextStatus === 'Rejected' && !rejectionReason) {
      return json({ error: 'A Rejection Reason is required when rejecting a withdrawal.' }, 400, corsHeaders);
    }

    try {
      const existing = await db.prepare('SELECT * FROM withdrawals WHERE id = ?').bind(reqId).first<Record<string, any>>();
      if (!existing) {
        return json({ error: 'Withdrawal request not found.' }, 404, corsHeaders);
      }
      const prevStatus = String(existing.status || 'Submitted');
      if (prevStatus === 'Paid' || prevStatus === 'Rejected') {
        return json({ error: `Cannot modify a withdrawal already marked as ${prevStatus}.` }, 409, corsHeaders);
      }

      const nowIso = new Date().toISOString();
      let timeline: Array<{ status: string; date: string; note?: string }> = [];
      try {
        const parsed = JSON.parse(String(existing.timeline_json || '[]'));
        if (Array.isArray(parsed)) timeline = parsed;
      } catch {}
      timeline.push({
        status: nextStatus,
        date: nowIso,
        note: nextStatus === 'Paid'
          ? `Reference: ${paymentReference}`
          : nextStatus === 'Rejected'
            ? rejectionReason
            : note || `Status updated to ${nextStatus}`,
      });

      const refundCents = Math.max(0, Number(existing.cash_amount_cents ?? 0));
      const processedAt = nextStatus === 'Paid' || nextStatus === 'Rejected' ? nowIso : existing.processed_at || null;
      const paidAmountCents =
        nextStatus === 'Paid' && Number.isFinite(Number(body.paidAmount)) && Number(body.paidAmount) > 0
          ? Math.round(Number(body.paidAmount) * 100)
          : Number(existing.net_amount_cents ?? 0);

      const updateWdStmt = db
        .prepare(
          `UPDATE withdrawals
           SET status = ?,
               payment_reference = COALESCE(NULLIF(?, ''), payment_reference),
               rejection_reason = COALESCE(NULLIF(?, ''), rejection_reason),
               admin_note = ?,
               paid_amount_cents = ?,
               processed_at = ?,
               status_updated_at = ?,
               timeline_json = ?
           WHERE id = ? AND status NOT IN ('Paid', 'Rejected')`
        )
        .bind(
          nextStatus,
          paymentReference,
          rejectionReason,
          note || (nextStatus === 'Paid' ? 'Payment processed' : rejectionReason),
          paidAmountCents,
          processedAt,
          nowIso,
          JSON.stringify(timeline),
          reqId
        );

      if (nextStatus === 'Rejected') {
        const refundAcctStmt = db
          .prepare(
            `UPDATE wallet_accounts
             SET eligible_usd_cents = eligible_usd_cents + ?,
                 updated_at = ?
             WHERE uid = ? AND changes() > 0`
          )
          .bind(refundCents, nowIso, String(existing.uid));
        if (typeof db.batch === 'function') {
          await db.batch([updateWdStmt, refundAcctStmt]);
        } else {
          await updateWdStmt.run();
          await refundAcctStmt.run();
        }
      } else {
        await updateWdStmt.run();
      }

      const updated = await db.prepare('SELECT * FROM withdrawals WHERE id = ?').bind(reqId).first<Record<string, any>>();
      return json({ ok: true, request: mapWithdrawalRow(updated || existing, false) }, 200, corsHeaders);
    } catch {
      return json({ error: 'Unable to update withdrawal status.' }, 500, corsHeaders);
    }
  }

  return json({ error: 'API route not found.' }, 404, corsHeaders);
}

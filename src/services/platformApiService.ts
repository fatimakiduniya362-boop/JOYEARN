import { auth, getFreshFirebaseIdToken, waitForAuthReady } from './googleAuth';

const CF_GUEST_TOKEN_STORAGE_KEY = 'joyearn_cf_guest_token';
const CF_GUEST_UID_STORAGE_KEY = 'joyearn_cf_guest_uid';

let inMemoryApiSessionToken: string | null = null;
let inMemorySessionUid: string | null = null;

function readStoredGuestSession(): { token: string; uid: string } | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const token = localStorage.getItem(CF_GUEST_TOKEN_STORAGE_KEY)?.trim() || '';
    const uid = localStorage.getItem(CF_GUEST_UID_STORAGE_KEY)?.trim() || '';
    if (token && uid) return { token, uid };
  } catch {}
  return null;
}

export function clearPlatformApiSession(): void {
  inMemoryApiSessionToken = null;
  inMemorySessionUid = null;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(CF_GUEST_TOKEN_STORAGE_KEY);
      localStorage.removeItem(CF_GUEST_UID_STORAGE_KEY);
    }
  } catch {}
}

export function setPlatformApiSessionToken(token: string | null, uid: string | null): void {
  const cleanToken = token && token.trim() ? token.trim() : null;
  const cleanUid = uid && uid.trim() ? uid.trim() : null;
  inMemoryApiSessionToken = cleanToken;
  inMemorySessionUid = cleanUid;
  try {
    if (typeof localStorage !== 'undefined') {
      if (cleanToken && cleanUid) {
        localStorage.setItem(CF_GUEST_TOKEN_STORAGE_KEY, cleanToken);
        localStorage.setItem(CF_GUEST_UID_STORAGE_KEY, cleanUid);
      } else {
        localStorage.removeItem(CF_GUEST_TOKEN_STORAGE_KEY);
        localStorage.removeItem(CF_GUEST_UID_STORAGE_KEY);
      }
    }
  } catch {}
}

export function getPlatformApiSessionToken(): string | null {
  if (inMemoryApiSessionToken) return inMemoryApiSessionToken;
  const stored = readStoredGuestSession();
  if (stored) {
    inMemoryApiSessionToken = stored.token;
    inMemorySessionUid = stored.uid;
    return stored.token;
  }
  return null;
}

export function getPlatformApiSessionUid(): string | null {
  if (inMemoryApiSessionToken && inMemorySessionUid) return inMemorySessionUid;
  const stored = readStoredGuestSession();
  if (stored) {
    inMemoryApiSessionToken = stored.token;
    inMemorySessionUid = stored.uid;
    return stored.uid;
  }
  return null;
}

/**
 * Firebase Firestore remains the default wallet & withdrawal data source until
 * Cloudflare D1 migration and reconciliation are verified.
 * Cloudflare wallet routing is strictly opt-in via VITE_USE_CLOUDFLARE_WALLET=true.
 */
export function isCloudflareWalletEnabled(): boolean {
  try {
    const raw =
      (import.meta.env && import.meta.env.VITE_USE_CLOUDFLARE_WALLET) ??
      (globalThis as any)?.process?.env?.VITE_USE_CLOUDFLARE_WALLET;
    return String(raw ?? '').trim().toLowerCase() === 'true';
  } catch {
    return false;
  }
}

export function shouldUseCloudflareWalletForUid(uid?: string): boolean {
  if (!isCloudflareWalletEnabled()) return false;
  const cfToken = getPlatformApiSessionToken();
  if (!cfToken) return false;
  const cfUid = getPlatformApiSessionUid();
  return !uid || !cfUid || cfUid === uid;
}

export function isStaticOrWorkerOrigin(): boolean {
  if (typeof window === 'undefined' || !window.location) return false;
  const host = (window.location.hostname || '').toLowerCase();
  const protocol = (window.location.protocol || '').toLowerCase();
  return (
    host.endsWith('.workers.dev') ||
    host === 'appassets.androidplatform.net' ||
    protocol === 'capacitor:' ||
    protocol === 'file:'
  );
}

const PRODUCTION_WORKER_API_ORIGIN = 'https://joyearn.fatimakiduniya362.workers.dev';

export function buildPlatformApiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  if (typeof window !== 'undefined' && window.location) {
    const host = (window.location.hostname || '').toLowerCase();
    const protocol = (window.location.protocol || '').toLowerCase();
    if (
      host === 'appassets.androidplatform.net' ||
      protocol === 'capacitor:' ||
      protocol === 'file:'
    ) {
      return `${PRODUCTION_WORKER_API_ORIGIN}${normalizedPath}`;
    }
    if (/^https?:\/\//i.test(window.location.origin || '')) {
      return `${window.location.origin}${normalizedPath}`;
    }
  }
  return normalizedPath;
}

/**
 * Resolves the active Authorization header for Cloudflare Workers & Express APIs.
 * Prefers the server-issued HMAC-SHA256 guest/user session token (zero Firebase dependency).
 * Falls back to a legacy Firebase ID token ONLY if no Cloudflare session token is present
 * and an existing Firebase account is already active (e.g., legacy AdMob SSV lookup).
 */
export async function getAuthBearerHeader(forceRefresh = false): Promise<Record<string, string>> {
  const cfToken = getPlatformApiSessionToken();
  if (cfToken && !forceRefresh) {
    return { Authorization: `Bearer ${cfToken}` };
  }

  // Only inspect Firebase Auth as a secondary fallback when no Cloudflare token exists
  try {
    const syncUser = auth?.currentUser ?? null;
    const user = syncUser || (await waitForAuthReady(250).catch(() => null));
    if (user) {
      const idToken = await getFreshFirebaseIdToken(forceRefresh);
      if (idToken) {
        return { Authorization: `Bearer ${idToken}` };
      }
    }
  } catch {
    // Cloudflare-native path never fails because Firebase is unavailable
  }

  if (cfToken) {
    return { Authorization: `Bearer ${cfToken}` };
  }
  return {};
}

const DEFAULT_API_TIMEOUT_MS = 12_000;
const inFlightGetRequests = new Map<
  string,
  Promise<{ ok: boolean; status: number; data?: any; error?: string; authRequired?: boolean }>
>();

function inferMimeFromName(fileName: string | undefined): string | null {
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

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const externalSignal = init.signal;
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export async function apiFetch<T = any>(
  url: string,
  options: RequestInit & { requireAuth?: boolean; timeoutMs?: number } = {}
): Promise<{ ok: boolean; status: number; data?: T; error?: string; authRequired?: boolean }> {
  if (
    typeof fetch !== 'function' ||
    typeof window === 'undefined' ||
    !window.location?.origin ||
    window.location.origin === 'null'
  ) {
    return { ok: false, status: 0, error: 'Backend server unavailable in non-browser environment.' };
  }

  const resolvedUrl = url.startsWith('/') ? buildPlatformApiUrl(url) : url;
  const method = String(options.method || 'GET').toUpperCase();
  const isIdempotentGet = method === 'GET' && !options.signal;
  const dedupeKey = isIdempotentGet ? `${options.requireAuth ? 'auth:' : 'pub:'}${resolvedUrl}` : null;

  if (dedupeKey) {
    const existing = inFlightGetRequests.get(dedupeKey);
    if (existing) {
      return existing as Promise<{ ok: boolean; status: number; data?: T; error?: string; authRequired?: boolean }>;
    }
  }

  const timeoutMs = Math.max(1500, Math.min(90_000, options.timeoutMs ?? DEFAULT_API_TIMEOUT_MS));

  const execute = async (): Promise<{ ok: boolean; status: number; data?: T; error?: string; authRequired?: boolean }> => {
    try {
      let authHeaders = await getAuthBearerHeader(false);
      if (options.requireAuth && !authHeaders.Authorization) {
        return {
          ok: false,
          status: 401,
          authRequired: true,
          error: 'Unable to establish guest session. Please check your connection and try again.',
        };
      }

      const buildHeaders = (bearer: Record<string, string>): Record<string, string> => ({
        ...(options.body && !(options.body instanceof ArrayBuffer) && !ArrayBuffer.isView(options.body) && !(options.body instanceof Blob)
          ? { 'Content-Type': 'application/json' }
          : {}),
        ...bearer,
        ...(options.headers as Record<string, string> | undefined),
      });

      let resp: Response | null = null;
      let lastNetErr: any = null;
      const maxAttempts = isIdempotentGet ? 2 : 1;

      for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
        try {
          resp = await fetchWithTimeout(
            resolvedUrl,
            {
              ...options,
              credentials: options.credentials ?? 'include',
              headers: buildHeaders(authHeaders),
            },
            timeoutMs
          );
          if (resp.status >= 502 && resp.status <= 504 && attempt + 1 < maxAttempts) {
            await new Promise((r) => setTimeout(r, 350));
            continue;
          }
          lastNetErr = null;
          break;
        } catch (netErr: any) {
          lastNetErr = netErr;
          if (netErr?.name === 'AbortError' && options.signal?.aborted) {
            throw netErr;
          }
          if (attempt + 1 < maxAttempts) {
            await new Promise((r) => setTimeout(r, 350));
          }
        }
      }

      if (!resp) {
        throw lastNetErr || new Error('Request timed out.');
      }

      // If a Cloudflare guest token expired or was invalidated (e.g. server restart),
      // renew it once via POST /api/v1/auth/guest and retry without looping.
      if (resp.status === 401 && options.requireAuth) {
        if (getPlatformApiSessionToken() && !auth?.currentUser && !resolvedUrl.endsWith('/api/v1/auth/guest')) {
          try {
            const renewResp = await fetchWithTimeout(
              buildPlatformApiUrl('/api/v1/auth/guest'),
              {
                method: 'POST',
                credentials: 'include',
                headers: {
                  'Content-Type': 'application/json',
                  'X-Requested-With': 'JoyEarn',
                },
              },
              8_000
            );
            if (renewResp.ok) {
              const renewData = (await renewResp.json().catch(() => null)) as { token?: string; uid?: string } | null;
              if (renewData?.token && renewData?.uid) {
                setPlatformApiSessionToken(renewData.token, renewData.uid);
                authHeaders = { Authorization: `Bearer ${renewData.token}` };
                resp = await fetchWithTimeout(
                  resolvedUrl,
                  {
                    ...options,
                    credentials: options.credentials ?? 'include',
                    headers: buildHeaders(authHeaders),
                  },
                  timeoutMs
                );
              }
            }
          } catch {
            // Keep original 401 response below
          }
        } else if (!getPlatformApiSessionToken() && auth?.currentUser) {
          const refreshedHeaders = await getAuthBearerHeader(true);
          if (refreshedHeaders.Authorization) {
            authHeaders = refreshedHeaders;
            resp = await fetchWithTimeout(
              resolvedUrl,
              {
                ...options,
                credentials: options.credentials ?? 'include',
                headers: buildHeaders(authHeaders),
              },
              timeoutMs
            );
          }
        }
      }

      const contentType = resp.headers.get('content-type') || '';
      const parsed = contentType.includes('application/json') ? await resp.json().catch(() => null) : null;
      if (!resp.ok) {
        return {
          ok: false,
          status: resp.status,
          authRequired: resp.status === 401,
          data: parsed ?? undefined,
          error: parsed?.error || `Request failed (${resp.status})`,
        };
      }
      return { ok: true, status: resp.status, data: parsed as T };
    } catch (err: any) {
      const isAbort = err?.name === 'AbortError';
      return {
        ok: false,
        status: 0,
        error: isAbort
          ? 'The connection took too long. Please check your network and try again.'
          : err?.message || 'Unable to reach server right now.',
      };
    }
  };

  const promise = execute();
  if (dedupeKey) {
    inFlightGetRequests.set(dedupeKey, promise);
    promise.finally(() => {
      if (inFlightGetRequests.get(dedupeKey) === promise) {
        inFlightGetRequests.delete(dedupeKey);
      }
    });
  }
  return promise;
}

export interface ChunkedUploadCallbacks {
  onProgress?: (percent: number, uploadedBytes: number, totalBytes: number) => void;
  onStatusChange?: (status: 'uploading' | 'paused' | 'processing' | 'ready' | 'cancelled' | 'error') => void;
}

/**
 * Minimal structural interface for optional legacy resumable upload tasks.
 * Keeps platformApiService completely free of `firebase/storage` imports.
 */
export interface CloudUploadTaskLike {
  pause(): boolean | void;
  resume(): boolean | void;
  cancel(): boolean | void;
}

/**
 * Resumable Cloudflare R2 upload controller supporting Pause, Resume, Cancel,
 * chunk retry, and real progress tracking against `/api/v1/uploads/*`.
 */
export interface CloudinarySignResponse {
  uploadId: string;
  mediaId: string;
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  publicId: string;
  fullPublicId?: string;
  resourceType?: string;
  uploadUrl: string;
  maxBytes?: number;
}

export interface CloudinaryUploadResult {
  secure_url?: string;
  public_id?: string;
  bytes?: number;
  format?: string;
  duration?: number;
  width?: number;
  height?: number;
  error?: { message?: string };
}

function uploadDirectToCloudinaryViaXhr(params: {
  uploadUrl: string;
  formData: FormData;
  totalBytes: number;
  onProgress?: (percent: number, uploadedBytes: number, totalBytes: number) => void;
  onXhrCreated?: (xhr: XMLHttpRequest) => void;
}): Promise<CloudinaryUploadResult> {
  return new Promise((resolve, reject) => {
    if (typeof XMLHttpRequest === 'undefined') {
      reject(new Error('Direct video upload is unavailable in this environment.'));
      return;
    }
    const xhr = new XMLHttpRequest();
    params.onXhrCreated?.(xhr);
    xhr.open('POST', params.uploadUrl, true);
    xhr.timeout = 10 * 60 * 1000;

    if (xhr.upload) {
      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable && evt.total > 0) {
          const pct = Math.min(95, Math.max(1, Math.round((evt.loaded / evt.total) * 95)));
          params.onProgress?.(pct, evt.loaded, evt.total);
        }
      };
    }

    xhr.onload = () => {
      let parsed: CloudinaryUploadResult = {};
      try {
        parsed = JSON.parse(xhr.responseText || '{}') as CloudinaryUploadResult;
      } catch {
        parsed = {};
      }
      if (xhr.status >= 200 && xhr.status < 300 && parsed.secure_url) {
        resolve(parsed);
        return;
      }
      const errMsg = parsed.error?.message || `Cloudinary video upload failed (HTTP ${xhr.status}).`;
      reject(new Error(errMsg));
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading video to Cloudinary. Check your connection and retry.'));
    };
    xhr.ontimeout = () => {
      reject(new Error('Video upload timed out. Please try again on a faster connection.'));
    };
    xhr.onabort = () => {
      reject(new Error('Upload cancelled by user.'));
    };

    xhr.send(params.formData);
  });
}

export class ChunkedUploadController {
  private paused = false;
  private cancelled = false;
  private uploadId: string | null = null;
  private resumeWaiter: (() => void) | null = null;
  private attachedTask: CloudUploadTaskLike | null = null;
  private activeXhr: XMLHttpRequest | null = null;
  private statusCallback: ChunkedUploadCallbacks['onStatusChange'] | null = null;

  attachFirebaseTask(
    task: CloudUploadTaskLike,
    onStatusChange?: ChunkedUploadCallbacks['onStatusChange']
  ): void {
    this.attachedTask = task;
    if (onStatusChange) {
      this.statusCallback = onStatusChange;
    }
    if (this.cancelled) {
      try {
        task.cancel();
      } catch {}
    } else if (this.paused) {
      try {
        task.pause();
      } catch {}
    }
  }

  detachFirebaseTask(): void {
    this.attachedTask = null;
  }

  pause(): void {
    this.paused = true;
    if (this.attachedTask) {
      try {
        this.attachedTask.pause();
      } catch {}
    }
    this.statusCallback?.('paused');
  }

  resume(): void {
    this.paused = false;
    if (this.attachedTask) {
      try {
        this.attachedTask.resume();
      } catch {}
    }
    this.statusCallback?.('uploading');
    if (this.resumeWaiter) {
      const fn = this.resumeWaiter;
      this.resumeWaiter = null;
      fn();
    }
  }

  async cancel(): Promise<void> {
    this.cancelled = true;
    this.paused = false;
    if (this.attachedTask) {
      try {
        this.attachedTask.cancel();
      } catch {}
      this.attachedTask = null;
    }
    if (this.activeXhr) {
      try {
        this.activeXhr.abort();
      } catch {}
      this.activeXhr = null;
    }
    this.statusCallback?.('cancelled');
    if (this.resumeWaiter) {
      const fn = this.resumeWaiter;
      this.resumeWaiter = null;
      fn();
    }
    if (this.uploadId) {
      await apiFetch(`/api/v1/uploads/${encodeURIComponent(this.uploadId)}`, {
        method: 'DELETE',
        requireAuth: true,
      }).catch(() => {});
    }
  }

  isPaused(): boolean {
    return this.paused;
  }

  isCancelled(): boolean {
    return this.cancelled;
  }

  private async waitWhilePaused(): Promise<void> {
    while (this.paused && !this.cancelled) {
      await new Promise<void>((resolve) => {
        this.resumeWaiter = resolve;
      });
    }
  }

  async uploadBlob(
    blob: Blob,
    fileName: string,
    callbacks?: ChunkedUploadCallbacks,
    mimeTypeOverride?: string
  ): Promise<{ mediaId: string; videoUrl: string; mediaUrl: string; mimeType: string; size: number }> {
    this.cancelled = false;
    this.statusCallback = callbacks?.onStatusChange || null;
    const rawMime = (mimeTypeOverride || blob.type || '').split(';')[0].trim().toLowerCase();
    const normalizedMime =
      rawMime && rawMime !== 'application/octet-stream'
        ? rawMime
        : inferMimeFromName(fileName) || 'video/mp4';

    if (!blob || blob.size <= 0) {
      throw new Error('Selected file is empty.');
    }

    // Prefer signed direct-to-Cloudinary video uploads when configured on the backend.
    // Falls back cleanly to R2/local chunked upload if Cloudinary returns 503 or 404.
    if (normalizedMime.startsWith('video/')) {
      const signRes = await apiFetch<CloudinarySignResponse>('/api/v1/uploads/cloudinary/sign', {
        method: 'POST',
        requireAuth: true,
        body: JSON.stringify({
          fileName,
          mimeType: normalizedMime,
          totalBytes: blob.size,
        }),
      });

      if (signRes.ok && signRes.data?.signature && signRes.data?.uploadUrl && signRes.data?.uploadId) {
        const signData = signRes.data;
        const maxBytes = signData.maxBytes || 100 * 1024 * 1024;
        if (blob.size > maxBytes) {
          callbacks?.onStatusChange?.('error');
          throw new Error(
            `Video size exceeds the ${Math.round(maxBytes / (1024 * 1024))} MB limit for Cloudinary uploads.`
          );
        }
        if (this.cancelled) {
          callbacks?.onStatusChange?.('cancelled');
          throw new Error('Upload cancelled by user.');
        }

        this.uploadId = signData.uploadId;
        callbacks?.onStatusChange?.('uploading');
        callbacks?.onProgress?.(1, 0, blob.size);

        const formData = new FormData();
        formData.append('file', blob, fileName);
        formData.append('api_key', signData.apiKey);
        formData.append('timestamp', String(signData.timestamp));
        formData.append('signature', signData.signature);
        formData.append('folder', signData.folder);
        formData.append('public_id', signData.publicId);

        let cloudRes: CloudinaryUploadResult;
        try {
          cloudRes = await uploadDirectToCloudinaryViaXhr({
            uploadUrl: signData.uploadUrl,
            formData,
            totalBytes: blob.size,
            onProgress: callbacks?.onProgress,
            onXhrCreated: (xhr) => {
              this.activeXhr = xhr;
            },
          });
        } catch (err) {
          this.activeXhr = null;
          if (this.cancelled) {
            callbacks?.onStatusChange?.('cancelled');
          } else {
            callbacks?.onStatusChange?.('error');
          }
          throw err;
        } finally {
          this.activeXhr = null;
        }

        if (this.cancelled) {
          callbacks?.onStatusChange?.('cancelled');
          throw new Error('Upload cancelled by user.');
        }

        callbacks?.onStatusChange?.('processing');
        callbacks?.onProgress?.(97, blob.size, blob.size);

        const completeRes = await apiFetch<{
          mediaId: string;
          videoUrl?: string;
          mediaUrl?: string;
          url?: string;
          mimeType?: string;
          size?: number;
        }>('/api/v1/uploads/cloudinary/complete', {
          method: 'POST',
          requireAuth: true,
          timeoutMs: 45_000,
          body: JSON.stringify({
            uploadId: signData.uploadId,
            secureUrl: cloudRes.secure_url,
            publicId: cloudRes.public_id,
            bytes: cloudRes.bytes,
            format: cloudRes.format,
            duration: cloudRes.duration,
            width: cloudRes.width,
            height: cloudRes.height,
          }),
        });

        const finalUrl =
          completeRes.data?.videoUrl || completeRes.data?.mediaUrl || completeRes.data?.url || '';
        if (!completeRes.ok || !completeRes.data?.mediaId || !finalUrl) {
          callbacks?.onStatusChange?.('error');
          throw new Error(completeRes.error || 'Could not finalize uploaded Cloudinary video.');
        }

        callbacks?.onProgress?.(100, blob.size, blob.size);
        callbacks?.onStatusChange?.('ready');
        return {
          mediaId: completeRes.data.mediaId,
          videoUrl: finalUrl,
          mediaUrl: finalUrl,
          mimeType: completeRes.data.mimeType || normalizedMime,
          size: completeRes.data.size || blob.size,
        };
      }

      if (signRes.status !== 503 && signRes.status !== 404 && signRes.status !== 0) {
        callbacks?.onStatusChange?.('error');
        throw new Error(signRes.error || 'Could not prepare video upload.');
      }
    }

    const initRes = await apiFetch<{ uploadId: string; chunkSize: number }>('/api/v1/uploads/init', {
      method: 'POST',
      requireAuth: true,
      body: JSON.stringify({
        fileName,
        mimeType: normalizedMime,
        totalBytes: blob.size,
      }),
    });

    if (!initRes.ok || !initRes.data?.uploadId) {
      throw new Error(initRes.error || 'Could not initialize video upload session.');
    }

    this.uploadId = initRes.data.uploadId;
    const chunkSize = Math.max(256 * 1024, Math.min(2 * 1024 * 1024, initRes.data.chunkSize || 1024 * 1024));
    let offset = 0;

    callbacks?.onStatusChange?.('uploading');

    while (offset < blob.size) {
      if (this.cancelled) {
        callbacks?.onStatusChange?.('cancelled');
        throw new Error('Upload cancelled by user.');
      }
      if (this.paused) {
        callbacks?.onStatusChange?.('paused');
        await this.waitWhilePaused();
        if (this.cancelled) {
          callbacks?.onStatusChange?.('cancelled');
          throw new Error('Upload cancelled by user.');
        }
        callbacks?.onStatusChange?.('uploading');
      }

      const end = Math.min(blob.size, offset + chunkSize);
      const slice = blob.slice(offset, end);
      const buffer = await slice.arrayBuffer();

      let chunkRes: { ok: boolean; status: number; data?: { receivedBytes: number; percent: number }; error?: string } | null = null;
      for (let attempt = 0; attempt < 2; attempt += 1) {
        chunkRes = await apiFetch<{ receivedBytes: number; percent: number }>(
          `/api/v1/uploads/${encodeURIComponent(this.uploadId)}/chunk?offset=${offset}`,
          {
            method: 'PUT',
            requireAuth: true,
            timeoutMs: 45_000,
            headers: {
              'Content-Type': 'application/octet-stream',
              'X-Upload-Offset': String(offset),
            },
            body: buffer,
          }
        );
        if (chunkRes.ok || this.cancelled || chunkRes.status === 401 || chunkRes.status === 403 || chunkRes.status === 400) {
          break;
        }
        await new Promise((r) => setTimeout(r, 400));
      }

      if (!chunkRes || !chunkRes.ok) {
        callbacks?.onStatusChange?.('error');
        throw new Error(chunkRes?.error || 'Chunk upload failed. Tap Resume to retry.');
      }

      offset = end;
      const pct = Math.min(96, Math.round((offset / blob.size) * 95));
      callbacks?.onProgress?.(pct, offset, blob.size);
    }

    callbacks?.onStatusChange?.('processing');
    const completeRes = await apiFetch<{
      mediaId: string;
      videoUrl?: string;
      mediaUrl?: string;
      url?: string;
      mimeType?: string;
      size?: number;
    }>(`/api/v1/uploads/${encodeURIComponent(this.uploadId)}/complete`, {
      method: 'POST',
      requireAuth: true,
      timeoutMs: 45_000,
    });

    const finalUrl = completeRes.data?.mediaUrl || completeRes.data?.videoUrl || completeRes.data?.url || '';
    if (!completeRes.ok || !completeRes.data?.mediaId || !finalUrl) {
      callbacks?.onStatusChange?.('error');
      throw new Error(completeRes.error || 'Could not finalize uploaded media in Cloudflare R2.');
    }

    const absoluteUrl = finalUrl.startsWith('/') ? buildPlatformApiUrl(finalUrl) : finalUrl;
    callbacks?.onProgress?.(100, blob.size, blob.size);
    callbacks?.onStatusChange?.('ready');
    return {
      mediaId: completeRes.data.mediaId,
      videoUrl: absoluteUrl,
      mediaUrl: absoluteUrl,
      mimeType: completeRes.data.mimeType || normalizedMime,
      size: completeRes.data.size || blob.size,
    };
  }
}

/**
 * Single-shot upload helper for images, profile photos, thumbnails, and short voice clips (<= 25 MB)
 * directly to private Cloudflare R2 via `PUT /api/v1/media/upload`.
 */
export async function uploadSingleMediaToCloudflare(
  blob: Blob,
  fileName: string,
  mimeTypeOverride?: string,
  callbacks?: ChunkedUploadCallbacks
): Promise<{ mediaId: string; mediaUrl: string; mimeType: string; size: number }> {
  const rawMime = (mimeTypeOverride || blob.type || '').split(';')[0].trim().toLowerCase();
  const mime =
    rawMime && rawMime !== 'application/octet-stream'
      ? rawMime
      : inferMimeFromName(fileName) || 'image/jpeg';
  if (blob.size > 20 * 1024 * 1024) {
    const controller = new ChunkedUploadController();
    const res = await controller.uploadBlob(blob, fileName, callbacks, mime);
    return { mediaId: res.mediaId, mediaUrl: res.mediaUrl, mimeType: res.mimeType, size: res.size };
  }

  callbacks?.onStatusChange?.('uploading');
  callbacks?.onProgress?.(15, 0, blob.size);

  const buffer = await blob.arrayBuffer();
  const uploadPath = `/api/v1/media/upload?fileName=${encodeURIComponent(fileName)}&mimeType=${encodeURIComponent(mime)}`;
  const res = await apiFetch<{
    mediaId: string;
    mediaUrl?: string;
    url?: string;
    mimeType?: string;
    size?: number;
  }>(uploadPath, {
    method: 'PUT',
    requireAuth: true,
    timeoutMs: 60_000,
    headers: {
      'Content-Type': mime,
    },
    body: buffer,
  });

  const finalUrl = res.data?.mediaUrl || res.data?.url || '';
  if (!res.ok || !res.data?.mediaId || !finalUrl) {
    callbacks?.onStatusChange?.('error');
    throw new Error(res.error || 'Could not upload file to Cloudflare R2.');
  }

  const absoluteUrl = finalUrl.startsWith('/') ? buildPlatformApiUrl(finalUrl) : finalUrl;
  callbacks?.onProgress?.(100, blob.size, blob.size);
  callbacks?.onStatusChange?.('ready');
  return {
    mediaId: res.data.mediaId,
    mediaUrl: absoluteUrl,
    mimeType: res.data.mimeType || mime,
    size: res.data.size || blob.size,
  };
}

export async function uploadThumbnailToServer(dataUrl: string): Promise<string | null> {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return null;
  const res = await apiFetch<{ thumbnailUrl: string }>('/api/v1/media/thumbnail', {
    method: 'POST',
    requireAuth: true,
    body: JSON.stringify({ dataUrl }),
  });
  if (res.ok && res.data?.thumbnailUrl) {
    return res.data.thumbnailUrl.startsWith('/')
      ? buildPlatformApiUrl(res.data.thumbnailUrl)
      : res.data.thumbnailUrl;
  }
  return null;
}

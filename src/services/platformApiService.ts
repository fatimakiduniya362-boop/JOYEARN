import type { UploadTask } from 'firebase/storage';
import { auth, getFreshFirebaseIdToken, waitForAuthReady } from './googleAuth';

let inMemoryApiSessionToken: string | null = null;
let inMemorySessionUid: string | null = null;

export function clearPlatformApiSession(): void {
  inMemoryApiSessionToken = null;
  inMemorySessionUid = null;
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

export async function getAuthBearerHeader(forceRefresh = false): Promise<Record<string, string>> {
  const user = await waitForAuthReady().catch(() => auth?.currentUser ?? null);
  if (!user) {
    if (inMemoryApiSessionToken) {
      return { Authorization: `Bearer ${inMemoryApiSessionToken}` };
    }
    return {};
  }
  if (!forceRefresh && inMemoryApiSessionToken && inMemorySessionUid === user.uid) {
    return { Authorization: `Bearer ${inMemoryApiSessionToken}` };
  }
  try {
    const idToken = await getFreshFirebaseIdToken(forceRefresh);
    if (idToken) {
      return { Authorization: `Bearer ${idToken}` };
    }
  } catch {
    // Fallback below if token unavailable offline
  }
  return {};
}

export async function apiFetch<T = any>(
  url: string,
  options: RequestInit & { requireAuth?: boolean } = {}
): Promise<{ ok: boolean; status: number; data?: T; error?: string; authRequired?: boolean }> {
  if (
    typeof fetch !== 'function' ||
    typeof window === 'undefined' ||
    !window.location?.origin ||
    window.location.origin === 'null'
  ) {
    return { ok: false, status: 0, error: 'Backend server unavailable in non-browser environment.' };
  }
  try {
    let authHeaders = await getAuthBearerHeader(false);
    if (options.requireAuth && !authHeaders.Authorization) {
      return {
        ok: false,
        status: 401,
        authRequired: true,
        error: 'Please sign in to perform this action.',
      };
    }

    const buildHeaders = (bearer: Record<string, string>): Record<string, string> => ({
      ...(options.body && !(options.body instanceof ArrayBuffer) && !ArrayBuffer.isView(options.body)
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...bearer,
      ...(options.headers as Record<string, string> | undefined),
    });

    let resp = await fetch(url, { ...options, headers: buildHeaders(authHeaders) });

    // Transparently refresh expired Firebase ID token once on 401 if an active user exists
    if (resp.status === 401 && options.requireAuth && auth?.currentUser) {
      const refreshedHeaders = await getAuthBearerHeader(true);
      if (refreshedHeaders.Authorization) {
        authHeaders = refreshedHeaders;
        resp = await fetch(url, { ...options, headers: buildHeaders(authHeaders) });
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
    return {
      ok: false,
      status: 0,
      error: err?.message || 'Backend server unreachable.',
    };
  }
}

export interface ChunkedUploadCallbacks {
  onProgress?: (percent: number, uploadedBytes: number, totalBytes: number) => void;
  onStatusChange?: (status: 'uploading' | 'paused' | 'processing' | 'ready' | 'cancelled' | 'error') => void;
}

/**
 * Resumable upload controller supporting real Pause, Resume, and Cancel
 * across BOTH Firebase Cloud Storage `UploadTask` AND `/api/v1/uploads/*`.
 */
export class ChunkedUploadController {
  private paused = false;
  private cancelled = false;
  private uploadId: string | null = null;
  private resumeWaiter: (() => void) | null = null;
  private firebaseTask: UploadTask | null = null;
  private statusCallback: ChunkedUploadCallbacks['onStatusChange'] | null = null;

  attachFirebaseTask(
    task: UploadTask,
    onStatusChange?: ChunkedUploadCallbacks['onStatusChange']
  ): void {
    this.firebaseTask = task;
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

  pause(): void {
    this.paused = true;
    if (this.firebaseTask) {
      try {
        this.firebaseTask.pause();
      } catch {}
    }
    this.statusCallback?.('paused');
  }

  resume(): void {
    this.paused = false;
    if (this.firebaseTask) {
      try {
        this.firebaseTask.resume();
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
    if (this.firebaseTask) {
      try {
        this.firebaseTask.cancel();
      } catch {}
      this.firebaseTask = null;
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
    callbacks?: ChunkedUploadCallbacks
  ): Promise<{ mediaId: string; videoUrl: string }> {
    this.cancelled = false;
    const initRes = await apiFetch<{ uploadId: string; chunkSize: number }>('/api/v1/uploads/init', {
      method: 'POST',
      requireAuth: true,
      body: JSON.stringify({
        fileName,
        mimeType: blob.type || 'video/mp4',
        totalBytes: blob.size,
      }),
    });

    if (!initRes.ok || !initRes.data?.uploadId) {
      throw new Error(initRes.error || 'Could not initialize server upload session.');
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

      const chunkRes = await apiFetch<{ receivedBytes: number; percent: number }>(
        `/api/v1/uploads/${encodeURIComponent(this.uploadId)}/chunk?offset=${offset}`,
        {
          method: 'PUT',
          requireAuth: true,
          headers: {
            'Content-Type': 'application/octet-stream',
            'x-upload-offset': String(offset),
          },
          body: buffer,
        }
      );

      if (!chunkRes.ok) {
        callbacks?.onStatusChange?.('error');
        throw new Error(chunkRes.error || 'Chunk upload failed. Tap Resume to retry.');
      }

      offset = end;
      const pct = Math.min(96, Math.round((offset / blob.size) * 95));
      callbacks?.onProgress?.(pct, offset, blob.size);
    }

    callbacks?.onStatusChange?.('processing');
    const completeRes = await apiFetch<{ mediaId: string; videoUrl: string }>(
      `/api/v1/uploads/${encodeURIComponent(this.uploadId)}/complete`,
      {
        method: 'POST',
        requireAuth: true,
      }
    );

    if (!completeRes.ok || !completeRes.data?.videoUrl) {
      callbacks?.onStatusChange?.('error');
      throw new Error(completeRes.error || 'Could not finalize uploaded video.');
    }

    callbacks?.onProgress?.(100, blob.size, blob.size);
    callbacks?.onStatusChange?.('ready');
    return {
      mediaId: completeRes.data.mediaId,
      videoUrl: completeRes.data.videoUrl,
    };
  }
}

export async function uploadThumbnailToServer(dataUrl: string): Promise<string | null> {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return null;
  const res = await apiFetch<{ thumbnailUrl: string }>('/api/v1/media/thumbnail', {
    method: 'POST',
    requireAuth: true,
    body: JSON.stringify({ dataUrl }),
  });
  return res.ok && res.data?.thumbnailUrl ? res.data.thumbnailUrl : null;
}

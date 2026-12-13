import { apiFetch, isStaticOrWorkerOrigin } from './platformApiService';
import { deleteVideoBlob, getVideoBlob, saveVideoBlob } from './videoStorageService';
import { VlogCategory } from './vlogService';

export interface StudioDraft {
  id: string;
  uid: string;
  title: string;
  description: string;
  hashtags: string[];
  captionsText: string;
  category: VlogCategory;
  entertainmentCategory?: string;
  visibility: 'public' | 'private' | 'unlisted';
  commentPrivacy: 'public' | 'private';
  thumbnailUrl?: string;
  duration?: string;
  trimStart?: number;
  trimEnd?: number;
  musicTrackId?: string;
  filterId?: string;
  videoBlobKey?: string;
  videoFileName?: string;
  videoMimeType?: string;
  fileSizeMb?: number;
  pendingUploadVlogId?: string;
  updatedAt: string;
}

const STUDIO_DRAFTS_PREFIX = 'joyearn_studio_drafts_';

export function parseHashtagsInput(input: string): string[] {
  if (!input) return [];
  const rawTokens = input
    .split(/[\s,]+/)
    .map((t) => t.trim().replace(/^#+/, '').replace(/[^a-zA-Z0-9_]/g, '').toLowerCase())
    .filter((t) => t.length >= 2 && t.length <= 32);
  return Array.from(new Set(rawTokens)).slice(0, 12).map((t) => `#${t}`);
}

export function extractHashtagsFromText(text: string): string[] {
  if (!text) return [];
  const matches = text.match(/#([a-zA-Z0-9_]{2,32})/g) || [];
  return Array.from(new Set(matches.map((m) => m.toLowerCase()))).slice(0, 12);
}

export function listLocalDrafts(uid: string): StudioDraft[] {
  if (typeof window === 'undefined' || !uid) return [];
  try {
    const raw = localStorage.getItem(`${STUDIO_DRAFTS_PREFIX}${uid}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function listStudioDrafts(uid: string): Promise<StudioDraft[]> {
  if (!uid || uid === 'guest') return [];
  const local = listLocalDrafts(uid);
  if (isStaticOrWorkerOrigin()) {
    local.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
    return local;
  }
  const remote = await apiFetch<{ drafts: StudioDraft[] }>('/api/v1/drafts', { requireAuth: true });
  if (remote.ok && Array.isArray(remote.data?.drafts)) {
    const localMap = new Map(local.map((d) => [d.id, d]));
    const seen = new Set<string>();
    const merged: StudioDraft[] = [];
    for (const remoteDraft of remote.data.drafts) {
      seen.add(remoteDraft.id);
      const localMatch = localMap.get(remoteDraft.id);
      merged.push({
        ...remoteDraft,
        videoBlobKey: remoteDraft.videoBlobKey || localMatch?.videoBlobKey,
        videoFileName: remoteDraft.videoFileName || localMatch?.videoFileName,
        videoMimeType: remoteDraft.videoMimeType || localMatch?.videoMimeType,
        fileSizeMb: remoteDraft.fileSizeMb ?? localMatch?.fileSizeMb,
      });
    }
    for (const ld of local) {
      if (!seen.has(ld.id)) merged.push(ld);
    }
    merged.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    try {
      localStorage.setItem(`${STUDIO_DRAFTS_PREFIX}${uid}`, JSON.stringify(merged));
    } catch {}
    return merged;
  }
  return local;
}

export async function saveStudioDraft(
  draft: Omit<StudioDraft, 'id' | 'updatedAt'> & { id?: string; videoBlob?: Blob | null }
): Promise<StudioDraft> {
  const id = draft.id || `draft_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const { videoBlob, ...metadataFields } = draft;

  let videoBlobKey = metadataFields.videoBlobKey;
  let videoFileName = metadataFields.videoFileName;
  let videoMimeType = metadataFields.videoMimeType;
  let fileSizeMb = metadataFields.fileSizeMb;

  if (videoBlob && videoBlob.size > 0) {
    videoBlobKey = videoBlobKey || `draft_media_${id}`;
    videoMimeType = videoBlob.type || videoMimeType || 'video/mp4';
    videoFileName =
      videoFileName ||
      (videoBlob instanceof File && videoBlob.name ? videoBlob.name : `${id}.mp4`);
    fileSizeMb = Number((videoBlob.size / (1024 * 1024)).toFixed(2));
    await saveVideoBlob(videoBlobKey, videoBlob, videoMimeType, videoFileName).catch(() => {});
  }

  const full: StudioDraft = {
    ...metadataFields,
    id,
    hashtags: Array.from(new Set(draft.hashtags || [])).slice(0, 12),
    videoBlobKey,
    videoFileName,
    videoMimeType,
    fileSizeMb,
    updatedAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined' && draft.uid) {
    const list = listLocalDrafts(draft.uid).filter((d) => d.id !== id);
    try {
      localStorage.setItem(`${STUDIO_DRAFTS_PREFIX}${draft.uid}`, JSON.stringify([full, ...list].slice(0, 25)));
    } catch {}
  }

  if (!isStaticOrWorkerOrigin()) {
    await apiFetch(`/api/v1/drafts/${encodeURIComponent(id)}`, {
      method: 'PUT',
      requireAuth: true,
      body: JSON.stringify(full),
    }).catch(() => {});
  }

  return full;
}

export async function loadDraftVideoBlob(draft: StudioDraft | null | undefined): Promise<Blob | null> {
  if (!draft?.videoBlobKey) return null;
  return await getVideoBlob(draft.videoBlobKey);
}

export async function deleteStudioDraft(uid: string, draftId: string): Promise<void> {
  let blobKeyToDelete: string | undefined;
  if (typeof window !== 'undefined' && uid) {
    const existing = listLocalDrafts(uid);
    blobKeyToDelete = existing.find((d) => d.id === draftId)?.videoBlobKey;
    const list = existing.filter((d) => d.id !== draftId);
    try {
      localStorage.setItem(`${STUDIO_DRAFTS_PREFIX}${uid}`, JSON.stringify(list));
    } catch {}
  }
  if (blobKeyToDelete) {
    await deleteVideoBlob(blobKeyToDelete).catch(() => {});
  }
  if (!isStaticOrWorkerOrigin()) {
    await apiFetch(`/api/v1/drafts/${encodeURIComponent(draftId)}`, {
      method: 'DELETE',
      requireAuth: true,
    }).catch(() => {});
  }
}

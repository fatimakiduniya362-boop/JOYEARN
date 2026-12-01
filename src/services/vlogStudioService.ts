import { apiFetch } from './platformApiService';
import { VlogCategory } from './vlogService';

export interface StudioDraft {
  id: string;
  uid: string;
  title: string;
  description: string;
  hashtags: string[];
  captionsText: string;
  category: VlogCategory;
  visibility: 'public' | 'private' | 'unlisted';
  commentPrivacy: 'public' | 'private';
  thumbnailUrl?: string;
  duration?: string;
  trimStart?: number;
  trimEnd?: number;
  musicTrackId?: string;
  filterId?: string;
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
  const remote = await apiFetch<{ drafts: StudioDraft[] }>('/api/v1/drafts', { requireAuth: true });
  if (remote.ok && Array.isArray(remote.data?.drafts)) {
    const seen = new Set(remote.data.drafts.map((d) => d.id));
    const merged = [...remote.data.drafts, ...local.filter((d) => !seen.has(d.id))];
    merged.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    try {
      localStorage.setItem(`${STUDIO_DRAFTS_PREFIX}${uid}`, JSON.stringify(merged));
    } catch {}
    return merged;
  }
  return local;
}

export async function saveStudioDraft(
  draft: Omit<StudioDraft, 'id' | 'updatedAt'> & { id?: string }
): Promise<StudioDraft> {
  const id = draft.id || `draft_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const full: StudioDraft = {
    ...draft,
    id,
    hashtags: Array.from(new Set(draft.hashtags || [])).slice(0, 12),
    updatedAt: new Date().toISOString(),
  };
  if (typeof window !== 'undefined' && draft.uid) {
    const list = listLocalDrafts(draft.uid).filter((d) => d.id !== id);
    try {
      localStorage.setItem(`${STUDIO_DRAFTS_PREFIX}${draft.uid}`, JSON.stringify([full, ...list].slice(0, 25)));
    } catch {}
  }
  await apiFetch(`/api/v1/drafts/${encodeURIComponent(id)}`, {
    method: 'PUT',
    requireAuth: true,
    body: JSON.stringify(full),
  }).catch(() => {});
  return full;
}

export async function deleteStudioDraft(uid: string, draftId: string): Promise<void> {
  if (typeof window !== 'undefined' && uid) {
    const list = listLocalDrafts(uid).filter((d) => d.id !== draftId);
    try {
      localStorage.setItem(`${STUDIO_DRAFTS_PREFIX}${uid}`, JSON.stringify(list));
    } catch {}
  }
  await apiFetch(`/api/v1/drafts/${encodeURIComponent(draftId)}`, {
    method: 'DELETE',
    requireAuth: true,
  }).catch(() => {});
}

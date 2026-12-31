import { doc, getDoc, setDoc } from 'firebase/firestore';
import {
  getFirestoreDB,
  isFirestoreServiceUnavailableBlocked,
  isServiceLevelFirestoreUnavailable,
  markFirestoreServiceUnavailable,
} from './firestoreService';
import { auth } from './googleAuth';
import type {
  PastPaperRecord,
  SavedPaperEntry,
  SavedPapersState,
} from '../types/pastPapers';

const SAVED_PAPERS_STORAGE_PREFIX = 'joyearn_saved_papers_v1';
const SAVED_PAPERS_CHANGE_EVENT = 'joyearn_saved_papers_changed';
const FIRESTORE_COLLECTION = 'app_preferences';
const FIRESTORE_DOC_ID = 'saved_papers';

export function resolveSavedPapersUserScope(userUid?: string | null): string {
  const trimmed = typeof userUid === 'string' ? userUid.trim() : '';
  return trimmed.length > 0 ? trimmed : 'guest';
}

function buildSavedPapersKey(userUid?: string | null): string {
  return `${SAVED_PAPERS_STORAGE_PREFIX}:${resolveSavedPapersUserScope(userUid)}`;
}

function canSyncToFirestore(userUid?: string | null): userUid is string {
  if (!userUid || typeof userUid !== 'string') return false;
  const trimmed = userUid.trim();
  if (!trimmed || trimmed === 'guest' || trimmed === 'local' || trimmed.startsWith('local_')) {
    return false;
  }
  if (isFirestoreServiceUnavailableBlocked()) return false;
  try {
    return Boolean(auth?.currentUser?.uid && auth.currentUser.uid === trimmed);
  } catch {
    return false;
  }
}

async function withCloudTimeout<T>(promise: Promise<T>, ms = 3000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('saved_papers_cloud_timeout')), ms)
    ),
  ]);
}

function formatPaperDisplayTitle(paper: Pick<PastPaperRecord, 'year' | 'subject' | 'paperTitle'>): string {
  const cleanSubject = (paper.subject || '').trim();
  if (cleanSubject) {
    return `${paper.year} ${cleanSubject}`;
  }
  return (paper.paperTitle || `${paper.year} Paper`).replace(/\s*[–—-]\s*/g, ' ').trim();
}

export type PaperLikeSaveInput = Pick<PastPaperRecord, 'id' | 'year' | 'subject' | 'paperTitle'> & {
  classLabel?: string;
  boardName?: string;
  categoryLabel?: string;
};

export function buildSavedPaperEntry(
  paper: PaperLikeSaveInput,
  savedAt: string = new Date().toISOString()
): SavedPaperEntry {
  return {
    paperId: paper.id.trim(),
    year: paper.year,
    title: formatPaperDisplayTitle(paper),
    subject: (paper.subject || 'Mathematics').trim(),
    ...(paper.classLabel ? { classLabel: paper.classLabel.trim() } : {}),
    ...(paper.boardName ? { boardName: paper.boardName.trim() } : {}),
    ...(paper.categoryLabel ? { categoryLabel: paper.categoryLabel.trim() } : {}),
    savedAt,
  };
}

export function normalizeSavedPaperEntries(raw: unknown): SavedPaperEntry[] {
  if (!Array.isArray(raw)) return [];
  const byId = new Map<string, SavedPaperEntry>();
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const candidate = item as Partial<SavedPaperEntry>;
    const paperId = typeof candidate.paperId === 'string' ? candidate.paperId.trim() : '';
    const year = typeof candidate.year === 'number' && Number.isFinite(candidate.year)
      ? candidate.year
      : 0;
    const title = typeof candidate.title === 'string' ? candidate.title.trim() : '';
    const subject = typeof candidate.subject === 'string' ? candidate.subject.trim() : '';
    const classLabel = typeof candidate.classLabel === 'string' ? candidate.classLabel.trim() : '';
    const boardName = typeof candidate.boardName === 'string' ? candidate.boardName.trim() : '';
    const categoryLabel = typeof candidate.categoryLabel === 'string' ? candidate.categoryLabel.trim() : '';
    const savedAt =
      typeof candidate.savedAt === 'string' && candidate.savedAt.trim().length > 0
        ? candidate.savedAt.trim()
        : '';

    if (!paperId || year <= 0 || !title) continue;
    const normalized: SavedPaperEntry = {
      paperId,
      year,
      title,
      subject: subject || 'Mathematics',
      ...(classLabel ? { classLabel } : {}),
      ...(boardName ? { boardName } : {}),
      ...(categoryLabel ? { categoryLabel } : {}),
      savedAt: savedAt || new Date(0).toISOString(),
    };
    const existing = byId.get(paperId);
    if (!existing) {
      byId.set(paperId, normalized);
    } else if (savedAt && savedAt > existing.savedAt) {
      byId.set(paperId, {
        ...existing,
        ...normalized,
      });
    }
  }
  return Array.from(byId.values()).sort((a, b) => {
    if (b.year !== a.year) return b.year - a.year;
    return b.savedAt.localeCompare(a.savedAt);
  });
}

function normalizeState(raw: unknown): SavedPapersState {
  if (!raw || typeof raw !== 'object') {
    return { entries: [], updatedAt: '' };
  }
  const obj = raw as Record<string, unknown>;
  const entries = normalizeSavedPaperEntries(obj.savedPapers ?? obj.entries);
  const updatedAt = typeof obj.updatedAt === 'string' ? obj.updatedAt : '';
  return { entries, updatedAt };
}

export function addSavedPaperEntry(
  entries: SavedPaperEntry[],
  paper: PaperLikeSaveInput,
  savedAt: string = new Date().toISOString()
): SavedPaperEntry[] {
  const existing = normalizeSavedPaperEntries(entries);
  if (existing.some((entry) => entry.paperId === paper.id.trim())) {
    return existing;
  }
  return normalizeSavedPaperEntries([buildSavedPaperEntry(paper, savedAt), ...existing]);
}

export function removeSavedPaperEntry(
  entries: SavedPaperEntry[],
  paperId: string
): SavedPaperEntry[] {
  const normalizedId = paperId.trim();
  return normalizeSavedPaperEntries(entries).filter((entry) => entry.paperId !== normalizedId);
}

export function toggleSavedPaperEntry(
  entries: SavedPaperEntry[],
  paper: PaperLikeSaveInput
): { entries: SavedPaperEntry[]; isSaved: boolean } {
  const current = normalizeSavedPaperEntries(entries);
  const alreadySaved = current.some((entry) => entry.paperId === paper.id.trim());
  if (alreadySaved) {
    return {
      entries: removeSavedPaperEntry(current, paper.id),
      isSaved: false,
    };
  }
  return {
    entries: addSavedPaperEntry(current, paper),
    isSaved: true,
  };
}

export function isPaperSavedInList(entries: SavedPaperEntry[], paperId: string): boolean {
  const normalizedId = paperId.trim();
  return entries.some((entry) => entry.paperId === normalizedId);
}

function emitSavedPapersChanged(scope: string, state: SavedPapersState): void {
  if (typeof window === 'undefined' || typeof window.dispatchEvent !== 'function') return;
  try {
    window.dispatchEvent(
      new CustomEvent(SAVED_PAPERS_CHANGE_EVENT, {
        detail: { scope, state },
      })
    );
  } catch {
    // Ignore event dispatch failures inside restricted runtimes
  }
}

function readLocalState(userUid?: string | null): SavedPapersState {
  try {
    const raw = localStorage.getItem(buildSavedPapersKey(userUid));
    if (!raw) return { entries: [], updatedAt: '' };
    return normalizeState(JSON.parse(raw));
  } catch {
    return { entries: [], updatedAt: '' };
  }
}

function writeLocalState(userUid: string | null | undefined, state: SavedPapersState): void {
  const scope = resolveSavedPapersUserScope(userUid);
  const payload: SavedPapersState = {
    entries: normalizeSavedPaperEntries(state.entries),
    updatedAt: state.updatedAt || new Date().toISOString(),
  };
  try {
    localStorage.setItem(buildSavedPapersKey(userUid), JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors inside restricted WebViews
  }
  emitSavedPapersChanged(scope, payload);
}

async function pushStateToFirestore(uid: string, state: SavedPapersState): Promise<void> {
  if (!canSyncToFirestore(uid)) return;
  try {
    const db = getFirestoreDB();
    if (!db) return;
    const ref = doc(db, 'users', uid, FIRESTORE_COLLECTION, FIRESTORE_DOC_ID);
    await withCloudTimeout(
      setDoc(
        ref,
        {
          uid,
          savedPapers: normalizeSavedPaperEntries(state.entries),
          updatedAt: state.updatedAt,
        },
        { merge: true }
      )
    );
  } catch (err) {
    if (isServiceLevelFirestoreUnavailable(err)) {
      markFirestoreServiceUnavailable(err, 'savedPapersService:push');
    }
    // Local persistence already succeeded; avoid blocking UI or throwing when offline/restricted
  }
}

export function loadSavedPapers(userUid?: string | null): SavedPaperEntry[] {
  return readLocalState(userUid).entries;
}

export function loadSavedPapersState(userUid?: string | null): SavedPapersState {
  return readLocalState(userUid);
}

export function savePapersList(
  entries: SavedPaperEntry[],
  userUid?: string | null
): SavedPapersState {
  const nextState: SavedPapersState = {
    entries: normalizeSavedPaperEntries(entries),
    updatedAt: new Date().toISOString(),
  };
  writeLocalState(userUid, nextState);
  if (canSyncToFirestore(userUid)) {
    void pushStateToFirestore(userUid, nextState);
  }
  return nextState;
}

export function toggleSavedPaper(
  paper: PaperLikeSaveInput,
  userUid?: string | null
): { entries: SavedPaperEntry[]; isSaved: boolean; state: SavedPapersState } {
  const current = readLocalState(userUid).entries;
  const result = toggleSavedPaperEntry(current, paper);
  const state = savePapersList(result.entries, userUid);
  return {
    entries: state.entries,
    isSaved: result.isSaved,
    state,
  };
}

export function removeSavedPaper(
  paperId: string,
  userUid?: string | null
): SavedPaperEntry[] {
  const current = readLocalState(userUid).entries;
  const next = removeSavedPaperEntry(current, paperId);
  return savePapersList(next, userUid).entries;
}

export async function syncSavedPapersFromCloud(
  userUid?: string | null
): Promise<SavedPaperEntry[]> {
  const local = readLocalState(userUid);
  if (!canSyncToFirestore(userUid)) return local.entries;

  try {
    const db = getFirestoreDB();
    if (!db) return local.entries;
    const ref = doc(db, 'users', userUid, FIRESTORE_COLLECTION, FIRESTORE_DOC_ID);
    const snap = await withCloudTimeout(getDoc(ref));

    if (!snap.exists()) {
      if (local.entries.length > 0 && local.updatedAt) {
        await pushStateToFirestore(userUid, local);
      }
      return local.entries;
    }

    const cloud = normalizeState(snap.data());
    const localTs = Date.parse(local.updatedAt) || 0;
    const cloudTs = Date.parse(cloud.updatedAt) || 0;

    if (cloudTs > localTs) {
      writeLocalState(userUid, cloud);
      return cloud.entries;
    }

    if (localTs > cloudTs) {
      await pushStateToFirestore(userUid, local);
      return local.entries;
    }

    return local.entries;
  } catch (err) {
    if (isServiceLevelFirestoreUnavailable(err)) {
      markFirestoreServiceUnavailable(err, 'savedPapersService:sync');
    }
    return local.entries;
  }
}

export function subscribeSavedPapers(
  userUid: string | null | undefined,
  callback: (entries: SavedPaperEntry[]) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const expectedScope = resolveSavedPapersUserScope(userUid);
  const expectedKey = buildSavedPapersKey(userUid);

  const handleCustomEvent = (event: Event) => {
    const detail = (event as CustomEvent<{ scope?: string; state?: SavedPapersState }>).detail;
    if (detail && detail.scope === expectedScope && detail.state) {
      callback(normalizeSavedPaperEntries(detail.state.entries));
    }
  };

  const handleStorageEvent = (event: StorageEvent) => {
    if (event.key === expectedKey) {
      callback(loadSavedPapers(userUid));
    }
  };

  window.addEventListener(SAVED_PAPERS_CHANGE_EVENT, handleCustomEvent);
  window.addEventListener('storage', handleStorageEvent);
  return () => {
    window.removeEventListener(SAVED_PAPERS_CHANGE_EVENT, handleCustomEvent);
    window.removeEventListener('storage', handleStorageEvent);
  };
}

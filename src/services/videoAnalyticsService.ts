import { doc, runTransaction } from 'firebase/firestore';
import { getFirestoreDB } from './firestoreService';
import { apiFetch, isStaticOrWorkerOrigin } from './platformApiService';
import { getUserVlogs, VlogItem } from './vlogService';

export interface WatchHistoryEntry {
  id: string;
  vlogId?: string;
  title: string;
  creatorName: string;
  thumbnail: string;
  duration?: string;
  watchedAt: string;
  progressSeconds: number;
  durationSeconds: number;
}

export interface VideoAnalyticsBreakdown {
  vlogId: string;
  title: string;
  visibility: string;
  views: number;
  uniqueViewers: number;
  totalWatchSeconds: number;
  avgViewDurationSeconds: number;
  completedViews: number;
  likes: number;
  comments: number;
}

export interface CreatorAnalyticsSummary {
  uid: string;
  totalVideos: number;
  totalViews: number;
  totalWatchSeconds: number;
  averageViewDurationSeconds: number;
  totalLikes: number;
  totalComments: number;
  followersCount: number;
  verifiedPartnerRevenueUsd: number;
  monetizationStatus: 'unverified_partner' | 'verified_partner';
  perVideo: VideoAnalyticsBreakdown[];
}

const WATCH_HISTORY_PREFIX = 'joyearn_watch_history_';
const WATCH_PROGRESS_PREFIX = 'joyearn_watch_progress_';
const WATCH_LATER_PREFIX = 'joyearn_watch_later_';
const LOCAL_ANALYTICS_KEY = 'joyearn_local_video_analytics';
const TRACKED_VIEW_DEDUPE_KEY = 'joyearn_tracked_views_v1';
const VIEWER_SESSION_KEY = 'joyearn_viewer_session_id';
const VIEW_DEDUPE_TTL_MS = 24 * 60 * 60 * 1000;

const inMemoryTrackedViewKeys = new Set<string>();

function getViewerSessionId(): string {
  if (typeof window === 'undefined') return 'server_viewer';
  try {
    let id = sessionStorage.getItem(VIEWER_SESSION_KEY);
    if (!id) {
      id = `vs_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      sessionStorage.setItem(VIEWER_SESSION_KEY, id);
    }
    return id;
  } catch {
    return `vs_${Date.now()}`;
  }
}

function hasRecentlyCountedView(vlogId: string, viewerKey: string): boolean {
  const dedupeKey = `${vlogId}::${viewerKey}`;
  if (inMemoryTrackedViewKeys.has(dedupeKey)) {
    return true;
  }
  if (typeof window === 'undefined') return false;
  try {
    const raw = localStorage.getItem(TRACKED_VIEW_DEDUPE_KEY);
    const map: Record<string, number> = raw ? JSON.parse(raw) : {};
    const lastAt = map[dedupeKey];
    if (typeof lastAt === 'number' && Date.now() - lastAt < VIEW_DEDUPE_TTL_MS) {
      inMemoryTrackedViewKeys.add(dedupeKey);
      return true;
    }
  } catch {}
  return false;
}

function markViewCounted(vlogId: string, viewerKey: string): void {
  const dedupeKey = `${vlogId}::${viewerKey}`;
  inMemoryTrackedViewKeys.add(dedupeKey);
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(TRACKED_VIEW_DEDUPE_KEY);
    const map: Record<string, number> = raw ? JSON.parse(raw) : {};
    const now = Date.now();
    // Prune stale entries beyond 7 days
    const pruned: Record<string, number> = {};
    for (const [k, ts] of Object.entries(map)) {
      if (typeof ts === 'number' && now - ts < VIEW_DEDUPE_TTL_MS * 7) {
        pruned[k] = ts;
      }
    }
    pruned[dedupeKey] = now;
    localStorage.setItem(TRACKED_VIEW_DEDUPE_KEY, JSON.stringify(pruned));
  } catch {}
}

function readLocalAnalyticsMap(): Record<
  string,
  { views: number; uniqueViewers: string[]; totalWatchSeconds: number; completedViews: number }
> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(LOCAL_ANALYTICS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeLocalAnalyticsMap(
  map: Record<string, { views: number; uniqueViewers: string[]; totalWatchSeconds: number; completedViews: number }>
): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LOCAL_ANALYTICS_KEY, JSON.stringify(map));
  } catch {}
}

export function getTrackedVideoViewCount(vlogId: string): number {
  if (!vlogId) return 0;
  const map = readLocalAnalyticsMap();
  return Math.max(0, Number(map[vlogId]?.views || 0));
}

export function getWatchHistory(uid?: string | null): WatchHistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(`${WATCH_HISTORY_PREFIX}${uid || 'guest'}`);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function recordWatchHistory(
  entry: Omit<WatchHistoryEntry, 'watchedAt'>,
  uid?: string | null
): void {
  if (typeof window === 'undefined' || !entry.id) return;
  const key = `${WATCH_HISTORY_PREFIX}${uid || 'guest'}`;
  const current = getWatchHistory(uid).filter((x) => x.id !== entry.id);
  const next: WatchHistoryEntry = {
    ...entry,
    watchedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(key, JSON.stringify([next, ...current].slice(0, 60)));
  } catch {}
}

export function clearWatchHistory(uid?: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(`${WATCH_HISTORY_PREFIX}${uid || 'guest'}`);
  } catch {}
}

export function getResumePosition(videoKey: string, uid?: string | null): number {
  if (typeof window === 'undefined' || !videoKey) return 0;
  try {
    const raw = localStorage.getItem(`${WATCH_PROGRESS_PREFIX}${uid || 'guest'}`);
    const map = raw ? JSON.parse(raw) : {};
    const entry = map[videoKey];
    if (!entry || typeof entry.position !== 'number') return 0;
    if (entry.duration > 0 && entry.position >= entry.duration - 2) return 0;
    return Math.max(0, entry.position);
  } catch {
    return 0;
  }
}

export function saveResumePosition(
  videoKey: string,
  positionSeconds: number,
  durationSeconds: number,
  uid?: string | null
): void {
  if (typeof window === 'undefined' || !videoKey || !Number.isFinite(positionSeconds)) return;
  const key = `${WATCH_PROGRESS_PREFIX}${uid || 'guest'}`;
  try {
    const raw = localStorage.getItem(key);
    const map = raw ? JSON.parse(raw) : {};
    map[videoKey] = {
      position: Math.max(0, Math.floor(positionSeconds)),
      duration: Math.max(0, Math.floor(durationSeconds || 0)),
      updatedAt: Date.now(),
    };
    localStorage.setItem(key, JSON.stringify(map));
  } catch {}
}

export function getWatchLaterIds(uid?: string | null): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(`${WATCH_LATER_PREFIX}${uid || 'guest'}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function toggleWatchLater(videoKey: string, uid?: string | null): { saved: boolean; ids: string[] } {
  const key = `${WATCH_LATER_PREFIX}${uid || 'guest'}`;
  const current = getWatchLaterIds(uid);
  const exists = current.includes(videoKey);
  const next = exists ? current.filter((x) => x !== videoKey) : [videoKey, ...current];
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
  }
  return { saved: !exists, ids: next };
}

export async function trackVideoViewStart(vlogId: string, viewerUid?: string | null): Promise<void> {
  if (!vlogId) return;
  const cleanUid = viewerUid && viewerUid !== 'guest' ? viewerUid : null;
  const viewerKey = cleanUid || getViewerSessionId();
  if (hasRecentlyCountedView(vlogId, viewerKey)) {
    return;
  }
  markViewCounted(vlogId, viewerKey);

  const map = readLocalAnalyticsMap();
  const prev = map[vlogId] || { views: 0, uniqueViewers: [], totalWatchSeconds: 0, completedViews: 0 };
  if (!prev.uniqueViewers.includes(viewerKey)) {
    prev.uniqueViewers.push(viewerKey);
  }
  prev.views = Math.max(prev.views + 1, prev.uniqueViewers.length);
  map[vlogId] = prev;
  writeLocalAnalyticsMap(map);

  // Atomically record unique viewer view in Firestore when signed in
  const db = getFirestoreDB();
  if (db && cleanUid) {
    try {
      const vlogRef = doc(db, 'vlogs', vlogId);
      const viewRef = doc(db, 'vlogs', vlogId, 'views', cleanUid);
      await runTransaction(db, async (tx) => {
        const [vlogSnap, viewSnap] = await Promise.all([tx.get(vlogRef), tx.get(viewRef)]);
        if (!vlogSnap.exists() || viewSnap.exists()) return;
        const currentViews = typeof vlogSnap.data()?.viewCount === 'number' ? vlogSnap.data().viewCount : 0;
        tx.set(viewRef, { uid: cleanUid, createdAt: new Date().toISOString() });
        tx.update(vlogRef, { viewCount: currentViews + 1 });
      });
    } catch {
      // Non-fatal on curated/seed clips or offline state
    }
  }

  if (!isStaticOrWorkerOrigin()) {
    await apiFetch('/api/v1/analytics/view', {
      method: 'POST',
      body: JSON.stringify({
        vlogId,
        isViewStart: true,
        watchSecondsDelta: 0,
        viewerSessionId: viewerKey,
      }),
    }).catch(() => {});
  }
}

export async function trackVideoWatchSeconds(
  vlogId: string,
  deltaSeconds: number,
  viewerUid?: string | null,
  completed = false
): Promise<void> {
  if (!vlogId || deltaSeconds <= 0) return;
  const cleanDelta = Math.min(60, Math.max(0.5, deltaSeconds));
  const viewerKey = (viewerUid && viewerUid !== 'guest' ? viewerUid : null) || getViewerSessionId();
  const map = readLocalAnalyticsMap();
  const prev = map[vlogId] || { views: 0, uniqueViewers: [], totalWatchSeconds: 0, completedViews: 0 };
  if (!prev.uniqueViewers.includes(viewerKey)) prev.uniqueViewers.push(viewerKey);
  prev.totalWatchSeconds = Number((prev.totalWatchSeconds + cleanDelta).toFixed(1));
  if (completed) prev.completedViews += 1;
  map[vlogId] = prev;
  writeLocalAnalyticsMap(map);

  if (!isStaticOrWorkerOrigin()) {
    await apiFetch('/api/v1/analytics/view', {
      method: 'POST',
      body: JSON.stringify({
        vlogId,
        watchSecondsDelta: cleanDelta,
        completed,
        viewerSessionId: viewerKey,
      }),
    }).catch(() => {});
  }
}

export async function fetchCreatorAnalytics(
  uid: string,
  followersCount = 0
): Promise<CreatorAnalyticsSummary> {
  if (!isStaticOrWorkerOrigin()) {
    const res = await apiFetch<CreatorAnalyticsSummary>(`/api/v1/analytics/creator/${encodeURIComponent(uid)}`, {
      requireAuth: true,
    });
    if (res.ok && res.data) {
      return {
        ...res.data,
        followersCount: Math.max(res.data.followersCount || 0, followersCount),
        verifiedPartnerRevenueUsd: res.data.monetizationStatus === 'verified_partner'
          ? res.data.verifiedPartnerRevenueUsd || 0
          : 0,
      };
    }
  }

  // Honest local/Firestore aggregation from real tracked sessions (never fabricated)
  const myVlogs: VlogItem[] = await getUserVlogs(uid).catch(() => []);
  const localMap = readLocalAnalyticsMap();
  const perVideo: VideoAnalyticsBreakdown[] = myVlogs.map((v) => {
    const rec = localMap[v.id];
    const views = Math.max(v.viewCount || 0, rec?.views || 0);
    const totalWatchSeconds = Math.max(v.totalWatchSeconds || 0, rec?.totalWatchSeconds || 0);
    return {
      vlogId: v.id,
      title: v.title,
      visibility: v.visibility || 'public',
      views,
      uniqueViewers: rec?.uniqueViewers?.length || (views > 0 ? views : 0),
      totalWatchSeconds,
      avgViewDurationSeconds: views > 0 ? Number((totalWatchSeconds / views).toFixed(1)) : 0,
      completedViews: rec?.completedViews || 0,
      likes: v.likeCount || 0,
      comments: v.commentCount || 0,
    };
  });

  const totalViews = perVideo.reduce((s, p) => s + p.views, 0);
  const totalWatchSeconds = Number(perVideo.reduce((s, p) => s + p.totalWatchSeconds, 0).toFixed(1));
  const totalLikes = perVideo.reduce((s, p) => s + p.likes, 0);
  const totalComments = perVideo.reduce((s, p) => s + p.comments, 0);

  return {
    uid,
    totalVideos: myVlogs.length,
    totalViews,
    totalWatchSeconds,
    averageViewDurationSeconds: totalViews > 0 ? Number((totalWatchSeconds / totalViews).toFixed(1)) : 0,
    totalLikes,
    totalComments,
    followersCount,
    verifiedPartnerRevenueUsd: 0,
    monetizationStatus: 'unverified_partner',
    perVideo,
  };
}

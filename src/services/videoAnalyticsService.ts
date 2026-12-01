import { apiFetch } from './platformApiService';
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
const VIEWER_SESSION_KEY = 'joyearn_viewer_session_id';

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
  const viewerKey = viewerUid || getViewerSessionId();
  const map = readLocalAnalyticsMap();
  const prev = map[vlogId] || { views: 0, uniqueViewers: [], totalWatchSeconds: 0, completedViews: 0 };
  prev.views += 1;
  if (!prev.uniqueViewers.includes(viewerKey)) prev.uniqueViewers.push(viewerKey);
  map[vlogId] = prev;
  writeLocalAnalyticsMap(map);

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

export async function trackVideoWatchSeconds(
  vlogId: string,
  deltaSeconds: number,
  viewerUid?: string | null,
  completed = false
): Promise<void> {
  if (!vlogId || deltaSeconds <= 0) return;
  const cleanDelta = Math.min(60, Math.max(0.5, deltaSeconds));
  const viewerKey = viewerUid || getViewerSessionId();
  const map = readLocalAnalyticsMap();
  const prev = map[vlogId] || { views: 0, uniqueViewers: [], totalWatchSeconds: 0, completedViews: 0 };
  if (!prev.uniqueViewers.includes(viewerKey)) prev.uniqueViewers.push(viewerKey);
  prev.totalWatchSeconds = Number((prev.totalWatchSeconds + cleanDelta).toFixed(1));
  if (completed) prev.completedViews += 1;
  map[vlogId] = prev;
  writeLocalAnalyticsMap(map);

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

export async function fetchCreatorAnalytics(
  uid: string,
  followersCount = 0
): Promise<CreatorAnalyticsSummary> {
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

  // Honest local aggregation from real tracked sessions (never fabricated)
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
      uniqueViewers: rec?.uniqueViewers?.length || 0,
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

import type { VlogItem } from './vlogService';
import {
  FUNNY_ENTERTAINMENT_CATEGORIES,
  FunnyEntertainmentCategory,
  inferEntertainmentCategory,
} from '../data/entertainmentCategories';

const INTEREST_STORAGE_KEY = 'joyearn_user_interest_weights_v1';
const BOOKMARK_STORAGE_KEY = 'joyearn_bookmarked_videos_v1';

export type RecommendationFeedTab =
  | 'for_you'
  | 'following'
  | 'funny'
  | 'trending'
  | 'most_watched'
  | 'new_creators'
  | 'popular_comedy'
  | 'todays_viral';

export interface UserTasteProfile {
  followedCreators: string[];
  likedIds: string[];
  bookmarkedIds: string[];
  categoryWeights: Record<string, number>;
  watchedIds: string[];
}

export function loadUserInterestWeights(uid = 'guest'): Record<string, number> {
  try {
    const raw = localStorage.getItem(`${INTEREST_STORAGE_KEY}_${uid}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function recordUserCategoryInterest(
  uid: string | undefined,
  category: string | null | undefined,
  weightDelta = 1
): void {
  if (!category) return;
  const key = `${INTEREST_STORAGE_KEY}_${uid || 'guest'}`;
  const current = loadUserInterestWeights(uid || 'guest');
  const next = {
    ...current,
    [category]: Math.min(100, Math.max(0, Number(current[category] || 0) + weightDelta)),
  };
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch {}
}

export function resetUserRecommendations(uid = 'guest'): void {
  try {
    localStorage.removeItem(`${INTEREST_STORAGE_KEY}_${uid}`);
  } catch {}
}

export function getBookmarkedVideoIds(uid = 'guest'): string[] {
  try {
    const raw = localStorage.getItem(`${BOOKMARK_STORAGE_KEY}_${uid}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function toggleBookmarkVideo(uid: string | undefined, videoId: string): { bookmarked: boolean; ids: string[] } {
  const key = `${BOOKMARK_STORAGE_KEY}_${uid || 'guest'}`;
  const current = getBookmarkedVideoIds(uid || 'guest');
  const exists = current.includes(videoId);
  const next = exists ? current.filter((id) => id !== videoId) : [videoId, ...current].slice(0, 200);
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch {}
  return { bookmarked: !exists, ids: next };
}

export function computeViralVideoScore(
  video: VlogItem,
  profile: UserTasteProfile,
  nowMs = Date.now()
): number {
  const views = Math.max(0, Number(video.viewCount || 0));
  const likes = Math.max(0, Number(video.likeCount || 0));
  const comments = Math.max(0, Number(video.commentCount || 0));
  const shares = Math.max(0, Number(video.shareCount || 0));
  const watchSeconds = Math.max(0, Number(video.watchSecondsTotal || views * 12));
  const avgWatchSec = views > 0 ? watchSeconds / views : 0;
  const completionRate = Math.min(1, Math.max(0, Number(video.completionRate ?? (avgWatchSec > 18 ? 0.85 : 0.45))));

  const ageHours = Math.max(
    1,
    (nowMs - new Date(video.createdAt || nowMs).getTime()) / (1000 * 60 * 60)
  );
  const recencyBoost = 40 / Math.pow(ageHours + 2, 0.55);

  const engagementScore =
    Math.log10(views + 1) * 14 +
    likes * 1.8 +
    comments * 2.6 +
    shares * 4.2 +
    completionRate * 28 +
    Math.min(20, avgWatchSec * 0.5);

  const isFollowed = profile.followedCreators.includes(video.uid) ? 35 : 0;
  const entCat = inferEntertainmentCategory(video) || video.category;
  const catAffinity = (profile.categoryWeights[entCat] || 0) * 3.5;
  const cmsBoost = (video.isFeatured ? 32 : 0) + (video.isTrending ? 24 : 0);
  const alreadyWatchedPenalty = profile.watchedIds.includes(video.id) ? -12 : 0;

  return Number(
    (engagementScore + recencyBoost + isFollowed + catAffinity + cmsBoost + alreadyWatchedPenalty).toFixed(3)
  );
}

export function rankVideosForFeed(
  videos: VlogItem[],
  feedTab: RecommendationFeedTab,
  profile: UserTasteProfile,
  options?: { categoryFilter?: string; nowMs?: number }
): VlogItem[] {
  const nowMs = options?.nowMs ?? Date.now();
  let pool = videos.filter((v) => v.status === 'approved' && v.visibility === 'public');

  if (options?.categoryFilter && options.categoryFilter !== 'All') {
    const catLower = options.categoryFilter.toLowerCase();
    pool = pool.filter((v) => {
      const inferred = inferEntertainmentCategory(v);
      return (
        v.entertainmentCategory?.toLowerCase() === catLower ||
        inferred?.toLowerCase() === catLower ||
        v.category.toLowerCase() === catLower
      );
    });
  }

  switch (feedTab) {
    case 'following': {
      const followedSet = new Set(profile.followedCreators);
      return pool
        .filter((v) => followedSet.has(v.uid))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    case 'funny':
    case 'popular_comedy': {
      const funnyPool = pool.filter((v) => {
        const inferred = inferEntertainmentCategory(v);
        return (
          v.category === 'funny and wholesome' ||
          Boolean(inferred && (FUNNY_ENTERTAINMENT_CATEGORIES as readonly string[]).includes(inferred))
        );
      });
      return funnyPool.sort(
        (a, b) => computeViralVideoScore(b, profile, nowMs) - computeViralVideoScore(a, profile, nowMs)
      );
    }
    case 'trending':
    case 'todays_viral': {
      return [...pool].sort((a, b) => {
        const trendA = (a.isTrending ? 45 : 0) + (a.isFeatured ? 25 : 0) + computeViralVideoScore(a, profile, nowMs);
        const trendB = (b.isTrending ? 45 : 0) + (b.isFeatured ? 25 : 0) + computeViralVideoScore(b, profile, nowMs);
        return trendB - trendA;
      });
    }
    case 'most_watched': {
      return [...pool].sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));
    }
    case 'new_creators': {
      const countsByUid: Record<string, number> = {};
      for (const v of pool) {
        countsByUid[v.uid] = (countsByUid[v.uid] || 0) + 1;
      }
      return [...pool].sort((a, b) => {
        const scoreA = (countsByUid[a.uid] <= 2 ? 40 : 0) + new Date(a.createdAt).getTime() / 1e11;
        const scoreB = (countsByUid[b.uid] <= 2 ? 40 : 0) + new Date(b.createdAt).getTime() / 1e11;
        return scoreB - scoreA;
      });
    }
    case 'for_you':
    default: {
      return [...pool].sort(
        (a, b) => computeViralVideoScore(b, profile, nowMs) - computeViralVideoScore(a, profile, nowMs)
      );
    }
  }
}

export interface EntertainmentDiscoverySections {
  trendingNow: VlogItem[];
  mostWatched: VlogItem[];
  newCreators: VlogItem[];
  popularComedy: VlogItem[];
  todaysViralVideos: VlogItem[];
  recommendedForYou: VlogItem[];
}

export function getEntertainmentDiscoverySections(
  videos: VlogItem[],
  profile: UserTasteProfile
): EntertainmentDiscoverySections {
  return {
    trendingNow: rankVideosForFeed(videos, 'trending', profile).slice(0, 8),
    mostWatched: rankVideosForFeed(videos, 'most_watched', profile).slice(0, 8),
    newCreators: rankVideosForFeed(videos, 'new_creators', profile).slice(0, 8),
    popularComedy: rankVideosForFeed(videos, 'popular_comedy', profile).slice(0, 8),
    todaysViralVideos: rankVideosForFeed(videos, 'todays_viral', profile).slice(0, 8),
    recommendedForYou: rankVideosForFeed(videos, 'for_you', profile).slice(0, 12),
  };
}

export function extractTrendingHashtags(videos: VlogItem[], limit = 12): Array<{ tag: string; count: number }> {
  const counts = new Map<string, number>();
  for (const v of videos) {
    if (v.status !== 'approved' || v.visibility !== 'public') continue;
    const rawTags = Array.isArray(v.hashtags) ? v.hashtags : [];
    for (const raw of rawTags) {
      const tag = String(raw || '').trim().toLowerCase();
      if (!tag) continue;
      const normalized = tag.startsWith('#') ? tag : `#${tag}`;
      counts.set(normalized, (counts.get(normalized) || 0) + 1 + Math.round((v.likeCount || 0) / 50));
    }
  }
  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export function searchEntertainmentCatalog(
  videos: VlogItem[],
  query: string,
  categoryFilter?: FunnyEntertainmentCategory | 'All'
): {
  videos: VlogItem[];
  hashtags: string[];
  creators: Array<{ uid: string; creatorName: string; creatorPhotoURL?: string; videoCount: number; totalLikes: number }>;
} {
  const q = query.trim().toLowerCase();
  let approved = videos.filter((v) => v.status === 'approved' && v.visibility === 'public');

  if (categoryFilter && categoryFilter !== 'All') {
    approved = approved.filter(
      (v) =>
        v.entertainmentCategory === categoryFilter ||
        inferEntertainmentCategory(v) === categoryFilter
    );
  }

  const matchedVideos = q
    ? approved.filter((v) => {
        const inTitle = v.title.toLowerCase().includes(q);
        const inDesc = (v.description || '').toLowerCase().includes(q);
        const inCreator = (v.creatorName || '').toLowerCase().includes(q);
        const inCat = (v.entertainmentCategory || v.category || '').toLowerCase().includes(q);
        const inTags = (v.hashtags || []).some((t) => t.toLowerCase().includes(q));
        return inTitle || inDesc || inCreator || inCat || inTags;
      })
    : approved;

  const creatorMap = new Map<string, { uid: string; creatorName: string; creatorPhotoURL?: string; videoCount: number; totalLikes: number }>();
  for (const v of matchedVideos) {
    const prev = creatorMap.get(v.uid);
    if (prev) {
      prev.videoCount += 1;
      prev.totalLikes += v.likeCount || 0;
    } else {
      creatorMap.set(v.uid, {
        uid: v.uid,
        creatorName: v.creatorName || 'JoyEarn Creator',
        creatorPhotoURL: v.creatorPhotoURL,
        videoCount: 1,
        totalLikes: v.likeCount || 0,
      });
    }
  }

  const tagSet = new Set<string>();
  for (const v of matchedVideos) {
    for (const h of v.hashtags || []) {
      const normalized = h.startsWith('#') ? h : `#${h}`;
      if (!q || normalized.toLowerCase().includes(q)) {
        tagSet.add(normalized);
      }
    }
  }

  return {
    videos: matchedVideos,
    hashtags: Array.from(tagSet).slice(0, 15),
    creators: Array.from(creatorMap.values()).sort((a, b) => b.totalLikes - a.totalLikes),
  };
}

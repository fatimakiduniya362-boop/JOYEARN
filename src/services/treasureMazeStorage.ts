/**
 * ============================================================================
 * TREASURE MAZE ESCAPE — PERSISTENT PER-USER STORAGE (NON-CASH IN-GAME STATE)
 * ============================================================================
 * - Isolates saves per uid (`joyearn_treasure_maze_v1_${uid || 'local'}`).
 * - Never touches or resets user JoyPoints, eligiblePoints, convertedDollarBalance,
 *   or approvedBalanceUSD.
 * - Free in-game coins & achievements stay strictly non-cash.
 */

import { getLocalDateKey } from './learningStreakService';

export interface MazeAchievementItem {
  id: string;
  title: string;
  description: string;
  target: number;
  progress: number;
  unlocked: boolean;
  rewardCoins: number;
}

export interface MazeLeaderboardEntry {
  playerName: string;
  bestScore: number;
  mazesWon: number;
  stars: number;
  isCurrentUser?: boolean;
}

export interface TreasureMazeSettings {
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  reducedMotionOverride: boolean | null;
}

export interface TreasureMazeProfileState {
  uid: string;
  coins: number;
  bestScore: number;
  lastScore: number;
  currentLevel: number;
  activityXpEarned: number;
  highestUnlockedLevel: number;
  levelStars: Record<number, number>;
  levelBestScores: Record<number, number>;
  totalMazesCompleted: number;
  totalKeysCollected: number;
  totalChestsUnlocked: number;
  totalGemsCollected: number;
  dailyRewardClaimedDate: string | null;
  dailyChallengeCompletedDate: string | null;
  bonusAdsDateKey: string;
  bonusAdsWatchedToday: number;
  achievements: MazeAchievementItem[];
  settings: TreasureMazeSettings;
  updatedAt: string;
}

const STORAGE_PREFIX = 'joyearn_treasure_maze_v1_';
const ZERO_BASELINE_MIGRATION_PREFIX = 'joyearn_maze_zero_baseline_v1_';

export const TREASURE_MAZE_DAILY_REWARD_COINS = 50;
export const TREASURE_MAZE_DAILY_REWARD_XP = 25;
export const TREASURE_MAZE_WATCH_AD_BONUS_COINS = 60;
export const TREASURE_MAZE_WATCH_AD_BONUS_XP = 20;
export const TREASURE_MAZE_MAX_BONUS_ADS_PER_DAY = 5;

const COMMUNITY_LEADERBOARD_SEED: MazeLeaderboardEntry[] = [
  { playerName: 'Amina K.', bestScore: 8750, mazesWon: 44, stars: 118 },
  { playerName: 'Zainab R.', bestScore: 7420, mazesWon: 36, stars: 96 },
  { playerName: 'Hamza M.', bestScore: 6180, mazesWon: 29, stars: 78 },
  { playerName: 'Sana T.', bestScore: 4950, mazesWon: 22, stars: 59 },
  { playerName: 'Bilal A.', bestScore: 3420, mazesWon: 14, stars: 38 },
];

export function getDefaultMazeAchievements(): MazeAchievementItem[] {
  return [
    {
      id: 'first_escape',
      title: 'First Escape',
      description: 'Complete your first Treasure Maze level',
      target: 1,
      progress: 0,
      unlocked: false,
      rewardCoins: 25,
    },
    {
      id: 'key_finder_10',
      title: 'Master Key Finder',
      description: 'Collect 10 Golden Keys inside mazes',
      target: 10,
      progress: 0,
      unlocked: false,
      rewardCoins: 50,
    },
    {
      id: 'chest_hunter_5',
      title: 'Treasure Chest Hunter',
      description: 'Unlock 5 hidden Treasure Chests',
      target: 5,
      progress: 0,
      unlocked: false,
      rewardCoins: 60,
    },
    {
      id: 'level_10_explorer',
      title: 'Ruins Explorer',
      description: 'Complete 10 Maze levels',
      target: 10,
      progress: 0,
      unlocked: false,
      rewardCoins: 100,
    },
    {
      id: 'high_score_2500',
      title: 'Golden Score Runner',
      description: 'Achieve a single-maze score of 2,500+',
      target: 2500,
      progress: 0,
      unlocked: false,
      rewardCoins: 120,
    },
    {
      id: 'three_star_master_5',
      title: '3-Star Tactician',
      description: 'Earn 3 stars on 5 different Maze levels',
      target: 5,
      progress: 0,
      unlocked: false,
      rewardCoins: 150,
    },
  ];
}

export function createDefaultTreasureMazeProfile(uid?: string | null): TreasureMazeProfileState {
  const today = getLocalDateKey();
  return {
    uid: uid || 'local',
    coins: 0,
    bestScore: 0,
    lastScore: 0,
    currentLevel: 0,
    activityXpEarned: 0,
    highestUnlockedLevel: 1,
    levelStars: {},
    levelBestScores: {},
    totalMazesCompleted: 0,
    totalKeysCollected: 0,
    totalChestsUnlocked: 0,
    totalGemsCollected: 0,
    dailyRewardClaimedDate: null,
    dailyChallengeCompletedDate: null,
    bonusAdsDateKey: today,
    bonusAdsWatchedToday: 0,
    achievements: getDefaultMazeAchievements(),
    settings: {
      soundEnabled: true,
      vibrationEnabled: true,
      reducedMotionOverride: null,
    },
    updatedAt: new Date().toISOString(),
  };
}

export function syncAchievementsFromProfile(profile: TreasureMazeProfileState): {
  achievements: MazeAchievementItem[];
  newlyUnlockedCoins: number;
  newlyUnlockedNames: string[];
} {
  const threeStarCount = Object.values(profile.levelStars).filter((s) => s >= 3).length;
  let newlyUnlockedCoins = 0;
  const newlyUnlockedNames: string[] = [];

  const next = profile.achievements.map((ach) => {
    let progress = ach.progress;
    if (ach.id === 'first_escape') progress = Math.min(ach.target, profile.totalMazesCompleted);
    else if (ach.id === 'key_finder_10') progress = Math.min(ach.target, profile.totalKeysCollected);
    else if (ach.id === 'chest_hunter_5') progress = Math.min(ach.target, profile.totalChestsUnlocked);
    else if (ach.id === 'level_10_explorer') progress = Math.min(ach.target, profile.totalMazesCompleted);
    else if (ach.id === 'high_score_2500') progress = Math.min(ach.target, profile.bestScore);
    else if (ach.id === 'three_star_master_5') progress = Math.min(ach.target, threeStarCount);

    const nowUnlocked = progress >= ach.target;
    if (nowUnlocked && !ach.unlocked) {
      newlyUnlockedCoins += ach.rewardCoins;
      newlyUnlockedNames.push(ach.title);
    }

    return {
      ...ach,
      progress,
      unlocked: ach.unlocked || nowUnlocked,
    };
  });

  return {
    achievements: next,
    newlyUnlockedCoins,
    newlyUnlockedNames,
  };
}

export function loadTreasureMazeProfile(uid?: string | null): TreasureMazeProfileState {
  const safeUid = uid || 'local';
  const today = getLocalDateKey();
  const fallback = createDefaultTreasureMazeProfile(safeUid);
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return fallback;

  try {
    const migrationKey = `${ZERO_BASELINE_MIGRATION_PREFIX}${safeUid}`;
    const alreadyMigrated = localStorage.getItem(migrationKey) === 'done';
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${safeUid}`);

    if (!alreadyMigrated) {
      let preservedSettings = fallback.settings;
      if (raw) {
        try {
          const parsedOld = JSON.parse(raw) as Partial<TreasureMazeProfileState>;
          if (parsedOld?.settings) {
            preservedSettings = {
              soundEnabled:
                typeof parsedOld.settings.soundEnabled === 'boolean' ? parsedOld.settings.soundEnabled : true,
              vibrationEnabled:
                typeof parsedOld.settings.vibrationEnabled === 'boolean' ? parsedOld.settings.vibrationEnabled : true,
              reducedMotionOverride:
                typeof parsedOld.settings.reducedMotionOverride === 'boolean'
                  ? parsedOld.settings.reducedMotionOverride
                  : null,
            };
          }
        } catch {}
      }
      const zeroed: TreasureMazeProfileState = {
        ...fallback,
        settings: preservedSettings,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(`${STORAGE_PREFIX}${safeUid}`, JSON.stringify(zeroed));
      localStorage.setItem(migrationKey, 'done');
      return zeroed;
    }

    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<TreasureMazeProfileState>;
    const defaults = getDefaultMazeAchievements();
    const savedMap = new Map((parsed.achievements || []).map((a) => [a.id, a]));
    const mergedAch = defaults.map((d) => {
      const saved = savedMap.get(d.id);
      return saved
        ? {
            ...d,
            progress: Math.max(0, Number(saved.progress) || 0),
            unlocked: Boolean(saved.unlocked),
          }
        : d;
    });

    const bonusSameDay = parsed.bonusAdsDateKey === today;
    return {
      uid: safeUid,
      coins: Math.max(0, Math.floor(Number(parsed.coins) || 0)),
      bestScore: Math.max(0, Math.floor(Number(parsed.bestScore) || 0)),
      lastScore: Math.max(0, Math.floor(Number(parsed.lastScore) || 0)),
      currentLevel: Math.max(0, Math.floor(Number(parsed.currentLevel) || 0)),
      activityXpEarned: Math.max(0, Math.floor(Number(parsed.activityXpEarned) || 0)),
      highestUnlockedLevel: Math.max(1, Math.floor(Number(parsed.highestUnlockedLevel) || 1)),
      levelStars: parsed.levelStars && typeof parsed.levelStars === 'object' ? parsed.levelStars : {},
      levelBestScores:
        parsed.levelBestScores && typeof parsed.levelBestScores === 'object' ? parsed.levelBestScores : {},
      totalMazesCompleted: Math.max(0, Math.floor(Number(parsed.totalMazesCompleted) || 0)),
      totalKeysCollected: Math.max(0, Math.floor(Number(parsed.totalKeysCollected) || 0)),
      totalChestsUnlocked: Math.max(0, Math.floor(Number(parsed.totalChestsUnlocked) || 0)),
      totalGemsCollected: Math.max(0, Math.floor(Number(parsed.totalGemsCollected) || 0)),
      dailyRewardClaimedDate:
        typeof parsed.dailyRewardClaimedDate === 'string' ? parsed.dailyRewardClaimedDate : null,
      dailyChallengeCompletedDate:
        typeof parsed.dailyChallengeCompletedDate === 'string' ? parsed.dailyChallengeCompletedDate : null,
      bonusAdsDateKey: today,
      bonusAdsWatchedToday: bonusSameDay
        ? Math.max(0, Math.floor(Number(parsed.bonusAdsWatchedToday) || 0))
        : 0,
      achievements: mergedAch,
      settings: {
        soundEnabled:
          typeof parsed.settings?.soundEnabled === 'boolean' ? parsed.settings.soundEnabled : true,
        vibrationEnabled:
          typeof parsed.settings?.vibrationEnabled === 'boolean'
            ? parsed.settings.vibrationEnabled
            : true,
        reducedMotionOverride:
          typeof parsed.settings?.reducedMotionOverride === 'boolean'
            ? parsed.settings.reducedMotionOverride
            : null,
      },
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return fallback;
  }
}

export function saveTreasureMazeProfile(
  uid: string | null | undefined,
  profile: TreasureMazeProfileState
): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    const safeUid = uid || profile.uid || 'local';
    localStorage.setItem(
      `${STORAGE_PREFIX}${safeUid}`,
      JSON.stringify({ ...profile, uid: safeUid, updatedAt: new Date().toISOString() })
    );
  } catch {}
}

export function buildMazeLeaderboard(
  profile: TreasureMazeProfileState,
  playerDisplayName?: string | null
): MazeLeaderboardEntry[] {
  const totalStars = Object.values(profile.levelStars).reduce((acc, s) => acc + Math.max(0, s), 0);
  const userEntry: MazeLeaderboardEntry = {
    playerName: (playerDisplayName || 'You').trim() || 'You',
    bestScore: profile.bestScore,
    mazesWon: profile.totalMazesCompleted,
    stars: totalStars,
    isCurrentUser: true,
  };

  const combined = [...COMMUNITY_LEADERBOARD_SEED, userEntry];
  combined.sort((a, b) => {
    if (b.bestScore !== a.bestScore) return b.bestScore - a.bestScore;
    return b.mazesWon - a.mazesWon;
  });
  return combined;
}

export function getTotalStarsEarned(profile: TreasureMazeProfileState): number {
  return Object.values(profile.levelStars).reduce((sum, s) => sum + Math.max(0, Number(s) || 0), 0);
}

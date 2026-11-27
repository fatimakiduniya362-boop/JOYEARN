/**
 * ============================================================================
 * MESSY ROOM: FIND & SORT — PERSISTENT PROGRESS, SHOP & ENGAGEMENT STORAGE
 * ============================================================================
 * Automatically persists player progression across all 205 levels, stars,
 * virtual game coins (non-withdrawable), power-up inventory, 7-day rewards,
 * daily puzzle, weekly challenges, achievement badges, unlockable themes,
 * discovered object collection, local leaderboard, and active pause snapshot.
 */

import { RoomEnvironmentId, TOTAL_LEVELS_COUNT } from './messyRoomData';
import { MessyRoomPlayState } from './messyRoomEngine';
import { getLocalDateKey } from './learningStreakService';

export type MessyPowerUpKey =
  | 'hint'
  | 'extraSlot'
  | 'shuffle'
  | 'undo'
  | 'removeOne'
  | 'freezeTimer';

export interface MessyRoomChallenge {
  id: string;
  title: string;
  target: number;
  progress: number;
  rewardCoins: number;
  claimed: boolean;
}

export interface MessyRoomAchievement {
  id: string;
  title: string;
  description: string;
  target: number;
  progress: number;
  unlocked: boolean;
  rewardCoins: number;
  claimed: boolean;
}

export interface MessyRoomLeaderboardEntry {
  playerName: string;
  score: number;
  stars: number;
  level: number;
  updatedAt: string;
}

export interface MessyRoomRewardLog {
  id: string;
  title: string;
  coins: number;
  createdAt: string;
}

export interface MessyRoomSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  vibrationEnabled: boolean;
  showHintsBanner: boolean;
}

export interface MessyRoomProfileState {
  highestUnlockedLevel: number;
  levelStars: Record<number, number>; // levelNumber -> 1..3 stars
  levelBestScores: Record<number, number>;
  coins: number;
  totalScore: number;
  winStreak: number;
  bestWinStreak: number;
  totalLevelsWon: number;
  totalObjectsSorted: number;
  powerUps: Record<MessyPowerUpKey, number>;
  unlockedThemes: RoomEnvironmentId[];
  selectedThemeOverride: RoomEnvironmentId | null;
  discoveredObjectKeys: string[];
  dailyLoginClaimedDate: string | null;
  dailyCalendarDay: number; // 1..7
  dailyPuzzleCompletedDate: string | null;
  weekKey: string;
  weeklyChallenges: MessyRoomChallenge[];
  achievements: MessyRoomAchievement[];
  leaderboard: MessyRoomLeaderboardEntry[];
  rewardHistory: MessyRoomRewardLog[];
  settings: MessyRoomSettings;
  savedRunSnapshot: MessyRoomPlayState | null;
  savedAt: string;
}

const PROFILE_STORAGE_PREFIX = 'joyearn_messy_room_profile_v1_';

export function getMessyWeekKey(): string {
  const d = new Date();
  const oneJan = new Date(d.getFullYear(), 0, 1);
  const week = Math.ceil((((d.getTime() - oneJan.getTime()) / 86400000) + oneJan.getDay() + 1) / 7);
  return `${d.getFullYear()}-W${String(week).padStart(2, '0')}`;
}

export function getDefaultWeeklyChallenges(): MessyRoomChallenge[] {
  return [
    { id: 'wk_sort_60', title: 'Sort 60 household objects this week', target: 60, progress: 0, rewardCoins: 80, claimed: false },
    { id: 'wk_levels_5', title: 'Complete 5 levels cleanly', target: 5, progress: 0, rewardCoins: 120, claimed: false },
    { id: 'wk_stars_12', title: 'Earn 12 total level stars', target: 12, progress: 0, rewardCoins: 150, claimed: false },
  ];
}

export function getDefaultAchievements(): MessyRoomAchievement[] {
  return [
    {
      id: 'first_clean',
      title: 'Tidy Starter',
      description: 'Complete your very first Messy Room level',
      target: 1,
      progress: 0,
      unlocked: false,
      rewardCoins: 40,
      claimed: false,
    },
    {
      id: 'streak_5',
      title: 'Hot Streak x5',
      description: 'Win 5 levels in a row without failing',
      target: 5,
      progress: 0,
      unlocked: false,
      rewardCoins: 100,
      claimed: false,
    },
    {
      id: 'collector_30',
      title: 'Keen Eye Collector',
      description: 'Discover 30 unique object types',
      target: 30,
      progress: 0,
      unlocked: false,
      rewardCoins: 120,
      claimed: false,
    },
    {
      id: 'master_25',
      title: 'Home Organizer',
      description: 'Complete 25 levels across rooms',
      target: 25,
      progress: 0,
      unlocked: false,
      rewardCoins: 200,
      claimed: false,
    },
    {
      id: 'century_100',
      title: 'Grand Declutterer',
      description: 'Unlock Level 100+',
      target: 100,
      progress: 1,
      unlocked: false,
      rewardCoins: 350,
      claimed: false,
    },
  ];
}

export function createFreshMessyRoomProfile(): MessyRoomProfileState {
  return {
    highestUnlockedLevel: 1,
    levelStars: {},
    levelBestScores: {},
    coins: 120,
    totalScore: 0,
    winStreak: 0,
    bestWinStreak: 0,
    totalLevelsWon: 0,
    totalObjectsSorted: 0,
    powerUps: {
      hint: 3,
      extraSlot: 2,
      shuffle: 2,
      undo: 3,
      removeOne: 2,
      freezeTimer: 2,
    },
    unlockedThemes: ['living_room', 'bedroom'],
    selectedThemeOverride: null,
    discoveredObjectKeys: [],
    dailyLoginClaimedDate: null,
    dailyCalendarDay: 0,
    dailyPuzzleCompletedDate: null,
    weekKey: getMessyWeekKey(),
    weeklyChallenges: getDefaultWeeklyChallenges(),
    achievements: getDefaultAchievements(),
    leaderboard: [],
    rewardHistory: [],
    settings: {
      soundEnabled: true,
      musicEnabled: false,
      vibrationEnabled: true,
      showHintsBanner: true,
    },
    savedRunSnapshot: null,
    savedAt: new Date().toISOString(),
  };
}

export function loadMessyRoomProfile(uid?: string): MessyRoomProfileState {
  const fresh = createFreshMessyRoomProfile();
  if (typeof window === 'undefined') return fresh;
  const key = `${PROFILE_STORAGE_PREFIX}${uid || 'local'}`;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fresh;
    const parsed = JSON.parse(raw) as Partial<MessyRoomProfileState>;
    const currentWeek = getMessyWeekKey();
    const sameWeek = parsed.weekKey === currentWeek;

    return {
      ...fresh,
      ...parsed,
      highestUnlockedLevel: Math.max(
        1,
        Math.min(TOTAL_LEVELS_COUNT, Number(parsed.highestUnlockedLevel) || 1)
      ),
      levelStars: parsed.levelStars || {},
      levelBestScores: parsed.levelBestScores || {},
      coins: typeof parsed.coins === 'number' && Number.isFinite(parsed.coins) ? Math.max(0, parsed.coins) : fresh.coins,
      powerUps: {
        ...fresh.powerUps,
        ...(parsed.powerUps || {}),
      },
      unlockedThemes: Array.isArray(parsed.unlockedThemes) && parsed.unlockedThemes.length > 0
        ? parsed.unlockedThemes
        : fresh.unlockedThemes,
      discoveredObjectKeys: Array.isArray(parsed.discoveredObjectKeys) ? parsed.discoveredObjectKeys : [],
      weekKey: currentWeek,
      weeklyChallenges:
        sameWeek && Array.isArray(parsed.weeklyChallenges) && parsed.weeklyChallenges.length > 0
          ? parsed.weeklyChallenges
          : getDefaultWeeklyChallenges(),
      achievements:
        Array.isArray(parsed.achievements) && parsed.achievements.length > 0
          ? parsed.achievements
          : getDefaultAchievements(),
      leaderboard: Array.isArray(parsed.leaderboard) ? parsed.leaderboard.slice(0, 20) : [],
      rewardHistory: Array.isArray(parsed.rewardHistory) ? parsed.rewardHistory.slice(0, 80) : [],
      settings: {
        ...fresh.settings,
        ...(parsed.settings || {}),
      },
      savedRunSnapshot: parsed.savedRunSnapshot || null,
      savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : new Date().toISOString(),
    };
  } catch {
    return fresh;
  }
}

export function saveMessyRoomProfile(uid: string | undefined, profile: MessyRoomProfileState): void {
  if (typeof window === 'undefined') return;
  const key = `${PROFILE_STORAGE_PREFIX}${uid || 'local'}`;
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        ...profile,
        savedAt: new Date().toISOString(),
      })
    );
  } catch {
    // Ignore storage quota issues safely
  }
}

export const SEVEN_DAY_CALENDAR_REWARDS = [
  { day: 1, label: '+50 Coins', coins: 50, bonusPowerUp: null as MessyPowerUpKey | null },
  { day: 2, label: '+75 Coins & Hint', coins: 75, bonusPowerUp: 'hint' as MessyPowerUpKey },
  { day: 3, label: '+100 Coins & Undo', coins: 100, bonusPowerUp: 'undo' as MessyPowerUpKey },
  { day: 4, label: '+120 Coins & Shuffle', coins: 120, bonusPowerUp: 'shuffle' as MessyPowerUpKey },
  { day: 5, label: '+150 Coins & Freeze', coins: 150, bonusPowerUp: 'freezeTimer' as MessyPowerUpKey },
  { day: 6, label: '+180 Coins & Slot', coins: 180, bonusPowerUp: 'extraSlot' as MessyPowerUpKey },
  { day: 7, label: 'Jackpot +300 Coins!', coins: 300, bonusPowerUp: 'removeOne' as MessyPowerUpKey },
];

export function canClaimDailyCalendarToday(profile: MessyRoomProfileState): boolean {
  return profile.dailyLoginClaimedDate !== getLocalDateKey();
}

export const POWERUP_SHOP_CATALOG: {
  key: MessyPowerUpKey;
  title: string;
  description: string;
  costCoins: number;
}[] = [
  {
    key: 'hint',
    title: 'Smart Hint',
    description: 'Highlights one matching hidden object in the room.',
    costCoins: 40,
  },
  {
    key: 'extraSlot',
    title: 'Extra Slot',
    description: 'Expands your collection bar from 7 to 8 slots.',
    costCoins: 75,
  },
  {
    key: 'shuffle',
    title: 'Room Shuffle',
    description: 'Rearranges uncollected items so buried clues appear.',
    costCoins: 45,
  },
  {
    key: 'undo',
    title: 'Undo Tap',
    description: 'Reverses your last object selection cleanly.',
    costCoins: 35,
  },
  {
    key: 'removeOne',
    title: 'Remove One',
    description: 'Removes an unwanted or wrong item from a slot.',
    costCoins: 55,
  },
  {
    key: 'freezeTimer',
    title: 'Freeze Timer',
    description: 'Pauses the level countdown for 15 seconds.',
    costCoins: 60,
  },
];

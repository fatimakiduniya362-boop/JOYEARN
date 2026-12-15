/**
 * ============================================================================
 * BLOCK BLAST PUZZLE — AUTO-SAVE & RECOVERY PERSISTENCE SERVICE
 * ============================================================================
 * Persists current board, tray, score, best score, level, rescue ad usage,
 * daily login rewards, achievements, daily challenges, weekly high scores,
 * reward history, and user settings cleanly to localStorage.
 */

import {
  BoardGrid,
  TrayBlock,
  BlockBlastAchievement,
  BlockBlastDailyChallenge,
  createEmptyBoard,
  generateBlockTray,
  getDefaultAchievements,
  getDefaultDailyChallenges,
} from './blockBlastEngine';
import { getLocalDateKey } from './learningStreakService';

export interface BlockBlastSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  vibrationEnabled: boolean;
  language: 'en' | 'ur';
}

export interface BlockBlastRewardHistoryItem {
  id: string;
  title: string;
  amount: number;
  kind: 'coins' | 'booster' | 'rescue';
  createdAt: string;
}

export interface BlockBlastWeeklyScore {
  weekKey: string;
  score: number;
  date: string;
  playerName: string;
}

export interface BlockBlastSavedState {
  board: BoardGrid;
  tray: (TrayBlock | null)[];
  score: number;
  bestScore: number;
  comboStreak: number;
  totalLinesCleared: number;
  rescueAdsUsedThisGame: number;
  refreshesRemaining: number;
  gamesPlayed: number;
  coins: number;
  boosters: number;
  dailyLoginClaimedDate: string | null;
  dailyLoginStreak: number;
  dailyChallengeDate: string;
  dailyChallenges: BlockBlastDailyChallenge[];
  achievements: BlockBlastAchievement[];
  rewardHistory: BlockBlastRewardHistoryItem[];
  weeklyScores: BlockBlastWeeklyScore[];
  settings: BlockBlastSettings;
  savedAt: string;
}

const STORAGE_KEY_PREFIX = 'joyearn_block_blast_state_v1_';
const BACKUP_KEY_PREFIX = 'joyearn_block_blast_backup_v1_';

export function getCurrentWeekKey(): string {
  const d = new Date();
  const oneJan = new Date(d.getFullYear(), 0, 1);
  const week = Math.ceil((((d.getTime() - oneJan.getTime()) / 86400000) + oneJan.getDay() + 1) / 7);
  return `${d.getFullYear()}-W${String(week).padStart(2, '0')}`;
}

export function createFreshBlockBlastState(): BlockBlastSavedState {
  const board = createEmptyBoard();
  return {
    board,
    tray: generateBlockTray(board, true),
    score: 0,
    bestScore: 0,
    comboStreak: 0,
    totalLinesCleared: 0,
    rescueAdsUsedThisGame: 0,
    refreshesRemaining: 3,
    gamesPlayed: 0,
    coins: 0,
    boosters: 0,
    dailyLoginClaimedDate: null,
    dailyLoginStreak: 0,
    dailyChallengeDate: getLocalDateKey(),
    dailyChallenges: getDefaultDailyChallenges(),
    achievements: getDefaultAchievements(),
    rewardHistory: [],
    weeklyScores: [],
    settings: {
      soundEnabled: true,
      musicEnabled: false,
      vibrationEnabled: true,
      language: 'en',
    },
    savedAt: new Date().toISOString(),
  };
}

export function loadBlockBlastState(uid?: string): BlockBlastSavedState {
  const key = `${STORAGE_KEY_PREFIX}${uid || 'local'}`;
  const fresh = createFreshBlockBlastState();
  if (typeof window === 'undefined') return fresh;

  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fresh;
    const parsed = JSON.parse(raw) as Partial<BlockBlastSavedState>;
    const today = getLocalDateKey();
    const sameChallengeDay = parsed.dailyChallengeDate === today;

    const board =
      Array.isArray(parsed.board) && parsed.board.length === 8
        ? parsed.board
        : fresh.board;

    const tray =
      Array.isArray(parsed.tray) && parsed.tray.length === 3
        ? parsed.tray
        : generateBlockTray(board, true);

    return {
      ...fresh,
      ...parsed,
      board,
      tray,
      score: typeof parsed.score === 'number' && Number.isFinite(parsed.score) ? Math.max(0, parsed.score) : 0,
      bestScore: typeof parsed.bestScore === 'number' && Number.isFinite(parsed.bestScore) ? Math.max(0, parsed.bestScore) : 0,
      comboStreak: typeof parsed.comboStreak === 'number' ? Math.max(0, parsed.comboStreak) : 0,
      totalLinesCleared: typeof parsed.totalLinesCleared === 'number' ? Math.max(0, parsed.totalLinesCleared) : 0,
      rescueAdsUsedThisGame: typeof parsed.rescueAdsUsedThisGame === 'number' ? Math.max(0, parsed.rescueAdsUsedThisGame) : 0,
      refreshesRemaining:
        typeof parsed.refreshesRemaining === 'number' && Number.isFinite(parsed.refreshesRemaining)
          ? Math.max(0, Math.min(5, parsed.refreshesRemaining))
          : 3,
      gamesPlayed: typeof parsed.gamesPlayed === 'number' ? Math.max(0, parsed.gamesPlayed) : 0,
      coins: typeof parsed.coins === 'number' ? Math.max(0, parsed.coins) : 0,
      boosters: typeof parsed.boosters === 'number' ? Math.max(0, parsed.boosters) : 0,
      dailyChallengeDate: today,
      dailyChallenges:
        sameChallengeDay && Array.isArray(parsed.dailyChallenges) && parsed.dailyChallenges.length > 0
          ? parsed.dailyChallenges
          : getDefaultDailyChallenges(),
      achievements:
        Array.isArray(parsed.achievements) && parsed.achievements.length > 0
          ? parsed.achievements
          : getDefaultAchievements(),
      rewardHistory: Array.isArray(parsed.rewardHistory) ? parsed.rewardHistory.slice(0, 100) : [],
      weeklyScores: Array.isArray(parsed.weeklyScores) ? parsed.weeklyScores.slice(0, 30) : [],
      settings: {
        ...fresh.settings,
        ...(parsed.settings || {}),
      },
      savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : new Date().toISOString(),
    };
  } catch {
    return fresh;
  }
}

export function saveBlockBlastState(uid: string | undefined, state: BlockBlastSavedState): void {
  if (typeof window === 'undefined') return;
  const key = `${STORAGE_KEY_PREFIX}${uid || 'local'}`;
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        ...state,
        savedAt: new Date().toISOString(),
      })
    );
  } catch {
    // Ignore storage quota issues safely
  }
}

/**
 * Creates a snapshot backup before displaying a rewarded ad so that if the ad fails
 * or is dismissed without earning a reward, the exact game state can be restored.
 */
export function savePreAdGameBackup(uid: string | undefined, state: BlockBlastSavedState): void {
  if (typeof window === 'undefined') return;
  const key = `${BACKUP_KEY_PREFIX}${uid || 'local'}`;
  try {
    localStorage.setItem(key, JSON.stringify({ ...state, savedAt: new Date().toISOString() }));
  } catch {}
}

export function restorePreAdGameBackup(uid: string | undefined): BlockBlastSavedState | null {
  if (typeof window === 'undefined') return null;
  const key = `${BACKUP_KEY_PREFIX}${uid || 'local'}`;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as BlockBlastSavedState;
  } catch {
    return null;
  }
}

export function clearBlockBlastProgress(uid: string | undefined): BlockBlastSavedState {
  const fresh = createFreshBlockBlastState();
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}${uid || 'local'}`);
      localStorage.removeItem(`${BACKUP_KEY_PREFIX}${uid || 'local'}`);
    } catch {}
  }
  return fresh;
}

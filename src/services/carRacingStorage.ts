/**
 * ============================================================================
 * JOYEARN CAR RACING — PER-USER LEVEL 0 PROGRESS STORAGE
 * ============================================================================
 * - Strict Level-0 baseline:
 *   currentLevel = 0, completedLevels = [], highestUnlockedLevel = 0.
 * - Next level unlocks ONLY after genuinely completing the current level.
 * - Isolated per user UID; never modifies wallet, JoyPoints, USD, or auth.
 */

import { doc, getDoc, setDoc } from 'firebase/firestore';
import {
  getFirestoreDB,
  isFirestoreServiceUnavailableBlocked,
  isServiceLevelFirestoreUnavailable,
  markFirestoreServiceUnavailable,
} from './firestoreService';

export const TOTAL_CAR_RACING_LEVELS = 10;

export interface CarRacingProgress {
  uid: string;
  currentLevel: number;
  highestUnlockedLevel: number;
  unlockedProgress: number;
  completedLevels: number[];
  levelBestTimesMs: Record<number, number>;
  levelBestPositions: Record<number, number>;
  levelStars: Record<number, number>;
  totalRacesCompleted: number;
  totalWins: number;
  soundEnabled: boolean;
  updatedAt: string;
}

const STORAGE_PREFIX = 'joyearn_car_racing_v1_';

export function createDefaultCarRacingProgress(uid?: string | null): CarRacingProgress {
  return {
    uid: uid || 'local',
    currentLevel: 0,
    highestUnlockedLevel: 0,
    unlockedProgress: 0,
    completedLevels: [],
    levelBestTimesMs: {},
    levelBestPositions: {},
    levelStars: {},
    totalRacesCompleted: 0,
    totalWins: 0,
    soundEnabled: true,
    updatedAt: new Date().toISOString(),
  };
}

function sanitizeLevelArray(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [];
  const valid = new Set<number>();
  for (const item of raw) {
    const n = Math.floor(Number(item));
    if (Number.isFinite(n) && n >= 0 && n < TOTAL_CAR_RACING_LEVELS) {
      valid.add(n);
    }
  }
  return Array.from(valid).sort((a, b) => a - b);
}

function sanitizeNumericRecord(raw: unknown): Record<number, number> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Record<number, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const lvl = Math.floor(Number(k));
    const val = Number(v);
    if (
      Number.isFinite(lvl) &&
      lvl >= 0 &&
      lvl < TOTAL_CAR_RACING_LEVELS &&
      Number.isFinite(val) &&
      val > 0
    ) {
      out[lvl] = val;
    }
  }
  return out;
}

function normalizeProgress(uid: string, raw?: Partial<CarRacingProgress> | null): CarRacingProgress {
  const base = createDefaultCarRacingProgress(uid);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;

  const completedLevels = sanitizeLevelArray(raw.completedLevels);
  const highestCompletedNext =
    completedLevels.length > 0
      ? Math.min(TOTAL_CAR_RACING_LEVELS - 1, Math.max(...completedLevels) + 1)
      : 0;
  const highestUnlockedLevel = Math.max(
    0,
    Math.min(
      TOTAL_CAR_RACING_LEVELS - 1,
      Math.max(highestCompletedNext, Math.floor(Number(raw.highestUnlockedLevel) || 0))
    )
  );
  // Ensure unlockedProgress never exceeds actual earned completions
  const verifiedUnlocked = Math.min(highestUnlockedLevel, highestCompletedNext);
  const rawCurrent = Math.floor(Number(raw.currentLevel) || 0);
  const currentLevel = Math.max(0, Math.min(verifiedUnlocked, rawCurrent));

  return {
    uid,
    currentLevel,
    highestUnlockedLevel: verifiedUnlocked,
    unlockedProgress: verifiedUnlocked,
    completedLevels,
    levelBestTimesMs: sanitizeNumericRecord(raw.levelBestTimesMs),
    levelBestPositions: sanitizeNumericRecord(raw.levelBestPositions),
    levelStars: sanitizeNumericRecord(raw.levelStars),
    totalRacesCompleted: Math.max(0, Math.floor(Number(raw.totalRacesCompleted) || 0)),
    totalWins: Math.max(0, Math.floor(Number(raw.totalWins) || 0)),
    soundEnabled: typeof raw.soundEnabled === 'boolean' ? raw.soundEnabled : true,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : base.updatedAt,
  };
}

export function loadCarRacingProgress(uid?: string | null): CarRacingProgress {
  const safeUid = uid || 'local';
  const fallback = createDefaultCarRacingProgress(safeUid);
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return fallback;

  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${safeUid}`);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<CarRacingProgress>;
    return normalizeProgress(safeUid, parsed);
  } catch {
    return fallback;
  }
}

export function saveCarRacingProgress(
  uid: string | null | undefined,
  progress: CarRacingProgress
): CarRacingProgress {
  const safeUid = uid || progress.uid || 'local';
  const normalized = normalizeProgress(safeUid, {
    ...progress,
    updatedAt: new Date().toISOString(),
  });

  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${safeUid}`, JSON.stringify(normalized));
    } catch {}
  }
  return normalized;
}

export async function persistCarRacingProgressToCloud(
  uid: string,
  progress: CarRacingProgress
): Promise<void> {
  if (!uid || uid === 'local' || uid === 'guest' || isFirestoreServiceUnavailableBlocked()) return;
  const db = getFirestoreDB();
  if (!db) return;

  try {
    const ref = doc(db, 'users', uid, 'game_task_progress', 'car_racing_v1');
    await setDoc(
      ref,
      {
        ...progress,
        uid,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (err) {
    if (isServiceLevelFirestoreUnavailable(err)) {
      markFirestoreServiceUnavailable(err, 'persistCarRacingProgressToCloud', {
        targetUid: uid,
        path: `users/${uid}/game_task_progress/car_racing_v1`,
      });
    }
    // Non-fatal when offline or Firestore unavailable
  }
}

export async function syncCarRacingProgressFromCloud(
  uid?: string | null
): Promise<CarRacingProgress> {
  const local = loadCarRacingProgress(uid);
  if (!uid || uid === 'local' || uid === 'guest' || isFirestoreServiceUnavailableBlocked()) return local;
  const db = getFirestoreDB();
  if (!db) return local;

  try {
    const ref = doc(db, 'users', uid, 'game_task_progress', 'car_racing_v1');
    const snap = await getDoc(ref);
    if (!snap.exists()) return local;

    const remote = normalizeProgress(uid, snap.data() as Partial<CarRacingProgress>);
    const mergedCompleted = Array.from(
      new Set([...local.completedLevels, ...remote.completedLevels])
    ).sort((a, b) => a - b);

    const bestTimes: Record<number, number> = { ...local.levelBestTimesMs };
    for (const [k, v] of Object.entries(remote.levelBestTimesMs)) {
      const lvl = Number(k);
      bestTimes[lvl] = bestTimes[lvl] ? Math.min(bestTimes[lvl], v) : v;
    }

    const bestPositions: Record<number, number> = { ...local.levelBestPositions };
    for (const [k, v] of Object.entries(remote.levelBestPositions)) {
      const lvl = Number(k);
      bestPositions[lvl] = bestPositions[lvl] ? Math.min(bestPositions[lvl], v) : v;
    }

    const levelStars: Record<number, number> = { ...local.levelStars };
    for (const [k, v] of Object.entries(remote.levelStars)) {
      const lvl = Number(k);
      levelStars[lvl] = Math.max(levelStars[lvl] || 0, v);
    }

    const merged = saveCarRacingProgress(uid, {
      uid,
      currentLevel: Math.max(local.currentLevel, remote.currentLevel),
      highestUnlockedLevel: Math.max(local.highestUnlockedLevel, remote.highestUnlockedLevel),
      unlockedProgress: Math.max(local.unlockedProgress, remote.unlockedProgress),
      completedLevels: mergedCompleted,
      levelBestTimesMs: bestTimes,
      levelBestPositions: bestPositions,
      levelStars,
      totalRacesCompleted: Math.max(local.totalRacesCompleted, remote.totalRacesCompleted),
      totalWins: Math.max(local.totalWins, remote.totalWins),
      soundEnabled: local.soundEnabled,
      updatedAt: new Date().toISOString(),
    });
    return merged;
  } catch {
    return local;
  }
}

export function calculateRacingStars(position: number, maxQualifyingPosition: number): number {
  if (position > maxQualifyingPosition) return 0;
  if (position === 1) return 3;
  if (position === 2) return 2;
  return 1;
}

export function recordCarRacingFinish(
  uid: string | null | undefined,
  params: {
    level: number;
    position: number;
    maxQualifyingPosition: number;
    timeMs: number;
  }
): {
  progress: CarRacingProgress;
  passed: boolean;
  unlockedNextLevel: number | null;
  stars: number;
} {
  const safeUid = uid || 'local';
  const prev = loadCarRacingProgress(safeUid);
  const { level, position, maxQualifyingPosition, timeMs } = params;
  const passed = position >= 1 && position <= maxQualifyingPosition;
  const stars = calculateRacingStars(position, maxQualifyingPosition);

  const completedSet = new Set(prev.completedLevels);
  let unlockedNextLevel: number | null = null;
  let nextHighest = prev.highestUnlockedLevel;

  if (passed) {
    completedSet.add(level);
    if (level + 1 < TOTAL_CAR_RACING_LEVELS && level + 1 > prev.highestUnlockedLevel) {
      nextHighest = level + 1;
      unlockedNextLevel = level + 1;
    } else if (level + 1 > nextHighest && level + 1 < TOTAL_CAR_RACING_LEVELS) {
      nextHighest = level + 1;
    }
  }

  const nextBestTimes = { ...prev.levelBestTimesMs };
  if (passed && timeMs > 0) {
    nextBestTimes[level] = nextBestTimes[level] ? Math.min(nextBestTimes[level], timeMs) : timeMs;
  }

  const nextBestPos = { ...prev.levelBestPositions };
  if (position >= 1 && position <= 6) {
    nextBestPos[level] = nextBestPos[level] ? Math.min(nextBestPos[level], position) : position;
  }

  const nextStars = { ...prev.levelStars };
  if (stars > 0) {
    nextStars[level] = Math.max(nextStars[level] || 0, stars);
  }

  const saved = saveCarRacingProgress(safeUid, {
    ...prev,
    currentLevel: unlockedNextLevel !== null ? unlockedNextLevel : level,
    highestUnlockedLevel: nextHighest,
    unlockedProgress: nextHighest,
    completedLevels: Array.from(completedSet).sort((a, b) => a - b),
    levelBestTimesMs: nextBestTimes,
    levelBestPositions: nextBestPos,
    levelStars: nextStars,
    totalRacesCompleted: prev.totalRacesCompleted + 1,
    totalWins: prev.totalWins + (position === 1 ? 1 : 0),
    updatedAt: new Date().toISOString(),
  });

  if (safeUid && safeUid !== 'local' && safeUid !== 'guest') {
    void persistCarRacingProgressToCloud(safeUid, saved);
  }

  return {
    progress: saved,
    passed,
    unlockedNextLevel,
    stars,
  };
}

export type CandyRushPhase = 'ready' | 'playing' | 'paused' | 'victory';

export type GateKind = 'blue_1' | 'green_10' | 'gold_50';

export interface GateSpec {
  id: string;
  kind: GateKind;
  value: number;
  side: 'left' | 'right';
  x: number;
  z: number; // negative Z forward along track
  width: number;
  triggered: boolean;
}

export interface BallSpec {
  index: number;
  x: number;
  y: number;
  z: number;
  radius: number;
  collected: boolean;
  collectAnim: number; // 0 = intact, 0..1 = flying into player
  originX: number;
  originZ: number;
}

export interface FloatingIslandSpec {
  x: number;
  y: number;
  z: number;
  scale: number;
  hasTree: boolean;
  bobPhase: number;
}

export interface CandyLevelData {
  level: number;
  trackLength: number;
  trackWidth: number;
  runSpeed: number;
  gates: GateSpec[];
  balls: BallSpec[];
  islands: FloatingIslandSpec[];
  chestBonusCoins: number;
  chestDiamonds: number;
}

export interface CandyRushHudSnapshot {
  phase: CandyRushPhase;
  level: number;
  coins: number;
  totalCoins: number;
  diamonds: number;
  ballsCollected: number;
  gatesPassed: number;
  progress: number; // 0..1
  soundEnabled: boolean;
  levelBonusCoins: number;
  levelDiamondsEarned: number;
  hasMoved: boolean;
}

export interface CandyRushSaveData {
  level: number;
  totalCoins: number;
  totalDiamonds: number;
  bestRunCoins: number;
  soundEnabled: boolean;
}

const STORAGE_KEY = 'joyearn_candy_ball_rush_save_v1';

export const DEFAULT_CANDY_SAVE: CandyRushSaveData = {
  level: 1,
  totalCoins: 1240,
  totalDiamonds: 0,
  bestRunCoins: 0,
  soundEnabled: true,
};

export function loadCandyRushSave(userUid?: string | null): CandyRushSaveData {
  try {
    const key = userUid ? `${STORAGE_KEY}_${userUid}` : STORAGE_KEY;
    const raw = localStorage.getItem(key);
    if (!raw) return { ...DEFAULT_CANDY_SAVE };
    const parsed = JSON.parse(raw) as Partial<CandyRushSaveData>;
    return {
      level: typeof parsed.level === 'number' && parsed.level >= 1 ? Math.floor(parsed.level) : 1,
      totalCoins:
        typeof parsed.totalCoins === 'number' && Number.isFinite(parsed.totalCoins) && parsed.totalCoins >= 0
          ? Math.floor(parsed.totalCoins)
          : DEFAULT_CANDY_SAVE.totalCoins,
      totalDiamonds:
        typeof parsed.totalDiamonds === 'number' && Number.isFinite(parsed.totalDiamonds) && parsed.totalDiamonds >= 0
          ? Math.floor(parsed.totalDiamonds)
          : 0,
      bestRunCoins:
        typeof parsed.bestRunCoins === 'number' && Number.isFinite(parsed.bestRunCoins) && parsed.bestRunCoins >= 0
          ? Math.floor(parsed.bestRunCoins)
          : 0,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    };
  } catch {
    return { ...DEFAULT_CANDY_SAVE };
  }
}

export function saveCandyRushSave(data: CandyRushSaveData, userUid?: string | null): void {
  try {
    const key = userUid ? `${STORAGE_KEY}_${userUid}` : STORAGE_KEY;
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors in restricted WebViews
  }
}

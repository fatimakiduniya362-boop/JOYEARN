/**
 * ============================================================================
 * CANNON BLAST 3D — PERSISTENT STORAGE & STORE PROGRESSION
 * ============================================================================
 */

import { TOTAL_CANNON_LEVELS } from './cannonLevels';

export type CannonSkinId = 'royal_gold' | 'cyber_cyan' | 'crimson_fury';

export interface CannonStoreUpgrades {
  powerTier: number; // 0..3 -> +15% cannonball mass/impact per tier
  extraBallsTier: number; // 0..3 -> +2 starting balls per tier
  unlockedSkins: CannonSkinId[];
  selectedSkin: CannonSkinId;
}

export interface CannonSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  vibrationEnabled: boolean;
}

export interface CannonSaveData {
  highestUnlockedLevel: number;
  currentPlayLevel: number;
  coins: number;
  totalScore: number;
  levelStars: Record<number, number>;
  upgrades: CannonStoreUpgrades;
  settings: CannonSettings;
  savedAt: string;
}

const CANNON_STORAGE_PREFIX = 'joyearn_cannon_blast_v1_';

export function createFreshCannonSave(): CannonSaveData {
  return {
    highestUnlockedLevel: 1,
    currentPlayLevel: 1,
    coins: 50,
    totalScore: 0,
    levelStars: {},
    upgrades: {
      powerTier: 0,
      extraBallsTier: 0,
      unlockedSkins: ['royal_gold'],
      selectedSkin: 'royal_gold',
    },
    settings: {
      soundEnabled: true,
      musicEnabled: false,
      vibrationEnabled: true,
    },
    savedAt: new Date().toISOString(),
  };
}

export function loadCannonSave(uid?: string): CannonSaveData {
  const fresh = createFreshCannonSave();
  if (typeof window === 'undefined') return fresh;
  const key = `${CANNON_STORAGE_PREFIX}${uid || 'local'}`;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fresh;
    const parsed = JSON.parse(raw) as Partial<CannonSaveData>;
    return {
      ...fresh,
      ...parsed,
      highestUnlockedLevel: Math.max(
        1,
        Math.min(TOTAL_CANNON_LEVELS, Number(parsed.highestUnlockedLevel) || 1)
      ),
      currentPlayLevel: Math.max(
        1,
        Math.min(TOTAL_CANNON_LEVELS, Number(parsed.currentPlayLevel) || 1)
      ),
      coins: typeof parsed.coins === 'number' && Number.isFinite(parsed.coins) ? Math.max(0, parsed.coins) : fresh.coins,
      totalScore: typeof parsed.totalScore === 'number' && Number.isFinite(parsed.totalScore) ? Math.max(0, parsed.totalScore) : 0,
      levelStars: parsed.levelStars || {},
      upgrades: {
        ...fresh.upgrades,
        ...(parsed.upgrades || {}),
        unlockedSkins:
          Array.isArray(parsed.upgrades?.unlockedSkins) && parsed.upgrades.unlockedSkins.length > 0
            ? parsed.upgrades.unlockedSkins
            : fresh.upgrades.unlockedSkins,
      },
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

export function saveCannonData(uid: string | undefined, data: CannonSaveData): void {
  if (typeof window === 'undefined') return;
  const key = `${CANNON_STORAGE_PREFIX}${uid || 'local'}`;
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        ...data,
        savedAt: new Date().toISOString(),
      })
    );
  } catch {
    // Safe storage fallback
  }
}

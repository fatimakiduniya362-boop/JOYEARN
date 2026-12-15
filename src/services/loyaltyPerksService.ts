/**
 * Non-Cash JoyPoints Loyalty Perks Store
 * Purely digital, non-transferable, non-cash in-app perks (zero monetary / USD cash equivalent).
 */

export interface LoyaltyPerkItem {
  id: string;
  title: string;
  description: string;
  category: 'theme' | 'badge' | 'frame' | 'study';
  costJoyPoints: number;
  badgeText: string;
}

export const LOYALTY_PERKS_CATALOG: LoyaltyPerkItem[] = [
  {
    id: 'perk_badge_scholar',
    title: 'Golden Scholar Profile Badge',
    description: 'Displays a non-cash Scholar Star badge beside your creator profile name.',
    category: 'badge',
    costJoyPoints: 250,
    badgeText: 'Scholar Badge',
  },
  {
    id: 'perk_frame_aurora',
    title: 'Aurora Creator Avatar Frame',
    description: 'Adds a glowing pink & violet border around your profile avatar in JoyEarn.',
    category: 'frame',
    costJoyPoints: 500,
    badgeText: 'Avatar Frame',
  },
  {
    id: 'perk_theme_sunrise',
    title: 'Sunrise Studio Card Theme',
    description: 'Unlocks a custom warm coral card accent inside your personal profile & study dashboard.',
    category: 'theme',
    costJoyPoints: 800,
    badgeText: 'UI Theme',
  },
  {
    id: 'perk_study_pack',
    title: 'Focus Study Milestone Pack',
    description: 'Unlocks bonus study flashcard checklists & distraction-free timer chimes (no cash value).',
    category: 'study',
    costJoyPoints: 1200,
    badgeText: 'Study Pack',
  },
];

const PERKS_STORAGE_PREFIX = 'joyearn_redeemed_perks_v1_';

export function getRedeemedPerkIds(uid?: string): string[] {
  try {
    const key = `${PERKS_STORAGE_PREFIX}${uid || 'guest'}`;
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveRedeemedPerkId(perkId: string, uid?: string): string[] {
  const existing = getRedeemedPerkIds(uid);
  if (existing.includes(perkId)) return existing;
  const next = [...existing, perkId];
  try {
    const key = `${PERKS_STORAGE_PREFIX}${uid || 'guest'}`;
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    // Ignore storage limits
  }
  return next;
}

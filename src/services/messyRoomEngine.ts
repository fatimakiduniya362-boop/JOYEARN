/**
 * ============================================================================
 * MESSY ROOM: FIND & SORT — GAMEPLAY & SLOT ENGINE
 * ============================================================================
 * Pure, testable state engine handling:
 * - Level scene generation with unique object IDs, layered positions, occlusion,
 *   mystery boxes, and bonus collectibles
 * - 7-slot (expandable to 8-slot) collection bar management
 * - Exact matching, duplicate-collection prevention, category completion stars,
 *   combo streaks, mistake & slot-full handling
 * - 6 working power-ups: Hint, Extra Slot, Shuffle, Undo, Remove One, Freeze Timer
 */

import {
  ALL_CATEGORY_IDS,
  MessyLevelConfig,
  ObjectCategoryId,
  ObjectSpec,
  RoomOccluderProp,
  createSeededRng,
  getLevelConfig,
  getObjectsByCategory,
  getRoomOccluders,
} from './messyRoomData';

export const DEFAULT_MAX_SLOTS = 7;
export const EXPANDED_MAX_SLOTS = 8;

export interface RoomObjectInstance {
  objectId: string;
  spec: ObjectSpec;
  categoryId: ObjectCategoryId;
  xPct: number; // 8..92 inside room canvas
  yPct: number; // 24..91 inside room canvas (keeps upper wall decorative area clean)
  rotationDeg: number;
  scale: number;
  zIndex: number;
  collected: boolean;
  occludedById: string | null;
  revealed: boolean;
  specialKind: 'normal' | 'bonus_coins' | 'mystery_box';
}

export interface CategoryProgress {
  categoryId: ObjectCategoryId;
  targetCount: number;
  collectedCount: number;
  completed: boolean;
  starsEarned: number;
}

export interface CollectionSlotItem {
  slotIndex: number;
  objectId: string;
  spec: ObjectSpec;
  categoryId: ObjectCategoryId;
  isMatch: boolean;
}

export interface UndoHistoryEntry {
  objectId: string;
  wasMatch: boolean;
  categoryId: ObjectCategoryId;
  previousCategoryCompleted: boolean;
  previousSlots: CollectionSlotItem[];
  previousCombo: number;
  previousScore: number;
}

export interface MessyRoomPlayState {
  levelConfig: MessyLevelConfig;
  objects: RoomObjectInstance[];
  occluders: RoomOccluderProp[];
  peekedOccluderIds: string[];
  categories: CategoryProgress[];
  slots: CollectionSlotItem[];
  maxSlots: number;
  collectedObjectIds: string[];
  score: number;
  comboStreak: number;
  maxComboReached: number;
  mistakesCount: number;
  secondsRemaining: number | null;
  freezeSecondsRemaining: number;
  highlightedObjectId: string | null;
  undoStack: UndoHistoryEntry[];
  status: 'playing' | 'won' | 'lost_slots_full' | 'lost_time_up';
  mysteryBonusTriggered: string | null;
  bonusCoinsFoundInLevel: number;
}

export interface TapObjectOutcome {
  accepted: boolean;
  reason: 'matched' | 'category_completed' | 'level_won' | 'wrong_item_slotted' | 'bonus_collected' | 'mystery_opened' | 'duplicate_ignored' | 'slots_full' | 'not_playing';
  nextState: MessyRoomPlayState;
  completedCategoryId?: ObjectCategoryId;
  pointsGained: number;
  coinsGained: number;
  rewardText?: string;
}

export function initializeLevelPlayState(levelNumber: number): MessyRoomPlayState {
  const levelConfig = getLevelConfig(levelNumber);
  const rng = createSeededRng(levelConfig.seed);
  const occluders = getRoomOccluders(levelConfig.environment.id);

  const requiredCategoryIds = new Set(levelConfig.categoryTargets.map((c) => c.categoryId));
  const distractorCategoryPool = ALL_CATEGORY_IDS.filter((c) => !requiredCategoryIds.has(c));

  const spawnSpecs: { spec: ObjectSpec; isTarget: boolean; specialKind: 'normal' | 'bonus_coins' | 'mystery_box' }[] = [];

  // 1. Add all required target objects
  for (const target of levelConfig.categoryTargets) {
    const specs = getObjectsByCategory(target.categoryId);
    for (let i = 0; i < target.count; i++) {
      const spec = specs[(Math.floor(rng() * specs.length) + i) % specs.length];
      spawnSpecs.push({ spec, isTarget: true, specialKind: 'normal' });
    }
  }

  // 2. Add distractor items from other categories (and similar-looking items for higher tiers)
  for (let i = 0; i < levelConfig.distractorCount; i++) {
    const cat = distractorCategoryPool[(i + Math.floor(rng() * distractorCategoryPool.length)) % distractorCategoryPool.length];
    const specs = getObjectsByCategory(cat);
    const spec = specs[Math.floor(rng() * specs.length)];
    spawnSpecs.push({ spec, isTarget: false, specialKind: 'normal' });
  }

  // Shuffle spawn order deterministically
  for (let i = spawnSpecs.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [spawnSpecs[i], spawnSpecs[j]] = [spawnSpecs[j], spawnSpecs[i]];
  }

  // Grid-jittered placement inside room floor/sofa/table zones to ensure tap targets stay spread nicely
  const cols = 6;
  const rows = Math.max(4, Math.ceil(spawnSpecs.length / cols));
  const objects: RoomObjectInstance[] = [];

  // Reserve indices for occluded target items (never more than occluders available * 2)
  let occludedBudget = Math.floor(spawnSpecs.length * levelConfig.occludedRatio);

  spawnSpecs.forEach((entry, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols) % rows;

    let xPct = 10 + (col + 0.5) * (80 / cols) + (rng() - 0.5) * 9;
    let yPct = 28 + (row + 0.5) * (62 / rows) + (rng() - 0.5) * 8;
    let occludedById: string | null = null;

    if (occludedBudget > 0 && occluders.length > 0 && idx % 4 === 1) {
      const occ = occluders[occludedBudget % occluders.length];
      xPct = occ.xPct + (rng() - 0.5) * (occ.widthPct * 0.45);
      yPct = occ.yPct + (rng() - 0.5) * (occ.heightPct * 0.4);
      occludedById = occ.id;
      occludedBudget--;
    }

    xPct = Math.max(8, Math.min(92, Number(xPct.toFixed(1))));
    yPct = Math.max(25, Math.min(91, Number(yPct.toFixed(1))));

    objects.push({
      objectId: `lv${levelConfig.levelNumber}_obj_${idx}_${entry.spec.key}`,
      spec: entry.spec,
      categoryId: entry.spec.categoryId,
      xPct,
      yPct,
      rotationDeg: Math.round((rng() - 0.5) * 34),
      scale: Number((0.92 + rng() * 0.18).toFixed(2)),
      zIndex: occludedById ? 6 : 12 + (idx % 8),
      collected: false,
      occludedById,
      revealed: occludedById === null,
      specialKind: 'normal',
    });
  });

  // Add optional Bonus Coin collectible or Mystery Box
  if (levelConfig.hasBonusCoinItem) {
    objects.push({
      objectId: `lv${levelConfig.levelNumber}_bonus_coin`,
      spec: {
        key: 'trophy_cup',
        categoryId: 'decor_collectibles',
        name: 'Lucky Coin Charm',
        primaryColor: '#FACC15',
        secondaryColor: '#CA8A04',
        accentColor: '#FEF9C3',
        width: 40,
        height: 40,
      },
      categoryId: 'decor_collectibles',
      xPct: Number((16 + rng() * 68).toFixed(1)),
      yPct: Number((34 + rng() * 50).toFixed(1)),
      rotationDeg: 0,
      scale: 1,
      zIndex: 25,
      collected: false,
      occludedById: null,
      revealed: true,
      specialKind: 'bonus_coins',
    });
  }

  if (levelConfig.hasMysteryBox) {
    objects.push({
      objectId: `lv${levelConfig.levelNumber}_mystery_box`,
      spec: {
        key: 'snow_globe',
        categoryId: 'decor_collectibles',
        name: 'Mystery Gift Box',
        primaryColor: '#A855F7',
        secondaryColor: '#FACC15',
        accentColor: '#FFFFFF',
        width: 42,
        height: 42,
      },
      categoryId: 'decor_collectibles',
      xPct: Number((18 + rng() * 64).toFixed(1)),
      yPct: Number((36 + rng() * 48).toFixed(1)),
      rotationDeg: -6,
      scale: 1,
      zIndex: 26,
      collected: false,
      occludedById: null,
      revealed: true,
      specialKind: 'mystery_box',
    });
  }

  return {
    levelConfig,
    objects,
    occluders,
    peekedOccluderIds: [],
    categories: levelConfig.categoryTargets.map((ct) => ({
      categoryId: ct.categoryId,
      targetCount: ct.count,
      collectedCount: 0,
      completed: false,
      starsEarned: 0,
    })),
    slots: [],
    maxSlots: DEFAULT_MAX_SLOTS,
    collectedObjectIds: [],
    score: 0,
    comboStreak: 0,
    maxComboReached: 0,
    mistakesCount: 0,
    secondsRemaining: levelConfig.timeLimitSeconds,
    freezeSecondsRemaining: 0,
    highlightedObjectId: null,
    undoStack: [],
    status: 'playing',
    mysteryBonusTriggered: null,
    bonusCoinsFoundInLevel: 0,
  };
}

export function peekOccluderInRoom(state: MessyRoomPlayState, occluderId: string): MessyRoomPlayState {
  const alreadyPeeked = state.peekedOccluderIds.includes(occluderId);
  const nextPeeked = alreadyPeeked
    ? state.peekedOccluderIds
    : [...state.peekedOccluderIds, occluderId];

  return {
    ...state,
    peekedOccluderIds: nextPeeked,
    objects: state.objects.map((o) =>
      o.occludedById === occluderId ? { ...o, revealed: true, zIndex: Math.max(o.zIndex, 22) } : o
    ),
  };
}

export function tapRoomObject(state: MessyRoomPlayState, objectId: string): TapObjectOutcome {
  if (state.status !== 'playing') {
    return { accepted: false, reason: 'not_playing', nextState: state, pointsGained: 0, coinsGained: 0 };
  }

  if (state.collectedObjectIds.includes(objectId)) {
    return { accepted: false, reason: 'duplicate_ignored', nextState: state, pointsGained: 0, coinsGained: 0 };
  }

  const targetObj = state.objects.find((o) => o.objectId === objectId);
  if (!targetObj || targetObj.collected) {
    return { accepted: false, reason: 'duplicate_ignored', nextState: state, pointsGained: 0, coinsGained: 0 };
  }

  // Handle special bonus coin charm (no slot needed!)
  if (targetObj.specialKind === 'bonus_coins') {
    const nextState: MessyRoomPlayState = {
      ...state,
      objects: state.objects.map((o) => (o.objectId === objectId ? { ...o, collected: true } : o)),
      collectedObjectIds: [...state.collectedObjectIds, objectId],
      score: state.score + 75,
      bonusCoinsFoundInLevel: state.bonusCoinsFoundInLevel + 15,
    };
    return {
      accepted: true,
      reason: 'bonus_collected',
      nextState,
      pointsGained: 75,
      coinsGained: 15,
      rewardText: '+15 Bonus Coins!',
    };
  }

  // Handle Mystery Gift Box (adds +20 Coins + +10s timer boost!)
  if (targetObj.specialKind === 'mystery_box') {
    const addedTime = state.secondsRemaining !== null ? state.secondsRemaining + 10 : null;
    const nextState: MessyRoomPlayState = {
      ...state,
      objects: state.objects.map((o) => (o.objectId === objectId ? { ...o, collected: true } : o)),
      collectedObjectIds: [...state.collectedObjectIds, objectId],
      secondsRemaining: addedTime,
      score: state.score + 100,
      bonusCoinsFoundInLevel: state.bonusCoinsFoundInLevel + 20,
      mysteryBonusTriggered: 'Mystery Box: +20 Coins & +10s!',
    };
    return {
      accepted: true,
      reason: 'mystery_opened',
      nextState,
      pointsGained: 100,
      coinsGained: 20,
      rewardText: 'Mystery Box: +20 Coins & +10s!',
    };
  }

  // Reject if all collection slots are already occupied
  if (state.slots.length >= state.maxSlots) {
    return {
      accepted: false,
      reason: 'slots_full',
      nextState: { ...state, status: 'lost_slots_full' },
      pointsGained: 0,
      coinsGained: 0,
    };
  }

  const matchingCategory = state.categories.find(
    (c) => c.categoryId === targetObj.categoryId && !c.completed
  );
  const isMatch = Boolean(matchingCategory);

  const undoSnapshot: UndoHistoryEntry = {
    objectId,
    wasMatch: isMatch,
    categoryId: targetObj.categoryId,
    previousCategoryCompleted: false,
    previousSlots: state.slots.map((s) => ({ ...s })),
    previousCombo: state.comboStreak,
    previousScore: state.score,
  };

  const nextObjects = state.objects.map((o) =>
    o.objectId === objectId ? { ...o, collected: true } : o
  );
  const nextCollectedIds = [...state.collectedObjectIds, objectId];

  // Wrong / distractor object goes into an active slot (takes up space!)
  if (!isMatch) {
    const nextSlots: CollectionSlotItem[] = [
      ...state.slots,
      {
        slotIndex: state.slots.length,
        objectId,
        spec: targetObj.spec,
        categoryId: targetObj.categoryId,
        isMatch: false,
      },
    ];
    const slotsNowFull = nextSlots.length >= state.maxSlots;
    const nextState: MessyRoomPlayState = {
      ...state,
      objects: nextObjects,
      collectedObjectIds: nextCollectedIds,
      slots: nextSlots,
      comboStreak: 0,
      mistakesCount: state.mistakesCount + 1,
      highlightedObjectId: state.highlightedObjectId === objectId ? null : state.highlightedObjectId,
      undoStack: [...state.undoStack, undoSnapshot],
      status: slotsNowFull ? 'lost_slots_full' : 'playing',
    };
    return {
      accepted: false,
      reason: slotsNowFull ? 'slots_full' : 'wrong_item_slotted',
      nextState,
      pointsGained: 0,
      coinsGained: 0,
    };
  }

  // Valid matching object!
  const nextCombo = state.comboStreak + 1;
  const maxComboReached = Math.max(state.maxComboReached, nextCombo);
  const pointsGained = 50 + (nextCombo > 1 ? (nextCombo - 1) * 15 : 0);

  let categoryJustCompleted: ObjectCategoryId | undefined;
  const nextCategories = state.categories.map((cat) => {
    if (cat.categoryId !== targetObj.categoryId) return cat;
    const nextCount = Math.min(cat.targetCount, cat.collectedCount + 1);
    const completed = nextCount >= cat.targetCount;
    if (completed && !cat.completed) {
      categoryJustCompleted = cat.categoryId;
    }
    return {
      ...cat,
      collectedCount: nextCount,
      completed,
      starsEarned: completed ? 3 : 0,
    };
  });

  // Add item into tray slot; if category just completed, clear all matched slots of that category cleanly!
  let nextSlots: CollectionSlotItem[] = [
    ...state.slots,
    {
      slotIndex: state.slots.length,
      objectId,
      spec: targetObj.spec,
      categoryId: targetObj.categoryId,
      isMatch: true,
    },
  ];

  if (categoryJustCompleted) {
    nextSlots = nextSlots
      .filter((s) => !(s.isMatch && s.categoryId === categoryJustCompleted))
      .map((s, i) => ({ ...s, slotIndex: i }));
  }

  const allCompleted = nextCategories.every((c) => c.completed);
  const slotsBlocked = !allCompleted && nextSlots.length >= state.maxSlots;

  const nextState: MessyRoomPlayState = {
    ...state,
    objects: nextObjects,
    collectedObjectIds: nextCollectedIds,
    categories: nextCategories,
    slots: nextSlots,
    score: state.score + pointsGained + (categoryJustCompleted ? 120 : 0),
    comboStreak: nextCombo,
    maxComboReached,
    highlightedObjectId: state.highlightedObjectId === objectId ? null : state.highlightedObjectId,
    undoStack: [...state.undoStack, undoSnapshot],
    status: allCompleted ? 'won' : slotsBlocked ? 'lost_slots_full' : 'playing',
  };

  return {
    accepted: true,
    reason: allCompleted
      ? 'level_won'
      : categoryJustCompleted
      ? 'category_completed'
      : 'matched',
    nextState,
    completedCategoryId: categoryJustCompleted,
    pointsGained: pointsGained + (categoryJustCompleted ? 120 : 0),
    coinsGained: 0,
  };
}

/**
 * Power-Up 1: HINT — Highlights one uncollected needed object and reveals its occluder if hidden.
 */
export function applyHintPowerUp(state: MessyRoomPlayState): { applied: boolean; nextState: MessyRoomPlayState } {
  if (state.status !== 'playing') return { applied: false, nextState: state };
  const neededCats = new Set(state.categories.filter((c) => !c.completed).map((c) => c.categoryId));
  const candidate = state.objects.find((o) => !o.collected && o.specialKind === 'normal' && neededCats.has(o.categoryId));
  if (!candidate) return { applied: false, nextState: state };

  let nextPeeked = state.peekedOccluderIds;
  let nextObjects = state.objects;
  if (candidate.occludedById && !nextPeeked.includes(candidate.occludedById)) {
    nextPeeked = [...nextPeeked, candidate.occludedById];
    nextObjects = nextObjects.map((o) =>
      o.occludedById === candidate.occludedById ? { ...o, revealed: true, zIndex: 25 } : o
    );
  }

  return {
    applied: true,
    nextState: {
      ...state,
      objects: nextObjects,
      peekedOccluderIds: nextPeeked,
      highlightedObjectId: candidate.objectId,
    },
  };
}

/**
 * Power-Up 2: EXTRA SLOT — Expands slots from 7 to 8 and rescues a full-slot game-over if active.
 */
export function applyExtraSlotPowerUp(state: MessyRoomPlayState): { applied: boolean; nextState: MessyRoomPlayState } {
  if (state.maxSlots >= EXPANDED_MAX_SLOTS) return { applied: false, nextState: state };
  return {
    applied: true,
    nextState: {
      ...state,
      maxSlots: EXPANDED_MAX_SLOTS,
      status: state.status === 'lost_slots_full' ? 'playing' : state.status,
    },
  };
}

/**
 * Power-Up 3: SHUFFLE — Rearranges remaining uncollected objects cleanly and reveals any tucked items.
 */
export function applyShufflePowerUp(state: MessyRoomPlayState): { applied: boolean; nextState: MessyRoomPlayState } {
  if (state.status !== 'playing') return { applied: false, nextState: state };
  const remaining = state.objects.filter((o) => !o.collected);
  if (remaining.length === 0) return { applied: false, nextState: state };

  const rng = createSeededRng(Date.now() % 1000000);
  const cols = 6;
  const rows = Math.max(4, Math.ceil(remaining.length / cols));
  const shuffledOrder = [...remaining];
  for (let i = shuffledOrder.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffledOrder[i], shuffledOrder[j]] = [shuffledOrder[j], shuffledOrder[i]];
  }

  const posMap = new Map<string, { xPct: number; yPct: number; rot: number; z: number }>();
  shuffledOrder.forEach((obj, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols) % rows;
    posMap.set(obj.objectId, {
      xPct: Number(Math.max(8, Math.min(92, 10 + (col + 0.5) * (80 / cols) + (rng() - 0.5) * 8)).toFixed(1)),
      yPct: Number(Math.max(26, Math.min(90, 28 + (row + 0.5) * (60 / rows) + (rng() - 0.5) * 7)).toFixed(1)),
      rot: Math.round((rng() - 0.5) * 28),
      z: 14 + (idx % 10),
    });
  });

  return {
    applied: true,
    nextState: {
      ...state,
      objects: state.objects.map((o) => {
        const nextPos = posMap.get(o.objectId);
        if (!nextPos) return o;
        return {
          ...o,
          xPct: nextPos.xPct,
          yPct: nextPos.yPct,
          rotationDeg: nextPos.rot,
          zIndex: nextPos.z,
          occludedById: null,
          revealed: true,
        };
      }),
    },
  };
}

/**
 * Power-Up 4: UNDO — Reverses the last object tap (restores object to room & category counter).
 */
export function applyUndoPowerUp(state: MessyRoomPlayState): { applied: boolean; nextState: MessyRoomPlayState } {
  if (state.undoStack.length === 0) return { applied: false, nextState: state };
  const last = state.undoStack[state.undoStack.length - 1];

  const nextCategories = last.wasMatch
    ? state.categories.map((c) => {
        if (c.categoryId !== last.categoryId) return c;
        const nextCount = Math.max(0, c.collectedCount - 1);
        return {
          ...c,
          collectedCount: nextCount,
          completed: nextCount >= c.targetCount,
          starsEarned: nextCount >= c.targetCount ? 3 : 0,
        };
      })
    : state.categories;

  return {
    applied: true,
    nextState: {
      ...state,
      objects: state.objects.map((o) =>
        o.objectId === last.objectId ? { ...o, collected: false } : o
      ),
      collectedObjectIds: state.collectedObjectIds.filter((id) => id !== last.objectId),
      categories: nextCategories,
      slots: last.previousSlots,
      comboStreak: last.previousCombo,
      score: last.previousScore,
      undoStack: state.undoStack.slice(0, -1),
      status: 'playing',
    },
  };
}

/**
 * Power-Up 5: REMOVE ONE — Removes one wrong or unwanted item from the slot tray and returns it to the room.
 */
export function applyRemoveOnePowerUp(
  state: MessyRoomPlayState,
  preferredSlotIndex?: number
): { applied: boolean; nextState: MessyRoomPlayState } {
  if (state.slots.length === 0) return { applied: false, nextState: state };

  let targetSlot =
    preferredSlotIndex !== undefined
      ? state.slots.find((s) => s.slotIndex === preferredSlotIndex)
      : undefined;

  if (!targetSlot) {
    // Prefer removing a wrong/distractor slot item first
    targetSlot = state.slots.find((s) => !s.isMatch) || state.slots[state.slots.length - 1];
  }

  const nextSlots = state.slots
    .filter((s) => s.objectId !== targetSlot!.objectId)
    .map((s, idx) => ({ ...s, slotIndex: idx }));

  const nextCategories = targetSlot.isMatch
    ? state.categories.map((c) => {
        if (c.categoryId !== targetSlot!.categoryId) return c;
        const nextCount = Math.max(0, c.collectedCount - 1);
        return {
          ...c,
          collectedCount: nextCount,
          completed: nextCount >= c.targetCount,
          starsEarned: nextCount >= c.targetCount ? 3 : 0,
        };
      })
    : state.categories;

  return {
    applied: true,
    nextState: {
      ...state,
      objects: state.objects.map((o) =>
        o.objectId === targetSlot!.objectId ? { ...o, collected: false } : o
      ),
      collectedObjectIds: state.collectedObjectIds.filter((id) => id !== targetSlot!.objectId),
      categories: nextCategories,
      slots: nextSlots,
      status: state.status === 'lost_slots_full' ? 'playing' : state.status,
    },
  };
}

/**
 * Power-Up 6: FREEZE TIMER — Freezes the countdown clock for 15 seconds.
 */
export function applyFreezeTimerPowerUp(state: MessyRoomPlayState): { applied: boolean; nextState: MessyRoomPlayState } {
  if (state.status !== 'playing') return { applied: false, nextState: state };
  return {
    applied: true,
    nextState: {
      ...state,
      freezeSecondsRemaining: state.freezeSecondsRemaining + 15,
    },
  };
}

/**
 * Continues after a Game Over (e.g., via verified Rewarded Ad):
 * Clears any wrong items from slots, expands slots to 8 if full, and adds +30s if timed out.
 */
export function applyRewardedContinueRescue(state: MessyRoomPlayState): MessyRoomPlayState {
  const wrongIds = new Set(state.slots.filter((s) => !s.isMatch).map((s) => s.objectId));
  const keptSlots = state.slots
    .filter((s) => s.isMatch)
    .map((s, idx) => ({ ...s, slotIndex: idx }));

  return {
    ...state,
    objects: state.objects.map((o) => (wrongIds.has(o.objectId) ? { ...o, collected: false } : o)),
    collectedObjectIds: state.collectedObjectIds.filter((id) => !wrongIds.has(id)),
    slots: keptSlots,
    maxSlots: Math.max(state.maxSlots, EXPANDED_MAX_SLOTS),
    secondsRemaining:
      state.secondsRemaining !== null ? Math.max(30, state.secondsRemaining + 30) : null,
    status: 'playing',
  };
}

export function calculateEarnedStars(state: MessyRoomPlayState): 1 | 2 | 3 {
  if (state.mistakesCount === 0) return 3;
  if (state.mistakesCount <= 2) return 2;
  return 1;
}

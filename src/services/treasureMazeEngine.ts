/**
 * ============================================================================
 * TREASURE MAZE ESCAPE — DETERMINISTIC 120+ LEVEL PUZZLE MAZE ENGINE
 * ============================================================================
 * - Generates 120+ deterministic, BFS-verified solvable maze levels plus a daily
 *   rotating Daily Maze challenge.
 * - Real gameplay mechanics: chiseled stone walls, collectible Gold Coins,
 *   sparkling Purple Crystal Gems, Golden Keys (stored inside key/crate nodes),
 *   condition-gated Treasure Chests (require all Golden Keys collected first),
 *   and an Archway Exit Door that unlocks once all required keys are collected.
 * - Zero fake progress: progress & events emit strictly on real player moves.
 */

export type MazeTileType = 'wall' | 'floor' | 'start' | 'exit';

export type MazeDirection = 'up' | 'down' | 'left' | 'right';

export interface MazeCoord {
  row: number;
  col: number;
}

export interface MazeKeyItem {
  id: string;
  row: number;
  col: number;
  collected: boolean;
}

export interface MazeChestItem {
  id: string;
  row: number;
  col: number;
  opened: boolean;
  bonusCoins: number;
  bonusScore: number;
}

export interface MazeCoinItem {
  id: string;
  row: number;
  col: number;
  collected: boolean;
  coinsValue: number;
  points: number;
}

export interface MazeGemItem {
  id: string;
  row: number;
  col: number;
  collected: boolean;
  points: number;
}

export interface MazeChapterInfo {
  id: number;
  name: string;
  accentColor: string;
  wallColor: string;
  floorColor: string;
}

export interface MazePlayState {
  levelNumber: number;
  isDailyChallenge: boolean;
  dailyDateKey?: string;
  chapter: MazeChapterInfo;
  rows: number;
  cols: number;
  grid: MazeTileType[][];
  start: MazeCoord;
  exit: MazeCoord;
  player: MazeCoord;
  facing: MazeDirection;
  keys: MazeKeyItem[];
  chests: MazeChestItem[];
  coins: MazeCoinItem[];
  gems: MazeGemItem[];
  keysRequired: number;
  keysCollected: number;
  chestsOpened: number;
  coinsCollected: number;
  gemsCollected: number;
  hearts: number;
  maxHearts: number;
  moves: number;
  parMoves: number;
  maxMoves: number;
  score: number;
  coinsEarnedInRun: number;
  status: 'playing' | 'won' | 'out_of_moves' | 'out_of_hearts';
  lastEventMessage: string | null;
}

export interface MazeMoveOutcome {
  moved: boolean;
  nextState: MazePlayState;
  collectedKey: boolean;
  doorJustUnlocked: boolean;
  openedChest: MazeChestItem | null;
  blockedByLockedChest: boolean;
  collectedCoin: MazeCoinItem | null;
  collectedGem: MazeGemItem | null;
  completedMaze: boolean;
  outOfMoves: boolean;
  outOfHearts: boolean;
  blockedByLockedExit: boolean;
}

export interface MazeHintResult {
  nextStepTile: MazeCoord | null;
  targetTile: MazeCoord | null;
  targetKind: 'key' | 'chest' | 'exit';
}

export const TOTAL_MAZE_LEVELS = 120;

const CHAPTERS: MazeChapterInfo[] = [
  {
    id: 1,
    name: 'Moonlit Ruins',
    accentColor: '#a855f7',
    wallColor: '#5e4c8f',
    floorColor: '#26145d',
  },
  {
    id: 2,
    name: 'Crystal Cavern',
    accentColor: '#38bdf8',
    wallColor: '#335394',
    floorColor: '#132256',
  },
  {
    id: 3,
    name: 'Emerald Sanctum',
    accentColor: '#34d399',
    wallColor: '#266963',
    floorColor: '#103136',
  },
  {
    id: 4,
    name: 'Royal Citadel',
    accentColor: '#fbbf24',
    wallColor: '#693496',
    floorColor: '#2b1154',
  },
];

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashStringSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getChapterForLevel(levelNumber: number): MazeChapterInfo {
  const safe = Math.max(1, levelNumber);
  if (safe <= 30) return CHAPTERS[0];
  if (safe <= 60) return CHAPTERS[1];
  if (safe <= 90) return CHAPTERS[2];
  return CHAPTERS[3];
}

function getDimensionsForLevel(levelNumber: number, isDaily: boolean): { rows: number; cols: number } {
  if (isDaily) return { rows: 11, cols: 11 };
  if (levelNumber <= 12) return { rows: 7, cols: 7 };
  if (levelNumber <= 36) return { rows: 9, cols: 9 };
  if (levelNumber <= 75) return { rows: 11, cols: 11 };
  return { rows: 13, cols: 13 };
}

function coordKey(r: number, c: number): string {
  return `${r},${c}`;
}

/**
 * Generates a deterministic maze grid via randomized DFS backtracker + controlled loop braiding,
 * then computes exact BFS distances from start to guarantee every key, chest, coin, gem & exit
 * is genuinely reachable.
 */
function buildMazeLayout(seed: number, levelNumber: number, isDaily: boolean): {
  rows: number;
  cols: number;
  grid: MazeTileType[][];
  start: MazeCoord;
  exit: MazeCoord;
  keys: MazeKeyItem[];
  chests: MazeChestItem[];
  coins: MazeCoinItem[];
  gems: MazeGemItem[];
  parMoves: number;
  maxMoves: number;
} {
  const rng = mulberry32(seed);
  const { rows, cols } = getDimensionsForLevel(levelNumber, isDaily);

  const grid: MazeTileType[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => 'wall' as MazeTileType)
  );

  const start: MazeCoord = { row: 1, col: 1 };
  grid[start.row][start.col] = 'floor';

  const stack: MazeCoord[] = [start];
  const visited = new Set<string>([coordKey(start.row, start.col)]);
  const dirs: MazeCoord[] = [
    { row: -2, col: 0 },
    { row: 2, col: 0 },
    { row: 0, col: -2 },
    { row: 0, col: 2 },
  ];

  while (stack.length > 0) {
    const cur = stack[stack.length - 1];
    const neighbors: Array<{ next: MazeCoord; between: MazeCoord }> = [];

    for (const d of dirs) {
      const nr = cur.row + d.row;
      const nc = cur.col + d.col;
      if (nr > 0 && nr < rows - 1 && nc > 0 && nc < cols - 1 && !visited.has(coordKey(nr, nc))) {
        neighbors.push({
          next: { row: nr, col: nc },
          between: { row: cur.row + d.row / 2, col: cur.col + d.col / 2 },
        });
      }
    }

    if (neighbors.length === 0) {
      stack.pop();
      continue;
    }

    const pick = neighbors[Math.floor(rng() * neighbors.length)];
    grid[pick.between.row][pick.between.col] = 'floor';
    grid[pick.next.row][pick.next.col] = 'floor';
    visited.add(coordKey(pick.next.row, pick.next.col));
    stack.push(pick.next);
  }

  // Braid ~18% of internal dead-end walls into loops for smooth exploration paths
  for (let r = 2; r < rows - 2; r++) {
    for (let c = 2; c < cols - 2; c++) {
      if (grid[r][c] !== 'wall') continue;
      const horizontalCorridor =
        grid[r][c - 1] !== 'wall' &&
        grid[r][c + 1] !== 'wall' &&
        grid[r - 1][c] === 'wall' &&
        grid[r + 1][c] === 'wall';
      const verticalCorridor =
        grid[r - 1][c] !== 'wall' &&
        grid[r + 1][c] !== 'wall' &&
        grid[r][c - 1] === 'wall' &&
        grid[r][c + 1] === 'wall';
      if ((horizontalCorridor || verticalCorridor) && rng() < 0.18) {
        grid[r][c] = 'floor';
      }
    }
  }

  // BFS from start to get exact shortest distance map
  const distMap = new Map<string, number>();
  const bfsQueue: MazeCoord[] = [start];
  distMap.set(coordKey(start.row, start.col), 0);
  const stepDirs: MazeCoord[] = [
    { row: -1, col: 0 },
    { row: 1, col: 0 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
  ];

  const reachableCells: Array<{ row: number; col: number; dist: number }> = [];

  while (bfsQueue.length > 0) {
    const cur = bfsQueue.shift()!;
    const curDist = distMap.get(coordKey(cur.row, cur.col)) || 0;
    if (!(cur.row === start.row && cur.col === start.col)) {
      reachableCells.push({ row: cur.row, col: cur.col, dist: curDist });
    }
    for (const sd of stepDirs) {
      const nr = cur.row + sd.row;
      const nc = cur.col + sd.col;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] !== 'wall') {
        const k = coordKey(nr, nc);
        if (!distMap.has(k)) {
          distMap.set(k, curDist + 1);
          bfsQueue.push({ row: nr, col: nc });
        }
      }
    }
  }

  // Place exit at a prominent far corner/cell (top-right / far quadrant feel)
  reachableCells.sort((a, b) => b.dist - a.dist);
  const exitCell = reachableCells[0] || { row: 1, col: cols - 2, dist: 6 };
  const exit: MazeCoord = { row: exitCell.row, col: exitCell.col };
  grid[start.row][start.col] = 'start';
  grid[exit.row][exit.col] = 'exit';

  const occupied = new Set<string>([
    coordKey(start.row, start.col),
    coordKey(exit.row, exit.col),
  ]);

  const candidates = reachableCells.filter((cell) => !occupied.has(coordKey(cell.row, cell.col)));
  const pickSpreadCell = (fractionMin: number, fractionMax: number): MazeCoord | null => {
    if (candidates.length === 0) return null;
    const lo = Math.floor(candidates.length * fractionMin);
    const hi = Math.max(lo + 1, Math.min(candidates.length, Math.ceil(candidates.length * fractionMax)));
    for (let attempt = 0; attempt < 24; attempt++) {
      const idx = lo + Math.floor(rng() * (hi - lo));
      const c = candidates[Math.min(candidates.length - 1, Math.max(0, idx))];
      if (c && !occupied.has(coordKey(c.row, c.col))) {
        occupied.add(coordKey(c.row, c.col));
        return { row: c.row, col: c.col };
      }
    }
    const fallback = candidates.find((c) => !occupied.has(coordKey(c.row, c.col)));
    if (fallback) {
      occupied.add(coordKey(fallback.row, fallback.col));
      return { row: fallback.row, col: fallback.col };
    }
    return null;
  };

  const keysCount = isDaily ? 2 : levelNumber <= 8 ? 1 : levelNumber <= 40 ? 2 : 3;
  const chestsCount = isDaily ? 1 : levelNumber <= 20 ? 1 : 2;
  const gemsCount = Math.min(5, 3 + Math.floor(levelNumber / 30));
  const coinsCount = Math.min(12, 6 + Math.floor(levelNumber / 15));

  const keys: MazeKeyItem[] = [];
  for (let i = 0; i < keysCount; i++) {
    const pos = pickSpreadCell(0.25, 0.8);
    if (pos) {
      keys.push({
        id: `key_${levelNumber}_${i + 1}`,
        row: pos.row,
        col: pos.col,
        collected: false,
      });
    }
  }

  const chests: MazeChestItem[] = [];
  for (let i = 0; i < chestsCount; i++) {
    const pos = pickSpreadCell(0.05, 0.45);
    if (pos) {
      chests.push({
        id: `chest_${levelNumber}_${i + 1}`,
        row: pos.row,
        col: pos.col,
        opened: false,
        bonusCoins: 10 + (levelNumber % 3) * 5,
        bonusScore: 120 + levelNumber * 4,
      });
    }
  }

  const gems: MazeGemItem[] = [];
  for (let i = 0; i < gemsCount; i++) {
    const pos = pickSpreadCell(0.1, 0.92);
    if (pos) {
      gems.push({
        id: `gem_${levelNumber}_${i + 1}`,
        row: pos.row,
        col: pos.col,
        collected: false,
        points: 50,
      });
    }
  }

  const coins: MazeCoinItem[] = [];
  for (let i = 0; i < coinsCount; i++) {
    const pos = pickSpreadCell(0.05, 0.98);
    if (pos) {
      coins.push({
        id: `coin_${levelNumber}_${i + 1}`,
        row: pos.row,
        col: pos.col,
        collected: false,
        coinsValue: 2,
        points: 20,
      });
    }
  }

  // Estimate parMoves & generous maxMoves
  const optimalLoopEstimate = Math.max(
    exitCell.dist + keys.length * Math.max(5, Math.floor(exitCell.dist * 0.5)),
    rows + cols + 6
  );
  const parMoves = Math.round(optimalLoopEstimate * 1.25);
  const maxMoves = Math.max(parMoves + 24, Math.round(optimalLoopEstimate * 2.5));

  return {
    rows,
    cols,
    grid,
    start,
    exit,
    keys,
    chests,
    coins,
    gems,
    parMoves,
    maxMoves,
  };
}

/**
 * Exact 9x9 Level 1 layout matching the Treasure Maze Escape master reference:
 * Explorer starts top-left (1,1), Golden Key crate sits bottom-left (6,1),
 * Locked Archway Exit sits top-right (1,7), Overflowing Chest sits bottom-right (7,7),
 * with 9 Gold Coins & 5 Purple Crystal Gems in exact reference quadrants.
 */
function buildLevel1ReferenceLayout(): {
  rows: number;
  cols: number;
  grid: MazeTileType[][];
  start: MazeCoord;
  exit: MazeCoord;
  keys: MazeKeyItem[];
  chests: MazeChestItem[];
  coins: MazeCoinItem[];
  gems: MazeGemItem[];
  parMoves: number;
  maxMoves: number;
} {
  const rows = 9;
  const cols = 9;
  const template = [
    '#########',
    '#S.#...E#',
    '#..#.##.#',
    '#.......#',
    '###.##..#',
    '#...#...#',
    '#..##.#.#',
    '#.......#',
    '#########',
  ];

  const grid: MazeTileType[][] = template.map((rowStr) =>
    rowStr.split('').map((ch) => {
      if (ch === '#') return 'wall';
      if (ch === 'S') return 'start';
      if (ch === 'E') return 'exit';
      return 'floor';
    })
  );

  const start: MazeCoord = { row: 1, col: 1 };
  const exit: MazeCoord = { row: 1, col: 7 };

  const keys: MazeKeyItem[] = [
    { id: 'key_1_1', row: 6, col: 1, collected: false },
  ];

  const chests: MazeChestItem[] = [
    { id: 'chest_1_1', row: 7, col: 7, opened: false, bonusCoins: 15, bonusScore: 150 },
  ];

  const gems: MazeGemItem[] = [
    { id: 'gem_1_1', row: 2, col: 4, collected: false, points: 50 },
    { id: 'gem_1_2', row: 3, col: 1, collected: false, points: 50 },
    { id: 'gem_1_3', row: 4, col: 7, collected: false, points: 50 },
    { id: 'gem_1_4', row: 5, col: 6, collected: false, points: 50 },
    { id: 'gem_1_5', row: 7, col: 2, collected: false, points: 50 },
  ];

  const coins: MazeCoinItem[] = [
    { id: 'coin_1_1', row: 2, col: 2, collected: false, coinsValue: 2, points: 20 },
    { id: 'coin_1_2', row: 3, col: 4, collected: false, coinsValue: 2, points: 20 },
    { id: 'coin_1_3', row: 3, col: 5, collected: false, coinsValue: 2, points: 20 },
    { id: 'coin_1_4', row: 4, col: 3, collected: false, coinsValue: 2, points: 20 },
    { id: 'coin_1_5', row: 5, col: 1, collected: false, coinsValue: 2, points: 20 },
    { id: 'coin_1_6', row: 5, col: 7, collected: false, coinsValue: 2, points: 20 },
    { id: 'coin_1_7', row: 6, col: 5, collected: false, coinsValue: 2, points: 20 },
    { id: 'coin_1_8', row: 7, col: 1, collected: false, coinsValue: 2, points: 20 },
    { id: 'coin_1_9', row: 7, col: 5, collected: false, coinsValue: 2, points: 20 },
  ];

  return {
    rows,
    cols,
    grid,
    start,
    exit,
    keys,
    chests,
    coins,
    gems,
    parMoves: 28,
    maxMoves: 68,
  };
}

export function createMazeLevelState(
  levelNumber: number,
  options?: { isDailyChallenge?: boolean; dailyDateKey?: string }
): MazePlayState {
  const safeLevel = Math.max(1, Math.min(999, Math.floor(levelNumber)));
  const isDaily = Boolean(options?.isDailyChallenge);
  const dailyDateKey = options?.dailyDateKey;
  const seed =
    isDaily && dailyDateKey
      ? hashStringSeed(`treasure_maze_daily_${dailyDateKey}`)
      : hashStringSeed(`treasure_maze_level_${safeLevel}_v1`);

  const layout = !isDaily && safeLevel === 1
    ? buildLevel1ReferenceLayout()
    : buildMazeLayout(seed, safeLevel, isDaily);
  const chapter = getChapterForLevel(safeLevel);

  return {
    levelNumber: safeLevel,
    isDailyChallenge: isDaily,
    dailyDateKey,
    chapter,
    rows: layout.rows,
    cols: layout.cols,
    grid: layout.grid,
    start: layout.start,
    exit: layout.exit,
    player: { ...layout.start },
    facing: 'right',
    keys: layout.keys,
    chests: layout.chests,
    coins: layout.coins,
    gems: layout.gems,
    keysRequired: layout.keys.length,
    keysCollected: 0,
    chestsOpened: 0,
    coinsCollected: 0,
    gemsCollected: 0,
    hearts: 3,
    maxHearts: 3,
    moves: 0,
    parMoves: layout.parMoves,
    maxMoves: layout.maxMoves,
    score: 0,
    coinsEarnedInRun: 0,
    status: 'playing',
    lastEventMessage: null,
  };
}

/**
 * Verifies with BFS that all keys, chests, coins, gems, and the exit archway
 * are genuinely reachable from the start tile.
 */
export function isMazeLevelSolvable(state: MazePlayState): boolean {
  const { rows, cols, grid, start, exit, keys, chests, gems } = state;
  const visited = new Set<string>([coordKey(start.row, start.col)]);
  const queue: MazeCoord[] = [start];
  const dirs: MazeCoord[] = [
    { row: -1, col: 0 },
    { row: 1, col: 0 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
  ];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const d of dirs) {
      const nr = cur.row + d.row;
      const nc = cur.col + d.col;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] !== 'wall') {
        const k = coordKey(nr, nc);
        if (!visited.has(k)) {
          visited.add(k);
          queue.push({ row: nr, col: nc });
        }
      }
    }
  }

  if (!visited.has(coordKey(exit.row, exit.col))) return false;
  for (const keyItem of keys) {
    if (!visited.has(coordKey(keyItem.row, keyItem.col))) return false;
  }
  for (const chestItem of chests) {
    if (!visited.has(coordKey(chestItem.row, chestItem.col))) return false;
  }
  for (const gemItem of gems) {
    if (!visited.has(coordKey(gemItem.row, gemItem.col))) return false;
  }
  return true;
}

export function calculateMazeStars(moves: number, parMoves: number): number {
  if (moves <= parMoves) return 3;
  if (moves <= Math.round(parMoves * 1.45)) return 2;
  return 1;
}

export function movePlayer(state: MazePlayState, direction: MazeDirection): MazeMoveOutcome {
  if (state.status !== 'playing') {
    return {
      moved: false,
      nextState: state,
      collectedKey: false,
      doorJustUnlocked: false,
      openedChest: null,
      blockedByLockedChest: false,
      collectedCoin: null,
      collectedGem: null,
      completedMaze: false,
      outOfMoves: false,
      outOfHearts: false,
      blockedByLockedExit: false,
    };
  }

  const delta: Record<MazeDirection, MazeCoord> = {
    up: { row: -1, col: 0 },
    down: { row: 1, col: 0 },
    left: { row: 0, col: -1 },
    right: { row: 0, col: 1 },
  };

  const nr = state.player.row + delta[direction].row;
  const nc = state.player.col + delta[direction].col;

  // Stone wall boundary & wall collision
  if (nr < 0 || nr >= state.rows || nc < 0 || nc >= state.cols || state.grid[nr][nc] === 'wall') {
    return {
      moved: false,
      nextState: { ...state, facing: direction },
      collectedKey: false,
      doorJustUnlocked: false,
      openedChest: null,
      blockedByLockedChest: false,
      collectedCoin: null,
      collectedGem: null,
      completedMaze: false,
      outOfMoves: false,
      outOfHearts: false,
      blockedByLockedExit: false,
    };
  }

  const nextMoves = state.moves + 1;
  let scoreGained = 5;
  let coinsGained = 0;
  let collectedKey = false;
  let doorJustUnlocked = false;
  let openedChest: MazeChestItem | null = null;
  let blockedByLockedChest = false;
  let collectedCoin: MazeCoinItem | null = null;
  let collectedGem: MazeGemItem | null = null;
  let eventMsg: string | null = null;

  // 1. Golden Key collection (unlocks Door + Treasure Chests)
  const wasDoorLocked = state.keysCollected < state.keysRequired;
  const nextKeys = state.keys.map((k) => {
    if (!k.collected && k.row === nr && k.col === nc) {
      collectedKey = true;
      scoreGained += 160;
      eventMsg = 'Golden Key Found!';
      return { ...k, collected: true };
    }
    return k;
  });

  const nextKeysCollected = nextKeys.filter((k) => k.collected).length;
  const exitUnlocked = nextKeysCollected >= state.keysRequired;
  if (collectedKey && wasDoorLocked && exitUnlocked) {
    doorJustUnlocked = true;
    eventMsg = 'Key Collected! Exit Door & Treasure Chest Unlocked!';
  }

  // 2. Treasure Chests ONLY open when required Golden Keys are collected!
  const nextChests = state.chests.map((c) => {
    if (!c.opened && c.row === nr && c.col === nc) {
      if (exitUnlocked) {
        openedChest = { ...c, opened: true };
        scoreGained += c.bonusScore;
        coinsGained += c.bonusCoins;
        eventMsg = `Treasure Chest Opened! +${c.bonusCoins} Coins`;
        return { ...c, opened: true };
      } else {
        blockedByLockedChest = true;
        eventMsg = `Chest Locked — find ${state.keysRequired - nextKeysCollected} key(s) first!`;
      }
    }
    return c;
  });

  const nextChestsOpened = nextChests.filter((c) => c.opened).length;

  // 3. Collectible Gold Coins
  const nextCoins = state.coins.map((cn) => {
    if (!cn.collected && cn.row === nr && cn.col === nc) {
      collectedCoin = { ...cn, collected: true };
      scoreGained += cn.points;
      coinsGained += cn.coinsValue;
      if (!eventMsg) eventMsg = `+${cn.coinsValue} Gold Coins!`;
      return { ...cn, collected: true };
    }
    return cn;
  });
  const nextCoinsCollected = nextCoins.filter((cn) => cn.collected).length;

  // 4. Collectible Crystal Gems
  const nextGems = state.gems.map((g) => {
    if (!g.collected && g.row === nr && g.col === nc) {
      collectedGem = { ...g, collected: true };
      scoreGained += g.points;
      if (!eventMsg) eventMsg = `Purple Gem +${g.points} Score!`;
      return { ...g, collected: true };
    }
    return g;
  });
  const nextGemsCollected = nextGems.filter((g) => g.collected).length;

  // 5. Exit Door Lock Check & Completion
  const atExit = nr === state.exit.row && nc === state.exit.col;
  let nextHearts = state.hearts;
  if (atExit && !exitUnlocked) {
    nextHearts = Math.max(1, state.hearts - 1);
    eventMsg = `Door Locked! Find ${state.keysRequired - nextKeysCollected} Golden Key(s) first.`;
  }

  let nextStatus: MazePlayState['status'] = 'playing';
  let completedMaze = false;
  let outOfMoves = false;
  const outOfHearts = false;

  if (atExit && exitUnlocked) {
    nextStatus = 'won';
    completedMaze = true;
    const moveBonus = Math.max(0, (state.maxMoves - nextMoves) * 15);
    const levelBonus = 240 + state.levelNumber * 12;
    scoreGained += moveBonus + levelBonus;
    coinsGained += 15 + Math.min(20, Math.floor(state.levelNumber / 6));
    eventMsg = 'Maze Escaped!';
  } else if (nextMoves >= state.maxMoves) {
    nextStatus = 'out_of_moves';
    outOfMoves = true;
    eventMsg = 'Out of moves! Watch an Ad for +14 Moves or Restart.';
  }

  const nextState: MazePlayState = {
    ...state,
    player: { row: nr, col: nc },
    facing: direction,
    keys: nextKeys,
    chests: nextChests,
    coins: nextCoins,
    gems: nextGems,
    keysCollected: nextKeysCollected,
    chestsOpened: nextChestsOpened,
    coinsCollected: nextCoinsCollected,
    gemsCollected: nextGemsCollected,
    hearts: nextHearts,
    moves: nextMoves,
    score: state.score + scoreGained,
    coinsEarnedInRun: state.coinsEarnedInRun + coinsGained,
    status: nextStatus,
    lastEventMessage: eventMsg,
  };

  return {
    moved: true,
    nextState,
    collectedKey,
    doorJustUnlocked,
    openedChest,
    blockedByLockedChest,
    collectedCoin,
    collectedGem,
    completedMaze,
    outOfMoves,
    outOfHearts,
    blockedByLockedExit: atExit && !exitUnlocked,
  };
}

/**
 * Finds the next BFS step along a shortest valid path toward a target tile.
 */
export function getStepDirectionTowardTile(
  state: MazePlayState,
  targetRow: number,
  targetCol: number
): MazeDirection | null {
  if (state.status !== 'playing') return null;
  if (targetRow === state.player.row && targetCol === state.player.col) return null;
  if (targetRow < 0 || targetRow >= state.rows || targetCol < 0 || targetCol >= state.cols) return null;
  if (state.grid[targetRow][targetCol] === 'wall') return null;

  const dr = targetRow - state.player.row;
  const dc = targetCol - state.player.col;
  if (Math.abs(dr) + Math.abs(dc) === 1) {
    if (dr === -1) return 'up';
    if (dr === 1) return 'down';
    if (dc === -1) return 'left';
    return 'right';
  }

  const visited = new Set<string>([coordKey(state.player.row, state.player.col)]);
  const queue: Array<{ r: number; c: number; firstDir: MazeDirection }> = [];
  const options: Array<{ dir: MazeDirection; dr: number; dc: number }> = [
    { dir: 'up', dr: -1, dc: 0 },
    { dir: 'down', dr: 1, dc: 0 },
    { dir: 'left', dr: 0, dc: -1 },
    { dir: 'right', dr: 0, dc: 1 },
  ];

  for (const opt of options) {
    const nr = state.player.row + opt.dr;
    const nc = state.player.col + opt.dc;
    if (nr >= 0 && nr < state.rows && nc >= 0 && nc < state.cols && state.grid[nr][nc] !== 'wall') {
      if (nr === targetRow && nc === targetCol) return opt.dir;
      visited.add(coordKey(nr, nc));
      queue.push({ r: nr, c: nc, firstDir: opt.dir });
    }
  }

  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const opt of options) {
      const nr = cur.r + opt.dr;
      const nc = cur.c + opt.dc;
      if (nr >= 0 && nr < state.rows && nc >= 0 && nc < state.cols && state.grid[nr][nc] !== 'wall') {
        const k = coordKey(nr, nc);
        if (!visited.has(k)) {
          if (nr === targetRow && nc === targetCol) return cur.firstDir;
          visited.add(k);
          queue.push({ r: nr, c: nc, firstDir: cur.firstDir });
        }
      }
    }
  }

  return null;
}

export function getMazeHintTarget(state: MazePlayState): MazeCoord | null {
  const nextKey = state.keys.find((k) => !k.collected);
  if (nextKey) return { row: nextKey.row, col: nextKey.col };
  const unopenedChest = state.chests.find((c) => !c.opened);
  if (unopenedChest) return { row: unopenedChest.row, col: unopenedChest.col };
  return { ...state.exit };
}

/**
 * Returns both the real BFS next step coordinate AND the destination objective tile
 * for the Hint animation.
 */
export function getMazeHintPath(state: MazePlayState): MazeHintResult {
  const nextKey = state.keys.find((k) => !k.collected);
  const unopenedChest = state.chests.find((c) => !c.opened);

  let targetTile: MazeCoord = { ...state.exit };
  let targetKind: MazeHintResult['targetKind'] = 'exit';

  if (nextKey) {
    targetTile = { row: nextKey.row, col: nextKey.col };
    targetKind = 'key';
  } else if (unopenedChest) {
    targetTile = { row: unopenedChest.row, col: unopenedChest.col };
    targetKind = 'chest';
  }

  const nextDir = getStepDirectionTowardTile(state, targetTile.row, targetTile.col);
  if (!nextDir) {
    return { nextStepTile: null, targetTile, targetKind };
  }

  const delta: Record<MazeDirection, MazeCoord> = {
    up: { row: -1, col: 0 },
    down: { row: 1, col: 0 },
    left: { row: 0, col: -1 },
    right: { row: 0, col: 1 },
  };
  const nextStepTile = {
    row: state.player.row + delta[nextDir].row,
    col: state.player.col + delta[nextDir].col,
  };

  return { nextStepTile, targetTile, targetKind };
}

export function grantExtraMazeMoves(state: MazePlayState, extraMoves = 14): MazePlayState {
  return {
    ...state,
    maxMoves: state.maxMoves + Math.max(5, extraMoves),
    hearts: Math.max(1, state.hearts),
    status: 'playing',
    lastEventMessage: `+${extraMoves} Extra Moves unlocked!`,
  };
}

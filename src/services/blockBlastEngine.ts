/**
 * ============================================================================
 * BLOCK BLAST PUZZLE — PURE GAME ENGINE
 * ============================================================================
 * 8x8 grid, 18 authentic block shapes, collision detection, simultaneous
 * row & column clearing, combo bonuses, game-over detection, and interactive
 * 3x3 Rescue Area clearing for the "Watch Ad & Get Extra Space" system.
 */

export const BOARD_SIZE = 8;
export const RESCUE_SIZE = 3;

export type BlockColorKey =
  | 'blue'
  | 'yellow'
  | 'green'
  | 'red'
  | 'purple'
  | 'turquoise'
  | 'cyan'
  | 'aqua'
  | 'sky'
  | 'teal'
  | 'gold';

export type BoardGrid = (BlockColorKey | null)[][];

export interface BlockShapeDef {
  id: string;
  name: string;
  cells: [number, number][]; // [rowOffset, colOffset]
  color: BlockColorKey;
}

export interface TrayBlock {
  instanceId: string;
  shapeId: string;
  name: string;
  cells: [number, number][];
  color: BlockColorKey;
  rows: number;
  cols: number;
}

export interface PlacementResult {
  valid: boolean;
  nextBoard: BoardGrid;
  clearedRows: number[];
  clearedCols: number[];
  totalLinesCleared: number;
  pointsEarned: number;
  nextCombo: number;
  placedCells: [number, number][];
}

export interface RescueValidationResult {
  valid: boolean;
  occupiedCount: number;
  suggestedArea?: { topRow: number; leftCol: number; occupiedCount: number } | null;
  reason?: string;
}

export interface BlockBlastAchievement {
  id: string;
  title: string;
  description: string;
  target: number;
  progress: number;
  unlocked: boolean;
  rewardCoins: number;
  claimed: boolean;
}

export interface BlockBlastDailyChallenge {
  id: string;
  title: string;
  target: number;
  progress: number;
  rewardCoins: number;
  claimed: boolean;
}

export const BLOCK_SHAPES: BlockShapeDef[] = [
  // Single & 2-block bars
  { id: 'dot_1', name: 'Single Gem', cells: [[0, 0]], color: 'blue' },
  { id: 'h_2', name: 'Horizontal 2', cells: [[0, 0], [0, 1]], color: 'yellow' },
  { id: 'v_2', name: 'Vertical 2', cells: [[0, 0], [1, 0]], color: 'green' },

  // 3-block bars & L-shapes
  { id: 'h_3', name: 'Horizontal 3', cells: [[0, 0], [0, 1], [0, 2]], color: 'red' },
  { id: 'v_3', name: 'Vertical 3', cells: [[0, 0], [1, 0], [2, 0]], color: 'purple' },
  { id: 'l_small_1', name: 'Mini L', cells: [[0, 0], [1, 0], [1, 1]], color: 'yellow' },
  { id: 'l_small_2', name: 'Mini L Right', cells: [[0, 1], [1, 0], [1, 1]], color: 'blue' },
  { id: 'l_small_3', name: 'Mini L Top', cells: [[0, 0], [0, 1], [1, 0]], color: 'green' },
  { id: 'l_small_4', name: 'Mini L Flip', cells: [[0, 0], [0, 1], [1, 1]], color: 'red' },

  // 4-block shapes: bars, square, T, L, Z
  { id: 'h_4', name: 'Horizontal 4', cells: [[0, 0], [0, 1], [0, 2], [0, 3]], color: 'blue' },
  { id: 'v_4', name: 'Vertical 4', cells: [[0, 0], [1, 0], [2, 0], [3, 0]], color: 'purple' },
  { id: 'sq_2x2', name: '2x2 Square', cells: [[0, 0], [0, 1], [1, 0], [1, 1]], color: 'yellow' },
  { id: 't_4', name: 'T-Block', cells: [[0, 1], [1, 0], [1, 1], [1, 2]], color: 'purple' },
  { id: 'l_4', name: 'Tall L', cells: [[0, 1], [1, 1], [2, 0], [2, 1]], color: 'yellow' },
  { id: 'l_4_left', name: 'Tall L Left', cells: [[0, 0], [1, 0], [2, 0], [2, 1]], color: 'red' },
  { id: 'z_4', name: 'Z-Block', cells: [[0, 1], [0, 2], [1, 0], [1, 1]], color: 'green' },

  // 5-block & 3x3 power shapes
  { id: 'h_5', name: 'Horizontal 5', cells: [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], color: 'blue' },
  { id: 'v_5', name: 'Vertical 5', cells: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], color: 'red' },
  { id: 'l_big', name: 'Big 3x3 L', cells: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]], color: 'green' },
  { id: 'sq_3x3', name: '3x3 Mega Square', cells: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]], color: 'purple' },
];

export function createEmptyBoard(): BoardGrid {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => null)
  );
}

export function cloneBoard(board: BoardGrid): BoardGrid {
  return board.map((row) => [...row]);
}

export function createTrayBlockFromDef(def: BlockShapeDef, seedSuffix?: string): TrayBlock {
  const maxR = Math.max(...def.cells.map(([r]) => r));
  const maxC = Math.max(...def.cells.map(([, c]) => c));
  return {
    instanceId: `${def.id}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}${seedSuffix || ''}`,
    shapeId: def.id,
    name: def.name,
    cells: def.cells.map(([r, c]) => [r, c]),
    color: def.color,
    rows: maxR + 1,
    cols: maxC + 1,
  };
}

/**
 * Checks whether a shape can be placed at (anchorRow, anchorCol) without overlapping
 * existing blocks or extending outside the 8x8 board.
 */
export function canPlaceShape(
  board: BoardGrid,
  cells: [number, number][],
  anchorRow: number,
  anchorCol: number
): boolean {
  for (const [dr, dc] of cells) {
    const r = anchorRow + dr;
    const c = anchorCol + dc;
    if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE) {
      return false;
    }
    if (board[r][c] !== null) {
      return false;
    }
  }
  return true;
}

export function canShapeFitAnywhere(board: BoardGrid, cells: [number, number][]): boolean {
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (canPlaceShape(board, cells, r, c)) {
        return true;
      }
    }
  }
  return false;
}

export function hasAnyValidMove(board: BoardGrid, tray: (TrayBlock | null)[]): boolean {
  for (const item of tray) {
    if (item && canShapeFitAnywhere(board, item.cells)) {
      return true;
    }
  }
  return false;
}

export interface GridAnchor {
  row: number;
  col: number;
}

export function findValidPlacementsForBlock(
  board: BoardGrid,
  cells: [number, number][]
): GridAnchor[] {
  const valid: GridAnchor[] = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (canPlaceShape(board, cells, r, c)) {
        valid.push({ row: r, col: c });
      }
    }
  }
  return valid;
}

export function findNextPlacementCursor(
  board: BoardGrid,
  block: TrayBlock,
  current: GridAnchor | null,
  direction: -1 | 1 = 1
): GridAnchor | null {
  const valid = findValidPlacementsForBlock(board, block.cells);
  if (valid.length === 0) return null;
  if (!current) {
    // Pick a natural center-most valid anchor first
    const targetR = Math.max(0, Math.floor((BOARD_SIZE - block.rows) / 2));
    const targetC = Math.max(0, Math.floor((BOARD_SIZE - block.cols) / 2));
    let best = valid[0];
    let bestDist = Infinity;
    for (const pos of valid) {
      const d = Math.abs(pos.row - targetR) + Math.abs(pos.col - targetC);
      if (d < bestDist) {
        bestDist = d;
        best = pos;
      }
    }
    return best;
  }

  const idx = valid.findIndex((p) => p.row === current.row && p.col === current.col);
  if (idx === -1) return valid[0];
  const nextIdx = (idx + direction + valid.length) % valid.length;
  return valid[nextIdx];
}

/**
 * Places a block on the board, clears all completed rows and columns simultaneously,
 * and computes score + combo bonus.
 */
export function placeShapeOnBoard(
  board: BoardGrid,
  block: TrayBlock,
  anchorRow: number,
  anchorCol: number,
  currentCombo: number
): PlacementResult {
  if (!canPlaceShape(board, block.cells, anchorRow, anchorCol)) {
    return {
      valid: false,
      nextBoard: board,
      clearedRows: [],
      clearedCols: [],
      totalLinesCleared: 0,
      pointsEarned: 0,
      nextCombo: currentCombo,
      placedCells: [],
    };
  }

  const nextBoard = cloneBoard(board);
  const placedCells: [number, number][] = [];

  for (const [dr, dc] of block.cells) {
    const r = anchorRow + dr;
    const c = anchorCol + dc;
    nextBoard[r][c] = block.color;
    placedCells.push([r, c]);
  }

  const clearedRows: number[] = [];
  const clearedCols: number[] = [];

  for (let r = 0; r < BOARD_SIZE; r++) {
    if (nextBoard[r].every((cell) => cell !== null)) {
      clearedRows.push(r);
    }
  }

  for (let c = 0; c < BOARD_SIZE; c++) {
    let full = true;
    for (let r = 0; r < BOARD_SIZE; r++) {
      if (nextBoard[r][c] === null) {
        full = false;
        break;
      }
    }
    if (full) {
      clearedCols.push(c);
    }
  }

  for (const r of clearedRows) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      nextBoard[r][c] = null;
    }
  }

  for (const c of clearedCols) {
    for (let r = 0; r < BOARD_SIZE; r++) {
      nextBoard[r][c] = null;
    }
  }

  const totalLinesCleared = clearedRows.length + clearedCols.length;
  const nextCombo = totalLinesCleared > 0 ? currentCombo + 1 : 0;

  // Score math: 10 pts per placed block cell + 100 pts per cleared line
  // + multi-line blast bonus + combo streak multiplier
  const placementPoints = block.cells.length * 10;
  const lineClearBase = totalLinesCleared * 100;
  const multiLineBonus = totalLinesCleared >= 2 ? (totalLinesCleared - 1) * 75 : 0;
  const comboBonus = totalLinesCleared > 0 && nextCombo >= 2 ? (nextCombo - 1) * 50 : 0;
  const boardEmptyBonus = nextBoard.every((row) => row.every((cell) => cell === null)) ? 300 : 0;

  const pointsEarned = placementPoints + lineClearBase + multiLineBonus + comboBonus + boardEmptyBonus;

  return {
    valid: true,
    nextBoard,
    clearedRows,
    clearedCols,
    totalLinesCleared,
    pointsEarned,
    nextCombo,
    placedCells,
  };
}

/**
 * Generates 3 new blocks for the bottom tray.
 * Ensures fair playability: if the board has space for at least one shape,
 * guarantees at least 1 generated block fits on the current board.
 */
export function generateBlockTray(board: BoardGrid, ensurePlayable = true): TrayBlock[] {
  const picked: BlockShapeDef[] = [];
  for (let i = 0; i < 3; i++) {
    const def = BLOCK_SHAPES[Math.floor(Math.random() * BLOCK_SHAPES.length)];
    picked.push(def);
  }

  if (ensurePlayable) {
    const anyFits = picked.some((def) => canShapeFitAnywhere(board, def.cells));
    if (!anyFits) {
      const fittingDefs = BLOCK_SHAPES.filter((def) => canShapeFitAnywhere(board, def.cells));
      if (fittingDefs.length > 0) {
        picked[0] = fittingDefs[Math.floor(Math.random() * fittingDefs.length)];
      }
    }
  }

  return picked.map((def, idx) => createTrayBlockFromDef(def, `_${idx}`));
}

/**
 * Finds the 3x3 area (topRow 0..5, leftCol 0..5) with the maximum number of occupied cells.
 */
export function suggestBestRescueArea(
  board: BoardGrid
): { topRow: number; leftCol: number; occupiedCount: number } | null {
  let best: { topRow: number; leftCol: number; occupiedCount: number } | null = null;
  for (let r = 0; r <= BOARD_SIZE - RESCUE_SIZE; r++) {
    for (let c = 0; c <= BOARD_SIZE - RESCUE_SIZE; c++) {
      let count = 0;
      for (let dr = 0; dr < RESCUE_SIZE; dr++) {
        for (let dc = 0; dc < RESCUE_SIZE; dc++) {
          if (board[r + dr][c + dc] !== null) count++;
        }
      }
      if (count > 0 && (!best || count > best.occupiedCount)) {
        best = { topRow: r, leftCol: c, occupiedCount: count };
      }
    }
  }
  return best;
}

/**
 * Validates whether a player-selected 3x3 area is suitable for Rescue clearing.
 * If the chosen area has 0 occupied blocks, returns valid=false along with a suggested valid area.
 */
export function validateRescueArea(
  board: BoardGrid,
  topRow: number,
  leftCol: number
): RescueValidationResult {
  const clampedRow = Math.max(0, Math.min(BOARD_SIZE - RESCUE_SIZE, topRow));
  const clampedCol = Math.max(0, Math.min(BOARD_SIZE - RESCUE_SIZE, leftCol));

  let occupiedCount = 0;
  for (let dr = 0; dr < RESCUE_SIZE; dr++) {
    for (let dc = 0; dc < RESCUE_SIZE; dc++) {
      if (board[clampedRow + dr][clampedCol + dc] !== null) {
        occupiedCount++;
      }
    }
  }

  if (occupiedCount === 0) {
    const suggestedArea = suggestBestRescueArea(board);
    return {
      valid: false,
      occupiedCount: 0,
      suggestedArea,
      reason: 'This 3×3 area is already empty. Tap a highlighted area with blocks to create useful space.',
    };
  }

  return {
    valid: true,
    occupiedCount,
  };
}

/**
 * Clears all occupied blocks inside the chosen 3x3 region and generates 3 playable blocks
 * guaranteed to fit on the rescued board. Preserves score & progress.
 */
export function applyRescueAreaClear(
  board: BoardGrid,
  topRow: number,
  leftCol: number
): { nextBoard: BoardGrid; clearedCells: [number, number][]; newTray: TrayBlock[] } {
  const r0 = Math.max(0, Math.min(BOARD_SIZE - RESCUE_SIZE, topRow));
  const c0 = Math.max(0, Math.min(BOARD_SIZE - RESCUE_SIZE, leftCol));
  const nextBoard = cloneBoard(board);
  const clearedCells: [number, number][] = [];

  for (let dr = 0; dr < RESCUE_SIZE; dr++) {
    for (let dc = 0; dc < RESCUE_SIZE; dc++) {
      if (nextBoard[r0 + dr][c0 + dc] !== null) {
        nextBoard[r0 + dr][c0 + dc] = null;
        clearedCells.push([r0 + dr, c0 + dc]);
      }
    }
  }

  const newTray = generateBlockTray(nextBoard, true);
  return { nextBoard, clearedCells, newTray };
}

/**
 * Computes player level & milestone progress bar percentage from current score.
 */
export function getLevelAndMilestone(score: number): {
  level: number;
  currentMilestoneStart: number;
  nextMilestoneTarget: number;
  progressPct: number;
} {
  const safeScore = Math.max(0, Math.floor(score));
  const step = 500;
  const level = Math.floor(safeScore / step) + 1;
  const currentMilestoneStart = (level - 1) * step;
  const nextMilestoneTarget = level * step;
  const progressPct = Math.min(100, Math.round(((safeScore - currentMilestoneStart) / step) * 100));
  return { level, currentMilestoneStart, nextMilestoneTarget, progressPct };
}

export function getDefaultAchievements(): BlockBlastAchievement[] {
  return [
    {
      id: 'first_blast',
      title: 'First Line Clear',
      description: 'Clear your first full row or column',
      target: 1,
      progress: 0,
      unlocked: false,
      rewardCoins: 25,
      claimed: false,
    },
    {
      id: 'combo_master',
      title: 'Combo Streak x3',
      description: 'Reach a 3x line-clear combo streak',
      target: 3,
      progress: 0,
      unlocked: false,
      rewardCoins: 60,
      claimed: false,
    },
    {
      id: 'score_1000',
      title: '1,000 Point Club',
      description: 'Score 1,000 points in a single game',
      target: 1000,
      progress: 0,
      unlocked: false,
      rewardCoins: 75,
      claimed: false,
    },
    {
      id: 'score_3000',
      title: 'Block Grandmaster',
      description: 'Score 3,000 points in a single game',
      target: 3000,
      progress: 0,
      unlocked: false,
      rewardCoins: 150,
      claimed: false,
    },
    {
      id: 'lines_25',
      title: '25 Lines Cleared',
      description: 'Clear 25 total rows or columns',
      target: 25,
      progress: 0,
      unlocked: false,
      rewardCoins: 100,
      claimed: false,
    },
  ];
}

export function getDefaultDailyChallenges(): BlockBlastDailyChallenge[] {
  return [
    { id: 'daily_place_15', title: 'Place 15 blocks today', target: 15, progress: 0, rewardCoins: 30, claimed: false },
    { id: 'daily_clear_5', title: 'Clear 5 lines today', target: 5, progress: 0, rewardCoins: 50, claimed: false },
    { id: 'daily_score_800', title: 'Reach 800 score in a run', target: 800, progress: 0, rewardCoins: 75, claimed: false },
  ];
}

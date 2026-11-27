/**
 * ============================================================================
 * CANNON BLAST 3D — 100+ REAL PHYSICS LEVEL CONFIGURATIONS
 * ============================================================================
 * Virtual arena dimensions: 400 x 640 portrait world.
 * Platforms sit cleanly in y = 140..420; cannon barrel sits at (200, 565).
 * Every level defines physical rigid bodies (blue targets, armored blue blocks,
 * stone pillars/beams, explosive barrels, bonus coin crates) and platforms.
 */

export const ARENA_WIDTH = 400;
export const ARENA_HEIGHT = 640;
export const CANNON_X = 200;
export const CANNON_Y = 562;
export const INITIAL_BALLS_PER_LEVEL = 20;
export const TOTAL_CANNON_LEVELS = 105;

export type BlockKind =
  | 'target_blue'
  | 'armored_blue'
  | 'stone_pillar'
  | 'stone_beam'
  | 'explosive_barrel'
  | 'coin_crate';

export interface LevelBlockSpec {
  id: string;
  kind: BlockKind;
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  isTarget: boolean;
}

export interface LevelPlatformSpec {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  angleDeg?: number;
}

export interface CannonLevelDef {
  levelNumber: number;
  title: string;
  themeColorTop: string;
  themeColorBottom: string;
  startingBalls: number;
  coinReward: number;
  platforms: LevelPlatformSpec[];
  blocks: LevelBlockSpec[];
}

function seededRand(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SKY_PALETTES = [
  { top: '#0F2B6B', bottom: '#2563EB' },
  { top: '#1E1B4B', bottom: '#4338CA' },
  { top: '#0C4A6E', bottom: '#0284C7' },
  { top: '#134E4A', bottom: '#0D9488' },
  { top: '#311042', bottom: '#7E22CE' },
  { top: '#1E293B', bottom: '#475569' },
];

const LEVEL_ARCHETYPES = [
  'Twin Tower Fort',
  'Blue Pyramid',
  'Sky Bridge',
  'Domino Pillars',
  'Armored Bastion',
  'Split Shelf Stack',
  'TNT Citadel',
  'Cascade Ramparts',
  'Glass & Stone Vault',
  'Grand Fortress',
];

export function getCannonLevelDef(levelNumber: number, bonusStartingBalls = 0): CannonLevelDef {
  const lvl = Math.max(1, Math.min(TOTAL_CANNON_LEVELS, Math.floor(levelNumber)));
  const rng = seededRand(lvl * 9973 + 511);
  const patternIndex = (lvl - 1) % 10;
  const palette = SKY_PALETTES[Math.floor((lvl - 1) / 4) % SKY_PALETTES.length];
  const tierFactor = Math.floor((lvl - 1) / 15); // 0..6

  const blocks: LevelBlockSpec[] = [];
  const platforms: LevelPlatformSpec[] = [];
  let seq = 0;

  const pushBlock = (
    kind: BlockKind,
    x: number,
    y: number,
    w: number,
    h: number
  ) => {
    const isTarget = kind === 'target_blue' || kind === 'armored_blue';
    const hp =
      kind === 'armored_blue'
        ? Math.min(4, 2 + Math.floor(tierFactor / 2))
        : kind === 'stone_pillar' || kind === 'stone_beam'
        ? 5 + tierFactor
        : 1;
    blocks.push({
      id: `b_${lvl}_${seq++}`,
      kind,
      x,
      y,
      w,
      h,
      hp,
      isTarget,
    });
  };

  // Main supporting platform
  if (patternIndex === 5 || patternIndex === 8) {
    // Dual elevated platforms
    platforms.push({ id: 'p_left', x: 112, y: 315, w: 144, h: 18 });
    platforms.push({ id: 'p_right', x: 288, y: 270, w: 144, h: 18 });
  } else if (patternIndex === 2) {
    // High center + lower flank ledges
    platforms.push({ id: 'p_main', x: 200, y: 356, w: 268, h: 18 });
    platforms.push({ id: 'p_top', x: 200, y: 210, w: 136, h: 16 });
  } else {
    platforms.push({ id: 'p_main', x: 200, y: 365, w: 286, h: 20 });
  }

  const pickBlueKind = (probArmored: number): BlockKind =>
    lvl >= 4 && rng() < probArmored ? 'armored_blue' : 'target_blue';

  if (patternIndex === 0) {
    // Twin Tower Fort: 2 stone/blue towers bridged at top
    const floorY = 355;
    [-75, 75].forEach((dx) => {
      pushBlock('stone_pillar', 200 + dx - 22, floorY - 26, 20, 52);
      pushBlock('stone_pillar', 200 + dx + 22, floorY - 26, 20, 52);
      pushBlock('stone_beam', 200 + dx, floorY - 61, 76, 18);
      pushBlock(pickBlueKind(0.25), 200 + dx - 16, floorY - 87, 30, 34);
      pushBlock(pickBlueKind(0.25), 200 + dx + 16, floorY - 87, 30, 34);
      pushBlock('target_blue', 200 + dx, floorY - 121, 32, 32);
    });
    // Center stack
    pushBlock('target_blue', 200, floorY - 18, 34, 34);
    if (lvl >= 3) {
      pushBlock('explosive_barrel', 200, floorY - 52, 28, 32);
    } else {
      pushBlock('target_blue', 200, floorY - 52, 32, 32);
    }
  } else if (patternIndex === 1) {
    // Pyramid Stack of 3D Blue Blocks
    const floorY = 355;
    const rows = Math.min(5, 3 + Math.floor(lvl / 20));
    for (let r = 0; r < rows; r++) {
      const cols = rows - r;
      const y = floorY - 18 - r * 36;
      for (let c = 0; c < cols; c++) {
        const x = 200 + (c - (cols - 1) / 2) * 38;
        const isCore = r === 1 && cols >= 3 && c === 1 && lvl >= 5;
        pushBlock(
          isCore ? 'explosive_barrel' : pickBlueKind(r === 0 ? 0.35 : 0.2),
          x,
          y,
          34,
          34
        );
      }
    }
    if (lvl >= 6) pushBlock('coin_crate', 200, floorY - 18 - rows * 36, 28, 28);
  } else if (patternIndex === 2) {
    // Sky Bridge (Dual level)
    [-85, 0, 85].forEach((dx, i) => {
      pushBlock('stone_pillar', 200 + dx, 321, 22, 48);
      pushBlock(pickBlueKind(0.3), 200 + dx, 280, 34, 32);
      if (i === 1 && lvl >= 5) {
        pushBlock('coin_crate', 200, 248, 28, 28);
      }
    });
    // Upper shelf blocks
    [-38, 0, 38].forEach((dx, idx) => {
      pushBlock(idx === 1 ? 'armored_blue' : 'target_blue', 200 + dx, 184, 32, 34);
      pushBlock('target_blue', 200 + dx, 148, 30, 32);
    });
  } else if (patternIndex === 3) {
    // Domino Pillars that topple into one another
    const floorY = 355;
    for (let i = -3; i <= 3; i++) {
      const x = 200 + i * 36;
      pushBlock(pickBlueKind(0.22), x, floorY - 26, 22, 52);
      if (Math.abs(i) % 2 === 1) {
        pushBlock('target_blue', x, floorY - 68, 28, 30);
      }
    }
    if (lvl >= 5) pushBlock('explosive_barrel', 200, floorY - 68, 28, 30);
  } else if (patternIndex === 4) {
    // Armored Bastion (Stone front wall protecting tall inner blue core)
    const floorY = 355;
    pushBlock('stone_pillar', 115, floorY - 28, 22, 56);
    pushBlock('stone_pillar', 285, floorY - 28, 22, 56);
    pushBlock('stone_beam', 200, floorY - 65, 198, 18);
    [-54, -18, 18, 54].forEach((dx) => {
      pushBlock(pickBlueKind(0.4), 200 + dx, floorY - 19, 32, 34);
    });
    [-36, 0, 36].forEach((dx, i) => {
      pushBlock(i === 1 && lvl >= 6 ? 'explosive_barrel' : 'target_blue', 200 + dx, floorY - 92, 32, 34);
    });
    pushBlock('armored_blue', 200, floorY - 128, 36, 36);
  } else if (patternIndex === 5 || patternIndex === 8) {
    // Split Elevated Shelves
    [
      { cx: 112, cy: 306 },
      { cx: 288, cy: 261 },
    ].forEach((shelf, sIdx) => {
      pushBlock(pickBlueKind(0.3), shelf.cx - 34, shelf.cy - 18, 30, 34);
      pushBlock(pickBlueKind(0.3), shelf.cx, shelf.cy - 18, 30, 34);
      pushBlock(pickBlueKind(0.3), shelf.cx + 34, shelf.cy - 18, 30, 34);
      pushBlock(sIdx === 1 && lvl >= 7 ? 'explosive_barrel' : 'target_blue', shelf.cx - 17, shelf.cy - 54, 30, 34);
      pushBlock('target_blue', shelf.cx + 17, shelf.cy - 54, 30, 34);
      pushBlock('target_blue', shelf.cx, shelf.cy - 89, 30, 32);
    });
  } else if (patternIndex === 6) {
    // TNT Citadel
    const floorY = 355;
    [-70, 0, 70].forEach((dx, idx) => {
      pushBlock('target_blue', 200 + dx - 18, floorY - 18, 32, 34);
      pushBlock(idx === 1 ? 'explosive_barrel' : 'target_blue', 200 + dx + 18, floorY - 18, 30, 34);
      pushBlock('stone_beam', 200 + dx, floorY - 44, 68, 16);
      pushBlock(pickBlueKind(0.35), 200 + dx, floorY - 70, 34, 34);
    });
    pushBlock('coin_crate', 200, floorY - 104, 30, 30);
  } else {
    // Stacked Cascade Towers (patterns 7 & 9)
    const floorY = 355;
    for (let col = -2; col <= 2; col++) {
      const cx = 200 + col * 46;
      const stackH = 3 - Math.abs(col) + 1;
      for (let hIdx = 0; hIdx < stackH; hIdx++) {
        const y = floorY - 18 - hIdx * 36;
        const kind: BlockKind =
          hIdx === 0 && Math.abs(col) === 2
            ? 'stone_pillar'
            : hIdx === 1 && col === 0 && lvl >= 5
            ? 'explosive_barrel'
            : pickBlueKind(0.3);
        pushBlock(kind, cx, y, 34, 34);
      }
    }
  }

  return {
    levelNumber: lvl,
    title: `${LEVEL_ARCHETYPES[patternIndex]}`,
    themeColorTop: palette.top,
    themeColorBottom: palette.bottom,
    startingBalls: INITIAL_BALLS_PER_LEVEL + bonusStartingBalls,
    coinReward: 25 + Math.floor(lvl / 5) * 5,
    platforms,
    blocks,
  };
}

import type { BallSpec, CandyLevelData, FloatingIslandSpec, GateSpec } from './types';

export const TRACK_WIDTH = 6.2;
export const TRACK_HALF_WIDTH = TRACK_WIDTH / 2;

function seededRand(seed: number): () => number {
  let s = (seed * 1664525 + 1013904223) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Generates a playable 3D track matching the exact layout & visual density of the reference image:
 * - Dense red candy ball carpet running straight up the center toward the treasure chest
 * - Left side lined with Blue +1 scroll-framed gates
 * - Right side featuring Green +10 gate(s) near the start and golden Yellow +50 gates leading up to the chest
 * - Floating grassy islands with cartoon trees flanking both sides of the purple sky track
 */
export function buildCandyLevelData(level: number): CandyLevelData {
  const safeLevel = Math.max(1, Math.floor(level));
  const rand = seededRand(safeLevel * 7919 + 42);

  // Escalate length & speed gently per level while keeping every level snappy & fun
  const trackLength = Math.min(118, 72 + (safeLevel - 1) * 8);
  const runSpeed = Math.min(14.5, 9.6 + (safeLevel - 1) * 0.65);

  // 1. Side Number Gates (exact visual & color hierarchy from reference image)
  const gates: GateSpec[] = [];
  const leftGateCount = Math.min(8, 6 + Math.floor((safeLevel - 1) / 2));
  const leftStep = (trackLength - 18) / leftGateCount;
  for (let i = 0; i < leftGateCount; i++) {
    const z = -(10 + i * leftStep);
    gates.push({
      id: `g_blue_${safeLevel}_${i}`,
      kind: 'blue_1',
      value: 1,
      side: 'left',
      x: -TRACK_HALF_WIDTH + 0.92,
      z,
      width: 1.78,
      triggered: false,
    });
  }

  // Right side: Green +10 gate(s) near the foreground, Yellow +50 gates ascending toward chest
  const rightGateCount = Math.min(6, 5 + Math.floor((safeLevel - 1) / 3));
  const rightStep = (trackLength - 22) / rightGateCount;
  const greenCount = safeLevel >= 3 ? 2 : 1;
  for (let i = 0; i < rightGateCount; i++) {
    const isGreen = i < greenCount;
    const z = -(13 + i * rightStep);
    gates.push({
      id: `g_right_${safeLevel}_${i}`,
      kind: isGreen ? 'green_10' : 'gold_50',
      value: isGreen ? 10 : 50,
      side: 'right',
      x: TRACK_HALF_WIDTH - 0.92,
      z,
      width: 1.78,
      triggered: false,
    });
  }

  // 2. Dense central red candy ball carpet (matching reference pathway)
  const balls: BallSpec[] = [];
  const ballRadius = 0.24;
  let ballIdx = 0;
  // Start carpet right in front of player (z = -3.8) up to just before the finish chest
  const carpetStart = -3.8;
  const carpetEnd = -(trackLength - 3.6);
  const rowStep = 0.68;

  for (let z = carpetStart; z >= carpetEnd; z -= rowStep) {
    const distFromStart = Math.abs(z - carpetStart);
    // Scattered lead-in right in front of player, then dense packed carpet like reference
    const denseFactor = Math.min(1, distFromStart / 6.5);
    const cols = denseFactor < 0.35 ? 3 : denseFactor < 0.7 ? 5 : 6;
    const spreadWidth = denseFactor < 0.35 ? 2.1 : denseFactor < 0.7 ? 2.8 : 3.25;

    for (let c = 0; c < cols; c++) {
      if (balls.length >= 430) break;
      // Sparse scatter near the very front, dense solid carpet behind it
      if (denseFactor < 0.35 && rand() < 0.35) continue;

      const t = c / (cols - 1);
      const jitterX = (rand() - 0.5) * 0.28;
      const jitterZ = (rand() - 0.5) * 0.24;
      const bx = (t - 0.5) * spreadWidth + jitterX;
      const bz = z + jitterZ;

      balls.push({
        index: ballIdx++,
        x: bx,
        y: ballRadius,
        z: bz,
        radius: ballRadius * (0.94 + rand() * 0.14),
        collected: false,
        collectAnim: 0,
        originX: bx,
        originZ: bz,
      });
    }
  }

  // 3. Floating grassy sky islands flanking both sides (matching reference perspective)
  const islands: FloatingIslandSpec[] = [];
  const islandPairs = 5;
  for (let i = 0; i < islandPairs; i++) {
    const z = -(18 + i * (trackLength / islandPairs) + rand() * 6);
    islands.push({
      x: -(9.5 + rand() * 6.5),
      y: -1.8 + rand() * 4.8 + i * 0.4,
      z,
      scale: 0.9 + rand() * 0.55,
      hasTree: true,
      bobPhase: rand() * Math.PI * 2,
    });
    islands.push({
      x: 9.5 + rand() * 6.5,
      y: -1.2 + rand() * 4.8 + i * 0.4,
      z: z - 4,
      scale: 0.95 + rand() * 0.55,
      hasTree: true,
      bobPhase: rand() * Math.PI * 2,
    });
  }

  return {
    level: safeLevel,
    trackLength,
    trackWidth: TRACK_WIDTH,
    runSpeed,
    gates,
    balls,
    islands,
    chestBonusCoins: 250 + safeLevel * 50,
    chestDiamonds: 4 + Math.min(12, Math.floor(safeLevel * 1.5)),
  };
}

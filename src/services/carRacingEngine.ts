/**
 * ============================================================================
 * JOYEARN CAR RACING — COASTAL NITRO PHYSICS & TRACK SIMULATION ENGINE
 * ============================================================================
 * Pure deterministic TypeScript racing simulation:
 * - 6 racers matching exact reference leaderboard:
 *   TurboMax, SpeedRider, You, RacerPro, NitroKing, FastLane
 * - True pseudo-3D segmented coastal circuit with right-hand coastal bends,
 *   S-curves, elevation hills, and checkered JoyEarn Car Racing gantry
 * - Responsive steering, acceleration, braking, Nitro boost, drift physics,
 *   tire smoke & boost sparks, barrier & rival collisions, and real lap tracking
 */

export interface RacingLevelConfig {
  level: number;
  name: string;
  laps: number;
  lapLengthMeters: number;
  targetPosition: number;
  rivalPaceScale: number;
  curveIntensity: number;
}

export const CAR_RACING_LEVELS: RacingLevelConfig[] = [
  { level: 0, name: 'Coastal Qualifier', laps: 2, lapLengthMeters: 780, targetPosition: 3, rivalPaceScale: 0.88, curveIntensity: 1.0 },
  { level: 1, name: 'Sunset Bay Sprint', laps: 2, lapLengthMeters: 860, targetPosition: 3, rivalPaceScale: 0.93, curveIntensity: 1.08 },
  { level: 2, name: 'Palm Promenade', laps: 2, lapLengthMeters: 940, targetPosition: 3, rivalPaceScale: 0.97, curveIntensity: 1.15 },
  { level: 3, name: 'Harbor Chevron Run', laps: 2, lapLengthMeters: 1020, targetPosition: 3, rivalPaceScale: 1.0, curveIntensity: 1.2 },
  { level: 4, name: 'Skyline Apex', laps: 2, lapLengthMeters: 1080, targetPosition: 2, rivalPaceScale: 1.03, curveIntensity: 1.25 },
  { level: 5, name: 'Ferris Glow Circuit', laps: 3, lapLengthMeters: 920, targetPosition: 2, rivalPaceScale: 1.05, curveIntensity: 1.3 },
  { level: 6, name: 'Neon Nitro Mile', laps: 3, lapLengthMeters: 980, targetPosition: 2, rivalPaceScale: 1.08, curveIntensity: 1.34 },
  { level: 7, name: 'Twin Flame Cup', laps: 3, lapLengthMeters: 1040, targetPosition: 2, rivalPaceScale: 1.11, curveIntensity: 1.38 },
  { level: 8, name: 'Golden Hour Clash', laps: 3, lapLengthMeters: 1100, targetPosition: 1, rivalPaceScale: 1.13, curveIntensity: 1.42 },
  { level: 9, name: 'JoyEarn Grand Prix', laps: 3, lapLengthMeters: 1200, targetPosition: 1, rivalPaceScale: 1.16, curveIntensity: 1.48 },
];

export interface TrackSegment {
  index: number;
  curve: number; // -1.5 (hard left) to +1.5 (hard right)
  hill: number;  // subtle vertical elevation slope
  hasChevrons: boolean;
}

export interface RaceControlInput {
  steer: number;      // -1 (left) to +1 (right)
  accelerate: boolean;
  brake: boolean;
  nitro: boolean;
}

export interface RivalCar {
  id: string;
  name: string;
  color: string;
  accentColor: string;
  hasSpoiler: boolean;
  plateLabel: string;
  x: number;          // -0.82 to +0.82 normalized road lateral position
  targetX: number;
  distance: number;   // total meters along race
  speedKmh: number;
  baseSpeedKmh: number;
  laneChangeTimer: number;
  wheelPhase: number;
}

export interface SmokeParticle {
  x: number;          // screen-relative lateral or world offset
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  kind: 'smoke' | 'spark' | 'nitro_spark';
}

export interface LeaderboardEntry {
  rank: number;
  id: string;
  name: string;
  isPlayer: boolean;
  distance: number;
}

export type RaceStatus = 'racing' | 'paused' | 'finished';

export interface CarRaceState {
  levelConfig: RacingLevelConfig;
  status: RaceStatus;
  segments: TrackSegment[];
  segmentLengthMeters: number;
  player: {
    x: number;            // -0.92 .. +0.92 normalized road width
    distance: number;     // meters traveled
    speedKmh: number;     // 0 .. 315 km/h
    steerInput: number;   // smoothed -1 .. +1
    bodyRoll: number;     // chassis lean angle (rad)
    driftAngle: number;   // rear slip visual yaw (rad)
    isDrifting: boolean;
    driftPointsTick: number;
    nitroFuel: number;    // 0 .. 100
    isNitroActive: boolean;
    nitroPointsTick: number;
    wheelPhase: number;
    bumpShake: number;
    collisionCooldownSec: number;
  };
  rivals: RivalCar[];
  leaderboard: LeaderboardEntry[];
  position: number;       // 1..6
  currentLap: number;     // 1..laps
  raceTimeMs: number;
  elapsedSec: number;
  driftFlashSec: number;
  nitroFlashSec: number;
  lastDriftGain: number;
  lastNitroGain: number;
  particles: SmokeParticle[];
  passedLevel: boolean;
  finishPosition: number;
  finishTimeMs: number;
}

const SEGMENT_LENGTH_METERS = 10;

/**
 * Shared track & car geometry constants (single source of truth for physics & renderer).
 * Normalized lateral space maps directly onto painted road width via `row.halfW * ROAD_USABLE_HALF_WIDTH_RATIO`.
 * Painted dashed lane dividers sit at -0.34 and +0.34, forming 3 clean lanes.
 */
export const ROAD_USABLE_HALF_WIDTH_RATIO = 0.85;
export const CAR_LANES: readonly number[] = [-0.62, 0.0, 0.62];
// Single source of truth for identical visual & collision dimensions across player and all opponents
export const UNIFORM_VEHICLE_BASE_WIDTH = 160;
export const UNIFORM_VEHICLE_BASE_HEIGHT = 76;
export const UNIFORM_VEHICLE_COLLISION_WIDTH_NORM = 0.46;
export const UNIFORM_VEHICLE_LENGTH_METERS = 10.5;
export const RIVAL_RENDER_WIDTH_NORM = UNIFORM_VEHICLE_COLLISION_WIDTH_NORM;
export const RIVAL_MAX_ABS_X = 0.78;
export const PLAYER_MAX_ABS_X = 0.89;
export const RIVAL_MIN_LATERAL_GAP = UNIFORM_VEHICLE_COLLISION_WIDTH_NORM;
export const PLAYER_RIVAL_MIN_LATERAL_GAP = UNIFORM_VEHICLE_COLLISION_WIDTH_NORM;
export const MIN_CAR_LONGITUDINAL_GAP_METERS = 14.0;
export const HARD_CAR_LONGITUDINAL_GAP_METERS = UNIFORM_VEHICLE_LENGTH_METERS;
export const LANE_CHANGE_CLEAR_LONGITUDINAL_METERS = 22.0;
export const LANE_CHANGE_CLEAR_LATERAL_GAP = 0.50;
export const RIVAL_LOOKAHEAD_METERS = 30.0;

export function getLevelConfig(level: number): RacingLevelConfig {
  const idx = Math.max(0, Math.min(CAR_RACING_LEVELS.length - 1, Math.floor(level)));
  return CAR_RACING_LEVELS[idx];
}

export function buildCoastalTrackSegments(config: RacingLevelConfig): TrackSegment[] {
  const count = Math.round(config.lapLengthMeters / SEGMENT_LENGTH_METERS);
  const segs: TrackSegment[] = [];
  const scale = config.curveIntensity;

  for (let i = 0; i < count; i++) {
    const t = i / count;
    let curve = 0;
    let hill = 0;

    // Opening sweeping right-hand coastal bend matching reference image
    if (t < 0.24) {
      curve = Math.sin((t / 0.24) * Math.PI) * 0.85 * scale;
      hill = 0.04;
    } else if (t < 0.42) {
      // Waterfront straight + gentle chicane
      curve = Math.sin(((t - 0.24) / 0.18) * Math.PI * 2) * 0.45 * scale;
      hill = -0.03;
    } else if (t < 0.68) {
      // Sweeping left harbor turn
      curve = -Math.sin(((t - 0.42) / 0.26) * Math.PI) * 1.05 * scale;
      hill = 0.06;
    } else if (t < 0.86) {
      // Skyline S-bend back toward coastline
      curve = Math.sin(((t - 0.68) / 0.18) * Math.PI) * 0.9 * scale;
      hill = -0.05;
    } else {
      // Final sprint straight under the JoyEarn Car Racing gantry
      curve = 0.18 * scale * Math.sin(((t - 0.86) / 0.14) * Math.PI);
      hill = 0;
    }

    segs.push({
      index: i,
      curve,
      hill,
      hasChevrons: Math.abs(curve) > 0.36,
    });
  }
  return segs;
}

export function sampleTrackAt(segments: TrackSegment[], distanceMeters: number): {
  segmentIndex: number;
  fraction: number;
  curve: number;
  hill: number;
  hasChevrons: boolean;
} {
  const len = segments.length;
  const totalMeters = len * SEGMENT_LENGTH_METERS;
  const wrapped = ((distanceMeters % totalMeters) + totalMeters) % totalMeters;
  const exactIdx = wrapped / SEGMENT_LENGTH_METERS;
  const i0 = Math.floor(exactIdx) % len;
  const i1 = (i0 + 1) % len;
  const frac = exactIdx - Math.floor(exactIdx);
  const s0 = segments[i0];
  const s1 = segments[i1];
  return {
    segmentIndex: i0,
    fraction: frac,
    curve: s0.curve + (s1.curve - s0.curve) * frac,
    hill: s0.hill + (s1.hill - s0.hill) * frac,
    hasChevrons: s0.hasChevrons || s1.hasChevrons,
  };
}

function buildLeaderboard(playerDist: number, rivals: RivalCar[]): LeaderboardEntry[] {
  const entries: Array<{ id: string; name: string; isPlayer: boolean; distance: number }> = [
    { id: 'you', name: 'You', isPlayer: true, distance: playerDist },
    ...rivals.map((r) => ({ id: r.id, name: r.name, isPlayer: false, distance: r.distance })),
  ];
  entries.sort((a, b) => b.distance - a.distance);
  return entries.map((e, idx) => ({
    rank: idx + 1,
    id: e.id,
    name: e.name,
    isPlayer: e.isPlayer,
    distance: e.distance,
  }));
}

export function createInitialCarRaceState(levelIndex: number): CarRaceState {
  const levelConfig = getLevelConfig(levelIndex);
  const segments = buildCoastalTrackSegments(levelConfig);
  const p = levelConfig.rivalPaceScale;

  // Exact visual & leaderboard lineup matching reference image:
  // 1 TurboMax, 2 SpeedRider, 3 You (red), 4 RacerPro, 5 NitroKing, 6 FastLane
  // Starting positions cleanly separated across 3 lanes with >= 14m longitudinal gap:
  // 1 TurboMax, 2 SpeedRider, 3 You (red), 4 RacerPro, 5 NitroKing, 6 FastLane
  const rivals: RivalCar[] = [
    {
      id: 'turbomax',
      name: 'TurboMax',
      color: '#2563eb', // Electric Blue right-ahead coupe
      accentColor: '#38bdf8',
      hasSpoiler: true,
      plateLabel: 'TURBO',
      x: 0.62,
      targetX: 0.62,
      distance: 112,
      speedKmh: 162 * p,
      baseSpeedKmh: 194 * p,
      laneChangeTimer: 2.1,
      wheelPhase: 0,
    },
    {
      id: 'speedrider',
      name: 'SpeedRider',
      color: '#facc15', // Yellow GT coupe on left-ahead lane
      accentColor: '#111827',
      hasSpoiler: true,
      plateLabel: 'SPEED',
      x: -0.62,
      targetX: -0.62,
      distance: 84,
      speedKmh: 158 * p,
      baseSpeedKmh: 186 * p,
      laneChangeTimer: 1.6,
      wheelPhase: 0.5,
    },
    {
      id: 'racerpro',
      name: 'RacerPro',
      color: '#94a3b8', // Silver/Champagne coupe
      accentColor: '#d4a359',
      hasSpoiler: false,
      plateLabel: 'RACER',
      x: -0.62,
      targetX: -0.62,
      distance: 32,
      speedKmh: 152 * p,
      baseSpeedKmh: 180 * p,
      laneChangeTimer: 2.5,
      wheelPhase: 1.1,
    },
    {
      id: 'nitroking',
      name: 'NitroKing',
      color: '#10b981', // Emerald coastal GT
      accentColor: '#ecfdf5',
      hasSpoiler: true,
      plateLabel: 'NITRO',
      x: 0.62,
      targetX: 0.62,
      distance: 18,
      speedKmh: 140 * p,
      baseSpeedKmh: 173 * p,
      laneChangeTimer: 1.9,
      wheelPhase: 1.8,
    },
    {
      id: 'fastlane',
      name: 'FastLane',
      color: '#f97316', // Sunset Orange GT
      accentColor: '#fff7ed',
      hasSpoiler: false,
      plateLabel: 'FAST',
      x: 0.0,
      targetX: 0.0,
      distance: 4,
      speedKmh: 136 * p,
      baseSpeedKmh: 168 * p,
      laneChangeTimer: 2.8,
      wheelPhase: 2.3,
    },
  ];

  // Player starts between SpeedRider (2nd) and RacerPro (4th) -> POS 3/6!
  const playerDist = 48;
  const leaderboard = buildLeaderboard(playerDist, rivals);
  const playerPos = leaderboard.find((l) => l.isPlayer)?.rank || 3;

  return {
    levelConfig,
    status: 'racing',
    segments,
    segmentLengthMeters: SEGMENT_LENGTH_METERS,
    player: {
      x: 0.0,
      distance: playerDist,
      speedKmh: 142,
      steerInput: 0,
      bodyRoll: 0,
      driftAngle: 0,
      isDrifting: false,
      driftPointsTick: 0,
      nitroFuel: 68,
      isNitroActive: false,
      nitroPointsTick: 0,
      wheelPhase: 0,
      bumpShake: 0,
      collisionCooldownSec: 0,
    },
    rivals,
    leaderboard,
    position: playerPos,
    currentLap: 1,
    raceTimeMs: 0,
    elapsedSec: 0,
    driftFlashSec: 0.9,
    nitroFlashSec: 0.9,
    lastDriftGain: 50,
    lastNitroGain: 20,
    particles: [],
    passedLevel: false,
    finishPosition: 6,
    finishTimeMs: 0,
  };
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

interface TrafficActor {
  distance: number;
  x: number;
  speedKmh: number;
}

function isLaneClear(
  candidateX: number,
  currentX: number,
  selfDist: number,
  others: TrafficActor[],
  longitudinalClearance = LANE_CHANGE_CLEAR_LONGITUDINAL_METERS,
  lateralClearance = LANE_CHANGE_CLEAR_LATERAL_GAP
): boolean {
  const minSweepX = Math.min(currentX, candidateX) - 0.08;
  const maxSweepX = Math.max(currentX, candidateX) + 0.08;
  for (let i = 0; i < others.length; i++) {
    const other = others[i];
    const absDz = Math.abs(other.distance - selfDist);
    // Reject if target lane is occupied anywhere in safety envelope
    if (absDz < longitudinalClearance && Math.abs(other.x - candidateX) < lateralClearance) {
      return false;
    }
    // Reject if another car is right beside us inside the swept lateral transition path
    if (absDz < HARD_CAR_LONGITUDINAL_GAP_METERS && other.x >= minSweepX && other.x <= maxSweepX) {
      return false;
    }
  }
  return true;
}

function separatePairLaterally(
  aX: number,
  aMin: number,
  aMax: number,
  bX: number,
  bMin: number,
  bMax: number,
  minGap: number,
  aWeight = 0.5
): [number, number, boolean] {
  const dx = bX - aX;
  const absDx = Math.abs(dx);
  if (absDx >= minGap) return [aX, bX, true];

  const need = minGap - absDx;
  const dir = dx === 0 ? (aX >= 0 ? -1 : 1) : Math.sign(dx);
  let nextA = clamp(aX - dir * need * aWeight, aMin, aMax);
  let nextB = clamp(bX + dir * need * (1 - aWeight), bMin, bMax);

  // If one car hits a guardrail, shift remaining separation onto the other car
  const achieved = Math.abs(nextB - nextA);
  if (achieved < minGap) {
    const remain = minGap - achieved;
    nextA = clamp(nextA - dir * remain, aMin, aMax);
    nextB = clamp(nextB + dir * Math.max(0, minGap - Math.abs(nextB - nextA)), bMin, bMax);
  }
  return [nextA, nextB, Math.abs(nextB - nextA) >= minGap - 1e-4];
}

export function stepCarRaceState(
  state: CarRaceState,
  input: RaceControlInput,
  rawDt: number
): CarRaceState {
  if (state.status !== 'racing') return state;
  const dt = Math.min(0.05, Math.max(0.001, rawDt));

  const next: CarRaceState = {
    ...state,
    player: { ...state.player },
    rivals: state.rivals.map((r) => ({ ...r })),
    particles: state.particles.map((p) => ({ ...p })),
  };

  const pl = next.player;
  next.elapsedSec += dt;
  next.raceTimeMs += dt * 1000;
  next.driftFlashSec = Math.max(0, next.driftFlashSec - dt);
  next.nitroFlashSec = Math.max(0, next.nitroFlashSec - dt);
  pl.bumpShake = Math.max(0, pl.bumpShake - dt * 2.6);
  pl.collisionCooldownSec = Math.max(0, pl.collisionCooldownSec - dt);

  // 1. Nitro activation & fuel consumption
  const wantsNitro = input.nitro && pl.nitroFuel > 1.5;
  pl.isNitroActive = wantsNitro;
  if (pl.isNitroActive) {
    pl.nitroFuel = Math.max(0, pl.nitroFuel - dt * 24);
    next.nitroFlashSec = Math.max(next.nitroFlashSec, 0.35);
    pl.nitroPointsTick += dt;
    if (pl.nitroPointsTick >= 0.6) {
      pl.nitroPointsTick = 0;
      next.lastNitroGain = 20;
    }
  } else {
    // Subtle passive trickle recharge when racing cleanly at speed
    if (pl.speedKmh > 120) {
      pl.nitroFuel = Math.min(100, pl.nitroFuel + dt * 2.4);
    }
  }

  // 2. Longitudinal speed physics (km/h)
  const topNormalKmh = 232;
  const topNitroKmh = 308;
  const maxAllowedKmh = pl.isNitroActive ? topNitroKmh : topNormalKmh;

  if (input.brake) {
    pl.speedKmh = Math.max(0, pl.speedKmh - 195 * dt);
  } else if (input.accelerate || pl.isNitroActive) {
    const accelRate = pl.isNitroActive ? 175 : 88;
    const speedRatio = pl.speedKmh / maxAllowedKmh;
    const effectiveAccel = accelRate * Math.max(0.28, 1.15 - speedRatio * 0.72);
    pl.speedKmh = Math.min(maxAllowedKmh, pl.speedKmh + effectiveAccel * dt);
  } else {
    // Coasting aerodynamic + rolling drag slows car down smoothly toward 0
    const drag = 28 + pl.speedKmh * 0.24;
    pl.speedKmh = Math.max(0, pl.speedKmh - drag * dt);
  }

  // Soft speed cap blend when Nitro turns off above normal top speed
  if (!pl.isNitroActive && pl.speedKmh > topNormalKmh) {
    pl.speedKmh = Math.max(topNormalKmh, pl.speedKmh - 42 * dt);
  }

  // 3. Steering, centrifugal drift & lateral road movement
  const targetSteer = clamp(input.steer, -1, 1);
  pl.steerInput += (targetSteer - pl.steerInput) * Math.min(1, dt * 11);

  const trackSample = sampleTrackAt(next.segments, pl.distance);
  const speedNorm = clamp(pl.speedKmh / 220, 0, 1.4);

  // Centrifugal force pushes car outward on curves proportionally to speed^2
  const centrifugal = -trackSample.curve * 0.44 * speedNorm * speedNorm;
  const steerAuthority = (0.35 + speedNorm * 0.95) * 1.42;
  pl.x += (pl.steerInput * steerAuthority + centrifugal) * dt;

  // Drift detection (hard steering at high speed OR braking while cornering)
  const hardTurn = Math.abs(pl.steerInput) > 0.38 && pl.speedKmh > 92;
  const brakeSlide = input.brake && Math.abs(pl.steerInput) > 0.2 && pl.speedKmh > 65;
  pl.isDrifting = hardTurn || brakeSlide;

  if (pl.isDrifting) {
    pl.driftPointsTick += dt;
    pl.nitroFuel = Math.min(100, pl.nitroFuel + dt * 11.5);
    if (pl.driftPointsTick >= 0.45) {
      pl.driftPointsTick = 0;
      next.lastDriftGain = 50;
      next.driftFlashSec = 0.75;
    }
    if (next.particles.length < 48) {
      next.particles.push({
        x: pl.x - 0.14,
        y: 0,
        vx: -pl.steerInput * 0.35 + (Math.random() - 0.5) * 0.18,
        vy: 0.4 + Math.random() * 0.3,
        life: 0.45,
        maxLife: 0.45,
        size: 10 + Math.random() * 8,
        kind: 'smoke',
      });
      next.particles.push({
        x: pl.x + 0.14,
        y: 0,
        vx: -pl.steerInput * 0.35 + (Math.random() - 0.5) * 0.18,
        vy: 0.4 + Math.random() * 0.3,
        life: 0.45,
        maxLife: 0.45,
        size: 10 + Math.random() * 8,
        kind: 'smoke',
      });
    }
  } else {
    pl.driftPointsTick = 0;
  }

  // Visual body roll & drift yaw
  const targetRoll = pl.steerInput * 0.085 * Math.min(1, speedNorm + 0.25);
  const targetDrift = pl.isDrifting ? pl.steerInput * 0.13 : pl.steerInput * 0.04;
  pl.bodyRoll += (targetRoll - pl.bodyRoll) * Math.min(1, dt * 10);
  pl.driftAngle += (targetDrift - pl.driftAngle) * Math.min(1, dt * 10);

  // Nitro spark particles
  if (pl.isNitroActive && next.particles.length < 52) {
    next.particles.push({
      x: pl.x + (Math.random() < 0.5 ? -0.07 : 0.07),
      y: 0.06,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.25 - Math.random() * 0.25,
      life: 0.24,
      maxLife: 0.24,
      size: 4 + Math.random() * 4,
      kind: 'nitro_spark',
    });
  }

  // 4. Advance player distance (m/s = km/h / 3.6)
  const playerMs = pl.speedKmh / 3.6;
  pl.distance += playerMs * dt;
  pl.wheelPhase = (pl.wheelPhase + playerMs * dt * 0.38) % (Math.PI * 2);

  // 5. Road boundary guardrails collision
  if (Math.abs(pl.x) > 0.9) {
    const sign = Math.sign(pl.x);
    pl.x = sign * 0.89;
    if (pl.speedKmh > 55) {
      pl.speedKmh = Math.max(38, pl.speedKmh * 0.82);
      pl.bumpShake = 0.65;
      if (next.particles.length < 56) {
        for (let k = 0; k < 4; k++) {
          next.particles.push({
            x: pl.x + sign * 0.08,
            y: 0.2,
            vx: -sign * (0.25 + Math.random() * 0.35),
            vy: 0.5 + Math.random() * 0.5,
            life: 0.32,
            maxLife: 0.32,
            size: 4,
            kind: 'spark',
          });
        }
      }
    }
  }

  // 6. Rival AI racing simulation (processed front-to-back with spacing & safe lane changes)
  const rivalOrder = next.rivals.map((_, idx) => idx);
  rivalOrder.sort((a, b) => next.rivals[b].distance - next.rivals[a].distance);

  for (let oi = 0; oi < rivalOrder.length; oi++) {
    const i = rivalOrder[oi];
    const r = next.rivals[i];
    const rSample = sampleTrackAt(next.segments, r.distance);
    const curveSlowdown = Math.max(0.84, 1 - Math.abs(rSample.curve) * 0.11);

    // Collect all other vehicles (other rivals + player) for traffic awareness
    const others: TrafficActor[] = [
      { distance: pl.distance, x: pl.x, speedKmh: pl.speedKmh },
    ];
    for (let j = 0; j < next.rivals.length; j++) {
      if (j === i) continue;
      const other = next.rivals[j];
      others.push({ distance: other.distance, x: other.x, speedKmh: other.speedKmh });
    }

    // Subtle rubber-banding keeps pack competitive without collapsing cars together
    const gap = pl.distance - r.distance;
    const catchupBoost = clamp(gap * 0.14, -14, 22);
    let desiredKmh = r.baseSpeedKmh * curveSlowdown + catchupBoost;

    // Detect nearest blocker ahead in current lane (or target lane while merging)
    let blocker: TrafficActor | null = null;
    let blockerDz = Infinity;
    for (let k = 0; k < others.length; k++) {
      const o = others[k];
      const dz = o.distance - r.distance;
      if (dz <= 0 || dz > RIVAL_LOOKAHEAD_METERS) continue;
      const sameCurrent = Math.abs(o.x - r.x) < RIVAL_MIN_LATERAL_GAP;
      const sameTarget = Math.abs(o.x - r.targetX) < RIVAL_MIN_LATERAL_GAP;
      if ((sameCurrent || sameTarget) && dz < blockerDz) {
        blocker = o;
        blockerDz = dz;
      }
    }

    // Cancel an unsafe lane change if target lane became occupied
    if (
      Math.abs(r.targetX - r.x) > 0.08 &&
      !isLaneClear(r.targetX, r.x, r.distance, others, HARD_CAR_LONGITUDINAL_GAP_METERS + 4, RIVAL_MIN_LATERAL_GAP)
    ) {
      let nearestLane = CAR_LANES[0];
      let bestDist = Infinity;
      for (const lane of CAR_LANES) {
        const d = Math.abs(lane - r.x);
        if (d < bestDist) {
          bestDist = d;
          nearestLane = lane;
        }
      }
      r.targetX = nearestLane;
    }

    // Check if a faster player is directly behind in the same lane (yield smoothly if clear)
    const playerClosingBehind =
      pl.distance < r.distance &&
      r.distance - pl.distance < 26 &&
      Math.abs(pl.x - r.x) < PLAYER_RIVAL_MIN_LATERAL_GAP &&
      pl.speedKmh > r.speedKmh + 8;

    r.laneChangeTimer -= dt;
    const needsOvertake =
      blocker !== null &&
      blockerDz < 24 &&
      (r.speedKmh > blocker.speedKmh + 3 || desiredKmh > blocker.speedKmh + 4);

    if (r.laneChangeTimer <= 0 || needsOvertake || playerClosingBehind) {
      const safeLanes = CAR_LANES.filter(
        (lane) =>
          Math.abs(lane - r.x) > 0.12 &&
          isLaneClear(lane, r.x, r.distance, others)
      );
      if (safeLanes.length > 0) {
        // Choose closest unobstructed lane deterministically so transitions stay smooth
        safeLanes.sort((a, b) => Math.abs(a - r.x) - Math.abs(b - r.x));
        if (needsOvertake || playerClosingBehind) {
          r.targetX = safeLanes[0];
          r.laneChangeTimer = 1.4;
        } else {
          const pick = safeLanes[(Math.floor(next.elapsedSec * 2) + i) % safeLanes.length];
          r.targetX = pick;
          r.laneChangeTimer = 1.9 + ((i * 7 + Math.floor(next.elapsedSec)) % 4) * 0.45;
        }
      } else {
        r.laneChangeTimer = needsOvertake ? 0.45 : 0.9;
      }
    }

    // Following-distance speed control prevents rear-end stacking into blocker
    if (blocker !== null) {
      if (blockerDz <= MIN_CAR_LONGITUDINAL_GAP_METERS + 2.0) {
        desiredKmh = Math.min(desiredKmh, Math.max(40, blocker.speedKmh - 6));
      } else {
        const blend = (blockerDz - (MIN_CAR_LONGITUDINAL_GAP_METERS + 2.0)) /
          Math.max(1, RIVAL_LOOKAHEAD_METERS - (MIN_CAR_LONGITUDINAL_GAP_METERS + 2.0));
        const safeCap = blocker.speedKmh + (desiredKmh - blocker.speedKmh) * clamp(blend, 0, 1);
        desiredKmh = Math.min(desiredKmh, safeCap);
      }
    }

    r.speedKmh += (desiredKmh - r.speedKmh) * Math.min(1, dt * (blocker && blockerDz < MIN_CAR_LONGITUDINAL_GAP_METERS + 4 ? 5.2 : 2.2));
    r.speedKmh = Math.max(35, Math.min(265, r.speedKmh));
    r.distance += (r.speedKmh / 3.6) * dt;
    r.wheelPhase = (r.wheelPhase + (r.speedKmh / 3.6) * dt * 0.38) % (Math.PI * 2);

    const desiredX = r.x + (r.targetX - r.x) * Math.min(1, dt * 2.1);
    let safeNextX = clamp(desiredX, -RIVAL_MAX_ABS_X, RIVAL_MAX_ABS_X);
    for (let k = 0; k < others.length; k++) {
      const o = others[k];
      if (Math.abs(o.distance - r.distance) < HARD_CAR_LONGITUDINAL_GAP_METERS) {
        const minLat = k === 0 ? PLAYER_RIVAL_MIN_LATERAL_GAP : RIVAL_MIN_LATERAL_GAP;
        if (Math.abs(safeNextX - o.x) < minLat && Math.abs(r.x - o.x) >= minLat - 0.02) {
          // Hold safely at lane edge instead of steering sideways into an adjacent car
          safeNextX = r.x;
          break;
        }
      }
    }
    r.x = clamp(safeNextX, -RIVAL_MAX_ABS_X, RIVAL_MAX_ABS_X);
  }

  // 7. Deterministic multi-iteration separation solver (rival-vs-rival AND player-vs-rival)
  let playerCollidedThisStep = false;
  let playerCollisionDz = 0;
  let playerCollisionRival: RivalCar | null = null;

  for (let iter = 0; iter < 3; iter++) {
    // 7a. Rival vs Rival separation (front-to-back order)
    rivalOrder.sort((a, b) => next.rivals[b].distance - next.rivals[a].distance);
    for (let aIdx = 0; aIdx < rivalOrder.length; aIdx++) {
      const front = next.rivals[rivalOrder[aIdx]];
      for (let bIdx = aIdx + 1; bIdx < rivalOrder.length; bIdx++) {
        const back = next.rivals[rivalOrder[bIdx]];
        const dz = front.distance - back.distance;
        const absDx = Math.abs(back.x - front.x);
        if (dz < HARD_CAR_LONGITUDINAL_GAP_METERS && absDx < RIVAL_MIN_LATERAL_GAP) {
          const preferLateral = dz <= 3.5 || (RIVAL_MIN_LATERAL_GAP - absDx) < 0.16;
          let resolved = false;
          if (preferLateral) {
            const [fx, bx, ok] = separatePairLaterally(
              front.x, -RIVAL_MAX_ABS_X, RIVAL_MAX_ABS_X,
              back.x, -RIVAL_MAX_ABS_X, RIVAL_MAX_ABS_X,
              RIVAL_MIN_LATERAL_GAP,
              0.5
            );
            if (ok) {
              front.x = fx;
              back.x = bx;
              resolved = true;
            }
          }
          if (!resolved) {
            back.distance = front.distance - HARD_CAR_LONGITUDINAL_GAP_METERS;
            back.speedKmh = Math.min(back.speedKmh, Math.max(35, front.speedKmh - 1));
          }
        }
      }
    }

    // 7b. Player vs Rival solid collision & separation
    for (let i = 0; i < next.rivals.length; i++) {
      const r = next.rivals[i];
      const dz = r.distance - pl.distance;
      const absDz = Math.abs(dz);
      const absDx = Math.abs(r.x - pl.x);
      if (absDz < HARD_CAR_LONGITUDINAL_GAP_METERS && absDx < PLAYER_RIVAL_MIN_LATERAL_GAP) {
        if (!playerCollidedThisStep) {
          playerCollidedThisStep = true;
          playerCollisionDz = dz;
          playerCollisionRival = r;
        }

        const preferLateral = absDz <= 3.5 || absDx >= 0.30;
        let resolved = false;
        if (preferLateral) {
          const [px, rx, ok] = separatePairLaterally(
            pl.x, -PLAYER_MAX_ABS_X, PLAYER_MAX_ABS_X,
            r.x, -RIVAL_MAX_ABS_X, RIVAL_MAX_ABS_X,
            PLAYER_RIVAL_MIN_LATERAL_GAP,
            0.55
          );
          if (ok) {
            pl.x = px;
            r.x = rx;
            resolved = true;
          }
        }
        if (!resolved) {
          if (dz >= 0) {
            // Player ran into rival ahead — cap player behind rival bumper
            pl.distance = Math.max(0, r.distance - HARD_CAR_LONGITUDINAL_GAP_METERS);
          } else {
            // Rival caught player from behind — keep rival behind player bumper
            r.distance = pl.distance - HARD_CAR_LONGITUDINAL_GAP_METERS;
            r.speedKmh = Math.min(r.speedKmh, Math.max(35, pl.speedKmh));
          }
        }
      }
    }
  }

  // 7c. Guaranteed final all-vehicle non-overlap invariant (strict front-to-back longitudinal fallback)
  pl.x = clamp(Number.isFinite(pl.x) ? pl.x : 0, -PLAYER_MAX_ABS_X, PLAYER_MAX_ABS_X);
  for (let i = 0; i < next.rivals.length; i++) {
    next.rivals[i].x = clamp(Number.isFinite(next.rivals[i].x) ? next.rivals[i].x : 0, -RIVAL_MAX_ABS_X, RIVAL_MAX_ABS_X);
  }
  const allActors: Array<{ isPlayer: boolean; rivalIdx: number }> = [
    { isPlayer: true, rivalIdx: -1 },
    ...next.rivals.map((_, idx) => ({ isPlayer: false, rivalIdx: idx })),
  ];
  const getDist = (a: { isPlayer: boolean; rivalIdx: number }) =>
    a.isPlayer ? pl.distance : next.rivals[a.rivalIdx].distance;
  const getX = (a: { isPlayer: boolean; rivalIdx: number }) =>
    a.isPlayer ? pl.x : next.rivals[a.rivalIdx].x;
  allActors.sort((a, b) => getDist(b) - getDist(a));

  for (let aIdx = 0; aIdx < allActors.length; aIdx++) {
    const front = allActors[aIdx];
    for (let bIdx = aIdx + 1; bIdx < allActors.length; bIdx++) {
      const back = allActors[bIdx];
      const fDist = getDist(front);
      const bDist = getDist(back);
      const minLat = front.isPlayer || back.isPlayer ? PLAYER_RIVAL_MIN_LATERAL_GAP : RIVAL_MIN_LATERAL_GAP;
      if (fDist - bDist < HARD_CAR_LONGITUDINAL_GAP_METERS && Math.abs(getX(back) - getX(front)) < minLat) {
        const targetBackDist = fDist - HARD_CAR_LONGITUDINAL_GAP_METERS;
        if (targetBackDist >= 0) {
          if (back.isPlayer) {
            pl.distance = targetBackDist;
          } else {
            const br = next.rivals[back.rivalIdx];
            br.distance = targetBackDist;
            const frontSpeed = front.isPlayer ? pl.speedKmh : next.rivals[front.rivalIdx].speedKmh;
            br.speedKmh = Math.min(br.speedKmh, Math.max(35, frontSpeed));
          }
        } else {
          const targetFrontDist = bDist + HARD_CAR_LONGITUDINAL_GAP_METERS;
          if (front.isPlayer) {
            pl.distance = targetFrontDist;
          } else {
            next.rivals[front.rivalIdx].distance = targetFrontDist;
          }
        }
      }
    }
  }

  // 7d. Impact response & spark particles (rate-limited by cooldown)
  if (playerCollidedThisStep && playerCollisionRival && pl.collisionCooldownSec <= 0) {
    pl.collisionCooldownSec = 0.45;
    pl.bumpShake = 0.85;
    if (playerCollisionDz > 0 && pl.speedKmh > playerCollisionRival.speedKmh) {
      pl.speedKmh = Math.max(45, Math.min(pl.speedKmh * 0.82, playerCollisionRival.speedKmh + 6));
      playerCollisionRival.speedKmh = Math.min(265, playerCollisionRival.speedKmh + 12);
    } else {
      pl.speedKmh = Math.max(40, pl.speedKmh * 0.92);
    }
    for (let s = 0; s < 5 && next.particles.length < 56; s++) {
      next.particles.push({
        x: (pl.x + playerCollisionRival.x) * 0.5,
        y: 0.24,
        vx: (Math.random() - 0.5) * 0.6,
        vy: 0.3 + Math.random() * 0.6,
        life: 0.3,
        maxLife: 0.3,
        size: 4,
        kind: 'spark',
      });
    }
  }

  // 8. Particle update
  next.particles = next.particles
    .map((p) => ({
      ...p,
      x: p.x + p.vx * dt,
      y: p.y + p.vy * dt,
      life: p.life - dt,
    }))
    .filter((p) => p.life > 0);

  // 9. Leaderboard, Lap & Finish Check
  next.leaderboard = buildLeaderboard(pl.distance, next.rivals);
  next.position = next.leaderboard.find((e) => e.isPlayer)?.rank || 6;

  const totalRaceMeters = next.levelConfig.laps * next.levelConfig.lapLengthMeters;
  next.currentLap = Math.min(
    next.levelConfig.laps,
    Math.max(1, Math.floor(pl.distance / next.levelConfig.lapLengthMeters) + 1)
  );

  if (pl.distance >= totalRaceMeters) {
    next.status = 'finished';
    next.finishPosition = next.position;
    next.finishTimeMs = Math.round(next.raceTimeMs);
    next.passedLevel = next.position <= next.levelConfig.targetPosition;
  }

  return next;
}

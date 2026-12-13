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
  // Starting positions cleanly separate Blue right-ahead, Yellow left-ahead, and Red foreground
  const rivals: RivalCar[] = [
    {
      id: 'turbomax',
      name: 'TurboMax',
      color: '#2563eb', // Electric Blue right-ahead coupe
      accentColor: '#38bdf8',
      hasSpoiler: true,
      plateLabel: 'TURBO',
      x: 0.44,
      targetX: 0.44,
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
      x: -0.58,
      targetX: -0.52,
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
      x: -0.14,
      targetX: -0.14,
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
      x: 0.44,
      targetX: 0.35,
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
      x: -0.46,
      targetX: -0.36,
      distance: 10,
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
      x: 0.02,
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

  // 6. Rival AI racing simulation
  for (let i = 0; i < next.rivals.length; i++) {
    const r = next.rivals[i];
    const rSample = sampleTrackAt(next.segments, r.distance);
    const curveSlowdown = Math.max(0.84, 1 - Math.abs(rSample.curve) * 0.11);

    // Subtle rubber-banding keeps pack competitive without feeling unfair
    const gap = pl.distance - r.distance;
    const catchupBoost = clamp(gap * 0.14, -14, 22);
    const desiredKmh = r.baseSpeedKmh * curveSlowdown + catchupBoost;
    r.speedKmh += (desiredKmh - r.speedKmh) * Math.min(1, dt * 2.2);
    r.distance += (r.speedKmh / 3.6) * dt;
    r.wheelPhase = (r.wheelPhase + (r.speedKmh / 3.6) * dt * 0.38) % (Math.PI * 2);

    r.laneChangeTimer -= dt;
    if (r.laneChangeTimer <= 0) {
      r.laneChangeTimer = 1.6 + ((i * 7 + Math.floor(next.elapsedSec)) % 5) * 0.45;
      const lanes = [-0.56, -0.2, 0.2, 0.56];
      const nextLane = lanes[(Math.floor(next.elapsedSec * 3) + i) % lanes.length];
      r.targetX = nextLane;
    }
    r.x += (r.targetX - r.x) * Math.min(1, dt * 1.8);
    r.x = clamp(r.x, -0.78, 0.78);
  }

  // 7. Player vs Rival collision detection & response
  for (let i = 0; i < next.rivals.length; i++) {
    const r = next.rivals[i];
    const dz = r.distance - pl.distance;
    const dx = r.x - pl.x;
    if (Math.abs(dz) < 7.5 && Math.abs(dx) < 0.33) {
      const pushDir = dx === 0 ? (pl.x > 0 ? -1 : 1) : -Math.sign(dx);
      pl.x = clamp(pl.x + pushDir * 0.08, -0.88, 0.88);
      r.x = clamp(r.x - pushDir * 0.06, -0.82, 0.82);

      if (pl.collisionCooldownSec <= 0) {
        pl.collisionCooldownSec = 0.45;
        pl.bumpShake = 0.85;
        if (dz > 0 && pl.speedKmh > r.speedKmh) {
          pl.speedKmh = Math.max(45, Math.min(pl.speedKmh * 0.8, r.speedKmh + 8));
          r.speedKmh = Math.min(265, r.speedKmh + 14);
        } else {
          pl.speedKmh = Math.max(40, pl.speedKmh * 0.9);
        }
        for (let s = 0; s < 5 && next.particles.length < 56; s++) {
          next.particles.push({
            x: (pl.x + r.x) * 0.5,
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

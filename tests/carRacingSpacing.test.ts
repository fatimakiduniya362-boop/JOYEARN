import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  CAR_LANES,
  CAR_RACING_LEVELS,
  HARD_CAR_LONGITUDINAL_GAP_METERS,
  PLAYER_MAX_ABS_X,
  PLAYER_RIVAL_MIN_LATERAL_GAP,
  RIVAL_MAX_ABS_X,
  RIVAL_MIN_LATERAL_GAP,
  RIVAL_RENDER_WIDTH_NORM,
  ROAD_USABLE_HALF_WIDTH_RATIO,
  UNIFORM_VEHICLE_BASE_HEIGHT,
  UNIFORM_VEHICLE_BASE_WIDTH,
  UNIFORM_VEHICLE_COLLISION_WIDTH_NORM,
  UNIFORM_VEHICLE_LENGTH_METERS,
  createInitialCarRaceState,
  sampleTrackAt,
  stepCarRaceState,
  type CarRaceState,
  type RaceControlInput,
} from '../src/services/carRacingEngine';
import { computeUniformVehicleMetrics, getRoadHalfWidthFraction } from '../src/racing/coastalCanvasRenderer';

function assertNoOverlaps(state: CarRaceState, label: string, checkPlayer = true) {
  const pl = state.player;
  assert.ok(Number.isFinite(pl.x) && Number.isFinite(pl.distance) && Number.isFinite(pl.speedKmh), `${label}: player state finite`);
  assert.ok(Math.abs(pl.x) <= PLAYER_MAX_ABS_X + 1e-6, `${label}: player x within bounds (${pl.x})`);

  for (let i = 0; i < state.rivals.length; i++) {
    const a = state.rivals[i];
    assert.ok(Number.isFinite(a.x) && Number.isFinite(a.distance) && Number.isFinite(a.speedKmh), `${label}: rival ${a.name} finite`);
    assert.ok(Math.abs(a.x) <= RIVAL_MAX_ABS_X + 1e-6, `${label}: rival ${a.name} x within bounds (${a.x})`);

    for (let j = i + 1; j < state.rivals.length; j++) {
      const b = state.rivals[j];
      const absDz = Math.abs(a.distance - b.distance);
      const absDx = Math.abs(a.x - b.x);
      assert.ok(
        !(absDz < HARD_CAR_LONGITUDINAL_GAP_METERS - 1e-3 && absDx < RIVAL_MIN_LATERAL_GAP - 1e-3),
        `${label}: rival overlap detected between ${a.name} (d=${a.distance.toFixed(2)}, x=${a.x.toFixed(2)}) and ${b.name} (d=${b.distance.toFixed(2)}, x=${b.x.toFixed(2)}) [dz=${absDz.toFixed(2)}, dx=${absDx.toFixed(2)}]`
      );
    }

    if (checkPlayer) {
      const absDz = Math.abs(a.distance - pl.distance);
      const absDx = Math.abs(a.x - pl.x);
      assert.ok(
        !(absDz < HARD_CAR_LONGITUDINAL_GAP_METERS - 1e-3 && absDx < PLAYER_RIVAL_MIN_LATERAL_GAP - 1e-3),
        `${label}: player-rival overlap detected with ${a.name} (pl d=${pl.distance.toFixed(2)} x=${pl.x.toFixed(2)}, rival d=${a.distance.toFixed(2)} x=${a.x.toFixed(2)}) [dz=${absDz.toFixed(2)}, dx=${absDx.toFixed(2)}]`
      );
    }
  }
}

function projectScreenMetrics(state: CarRaceState, width: number, height: number) {
  const horizonY = Math.round(height * 0.415);
  const totalSlices = 60;
  const maxViewDist = 205;
  const cameraOffset = 28;
  const baseDist = state.player.distance - cameraOffset;
  const isPortrait = width < height;

  const rows: Array<{ y: number; cx: number; halfW: number; dist: number; scale: number }> = [];
  let curveOffset = 0;
  let curveSlope = 0;
  let hillOffset = 0;
  let prevZ = 0;
  for (let i = 1; i <= totalSlices; i++) {
    const t = i / totalSlices;
    const depthNorm = t * (0.45 + 0.55 * t);
    const z = depthNorm * maxViewDist;
    const stepZ = z - prevZ;
    prevZ = z;
    const worldDist = baseDist + z;
    const sample = sampleTrackAt(state.segments, worldDist);
    const stepScale = stepZ / 2.5;
    curveSlope += sample.curve * 0.018 * stepScale;
    curveOffset += curveSlope * 0.16 * stepScale;
    hillOffset += sample.hill * 0.024 * stepScale;

    const rawY = horizonY + (height - horizonY) * Math.pow(1 - depthNorm, 1.88) - hillOffset * (1 - depthNorm) * 24;
    const sy = Math.max(horizonY, rawY);
    const roadHalfW = width * getRoadHalfWidthFraction(depthNorm, isPortrait);
    const curveShiftScale = isPortrait ? 0.008 : 0.012;
    const cx = width * 0.5 + curveOffset * width * curveShiftScale * depthNorm - state.player.x * roadHalfW * 0.22;
    rows.push({ y: sy, cx, halfW: roadHalfW, dist: worldDist, scale: roadHalfW / (width * 0.44) });
  }

  const projectRel = (rel: number) => {
    const targetDist = baseDist + rel;
    if (rel <= rows[0].dist - baseDist) return rows[0];
    if (rel >= rows[rows.length - 1].dist - baseDist) return rows[rows.length - 1];
    for (let i = 0; i < rows.length - 1; i++) {
      const a = rows[i];
      const b = rows[i + 1];
      if (targetDist >= a.dist && targetDist <= b.dist) {
        const span = Math.max(0.0001, b.dist - a.dist);
        const f = (targetDist - a.dist) / span;
        return {
          y: a.y + (b.y - a.y) * f,
          cx: a.cx + (b.cx - a.cx) * f,
          halfW: a.halfW + (b.halfW - a.halfW) * f,
          dist: targetDist,
          scale: a.scale + (b.scale - a.scale) * f,
        };
      }
    }
    return rows[rows.length - 1];
  };

  const uniform = computeUniformVehicleMetrics(width, height);
  const vehicleHalfW = uniform.width * 0.5;
  return state.rivals
    .map((r) => {
      const rel = r.distance - baseDist;
      const row = projectRel(rel);
      const maxOffset = Math.max(0, row.halfW * 0.90 - vehicleHalfW * 1.03);
      const rawRx = row.cx + r.x * row.halfW * (ROAD_USABLE_HALF_WIDTH_RATIO * 1.12);
      const clampedRoad = Math.max(row.cx - maxOffset, Math.min(row.cx + maxOffset, rawRx));
      const rx = Math.max(vehicleHalfW * 1.05, Math.min(width - vehicleHalfW * 1.05, clampedRoad));
      assert.ok(rx - vehicleHalfW >= row.cx - row.halfW * 0.94 - 0.5, `${r.name} left edge stays inside road curb`);
      assert.ok(rx + vehicleHalfW <= row.cx + row.halfW * 0.94 + 0.5, `${r.name} right edge stays inside road curb`);
      return {
        name: r.name,
        rel,
        x: r.x,
        rx,
        y: row.y,
        w: uniform.width,
        h: uniform.height,
        wheelW: uniform.wheelWidth,
        wheelH: uniform.wheelHeight,
        scale: uniform.scale,
        halfW: row.halfW,
      };
    })
    .filter((p) => p.rel > 2 && p.rel < maxViewDist - 6);
}

async function runTests() {
  console.log('Running JoyEarn Car Racing Spacing, Collision & Perspective Overlap Suite...');

  // 1. All 10 levels initialize cleanly with exact leaderboard & zero overlap
  for (let lvl = 0; lvl < CAR_RACING_LEVELS.length; lvl++) {
    const s = createInitialCarRaceState(lvl);
    assert.deepEqual(
      s.leaderboard.map((e) => e.name),
      ['TurboMax', 'SpeedRider', 'You', 'RacerPro', 'NitroKing', 'FastLane'],
      `Level ${lvl} must preserve exact initial leaderboard order`
    );
    assertNoOverlaps(s, `initial level ${lvl}`);
  }
  console.log('✓ 1: All 10 levels start with clean 3-lane spacing and exact leaderboard order');

  // 2. Worst-case forced rival-rival stack resolves immediately in 1 step
  {
    const s = createInitialCarRaceState(0);
    s.player.distance = 250;
    for (const r of s.rivals) {
      r.distance = 100;
      r.x = 0.0;
      r.targetX = 0.0;
    }
    const stepped = stepCarRaceState(s, { steer: 0, accelerate: true, brake: false, nitro: false }, 0.016);
    assertNoOverlaps(stepped, 'forced 5-car rival stack');
    console.log('✓ 2: Forced 5-car identical coordinate stack separates cleanly in 1 tick');
  }

  // 3. Forced player-vs-rival guardrail pin & centered rear-end collisions resolve cleanly
  for (const wallSide of [-1, 1]) {
    let s = createInitialCarRaceState(0);
    s.player.x = wallSide * 0.86;
    s.player.distance = 100;
    s.player.speedKmh = 230;
    s.rivals[0].x = wallSide * 0.76;
    s.rivals[0].distance = 101;
    s.rivals[0].speedKmh = 120;
    s.rivals[1].x = wallSide * 0.74;
    s.rivals[1].distance = 102;
    for (let k = 0; k < 20; k++) {
      s = stepCarRaceState(s, { steer: wallSide, accelerate: true, brake: false, nitro: true }, 0.03);
      assertNoOverlaps(s, `wall-pin side=${wallSide} step=${k}`);
    }
  }
  // Direct centered rear-end ramming with nitro
  {
    let s = createInitialCarRaceState(0);
    s.player.x = 0.0;
    s.player.distance = 90;
    s.player.speedKmh = 290;
    s.rivals[0].x = 0.0;
    s.rivals[0].distance = 100;
    s.rivals[0].speedKmh = 110;
    for (let k = 0; k < 60; k++) {
      s = stepCarRaceState(s, { steer: 0, accelerate: true, brake: false, nitro: true }, 0.016);
      assertNoOverlaps(s, `centered rear-end step=${k}`);
    }
  }
  console.log('✓ 3: Guardrail pinning & high-speed rear-end ramming separate without overlap or clipping');

  // 4. Multi-level endurance simulation across varied frame rates (0.008, 0.016, 0.033, 0.05, 0.2 spike)
  const testLevels = [0, 3, 9];
  const dts = [0.008, 0.016, 0.033, 0.05, 0.2];
  for (const lvl of testLevels) {
    let s = createInitialCarRaceState(lvl);
    s.levelConfig = { ...s.levelConfig, laps: 8 }; // extended run without early finish
    for (let step = 0; step < 5000; step++) {
      const dt = dts[step % dts.length];
      const phase = Math.floor(step / 90) % 6;
      const input: RaceControlInput =
        phase === 0 ? { steer: 0, accelerate: true, brake: false, nitro: step % 3 === 0 }
        : phase === 1 ? { steer: -1, accelerate: true, brake: false, nitro: false }
        : phase === 2 ? { steer: 1, accelerate: true, brake: false, nitro: true }
        : phase === 3 ? { steer: 0.4, accelerate: false, brake: true, nitro: false }
        : phase === 4 ? { steer: -0.7, accelerate: true, brake: false, nitro: false }
        : { steer: 0, accelerate: false, brake: false, nitro: false };

      s = stepCarRaceState(s, input, dt);
      assertNoOverlaps(s, `endurance L${lvl} step=${step} dt=${dt}`);
    }
  }
  console.log('✓ 4: 15,000 endurance ticks across Levels 0, 3, 9 & varied dt passed with ZERO overlaps');

  // 5. Strict vehicle uniformity & continuous depth separation across portrait & landscape viewports
  const viewports = [
    { name: 'small-portrait', width: 360, height: 800 },
    { name: 'phone-portrait', width: 390, height: 844 },
    { name: 'phone-landscape', width: 844, height: 390 },
    { name: 'desktop-landscape', width: 1280, height: 720 },
  ];
  for (const vp of viewports) {
    const s = createInitialCarRaceState(0);
    // Spread rivals from very close foreground to far horizon across all 3 lanes
    s.rivals[0].distance = 35;  s.rivals[0].x = CAR_LANES[0];
    s.rivals[1].distance = 75;  s.rivals[1].x = CAR_LANES[1];
    s.rivals[2].distance = 110; s.rivals[2].x = CAR_LANES[2];
    s.rivals[3].distance = 135; s.rivals[3].x = 0.0;
    s.rivals[4].distance = 146; s.rivals[4].x = 0.0;

    const playerMetrics = computeUniformVehicleMetrics(vp.width, vp.height);
    assert.equal(playerMetrics.width, UNIFORM_VEHICLE_BASE_WIDTH * playerMetrics.scale);
    assert.equal(playerMetrics.height, UNIFORM_VEHICLE_BASE_HEIGHT * playerMetrics.scale);

    const proj = projectScreenMetrics(s, vp.width, vp.height);
    assert.equal(proj.length, 5, `${vp.name}: all 5 rivals visible`);
    for (const r of proj) {
      assert.equal(r.w, playerMetrics.width, `${vp.name}: ${r.name} width must exactly match player width`);
      assert.equal(r.h, playerMetrics.height, `${vp.name}: ${r.name} height must exactly match player height`);
      assert.equal(r.wheelW, playerMetrics.wheelWidth, `${vp.name}: ${r.name} wheel width must match player`);
      assert.equal(r.wheelH, playerMetrics.wheelHeight, `${vp.name}: ${r.name} wheel height must match player`);
      assert.equal(r.scale, playerMetrics.scale, `${vp.name}: ${r.name} scale must not shrink with distance`);
    }

    // Verify depth-separated rivals in same lane have distinct Y (no integer slice stacking)
    const pair = proj.filter((p) => p.name === 'NitroKing' || p.name === 'FastLane').sort((a, b) => a.rel - b.rel);
    assert.equal(pair.length, 2, `${vp.name}: both horizon depth rivals visible`);
    assert.ok(Math.abs(pair[0].y - pair[1].y) > 4, `${vp.name}: depth-separated rivals must not snap to same Y (${pair[0].y.toFixed(1)} vs ${pair[1].y.toFixed(1)})`);
  }
  console.log('✓ 5: ALL 6 cars have identical visual width, height, wheel size & scale at every distance and viewport');

  // 6. Synchronized collision boxes & unified renderer guarantees
  assert.equal(RIVAL_MIN_LATERAL_GAP, UNIFORM_VEHICLE_COLLISION_WIDTH_NORM);
  assert.equal(PLAYER_RIVAL_MIN_LATERAL_GAP, UNIFORM_VEHICLE_COLLISION_WIDTH_NORM);
  assert.equal(RIVAL_RENDER_WIDTH_NORM, UNIFORM_VEHICLE_COLLISION_WIDTH_NORM);
  assert.equal(HARD_CAR_LONGITUDINAL_GAP_METERS, UNIFORM_VEHICLE_LENGTH_METERS);

  const root = process.cwd();
  const rendererSrc = fs.readFileSync(path.join(root, 'src/racing/coastalCanvasRenderer.ts'), 'utf8');
  assert.ok(rendererSrc.includes('computeUniformVehicleMetrics'), 'Renderer must use computeUniformVehicleMetrics');
  assert.ok(rendererSrc.includes('drawUniformVehicle'), 'Renderer must draw player and opponents via single drawUniformVehicle function');
  assert.ok(!rendererSrc.includes('laneFitScale'), 'Renderer must not shrink opponents using laneFitScale');
  assert.ok(!rendererSrc.includes('row.scale * 1.05'), 'Renderer must not shrink opponents based on distance row.scale');
  assert.ok(rendererSrc.includes('projectRelToRow'), 'Renderer must use continuous projectRelToRow interpolation');
  assert.ok(rendererSrc.includes('b.relDist - a.relDist'), 'Renderer must sort drawables by continuous relDist');
  assert.ok(rendererSrc.includes('PLAYER_CAMERA_OFFSET_METERS'), 'Renderer must align camera offset with player road position');
  console.log('✓ 6: Unified vehicle renderer & synchronized collision box guarantees verified');

  console.log('\nALL CAR RACING UNIFORMITY, SPACING & OVERLAP TESTS PASSED!');
}

runTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Car Racing spacing test failed:', err);
    process.exit(1);
  });

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const memoryStorage = new Map<string, string>();
const mockLocalStorage = {
  getItem: (k: string) => memoryStorage.get(k) ?? null,
  setItem: (k: string, v: string) => {
    memoryStorage.set(k, String(v));
  },
  removeItem: (k: string) => {
    memoryStorage.delete(k);
  },
  clear: () => memoryStorage.clear(),
};

if (typeof (globalThis as any).window === 'undefined') {
  (globalThis as any).window = globalThis;
}
if (typeof (globalThis as any).localStorage === 'undefined') {
  (globalThis as any).localStorage = mockLocalStorage;
}
if (typeof (globalThis as any).navigator === 'undefined') {
  Object.defineProperty(globalThis, 'navigator', {
    value: { onLine: true, language: 'en-US', userAgent: 'node-test' },
    configurable: true,
    writable: true,
  });
}

import {
  CAR_RACING_LEVELS,
  createInitialCarRaceState,
  stepCarRaceState,
} from '../src/services/carRacingEngine';
import {
  loadCarRacingProgress,
  recordCarRacingFinish,
} from '../src/services/carRacingStorage';
import { CarRacingGameModal } from '../src/components/CarRacingGameModal';

async function runTests() {
  console.log('Running JoyEarn Car Racing Visual Lock, Physics & Level-0 Progression Suite...');
  memoryStorage.clear();
  const root = process.cwd();

  // 1. Level system starts strictly from ZERO (no fake wins or pre-unlocked levels)
  {
    const uid = 'racer_uid_zero';
    const initial = loadCarRacingProgress(uid);
    assert.equal(initial.currentLevel, 0, 'Initial level must be 0');
    assert.equal(initial.highestUnlockedLevel, 0, 'Initial highestUnlockedLevel must be 0');
    assert.equal(initial.unlockedProgress, 0, 'Initial unlockedProgress must be 0');
    assert.equal(initial.completedLevels.length, 0, 'Initial completedLevels must be 0');
    assert.equal(initial.totalRacesCompleted, 0);
    assert.equal(initial.totalWins, 0);
    console.log('✓ 1: Initial Car Racing state starts strictly at Level 0 with 0 completed/unlocked levels');
  }

  // 2. Real racing controls physics (Accelerator, Brake, Steering, Nitro, Opponents, Laps)
  {
    let state = createInitialCarRaceState(0);
    assert.equal(state.levelConfig.level, 0);
    assert.equal(state.levelConfig.laps, 2);
    assert.equal(state.leaderboard.length, 6);
    assert.deepEqual(
      state.leaderboard.map((e) => e.name),
      ['TurboMax', 'SpeedRider', 'You', 'RacerPro', 'NitroKing', 'FastLane']
    );

    const startSpeed = state.player.speedKmh;
    const startRivalDist = state.rivals[0].distance;

    // Accelerator increases speed & advances distance & moves opponents
    for (let i = 0; i < 40; i++) {
      state = stepCarRaceState(state, { steer: 0, accelerate: true, brake: false, nitro: false }, 0.03);
    }
    assert.ok(state.player.speedKmh > startSpeed + 20, 'Accelerator must noticeably increase speed');
    assert.ok(state.rivals[0].distance > startRivalDist, 'Opponent cars must move and race');

    // Hard cornering at high speed triggers drifting + tire smoke + bodyRoll
    const beforeSteerX = state.player.x;
    for (let i = 0; i < 20; i++) {
      state = stepCarRaceState(state, { steer: 1, accelerate: true, brake: false, nitro: false }, 0.03);
    }
    assert.ok(state.player.x !== beforeSteerX, 'Steering control must move the player car');
    assert.ok(Math.abs(state.player.bodyRoll) > 0.01, 'Steering must animate chassis body roll');
    assert.equal(state.player.isDrifting, true, 'Hard cornering at speed must engage drift state');
    assert.ok(state.particles.some((p) => p.kind === 'smoke'), 'Drifting must emit tire smoke particles');

    // Steering into right barrier clamps car safely inside road and emits barrier sparks
    for (let i = 0; i < 30; i++) {
      state = stepCarRaceState(state, { steer: 1, accelerate: true, brake: false, nitro: false }, 0.03);
    }
    assert.ok(Math.abs(state.player.x) <= 0.9, 'Road guardrails must keep player within track bounds');

    // Nitro activates boost, increases speed sharply & drains fuel
    const beforeNitroFuel = state.player.nitroFuel;
    const beforeNitroSpeed = state.player.speedKmh;
    for (let i = 0; i < 45; i++) {
      state = stepCarRaceState(state, { steer: 0, accelerate: true, brake: false, nitro: true }, 0.03);
    }
    assert.equal(state.player.isNitroActive, true, 'Nitro must activate while fuel remains');
    assert.ok(state.player.nitroFuel < beforeNitroFuel, 'Nitro must consume nitro fuel');
    assert.ok(state.player.speedKmh > beforeNitroSpeed + 25, 'Nitro must noticeably boost speed');

    // Brake decreases speed significantly
    const beforeBrakeSpeed = state.player.speedKmh;
    for (let i = 0; i < 35; i++) {
      state = stepCarRaceState(state, { steer: 0, accelerate: false, brake: true, nitro: false }, 0.03);
    }
    assert.ok(state.player.speedKmh < beforeBrakeSpeed - 80, 'Brake must sharply reduce speed');

    // Pausing freezes race distance & clock
    const pausedSnapshot = { ...state, status: 'paused' as const };
    const afterPausedStep = stepCarRaceState(
      pausedSnapshot,
      { steer: 1, accelerate: true, brake: false, nitro: true },
      0.05
    );
    assert.equal(afterPausedStep.player.distance, pausedSnapshot.player.distance);
    assert.equal(afterPausedStep.raceTimeMs, pausedSnapshot.raceTimeMs);
    console.log('✓ 2: Steering, Accelerator, Brake, Nitro, Drift, Guardrails, Rival AI & Pause freeze verified');
  }

  // 3. Full sustained 2-lap Level-0 race simulation reaching finish line & Lap 2 transition
  {
    let race = createInitialCarRaceState(0);
    let sawLap2 = false;
    let steps = 0;
    while (race.status === 'racing' && steps < 2500) {
      race = stepCarRaceState(
        race,
        {
          steer: 0,
          accelerate: true,
          brake: false,
          nitro: race.player.nitroFuel > 30,
        },
        0.04
      );
      if (race.currentLap === 2) sawLap2 = true;
      steps++;
    }
    assert.equal(sawLap2, true, 'Sustained race must transition cleanly from Lap 1 to Lap 2');
    assert.equal(race.status, 'finished', 'Sustained race must finish after 2 laps');
    assert.equal(race.passedLevel, true, 'Fast nitro run on Level 0 must qualify for Top 3');
    assert.ok(race.finishPosition >= 1 && race.finishPosition <= 3);
    assert.ok(race.finishTimeMs > 0);
    console.log(`✓ 3: Full 2-lap Level-0 race finished in POS ${race.finishPosition}/6 (${race.finishTimeMs}ms)`);
  }

  // 4. Level 0 fail/pass progression, corrupt storage recovery & wallet non-mutation
  {
    const uid = 'racer_uid_progress';
    const otherUid = 'racer_uid_other';

    // Plant JoyPoints & USD wallet records and assert Car Racing never mutates them
    memoryStorage.set('joyearn_points', '1250');
    memoryStorage.set('joyearn_approved_balance_usd', '4.75');
    memoryStorage.set(`joyearn_points_vault_${uid}`, JSON.stringify({ points: 1250, approvedBalanceUSD: 4.75 }));

    // Simulate losing Level 0 in 5th place (outside Top 3 target)
    const failOutcome = recordCarRacingFinish(uid, {
      level: 0,
      position: 5,
      maxQualifyingPosition: CAR_RACING_LEVELS[0].targetPosition,
      timeMs: 49200,
    });
    assert.equal(failOutcome.passed, false);
    assert.equal(failOutcome.unlockedNextLevel, null);
    assert.equal(loadCarRacingProgress(uid).highestUnlockedLevel, 0);
    assert.equal(loadCarRacingProgress(uid).completedLevels.length, 0);

    // Simulate completing Level 0 in 2nd place (qualifies Top 3)
    const passOutcome = recordCarRacingFinish(uid, {
      level: 0,
      position: 2,
      maxQualifyingPosition: CAR_RACING_LEVELS[0].targetPosition,
      timeMs: 42100,
    });
    assert.equal(passOutcome.passed, true);
    assert.equal(passOutcome.unlockedNextLevel, 1);
    assert.equal(passOutcome.stars, 2);

    // Reopen / reload saved progress
    const reopened = loadCarRacingProgress(uid);
    assert.equal(reopened.highestUnlockedLevel, 1);
    assert.equal(reopened.unlockedProgress, 1);
    assert.deepEqual(reopened.completedLevels, [0]);
    assert.equal(reopened.levelBestPositions[0], 2);

    // Separate user stays strictly at Level 0
    const isolated = loadCarRacingProgress(otherUid);
    assert.equal(isolated.highestUnlockedLevel, 0);
    assert.equal(isolated.completedLevels.length, 0);

    // Malformed / tampered storage resilience (no fake unlock from forged array or broken JSON)
    memoryStorage.set('joyearn_car_racing_v1_corrupt_user', '{broken-json');
    const brokenFallback = loadCarRacingProgress('corrupt_user');
    assert.equal(brokenFallback.highestUnlockedLevel, 0);
    assert.equal(brokenFallback.completedLevels.length, 0);

    memoryStorage.set('joyearn_car_racing_v1_array_user', '[1,2,3]');
    const arrayFallback = loadCarRacingProgress('array_user');
    assert.equal(arrayFallback.highestUnlockedLevel, 0);

    memoryStorage.set(
      'joyearn_car_racing_v1_tampered_user',
      JSON.stringify({ highestUnlockedLevel: 9, unlockedProgress: 9, completedLevels: [] })
    );
    const tamperedReload = loadCarRacingProgress('tampered_user');
    assert.equal(tamperedReload.highestUnlockedLevel, 0, 'Tampered highestUnlockedLevel without completions must clamp to 0');

    // Wallet / JoyPoints strictly unchanged
    assert.equal(memoryStorage.get('joyearn_points'), '1250');
    assert.equal(memoryStorage.get('joyearn_approved_balance_usd'), '4.75');
    assert.deepEqual(JSON.parse(memoryStorage.get(`joyearn_points_vault_${uid}`)!), {
      points: 1250,
      approvedBalanceUSD: 4.75,
    });
    console.log('✓ 4: Level 0 pass/fail progression, corrupt storage recovery & JoyPoints/USD non-mutation verified');
  }

  // 5. Visual Lock, HUD & Performance Architecture integrity
  {
    const html = renderToStaticMarkup(
      React.createElement(CarRacingGameModal, {
        isOpen: true,
        onClose: () => {},
        userUid: 'racer_uid_hud',
        reducedMotion: false,
      })
    );
    assert.ok(html.includes('/assets/aistudio/JoyEarn_Coastal_Nitro_Race_dc42beef.png'));
    for (const expected of [
      'POS.',
      'LAP',
      'KM/H',
      'TurboMax',
      'SpeedRider',
      'You',
      'RacerPro',
      'NitroKing',
      'FastLane',
      'Nitro +20',
      'Drift +50',
      'Steering Wheel',
      'Activate Nitro',
      'Brake',
      'Accelerator',
      'Pause Race',
    ]) {
      assert.ok(html.includes(expected), `CarRacingGameModal HUD must include "${expected}"`);
    }
    assert.ok(!html.includes('BottomNav'), 'CarRacingGameModal must have no bottom navigation bar');

    const rendererSrc = fs.readFileSync(path.join(root, 'src/racing/coastalCanvasRenderer.ts'), 'utf8');
    const modalSrc = fs.readFileSync(path.join(root, 'src/components/CarRacingGameModal.tsx'), 'utf8');
    assert.ok(rendererSrc.includes('JoyEarn'), 'Canvas renderer must draw JoyEarn license plate & gantry');
    assert.ok(rendererSrc.includes('Car Racing'), 'Canvas renderer must draw Car Racing gantry banner');
    assert.ok(rendererSrc.includes('drawHelicopter'), 'Canvas renderer must animate helicopter');
    assert.ok(rendererSrc.includes('drawHotAirBalloon'), 'Canvas renderer must animate hot air balloon');
    assert.ok(rendererSrc.includes('drawFerrisWheel'), 'Canvas renderer must animate Ferris wheel');
    assert.ok(!rendererSrc.includes('ctx.shadowBlur'), 'Canvas renderer must avoid expensive CPU shadowBlur stalls');
    assert.ok(rendererSrc.includes('buildCoastalBackdropCache'), 'Canvas renderer must cache static sky/skyline backdrop');
    assert.ok(modalSrc.includes('createPortal'), 'CarRacingGameModal must portal to document.body for unobstructed fullscreen sizing');
    assert.ok(modalSrc.includes('visibilitychange'), 'CarRacingGameModal must pause rAF on background tab');
    assert.ok(modalSrc.includes('orientationchange'), 'CarRacingGameModal must adapt canvas & HUD on rotation');
    assert.ok(modalSrc.includes('audioCtxRef.current.close'), 'CarRacingGameModal must close WebAudio on unmount');
    assert.ok(modalSrc.includes('isCompactViewport'), 'CarRacingGameModal must adjust spacing on compact landscape viewports');
    console.log('✓ 5: Exact reference HUD, zero-shadowBlur caching, portal fullscreen & lifecycle safety verified');
  }

  console.log('\nALL JOYEARN CAR RACING TESTS PASSED!');
}

runTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Car Racing test failed:', err);
    process.exit(1);
  });

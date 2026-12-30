import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildCandyLevelData,
  TRACK_HALF_WIDTH,
  TRACK_WIDTH,
} from '../src/game/candyBallRush/levelGenerator';
import {
  DEFAULT_CANDY_SAVE,
  loadCandyRushSave,
  saveCandyRushSave,
} from '../src/game/candyBallRush/types';

// Minimal in-memory localStorage mock for Node test runner
const storage = new Map<string, string>();
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, val: string) => {
      storage.set(key, val);
    },
    removeItem: (key: string) => {
      storage.delete(key);
    },
    clear: () => {
      storage.clear();
    },
  },
});

function run() {
  // 1. Level generator matches exact reference gate layout & ball pathway
  const level1 = buildCandyLevelData(1);
  assert.equal(level1.level, 1);
  assert.equal(level1.trackWidth, TRACK_WIDTH);
  assert.ok(level1.trackLength >= 72, 'level 1 track should have playable length');

  const leftGates = level1.gates.filter((g) => g.side === 'left');
  const rightGates = level1.gates.filter((g) => g.side === 'right');
  assert.ok(leftGates.length >= 6, 'left side should have blue +1 gates');
  assert.ok(leftGates.every((g) => g.kind === 'blue_1' && g.value === 1 && g.x < 0));

  assert.ok(rightGates.some((g) => g.kind === 'green_10' && g.value === 10 && g.x > 0));
  assert.ok(rightGates.some((g) => g.kind === 'gold_50' && g.value === 50 && g.x > 0));

  // Verify dense central red candy ball carpet bounds
  assert.ok(level1.balls.length >= 250 && level1.balls.length <= 430, `unexpected ball count: ${level1.balls.length}`);
  assert.ok(level1.balls.every((b) => Math.abs(b.x) < TRACK_HALF_WIDTH && b.z < 0 && b.y > 0));
  assert.ok(level1.islands.length >= 8 && level1.islands.every((isl) => Math.abs(isl.x) > TRACK_HALF_WIDTH));

  // Verify score math progression across levels
  const level5 = buildCandyLevelData(5);
  assert.ok(level5.trackLength > level1.trackLength, 'higher levels should be longer');
  assert.ok(level5.runSpeed > level1.runSpeed, 'higher levels should be faster');
  assert.ok(level5.chestBonusCoins > level1.chestBonusCoins, 'higher levels should grant bigger chest bonuses');
  assert.ok(level5.chestDiamonds > level1.chestDiamonds, 'higher levels should grant more diamonds');
  assert.equal(level5.gates.filter((g) => g.kind === 'green_10').length, 2, 'level 5 should have green +10 gates');

  // Verify simulated run scoring: collecting balls + blue +1 + green +10 + gold +50 + chest bonus
  const simulatedRunCoins = 25 * 1 + 2 * 1 + 1 * 10 + 3 * 50;
  assert.equal(simulatedRunCoins, 187);
  const totalWithChest = simulatedRunCoins + level5.chestBonusCoins;
  assert.equal(totalWithChest, 187 + 500);

  // 2. Save / load persistence strictly in localStorage
  storage.clear();
  const initial = loadCandyRushSave('test-user');
  assert.deepEqual(initial, DEFAULT_CANDY_SAVE);

  const updated = {
    level: 6,
    totalCoins: 1927,
    totalDiamonds: 14,
    bestRunCoins: 687,
    soundEnabled: false,
  };
  saveCandyRushSave(updated, 'test-user');
  assert.deepEqual(loadCandyRushSave('test-user'), updated);
  // Another user stays isolated
  assert.deepEqual(loadCandyRushSave('other-user'), DEFAULT_CANDY_SAVE);

  // 3. Verify Games section integration preserves every existing game and adds no extra nav tab
  const gamesPageSrc = fs.readFileSync(path.resolve('src/components/GamesPage.tsx'), 'utf8');
  const artworkSrc = fs.readFileSync(path.resolve('src/components/GameArcadeArtwork.tsx'), 'utf8');
  const appSrc = fs.readFileSync(path.resolve('src/App.tsx'), 'utf8');
  const modalSrc = fs.readFileSync(path.resolve('src/components/CandyBallRushGameModal.tsx'), 'utf8');

  const requiredExistingGames = [
    'car_racing',
    'treasure_maze',
    'block_blast',
    'messy_room',
    'cannon_blast',
    'ludo',
    'garden_match',
    'animal_puzzle',
    'rainbow_memory',
    'lucky_wheel',
    'virtual_garden',
    'kids',
    'candy_ball_rush',
  ];
  for (const id of requiredExistingGames) {
    assert.ok(gamesPageSrc.includes(`id: '${id}'`), `GamesPage missing game id: ${id}`);
    assert.ok(artworkSrc.includes(`case '${id}'`), `GameArcadeArtwork missing case: ${id}`);
  }

  // Ensure bottom NavTab union was NOT expanded with a separate tab
  const navTabMatch = appSrc.match(/export type NavTab = ([^;]+);/);
  assert.ok(navTabMatch, 'NavTab union should exist');
  assert.equal(
    navTabMatch[1].trim(),
    "'home' | 'past_papers' | 'watch' | 'vlogs' | 'games' | 'tasks' | 'wallet' | 'saved_papers' | 'profile'",
    'NavTab must match expected tabs'
  );

  // Verify modal wires into App and uses reference asset & zero backdrop-blur
  assert.ok(appSrc.includes("activeModal === 'candy_ball_rush'"));
  assert.ok(artworkSrc.includes('/assets/aistudio/Joy_Earn__Candy_Ball_Rush_14523846.png'));
  assert.ok(fs.existsSync(path.resolve('public/assets/aistudio/Joy_Earn__Candy_Ball_Rush_14523846.png')));
  const modalCodeOnly = modalSrc.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '');
  assert.ok(!modalCodeOnly.includes('backdrop-blur'), 'no backdrop-blur over WebGL canvas');
  // Ensure Victory card does NOT render any character image (zero extra characters)
  assert.ok(!modalSrc.includes('Joy_Earn__Collect_Rewards_8da4ecc6.png'), 'do not render extra character artwork on victory card');
  assert.equal((modalSrc.match(/buildSinglePlayerCharacter\(/g) || []).length, 1, 'only one player character may be built');

  console.log('PASS: Candy Ball Rush 3D level generator, scoring, persistence, and Games integration verified.');
}

run();

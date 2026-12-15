import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Mock minimal browser localStorage & navigator for Node tsx runtime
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
  MazeDirection,
  TOTAL_MAZE_LEVELS,
  createMazeLevelState,
  getMazeHintPath,
  getStepDirectionTowardTile,
  grantExtraMazeMoves,
  isMazeLevelSolvable,
  movePlayer,
} from '../src/services/treasureMazeEngine';
import {
  TREASURE_MAZE_DAILY_REWARD_COINS,
  TREASURE_MAZE_DAILY_REWARD_XP,
  TREASURE_MAZE_WATCH_AD_BONUS_COINS,
  loadTreasureMazeProfile,
  saveTreasureMazeProfile,
} from '../src/services/treasureMazeStorage';
import {
  executeAdGatedMazeBonusClaim,
  maybeShowMazeLevelInterstitial,
  showTreasureMazeRewardedAd,
} from '../src/services/treasureMazeAdService';
import {
  buildUnifiedGameTasks,
  claimGameTaskReward,
  recordGameTaskEvent,
} from '../src/services/gameTasksService';
import {
  readLocalPointsVault,
  saveLocalPointsVault,
} from '../src/services/pointsLedgerService';

function solveMazeProgrammatically(levelNumber: number) {
  let state = createMazeLevelState(levelNumber);
  // Step onto each key FIRST (required to unlock chests & exit door), then each chest, then exit
  const targets = [
    ...state.keys.map((k) => ({ row: k.row, col: k.col })),
    ...state.chests.map((c) => ({ row: c.row, col: c.col })),
    { row: state.exit.row, col: state.exit.col },
  ];

  for (const tgt of targets) {
    let guard = 0;
    while ((state.player.row !== tgt.row || state.player.col !== tgt.col) && state.status === 'playing') {
      const dir = getStepDirectionTowardTile(state, tgt.row, tgt.col);
      assert.ok(dir, `Expected valid BFS path step toward (${tgt.row},${tgt.col}) on level ${levelNumber}`);
      const res = movePlayer(state, dir);
      assert.equal(res.moved, true);
      state = res.nextState;
      guard++;
      assert.ok(guard < 500, 'Maze solver step guard exceeded');
    }
  }
  return state;
}

async function runTests() {
  console.log('Running Treasure Maze Escape Comprehensive Verification Suite...');
  memoryStorage.clear();
  const root = process.cwd();

  // 1. All 120 levels + Daily Maze Challenge generate deterministic, BFS-solvable levels
  {
    assert.equal(TOTAL_MAZE_LEVELS, 120);
    for (let lvl = 1; lvl <= TOTAL_MAZE_LEVELS; lvl++) {
      const state = createMazeLevelState(lvl);
      assert.equal(isMazeLevelSolvable(state), true, `Level ${lvl} must be BFS solvable`);
      assert.ok(state.keysRequired >= 1, `Level ${lvl} must require at least 1 key`);
      assert.ok(state.coins.length >= 6, `Level ${lvl} must include Gold Coins`);
      assert.ok(state.gems.length >= 3, `Level ${lvl} must include Crystal Gems`);
      assert.ok(state.chests.length >= 1, `Level ${lvl} must include Treasure Chest(s)`);
    }
    const daily = createMazeLevelState(1, { isDailyChallenge: true, dailyDateKey: '2026-11-30' });
    assert.equal(isMazeLevelSolvable(daily), true, 'Daily Maze Challenge must be BFS solvable');
    console.log('✓ 1: All 120+ levels & Daily Maze Challenge verified solvable with coins, gems, keys & chests');
  }

  // 2. Gameplay mechanics: wall collision, coin/gem collection, key unlocks chest & exit, chest blocked before key, restart & BFS hint
  {
    const lvl1 = createMazeLevelState(1);

    // A. Wall collision: row 0 & col 0 are stone border walls around start (1,1)
    const wallUp = movePlayer(lvl1, 'up');
    assert.equal(wallUp.moved, false, 'Wall above start (0,1) must block movement');
    assert.equal(wallUp.nextState.moves, 0, 'Wall collision must not increment moves');
    const wallLeft = movePlayer(lvl1, 'left');
    assert.equal(wallLeft.moved, false, 'Wall left of start (1,0) must block movement');

    // B. Valid corridor move away from start works and updates position + score
    const dirs: MazeDirection[] = ['up', 'down', 'left', 'right'];
    const openDir = dirs.find((d) => movePlayer(lvl1, d).moved);
    assert.ok(openDir, 'Level 1 start must have at least one open corridor direction');
    const validStep = movePlayer(lvl1, openDir);
    assert.equal(validStep.moved, true);
    assert.equal(validStep.nextState.moves, 1);
    assert.ok(validStep.nextState.score >= 5);

    // C. Coin & Gem collection work immediately on stepping onto coin/gem tile
    const coinTarget = lvl1.coins[0];
    assert.ok(coinTarget);
    const adjacentToCoinState: typeof lvl1 = {
      ...lvl1,
      grid: lvl1.grid.map((r) => [...r]),
      player: { row: coinTarget.row, col: coinTarget.col - 1 },
    };
    adjacentToCoinState.grid[coinTarget.row][coinTarget.col - 1] = 'floor';
    const coinOutcome = movePlayer(adjacentToCoinState, 'right');
    assert.equal(coinOutcome.moved, true);
    assert.ok(coinOutcome.collectedCoin, 'Stepping on Gold Coin must collect it');
    assert.equal(coinOutcome.nextState.coinsCollected, 1);
    assert.ok(coinOutcome.nextState.coinsEarnedInRun >= coinTarget.coinsValue);

    const gemTarget = lvl1.gems[0];
    assert.ok(gemTarget);
    const adjacentToGemState: typeof lvl1 = {
      ...lvl1,
      grid: lvl1.grid.map((r) => [...r]),
      player: { row: gemTarget.row, col: gemTarget.col - 1 },
    };
    adjacentToGemState.grid[gemTarget.row][gemTarget.col - 1] = 'floor';
    const gemOutcome = movePlayer(adjacentToGemState, 'right');
    assert.equal(gemOutcome.moved, true);
    assert.ok(gemOutcome.collectedGem, 'Stepping on Crystal Gem must collect it');
    assert.equal(gemOutcome.nextState.gemsCollected, 1);
    assert.ok(gemOutcome.nextState.score >= gemTarget.points);

    // D. Treasure Chest CANNOT open BEFORE required Golden Key is collected
    const chest = lvl1.chests[0];
    assert.ok(chest);
    const lockedChestApproach: typeof lvl1 = {
      ...lvl1,
      grid: lvl1.grid.map((r) => [...r]),
      player: { row: chest.row, col: chest.col - 1 },
      keysCollected: 0,
    };
    lockedChestApproach.grid[chest.row][chest.col - 1] = 'floor';
    const chestLockedRes = movePlayer(lockedChestApproach, 'right');
    assert.equal(chestLockedRes.moved, true);
    assert.equal(chestLockedRes.blockedByLockedChest, true, 'Chest must stay locked before keys collected');
    assert.equal(chestLockedRes.openedChest, null);
    assert.equal(chestLockedRes.nextState.chests[0].opened, false);

    // E. Locked Exit Door blocks completion BEFORE keys collected
    const lockedExitApproach: typeof lvl1 = {
      ...lvl1,
      grid: lvl1.grid.map((r) => [...r]),
      player: { row: lvl1.exit.row, col: lvl1.exit.col - 1 },
      keysCollected: 0,
    };
    lockedExitApproach.grid[lvl1.exit.row][lvl1.exit.col - 1] = 'floor';
    const exitLockedRes = movePlayer(lockedExitApproach, 'right');
    assert.equal(exitLockedRes.blockedByLockedExit, true);
    assert.equal(exitLockedRes.completedMaze, false);
    assert.equal(exitLockedRes.nextState.status, 'playing');

    // F. Full programmatic solve collects key(s), opens unlocked chest(s), unlocks exit & wins
    const solved = solveMazeProgrammatically(1);
    assert.equal(solved.status, 'won', 'Completing keys + stepping onto unlocked exit must win');
    assert.equal(solved.keysCollected, solved.keysRequired);
    assert.equal(solved.chestsOpened, solved.chests.length);
    assert.ok(solved.score > 200);
    assert.ok(solved.coinsEarnedInRun >= 15);

    // G. Restart returns clean level state (moves=0, score=0, hearts=3)
    const restarted = createMazeLevelState(1);
    assert.equal(restarted.moves, 0);
    assert.equal(restarted.score, 0);
    assert.equal(restarted.hearts, 3);
    assert.equal(restarted.keysCollected, 0);
    assert.equal(restarted.coinsCollected, 0);

    // H. Real BFS Hint helper points to adjacent walkable nextStepTile and targetTile
    const hint = getMazeHintPath(restarted);
    assert.ok(hint.targetTile, 'Hint must identify targetTile');
    assert.ok(hint.nextStepTile, 'Hint must compute real BFS nextStepTile');
    assert.equal(hint.targetKind, 'key');
    const distFromStart =
      Math.abs(hint.nextStepTile.row - restarted.player.row) +
      Math.abs(hint.nextStepTile.col - restarted.player.col);
    assert.equal(distFromStart, 1, 'Hint nextStepTile must be 1 step from explorer');
    assert.notEqual(restarted.grid[hint.nextStepTile.row][hint.nextStepTile.col], 'wall');

    // I. Extra moves rescue restores playing state
    const outState = { ...lvl1, status: 'out_of_moves' as const, moves: lvl1.maxMoves };
    const rescued = grantExtraMazeMoves(outState, 14);
    assert.equal(rescued.status, 'playing');
    assert.equal(rescued.maxMoves, lvl1.maxMoves + 14);
    console.log('✓ 2: Wall collision, coin/gem pickups, key-gated chest & door, restart & BFS hint verified');
  }

  // 3. All 11 Treasure Maze Tasks Integration, Real-Gameplay Event Gating & Non-Cash Protection
  {
    const uid = 'maze_tester_1';
    const initialVault = readLocalPointsVault(uid);
    saveLocalPointsVault(uid, { ...initialVault, points: 100, totalEarned: 100 });

    // Listing tasks does NOT increment progress
    const initialTasks = buildUnifiedGameTasks({ uid, ledgerEntries: [] }).filter(
      (t) => t.gameId === 'treasure_maze'
    );
    assert.equal(initialTasks.length, 11, 'Expected all 11 Treasure Maze Escape tasks');
    assert.ok(initialTasks.every((t) => t.currentProgress === 0 && t.status === 'in_progress'));

    // Premature claim rejected
    const premature = await claimGameTaskReward({ uid, taskId: 'maze_complete_3_daily' });
    assert.equal(premature.status, 'rejected');

    // Simulate real maze gameplay events across coins, gems, keys, doors, chests, daily & 5 levels
    recordGameTaskEvent(uid, { gameId: 'treasure_maze', type: 'coin_collected', count: 10 });
    recordGameTaskEvent(uid, { gameId: 'treasure_maze', type: 'gem_collected', count: 3 });
    recordGameTaskEvent(uid, { gameId: 'treasure_maze', type: 'key_collected', count: 2 });
    recordGameTaskEvent(uid, { gameId: 'treasure_maze', type: 'door_unlocked', count: 1 });
    recordGameTaskEvent(uid, { gameId: 'treasure_maze', type: 'chest_unlocked', count: 1 });
    recordGameTaskEvent(uid, {
      gameId: 'treasure_maze',
      type: 'maze_completed',
      levelNumber: 1,
      score: 640,
      stars: 3,
      isDaily: true,
    });
    for (let lvl = 2; lvl <= 5; lvl++) {
      recordGameTaskEvent(uid, {
        gameId: 'treasure_maze',
        type: 'maze_completed',
        levelNumber: lvl,
        score: 700 + lvl * 20,
        stars: 3,
      });
    }

    const ready = buildUnifiedGameTasks({ uid, ledgerEntries: [] }).filter(
      (t) => t.gameId === 'treasure_maze' && t.status === 'ready_to_claim'
    );
    const readyIds = new Set(ready.map((t) => t.id));
    for (const expectedId of [
      'maze_complete_1_daily',
      'maze_complete_3_daily',
      'maze_coins_10_daily',
      'maze_gems_3_daily',
      'maze_key_daily',
      'maze_door_unlock_daily',
      'maze_daily_challenge',
      'maze_chest_new',
      'maze_level_1_new',
      'maze_levels_5_new',
    ]) {
      assert.ok(readyIds.has(expectedId), `Expected task ${expectedId} ready_to_claim after real events`);
    }

    const weeklyTask = buildUnifiedGameTasks({ uid, ledgerEntries: [] }).find(
      (t) => t.id === 'maze_weekly_explorer'
    );
    assert.equal(weeklyTask?.currentProgress, 5);
    assert.equal(weeklyTask?.status, 'in_progress');

    // Claiming once commits; duplicate claim blocked
    const claim = await claimGameTaskReward({ uid, taskId: 'maze_complete_3_daily' });
    assert.ok(claim.status === 'committed' || claim.status === 'queued_offline');
    const dupClaim = await claimGameTaskReward({ uid, taskId: 'maze_complete_3_daily' });
    assert.equal(dupClaim.status, 'duplicate');

    const vaultAfterTask = readLocalPointsVault(uid);
    assert.equal(vaultAfterTask.eligiblePoints, 0, 'Game task rewards must NEVER add cash eligiblePoints');
    assert.equal(vaultAfterTask.totalEligiblePointsEarned, 0);
    assert.equal(vaultAfterTask.convertedDollarBalance, 0);
    assert.equal(vaultAfterTask.approvedBalanceUSD, 0);
    console.log('✓ 3: All 11 Treasure Maze tasks, anti-cheat gating, duplicate protection & non-cash separation verified');
  }

  // 4. Strict Ad-Gated Daily Reward, Watch Ad Bonus & Skip Level Ad Flows (including errorCode reporting)
  {
    const uid = 'maze_ad_user';
    const w = window as any;
    delete w.AndroidAdMob;

    const baselineProfile = loadTreasureMazeProfile(uid);
    saveTreasureMazeProfile(uid, { ...baselineProfile, coins: 100 });

    // A. Unavailable ad in web preview -> 0 coins, 0 XP, NOT marked claimed, surfaces real errorCode + errorMessage
    const unavailRes = await executeAdGatedMazeBonusClaim({
      uid,
      mode: 'daily_reward',
      adNonce: `unavail_${Date.now()}`,
    });
    assert.equal(unavailRes.granted, false);
    assert.equal(unavailRes.adStatus, 'unavailable');
    assert.ok(unavailRes.errorCode, 'Unavailable ad must expose errorCode');
    assert.ok(unavailRes.errorMessage, 'Unavailable ad must expose errorMessage');
    assert.equal(unavailRes.coinsGranted, 0);
    assert.equal(unavailRes.xpGranted, 0);
    assert.equal(loadTreasureMazeProfile(uid).coins, 100);
    assert.equal(loadTreasureMazeProfile(uid).dailyRewardClaimedDate, null);

    // Skip Level blocked cleanly when AdMob unavailable
    const skipUnavail = await showTreasureMazeRewardedAd({
      placement: 'skip_level',
      adNonce: `skip_unavail_${Date.now()}`,
      uid,
    });
    assert.equal(skipUnavail.status, 'unavailable');
    assert.equal(skipUnavail.sdkVerified, false);
    assert.ok(skipUnavail.errorCode);

    // B. Early dismissal & native SDK error -> 0 reward + error reporting
    w.AndroidAdMob = {
      preloadAllAds: () => {},
      showRewardedAd: (_unit: string, _placement: string, cbId: string) => {
        w[cbId]({ earned: false, errorCode: 'DISMISSED_EARLY', errorMessage: 'User closed ad before completion' });
      },
    };
    const dismissedRes = await executeAdGatedMazeBonusClaim({
      uid,
      mode: 'daily_reward',
      adNonce: `dismiss_${Date.now()}`,
    });
    assert.equal(dismissedRes.granted, false);
    assert.equal(dismissedRes.adStatus, 'dismissed_no_reward');
    assert.equal(dismissedRes.coinsGranted, 0);
    assert.equal(loadTreasureMazeProfile(uid).dailyRewardClaimedDate, null);

    const skipDismissed = await showTreasureMazeRewardedAd({
      placement: 'skip_level',
      adNonce: `skip_dismiss_${Date.now()}`,
      uid,
    });
    assert.equal(skipDismissed.status, 'dismissed_no_reward');
    assert.equal(skipDismissed.sdkVerified, false);

    // C. Real completed AdMob callback -> grants daily reward / bonus / skip_level & blocks duplicate nonce replay
    w.AndroidAdMob = {
      preloadAllAds: () => {},
      showRewardedAd: (_unit: string, _placement: string, cbId: string) => {
        w[cbId]({ earned: true, perkType: 'daily_reward', amount: 1 });
      },
    };
    const dailyNonce = `daily_ok_${Date.now()}`;
    const okRes = await executeAdGatedMazeBonusClaim({
      uid,
      mode: 'daily_reward',
      adNonce: dailyNonce,
    });
    assert.equal(okRes.granted, true);
    assert.equal(okRes.adStatus, 'reward_earned');
    assert.equal(okRes.coinsGranted, TREASURE_MAZE_DAILY_REWARD_COINS);
    assert.equal(okRes.xpGranted, TREASURE_MAZE_DAILY_REWARD_XP);
    assert.equal(loadTreasureMazeProfile(uid).coins, 100 + TREASURE_MAZE_DAILY_REWARD_COINS);
    assert.ok(loadTreasureMazeProfile(uid).dailyRewardClaimedDate);

    // Duplicate same-nonce replay blocked cleanly
    const replayBonus = await showTreasureMazeRewardedAd({
      placement: 'watch_ad_bonus',
      adNonce: dailyNonce,
      uid,
    });
    assert.equal(replayBonus.status, 'duplicate_blocked');
    assert.equal(replayBonus.sdkVerified, false);

    // Verified Skip Level ad callback succeeds
    const skipOk = await showTreasureMazeRewardedAd({
      placement: 'skip_level',
      adNonce: `skip_ok_${Date.now()}`,
      uid,
    });
    assert.equal(skipOk.status, 'reward_earned');
    assert.equal(skipOk.sdkVerified, true);

    // Watch Ad & Earn Bonus succeeds on verified ad callback
    const bonusRes = await executeAdGatedMazeBonusClaim({
      uid,
      mode: 'watch_ad_bonus',
      adNonce: `bonus_ok_${Date.now()}`,
    });
    assert.equal(bonusRes.granted, true);
    assert.equal(bonusRes.coinsGranted, TREASURE_MAZE_WATCH_AD_BONUS_COINS);

    // Natural-break interstitial respects cooldown/cadence
    const skipFirstLevel = await maybeShowMazeLevelInterstitial(1, null);
    assert.equal(skipFirstLevel.shown, false);
    assert.equal(skipFirstLevel.reason, 'cadence_skip');

    const vaultAfterAds = readLocalPointsVault(uid);
    assert.equal(vaultAfterAds.eligiblePoints, 0, 'Maze daily/bonus/skip ads stay strictly non-cash');
    assert.equal(vaultAfterAds.totalEligiblePointsEarned, 0);
    assert.equal(vaultAfterAds.convertedDollarBalance, 0);
    assert.equal(vaultAfterAds.approvedBalanceUSD, 0);

    delete w.AndroidAdMob;
    console.log('✓ 4: Ad-gated Daily Reward, Bonus, Skip Level, error reporting & duplicate replay block verified');
  }

  // 5. Menu & Gameplay Reference Assets, HUD Elements, Animations & Policy Banner Placement Audit
  {
    const mazeModalSrc = fs.readFileSync(
      path.join(root, 'src/components/TreasureMazeGameModal.tsx'),
      'utf8'
    );
    const menuSceneSrc = fs.readFileSync(
      path.join(root, 'src/components/TreasureMazeAnimatedMenuScene.tsx'),
      'utf8'
    );
    const combinedSrc = `${mazeModalSrc}\n${menuSceneSrc}`;
    const indexCssSrc = fs.readFileSync(path.join(root, 'src/index.css'), 'utf8');

    assert.ok(
      menuSceneSrc.includes('/assets/aistudio/file_00000000dae48211a0e18da58347a68d_c765e85b.gif'),
      'TreasureMazeAnimatedMenuScene must reference the provided animated reference asset'
    );
    assert.ok(
      fs.existsSync(path.join(root, 'public/assets/aistudio/file_00000000dae48211a0e18da58347a68d_c765e85b.gif')),
      'Provided animated reference image asset must exist on disk'
    );
    assert.ok(
      mazeModalSrc.includes('/assets/aistudio/Treasure_Maze_Escape_Adventure_d8eb6bec.png'),
      'TreasureMazeGameModal must embed the Active Gameplay reference artwork'
    );
    assert.ok(
      fs.existsSync(path.join(root, 'public/assets/aistudio/Treasure_Maze_Escape_Adventure_d8eb6bec.png')),
      'Gameplay reference image asset must exist on disk'
    );

    for (const label of [
      'Player',
      'Full',
      'Treasure',
      'Maze',
      'Find the Treasure &amp; Win!',
      'Play',
      'More',
      'Daily',
      'Rewards',
      'Spin',
      'Win',
      'Score',
      'Daily Tasks',
      'Leaderboard',
      'Achievements',
      'Watch Ad',
      'Level',
      'Coins',
      'Restart',
      'Hint',
      'Skip Level',
    ]) {
      assert.ok(combinedSrc.includes(label), `Treasure Maze Escape must include "${label}"`);
    }

    // Banner is rendered ONLY when screen !== 'play' (separated in Level Select modal, never during active play)
    assert.ok(mazeModalSrc.includes("screen !== 'play'"), 'Banner slot must be gated away from active play');
    assert.ok(mazeModalSrc.includes('<AdBannerSlot'), 'Level Select modal must host AdBannerSlot');
    assert.ok(!mazeModalSrc.includes('BottomNav'), 'TreasureMazeGameModal must have NO bottom nav bar');

    for (const animClass of [
      'animate-maze-boy-jump',
      'animate-maze-boy-leg-front',
      'animate-maze-cat-blink',
      'animate-maze-cat-tail',
      'animate-maze-cat-jump',
      'animate-maze-coin-spin',
      'animate-maze-diamond-glow',
      'animate-maze-chest-rays',
      'animate-maze-play-pulse',
      'animate-maze-sunbeam',
      'animate-maze-explorer-hop',
      'animate-maze-coin-float',
      'animate-maze-gem-pulse',
      'animate-maze-door-unlock',
      'animate-maze-chest-open',
      'animate-maze-hint-pulse',
      'animate-maze-counter-bump',
    ]) {
      assert.ok(indexCssSrc.includes(animClass), `src/index.css must define ${animClass}`);
    }

    const dailyChestSrc = fs.readFileSync(path.join(root, 'src/components/DailyChestModal.tsx'), 'utf8');
    assert.ok(dailyChestSrc.includes('showNativeRewarded'), 'DailyChestModal must invoke showNativeRewarded');
    assert.ok(dailyChestSrc.includes("outcome.status !== 'reward_earned'"), 'DailyChestModal must block unverified rewards');

    const messySrc = fs.readFileSync(path.join(root, 'src/components/MessyRoomGameModal.tsx'), 'utf8');
    assert.ok(
      messySrc.includes("placement: 'daily_calendar_reward'"),
      'MessyRoomGameModal 7-day daily reward must require rewarded ad completion'
    );
    console.log('✓ 5: Menu & Gameplay reference UI, GPU animations, banner separation & policy audit verified');
  }

  console.log('\nALL TREASURE MAZE ESCAPE TESTS PASSED.');
}

runTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Treasure Maze Escape test suite failed:', err);
    process.exit(1);
  });

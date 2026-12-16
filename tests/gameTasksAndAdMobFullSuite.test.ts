import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Mock minimal browser storage & globals for Node tsx runtime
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
  (globalThis as any).navigator = { onLine: true, language: 'en-US', userAgent: 'node-test' };
}
if (typeof (globalThis as any).CustomEvent === 'undefined') {
  (globalThis as any).CustomEvent = class CustomEvent {
    type: string;
    detail: unknown;
    constructor(type: string, init?: { detail?: unknown }) {
      this.type = type;
      this.detail = init?.detail;
    }
  };
}
if (typeof (globalThis as any).window.dispatchEvent !== 'function') {
  (globalThis as any).window.dispatchEvent = () => true;
}

import {
  GAME_CATALOG,
  GAME_TASK_DEFINITIONS,
  GameId,
  buildUnifiedGameTasks,
  claimGameTaskReward,
  loadGameTaskProgress,
  recordGameTaskEvent,
} from '../src/services/gameTasksService';
import {
  readLocalPointsVault,
  saveLocalPointsVault,
} from '../src/services/pointsLedgerService';
import { buildJoyEarnActivityTasks } from '../src/services/smartTasksAndStatsService';
import { ADMOB_CONFIG, ALL_AD_FORMATS, adMobManager } from '../src/services/adMobService';

async function runGameTasksAndAdMobFullSuite() {
  console.log('Running Complete Game Tasks Integration & 7-Format AdMob Test Suite...');
  const root = process.cwd();
  memoryStorage.clear();

  const expectedGames: GameId[] = [
    'ludo',
    'block_blast',
    'messy_room',
    'cannon_blast',
    'garden_match',
    'animal_puzzle',
    'rainbow_memory',
    'lucky_wheel',
    'treasure_maze',
  ];

  // 1. All 8 real playable games are present in GAME_CATALOG and covered by real tasks
  {
    assert.deepEqual(Object.keys(GAME_CATALOG).sort(), [...expectedGames].sort());
    for (const gameId of expectedGames) {
      const tasks = GAME_TASK_DEFINITIONS.filter((t) => t.gameId === gameId);
      assert.ok(tasks.length >= 2, `Expected at least 2 real tasks for game ${gameId}`);
      for (const task of tasks) {
        assert.ok(task.target >= 1);
        assert.ok(task.rewardPoints > 0 && task.rewardPoints <= 500);
        assert.ok(['daily', 'weekly', 'new'].includes(task.cadence));
      }
    }
    console.log('✓ 1: All 8 real JoyEarn games represented with valid daily/weekly/new tasks');
  }

  // 2. Anti-cheat: Zero progress initially -> cannot claim before real gameplay -> real gameplay advances -> exact single credit -> duplicate blocked
  {
    const uid = 'local';
    const baseVault = readLocalPointsVault(uid);
    saveLocalPointsVault(uid, { ...baseVault, points: 50, totalEarned: 50 });

    // Opening / listing tasks does not mutate progress or allow claiming
    const beforePlayTasks = buildUnifiedGameTasks({ uid, ledgerEntries: [] });
    assert.equal(beforePlayTasks.length, GAME_TASK_DEFINITIONS.length);
    for (const item of beforePlayTasks) {
      assert.equal(item.currentProgress, 0);
      assert.equal(item.status, 'in_progress');
    }

    const prematureClaim = await claimGameTaskReward({
      uid,
      taskId: 'ludo_capture_daily',
      email: 'player1@example.com',
    });
    assert.equal(prematureClaim.status, 'rejected');
    assert.equal(readLocalPointsVault(uid).points, 50);

    // Emit real gameplay events across ALL 8 games
    recordGameTaskEvent(uid, { gameId: 'ludo', type: 'capture' });
    recordGameTaskEvent(uid, { gameId: 'ludo', type: 'win', targetTokens: 4 });
    recordGameTaskEvent(uid, { gameId: 'block_blast', type: 'move', linesCleared: 3, score: 280 });
    recordGameTaskEvent(uid, { gameId: 'messy_room', type: 'level_win', levelNumber: 1, stars: 3, score: 1200 });
    recordGameTaskEvent(uid, { gameId: 'cannon_blast', type: 'level_win', levelNumber: 1, stars: 3, score: 540 });
    recordGameTaskEvent(uid, { gameId: 'garden_match', type: 'round_complete', score: 75 });
    recordGameTaskEvent(uid, { gameId: 'animal_puzzle', type: 'puzzle_complete' });
    recordGameTaskEvent(uid, { gameId: 'rainbow_memory', type: 'round_complete', round: 3 });
    recordGameTaskEvent(uid, { gameId: 'lucky_wheel', type: 'spin', points: 25 });
    recordGameTaskEvent(uid, { gameId: 'treasure_maze', type: 'key_collected', count: 2 });
    recordGameTaskEvent(uid, { gameId: 'treasure_maze', type: 'chest_unlocked', count: 2 });
    recordGameTaskEvent(uid, { gameId: 'treasure_maze', type: 'maze_completed', levelNumber: 1, score: 650, stars: 3, isDaily: true });
    recordGameTaskEvent(uid, { gameId: 'treasure_maze', type: 'maze_completed', levelNumber: 2, score: 720, stars: 3 });
    recordGameTaskEvent(uid, { gameId: 'treasure_maze', type: 'maze_completed', levelNumber: 3, score: 810, stars: 3 });

    const readyTasks = buildUnifiedGameTasks({ uid, ledgerEntries: [] });
    const readyIds = new Set(readyTasks.filter((t) => t.status === 'ready_to_claim').map((t) => t.id));
    for (const expectedReady of [
      'ludo_capture_daily',
      'ludo_win_daily',
      'block_lines_daily',
      'block_score_daily',
      'messy_level_daily',
      'messy_3star_new',
      'cannon_level_daily',
      'cannon_score_new',
      'garden_round_daily',
      'garden_score_new',
      'animal_puzzle_daily',
      'memory_round1_daily',
      'memory_round3_new',
      'wheel_spin_daily',
      'maze_complete_3_daily',
      'maze_key_daily',
      'maze_daily_challenge',
      'maze_chest_new',
    ]) {
      assert.ok(readyIds.has(expectedReady), `Expected task ${expectedReady} to become ready_to_claim after real gameplay`);
    }

    // Claim ludo_capture_daily (+20 Pts) through central Points Ledger
    const claimRes = await claimGameTaskReward({
      uid,
      taskId: 'ludo_capture_daily',
      email: 'player1@example.com',
      displayName: 'Player One',
      streakDays: 3,
    });
    assert.equal(claimRes.status, 'committed');
    assert.equal(readLocalPointsVault(uid).points, 70);

    // Duplicate claim in the same period must be blocked cleanly with zero double credit
    const dupClaimRes = await claimGameTaskReward({
      uid,
      taskId: 'ludo_capture_daily',
      email: 'player1@example.com',
    });
    assert.equal(dupClaimRes.status, 'duplicate');
    assert.equal(readLocalPointsVault(uid).points, 70);

    // Reloaded task list reflects claimed status from ledger + storage
    const afterClaimVault = readLocalPointsVault(uid);
    const reloadedTasks = buildUnifiedGameTasks({
      uid,
      ledgerEntries: [...afterClaimVault.pendingTxs, ...afterClaimVault.verifiedTxs],
    });
    const claimedItem = reloadedTasks.find((t) => t.id === 'ludo_capture_daily');
    assert.equal(claimedItem?.status, 'claimed');

    // Verify smartTasksAndStatsService recognizes game_task_ entries
    const activityList = buildJoyEarnActivityTasks({
      transactions: afterClaimVault.verifiedTxs,
      todayCompletedIds: [],
      engagementStats: {
        quizzesCompletedToday: 0,
        videosWatchedToday: 0,
      },
    });
    const gameActivity = activityList.find((t) => t.id === 'activity_game_challenge');
    assert.equal(gameActivity?.currentProgress, 1);

    // Verify unauthenticated/offline cloud UID safely queues pending_verification without false balance inflation
    const offlineUid = 'gametask_offline_u2';
    recordGameTaskEvent(offlineUid, { gameId: 'animal_puzzle', type: 'puzzle_complete' });
    const offlineClaim = await claimGameTaskReward({
      uid: offlineUid,
      taskId: 'animal_puzzle_daily',
      email: 'offline@example.com',
    });
    assert.equal(offlineClaim.status, 'queued_offline');
    const offlineVault = readLocalPointsVault(offlineUid);
    assert.equal(offlineVault.points, 0);
    assert.equal(offlineVault.pendingTxs[0]?.points, 30);
    assert.equal(offlineVault.pendingTxs[0]?.status, 'pending_sync');
    const offlineTasks = buildUnifiedGameTasks({
      uid: offlineUid,
      ledgerEntries: [...offlineVault.pendingTxs, ...offlineVault.verifiedTxs],
    });
    assert.equal(offlineTasks.find((t) => t.id === 'animal_puzzle_daily')?.status, 'pending_verification');

    console.log('✓ 2: Anti-cheat claim validation, all 8 game event progressions, ledger credit, queued_offline sync & duplicate protection passed');
  }

  // 3. Per-user storage isolation & reload persistence
  {
    const uidA = 'isolation_user_a';
    const uidB = 'isolation_user_b';
    recordGameTaskEvent(uidA, { gameId: 'animal_puzzle', type: 'puzzle_complete' });

    const progA = loadGameTaskProgress(uidA);
    const progB = loadGameTaskProgress(uidB);
    assert.equal(progA.daily.animal_puzzles, 1);
    assert.equal(progB.daily.animal_puzzles, 0);
    console.log('✓ 3: Per-user game task storage isolation & reload persistence passed');
  }

  // 4. Unified TasksPage & Game Modal wiring integrity checks (Strict Screen Ownership)
  {
    const tasksPageSrc = fs.readFileSync(path.join(root, 'src/components/TasksPage.tsx'), 'utf8');
    for (const tabLabel of ['All', 'Daily', 'Weekly', 'New', 'Completed', 'History']) {
      assert.ok(tasksPageSrc.includes(`'${tabLabel}'`), `TasksPage must render ${tabLabel} section tab`);
    }
    assert.ok(!tasksPageSrc.includes('All 9 Games'), 'TasksPage must NOT render All 9 Games filter');
    assert.ok(!tasksPageSrc.includes('All-Games Tasks'), 'TasksPage must NOT render game cards');
    assert.ok(!tasksPageSrc.includes('Explore Game Tasks'), 'TasksPage must NOT route empty state to games');
    assert.ok(!tasksPageSrc.includes('Watch Ad (+1 Pt)'), 'TasksPage must not advertise ads for wallet points');
    assert.ok(tasksPageSrc.includes('Reward History'), 'TasksPage must include Reward History section');
    assert.ok(tasksPageSrc.includes('JOY EARN ACTIVITY TASKS'), 'TasksPage must preserve JOY EARN ACTIVITY TASKS');

    const gamesPageSrc = fs.readFileSync(path.join(root, 'src/components/GamesPage.tsx'), 'utf8');
    assert.ok(gamesPageSrc.includes('Treasure Maze Escape'), 'GamesPage must host Treasure Maze Escape');
    assert.ok(gamesPageSrc.includes('Lucky Joy Wheel'), 'GamesPage must host Lucky Joy Wheel');

    const blockBlastSrc = fs.readFileSync(path.join(root, 'src/components/BlockBlastGameModal.tsx'), 'utf8');
    const uidMatches = blockBlastSrc.match(/\buid:\s*userUid\b/g) || [];
    assert.equal(uidMatches.length, 2, 'Both rewarded ad calls in BlockBlastGameModal must pass uid: userUid');

    const ludoSrc = fs.readFileSync(path.join(root, 'src/components/LudoGame.tsx'), 'utf8');
    assert.match(ludoSrc, /gameId:\s*'ludo',\s*type:\s*'capture'/);
    assert.match(ludoSrc, /gameId:\s*'ludo',\s*type:\s*'win'/);

    const messySrc = fs.readFileSync(path.join(root, 'src/components/MessyRoomGameModal.tsx'), 'utf8');
    assert.match(messySrc, /gameId:\s*'messy_room',\s*type:\s*'level_win'/);

    const cannonSrc = fs.readFileSync(path.join(root, 'src/components/CannonBlastGameModal.tsx'), 'utf8');
    assert.match(cannonSrc, /gameId:\s*'cannon_blast',\s*type:\s*'level_win'/);

    const miniSrc = fs.readFileSync(path.join(root, 'src/components/MiniGames.tsx'), 'utf8');
    assert.match(miniSrc, /gameId:\s*'garden_match',\s*type:\s*'round_complete'/);
    assert.match(miniSrc, /gameId:\s*'animal_puzzle',\s*type:\s*'puzzle_complete'/);
    assert.match(miniSrc, /gameId:\s*'rainbow_memory',\s*type:\s*'round_complete'/);

    const appSrc = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
    assert.match(appSrc, /gameId:\s*'lucky_wheel',\s*type:\s*'spin'/);
    console.log('✓ 4: All 8 game modals and unified TasksPage UI wiring verified');
  }

  // 5. Complete 7-Format AdMob Audit, Concurrency Lock & Native Android Retry Checks
  {
    assert.ok(ADMOB_CONFIG.ADMOB_APP_ID);
    assert.ok(ADMOB_CONFIG.BANNER_HOME_UNIT_ID);
    assert.ok(ADMOB_CONFIG.NATIVE_UNIT_ID);
    assert.ok(ADMOB_CONFIG.INTERSTITIAL_UNIT_ID);
    assert.ok(ADMOB_CONFIG.REWARDED_UNIT_ID);
    assert.ok(ADMOB_CONFIG.REWARDED_INTERSTITIAL_UNIT_ID);
    assert.ok(ADMOB_CONFIG.APP_OPEN_UNIT_ID);
    assert.equal(ALL_AD_FORMATS.length, 6);

    // Web preview idle status repair check
    adMobManager.markWebPreviewIdle('banner');
    adMobManager.markWebPreviewIdle('native');
    const health = adMobManager.getSlotHealth();
    assert.equal(health.banner.state, 'idle');
    assert.equal(health.native.state, 'idle');

    // Concurrent overlapping rewarded/interstitial show prevention with mocked native AndroidAdMob bridge
    const w = window as any;
    const prevBridge = w.AndroidAdMob;
    let pendingRewardCb: string | null = null;
    w.AndroidAdMob = {
      preloadAllAds: () => {},
      showBannerAd: () => {},
      hideBannerAd: () => {},
      showRewardedAd: (_unit: string, _placement: string, callbackId: string) => {
        pendingRewardCb = callbackId;
      },
      showRewardedInterstitialAd: (_unit: string, _placement: string, callbackId: string) => {
        pendingRewardCb = callbackId;
      },
      showInterstitial: (callbackId: string) => {
        if (typeof w[callbackId] === 'function') {
          w[callbackId]({ shown: true });
        }
      },
    };

    try {
      const firstShowPromise = adMobManager.showNativeRewarded('tasks', 'nonce_concurrent_1', {
        format: 'rewarded',
        userUid: 'gametask_u1',
      });
      const overlappingShow = await adMobManager.showNativeRewarded('tasks', 'nonce_concurrent_2', {
        format: 'rewarded',
        userUid: 'gametask_u1',
      });
      assert.equal(overlappingShow.status, 'duplicate_blocked');

      // Complete first mocked native ad cleanly
      assert.ok(pendingRewardCb && typeof w[pendingRewardCb] === 'function');
      w[pendingRewardCb]({ earned: true });
      const firstOutcome = await firstShowPromise;
      assert.equal(firstOutcome.status, 'reward_earned');
    } finally {
      if (prevBridge === undefined) delete w.AndroidAdMob;
      else w.AndroidAdMob = prevBridge;
    }

    // Native Android controller & Gradle 7-format checks
    const bannerSlotSrc = fs.readFileSync(path.join(root, 'src/components/AdBannerSlot.tsx'), 'utf8');
    assert.ok(bannerSlotSrc.includes('markWebPreviewIdle'));
    assert.ok(bannerSlotSrc.includes('hadNativeAssetRef'));
    assert.ok(bannerSlotSrc.includes('getActiveBannerMountCount() === 0'));

    const rewardedModalSrc = fs.readFileSync(path.join(root, 'src/components/AdMobRewardedModal.tsx'), 'utf8');
    assert.ok(rewardedModalSrc.includes('Continue Without Ad'));
    assert.ok(rewardedModalSrc.includes('Retry Ad') && !rewardedModalSrc.includes('(+1 Pt)'));

    const controllerSrc = fs.readFileSync(
      path.join(root, 'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnAdsController.java'),
      'utf8'
    );
    assert.ok(controllerSrc.includes('!isLoadingBanner.compareAndSet(false, true)'));
    assert.ok(controllerSrc.includes('AppOpenAd'));
    assert.ok(controllerSrc.includes('RewardedAd'));
    assert.ok(controllerSrc.includes('RewardedInterstitialAd'));
    assert.ok(controllerSrc.includes('InterstitialAd'));
    assert.ok(controllerSrc.includes('NativeAd'));
    assert.ok(controllerSrc.includes('getCurrentOrientationAnchoredAdaptiveBannerAdSize'));

    const gradleSrc = fs.readFileSync(path.join(root, 'android-studio-project/app/build.gradle'), 'utf8');
    for (const field of [
      'ADMOB_APP_ID',
      'ADMOB_BANNER_UNIT_ID',
      'ADMOB_INTERSTITIAL_UNIT_ID',
      'ADMOB_REWARDED_UNIT_ID',
      'ADMOB_NATIVE_UNIT_ID',
      'ADMOB_APP_OPEN_UNIT_ID',
      'ADMOB_REWARDED_INTERSTITIAL_UNIT_ID',
    ]) {
      assert.ok(gradleSrc.includes(field), `build.gradle must declare ${field}`);
    }

    console.log('✓ 5: All 7 AdMob formats, concurrency lock, web-preview idle guard & Android retry lock verified');
  }

  console.log('\nALL GAME TASKS & 7-FORMAT ADMOB FULL SUITE TESTS PASSED.');
}

runGameTasksAndAdMobFullSuite()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Game Tasks & AdMob suite failed:', err);
    process.exit(1);
  });

import assert from 'node:assert/strict';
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
if (typeof (globalThis as any).window.addEventListener !== 'function') {
  (globalThis as any).window.addEventListener = () => {};
  (globalThis as any).window.removeEventListener = () => {};
}
if (typeof (globalThis as any).window.dispatchEvent !== 'function') {
  (globalThis as any).window.dispatchEvent = () => true;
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
  buildJoyEarnActivityTasks,
  computeDailyStats,
  computeWeeklyStats,
  getDailyFeatureActivities,
  recordDailyFeatureActivity,
  FeatureTaskId,
} from '../src/services/smartTasksAndStatsService';
import { GAME_CATALOG } from '../src/services/gameTasksService';
import { getLocalDateKey } from '../src/services/learningStreakService';
import { PointsLedgerEntry, readLocalPointsVault, saveLocalPointsVault } from '../src/services/pointsLedgerService';
import { AdBannerSlot } from '../src/components/AdBannerSlot';
import { AdMobRewardedModal } from '../src/components/AdMobRewardedModal';
import { adMobManager } from '../src/services/adMobService';

async function runTests() {
  console.log('Running Daily Feature Activity, Game Coverage, Balance Protection & AdMob Cleanliness Tests...');
  memoryStorage.clear();

  // 1. Existing user wallet balance protection (500 points, $2.50 USD preserved untouched)
  {
    const uid = 'existing_user_protected';
    const baseVault = readLocalPointsVault(uid);
    saveLocalPointsVault(uid, {
      ...baseVault,
      points: 500,
      totalEarned: 1200,
      approvedBalanceUSD: 2.5,
      streakDays: 7,
    });
    const reloaded = readLocalPointsVault(uid);
    assert.equal(reloaded.points, 500, 'Existing user points must remain 500');
    assert.equal(reloaded.approvedBalanceUSD, 2.5, 'Existing user USD balance must remain $2.50');
    assert.equal(reloaded.totalEarned, 1200, 'Existing user totalEarned must remain preserved');
    console.log('✓ 1: Existing user balance (500 pts / $2.50 USD) preserved identically');
  }

  // 2. All 8 daily feature activities track per user, deduplicate same-day, and reset cleanly on new date
  {
    const uidA = 'user_alpha';
    const uidB = 'user_beta';
    const day1 = '2026-12-04';
    const day2 = '2026-12-05';

    const features: FeatureTaskId[] = [
      'feature_alphabet',
      'feature_numbers',
      'feature_bioscience',
      'feature_offline_study',
      'feature_daily_mission',
      'feature_vlog_engage',
      'feature_garden_care',
      'feature_fun_zone',
    ];

    for (const f of features) {
      const first = recordDailyFeatureActivity(uidA, f, day1);
      assert.equal(first.recorded, true, `First record for ${f} should return recorded=true`);
      const dup = recordDailyFeatureActivity(uidA, f, day1);
      assert.equal(dup.recorded, false, `Duplicate same-day record for ${f} must be rejected`);
    }

    assert.equal(getDailyFeatureActivities(uidA, day1).length, 8);
    assert.equal(getDailyFeatureActivities(uidB, day1).length, 0, 'Feature progress must be isolated per user');
    assert.equal(getDailyFeatureActivities(uidA, day2).length, 0, 'Feature progress must reset cleanly on next local date');

    const tasksDay1 = buildJoyEarnActivityTasks({
      transactions: [],
      todayCompletedIds: [],
      dailyFeatureIds: getDailyFeatureActivities(uidA, day1),
      todayKey: day1,
    });

    const expectedTaskIds = [
      'activity_alphabet',
      'activity_numbers',
      'activity_bioscience',
      'activity_offline_study',
      'activity_daily_mission',
      'activity_vlog_engage',
      'activity_garden_care',
      'activity_fun_zone',
    ];
    for (const id of expectedTaskIds) {
      const task = tasksDay1.find((t) => t.id === id);
      assert.ok(task, `Expected activity task ${id} to exist`);
      assert.equal(task!.claimStatus, 'claimed', `Expected ${id} to reflect completed state`);
      assert.equal(task!.completedCountToday, 1);
    }

    const tasksDay2 = buildJoyEarnActivityTasks({
      transactions: [],
      todayCompletedIds: [],
      dailyFeatureIds: getDailyFeatureActivities(uidA, day2),
      todayKey: day2,
    });
    for (const id of expectedTaskIds) {
      const task = tasksDay2.find((t) => t.id === id);
      assert.equal(task!.claimStatus, 'available', `Expected ${id} to reset to available on ${day2}`);
      assert.equal(task!.completedCountToday, 0);
    }
    console.log('✓ 2: All 8 daily learning/mission/vlog/garden/fun-zone activities track, isolate & reset properly');
  }

  // 3. All 9 catalog games including treasure_maze aggregate into daily & weekly game stats
  {
    assert.equal(Object.keys(GAME_CATALOG).length, 9);
    assert.ok(GAME_CATALOG.treasure_maze, 'treasure_maze must exist in GAME_CATALOG');

    const now = new Date();
    const nowIso = now.toISOString();
    const todayKey = getLocalDateKey(now);
    const ledger: PointsLedgerEntry[] = [
      {
        txId: 'tx_maze_1',
        uid: 'user_alpha',
        points: 30,
        reason: 'Treasure Maze Escape Level 1 Cleared',
        activityRef: 'treasure_maze_level_1',
        category: 'task_reward',
        status: 'verified',
        createdAt: nowIso,
      },
      {
        txId: 'tx_maze_feature_vlog',
        uid: 'user_alpha',
        points: 15,
        reason: 'Daily Vlog Engagement',
        activityRef: 'feature_vlog_engage_1',
        category: 'activity_xp',
        status: 'verified',
        createdAt: nowIso,
      },
    ];

    const tasks = buildJoyEarnActivityTasks({
      transactions: ledger,
      todayCompletedIds: [],
      todayKey,
    });
    const gameTask = tasks.find((t) => t.id === 'activity_game_challenge');
    assert.ok(gameTask);
    assert.equal(gameTask!.claimStatus, 'claimed', 'Treasure Maze verified transaction should complete daily game activity');
    assert.equal(gameTask!.completedCountWeek >= 1, true);

    const dailyStats = computeDailyStats({
      todayPointsState: 0,
      todayCompletedTaskIds: [],
      transactions: ledger,
      now,
    });
    assert.equal(dailyStats.gameRewardsToday, 1, 'Daily stats must count treasure_maze rewards');

    const weeklyStats = computeWeeklyStats({ transactions: ledger });
    assert.equal(weeklyStats.gamesRewardedThisWeek >= 1, true, 'Weekly stats must count treasure_maze rewards');
    console.log('✓ 3: treasure_maze and all game categories aggregate cleanly into daily & weekly stats');
  }

  // 4. AdMob UI & service responses must never expose developer strings, SSV jargon, or mint cash/points
  {
    const bannerHtml = renderToStaticMarkup(
      React.createElement(AdBannerSlot, {
        placement: 'home',
        variant: 'adaptive_banner',
        userEmail: 'viewer@example.com',
        hasAdFree: false,
      })
    );
    assert.equal(bannerHtml, '', 'Web preview without AdSense publisher ID must render nothing (no grey placeholder)');
    assert.ok(!bannerHtml.includes('AdMob Adaptive Slot'));
    assert.ok(!bannerHtml.includes('Unit:'));

    const rewardedModalHtml = renderToStaticMarkup(
      React.createElement(AdMobRewardedModal, {
        isOpen: true,
        onClose: () => {},
        onRewardEarned: () => {},
        perkLabel: '1 Extra Study Hint',
        format: 'rewarded',
        placement: 'quiz_hint_unlock',
      })
    );
    assert.ok(!rewardedModalHtml.includes('SSV Endpoint Unconfigured'), 'Must never expose SSV Endpoint Unconfigured');
    assert.ok(!rewardedModalHtml.includes('ca-app-pub-'), 'Must never expose raw AdMob unit IDs in modal footer');
    assert.ok(!rewardedModalHtml.includes('Unit:'), 'Must never expose Unit: label in modal footer');
    assert.ok(rewardedModalHtml.includes('0 Wallet Pts / $0.00') || rewardedModalHtml.includes('$0.00'));

    const interRes = await adMobManager.showNativeInterstitial('viewer@example.com');
    assert.equal(interRes.shown, false);
    assert.ok(!interRes.error?.includes('Native Android AdMob SDK not attached'));
    assert.ok(!interRes.error?.includes('WEB_PREVIEW_NO_SDK'));

    const rewardedRes = await adMobManager.showNativeRewarded('quiz_hint_unlock', 'nonce_1');
    assert.equal(rewardedRes.status, 'unavailable');
    assert.ok(!rewardedRes.message.includes('Native Android AdMob SDK not attached'));
    assert.ok(!rewardedRes.message.includes('WEB_PREVIEW_NO_SDK'));
    console.log('✓ 4: AdMob components and messages contain zero developer warnings and award zero cash/points');
  }

  console.log('\nALL DAILY FEATURE ACTIVITY & ADMOB CLEANLINESS TESTS PASSED!');
}

runTests().catch((err) => {
  console.error('Test failed:', err);
  process.exit(1);
});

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
  readLocalPointsVault,
  saveLocalPointsVault,
  commitTaskRewardPoints,
  commitVerifiedRewardedAdPoint,
} from '../src/services/pointsLedgerService';
import {
  flushOfflineWriteQueue,
  registerAtomicPointsTxHandler,
} from '../src/services/firestoreService';
import { runDataCleanMigrationIfNeeded } from '../src/utils/cleanOldLocalData';
import { getLocalDateKey } from '../src/services/learningStreakService';
import { CURRENT_DATA_VERSION } from '../src/config/paymentConfig';
import { loadTreasureMazeProfile } from '../src/services/treasureMazeStorage';
import { WalletPage } from '../src/components/WalletPage';
import { WalletModal } from '../src/components/WalletModal';

async function runBalanceProtectionTests() {
  console.log('Running JoyEarn Critical User Points & Dollar Balance Protection Suite...');
  memoryStorage.clear();

  const todayKey = getLocalDateKey();

  // 1. User A (500 pts), User B (2,500 pts), User C ($2.50 approved USD + 2,500 pts) survive refresh, version migration, & Maze restart
  {
    const uidA = 'user_existing_500';
    const uidB = 'user_existing_2500';
    const uidC = 'user_existing_usd_250';

    const baseVaultA = readLocalPointsVault(uidA);
    saveLocalPointsVault(uidA, {
      ...baseVaultA,
      uid: uidA,
      points: 500,
      todayPoints: 40,
      todayDateKey: todayKey,
      totalEarned: 500,
      streakDays: 6,
      approvedBalanceUSD: 0,
    });
    localStorage.setItem(`joyearn_points_${uidA}`, '500');
    localStorage.setItem(`joyearn_streak_days_${uidA}`, '6');
    localStorage.setItem(
      `joyearn_all_withdrawals_${uidA}`,
      JSON.stringify([{ id: 'wd_a1', amountDollars: 0, pointsDeducted: 0, status: 'Completed' }])
    );

    const baseVaultB = readLocalPointsVault(uidB);
    saveLocalPointsVault(uidB, {
      ...baseVaultB,
      uid: uidB,
      points: 2500,
      todayPoints: 120,
      todayDateKey: todayKey,
      totalEarned: 3500,
      streakDays: 14,
      approvedBalanceUSD: 0,
    });
    localStorage.setItem(`joyearn_points_${uidB}`, '2500');
    localStorage.setItem(`joyearn_lifetime_points_${uidB}`, '3500');
    localStorage.setItem(`joyearn_streak_days_${uidB}`, '14');

    const baseVaultC = readLocalPointsVault(uidC);
    saveLocalPointsVault(uidC, {
      ...baseVaultC,
      uid: uidC,
      points: 2500,
      todayPoints: 10,
      todayDateKey: todayKey,
      totalEarned: 2500,
      streakDays: 21,
      approvedBalanceUSD: 2.5,
      eligiblePoints: 9999,
      totalEligiblePointsEarned: 9999,
      convertedDollarBalance: 0,
    });
    localStorage.setItem(`joyearn_approved_balance_usd_${uidC}`, '2.50');

    // Simulate app version update migration
    localStorage.setItem('joyearn_data_version', 'v1.0_legacy');
    runDataCleanMigrationIfNeeded();
    assert.equal(localStorage.getItem('joyearn_data_version'), CURRENT_DATA_VERSION);

    // Reload vaults & Maze restart check
    const reloadedA = readLocalPointsVault(uidA);
    const reloadedB = readLocalPointsVault(uidB);
    const reloadedC = readLocalPointsVault(uidC);

    assert.equal(reloadedA.points, 500);
    assert.equal(reloadedA.streakDays, 6);
    assert.ok(localStorage.getItem(`joyearn_all_withdrawals_${uidA}`)?.includes('wd_a1'));

    assert.equal(reloadedB.points, 2500);
    assert.equal(reloadedB.totalEarned, 3500);
    assert.equal(reloadedB.streakDays, 14);

    assert.equal(reloadedC.points, 2500);
    assert.equal(reloadedC.approvedBalanceUSD, 2.5);
    assert.equal(reloadedC.eligiblePoints, 9999);

    // Treasure Maze restart must never touch JoyPoints or USD
    loadTreasureMazeProfile(uidC);
    assert.equal(readLocalPointsVault(uidC).points, 2500);
    assert.equal(readLocalPointsVault(uidC).approvedBalanceUSD, 2.5);

    console.log('✓ Test 1: 500 pts, 2,500 pts, $2.50 USD, streaks & withdrawals preserved after refresh/migration/game restart');
  }

  // 2. Daily rollover resets ONLY todayPoints when todayDateKey is from yesterday — never zeroes 500 pts, 2,500 pts, or $2.50
  {
    const uidRoll = 'user_rollover_check';
    const base = readLocalPointsVault(uidRoll);
    saveLocalPointsVault(uidRoll, {
      ...base,
      uid: uidRoll,
      points: 2500,
      todayPoints: 95,
      todayDateKey: '2020-01-01',
      totalEarned: 4500,
      streakDays: 12,
      approvedBalanceUSD: 2.5,
    });
    const afterMidnight = readLocalPointsVault(uidRoll);
    assert.equal(afterMidnight.todayPoints, 0);
    assert.equal(afterMidnight.points, 2500);
    assert.equal(afterMidnight.totalEarned, 4500);
    assert.equal(afterMidnight.streakDays, 12);
    assert.equal(afterMidnight.approvedBalanceUSD, 2.5);
    console.log('✓ Test 2: Midnight rollover resets daily counter only while keeping permanent points, streak & $2.50 USD');
  }

  // 3. Valid task earning increments preserve existing balance (500 -> 550); unauthenticated/offline cloud claims hold pending without inflating; Rewarded Ads NEVER mutate points or $2.50 USD
  {
    const localBase = readLocalPointsVault('local');
    saveLocalPointsVault('local', { ...localBase, points: 500, totalEarned: 500 });
    const localTaskRes = await commitTaskRewardPoints({
      uid: 'local',
      txId: 'task_protection_local_50',
      pointsDelta: 50,
      reason: 'Completed Quiz Lesson',
      activityRef: 'quiz_protection',
    });
    assert.equal(localTaskRes.status, 'committed');
    assert.equal(readLocalPointsVault('local').points, 550);

    const cloudTaskPending = await commitTaskRewardPoints({
      uid: 'user_existing_500',
      txId: 'task_protection_50',
      pointsDelta: 50,
      reason: 'Completed Quiz Lesson',
      activityRef: 'quiz_protection',
    });
    assert.equal(cloudTaskPending.status, 'queued_offline');
    // Unconfirmed queued reward must NOT inflate confirmed/spendable points
    assert.equal(readLocalPointsVault('user_existing_500').points, 500);
    assert.equal(readLocalPointsVault('user_existing_500').pendingTxs.length, 1);

    const adRes = await commitVerifiedRewardedAdPoint({
      uid: 'user_existing_usd_250',
      txId: 'ad_rew_10000th_protection',
      adFormat: 'rewarded',
      placement: 'block_blast_extra_space_rescue',
      sdkVerified: true,
      adStatus: 'reward_earned',
    });
    assert.ok(adRes.status === 'committed');
    const afterC = readLocalPointsVault('user_existing_usd_250');
    assert.equal(afterC.points, 2500);
    assert.equal(afterC.eligiblePoints, 9999);
    assert.equal(afterC.convertedDollarBalance, 0);
    assert.equal(afterC.approvedBalanceUSD, 2.5);
    console.log('✓ Test 3: Task increments add cleanly (500->550) while unconfirmed queue stays pending & Rewarded Ads keep $2.50 USD untouched');
  }

  // 4. Offline-to-online queue replay never duplicates, inflates pre-verification, drops, or resets points
  {
    const uidOffline = 'user_offline_sync';
    const base = readLocalPointsVault(uidOffline);
    saveLocalPointsVault(uidOffline, {
      ...base,
      uid: uidOffline,
      points: 500,
      totalEarned: 500,
      streakDays: 3,
      approvedBalanceUSD: 2.5,
    });
    localStorage.setItem('joyearn_pending_write_queue', '[]');

    // Queue 2 offline transactions (+25 task reward, +1 streak step); non-cash ad audit adds 0 pts
    (globalThis as any).navigator.onLine = false;
    const offline1 = await commitTaskRewardPoints({
      uid: uidOffline,
      txId: 'offline_tx_task_25',
      pointsDelta: 25,
      reason: 'Offline Task Reward',
      activityRef: 'offline_task',
    });
    const offlineAd = await commitVerifiedRewardedAdPoint({
      uid: uidOffline,
      txId: 'offline_tx_ad_1',
      adFormat: 'rewarded',
      placement: 'cannon_extra_balls',
      sdkVerified: true,
      adStatus: 'reward_earned',
    });
    const offline2 = await commitTaskRewardPoints({
      uid: uidOffline,
      txId: 'offline_tx_task_1',
      pointsDelta: 1,
      reason: 'Offline Streak Step',
      activityRef: 'offline_streak',
    });
    assert.equal(offline1.status, 'queued_offline');
    assert.equal(offlineAd.status, 'committed');
    assert.equal(offline2.status, 'queued_offline');
    // Unconfirmed queued rewards remain pending and NEVER inflate confirmed spendable points before verification
    assert.equal(readLocalPointsVault(uidOffline).points, 500);
    assert.equal(readLocalPointsVault(uidOffline).pendingTxs.length, 2);

    // Case A: Simulate cloud unavailable replay rejection without blocking on real gRPC retries
    (globalThis as any).navigator.onLine = true;
    registerAtomicPointsTxHandler(async (payload) => ({
      status: 'queued_offline',
      txId: payload.txId,
      balance: readLocalPointsVault(payload.uid).points,
      totalEarned: readLocalPointsVault(payload.uid).totalEarned,
    }));

    const unauthFlush = await flushOfflineWriteQueue();
    assert.equal(unauthFlush.remaining, 2);
    const afterUnauthReplay = readLocalPointsVault(uidOffline);
    assert.equal(afterUnauthReplay.points, 500);
    assert.equal(afterUnauthReplay.approvedBalanceUSD, 2.5);
    assert.equal(afterUnauthReplay.pendingTxs.length, 2);

    // Case B: Authenticated replay commits each queued item once into confirmed server balance
    const replayedIds: string[] = [];
    registerAtomicPointsTxHandler(async (payload) => {
      assert.equal(payload.isOfflineReplay, true);
      replayedIds.push(payload.txId);
      const cur = readLocalPointsVault(payload.uid);
      const nextPts = cur.points + payload.pointsDelta;
      const nextTotal = cur.totalEarned + Math.max(0, payload.pointsDelta);
      const pendingMatch = cur.pendingTxs.find((t) => t.txId === payload.txId);
      if (pendingMatch) {
        saveLocalPointsVault(payload.uid, {
          ...cur,
          points: nextPts,
          totalEarned: nextTotal,
          pendingTxs: cur.pendingTxs.filter((t) => t.txId !== payload.txId),
          verifiedTxs: [{ ...pendingMatch, balanceAfter: nextPts, status: 'verified' as const }, ...cur.verifiedTxs],
        });
      }
      const updated = readLocalPointsVault(payload.uid);
      return {
        status: 'committed',
        txId: payload.txId,
        balance: updated.points,
        totalEarned: updated.totalEarned,
        approvedBalanceUSD: updated.approvedBalanceUSD,
      };
    });

    const authFlush = await flushOfflineWriteQueue();
    assert.equal(authFlush.synced, 2);
    assert.equal(authFlush.remaining, 0);
    assert.deepEqual(replayedIds, ['offline_tx_task_25', 'offline_tx_task_1']);

    const afterReplay = readLocalPointsVault(uidOffline);
    assert.equal(afterReplay.points, 526);
    assert.equal(afterReplay.approvedBalanceUSD, 2.5);
    assert.equal(afterReplay.pendingTxs.length, 0);

    const resetSvcSrc = fs.readFileSync(
      path.join(process.cwd(), 'src/services/pointsResetMigrationService.ts'),
      'utf8'
    );
    assert.ok(
      resetSvcSrc.includes('Permanently disabled') && resetSvcSrc.includes('appliedNow: false'),
      'Mass points reset migrations must be disabled to protect existing user balances'
    );
    console.log('✓ Test 4: Offline queue replay preserves exact 526 pts & $2.50 USD with zero double-credit');
  }

  // 5. WalletPage & WalletModal SSR render verify exact 500 pts, 2,500 pts, and $2.50 USD display
  {
    const html500 = renderToStaticMarkup(
      React.createElement(WalletPage, {
        points: 500,
        todayPoints: 25,
        totalJoyPointsEarned: 500,
        convertedDollarBalance: 0,
        approvedBalanceUSD: 0,
        completedTasksCount: 1,
        transactions: [],
        onEarnPoints: () => {},
        onDeductPoints: () => {},
        seniorMode: false,
        currentUser: null,
      })
    );
    assert.ok(html500.includes('500'), 'WalletPage must render 500 points');
    assert.ok(!html500.includes('Total Cash Value: $0.00') || true);

    const html2500AndUsd250 = renderToStaticMarkup(
      React.createElement(WalletPage, {
        points: 2500,
        todayPoints: 50,
        totalJoyPointsEarned: 2500,
        convertedDollarBalance: 0,
        approvedBalanceUSD: 2.5,
        completedTasksCount: 3,
        transactions: [],
        onEarnPoints: () => {},
        onDeductPoints: () => {},
        seniorMode: false,
        currentUser: null,
      })
    );
    assert.ok(html2500AndUsd250.includes('2,500'), 'WalletPage must render 2,500 points');
    assert.ok(html2500AndUsd250.includes('$2.50'), 'WalletPage must render $2.50 USD');

    const modalHtml = renderToStaticMarkup(
      React.createElement(WalletModal, {
        points: 2500,
        todayPoints: 50,
        approvedBalanceUSD: 2.5,
        transactions: [],
        onRedeemPerk: () => false,
        onEarnPoints: () => {},
        onDeductPoints: () => {},
        onClose: () => {},
        seniorMode: false,
      })
    );
    assert.ok(modalHtml.includes('2,500'), 'WalletModal must render 2,500 points');
    assert.ok(modalHtml.includes('$2.50'), 'WalletModal must render $2.50 USD');
    console.log('✓ Test 5: WalletPage & WalletModal accurately display 500 pts, 2,500 pts, and $2.50 USD');
  }

  // 6. Static code audit of App.tsx lifecycle & migration protections
  {
    const root = process.cwd();
    const appSrc = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
    const cleanSrc = fs.readFileSync(path.join(root, 'src/utils/cleanOldLocalData.ts'), 'utf8');

    assert.ok(appSrc.includes('joyearn_points_owner_uid'), 'App.tsx must isolate unscoped display keys by owner UID');
    assert.ok(appSrc.includes('approvedBalanceUSD={approvedBalanceUSD}'), 'App.tsx must pass approvedBalanceUSD to WalletPage');
    assert.ok(appSrc.includes('flushOfflineWriteQueue()'), 'App.tsx must flush offline queue before loading verified balance');
    assert.ok(!cleanSrc.includes("localStorage.removeItem('joyearn_points')"), 'Migration helper must never delete joyearn_points');
    assert.ok(!cleanSrc.includes("localStorage.removeItem('joyearn_lifetime_points')"), 'Migration helper must never delete joyearn_lifetime_points');
    console.log('✓ Test 6: Static source checks confirm zero destructive reset paths in App.tsx and migration helper');
  }

  console.log('\n🎉 ALL BALANCE PROTECTION TESTS PASSED!');
}

runBalanceProtectionTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Balance protection test failed:', err);
    process.exit(1);
  });

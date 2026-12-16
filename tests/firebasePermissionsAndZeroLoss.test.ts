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
  loadVerifiedUserBalance,
} from '../src/services/pointsLedgerService';
import {
  flushOfflineWriteQueue,
  queueWriteLocally,
  loadUserDataFromCloud,
  syncUserDataToCloud,
  registerAtomicPointsTxHandler,
} from '../src/services/firestoreService';
import { runDataCleanMigrationIfNeeded } from '../src/utils/cleanOldLocalData';
import { loadTreasureMazeProfile } from '../src/services/treasureMazeStorage';
import { getLocalDateKey } from '../src/services/learningStreakService';
import { WalletPage } from '../src/components/WalletPage';

// Minimal deterministic rule-model mirror matching firestore.rules assertions for unit checks
interface MockAuth {
  uid: string;
  email?: string | null;
  email_verified?: boolean;
}

function isValidId(id: string): boolean {
  return typeof id === 'string' && id.length > 0 && id.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(id);
}

function isAdminAuth(auth: MockAuth | null): boolean {
  return Boolean(
    auth &&
      typeof auth.email === 'string' &&
      auth.email.toLowerCase() === 'joyearnlearner@gmail.com' &&
      auth.email_verified === true
  );
}

function canReadUserDoc(auth: MockAuth | null, userId: string): boolean {
  return Boolean(isValidId(userId) && auth && (auth.uid === userId || isAdminAuth(auth)));
}

function canReadRewardLedger(auth: MockAuth | null, userId: string, txId?: string): boolean {
  if (!isValidId(userId) || !auth) return false;
  if (txId !== undefined && !isValidId(txId)) return false;
  return auth.uid === userId || isAdminAuth(auth);
}

function canClientUpdateUserDoc(
  auth: MockAuth | null,
  userId: string,
  existing: Record<string, any>,
  incoming: Record<string, any>
): boolean {
  if (!isValidId(userId) || !auth) return false;
  if (isAdminAuth(auth)) return true;
  if (auth.uid !== userId) return false;

  if ('role' in incoming && incoming.role !== (existing.role ?? 'member')) return false;

  if ('approvedBalanceUSD' in incoming) {
    if (typeof incoming.approvedBalanceUSD !== 'number' || incoming.approvedBalanceUSD < 0) return false;
    if (incoming.approvedBalanceUSD > (existing.approvedBalanceUSD ?? 0)) return false;
  }

  if ('convertedDollarBalance' in incoming) {
    if (typeof incoming.convertedDollarBalance !== 'number' || incoming.convertedDollarBalance < 0) return false;
    if (incoming.convertedDollarBalance > (existing.convertedDollarBalance ?? 0)) return false;
  }

  if ('eligiblePoints' in incoming) {
    if (!Number.isInteger(incoming.eligiblePoints) || incoming.eligiblePoints < 0) return false;
    if (incoming.eligiblePoints > (existing.eligiblePoints ?? 0)) return false;
  }

  if ('totalEligiblePointsEarned' in incoming) {
    if (!Number.isInteger(incoming.totalEligiblePointsEarned)) return false;
    if (incoming.totalEligiblePointsEarned !== (existing.totalEligiblePointsEarned ?? 0)) return false;
  }

  const hasPointsField = 'points' in incoming || 'taskPoints' in incoming || 'referralPoints' in incoming;
  if (hasPointsField) {
    const prevPts = existing.points ?? 0;
    const nextPts = incoming.points;
    if (!Number.isInteger(nextPts) || nextPts < 0) return false;
    const isPreserveOrReduce = nextPts <= prevPts;
    const taskDelta = (incoming.taskPoints ?? 0) - (existing.taskPoints ?? 0);
    const refDelta = (incoming.referralPoints ?? 0) - (existing.referralPoints ?? 0);
    const validTask =
      'taskPoints' in incoming &&
      Number.isInteger(incoming.taskPoints) &&
      taskDelta > 0 &&
      taskDelta <= 500 &&
      nextPts - prevPts === taskDelta &&
      (incoming.eligiblePoints ?? 0) === (existing.eligiblePoints ?? 0) &&
      (incoming.totalEligiblePointsEarned ?? 0) === (existing.totalEligiblePointsEarned ?? 0);
    const validRef =
      'referralPoints' in incoming &&
      Number.isInteger(incoming.referralPoints) &&
      refDelta > 0 &&
      refDelta <= 50 &&
      nextPts - prevPts === refDelta &&
      (incoming.eligiblePoints ?? 0) === (existing.eligiblePoints ?? 0) &&
      (incoming.totalEligiblePointsEarned ?? 0) === (existing.totalEligiblePointsEarned ?? 0);
    if (!isPreserveOrReduce && !validTask && !validRef) return false;
  }

  if ('streakDays' in incoming) {
    if (!Number.isInteger(incoming.streakDays) || incoming.streakDays < 0) return false;
    if (incoming.streakDays > (existing.streakDays ?? 0) + 1) return false;
  }

  return true;
}

function canCreateRewardLedger(
  auth: MockAuth | null,
  userId: string,
  txId: string,
  data: Record<string, any>,
  alreadyExists: boolean
): boolean {
  if (!isValidId(userId) || !isValidId(txId) || !auth) return false;
  if (isAdminAuth(auth)) return true;
  if (auth.uid !== userId) return false;
  if (data.uid !== userId || data.txId !== txId) return false;
  if (!Number.isInteger(data.points) || data.points < -5000000) return false;
  if (alreadyExists) return false;
  const validDelta =
    data.points <= 0 ||
    (data.category === 'task_reward' && data.points >= 1 && data.points <= 500) ||
    (data.category === 'referral' && data.points >= 1 && data.points <= 50);
  if (!validDelta) return false;
  if (typeof data.reason !== 'string' || data.reason.length === 0 || data.reason.length > 200) return false;
  return true;
}

async function runTests() {
  console.log('Running Firebase Permissions & Zero Data Loss Verification Suite (8 Scenarios)...');
  memoryStorage.clear();
  const root = process.cwd();
  const rulesSrc = fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8');
  const pointsSvcSrc = fs.readFileSync(path.join(root, 'src/services/pointsLedgerService.ts'), 'utf8');
  const firestoreSvcSrc = fs.readFileSync(path.join(root, 'src/services/firestoreService.ts'), 'utf8');
  const appSrc = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');

  // Verify firestore.rules never uses insecure wildcard allow read, write: if true;
  assert.ok(!/allow\s+read\s*,\s*write\s*:\s*if\s+true\s*;/i.test(rulesSrc), 'firestore.rules must never allow public read/write');
  assert.ok(rulesSrc.includes("function isValidId(id)"), 'firestore.rules must validate document IDs');
  assert.ok(rulesSrc.includes("('email' in request.auth.token)"), 'isAdmin() must be null-safe on request.auth.token.email');

  // Scenario 1: Authenticated user reads own users/{uid} (rules + service auth gate)
  {
    const uid = 'auth_user_alpha_1';
    assert.equal(canReadUserDoc({ uid, email: 'user@example.com', email_verified: true }, uid), true);
    assert.equal(canReadUserDoc(null, uid), false);
    assert.ok(
      rulesSrc.includes('allow get: if isValidId(userId) && request.auth != null && (request.auth.uid == userId || isAdmin());'),
      'users/{userId} must allow authenticated owner get'
    );
    assert.ok(
      pointsSvcSrc.includes('verifyFirebaseSessionForUid') && firestoreSvcSrc.includes('ensureAuthenticatedFirestoreUser'),
      'Services must verify Firebase Auth UID & ID token before Firestore reads/writes'
    );
    console.log('✓ 1: Authenticated user own profile read & session verification gate verified');
  }

  // Scenario 2: Authenticated user reads own reward_ledger (allow get, list)
  {
    const uid = 'auth_user_alpha_2';
    assert.equal(canReadRewardLedger({ uid }, uid), true);
    assert.equal(canReadRewardLedger({ uid }, uid, 'ptx_task_1'), true);
    assert.equal(canReadRewardLedger(null, uid, 'ptx_task_1'), false);
    assert.ok(
      rulesSrc.includes('allow get: if isValidId(userId) && isValidId(txId) && request.auth != null && (request.auth.uid == userId || isAdmin());') &&
        rulesSrc.includes('allow list: if isValidId(userId) && request.auth != null && (request.auth.uid == userId || isAdmin());'),
      'reward_ledger must allow authenticated owner get & list'
    );
    console.log('✓ 2: Authenticated user own reward_ledger get & list permissions verified');
  }

  // Scenario 3: Cross-user access (users/{otherUid}, users/{otherUid}/reward_ledger/{tx}) blocked
  {
    const attacker: MockAuth = { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true };
    const victimUid = 'victim_uid_999';
    assert.equal(canReadUserDoc(attacker, victimUid), false);
    assert.equal(canReadRewardLedger(attacker, victimUid, 'tx_1'), false);
    assert.equal(canClientUpdateUserDoc(attacker, victimUid, { points: 500 }, { points: 500 }), false);
    assert.equal(
      canCreateRewardLedger(attacker, victimUid, 'tx_1', {
        uid: victimUid,
        txId: 'tx_1',
        points: 50,
        category: 'task_reward',
        reason: 'Cross-user tamper attempt',
      }, false),
      false
    );
    // Spoofed/local user cache mismatch must not call cloud write or escalate
    const cachedOnly = await loadUserDataFromCloud('joy_guest_spoof', true);
    assert.equal(cachedOnly, null);
    console.log('✓ 3: Cross-user read & write isolation enforced on users/{otherUid} and reward_ledger');
  }

  // Scenario 4: Direct client tampering of points, eligiblePoints, USD & role blocked by rules AND stripped in syncUserDataToCloud / App.tsx
  {
    const uid = 'tamper_test_user';
    const userAuth: MockAuth = { uid, email: 'member@example.com', email_verified: true };
    const existing = {
      uid,
      points: 500,
      taskPoints: 500,
      eligiblePoints: 0,
      totalEligiblePointsEarned: 0,
      convertedDollarBalance: 0,
      approvedBalanceUSD: 2.5,
      streakDays: 4,
      role: 'member',
    };

    // Blocked escalations
    assert.equal(canClientUpdateUserDoc(userAuth, uid, existing, { points: 99999 }), false);
    assert.equal(canClientUpdateUserDoc(userAuth, uid, existing, { eligiblePoints: 10000 }), false);
    assert.equal(canClientUpdateUserDoc(userAuth, uid, existing, { totalEligiblePointsEarned: 10000 }), false);
    assert.equal(canClientUpdateUserDoc(userAuth, uid, existing, { approvedBalanceUSD: 100 }), false);
    assert.equal(canClientUpdateUserDoc(userAuth, uid, existing, { convertedDollarBalance: 50 }), false);
    assert.equal(canClientUpdateUserDoc(userAuth, uid, existing, { role: 'admin' }), false);
    assert.equal(canClientUpdateUserDoc(userAuth, uid, existing, { streakDays: 10 }), false);

    // Allowed safe metadata update without inflating points/USD
    assert.equal(canClientUpdateUserDoc(userAuth, uid, existing, { points: 500, streakDays: 5, approvedBalanceUSD: 2.5 }), true);

    // Source verification that syncUserDataToCloud strips protected fields and App.tsx initializes new cloud profiles with 0 points/USD
    assert.ok(firestoreSvcSrc.includes('delete sanitizedCloud.approvedBalanceUSD;'));
    assert.ok(firestoreSvcSrc.includes('delete sanitizedCloud.eligiblePoints;'));
    assert.ok(firestoreSvcSrc.includes('delete sanitizedCloud.role;'));
    assert.ok(appSrc.includes('approvedBalanceUSD: 0') && appSrc.includes('points: 0'));
    console.log('✓ 4: Direct client inflation of points, eligiblePoints, USD, role & streakDays blocked');
  }

  // Scenario 5: Valid task_reward creation & duplicate txId rejection
  {
    const uid = 'task_reward_user';
    const userAuth: MockAuth = { uid };
    const validLedgerDoc = {
      uid,
      txId: 'ptx_lesson_1',
      points: 50,
      category: 'task_reward',
      reason: 'Completed lesson quiz',
    };
    assert.equal(canCreateRewardLedger(userAuth, uid, 'ptx_lesson_1', validLedgerDoc, false), true);
    // Duplicate txId blocked by !exists(...) rule
    assert.equal(canCreateRewardLedger(userAuth, uid, 'ptx_lesson_1', validLedgerDoc, true), false);
    // Reward > 500 or activity_xp positive blocked in rules
    assert.equal(
      canCreateRewardLedger(userAuth, uid, 'ptx_cheat', { ...validLedgerDoc, txId: 'ptx_cheat', points: 5000 }, false),
      false
    );
    assert.equal(
      canCreateRewardLedger(userAuth, uid, 'ptx_xp', { ...validLedgerDoc, txId: 'ptx_xp', category: 'activity_xp', points: 50 }, false),
      false
    );
    // Local service duplicate guard prevents double credit
    const base = readLocalPointsVault('local');
    saveLocalPointsVault('local', { ...base, points: 500, totalEarned: 500 });
    const first = await commitTaskRewardPoints({
      uid: 'local',
      txId: 'ptx_unique_50',
      pointsDelta: 50,
      reason: 'Completed Quiz',
      activityRef: 'quiz_1',
    });
    const second = await commitTaskRewardPoints({
      uid: 'local',
      txId: 'ptx_unique_50',
      pointsDelta: 50,
      reason: 'Completed Quiz',
      activityRef: 'quiz_1',
    });
    assert.equal(first.status, 'committed');
    assert.equal(second.status, 'duplicate');
    assert.equal(readLocalPointsVault('local').points, 550);
    console.log('✓ 5: Valid task_reward & idempotent duplicate txId protection verified');
  }

  // Scenario 6: Zero Data Loss — $0.01 USD, $2.50 USD, 500 pts, 2,500 pts, withdrawals & txs preserved
  {
    const uidSmall = 'user_zero_loss_small';
    const uidLarge = 'user_zero_loss_large';
    const todayKey = getLocalDateKey();

    saveLocalPointsVault(uidSmall, {
      ...readLocalPointsVault(uidSmall),
      uid: uidSmall,
      points: 500,
      totalEarned: 500,
      todayPoints: 20,
      todayDateKey: todayKey,
      streakDays: 3,
      approvedBalanceUSD: 0.01,
    });
    localStorage.setItem(
      `joyearn_all_withdrawals_${uidSmall}`,
      JSON.stringify([{ id: 'wd_s1', cashAmount: 100, status: 'Pending' }])
    );

    saveLocalPointsVault(uidLarge, {
      ...readLocalPointsVault(uidLarge),
      uid: uidLarge,
      points: 2500,
      totalEarned: 2500,
      todayPoints: 50,
      todayDateKey: todayKey,
      streakDays: 10,
      approvedBalanceUSD: 2.5,
      verifiedTxs: [
        {
          txId: 'tx_saved_1',
          uid: uidLarge,
          points: 250,
          balanceAfter: 2500,
          reason: 'Saved Task',
          activityRef: 'task',
          status: 'verified',
          createdAt: new Date().toISOString(),
        },
      ],
    });

    // Version migration + Maze restart + Rewarded Ad perk (0 points / $0.00) must preserve everything
    localStorage.setItem('joyearn_data_version', 'legacy_v0');
    runDataCleanMigrationIfNeeded();
    loadTreasureMazeProfile(uidSmall);
    loadTreasureMazeProfile(uidLarge);
    await commitVerifiedRewardedAdPoint({
      uid: uidLarge,
      txId: 'ad_perk_preserve_test',
      adFormat: 'rewarded',
      placement: 'maze_hint',
      sdkVerified: true,
      adStatus: 'reward_earned',
    });

    const vSmall = readLocalPointsVault(uidSmall);
    const vLarge = readLocalPointsVault(uidLarge);
    assert.equal(vSmall.points, 500);
    assert.equal(vSmall.approvedBalanceUSD, 0.01);
    assert.ok(localStorage.getItem(`joyearn_all_withdrawals_${uidSmall}`)?.includes('wd_s1'));
    assert.equal(vLarge.points, 2500);
    assert.equal(vLarge.approvedBalanceUSD, 2.5);
    assert.ok(vLarge.verifiedTxs.some((t) => t.txId === 'tx_saved_1'));
    console.log('✓ 6: Zero data loss verified for $0.01 USD, $2.50 USD, 500 pts, 2,500 pts, withdrawals & history');
  }

  // Scenario 7: Failed / permission-denied local queue fallback NEVER inflates spendable balance, deduplicates, stops infinite retries, & syncs once cleanly
  {
    const uid = 'queue_fallback_user';
    localStorage.setItem('joyearn_pending_write_queue', '[]');
    saveLocalPointsVault(uid, {
      ...readLocalPointsVault(uid),
      uid,
      points: 500,
      totalEarned: 500,
      approvedBalanceUSD: 1.25,
      pendingTxs: [],
    });

    // Simulate unauthenticated / permission-denied failure during claim
    const res1 = await commitTaskRewardPoints({
      uid,
      txId: 'tx_perm_fail_1',
      pointsDelta: 50,
      reason: 'Quiz Lesson Pending',
      activityRef: 'quiz_lesson_pending',
    });
    assert.equal(res1.status, 'queued_offline');
    // Must NEVER inflate spendable balance before Firestore confirms
    assert.equal(res1.balance, 500);
    assert.equal(readLocalPointsVault(uid).points, 500);
    assert.equal(readLocalPointsVault(uid).pendingTxs.length, 1);

    // Re-queueing same txId deduplicates queue entry in joyearn_pending_write_queue
    queueWriteLocally({
      type: 'atomicPointsTx',
      payload: {
        uid,
        txId: 'tx_perm_fail_1',
        pointsDelta: 50,
        reason: 'Quiz Lesson Pending',
        activityRef: 'quiz_lesson_pending',
        category: 'task_reward',
        requiresReauth: true,
      },
      timestamp: Date.now(),
      requiresReauth: true,
    });
    const rawQueue = JSON.parse(localStorage.getItem('joyearn_pending_write_queue') || '[]');
    assert.equal(
      rawQueue.filter((q: any) => q.type === 'atomicPointsTx' && q.payload?.txId === 'tx_perm_fail_1').length,
      1,
      'Duplicate atomicPointsTx must be deduplicated in local queue'
    );

    // Requires-reauth blocked items skip blind retry loops when no authenticated Firebase user matches uid
    let replayCalls = 0;
    registerAtomicPointsTxHandler(async () => {
      replayCalls++;
      return { status: 'queued_offline' };
    });
    const blockedFlush = await flushOfflineWriteQueue();
    assert.equal(blockedFlush.remaining, 1);
    assert.equal(replayCalls, 0, 'Permission-denied item marked requiresReauth must not retry blindly without auth');
    assert.equal(readLocalPointsVault(uid).points, 500, 'Failed retries must never multiply balance');

    // Syncing metadata locally when offline/unauth does not drop local vault balance
    await syncUserDataToCloud(uid, { points: 500, streakDays: 2 });
    assert.equal(readLocalPointsVault(uid).points, 500);
    console.log('✓ 7: Local fallback holds unconfirmed rewards as pending without inflating balance or looping retries');
  }

  // Scenario 8: loadVerifiedUserBalance never adds unconfirmed pendingTxs to spendable points, & WalletPage renders Pending indicator clearly
  {
    const uid = 'pending_display_user';
    saveLocalPointsVault(uid, {
      ...readLocalPointsVault(uid),
      uid,
      points: 500,
      totalEarned: 500,
      approvedBalanceUSD: 0.01,
      pendingTxs: [
        {
          txId: 'pending_verify_50',
          uid,
          points: 50,
          balanceAfter: 500,
          reason: 'Quiz Reward Pending',
          activityRef: 'quiz',
          category: 'task_reward',
          status: 'pending_sync',
          createdAt: new Date().toISOString(),
        },
      ],
    });

    const loaded = await loadVerifiedUserBalance(uid);
    assert.equal(loaded.syncStatus, 'cached_unverified');
    assert.equal(loaded.points, 500, 'loadVerifiedUserBalance must NOT add pendingTxs to spendable balance');
    assert.equal(loaded.approvedBalanceUSD, 0.01);
    assert.equal(loaded.pendingSyncCount, 1);

    const walletHtml = renderToStaticMarkup(
      React.createElement(WalletPage, {
        points: 500,
        todayPoints: 0,
        totalJoyPointsEarned: 500,
        convertedDollarBalance: 0,
        approvedBalanceUSD: 0.01,
        completedTasksCount: 1,
        transactions: [
          {
            id: 'tx_pending_ui',
            title: 'Quiz Reward Pending',
            type: 'earn',
            points: 50,
            date: new Date().toISOString(),
            status: 'Pending',
          },
        ],
        onEarnPoints: () => {},
        onDeductPoints: () => {},
        seniorMode: false,
        currentUser: null,
      })
    );
    const plainWalletText = walletHtml.replace(/<!-- -->/g, '');
    assert.ok(plainWalletText.includes('500'), 'WalletPage displays confirmed 500 pts');
    assert.ok(plainWalletText.includes('$0.01'), 'WalletPage preserves and displays $0.01 USD');
    assert.ok(plainWalletText.includes('Pending') && plainWalletText.includes('+50 Pts pending'), 'WalletPage marks queued reward as pending without adding it to spendable balance');
    console.log('✓ 8: loadVerifiedUserBalance & WalletPage keep unconfirmed pending rewards out of spendable balance');
  }

  console.log('\nALL 8 FIREBASE PERMISSIONS & ZERO DATA LOSS TESTS PASSED!');
}

runTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Firebase permissions & zero loss test suite failed:', err);
    process.exit(1);
  });

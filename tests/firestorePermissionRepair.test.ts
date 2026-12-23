import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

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
  classifyFirestoreError,
  getFirestoreErrorCategory,
  isServiceLevelFirestoreUnavailable,
  isPermissionOrAuthError,
  isFirestoreServiceUnavailableBlocked,
  resetFirestoreCircuitBreakerForTests,
  handleFirestoreError,
  formatSafeFirestoreDiagContext,
  markFirestoreServiceUnavailable,
  OperationType,
  queueWriteLocally,
  flushOfflineWriteQueue,
  registerAtomicPointsTxHandler,
} from '../src/services/firestoreService';
import {
  readLocalPointsVault,
  saveLocalPointsVault,
  commitTaskRewardPoints,
} from '../src/services/pointsLedgerService';
import { redactSensitiveText, safeLog } from '../src/utils/safeLogger';

async function runTests() {
  console.log('Running Firestore Permission Repair & Data Preservation Regression Suite...');
  memoryStorage.clear();
  resetFirestoreCircuitBreakerForTests();

  // 1. Error Classification: rules/auth permission-denied NEVER classified as serviceUnavailable or opening circuit breaker
  {
    const rulesDeniedErr = Object.assign(new Error('Missing or insufficient permissions.'), {
      code: 'permission-denied',
    });
    assert.equal(isServiceLevelFirestoreUnavailable(rulesDeniedErr), false);
    assert.equal(isPermissionOrAuthError(rulesDeniedErr), true);
    assert.equal(classifyFirestoreError(rulesDeniedErr), 'permission_denied');
    assert.equal(
      isFirestoreServiceUnavailableBlocked(),
      false,
      'Rules permission-denied must never open service circuit breaker'
    );

    const gcpServiceDeniedErr = Object.assign(new Error('Permission denied on the service.'), {
      code: 'permission-denied',
    });
    assert.equal(isServiceLevelFirestoreUnavailable(gcpServiceDeniedErr), true);
    assert.equal(classifyFirestoreError(gcpServiceDeniedErr), 'service_unavailable');

    const gcpApiDisabledErr = new Error(
      'Cloud Firestore API has not been used in project gen-lang-client-0919717194 before or it is disabled.'
    );
    assert.equal(isServiceLevelFirestoreUnavailable(gcpApiDisabledErr), true);
    assert.equal(classifyFirestoreError(gcpApiDisabledErr), 'service_unavailable');

    const unauthErr = Object.assign(new Error('Unauthenticated request.'), {
      code: 'unauthenticated',
    });
    const unavailableErr = Object.assign(new Error('The service is currently unavailable.'), {
      code: 'unavailable',
    });
    assert.equal(getFirestoreErrorCategory(classifyFirestoreError(rulesDeniedErr)), 'authorization');
    assert.equal(getFirestoreErrorCategory(classifyFirestoreError(unauthErr)), 'authorization');
    assert.equal(getFirestoreErrorCategory(classifyFirestoreError(gcpServiceDeniedErr)), 'service_unavailable');
    assert.equal(getFirestoreErrorCategory(classifyFirestoreError(unavailableErr)), 'service_unavailable');

    // Calling markFirestoreServiceUnavailable directly with rules permission-denied or unauthenticated
    // MUST NOT trip the circuit breaker or mask the authorization error as a service outage
    const batchGetDeniedWithUrlErr = Object.assign(
      new Error(
        'BatchGetDocuments failed at https://firestore.googleapis.com/google.firestore.v1.Firestore/BatchGetDocuments: permission-denied'
      ),
      { code: 'permission-denied' }
    );
    assert.equal(
      isServiceLevelFirestoreUnavailable(batchGetDeniedWithUrlErr),
      false,
      'BatchGetDocuments permission-denied referencing firestore.googleapis.com must NOT be treated as service outage'
    );
    assert.equal(
      classifyFirestoreError(batchGetDeniedWithUrlErr),
      'permission_denied',
      'BatchGetDocuments permission-denied referencing firestore.googleapis.com must classify as permission_denied'
    );
    assert.equal(
      getFirestoreErrorCategory(classifyFirestoreError(batchGetDeniedWithUrlErr)),
      'authorization'
    );

    const rulesMissingWithUrlErr = Object.assign(
      new Error('Missing or insufficient permissions (firestore.googleapis.com): PERMISSION_DENIED'),
      { code: 'permission-denied' }
    );
    assert.equal(isServiceLevelFirestoreUnavailable(rulesMissingWithUrlErr), false);
    assert.equal(classifyFirestoreError(rulesMissingWithUrlErr), 'permission_denied');

    const unauthWithUrlErr = Object.assign(
      new Error('UNAUTHENTICATED at https://firestore.googleapis.com/google.firestore.v1.Firestore/BatchGetDocuments'),
      { code: 'unauthenticated' }
    );
    assert.equal(isServiceLevelFirestoreUnavailable(unauthWithUrlErr), false);
    assert.equal(classifyFirestoreError(unauthWithUrlErr), 'unauthenticated');

    resetFirestoreCircuitBreakerForTests();
    const origWarnCb = console.warn;
    console.warn = () => {};
    try {
      const cb1 = markFirestoreServiceUnavailable(rulesDeniedErr, 'regressionCheck', {
        targetUid: 'OwnerUidTest1234',
        path: 'users/OwnerUidTest1234/reward_ledger/tx_1',
      });
      assert.equal(cb1.failureCount, 0);
      assert.equal(isFirestoreServiceUnavailableBlocked(), false, 'permission-denied must never open circuit breaker');
      const cb2 = markFirestoreServiceUnavailable(batchGetDeniedWithUrlErr, 'regressionCheck', {
        targetUid: 'OwnerUidTest1234',
        path: 'users/OwnerUidTest1234/reward_ledger/tx_2',
      });
      assert.equal(cb2.failureCount, 0);
      assert.equal(
        isFirestoreServiceUnavailableBlocked(),
        false,
        'BatchGetDocuments permission-denied with endpoint URL must never open circuit breaker'
      );
      const cb3 = markFirestoreServiceUnavailable('BatchGetDocuments: permission-denied', 'regressionCheck');
      assert.equal(cb3.failureCount, 0);
      assert.equal(isFirestoreServiceUnavailableBlocked(), false, 'permission-denied string must never open circuit breaker');
      const cb4 = markFirestoreServiceUnavailable(unauthErr, 'regressionCheck');
      assert.equal(cb4.failureCount, 0);
      assert.equal(isFirestoreServiceUnavailableBlocked(), false, 'unauthenticated must never open circuit breaker');
    } finally {
      console.warn = origWarnCb;
    }

    console.log('✓ 1: Rules permission-denied vs unauthenticated vs service_unavailable classified distinctly and circuit breaker guarded');
  }

  // 2. Source & rules compatibility check: legacy user updates do not synthesize totalEligiblePointsEarned or loosen rules
  {
    const root = process.cwd();
    const ledgerSrc = fs.readFileSync(path.join(root, 'src/services/pointsLedgerService.ts'), 'utf8');
    const rulesSrc = fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8');
    const configJson = JSON.parse(fs.readFileSync(path.join(root, 'firebase-applet-config.json'), 'utf8'));

    assert.equal(configJson.projectId, 'gen-lang-client-0919717194', 'Production Firebase project ID must remain unchanged');
    assert.ok(
      rulesSrc.includes('allow get: if isValidId(userId) && request.auth != null && (request.auth.uid == userId || isAdmin());'),
      'users/{userId} must allow authenticated owner read only'
    );
    assert.ok(
      rulesSrc.includes('allow get: if isValidId(userId) && isValidId(txId) && request.auth != null && (request.auth.uid == userId || isAdmin());') &&
        rulesSrc.includes('allow list: if isValidId(userId) && request.auth != null && (request.auth.uid == userId || isAdmin());'),
      'users/{userId}/reward_ledger must allow authenticated owner read only'
    );
    assert.ok(
      !rulesSrc.includes('allow read, write: if true;'),
      'Security rules must never be weakened to public read/write'
    );
    assert.ok(
      ledgerSrc.includes('if (!userSnap.exists()) {\n          userPatch.eligiblePoints = 0;\n          userPatch.totalEligiblePointsEarned = 0;'),
      'Existing user document updates must not mutate totalEligiblePointsEarned / eligiblePoints on legacy accounts'
    );
    assert.ok(
      ledgerSrc.includes('userSnap.exists()\n              ? Math.min(serverStreak + 1, Math.max(serverStreak, Math.round(streakDays)))'),
      'Existing user doc without streakDays must cap increment at +1 to satisfy firestore.rules'
    );
    const topEarnersSrc = fs.readFileSync(path.join(root, 'src/components/TopEarnersSection.tsx'), 'utf8');
    const streakModalSrc = fs.readFileSync(path.join(root, 'src/components/StreakLeaderboardModal.tsx'), 'utf8');
    const settingsSrc = fs.readFileSync(path.join(root, 'src/components/SettingsModal.tsx'), 'utf8');
    assert.ok(topEarnersSrc.includes('if (!isVerifiedAdmin) return;'), 'TopEarnersSection must gate users collection list to verified admin');
    assert.ok(streakModalSrc.includes('if (!isVerifiedAdmin) return;'), 'StreakLeaderboardModal must gate users collection list to verified admin');
    assert.ok(settingsSrc.includes('auth.currentUser?.uid === currentUser.uid'), 'SettingsModal profile write must require matching Firebase Auth UID');

    console.log('✓ 2: Existing rules, production project ID, legacy userPatch, streak cap, and admin-only users list gating verified');
  }

  // 3. Legitimate task reward transaction preserves existing balances & blocks duplicate txId
  {
    const uid = 'local';
    saveLocalPointsVault(uid, {
      ...readLocalPointsVault(uid),
      uid,
      points: 1200,
      totalEarned: 1500,
      taskPoints: 700,
      approvedBalanceUSD: 2.5,
      pendingTxs: [],
      verifiedTxs: [],
    });

    const first = await commitTaskRewardPoints({
      uid,
      txId: 'ptx_repair_valid_50',
      pointsDelta: 50,
      reason: 'Completed Quiz',
      activityRef: 'daily_quiz',
    });
    assert.equal(first.status, 'committed');
    assert.equal(first.balance, 1250);
    assert.equal(first.approvedBalanceUSD, 2.5);

    const dup = await commitTaskRewardPoints({
      uid,
      txId: 'ptx_repair_valid_50',
      pointsDelta: 50,
      reason: 'Completed Quiz',
      activityRef: 'daily_quiz',
    });
    assert.equal(dup.status, 'duplicate');
    assert.equal(dup.balance, 1250);
    assert.equal(readLocalPointsVault(uid).points, 1250);
    assert.equal(readLocalPointsVault(uid).approvedBalanceUSD, 2.5);

    console.log('✓ 3: Task reward commit preserves existing $2.50 & 1,200 pts and rejects duplicate txId');
  }

  // 4. Pending reward preservation + flushOfflineWriteQueue preserves permission-denied classification & blocks blind replay
  {
    resetFirestoreCircuitBreakerForTests();
    localStorage.setItem('joyearn_pending_write_queue', '[]');
    const uid = 'perm_pending_user_1';
    saveLocalPointsVault(uid, {
      ...readLocalPointsVault(uid),
      uid,
      points: 500,
      totalEarned: 500,
      approvedBalanceUSD: 1.5,
      pendingTxs: [],
      verifiedTxs: [],
    });

    const queuedRes = await commitTaskRewardPoints({
      uid,
      txId: 'ptx_pending_perm_check',
      pointsDelta: 30,
      reason: 'Lesson Quiz Pending',
      activityRef: 'lesson_quiz',
    });
    assert.equal(queuedRes.status, 'queued_offline');
    assert.equal(queuedRes.balance, 500);
    assert.equal(queuedRes.errorClassification, 'unauthenticated');
    assert.equal(queuedRes.errorCode, 'unauthenticated');
    assert.equal(queuedRes.requiresReauth, true);

    // Unauthenticated item is immediately gated from blind retry without calling handler
    let unauthRetryCalls = 0;
    registerAtomicPointsTxHandler(async () => {
      unauthRetryCalls++;
      return { status: 'committed' };
    });
    const gatedUnauthFlush = await flushOfflineWriteQueue();
    assert.equal(unauthRetryCalls, 0);
    assert.equal(gatedUnauthFlush.remaining, 1);

    // Simulate an offline-queued item whose replay hits rules permission_denied (not service_unavailable)
    localStorage.setItem('joyearn_pending_write_queue', '[]');
    queueWriteLocally({
      type: 'atomicPointsTx',
      payload: { uid, txId: 'ptx_pending_perm_check', pointsDelta: 30, category: 'task_reward' },
      timestamp: Date.now(),
      lastErrorCode: 'unavailable',
    });
    registerAtomicPointsTxHandler(async (params) => ({
      status: 'queued_offline',
      errorClassification: 'permission_denied',
      errorCode: 'permission-denied',
      requiresReauth: true,
      ...({ txId: params.txId } as object),
    }));

    const flushDenied = await flushOfflineWriteQueue();
    assert.equal(flushDenied.synced, 0);
    assert.equal(flushDenied.remaining, 1);
    assert.equal(
      isFirestoreServiceUnavailableBlocked(),
      false,
      'permission-denied from atomic tx replay must NOT open service-unavailable circuit breaker'
    );

    const queueAfterDenied = JSON.parse(localStorage.getItem('joyearn_pending_write_queue') || '[]');
    assert.equal(queueAfterDenied.length, 1);
    assert.equal(queueAfterDenied[0].lastErrorCode, 'permission-denied');
    assert.equal(queueAfterDenied[0].requiresReauth, true);

    // Now that requiresReauth is true and there is no restored authenticated session,
    // subsequent flush must NOT replay or drop the pending transaction
    let extraReplayCalls = 0;
    registerAtomicPointsTxHandler(async () => {
      extraReplayCalls++;
      return { status: 'committed' };
    });
    const gatedFlush = await flushOfflineWriteQueue();
    assert.equal(extraReplayCalls, 0, 'Queued permission-denied reward must not retry until auth/permission is restored');
    assert.equal(gatedFlush.remaining, 1);
    assert.equal(readLocalPointsVault(uid).points, 500);
    assert.equal(readLocalPointsVault(uid).approvedBalanceUSD, 1.5);

    // Re-queueing exact same txId keeps single deduplicated pending item
    queueWriteLocally({
      type: 'atomicPointsTx',
      payload: { uid, txId: 'ptx_pending_perm_check', pointsDelta: 30, category: 'task_reward' },
      timestamp: Date.now(),
      lastErrorCode: 'permission-denied',
      requiresReauth: true,
    });
    const dedupQueue = JSON.parse(localStorage.getItem('joyearn_pending_write_queue') || '[]');
    assert.equal(dedupQueue.length, 1);

    // Verify unauthenticated replay is preserved separately from permission-denied
    localStorage.setItem('joyearn_pending_write_queue', '[]');
    queueWriteLocally({
      type: 'atomicPointsTx',
      payload: { uid: 'unauth_pending_user_1', txId: 'ptx_unauth_1', pointsDelta: 20, category: 'task_reward' },
      timestamp: Date.now(),
    });
    registerAtomicPointsTxHandler(async () => ({
      status: 'queued_offline',
      errorClassification: 'unauthenticated',
      errorCode: 'unauthenticated',
      requiresReauth: true,
    }));
    const flushUnauth = await flushOfflineWriteQueue();
    assert.equal(flushUnauth.synced, 0);
    assert.equal(flushUnauth.remaining, 1);
    const unauthQueue = JSON.parse(localStorage.getItem('joyearn_pending_write_queue') || '[]');
    assert.equal(unauthQueue[0].lastErrorCode, 'unauthenticated');
    assert.equal(unauthQueue[0].requiresReauth, true);
    assert.equal(isFirestoreServiceUnavailableBlocked(), false);

    console.log('✓ 4: Pending reward preserved with accurate permission-denied & unauthenticated classification and retry gating');
  }

  // 5. Private user data redaction in logs & handleFirestoreError
  {
    const scrubbed = redactSensitiveText(
      'Failed BatchGetDocuments on users/FirebaseUidSecret12345/reward_ledger/tx1 for alice@example.com with Bearer ya29.secret_jwt_token'
    );
    assert.ok(!scrubbed.includes('FirebaseUidSecret12345'), 'UID in path must be redacted');
    assert.ok(!scrubbed.includes('alice@example.com'), 'Email must be redacted');
    assert.ok(!scrubbed.includes('ya29.secret_jwt_token'), 'Bearer token must be redacted');
    assert.ok(scrubbed.includes('[REDACTED_UID]'));
    assert.ok(scrubbed.includes('[REDACTED_EMAIL]'));

    const loggedLines: string[] = [];
    const origWarn = console.warn;
    console.warn = (...args: unknown[]) => {
      loggedLines.push(args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))).join(' '));
    };
    try {
      safeLog('Wallet', 'warn', 'Test warning for users/SecretUser99999', {
        email: 'private@example.com',
        uid: 'SecretUser99999',
        displayName: 'Private Name',
        code: 'permission-denied',
      });
    } finally {
      console.warn = origWarn;
    }
    const joined = loggedLines.join(' ');
    assert.ok(!joined.includes('private@example.com'), 'Email metadata must be redacted in safeLog');
    assert.ok(!joined.includes('SecretUser99999'), 'UID must be redacted in safeLog');
    assert.ok(!joined.includes('Private Name'), 'displayName must be redacted in safeLog');
    assert.ok(joined.includes('permission-denied'));

    let thrownInfo: any = null;
    const origError = console.error;
    console.error = () => {};
    try {
      handleFirestoreError(
        new Error('7 PERMISSION_DENIED on users/PrivateUid88888 for bob@example.com'),
        OperationType.GET,
        'users/PrivateUid88888/reward_ledger/tx_1'
      );
    } catch (e: any) {
      thrownInfo = JSON.parse(e.message);
    } finally {
      console.error = origError;
    }
    assert.ok(thrownInfo, 'handleFirestoreError must throw structured error info');
    assert.ok(!thrownInfo.error.includes('PrivateUid88888'));
    assert.ok(!thrownInfo.error.includes('bob@example.com'));
    assert.ok(!thrownInfo.path.includes('PrivateUid88888'));

    console.log('✓ 5: Zero private user data (email, UID, displayName, bearer token) exposed in logs');
  }

  // 6. Safe Firestore diagnostic context (authState, uidMatch, projectId, databaseId, redacted path)
  {
    const matched = formatSafeFirestoreDiagContext({
      currentAuthUid: 'ownerUidAlpha12345',
      targetUid: 'ownerUidAlpha12345',
      docPath: 'users/ownerUidAlpha12345/reward_ledger/ptx_ok_1',
    });
    assert.equal(matched.authState, 'authenticated');
    assert.equal(matched.uidMatch, true);
    assert.equal(matched.projectId, 'gen-lang-client-0919717194');
    assert.equal(matched.databaseId, '(default)');
    assert.equal(matched.path, 'users/[REDACTED_UID]/reward_ledger/ptx_ok_1');
    assert.ok(!matched.path.includes('ownerUidAlpha12345'));

    const mismatched = formatSafeFirestoreDiagContext({
      currentAuthUid: 'attackerUid99999',
      targetUid: 'victimUid11111',
      docPath: 'users/victimUid11111/reward_ledger/ptx_blocked_1',
    });
    assert.equal(mismatched.authState, 'authenticated');
    assert.equal(mismatched.uidMatch, false);
    assert.ok(!mismatched.path.includes('victimUid11111'));
    assert.ok(!mismatched.path.includes('attackerUid99999'));
    assert.equal(mismatched.path, 'users/[REDACTED_UID]/reward_ledger/ptx_blocked_1');

    const unauth = formatSafeFirestoreDiagContext({
      currentAuthUid: null,
      targetUid: 'short',
      docPath: 'users/short',
    });
    assert.equal(unauth.authState, 'unauthenticated');
    assert.equal(unauth.uidMatch, false);
    assert.equal(unauth.path, 'users/[REDACTED_UID]');

    const nonUser = formatSafeFirestoreDiagContext({
      currentAuthUid: null,
      docPath: 'test/connection',
    });
    assert.equal(nonUser.authState, 'unauthenticated');
    assert.equal(nonUser.uidMatch, null);
    assert.equal(nonUser.path, 'test/connection');

    // safeLog preserves exact authState enum while redacting authToken/authorization/password/apiKey
    const capturedWarn: Array<unknown[]> = [];
    const origWarn = console.warn;
    console.warn = (...args: unknown[]) => {
      capturedWarn.push(args);
    };
    try {
      safeLog('Firestore', 'warn', 'Diag check', {
        ...matched,
        authToken: 'secret-token-value',
        authorization: 'Bearer eyJhbGciOi',
        password: 'my-password',
        apiKey: 'AIzaSyFakeKeyValue123456789012345',
      });
    } finally {
      console.warn = origWarn;
    }
    const warnMeta = capturedWarn[0]?.[2] as Record<string, unknown>;
    assert.equal(warnMeta?.authState, 'authenticated');
    assert.equal(warnMeta?.uidMatch, true);
    assert.equal(warnMeta?.projectId, 'gen-lang-client-0919717194');
    assert.equal(warnMeta?.databaseId, '(default)');
    assert.equal(warnMeta?.path, 'users/[REDACTED_UID]/reward_ledger/ptx_ok_1');
    assert.equal(warnMeta?.authToken, '[REDACTED]');
    assert.equal(warnMeta?.authorization, '[REDACTED]');
    assert.equal(warnMeta?.password, '[REDACTED]');
    assert.equal(warnMeta?.apiKey, '[REDACTED]');

    // handleFirestoreError emits safe diagnostic context fields
    const capturedErr: Array<unknown[]> = [];
    const origErr = console.error;
    console.error = (...args: unknown[]) => {
      capturedErr.push(args);
    };
    try {
      handleFirestoreError(
        Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' }),
        OperationType.GET,
        'users/TargetOwnerUid1234/reward_ledger/tx_diag_2'
      );
    } catch {
      // expected throw
    } finally {
      console.error = origErr;
    }
    const errMeta = capturedErr[0]?.[2] as Record<string, unknown>;
    assert.equal(errMeta?.authState, 'unauthenticated');
    assert.equal(errMeta?.uidMatch, false);
    assert.equal(errMeta?.projectId, 'gen-lang-client-0919717194');
    assert.equal(errMeta?.databaseId, '(default)');
    assert.equal(errMeta?.path, 'users/[REDACTED_UID]/reward_ledger/tx_diag_2');
    assert.ok(!JSON.stringify(errMeta).includes('TargetOwnerUid1234'));

    // markFirestoreServiceUnavailable emits safe diagnostic context fields
    resetFirestoreCircuitBreakerForTests();
    const cbLogs: Array<unknown[]> = [];
    console.warn = (...args: unknown[]) => {
      cbLogs.push(args);
    };
    try {
      markFirestoreServiceUnavailable(
        new Error('Permission denied on the service.'),
        'loadVerifiedUserBalance',
        { targetUid: 'OwnerProfileUid5678', path: 'users/OwnerProfileUid5678' }
      );
    } finally {
      console.warn = origWarn;
      resetFirestoreCircuitBreakerForTests();
    }
    const cbMeta = cbLogs[0]?.[2] as Record<string, unknown>;
    assert.equal(cbMeta?.authState, 'unauthenticated');
    assert.equal(cbMeta?.uidMatch, false);
    assert.equal(cbMeta?.projectId, 'gen-lang-client-0919717194');
    assert.equal(cbMeta?.databaseId, '(default)');
    assert.equal(cbMeta?.path, 'users/[REDACTED_UID]');
    assert.ok(!JSON.stringify(cbMeta).includes('OwnerProfileUid5678'));

    console.log('✓ 6: Safe diagnostic logs emit authState, uidMatch, projectId, databaseId, and redacted path without leaking secrets/UIDs');
  }

  console.log('\nALL FIRESTORE PERMISSION REPAIR TESTS PASSED!');
}

runTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Firestore permission repair test suite failed:', err);
    process.exit(1);
  });

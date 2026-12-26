import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { handleAdMobWorkerRequest, type WorkerEnv } from '../worker';
import type { CfD1Database, CfD1PreparedStatement } from '../shared/cloudflareSocialApi';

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

if (typeof (globalThis as any).window === 'undefined') (globalThis as any).window = globalThis;
if (typeof (globalThis as any).window.location === 'undefined') {
  (globalThis as any).window.location = {
    origin: 'https://joyearn.fatimakiduniya362.workers.dev',
    hostname: 'joyearn.fatimakiduniya362.workers.dev',
    protocol: 'https:',
    href: 'https://joyearn.fatimakiduniya362.workers.dev/',
  };
}
if (typeof (globalThis as any).localStorage === 'undefined') (globalThis as any).localStorage = mockLocalStorage;
if (typeof (globalThis as any).navigator === 'undefined') {
  Object.defineProperty(globalThis, 'navigator', {
    value: { onLine: true, language: 'en-US', userAgent: 'node-android-test' },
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

import { setPlatformApiSessionToken } from '../src/services/platformApiService';
import {
  commitAtomicPointsTransaction,
  loadVerifiedUserBalance,
  readLocalPointsVault,
} from '../src/services/pointsLedgerService';
import { isFirestoreServiceUnavailableBlocked, resetFirestoreCircuitBreakerForTests } from '../src/services/firestoreService';
import {
  CAR_LANES,
  RIVAL_RENDER_WIDTH_NORM,
  ROAD_USABLE_HALF_WIDTH_RATIO,
  createInitialCarRaceState,
  sampleTrackAt,
} from '../src/services/carRacingEngine';

const ROOT = process.cwd();
const WORKER_ORIGIN = 'https://joyearn.fatimakiduniya362.workers.dev';
const TEST_SECRET = 'wallet_e2e_test_hmac_secret_0123456789abcdef';

function createSqliteD1Adapter(sqlDb: DatabaseSync): CfD1Database {
  const makeStmt = (query: string, boundValues: unknown[] = []): CfD1PreparedStatement => ({
    bind(...values: unknown[]) {
      return makeStmt(query, values);
    },
    async first<T = Record<string, unknown>>(colName?: string): Promise<T | null> {
      const row = sqlDb.prepare(query).get(...(boundValues as any[])) as Record<string, unknown> | undefined;
      if (!row) return null;
      return colName ? ((row[colName] as T) ?? null) : (row as T);
    },
    async run() {
      const info = sqlDb.prepare(query).run(...(boundValues as any[]));
      return { success: true, meta: { changes: Number(info.changes ?? 0) } };
    },
    async all<T = Record<string, unknown>>() {
      const rows = sqlDb.prepare(query).all(...(boundValues as any[])) as T[];
      return { results: rows };
    },
  });
  return {
    prepare(query: string) {
      return makeStmt(query);
    },
    async batch(statements: CfD1PreparedStatement[]) {
      const out: unknown[] = [];
      sqlDb.exec('BEGIN IMMEDIATE');
      try {
        for (const s of statements) out.push(await s.run());
        sqlDb.exec('COMMIT');
        return out;
      } catch (err) {
        sqlDb.exec('ROLLBACK');
        throw err;
      }
    },
  };
}

async function runTests() {
  console.log('Running Cloudflare D1 Wallet Atomic Ledger & Android Compatibility Suite...');
  memoryStorage.clear();
  resetFirestoreCircuitBreakerForTests();

  // 1. Apply real migrations 0001 + 0002 to SQLite D1 adapter
  const sqlDb = new DatabaseSync(':memory:');
  sqlDb.exec(fs.readFileSync(path.join(ROOT, 'migrations/0001_cloudflare_initial.sql'), 'utf8'));
  // Seed pre-existing user & balance BEFORE running 0002 to verify zero data loss on migration!
  const now = new Date().toISOString();
  sqlDb.prepare(
    `INSERT INTO users (uid, display_name, is_guest, source, created_at, updated_at)
     VALUES ('guest_existing0001', 'Saved User', 1, 'migrated', ?, ?)`
  ).run(now, now);
  sqlDb.prepare(
    `INSERT INTO wallet_accounts (uid, joy_points, eligible_usd_cents, activity_xp, streak_days, migrated_from, updated_at)
     VALUES ('guest_existing0001', 500, 1500, 40, 3, 'firestore_export', ?)`
  ).run(now);
  sqlDb.exec(fs.readFileSync(path.join(ROOT, 'migrations/0002_wallet_ledger_expansion.sql'), 'utf8'));

  const preservedRow = sqlDb.prepare('SELECT joy_points, eligible_usd_cents, activity_xp, streak_days FROM wallet_accounts WHERE uid = ?').get('guest_existing0001') as any;
  assert.equal(preservedRow.joy_points, 500);
  assert.equal(preservedRow.eligible_usd_cents, 1500);
  assert.equal(preservedRow.activity_xp, 40);
  assert.equal(preservedRow.streak_days, 3);
  console.log('✓ 1: Additive migration 0002 preserves existing wallet balances & metadata');

  const env: WorkerEnv = {
    JOYEARN_DB: createSqliteD1Adapter(sqlDb),
    SESSION_HMAC_SECRET: TEST_SECRET,
    D1_WALLET_ENABLED: 'true',
  };

  // Issue 2 signed guest sessions via real Worker endpoint
  const callWorker = async (pathname: string, init: RequestInit = {}) =>
    handleAdMobWorkerRequest(new Request(`${WORKER_ORIGIN}${pathname}`, init), env);

  const authRes1 = await callWorker('/api/v1/auth/guest', { method: 'POST' });
  assert.equal(authRes1.status, 200);
  const user1 = await authRes1.json() as { token: string; uid: string };
  const authRes2 = await callWorker('/api/v1/auth/guest', { method: 'POST' });
  assert.equal(authRes2.status, 200);
  const user2 = await authRes2.json() as { token: string; uid: string };
  assert.notEqual(user1.uid, user2.uid);

  // Seed balance for user1 directly to test deduction & preservation
  sqlDb.prepare(
    `INSERT OR REPLACE INTO wallet_accounts
     (uid, joy_points, eligible_usd_cents, activity_xp, streak_days, total_earned, today_points, today_date_key, task_points, daily_reward_points, referral_points, eligible_points, total_eligible_points_earned, converted_usd_cents, conversion_count, migrated_from, updated_at)
     VALUES (?, 500, 1500, 0, 2, 500, 0, '', 500, 0, 0, 0, 0, 0, 0, 'test_seed', ?)`
  ).run(user1.uid, now);

  // 2. Unauthenticated wallet calls are rejected with 401
  const unauthBal = await callWorker('/api/v1/wallet/balance');
  assert.equal(unauthBal.status, 401);
  const unauthTx = await callWorker('/api/v1/wallet/transactions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ txId: 'tx_unauth_01', pointsDelta: 10, category: 'task_reward' }),
  });
  assert.equal(unauthTx.status, 401);
  console.log('✓ 2: Unauthenticated wallet reads & writes blocked with 401');

  // 3. Atomic credit, duplicate replay protection, cross-user 409 conflict & server integrity gates
  const tx1 = await callWorker('/api/v1/wallet/transactions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user1.token}` },
    body: JSON.stringify({ txId: 'tx_task_alpha_001', pointsDelta: 50, category: 'task_reward', reason: 'Completed quiz', activityRef: 'quiz_1' }),
  });
  assert.equal(tx1.status, 201);
  const tx1Json = await tx1.json() as any;
  assert.equal(tx1Json.status, 'committed');
  assert.equal(tx1Json.points, 550);
  assert.equal(tx1Json.taskPoints, 550);
  assert.equal(tx1Json.approvedBalanceUSD, 15);

  // Duplicate retry returns duplicate with unchanged balance
  const tx1Dup = await callWorker('/api/v1/wallet/transactions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user1.token}` },
    body: JSON.stringify({ txId: 'tx_task_alpha_001', pointsDelta: 50, category: 'task_reward', reason: 'Completed quiz', activityRef: 'quiz_1' }),
  });
  assert.equal(tx1Dup.status, 200);
  const tx1DupJson = await tx1Dup.json() as any;
  assert.equal(tx1DupJson.status, 'duplicate');
  assert.equal(tx1DupJson.points, 550);

  // Cross-user conflict blocked
  const txConflict = await callWorker('/api/v1/wallet/transactions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user2.token}` },
    body: JSON.stringify({ txId: 'tx_task_alpha_001', pointsDelta: 50, category: 'task_reward', reason: 'Steal', activityRef: 'quiz_1' }),
  });
  assert.equal(txConflict.status, 409);

  // Reward integrity gates block fake ad/eligible/excessive credits
  for (const bad of [
    { txId: 'tx_bad_ad_01', pointsDelta: 10, category: 'verified_rewarded_ad', reason: 'Ad', activityRef: 'ad_watch' },
    { txId: 'tx_bad_el_01', pointsDelta: 10, category: 'eligible_activity', reason: 'Elig', activityRef: 'act' },
    { txId: 'tx_bad_big_01', pointsDelta: 900, category: 'task_reward', reason: 'Huge', activityRef: 'task' },
    { txId: 'tx_bad_wel_01', pointsDelta: 50, category: 'task_reward', reason: 'Welcome bonus', activityRef: 'welcome_bonus' },
  ]) {
    const badRes = await callWorker('/api/v1/wallet/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user1.token}` },
      body: JSON.stringify(bad),
    });
    assert.equal(badRes.status, 400, `Expected 400 for ${bad.txId}`);
  }
  console.log('✓ 3: Atomic credit, duplicate blocking, cross-user 409 & reward integrity gates verified');

  // 4. Insufficient balance deduction rejected; valid deduction & non-cash XP succeed accurately
  const overDeduct = await callWorker('/api/v1/wallet/transactions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user1.token}` },
    body: JSON.stringify({ txId: 'tx_over_001', pointsDelta: -600, category: 'general', reason: 'Too large', activityRef: 'spend' }),
  });
  assert.equal(overDeduct.status, 400);
  const okDeduct = await callWorker('/api/v1/wallet/transactions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user1.token}` },
    body: JSON.stringify({ txId: 'tx_spend_001', pointsDelta: -50, category: 'general', reason: 'Redeem', activityRef: 'spend' }),
  });
  assert.equal(okDeduct.status, 201);
  assert.equal(((await okDeduct.json()) as any).points, 500);

  const xpTx = await callWorker('/api/v1/wallet/transactions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user1.token}` },
    body: JSON.stringify({ txId: 'tx_xp_001', pointsDelta: 25, category: 'activity_xp', reason: 'Video XP', activityRef: 'watch_video' }),
  });
  assert.equal(xpTx.status, 201);
  const xpJson = await xpTx.json() as any;
  assert.equal(xpJson.points, 500, 'Non-cash XP must never inflate JoyPoints');
  assert.equal(xpJson.activityXp, 25);
  assert.equal(xpJson.approvedBalanceUSD, 15);
  console.log('✓ 4: Deduction guard, balance preservation & non-cash XP isolation verified');

  // 5. Client-side pointsLedgerService routes through Cloudflare D1 with zero Firestore calls & offline queue recovery
  const origFetch = globalThis.fetch;
  let forceOffline = false;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const rawUrl = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    const pathOnly = rawUrl.startsWith('http') ? new URL(rawUrl).pathname + new URL(rawUrl).search : rawUrl;
    if (forceOffline) {
      return new Response(JSON.stringify({ error: 'Offline test' }), { status: 503, headers: { 'Content-Type': 'application/json' } });
    }
    return callWorker(pathOnly, init);
  }) as typeof fetch;

  const prevWalletFlag = process.env.VITE_USE_CLOUDFLARE_WALLET;
  try {
    process.env.VITE_USE_CLOUDFLARE_WALLET = 'true';
    setPlatformApiSessionToken(user1.token, user1.uid);
    const loaded = await loadVerifiedUserBalance(user1.uid, { forceRefresh: true });
    assert.equal(loaded.syncStatus, 'verified');
    assert.equal(loaded.points, 500);
    assert.equal(loaded.approvedBalanceUSD, 15);
    assert.equal(isFirestoreServiceUnavailableBlocked(), false, 'Cloudflare path must never open Firestore circuit breaker');

    // Outage holds reward safely in pendingTxs without inflating spendable points
    forceOffline = true;
    const queued = await commitAtomicPointsTransaction({
      uid: user1.uid,
      txId: 'tx_offline_retry_001',
      pointsDelta: 30,
      reason: 'Task during outage',
      activityRef: 'daily_task_1',
      category: 'task_reward',
    });
    assert.equal(queued.status, 'queued_offline');
    assert.equal(readLocalPointsVault(user1.uid).points, 500, 'Pending reward must NOT inflate spendable balance');
    assert.equal(readLocalPointsVault(user1.uid).pendingTxs.length, 1);

    // Recovery replays the exact same txId and clears pendingTxs cleanly
    forceOffline = false;
    const replayed = await commitAtomicPointsTransaction({
      uid: user1.uid,
      txId: 'tx_offline_retry_001',
      pointsDelta: 30,
      reason: 'Task during outage',
      activityRef: 'daily_task_1',
      category: 'task_reward',
      isOfflineReplay: true,
    });
    assert.equal(replayed.status, 'committed');
    assert.equal(replayed.balance, 530);
    assert.equal(readLocalPointsVault(user1.uid).pendingTxs.length, 0);
    assert.equal(isFirestoreServiceUnavailableBlocked(), false);
    console.log('✓ 5: Client ledger routes via Cloudflare D1, survives offline outage & replays idempotently');
  } finally {
    if (prevWalletFlag === undefined) delete process.env.VITE_USE_CLOUDFLARE_WALLET;
    else process.env.VITE_USE_CLOUDFLARE_WALLET = prevWalletFlag;
    globalThis.fetch = origFetch;
    setPlatformApiSessionToken(null, null);
  }

  // 6. Real Android mobile viewport & native configuration verification (all 7 required phone sizes)
  const manifest = fs.readFileSync(path.join(ROOT, 'android-studio-project/app/src/main/AndroidManifest.xml'), 'utf8');
  const gradle = fs.readFileSync(path.join(ROOT, 'android-studio-project/app/build.gradle'), 'utf8');
  const webViewJava = fs.readFileSync(path.join(ROOT, 'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnWebViewActivity.java'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const indexCss = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8');
  const racingModal = fs.readFileSync(path.join(ROOT, 'src/components/CarRacingGameModal.tsx'), 'utf8');

  assert.ok(gradle.includes('applicationId "com.joyearn.rewards.learning"'));
  assert.ok(!fs.existsSync(path.join(ROOT, 'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnFirebaseMessagingService.java')), 'Orphaned FCM service must be removed');
  assert.ok((manifest.match(/android:windowSoftInputMode="adjustResize"/g) || []).length >= 2, 'MainActivity & JoyEarnWebViewActivity must resize for soft keyboard');
  assert.ok(webViewJava.includes('settings.setSupportZoom(false)'));
  assert.ok(webViewJava.includes('webView.setHorizontalScrollBarEnabled(false)'));
  assert.ok(indexHtml.includes('viewport-fit=cover'));
  assert.ok(indexCss.includes('overflow-x: hidden'));
  assert.ok(indexCss.includes('touch-action: manipulation'));
  assert.ok(racingModal.includes('safe-area-inset-top') && racingModal.includes('safe-area-inset-bottom'));

  const androidPhoneSizes = [
    [320, 568], [360, 640], [360, 800], [375, 812], [390, 844], [412, 915], [432, 960],
  ];
  for (const [w, h] of androidPhoneSizes) {
    const s = createInitialCarRaceState(0);
    s.rivals[0].distance = 110; s.rivals[0].x = CAR_LANES[0];
    s.rivals[1].distance = 110; s.rivals[1].x = CAR_LANES[1];
    s.rivals[2].distance = 110; s.rivals[2].x = CAR_LANES[2];
    const baseDist = s.player.distance - 28;
    const rel = 110 - baseDist;
    const depthNorm = Math.min(1, rel / 205);
    const roadHalfW = w * (0.042 + Math.pow(1 - depthNorm, 1.55) * (w < h ? 0.54 : 0.70));
    const scale = Math.min((roadHalfW / (w * 0.44)) * 1.05, (roadHalfW * ROAD_USABLE_HALF_WIDTH_RATIO * RIVAL_RENDER_WIDTH_NORM) / 134);
    const carW = 134 * scale;
    const laneSpacingPx = 0.62 * roadHalfW * ROAD_USABLE_HALF_WIDTH_RATIO;
    const sample = sampleTrackAt(s.segments, 110);
    assert.ok(Number.isFinite(sample.curve));
    assert.ok(laneSpacingPx - carW > 2, `Viewport ${w}x${h} must keep positive gap between adjacent cars (${(laneSpacingPx - carW).toFixed(1)}px)`);
  }
  console.log('✓ 6: Android config, orphaned FCM removal, safe-area rules & all 7 phone viewport checks passed');

  console.log('\nALL CLOUDFLARE WALLET & ANDROID COMPATIBILITY TESTS PASSED!');
}

runTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Test failed:', err);
    process.exit(1);
  });

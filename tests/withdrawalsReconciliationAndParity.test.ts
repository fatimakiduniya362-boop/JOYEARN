import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { handleAdMobWorkerRequest, type WorkerEnv } from '../worker';
import { signGuestSessionToken, type CfD1Database, type CfD1PreparedStatement } from '../shared/cloudflareSocialApi';
import { createJoyEarnServer, issueVerifiedSessionToken } from '../server';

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

import { setPlatformApiSessionToken } from '../src/services/platformApiService';
import { submitWithdrawalRequestToCloud, loadUserWithdrawals } from '../src/services/firestoreService';

const ROOT = process.cwd();
const WORKER_ORIGIN = 'https://joyearn.fatimakiduniya362.workers.dev';
const TEST_SECRET = 'wd_reconcile_e2e_test_hmac_secret_0123456789';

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
      return { success: true, results: rows };
    },
  });
  return {
    prepare: (query: string) => makeStmt(query),
    async batch(statements: CfD1PreparedStatement[]) {
      const out: Array<{ success: boolean; meta?: { changes?: number }; results?: unknown[] }> = [];
      sqlDb.exec('BEGIN;');
      try {
        for (const s of statements) out.push(await s.run());
        sqlDb.exec('COMMIT;');
      } catch (err) {
        sqlDb.exec('ROLLBACK;');
        throw err;
      }
      return out;
    },
  };
}

async function runTests() {
  console.log('Running Withdrawals, Reconciliation, Server/Worker Parity & Android Readiness Suite...');

  // 1. Worker D1 withdrawals security, idempotency, owner isolation & admin refund protection
  const sqlDb = new DatabaseSync(':memory:');
  sqlDb.exec(fs.readFileSync(path.join(ROOT, 'migrations/0001_cloudflare_initial.sql'), 'utf8'));
  sqlDb.exec(fs.readFileSync(path.join(ROOT, 'migrations/0002_wallet_ledger_expansion.sql'), 'utf8'));
  sqlDb.exec(fs.readFileSync(path.join(ROOT, 'migrations/0003_withdrawals_and_reconciliation.sql'), 'utf8'));

  const env: WorkerEnv = {
    JOYEARN_DB: createSqliteD1Adapter(sqlDb),
    SESSION_HMAC_SECRET: TEST_SECRET,
    D1_WALLET_ENABLED: 'true',
  };
  const callWorker = (route: string, init?: RequestInit) =>
    handleAdMobWorkerRequest(new Request(`${WORKER_ORIGIN}${route}`, init), env);

  const userA = 'user_wd_alpha';
  const userB = 'user_wd_bravo';
  const adminUid = 'admin_wd_owner';
  const nowIso = new Date().toISOString();
  sqlDb.prepare('INSERT INTO users (uid, display_name, is_guest, is_admin, created_at, updated_at) VALUES (?, ?, 0, 0, ?, ?)').run(userA, 'Alpha', nowIso, nowIso);
  sqlDb.prepare('INSERT INTO users (uid, display_name, is_guest, is_admin, created_at, updated_at) VALUES (?, ?, 0, 0, ?, ?)').run(userB, 'Bravo', nowIso, nowIso);
  sqlDb.prepare('INSERT INTO users (uid, display_name, is_guest, is_admin, created_at, updated_at) VALUES (?, ?, 0, 1, ?, ?)').run(adminUid, 'Owner', nowIso, nowIso);
  // Give User A $150 verified eligible balance and 1,500,000 JoyPoints
  sqlDb.prepare(
    `INSERT INTO wallet_accounts (uid, joy_points, eligible_usd_cents, converted_usd_cents, total_eligible_points_earned, total_earned, updated_at)
     VALUES (?, 1500000, 15000, 15000, 1500000, 1500000, ?)`
  ).run(userA, nowIso);

  const tokenA = await signGuestSessionToken({ uid: userA, name: 'Alpha', photoURL: '', isGuest: false, isAdmin: false }, env);
  const tokenB = await signGuestSessionToken({ uid: userB, name: 'Bravo', photoURL: '', isGuest: false, isAdmin: false }, env);
  const tokenAdmin = await signGuestSessionToken({ uid: adminUid, name: 'Owner', photoURL: '', isGuest: false, isAdmin: true }, env);

  // 1a. Unauthenticated access rejected with 401
  assert.equal((await callWorker('/api/v1/wallet/withdrawals')).status, 401);
  assert.equal((await callWorker('/api/v1/wallet/withdrawals', { method: 'POST', body: '{}' })).status, 401);
  assert.equal((await callWorker('/api/v1/admin/withdrawals')).status, 401);

  // 1b. Validation rejects < $100, > $500, fractional USD, unsupported method
  for (const bad of [
    { cashAmount: 50, paymentMethod: 'PayPal', accountDetails: 'alpha@example.com' },
    { cashAmount: 600, paymentMethod: 'PayPal', accountDetails: 'alpha@example.com' },
    { cashAmount: 100.5, paymentMethod: 'PayPal', accountDetails: 'alpha@example.com' },
    { cashAmount: 100, paymentMethod: 'Crypto', accountDetails: '0x123456' },
  ]) {
    const r = await callWorker('/api/v1/wallet/withdrawals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
      body: JSON.stringify(bad),
    });
    assert.equal(r.status, 400, `Expected 400 for ${JSON.stringify(bad)}`);
  }

  // 1c. Client cannot spoof status='Paid' or feeAmount=0; balance deducted atomically; raw accountDetails withheld
  const wdRes = await callWorker('/api/v1/wallet/withdrawals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
    body: JSON.stringify({
      cashAmount: 100,
      paymentMethod: 'PayPal',
      accountDetails: 'alpha@example.com',
      idempotencyKey: 'wd_idem_alpha_001',
      status: 'Paid',
      feeAmount: 0,
      netAmount: 100,
    }),
  });
  assert.equal(wdRes.status, 201);
  const wdJson = (await wdRes.json()) as any;
  assert.equal(wdJson.request.status, 'Submitted', 'Server MUST force Submitted status');
  assert.equal(wdJson.request.feeAmount, 2, 'Server MUST calculate 2% fee');
  assert.equal(wdJson.request.netAmount, 98);
  assert.equal(wdJson.request.accountDetails, undefined, 'Raw accountDetails must not be exposed');
  assert.equal(wdJson.request.maskedAccount, 'al***a@example.com');
  assert.equal(wdJson.wallet.approvedBalanceUSD, 50);
  assert.equal(wdJson.wallet.points, 500000);

  // 1d. Idempotency replay returns 200 duplicate for User A, 409 for User B
  const dupRes = await callWorker('/api/v1/wallet/withdrawals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
    body: JSON.stringify({ cashAmount: 100, paymentMethod: 'PayPal', accountDetails: 'alpha@example.com', idempotencyKey: 'wd_idem_alpha_001' }),
  });
  assert.equal(dupRes.status, 200);
  assert.equal(((await dupRes.json()) as any).duplicate, true);

  const crossKey = await callWorker('/api/v1/wallet/withdrawals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenB}` },
    body: JSON.stringify({ cashAmount: 100, paymentMethod: 'PayPal', accountDetails: 'bravo@example.com', idempotencyKey: 'wd_idem_alpha_001' }),
  });
  assert.equal(crossKey.status, 409);

  // 1e. Second active withdrawal blocked & User B cannot see User A's withdrawals
  const secondActive = await callWorker('/api/v1/wallet/withdrawals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
    body: JSON.stringify({ cashAmount: 100, paymentMethod: 'PayPal', accountDetails: 'alpha@example.com' }),
  });
  assert.equal(secondActive.status, 409);

  const listB = (await (await callWorker('/api/v1/wallet/withdrawals', {
    headers: { Authorization: `Bearer ${tokenB}` },
  })).json()) as any;
  assert.equal(listB.requests.length, 0, 'User B must NOT see User A withdrawals');

  // 1f. Admin authorization & atomic rejection refund (blocks double-refund)
  assert.equal((await callWorker('/api/v1/admin/withdrawals', { headers: { Authorization: `Bearer ${tokenA}` } })).status, 403);
  const adminList = (await (await callWorker('/api/v1/admin/withdrawals', { headers: { Authorization: `Bearer ${tokenAdmin}` } })).json()) as any;
  assert.equal(adminList.requests.length, 1);
  const wdId = adminList.requests[0].id;

  const rejectMissingReason = await callWorker(`/api/v1/admin/withdrawals/${wdId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenAdmin}` },
    body: JSON.stringify({ status: 'Rejected' }),
  });
  assert.equal(rejectMissingReason.status, 400);

  const rejectOk = await callWorker(`/api/v1/admin/withdrawals/${wdId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenAdmin}` },
    body: JSON.stringify({ status: 'Rejected', rejectionReason: 'Test refund verification' }),
  });
  assert.equal(rejectOk.status, 200);
  const balAfterRefund = (await (await callWorker('/api/v1/wallet/balance', { headers: { Authorization: `Bearer ${tokenA}` } })).json()) as any;
  assert.equal(balAfterRefund.approvedBalanceUSD, 150, 'Rejected withdrawal must atomically refund eligible USD');

  const doubleRefund = await callWorker(`/api/v1/admin/withdrawals/${wdId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenAdmin}` },
    body: JSON.stringify({ status: 'Rejected', rejectionReason: 'Duplicate attempt' }),
  });
  assert.equal(doubleRefund.status, 409, 'Double-refund MUST be blocked');
  console.log('✓ 1: D1 withdrawals auth, fee integrity, idempotency, owner isolation & refund guard passed');

  // 2. Client withdrawal routing via Cloudflare D1 (NO silent Firestore fallback on error)
  const origFetch = globalThis.fetch;
  const prevWalletFlag = process.env.VITE_USE_CLOUDFLARE_WALLET;
  try {
    process.env.VITE_USE_CLOUDFLARE_WALLET = 'true';
    let failWith503 = false;
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const rawUrl = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const pathOnly = rawUrl.startsWith('http') ? new URL(rawUrl).pathname + new URL(rawUrl).search : rawUrl;
      if (failWith503) {
        return new Response(JSON.stringify({ error: 'Cloudflare outage test' }), { status: 503, headers: { 'Content-Type': 'application/json' } });
      }
      return callWorker(pathOnly, init);
    }) as typeof fetch;

    setPlatformApiSessionToken(tokenA, userA);
    const listClient = await loadUserWithdrawals(userA, true);
    assert.equal(listClient.length, 1);
    assert.equal(listClient[0].status, 'Rejected');

    failWith503 = true;
    await assert.rejects(
      () =>
        submitWithdrawalRequestToCloud({
          userUid: userA,
          points: 1_000_000,
          cashAmount: 100,
          paymentMethod: 'PayPal',
          accountDetails: 'alpha@example.com',
          status: 'Submitted',
        }),
      /Cloudflare outage test/i,
      'Must surface Cloudflare failure without silently falling back to Firestore'
    );
    console.log('✓ 2: Client withdrawal routing uses Cloudflare D1 with zero silent Firestore fallback');
  } finally {
    if (prevWalletFlag === undefined) delete process.env.VITE_USE_CLOUDFLARE_WALLET;
    else process.env.VITE_USE_CLOUDFLARE_WALLET = prevWalletFlag;
    globalThis.fetch = origFetch;
    setPlatformApiSessionToken(null, null);
  }

  // 3. Express server.ts ↔ Cloudflare Worker parity over real HTTP
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'joyearn-parity-'));
  let srv: http.Server | null = null;
  try {
    const { app } = await createJoyEarnServer({ dataDir: tmpDir, attachVite: false, d1WalletEnabled: true });
    srv = await new Promise<http.Server>((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });
    const addr = srv.address() as { port: number };
    const base = `http://127.0.0.1:${addr.port}`;

    // Unauthenticated 401
    assert.equal((await fetch(`${base}/api/v1/wallet/balance`)).status, 401);
    assert.equal((await fetch(`${base}/api/v1/wallet/withdrawals`)).status, 401);

    // Real session token against local Express server sharing dispatchCloudflareSocialApi
    const expressToken = issueVerifiedSessionToken({ uid: 'guest_express_test_1', name: 'ExpressUser', isGuest: true });
    const txRes = await fetch(`${base}/api/v1/wallet/transactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${expressToken}` },
      body: JSON.stringify({ txId: 'tx_express_001', pointsDelta: 80, category: 'task_reward', reason: 'Parity test', activityRef: 'task_p' }),
    });
    assert.equal(txRes.status, 201);
    const balRes = await fetch(`${base}/api/v1/wallet/balance`, {
      headers: { Authorization: `Bearer ${expressToken}` },
    });
    assert.equal(balRes.status, 200);
    assert.equal(((await balRes.json()) as any).points, 80);

    // Duplicate transaction blocked idempotently on Express too
    const dupTx = await fetch(`${base}/api/v1/wallet/transactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${expressToken}` },
      body: JSON.stringify({ txId: 'tx_express_001', pointsDelta: 80, category: 'task_reward', reason: 'Parity test', activityRef: 'task_p' }),
    });
    assert.equal(dupTx.status, 200);
    assert.equal(((await dupTx.json()) as any).status, 'duplicate');
    console.log('✓ 3: Local Express server.ts shares identical D1 wallet & withdrawal logic with Worker');

    // 4. Repeatable, resumable Firebase-to-D1 migration & reconciliation script test
    const inputDir = path.join(tmpDir, 'export');
    const outSql = path.join(tmpDir, 'seed.sql');
    const recDbPath = path.join(tmpDir, 'reconcile.sqlite');
    fs.mkdirSync(inputDir, { recursive: true });
    fs.writeFileSync(
      path.join(inputDir, 'wallets.json'),
      JSON.stringify({
        u_mig_1: { points: 1200, approvedBalanceUSD: 15, convertedDollarBalance: 10, activityXp: 40, totalEarned: 1500 },
        u_mig_2: { points: 500, approvedBalanceUSD: 0, convertedDollarBalance: 0, activityXp: 10, totalEarned: 500 },
      })
    );
    fs.writeFileSync(
      path.join(inputDir, 'reward_ledger.json'),
      JSON.stringify([
        { txId: 'mig_tx_done_1', uid: 'u_mig_1', points: 50, balanceAfter: 1200, reason: 'Done', category: 'task_reward', status: 'verified' },
      ])
    );
    fs.writeFileSync(
      path.join(inputDir, 'pending_rewards.json'),
      JSON.stringify([
        { txId: 'mig_tx_pend_1', uid: 'u_mig_2', points: 25, balanceAfter: 500, reason: 'Pending', category: 'task_reward' },
      ])
    );
    fs.writeFileSync(
      path.join(inputDir, 'withdrawals.json'),
      JSON.stringify([
        { id: 'wd_mig_1', userUid: 'u_mig_1', points: 1_000_000, cashAmount: 100, paymentMethod: 'PayPal', accountDetails: 'm1@example.com', status: 'Submitted' },
      ])
    );

    const run1 = JSON.parse(
      execFileSync('node', ['scripts/migrate-firebase-to-d1.mjs', '--input', inputDir, '--output', outSql, '--reconcile-db', recDbPath, '--apply'], {
        cwd: ROOT,
        encoding: 'utf8',
      })
    );
    assert.equal(run1.appliedToDb, true);
    assert.equal(run1.afterDb.counts.wallets, 2);
    assert.equal(run1.afterDb.counts.completedRewards, 1);
    assert.equal(run1.afterDb.counts.pendingRewards, 1);
    assert.equal(run1.afterDb.counts.withdrawals, 1);
    assert.equal(run1.afterDb.totals.totalJoyPoints, 1700);
    assert.equal(run1.afterDb.totals.totalEligibleUsdCents, 1500);
    assert.equal(run1.reconciliation.noBalanceRegression, true);

    // Re-run identically: zero duplicates, zero balance drift
    const run2 = JSON.parse(
      execFileSync('node', ['scripts/migrate-firebase-to-d1.mjs', '--input', inputDir, '--output', outSql, '--reconcile-db', recDbPath, '--apply'], {
        cwd: ROOT,
        encoding: 'utf8',
      })
    );
    assert.equal(run2.afterDb.counts.wallets, 2);
    assert.equal(run2.afterDb.counts.ledgerEntries, 2);
    assert.equal(run2.afterDb.counts.withdrawals, 1);
    assert.equal(run2.reconciliation.joyPointsDelta, 0);
    assert.equal(run2.reconciliation.eligibleUsdCentsDelta, 0);
    console.log('✓ 4: Repeatable Firebase-to-D1 migration & reconciliation passed with 0 duplicates and 0 drift');
  } finally {
    if (srv) await new Promise<void>((resolve) => srv!.close(() => resolve()));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // 5. Android build readiness static verification
  const proguard = fs.readFileSync(path.join(ROOT, 'android-studio-project/app/proguard-rules.pro'), 'utf8');
  const styles = fs.readFileSync(path.join(ROOT, 'android-studio-project/app/src/main/res/values/styles.xml'), 'utf8');
  const filePaths = fs.readFileSync(path.join(ROOT, 'android-studio-project/app/src/main/res/xml/file_paths.xml'), 'utf8');
  assert.ok(proguard.includes('JoyEarnPushBridge') && proguard.includes('JoyEarnNotificationHelper'));
  assert.ok(styles.includes('windowLayoutInDisplayCutoutMode'));
  assert.ok(filePaths.includes('camera_uploads/'));
  console.log('✓ 5: Android ProGuard, cutout style & FileProvider readiness verified');

  console.log('ALL WITHDRAWALS, RECONCILIATION, PARITY & ANDROID READINESS TESTS PASSED!');
}

runTests().catch((err) => {
  console.error('Test failed:', err);
  process.exit(1);
});

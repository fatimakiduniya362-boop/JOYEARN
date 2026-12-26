import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { handleAdMobWorkerRequest, type WorkerEnv } from '../worker';
import { signGuestSessionToken, type CfD1Database, type CfD1PreparedStatement } from '../shared/cloudflareSocialApi';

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
    value: { onLine: true, language: 'en-US', userAgent: 'node-preservation-test' },
    configurable: true,
    writable: true,
  });
}

import {
  isCloudflareWalletEnabled,
  setPlatformApiSessionToken,
  shouldUseCloudflareWalletForUid,
} from '../src/services/platformApiService';
import {
  loadVerifiedUserBalance,
  readLocalPointsVault,
  saveLocalPointsVault,
  type PointsLedgerEntry,
} from '../src/services/pointsLedgerService';
import {
  loadPaginatedWithdrawalsForAdmin,
  loadUserWithdrawals,
} from '../src/services/firestoreService';

const ROOT = process.cwd();
const WORKER_ORIGIN = 'https://joyearn.fatimakiduniya362.workers.dev';
const TEST_SECRET = 'wallet_preservation_test_hmac_secret_0123456789';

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
    prepare: (query: string) => makeStmt(query),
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
  console.log('Running Wallet Data Preservation Guard Suite...');
  memoryStorage.clear();

  const origFetch = globalThis.fetch;
  const prevWalletFlag = process.env.VITE_USE_CLOUDFLARE_WALLET;
  delete process.env.VITE_USE_CLOUDFLARE_WALLET;

  const uid = 'firebase_existing_user_001';
  const existingTx: PointsLedgerEntry = {
    txId: 'fb_tx_existing_001',
    uid,
    points: 250,
    balanceAfter: 1450,
    reason: 'Verified Firebase task',
    activityRef: 'task_fb_1',
    category: 'task_reward',
    status: 'verified',
    createdAt: '2026-12-20T10:00:00.000Z',
  };
  const existingWd = {
    id: 'wd_fb_existing_001',
    userUid: uid,
    points: 1_000_000,
    cashAmount: 100,
    paymentMethod: 'PayPal',
    accountDetails: 'user@example.com',
    status: 'Under review',
    createdAt: '2026-12-20T12:00:00.000Z',
  };

  saveLocalPointsVault(uid, {
    ...readLocalPointsVault(uid),
    uid,
    points: 1450,
    todayPoints: 250,
    todayDateKey: new Date().toISOString().slice(0, 10),
    totalEarned: 3200,
    streakDays: 5,
    approvedBalanceUSD: 120,
    eligiblePoints: 0,
    totalEligiblePointsEarned: 0,
    convertedDollarBalance: 120,
    taskPoints: 1450,
    activityXp: 80,
    dailyRewardPoints: 0,
    referralPoints: 0,
    lastVerifiedAt: '2026-12-20T10:00:00.000Z',
    pendingTxs: [],
    verifiedTxs: [existingTx],
  });
  mockLocalStorage.setItem(`joyearn_withdrawals_${uid}`, JSON.stringify([existingWd]));
  mockLocalStorage.setItem(`joyearn_withdrawals_time_${uid}`, '0');
  mockLocalStorage.setItem('joyearn_all_withdrawals', JSON.stringify([existingWd]));
  setPlatformApiSessionToken('stale_cf_token_abc', uid);

  // 1. Default mode keeps Cloudflare wallet disabled even when a cfToken exists
  assert.equal(isCloudflareWalletEnabled(), false);
  assert.equal(shouldUseCloudflareWalletForUid(uid), false);
  assert.equal(shouldUseCloudflareWalletForUid(), false);

  const calledPaths: string[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const rawUrl = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    calledPaths.push(rawUrl);
    throw new Error(`Unexpected network call in default Firebase mode: ${rawUrl}`);
  }) as typeof fetch;

  try {
    const bal = await loadVerifiedUserBalance(uid, { forceRefresh: true });
    assert.equal(bal.points, 1450);
    assert.equal(bal.approvedBalanceUSD, 120);
    assert.equal(bal.transactions.length, 1);

    const wds = await loadUserWithdrawals(uid, true);
    assert.equal(wds.length, 1);
    assert.equal(wds[0].id, 'wd_fb_existing_001');

    const adminWds = await loadPaginatedWithdrawalsForAdmin(50);
    assert.equal(adminWds.requests.length, 1);
    assert.equal(adminWds.requests[0].id, 'wd_fb_existing_001');

    const cfWalletCalls = calledPaths.filter(
      (u) => u.includes('/api/v1/wallet') || u.includes('/api/v1/admin/withdrawals')
    );
    assert.equal(cfWalletCalls.length, 0, 'Default mode must NEVER call Cloudflare wallet/withdrawal routes');
    console.log('✓ 1: Default Firebase mode skips Cloudflare wallet/withdrawal routes and preserves cached data');

    // 2. Even if opt-in flag is later enabled, empty/zero D1 responses must NOT overwrite existing data
    process.env.VITE_USE_CLOUDFLARE_WALLET = 'true';
    assert.equal(isCloudflareWalletEnabled(), true);
    assert.equal(shouldUseCloudflareWalletForUid(uid), true);

    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const rawUrl = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (rawUrl.includes('/api/v1/wallet/balance')) {
        return new Response(
          JSON.stringify({
            ok: true,
            exists: true,
            syncStatus: 'verified',
            points: 0,
            totalEarned: 0,
            todayPoints: 0,
            approvedBalanceUSD: 0,
            transactions: [],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (rawUrl.includes('/api/v1/wallet/withdrawals')) {
        return new Response(
          JSON.stringify({ ok: true, requests: [] }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      throw new Error(`Unexpected fetch: ${rawUrl}`);
    }) as typeof fetch;

    const guardedBal = await loadVerifiedUserBalance(uid, { forceRefresh: true });
    assert.equal(guardedBal.syncStatus, 'cached_unverified');
    assert.equal(guardedBal.points, 1450, 'Zero-balance empty D1 stub must NOT wipe existing JP points');
    assert.equal(guardedBal.approvedBalanceUSD, 120, 'Zero USD from D1 must NOT wipe existing USD balance');
    assert.equal(guardedBal.transactions.length, 1, 'Empty D1 ledger must NOT wipe existing transactions');
    assert.equal(readLocalPointsVault(uid).points, 1450);

    const guardedWds = await loadUserWithdrawals(uid, true);
    assert.equal(guardedWds.length, 1, 'Empty D1 withdrawals list must NOT wipe cached withdrawal history');
    assert.equal(guardedWds[0].id, 'wd_fb_existing_001');
    const persistedWdCache = JSON.parse(mockLocalStorage.getItem(`joyearn_withdrawals_${uid}`) || '[]');
    assert.equal(persistedWdCache.length, 1, 'Local withdrawal cache must remain intact');
    console.log('✓ 2: Opt-in mode guards against zero-balance D1 stubs and empty withdrawal overwrites');
  } finally {
    if (prevWalletFlag === undefined) delete process.env.VITE_USE_CLOUDFLARE_WALLET;
    else process.env.VITE_USE_CLOUDFLARE_WALLET = prevWalletFlag;
    globalThis.fetch = origFetch;
    setPlatformApiSessionToken(null, null);
  }

  // 3. Worker defaults to walletBackend='firebase_default' and blocks D1 wallet writes with 503
  const sqlDb = new DatabaseSync(':memory:');
  sqlDb.exec(fs.readFileSync(path.join(ROOT, 'migrations/0001_cloudflare_initial.sql'), 'utf8'));
  sqlDb.exec(fs.readFileSync(path.join(ROOT, 'migrations/0002_wallet_ledger_expansion.sql'), 'utf8'));
  sqlDb.exec(fs.readFileSync(path.join(ROOT, 'migrations/0003_withdrawals_and_reconciliation.sql'), 'utf8'));

  const env: WorkerEnv = {
    JOYEARN_DB: createSqliteD1Adapter(sqlDb),
    SESSION_HMAC_SECRET: TEST_SECRET,
  };
  const callWorker = (route: string, init?: RequestInit) =>
    handleAdMobWorkerRequest(new Request(`${WORKER_ORIGIN}${route}`, init), env);

  const health = (await (await callWorker('/api/v1/health/cloudflare')).json()) as any;
  assert.equal(health.walletBackend, 'firebase_default');

  const userToken = await signGuestSessionToken(
    { uid: 'user_guard_1', name: 'Guard', photoURL: '', isGuest: false, isAdmin: false },
    env
  );
  const authHeaders = { Authorization: `Bearer ${userToken}`, 'Content-Type': 'application/json' };

  for (const req of [
    { path: '/api/v1/wallet/balance', init: { method: 'GET', headers: authHeaders } },
    {
      path: '/api/v1/wallet/transactions',
      init: {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ txId: 'tx_blocked_001', pointsDelta: 25, category: 'task_reward' }),
      },
    },
    { path: '/api/v1/wallet/withdrawals', init: { method: 'GET', headers: authHeaders } },
    {
      path: '/api/v1/wallet/withdrawals',
      init: {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ cashAmount: 100, paymentMethod: 'PayPal', accountDetails: 'a@b.com' }),
      },
    },
    { path: '/api/v1/admin/withdrawals', init: { method: 'GET', headers: authHeaders } },
  ]) {
    const res = await callWorker(req.path, req.init);
    assert.equal(res.status, 503, `Expected 503 for ${req.path}`);
    const body = (await res.json()) as any;
    assert.equal(body.code, 'wallet_on_firebase');
  }

  const acctCount = (sqlDb.prepare('SELECT COUNT(*) AS c FROM wallet_accounts').get() as any).c;
  const ledgerCount = (sqlDb.prepare('SELECT COUNT(*) AS c FROM wallet_ledger').get() as any).c;
  const wdCount = (sqlDb.prepare('SELECT COUNT(*) AS c FROM withdrawals').get() as any).c;
  assert.equal(acctCount, 0, 'Zero wallet_accounts rows must be created while D1 wallet is paused');
  assert.equal(ledgerCount, 0, 'Zero wallet_ledger rows must be created while D1 wallet is paused');
  assert.equal(wdCount, 0, 'Zero withdrawals rows must be created while D1 wallet is paused');

  // Non-wallet social routes stay working normally
  const guestRes = await callWorker('/api/v1/auth/guest', { method: 'POST' });
  assert.equal(guestRes.status, 200);
  console.log('✓ 3: Worker blocks D1 wallet writes with 503 wallet_on_firebase & creates zero rows');

  console.log('\nALL WALLET DATA PRESERVATION TESTS PASSED!');
}

runTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Test failed:', err);
    process.exit(1);
  });

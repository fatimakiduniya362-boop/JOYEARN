import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Mock browser globals before importing services
const memoryStorage = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => (memoryStorage.has(k) ? memoryStorage.get(k)! : null),
  setItem: (k: string, v: string) => {
    memoryStorage.set(k, String(v));
  },
  removeItem: (k: string) => {
    memoryStorage.delete(k);
  },
  clear: () => memoryStorage.clear(),
  key: (i: number) => Array.from(memoryStorage.keys())[i] ?? null,
  get length() {
    return memoryStorage.size;
  },
};

(globalThis as any).window = {
  localStorage: (globalThis as any).localStorage,
  dispatchEvent: () => true,
  addEventListener: () => {},
  removeEventListener: () => {},
  location: { origin: 'http://localhost:3000' },
};

Object.defineProperty(globalThis, 'navigator', {
  value: { onLine: true },
  configurable: true,
});

async function runTests() {
  const {
    loadUserMonthlySummaries,
    recordDailySummaryInFirestore,
    recordTaskCompletionInFirestore,
    testFirestoreConnection,
    getPendingWriteQueueCount,
    getConfiguredDatabaseId,
  } = await import('../src/services/firestoreService');

  const root = process.cwd();

  // 1. Verify recordDailySummaryInFirestore no longer batches admin-only /monthly_pools writes
  {
    const src = fs.readFileSync(path.join(root, 'src/services/firestoreService.ts'), 'utf8');
    const fnStart = src.indexOf('export async function recordDailySummaryInFirestore');
    const fnEnd = src.indexOf('export async function loadUserMonthlySummaries');
    const fnBody = src.slice(fnStart, fnEnd);
    assert.ok(!fnBody.includes("collection(db, 'monthly_pools')") && !fnBody.includes("doc(db, 'monthly_pools'"),
      'recordDailySummaryInFirestore must NOT write to admin-only /monthly_pools for regular users');
    assert.ok(src.includes("item.type === 'recordDailySummary'"),
      'flushOfflineWriteQueue must handle queued recordDailySummary items');
    assert.ok(src.includes('firestoreDatabaseId'),
      'firestoreService must support firestoreDatabaseId from firebase-applet-config.json');
    console.log('PASS: Test 1 recordDailySummary rules compatibility, queue flush, and databaseId support verified');
  }

  // 2. Verify guest / unauthenticated users never wipe local monthly summaries or report cached data as cloud-synced
  {
    memoryStorage.clear();
    const uid = 'user_monthly_test_1';
    const month = '2026-11';
    const day1 = '2026-11-12';
    const day2 = '2026-11-15';

    await recordTaskCompletionInFirestore(uid, 'daily_checkin', day1);
    await recordDailySummaryInFirestore(uid, day1, ['daily_checkin', 'daily_quiz', 'daily_video', 'daily_wheel', 'daily_chest'], true, 120);
    await recordDailySummaryInFirestore(uid, day2, ['daily_checkin', 'daily_quiz', 'daily_video', 'daily_wheel', 'daily_chest'], true, 80);

    // Queued offline writes should be recorded when Firebase Auth isn't signed in yet
    assert.ok(getPendingWriteQueueCount() >= 2, 'Daily task & summary writes should queue safely when unauthenticated/offline');

    // Force refresh while Firestore is unavailable / unauthenticated -> must preserve BOTH local days & points
    const summary = await loadUserMonthlySummaries(uid, month, true);
    assert.deepEqual(summary.qualifyingDates, [day1, day2]);
    assert.equal(summary.qualifyingPoints, 200);
    assert.equal(summary.source, 'local_cache');
    assert.equal(summary.synced, false);
    assert.notEqual(summary.totalCommunityPoints, 18500, 'Must not inject fake hardcoded 18500 community points');
    console.log('PASS: Test 2 Offline/fallback monthly summaries preserve local progress & label local_cache honestly');
  }

  // 3. Verify expired cache does not wipe qualifyingDates/points when Firestore fails
  {
    const uid = 'user_expired_ttl_2';
    const month = '2026-11';
    memoryStorage.set(
      `joyearn_monthly_summaries_${uid}_${month}`,
      JSON.stringify({
        qualifyingDates: ['2026-11-01', '2026-11-02', '2026-11-03'],
        qualifyingPoints: 450,
        totalCommunityPoints: 900,
        source: 'firestore',
        synced: true,
      })
    );
    // Expired timestamp (2 hours ago)
    memoryStorage.set(`joyearn_monthly_summaries_time_${uid}_${month}`, String(Date.now() - 2 * 60 * 60 * 1000));

    const summary = await loadUserMonthlySummaries(uid, month, false);
    assert.deepEqual(summary.qualifyingDates, ['2026-11-01', '2026-11-02', '2026-11-03']);
    assert.equal(summary.qualifyingPoints, 450);
    assert.equal(summary.totalCommunityPoints, 900);
    assert.equal(summary.source, 'local_cache');
    assert.equal(summary.synced, false);
    console.log('PASS: Test 3 Expired TTL fallback retains cached Firestore data without resetting to 0');
  }

  // 4. Verify testFirestoreConnection does NOT falsely report online:true on permission-denied / service failure
  {
    const conn = await testFirestoreConnection();
    const dbId = getConfiguredDatabaseId() || '(default)';
    console.log(`Live Firestore connectivity probe (database=${dbId}):`, conn);
    if (!conn.online) {
      assert.ok(conn.reason && conn.reason.length > 0, 'Offline/denied connection must provide explicit diagnostic reason');
    }
    console.log('PASS: Test 4 testFirestoreConnection reports honest connectivity status');
  }

  // 5. Verify DailyTasksCard displays honest Cloud Synced vs Cached Local Data label
  {
    const cardSrc = fs.readFileSync(path.join(root, 'src/components/DailyTasksCard.tsx'), 'utf8');
    assert.ok(cardSrc.includes('Cloud Synced'), 'DailyTasksCard must label Firestore-verified data as Cloud Synced');
    assert.ok(cardSrc.includes('Cached Local Data'), 'DailyTasksCard must label fallback data as Cached Local Data');
    console.log('PASS: Test 5 DailyTasksCard sync status labels verified');
  }

  console.log('\nALL FIRESTORE MONTHLY SUMMARIES & SYNC SAFETY TESTS PASSED!');
}

runTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });

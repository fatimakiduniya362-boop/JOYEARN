import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { createJoyEarnServer } from '../server';
import { handleAdMobWorkerRequest, type WorkerEnv } from '../worker';
import type { CfD1Database, CfD1PreparedStatement } from '../shared/cloudflareSocialApi';

const ROOT = process.cwd();
const WORKER_ORIGIN = 'https://joyearn.fatimakiduniya362.workers.dev';
const TEST_HMAC_SECRET = 'saved_posts_test_hmac_secret_do_not_use_in_prod_123456';

function createSqliteD1Adapter(sqlDb: DatabaseSync): CfD1Database {
  const makeStmt = (query: string, boundValues: unknown[] = []): CfD1PreparedStatement => ({
    bind(...values: unknown[]) {
      return makeStmt(query, values);
    },
    async first<T = Record<string, unknown>>(colName?: string): Promise<T | null> {
      const row = sqlDb.prepare(query).get(...(boundValues as any[])) as Record<string, unknown> | undefined;
      if (!row) return null;
      if (colName) return (row[colName] as T) ?? null;
      return row as T;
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
      for (const s of statements) out.push(await s.run());
      return out;
    },
  };
}

function applyMigrations(sqlDb: DatabaseSync, include0006 = true) {
  const files = [
    '0001_cloudflare_initial.sql',
    '0002_wallet_ledger_expansion.sql',
    '0003_withdrawals_and_reconciliation.sql',
    '0004_performance_indexes.sql',
    '0005_engagement_integrity.sql',
    ...(include0006 ? ['0006_saved_posts.sql'] : []),
  ];
  for (const file of files) {
    sqlDb.exec(fs.readFileSync(path.join(ROOT, 'migrations', file), 'utf8'));
  }
}

async function runWorkerSavedPostsTests() {
  const sqlDb = new DatabaseSync(':memory:');
  applyMigrations(sqlDb, true);
  // Idempotency: re-applying 0006 must succeed without error
  sqlDb.exec(fs.readFileSync(path.join(ROOT, 'migrations', '0006_saved_posts.sql'), 'utf8'));

  const env: WorkerEnv = {
    JOYEARN_DB: createSqliteD1Adapter(sqlDb),
    NOTIFICATION_QUEUE: { async send() {} },
    SESSION_HMAC_SECRET: TEST_HMAC_SECRET,
  };

  const wFetch = async (
    route: string,
    init: RequestInit = {},
    token?: string
  ): Promise<{ status: number; data: any; headers: Headers }> => {
    const headers = new Headers(init.headers);
    if (token) headers.set('Authorization', `Bearer ${token}`);
    if (init.body && typeof init.body === 'string' && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    const req = new Request(`${WORKER_ORIGIN}${route}`, { ...init, headers });
    const res = await handleAdMobWorkerRequest(req, env);
    const text = await res.text();
    let data: any = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = { raw: text };
    }
    return { status: res.status, data, headers: res.headers };
  };

  // 1. Unauthenticated access must return 401
  assert.equal((await wFetch('/api/v1/vlogs/saved')).status, 401);
  assert.equal(
    (await wFetch('/api/v1/vlogs/saved/sync', { method: 'POST', body: JSON.stringify({ ids: ['post_a'] }) })).status,
    401
  );
  assert.equal(
    (await wFetch('/api/v1/vlogs/post_a/save', { method: 'POST', body: JSON.stringify({ saved: true }) })).status,
    401
  );

  // Create two separate accounts (A and B)
  const authA = await wFetch('/api/v1/auth/guest', {
    method: 'POST',
    headers: { 'X-Requested-With': 'JoyEarn' },
  });
  const authB = await wFetch('/api/v1/auth/guest', {
    method: 'POST',
    headers: { 'X-Requested-With': 'JoyEarn' },
  });
  assert.equal(authA.status, 200);
  assert.equal(authB.status, 200);
  const tokenA = authA.data.token as string;
  const uidA = authA.data.uid as string;
  const tokenB = authB.data.token as string;
  const uidB = authB.data.uid as string;
  assert.notEqual(uidA, uidB);

  // Seed a real post row owned by A so we can verify likes/notifications stay untouched
  const postId = 'shared_post_001';
  const now = new Date().toISOString();
  sqlDb
    .prepare(
      `INSERT INTO posts (id, uid, creator_name, title, media_kind, video_type, status, visibility, like_count, comment_count, view_count, share_count, created_at, updated_at)
       VALUES (?, ?, 'User A', 'Shared Vlog', 'photo', 'photo', 'approved', 'public', 0, 0, 0, 0, ?, ?)`
    )
    .run(postId, uidA, now, now);

  // 2. Account A saves the post + a Watch catalog item in 'playlist'
  const saveA = await wFetch(
    `/api/v1/vlogs/${postId}/save`,
    { method: 'POST', body: JSON.stringify({ collection: 'saved', saved: true }) },
    tokenA
  );
  assert.equal(saveA.status, 200);
  assert.equal(saveA.data.saved, true);
  assert.deepEqual(saveA.data.savedIds, [postId]);
  assert.equal(saveA.headers.get('Cache-Control'), 'private, no-store');

  // Duplicate save stays unique
  const dupSaveA = await wFetch(
    `/api/v1/vlogs/${postId}/save`,
    { method: 'POST', body: JSON.stringify({ collection: 'saved', saved: true }) },
    tokenA
  );
  assert.equal(dupSaveA.status, 200);
  assert.deepEqual(dupSaveA.data.savedIds, [postId]);

  // Saving does NOT create a public like or notification
  const postLikesCount = sqlDb.prepare('SELECT COUNT(*) AS cnt FROM post_likes WHERE post_id = ?').get(postId) as { cnt: number };
  assert.equal(Number(postLikesCount.cnt), 0);
  const postRow = sqlDb.prepare('SELECT like_count FROM posts WHERE id = ?').get(postId) as { like_count: number };
  assert.equal(Number(postRow.like_count), 0);
  const notifCount = sqlDb.prepare('SELECT COUNT(*) AS cnt FROM notifications').get() as { cnt: number };
  assert.equal(Number(notifCount.cnt), 0);

  // 3. Non-destructive local sync merges legacy IDs without removing existing server saves
  const syncA = await wFetch(
    '/api/v1/vlogs/saved/sync',
    {
      method: 'POST',
      body: JSON.stringify({
        collection: 'saved',
        ids: ['legacy_reel_1', postId, 'bad id with spaces', 'legacy_reel_1', 'legacy_reel_2'],
      }),
    },
    tokenA
  );
  assert.equal(syncA.status, 200);
  assert.ok(syncA.data.savedIds.includes(postId));
  assert.ok(syncA.data.savedIds.includes('legacy_reel_1'));
  assert.ok(syncA.data.savedIds.includes('legacy_reel_2'));
  assert.equal(syncA.data.savedIds.length, 3);
  assert.equal(syncA.headers.get('Cache-Control'), 'private, no-store');

  // 4. Fresh GET ("second device") sees Account A's exact saved items
  const getA = await wFetch('/api/v1/vlogs/saved?collection=saved', {}, tokenA);
  assert.equal(getA.status, 200);
  assert.equal(getA.headers.get('Cache-Control'), 'private, no-store');
  assert.equal(getA.data.savedIds.length, 3);
  assert.ok(getA.data.savedIds.includes(postId));

  // 5. Playlist collection is isolated from 'saved' collection
  const playlistSaveA = await wFetch(
    '/api/v1/vlogs/featured_travel_northern_areas/save',
    { method: 'POST', body: JSON.stringify({ collection: 'playlist', saved: true }) },
    tokenA
  );
  assert.equal(playlistSaveA.status, 200);
  assert.deepEqual(playlistSaveA.data.savedIds, ['featured_travel_northern_areas']);
  const getAPlaylist = await wFetch('/api/v1/vlogs/saved?collection=playlist', {}, tokenA);
  assert.deepEqual(getAPlaylist.data.savedIds, ['featured_travel_northern_areas']);
  const getASavedAgain = await wFetch('/api/v1/vlogs/saved?collection=saved', {}, tokenA);
  assert.equal(getASavedAgain.data.savedIds.includes('featured_travel_northern_areas'), false);

  // 6. Account B CANNOT see Account A's saved items (even when tampering with ?uid=)
  const getB = await wFetch(`/api/v1/vlogs/saved?collection=saved&uid=${encodeURIComponent(uidA)}`, {}, tokenB);
  assert.equal(getB.status, 200);
  assert.deepEqual(getB.data.savedIds, []);
  const getBPlaylist = await wFetch('/api/v1/vlogs/saved?collection=playlist', {}, tokenB);
  assert.deepEqual(getBPlaylist.data.savedIds, []);

  // 7. Both accounts save the same post; Account A unsaves — Account B's save remains intact
  await wFetch(
    `/api/v1/vlogs/${postId}/save`,
    { method: 'POST', body: JSON.stringify({ collection: 'saved', saved: true }) },
    tokenB
  );
  const unsaveA = await wFetch(
    `/api/v1/vlogs/${postId}/save`,
    { method: 'POST', body: JSON.stringify({ collection: 'saved', saved: false }) },
    tokenA
  );
  assert.equal(unsaveA.status, 200);
  assert.equal(unsaveA.data.saved, false);
  assert.equal(unsaveA.data.savedIds.includes(postId), false);
  assert.ok(unsaveA.data.savedIds.includes('legacy_reel_1'));

  const checkB = await wFetch('/api/v1/vlogs/saved?collection=saved', {}, tokenB);
  assert.deepEqual(checkB.data.savedIds, [postId]);

  // 8. Invalid collection returns 400
  const badCol = await wFetch('/api/v1/vlogs/saved?collection=invalid', {}, tokenA);
  assert.equal(badCol.status, 400);

  // 9. Rollback removes only saved_posts and preserves all user/post records
  sqlDb.exec(fs.readFileSync(path.join(ROOT, 'migrations', 'rollback_0006.sql'), 'utf8'));
  const remainingPosts = sqlDb.prepare('SELECT COUNT(*) AS cnt FROM posts').get() as { cnt: number };
  assert.equal(Number(remainingPosts.cnt), 1);
  const remainingUsers = sqlDb.prepare('SELECT COUNT(*) AS cnt FROM users').get() as { cnt: number };
  assert.equal(Number(remainingUsers.cnt), 2);

  // 10. Graceful 503 when migration 0006 is not applied yet
  const unmigratedGet = await wFetch('/api/v1/vlogs/saved?collection=saved', {}, tokenA);
  assert.equal(unmigratedGet.status, 503);

  console.log('✓ Worker/D1 private saved posts & cross-device isolation verified');
}

async function runExpressSavedPostsTests() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'joyearn-saved-test-'));
  const prevSecret = process.env.SESSION_HMAC_SECRET;
  const prevDataDir = process.env.JOYEARN_DATA_DIR;
  process.env.SESSION_HMAC_SECRET = TEST_HMAC_SECRET;
  process.env.JOYEARN_DATA_DIR = tmpDir;

  const { app } = await createJoyEarnServer({ attachVite: false, dataDir: tmpDir });
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address() as { port: number };
  const base = `http://127.0.0.1:${addr.port}`;

  const eFetch = async (route: string, init: RequestInit = {}, token?: string) => {
    const headers = new Headers(init.headers);
    if (token) headers.set('Authorization', `Bearer ${token}`);
    if (init.body && typeof init.body === 'string' && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    const res = await fetch(`${base}${route}`, { ...init, headers });
    const data = await res.json().catch(() => null);
    return { status: res.status, data, headers: res.headers };
  };

  try {
    assert.equal((await eFetch('/api/v1/vlogs/saved')).status, 401);

    const a = await eFetch('/api/v1/auth/guest', { method: 'POST', headers: { 'X-Requested-With': 'JoyEarn' } });
    const b = await eFetch('/api/v1/auth/guest', { method: 'POST', headers: { 'X-Requested-With': 'JoyEarn' } });
    assert.equal(a.status, 200);
    assert.equal(b.status, 200);
    const tokenA = a.data.token as string;
    const tokenB = b.data.token as string;

    const saveA = await eFetch(
      '/api/v1/vlogs/reel_xyz/save',
      { method: 'POST', body: JSON.stringify({ collection: 'saved', saved: true }) },
      tokenA
    );
    assert.equal(saveA.status, 200);
    assert.deepEqual(saveA.data.savedIds, ['reel_xyz']);
    assert.equal(saveA.headers.get('cache-control'), 'private, no-store');

    const syncA = await eFetch(
      '/api/v1/vlogs/saved/sync',
      { method: 'POST', body: JSON.stringify({ collection: 'saved', ids: ['legacy_1', 'reel_xyz'] }) },
      tokenA
    );
    assert.equal(syncA.status, 200);
    assert.equal(syncA.data.savedIds.length, 2);

    const getB = await eFetch('/api/v1/vlogs/saved?collection=saved', {}, tokenB);
    assert.equal(getB.status, 200);
    assert.deepEqual(getB.data.savedIds, []);

    console.log('✓ Express dev server private saved posts parity verified');
  } finally {
    server.closeAllConnections?.();
    server.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
    if (prevSecret === undefined) delete process.env.SESSION_HMAC_SECRET;
    else process.env.SESSION_HMAC_SECRET = prevSecret;
    if (prevDataDir === undefined) delete process.env.JOYEARN_DATA_DIR;
    else process.env.JOYEARN_DATA_DIR = prevDataDir;
  }
}

(async () => {
  await runWorkerSavedPostsTests();
  await runExpressSavedPostsTests();
  console.log('ALL SAVED POSTS CROSS-DEVICE TESTS PASSED');
  process.exit(0);
})();

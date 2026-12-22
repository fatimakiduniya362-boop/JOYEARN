import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { createJoyEarnServer } from '../server';
import { handleAdMobWorkerRequest, type WorkerEnv } from '../worker';
import type {
  CfD1Database,
  CfD1PreparedStatement,
  CfR2Bucket,
  CfR2MultipartUpload,
  CfR2ObjectBody,
  CfR2UploadedPart,
} from '../shared/cloudflareSocialApi';

const ROOT = process.cwd();
const WORKER_ORIGIN = 'https://joyearn.fatimakiduniya362.workers.dev';
const TEST_HMAC_SECRET = 'social_eng_test_hmac_secret_do_not_use_in_prod_987654';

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

function createInMemoryPrivateR2(): CfR2Bucket {
  const objects = new Map<string, { data: Uint8Array; contentType?: string; cacheControl?: string }>();
  const multiparts = new Map<string, { key: string; contentType?: string; parts: Map<number, Uint8Array> }>();

  const toBytes = async (value: ArrayBuffer | Uint8Array | ReadableStream | string): Promise<Uint8Array> => {
    if (typeof value === 'string') return new TextEncoder().encode(value);
    if (value instanceof Uint8Array) return new Uint8Array(value);
    if (value instanceof ArrayBuffer) return new Uint8Array(value.slice(0));
    const reader = value.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const { done, value: chunk } = await reader.read();
      if (done) break;
      chunks.push(chunk);
      total += chunk.byteLength;
    }
    const merged = new Uint8Array(total);
    let offset = 0;
    for (const c of chunks) {
      merged.set(c, offset);
      offset += c.byteLength;
    }
    return merged;
  };

  return {
    async put(key, value, options) {
      const bytes = await toBytes(value as any);
      objects.set(key, {
        data: bytes,
        contentType: options?.httpMetadata?.contentType,
        cacheControl: options?.httpMetadata?.cacheControl,
      });
      return { key, size: bytes.byteLength };
    },
    async get(key) {
      const entry = objects.get(key);
      if (!entry) return null;
      const bodyObj: CfR2ObjectBody = {
        key,
        size: entry.data.byteLength,
        httpMetadata: { contentType: entry.contentType, cacheControl: entry.cacheControl },
        body: new ReadableStream({
          start(controller) {
            controller.enqueue(entry.data);
            controller.close();
          },
        }),
        async arrayBuffer() {
          const copy = new Uint8Array(entry.data.byteLength);
          copy.set(entry.data);
          return copy.buffer;
        },
      };
      return bodyObj;
    },
    async delete(keys) {
      const arr = Array.isArray(keys) ? keys : [keys];
      for (const k of arr) objects.delete(k);
    },
    async createMultipartUpload(key, options) {
      const uploadId = `mp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      multiparts.set(uploadId, { key, contentType: options?.httpMetadata?.contentType, parts: new Map() });
      const mpu: CfR2MultipartUpload = {
        uploadId,
        async uploadPart(partNumber, value): Promise<CfR2UploadedPart> {
          const bytes = await toBytes(value as any);
          multiparts.get(uploadId)!.parts.set(partNumber, bytes);
          return { partNumber, etag: `etag_${partNumber}_${bytes.byteLength}` };
        },
        async complete(parts) {
          const mp = multiparts.get(uploadId)!;
          const ordered = [...parts].sort((a, b) => a.partNumber - b.partNumber);
          const chunks = ordered.map((p) => mp.parts.get(p.partNumber) || new Uint8Array(0));
          const total = chunks.reduce((sum, c) => sum + c.byteLength, 0);
          const merged = new Uint8Array(total);
          let offset = 0;
          for (const c of chunks) {
            merged.set(c, offset);
            offset += c.byteLength;
          }
          objects.set(key, { data: merged, contentType: mp.contentType });
          multiparts.delete(uploadId);
          return { key, size: total };
        },
        async abort() {
          multiparts.delete(uploadId);
        },
      };
      return mpu;
    },
  };
}

function applyMigrations(sqlDb: DatabaseSync) {
  for (const file of [
    '0001_cloudflare_initial.sql',
    '0002_wallet_ledger_expansion.sql',
    '0003_withdrawals_and_reconciliation.sql',
    '0004_performance_indexes.sql',
    '0005_engagement_integrity.sql',
  ]) {
    const sql = fs.readFileSync(path.join(ROOT, 'migrations', file), 'utf8');
    sqlDb.exec(sql);
  }
}

async function runWorkerTests() {
  const sqlDb = new DatabaseSync(':memory:');
  applyMigrations(sqlDb);

  const env: WorkerEnv = {
    JOYEARN_DB: createSqliteD1Adapter(sqlDb),
    JOYEARN_MEDIA: createInMemoryPrivateR2(),
    NOTIFICATION_QUEUE: { async send() {} },
    SESSION_HMAC_SECRET: TEST_HMAC_SECRET,
  };

  const wFetch = async (
    route: string,
    init: RequestInit = {},
    token?: string
  ): Promise<{ status: number; data: any }> => {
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
    return { status: res.status, data };
  };

  // Sign in User A and User B as real guest sessions
  const authA = await wFetch('/api/v1/auth/guest', {
    method: 'POST',
    headers: { 'X-Requested-With': 'JoyEarn' },
  });
  assert.equal(authA.status, 200);
  const tokenA = authA.data.token as string;
  const uidA = authA.data.uid as string;

  const authB = await wFetch('/api/v1/auth/guest', {
    method: 'POST',
    headers: { 'X-Requested-With': 'JoyEarn' },
  });
  assert.equal(authB.status, 200);
  const tokenB = authB.data.token as string;
  const uidB = authB.data.uid as string;

  // Create a real post owned by User A using simple PUT upload + POST /api/v1/vlogs
  const fakeJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0xff, 0xd9]);
  const up = await wFetch(
    '/api/v1/media/upload?fileName=pic.jpg&mimeType=image%2Fjpeg',
    {
      method: 'PUT',
      headers: { 'Content-Type': 'image/jpeg' },
      body: fakeJpeg,
    },
    tokenA
  );
  assert.equal(up.status, 201);

  const pub = await wFetch(
    '/api/v1/vlogs',
    {
      method: 'POST',
      body: JSON.stringify({
        title: 'Engagement test post',
        description: 'Testing real social engagement',
        category: 'Education',
        visibility: 'public',
        commentPrivacy: 'public',
        mediaType: 'image',
        nativeMediaId: up.data.mediaId,
        videoUrl: up.data.mediaUrl,
        thumbnail: up.data.mediaUrl,
      }),
    },
    tokenA
  );
  assert.ok(pub.status === 200 || pub.status === 201, `Expected 200/201 creating vlog, got ${pub.status}: ${JSON.stringify(pub.data)}`);
  const postId = (pub.data.vlog?.id || pub.data.id || pub.data.vlogId) as string;
  assert.ok(postId, `Expected postId in publish response: ${JSON.stringify(pub.data)}`);

  // Scenario 1: User A likes post (+1)
  const likeA1 = await wFetch(`/api/v1/vlogs/${postId}/like`, { method: 'POST', body: JSON.stringify({ baseCount: 99999 }) }, tokenA);
  assert.equal(likeA1.status, 200);
  assert.equal(likeA1.data.liked, true);
  assert.equal(likeA1.data.likeCount, 1, 'Server must ignore client fake baseCount: 99999');

  // Scenario 2: User A clicks again (-1 unlike)
  const likeA2 = await wFetch(`/api/v1/vlogs/${postId}/like`, { method: 'POST', body: JSON.stringify({}) }, tokenA);
  assert.equal(likeA2.status, 200);
  assert.equal(likeA2.data.liked, false);
  assert.equal(likeA2.data.likeCount, 0);

  // Re-like by User A for refresh & User B checks
  const likeA3 = await wFetch(`/api/v1/vlogs/${postId}/like`, { method: 'POST', body: JSON.stringify({}) }, tokenA);
  assert.equal(likeA3.data.liked, true);
  assert.equal(likeA3.data.likeCount, 1);

  // Scenario 3: Refresh keeps exact persisted state for User A
  const refreshA = await wFetch(`/api/v1/vlogs/likes?ids=${encodeURIComponent(postId)}`, {}, tokenA);
  assert.equal(refreshA.status, 200);
  assert.equal(refreshA.data.counts[postId], 1);
  assert.equal(refreshA.data.likedIds.includes(postId), true);

  // Scenario 4: User B opens post and sees updated count (1) without inheriting User A's liked status
  const viewB = await wFetch(`/api/v1/vlogs/likes?ids=${encodeURIComponent(postId)}`, {}, tokenB);
  assert.equal(viewB.status, 200);
  assert.equal(viewB.data.counts[postId], 1);
  assert.equal(viewB.data.likedIds.includes(postId), false);

  // Scenario 5: User B likes (+1 -> 2)
  const likeB1 = await wFetch(`/api/v1/vlogs/${postId}/like`, { method: 'POST', body: JSON.stringify({}) }, tokenB);
  assert.equal(likeB1.status, 200);
  assert.equal(likeB1.data.liked, true);
  assert.equal(likeB1.data.likeCount, 2);

  // Scenario 6: Rapid concurrent clicks by User B do NOT duplicate rows or return 500
  const burst = await Promise.all(
    Array.from({ length: 6 }, () =>
      wFetch(`/api/v1/vlogs/${postId}/like`, { method: 'POST', body: JSON.stringify({}) }, tokenB)
    )
  );
  burst.forEach((r) => assert.equal(r.status, 200, 'Concurrent likes must never 500'));
  const rowCountRow = sqlDb
    .prepare('SELECT COUNT(*) AS cnt FROM post_likes WHERE post_id = ?')
    .get(postId) as { cnt: number };
  const postRowAfterBurst = sqlDb
    .prepare('SELECT like_count FROM posts WHERE id = ?')
    .get(postId) as { like_count: number };
  assert.equal(postRowAfterBurst.like_count, rowCountRow.cnt, 'posts.like_count must exactly match unique post_likes rows');
  assert.ok(rowCountRow.cnt === 1 || rowCountRow.cnt === 2, 'User B can have at most 1 row in post_likes');

  // Scenario 7: Real comment add, rapid duplicate blocked, User B sees, edit own, 403 cross-user edit/delete, comment like, delete
  const c1 = await wFetch(
    `/api/v1/vlogs/${postId}/comments`,
    { method: 'POST', body: JSON.stringify({ text: 'Real comment from A' }) },
    tokenA
  );
  assert.equal(c1.status, 201);
  assert.equal(c1.data.commentCount, 1);
  const commentId = c1.data.comment.id as string;

  const dup = await wFetch(
    `/api/v1/vlogs/${postId}/comments`,
    { method: 'POST', body: JSON.stringify({ text: 'Real comment from A' }) },
    tokenA
  );
  assert.equal(dup.status, 409, 'Rapid duplicate identical comment must be rejected');

  const listB = await wFetch(`/api/v1/vlogs/${postId}/comments`, {}, tokenB);
  assert.equal(listB.status, 200);
  assert.equal(listB.data.comments.length, 1);
  assert.equal(listB.data.totalCount, 1);
  assert.equal(listB.data.comments[0].text, 'Real comment from A');

  const editCross = await wFetch(
    `/api/v1/vlogs/${postId}/comments/${commentId}`,
    { method: 'PATCH', body: JSON.stringify({ text: 'Hacked!' }) },
    tokenB
  );
  assert.equal(editCross.status, 403, 'User B must not edit User A comment');

  const editOwn = await wFetch(
    `/api/v1/vlogs/${postId}/comments/${commentId}`,
    { method: 'PATCH', body: JSON.stringify({ text: 'Edited comment from A' }) },
    tokenA
  );
  assert.equal(editOwn.status, 200);
  assert.equal(editOwn.data.comment.text, 'Edited comment from A');

  const cLike1 = await wFetch(`/api/v1/vlogs/${postId}/comments/${commentId}/like`, { method: 'POST' }, tokenB);
  assert.equal(cLike1.status, 200);
  assert.equal(cLike1.data.liked, true);
  assert.equal(cLike1.data.likeCount, 1);

  const listBWithLike = await wFetch(`/api/v1/vlogs/${postId}/comments`, {}, tokenB);
  assert.equal(listBWithLike.data.comments[0].likeCount, 1);
  assert.equal(listBWithLike.data.comments[0].likedByMe, true);

  const delCross = await wFetch(`/api/v1/vlogs/${postId}/comments/${commentId}`, { method: 'DELETE' }, tokenB);
  assert.equal(delCross.status, 403, 'User B must not delete User A comment on User A post');

  // Re-run comment from B, then verify post owner A can delete it
  const cB = await wFetch(
    `/api/v1/vlogs/${postId}/comments`,
    { method: 'POST', body: JSON.stringify({ text: 'Hello from B' }) },
    tokenB
  );
  assert.equal(cB.status, 201);
  assert.equal(cB.data.commentCount, 2);

  const delByOwner = await wFetch(`/api/v1/vlogs/${postId}/comments/${cB.data.comment.id}`, { method: 'DELETE' }, tokenA);
  assert.equal(delByOwner.status, 200);
  assert.equal(delByOwner.data.commentCount, 1);

  // Scenario 8: Failed / unauth / missing post requests never create fake counts
  const unauthLike = await wFetch(`/api/v1/vlogs/${postId}/like`, { method: 'POST' });
  assert.equal(unauthLike.status, 401);
  const missingLike = await wFetch('/api/v1/vlogs/does_not_exist/like', { method: 'POST' }, tokenA);
  assert.equal(missingLike.status, 404);
  const missingShare = await wFetch('/api/v1/vlogs/does_not_exist/share', { method: 'POST' });
  assert.equal(missingShare.status, 404);

  // Real share increments cleanly
  const share1 = await wFetch(`/api/v1/vlogs/${postId}/share`, { method: 'POST' }, tokenB);
  assert.equal(share1.status, 200);
  assert.equal(share1.data.shareCount, 1);

  // Unique views: User A refreshes 5 times -> still 1; User B views -> 2
  for (let i = 0; i < 5; i++) {
    const vA = await wFetch(
      '/api/v1/analytics/view',
      { method: 'POST', body: JSON.stringify({ vlogId: postId, isViewStart: true, viewerSessionId: uidA }) },
      tokenA
    );
    assert.equal(vA.status, 200);
  }
  const vB = await wFetch(
    '/api/v1/analytics/view',
    { method: 'POST', body: JSON.stringify({ vlogId: postId, isViewStart: true, viewerSessionId: uidB }) },
    tokenB
  );
  assert.equal(vB.status, 200);
  const viewRow = sqlDb.prepare('SELECT view_count FROM posts WHERE id = ?').get(postId) as { view_count: number };
  assert.equal(viewRow.view_count, 2, 'Refreshing 5 times must NOT inflate unique view count');

  // Real follow toggle backed by user_follows
  const follow1 = await wFetch(`/api/v1/channels/${encodeURIComponent(uidA)}/follow`, { method: 'POST' }, tokenB);
  assert.equal(follow1.status, 200);
  assert.equal(follow1.data.following, true);
  assert.equal(follow1.data.followersCount, 1);

  const follow2 = await wFetch(`/api/v1/channels/${encodeURIComponent(uidA)}/follow`, { method: 'POST' }, tokenB);
  assert.equal(follow2.status, 200);
  assert.equal(follow2.data.following, false);
  assert.equal(follow2.data.followersCount, 0);

  // Scenario 9: Re-running migration 0005 is strictly idempotent and preserves all existing engagement
  const mig0005 = fs.readFileSync(path.join(ROOT, 'migrations', '0005_engagement_integrity.sql'), 'utf8');
  sqlDb.exec(mig0005);
  const preservedPost = sqlDb.prepare('SELECT view_count, share_count, comment_count FROM posts WHERE id = ?').get(postId) as {
    view_count: number;
    share_count: number;
    comment_count: number;
  };
  assert.equal(preservedPost.view_count, 2);
  assert.equal(preservedPost.share_count, 1);
  assert.equal(preservedPost.comment_count, 1);

  sqlDb.close();
  console.log('PASS: Worker D1 real social engagement (all 9 scenarios + unique views + follow + idempotent 0005)');
}

async function runExpressTests() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'joyearn-eng-'));
  const prevCwd = process.cwd();
  const prevDataDir = process.env.JOYEARN_DATA_DIR;
  process.env.JOYEARN_DATA_DIR = tmpDir;

  const { app } = await createJoyEarnServer({ dataDir: tmpDir });
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const addr = server.address() as { port: number };
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  const eFetch = async (route: string, init: RequestInit = {}, token?: string) => {
    const headers = new Headers(init.headers);
    if (token) headers.set('Authorization', `Bearer ${token}`);
    if (init.body && typeof init.body === 'string' && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    const res = await fetch(`${baseUrl}${route}`, { ...init, headers });
    const data: any = await res.json().catch(() => null);
    return { status: res.status, data };
  };

  try {
    const authA = await eFetch('/api/v1/auth/guest', { method: 'POST', headers: { 'X-Requested-With': 'JoyEarn' } });
    const authB = await eFetch('/api/v1/auth/guest', { method: 'POST', headers: { 'X-Requested-With': 'JoyEarn' } });
    assert.equal(authA.status, 200);
    assert.equal(authB.status, 200);
    const tokenA = authA.data.token as string;
    const tokenB = authB.data.token as string;

    const fakeJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0xff, 0xd9]);
    const up = await eFetch(
      '/api/v1/media/upload?fileName=a.jpg&mimeType=image%2Fjpeg',
      {
        method: 'PUT',
        headers: { 'Content-Type': 'image/jpeg' },
        body: fakeJpeg,
      },
      tokenA
    );
    assert.equal(up.status, 201);

    const pub = await eFetch(
      '/api/v1/vlogs',
      {
        method: 'POST',
        body: JSON.stringify({
          title: 'Express test',
          description: 'Express real engagement test',
          category: 'Education',
          visibility: 'public',
          commentPrivacy: 'public',
          mediaType: 'image',
          nativeMediaId: up.data.mediaId,
          videoUrl: up.data.mediaUrl,
          thumbnail: up.data.mediaUrl,
        }),
      },
      tokenA
    );
    assert.ok(pub.status === 200 || pub.status === 201, `Expected 200/201 creating Express vlog, got ${pub.status}`);
    const postId = (pub.data.vlog?.id || pub.data.id || pub.data.vlogId) as string;
    assert.ok(postId);

    // Fake baseCount ignored
    const lA1 = await eFetch(`/api/v1/vlogs/${postId}/like`, { method: 'POST', body: JSON.stringify({ baseCount: 7777 }) }, tokenA);
    assert.equal(lA1.status, 200);
    assert.equal(lA1.data.liked, true);
    assert.equal(lA1.data.likeCount, 1);

    const lA2 = await eFetch(`/api/v1/vlogs/${postId}/like`, { method: 'POST', body: JSON.stringify({}) }, tokenA);
    assert.equal(lA2.data.liked, false);
    assert.equal(lA2.data.likeCount, 0);

    // Re-like A, then B sees 1 and likes to 2
    await eFetch(`/api/v1/vlogs/${postId}/like`, { method: 'POST', body: JSON.stringify({}) }, tokenA);
    const checkB = await eFetch(`/api/v1/vlogs/likes?ids=${encodeURIComponent(postId)}`, {}, tokenB);
    assert.equal(checkB.data.counts[postId], 1);
    assert.equal(checkB.data.likedIds.includes(postId), false);

    const lB = await eFetch(`/api/v1/vlogs/${postId}/like`, { method: 'POST', body: JSON.stringify({}) }, tokenB);
    assert.equal(lB.data.liked, true);
    assert.equal(lB.data.likeCount, 2);

    // Comment add, duplicate blocked, edit, cross-user 403, delete
    const c1 = await eFetch(`/api/v1/vlogs/${postId}/comments`, { method: 'POST', body: JSON.stringify({ text: 'Express comment 1' }) }, tokenA);
    assert.equal(c1.status, 201);
    assert.equal(c1.data.commentCount, 1);
    const dup = await eFetch(`/api/v1/vlogs/${postId}/comments`, { method: 'POST', body: JSON.stringify({ text: 'Express comment 1' }) }, tokenA);
    assert.equal(dup.status, 409);

    const editCross = await eFetch(`/api/v1/vlogs/${postId}/comments/${c1.data.comment.id}`, { method: 'PATCH', body: JSON.stringify({ text: 'Nope' }) }, tokenB);
    assert.equal(editCross.status, 403);
    const editOwn = await eFetch(`/api/v1/vlogs/${postId}/comments/${c1.data.comment.id}`, { method: 'PATCH', body: JSON.stringify({ text: 'Updated Express' }) }, tokenA);
    assert.equal(editOwn.status, 200);
    assert.equal(editOwn.data.comment.text, 'Updated Express');

    // Missing post share returns 404 (never fake 1)
    const missingShare = await eFetch('/api/v1/vlogs/no_such_post/share', { method: 'POST' });
    assert.equal(missingShare.status, 404);

    console.log('PASS: Express HTTP real social engagement (likes, fake baseCount rejected, comments, edit, 403, 404 share)');
  } finally {
    server.closeAllConnections?.();
    await new Promise<void>((resolve) => server.close(() => resolve()));
    process.env.JOYEARN_DATA_DIR = prevDataDir;
    process.chdir(prevCwd);
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

(async () => {
  await runWorkerTests();
  await runExpressTests();
  console.log('ALL REAL SOCIAL ENGAGEMENT TESTS PASSED');
  process.exit(0);
})().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});

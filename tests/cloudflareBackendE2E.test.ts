import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { handleAdMobWorkerRequest, type WorkerEnv } from '../worker';
import {
  processNotificationQueueBatch,
  type CfD1Database,
  type CfD1PreparedStatement,
  type CfNotificationJob,
  type CfR2Bucket,
  type CfR2MultipartUpload,
  type CfR2ObjectBody,
  type CfR2UploadedPart,
} from '../shared/cloudflareSocialApi';

const ROOT = process.cwd();
const WORKER_ORIGIN = 'https://joyearn.fatimakiduniya362.workers.dev';
const TEST_HMAC_SECRET = 'cf_e2e_test_hmac_secret_do_not_use_in_prod_0123456789';

function createSqliteD1Adapter(sqlDb: DatabaseSync): CfD1Database {
  const makeStmt = (query: string, boundValues: unknown[] = []): CfD1PreparedStatement => ({
    bind(...values: unknown[]) {
      return makeStmt(query, values);
    },
    async first<T = Record<string, unknown>>(colName?: string): Promise<T | null> {
      const stmt = sqlDb.prepare(query);
      const row = stmt.get(...(boundValues as any[])) as Record<string, unknown> | undefined;
      if (!row) return null;
      if (colName) return (row[colName] as T) ?? null;
      return row as T;
    },
    async run() {
      const stmt = sqlDb.prepare(query);
      const info = stmt.run(...(boundValues as any[]));
      return { success: true, meta: { changes: Number(info.changes ?? 0) } };
    },
    async all<T = Record<string, unknown>>() {
      const stmt = sqlDb.prepare(query);
      const rows = stmt.all(...(boundValues as any[])) as T[];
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

function createInMemoryPrivateR2() {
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

  const makeMp = (uploadId: string): CfR2MultipartUpload => ({
    uploadId,
    async uploadPart(partNumber: number, value: ArrayBuffer | Uint8Array): Promise<CfR2UploadedPart> {
      const mp = multiparts.get(uploadId);
      if (!mp) throw new Error('Multipart upload not found');
      const bytes = await toBytes(value);
      mp.parts.set(partNumber, bytes);
      return { partNumber, etag: `etag_${partNumber}_${bytes.byteLength}` };
    },
    async complete(parts: CfR2UploadedPart[]) {
      const mp = multiparts.get(uploadId);
      if (!mp) throw new Error('Multipart upload not found');
      const ordered = [...parts].sort((a, b) => a.partNumber - b.partNumber);
      const chunks = ordered.map((p) => {
        const b = mp.parts.get(p.partNumber);
        if (!b) throw new Error(`Missing part ${p.partNumber}`);
        return b;
      });
      const total = chunks.reduce((s, c) => s + c.byteLength, 0);
      const merged = new Uint8Array(total);
      let off = 0;
      for (const c of chunks) {
        merged.set(c, off);
        off += c.byteLength;
      }
      objects.set(mp.key, { data: merged, contentType: mp.contentType });
      multiparts.delete(uploadId);
      return { key: mp.key, size: total };
    },
    async abort() {
      multiparts.delete(uploadId);
    },
  });

  const bucket: CfR2Bucket = {
    async put(key, value, options) {
      const bytes = await toBytes(value);
      objects.set(key, {
        data: bytes,
        contentType: options?.httpMetadata?.contentType,
        cacheControl: options?.httpMetadata?.cacheControl,
      });
      return { key, size: bytes.byteLength };
    },
    async get(key, options): Promise<CfR2ObjectBody | null> {
      const obj = objects.get(key);
      if (!obj) return null;
      const sliced = options?.range
        ? obj.data.slice(options.range.offset, options.range.offset + options.range.length)
        : obj.data;
      return {
        key,
        size: obj.data.byteLength,
        httpMetadata: { contentType: obj.contentType, cacheControl: obj.cacheControl },
        body: sliced,
        async arrayBuffer() {
          return sliced.buffer.slice(sliced.byteOffset, sliced.byteOffset + sliced.byteLength) as ArrayBuffer;
        },
      };
    },
    async delete(keys) {
      for (const k of Array.isArray(keys) ? keys : [keys]) objects.delete(k);
    },
    async createMultipartUpload(key, options) {
      const uploadId = `mp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      multiparts.set(uploadId, {
        key,
        contentType: options?.httpMetadata?.contentType,
        parts: new Map(),
      });
      return makeMp(uploadId);
    },
    resumeMultipartUpload(_key, uploadId) {
      return makeMp(uploadId);
    },
  };

  return { bucket, objects };
}

async function reqJson(
  env: WorkerEnv,
  pathAndQuery: string,
  init: RequestInit = {},
  token?: string
): Promise<{ status: number; data: any; res: Response }> {
  const headers = new Headers(init.headers || {});
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (init.body && typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('Origin', WORKER_ORIGIN);
  const res = await handleAdMobWorkerRequest(
    new Request(`${WORKER_ORIGIN}${pathAndQuery}`, { ...init, headers }),
    env
  );
  const ct = res.headers.get('content-type') || '';
  const data = ct.includes('application/json') ? await res.json().catch(() => null) : null;
  return { status: res.status, data, res };
}

async function main() {
  let passed = 0;
  const check = async (name: string, fn: () => Promise<void>) => {
    await fn();
    passed += 1;
    console.log(`PASS ${passed}: ${name}`);
  };

  // Boot real in-memory SQLite with exact production D1 migration schema
  const sqlDb = new DatabaseSync(':memory:');
  const schemaSql = fs.readFileSync(path.join(ROOT, 'migrations/0001_cloudflare_initial.sql'), 'utf8');
  sqlDb.exec(schemaSql);

  const d1 = createSqliteD1Adapter(sqlDb);
  const r2 = createInMemoryPrivateR2();
  const queuedJobs: CfNotificationJob[] = [];

  const env: WorkerEnv = {
    JOYEARN_DB: d1,
    JOYEARN_MEDIA: r2.bucket,
    NOTIFICATION_QUEUE: {
      async send(msg: unknown) {
        queuedJobs.push(msg as CfNotificationJob);
      },
    },
    SESSION_HMAC_SECRET: TEST_HMAC_SECRET,
    ADMIN_EMAIL: 'fatimakiduniya362@gmail.com',
  };

  const flushQueue = async () => {
    if (queuedJobs.length === 0) return;
    const batch = queuedJobs.splice(0, queuedJobs.length).map((body) => ({
      body,
      acked: false,
      retried: false,
      ack() { this.acked = true; },
      retry() { this.retried = true; },
    }));
    await processNotificationQueueBatch({ messages: batch }, env);
    for (const msg of batch) {
      assert.equal(msg.acked, true, 'Queue job must be acked');
      assert.equal(msg.retried, false, 'Queue job must not retry');
    }
  };

  let userAToken = '';
  let userAUid = '';
  let userBToken = '';
  let userBUid = '';
  let videoMediaId = '';
  let photo1MediaId = '';
  let photo2MediaId = '';
  let audioMediaId = '';
  let privateMediaId = '';
  let avatarMediaId = '';
  let videoPostId = '';
  let carouselPostId = '';
  let privatePostId = '';
  let commentId = '';

  await check('Cloudflare health endpoint reports D1, R2, Queue, HMAC active and zero secrets leaked', async () => {
    const { status, data } = await reqJson(env, '/api/v1/health/cloudflare');
    assert.equal(status, 200);
    assert.equal(data.backend, 'cloudflare');
    assert.equal(data.d1Bound, true);
    assert.equal(data.r2Bound, true);
    assert.equal(data.queueBound, true);
    assert.equal(data.hmacSecretConfigured, true);
    assert.ok(!JSON.stringify(data).includes(TEST_HMAC_SECRET));
  });

  await check('Two independent guest users get distinct HMAC-signed identities and tampered token is rejected (401)', async () => {
    const a = await reqJson(env, '/api/v1/auth/guest', { method: 'POST' });
    assert.equal(a.status, 200);
    assert.ok(a.data.token && a.data.uid);
    userAToken = a.data.token;
    userAUid = a.data.uid;
    assert.match(a.res.headers.get('set-cookie') || '', /HttpOnly/i);

    const b = await reqJson(env, '/api/v1/auth/guest', { method: 'POST' });
    assert.equal(b.status, 200);
    assert.ok(b.data.token && b.data.uid);
    userBToken = b.data.token;
    userBUid = b.data.uid;
    assert.notEqual(userAUid, userBUid);

    const meA = await reqJson(env, '/api/v1/auth/me', {}, userAToken);
    assert.equal(meA.status, 200);
    assert.equal(meA.data.uid, userAUid);

    const tampered = `${userAToken.slice(0, -4)}XXXX`;
    const bad = await reqJson(env, '/api/v1/auth/me', {}, tampered);
    assert.equal(bad.status, 401);
  });

  await check('Disallowed MIME upload rejected (400) and unauthenticated upload rejected (401)', async () => {
    const unauth = await reqJson(env, '/api/v1/media/upload', {
      method: 'PUT',
      headers: { 'Content-Type': 'image/jpeg' },
      body: new Uint8Array([1, 2, 3, 4]),
    });
    assert.equal(unauth.status, 401);

    const exe = await reqJson(
      env,
      '/api/v1/media/upload',
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/x-msdownload' },
        body: new Uint8Array([0x4d, 0x5a, 1, 2]),
      },
      userAToken
    );
    assert.equal(exe.status, 400);
  });

  await check('Single photo, 2-photo carousel, voice audio, and profile photo upload into private R2', async () => {
    const jpegBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 5, 6, 7, 8]);

    const p1 = await reqJson(
      env,
      '/api/v1/media/upload',
      { method: 'PUT', headers: { 'Content-Type': 'image/jpeg' }, body: jpegBytes },
      userAToken
    );
    assert.equal(p1.status, 201);
    assert.ok(p1.data.mediaId && p1.data.mediaUrl.startsWith('/api/v1/media/'));
    photo1MediaId = p1.data.mediaId;

    const p2 = await reqJson(
      env,
      '/api/v1/media/upload',
      { method: 'PUT', headers: { 'Content-Type': 'image/png' }, body: new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]) },
      userAToken
    );
    assert.equal(p2.status, 201);
    photo2MediaId = p2.data.mediaId;

    const audioBytes = new Uint8Array(64).fill(0x41);
    const au = await reqJson(
      env,
      '/api/v1/media/upload',
      { method: 'PUT', headers: { 'Content-Type': 'audio/webm' }, body: audioBytes },
      userAToken
    );
    assert.equal(au.status, 201);
    audioMediaId = au.data.mediaId;

    const av = await reqJson(
      env,
      '/api/v1/media/upload',
      { method: 'PUT', headers: { 'Content-Type': 'image/webp' }, body: jpegBytes },
      userAToken
    );
    assert.equal(av.status, 201);
    avatarMediaId = av.data.mediaId;

    const priv = await reqJson(
      env,
      '/api/v1/media/upload',
      { method: 'PUT', headers: { 'Content-Type': 'image/jpeg' }, body: jpegBytes },
      userAToken
    );
    assert.equal(priv.status, 201);
    privateMediaId = priv.data.mediaId;

    assert.equal(r2.objects.size, 5);
  });

  await check('Chunked/multipart video upload to private R2 + HTTP 206 Range streaming', async () => {
    const chunkA = new Uint8Array(1024).fill(0x11);
    const chunkB = new Uint8Array(512).fill(0x22);
    const init = await reqJson(
      env,
      '/api/v1/uploads/init',
      {
        method: 'POST',
        body: JSON.stringify({
          fileName: 'sample.mp4',
          mimeType: 'video/mp4',
          totalBytes: chunkA.byteLength + chunkB.byteLength,
        }),
      },
      userAToken
    );
    assert.equal(init.status, 201);
    const uploadId = init.data.uploadId;
    assert.ok(uploadId);

    const c1 = await reqJson(
      env,
      `/api/v1/uploads/${encodeURIComponent(uploadId)}/chunk?offset=0`,
      { method: 'PUT', headers: { 'Content-Type': 'application/octet-stream', 'X-Upload-Offset': '0' }, body: chunkA },
      userAToken
    );
    assert.equal(c1.status, 200);

    const c2 = await reqJson(
      env,
      `/api/v1/uploads/${encodeURIComponent(uploadId)}/chunk?offset=${chunkA.byteLength}`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/octet-stream', 'X-Upload-Offset': String(chunkA.byteLength) },
        body: chunkB,
      },
      userAToken
    );
    assert.equal(c2.status, 200);

    const done = await reqJson(
      env,
      `/api/v1/uploads/${encodeURIComponent(uploadId)}/complete`,
      { method: 'POST' },
      userAToken
    );
    assert.equal(done.status, 200);
    videoMediaId = done.data.mediaId;
    assert.ok(videoMediaId);

    const rangeRes = await reqJson(
      env,
      `/api/v1/media/${encodeURIComponent(videoMediaId)}`,
      { headers: { Range: 'bytes=1020-1029' } }
    );
    assert.equal(rangeRes.status, 206);
    assert.equal(rangeRes.res.headers.get('content-range'), 'bytes 1020-1029/1536');
    assert.equal(rangeRes.res.headers.get('x-content-type-options'), 'nosniff');
    const rangeBuf = new Uint8Array(await rangeRes.res.arrayBuffer());
    assert.equal(rangeBuf.byteLength, 10);
    assert.equal(rangeBuf[0], 0x11);
    assert.equal(rangeBuf[4], 0x22);

    const audioRange = await reqJson(
      env,
      `/api/v1/media/${encodeURIComponent(audioMediaId)}`,
      { headers: { Range: 'bytes=0-15' } }
    );
    assert.equal(audioRange.status, 206);
  });

  await check('Thumbnail base64 upload saves to private R2 via POST /api/v1/media/thumbnail', async () => {
    const dataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+X2ZkAAAAASUVORK5CYII=';
    const res = await reqJson(
      env,
      '/api/v1/media/thumbnail',
      { method: 'POST', body: JSON.stringify({ dataUrl }) },
      userAToken
    );
    assert.equal(res.status, 201);
    assert.ok(res.data.thumbnailUrl.startsWith('/api/v1/media/'));
  });

  await check('Profile edits persist in D1 and User B cannot edit User A profile (403)', async () => {
    const upd = await reqJson(
      env,
      '/api/v1/channels/me',
      {
        method: 'PUT',
        body: JSON.stringify({
          channelName: 'Fatima Creator',
          bio: 'Cloudflare R2 + D1 powered',
          photoURL: `/api/v1/media/${avatarMediaId}`,
        }),
      },
      userAToken
    );
    assert.equal(upd.status, 200);
    assert.equal(upd.data.channel.channelName, 'Fatima Creator');

    const updById = await reqJson(
      env,
      `/api/v1/channels/${encodeURIComponent(userAUid)}`,
      { method: 'PUT', body: JSON.stringify({ bio: 'Updated via own UID route' }) },
      userAToken
    );
    assert.equal(updById.status, 200);
    assert.equal(updById.data.channel.bio, 'Updated via own UID route');

    const spoof = await reqJson(
      env,
      `/api/v1/channels/${encodeURIComponent(userAUid)}`,
      { method: 'PUT', body: JSON.stringify({ bio: 'Hacked' }) },
      userBToken
    );
    assert.equal(spoof.status, 403);
  });

  await check('Publish video + carousel + private posts, idempotency, global feed & private R2 access control', async () => {
    const vid = await reqJson(
      env,
      '/api/v1/vlogs',
      {
        method: 'POST',
        body: JSON.stringify({
          title: 'My Cloudflare Video',
          description: 'Streaming from private R2',
          category: 'learning',
          mediaKind: 'video',
          videoUrl: `/api/v1/media/${videoMediaId}`,
          visibility: 'public',
          idempotencyKey: 'idem_video_post_001',
        }),
      },
      userAToken
    );
    assert.equal(vid.status, 201);
    videoPostId = vid.data.vlog.id;

    // Duplicate idempotencyKey returns existing post
    const dup = await reqJson(
      env,
      '/api/v1/vlogs',
      {
        method: 'POST',
        body: JSON.stringify({
          title: 'My Cloudflare Video',
          description: 'Streaming from private R2',
          category: 'learning',
          mediaKind: 'video',
          videoUrl: `/api/v1/media/${videoMediaId}`,
          visibility: 'public',
          idempotencyKey: 'idem_video_post_001',
        }),
      },
      userAToken
    );
    assert.equal(dup.status, 200);
    assert.equal(dup.data.duplicate, true);
    assert.equal(dup.data.vlog.id, videoPostId);

    const car = await reqJson(
      env,
      '/api/v1/vlogs',
      {
        method: 'POST',
        body: JSON.stringify({
          title: 'Two Photo Carousel',
          description: 'Carousel saved in D1',
          category: 'travel',
          mediaKind: 'carousel',
          photoUrls: [`/api/v1/media/${photo1MediaId}`, `/api/v1/media/${photo2MediaId}`],
          visibility: 'public',
        }),
      },
      userAToken
    );
    assert.equal(car.status, 201);
    carouselPostId = car.data.vlog.id;

    const priv = await reqJson(
      env,
      '/api/v1/vlogs',
      {
        method: 'POST',
        body: JSON.stringify({
          title: 'Secret Private Photo',
          description: 'Owner only',
          category: 'other',
          mediaKind: 'photo',
          videoUrl: `/api/v1/media/${privateMediaId}`,
          photoUrls: [`/api/v1/media/${privateMediaId}`],
          visibility: 'private',
        }),
      },
      userAToken
    );
    assert.equal(priv.status, 201);
    privatePostId = priv.data.vlog.id;

    // User B sees public posts, NOT private post
    const feedB = await reqJson(env, '/api/v1/vlogs', {}, userBToken);
    assert.equal(feedB.status, 200);
    const idsB = feedB.data.vlogs.map((v: any) => v.id);
    assert.ok(idsB.includes(videoPostId));
    assert.ok(idsB.includes(carouselPostId));
    assert.ok(!idsB.includes(privatePostId));

    // User B cannot fetch private post OR its private R2 media object
    const privPostB = await reqJson(env, `/api/v1/vlogs/${encodeURIComponent(privatePostId)}`, {}, userBToken);
    assert.equal(privPostB.status, 403);
    const privMediaB = await reqJson(env, `/api/v1/media/${encodeURIComponent(privateMediaId)}`, {}, userBToken);
    assert.equal(privMediaB.status, 403);
    const privMediaA = await reqJson(env, `/api/v1/media/${encodeURIComponent(privateMediaId)}`, {}, userAToken);
    assert.equal(privMediaA.status, 200);

    // User B cannot attach User A's private media to a new post (403)
    const hijack = await reqJson(
      env,
      '/api/v1/vlogs',
      {
        method: 'POST',
        body: JSON.stringify({
          title: 'Hijack attempt',
          category: 'other',
          mediaKind: 'photo',
          videoUrl: `/api/v1/media/${photo1MediaId}`,
        }),
      },
      userBToken
    );
    assert.equal(hijack.status, 403);
  });

  await check('Ownership enforced on PATCH/DELETE and Queue notification jobs fire for new post, like, comment, reply', async () => {
    const badPatch = await reqJson(
      env,
      `/api/v1/vlogs/${encodeURIComponent(videoPostId)}`,
      { method: 'PATCH', body: JSON.stringify({ title: 'Tampered' }) },
      userBToken
    );
    assert.equal(badPatch.status, 403);

    const badDel = await reqJson(
      env,
      `/api/v1/vlogs/${encodeURIComponent(videoPostId)}`,
      { method: 'DELETE' },
      userBToken
    );
    assert.equal(badDel.status, 403);

    // Flush broadcast notifications from User A's public posts
    await flushQueue();
    const notifsB1 = await reqJson(env, '/api/v1/notifications', {}, userBToken);
    assert.equal(notifsB1.status, 200);
    assert.ok(notifsB1.data.unreadCount >= 2, `Expected >=2 new post alerts for User B, got ${notifsB1.data.unreadCount}`);

    // User B likes and comments on User A's video
    const likeRes = await reqJson(
      env,
      `/api/v1/vlogs/${encodeURIComponent(videoPostId)}/like`,
      { method: 'POST' },
      userBToken
    );
    assert.equal(likeRes.status, 200);
    assert.equal(likeRes.data.liked, true);

    const cmtRes = await reqJson(
      env,
      `/api/v1/vlogs/${encodeURIComponent(videoPostId)}/comments`,
      { method: 'POST', body: JSON.stringify({ text: 'Great Cloudflare video!' }) },
      userBToken
    );
    assert.equal(cmtRes.status, 201);
    commentId = cmtRes.data.comment.id;

    // User A replies to User B's comment
    const replyRes = await reqJson(
      env,
      `/api/v1/vlogs/${encodeURIComponent(videoPostId)}/comments`,
      { method: 'POST', body: JSON.stringify({ text: 'Thank you!', parentId: commentId }) },
      userAToken
    );
    assert.equal(replyRes.status, 201);

    await flushQueue();

    const notifsA = await reqJson(env, '/api/v1/notifications', {}, userAToken);
    assert.equal(notifsA.status, 200);
    assert.ok(notifsA.data.unreadCount >= 2, `Expected like+comment alerts for User A, got ${notifsA.data.unreadCount}`);

    // Mark all read
    const markAll = await reqJson(env, '/api/v1/notifications/read', { method: 'POST' }, userAToken);
    assert.equal(markAll.status, 200);
    const notifsAAfter = await reqJson(env, '/api/v1/notifications', {}, userAToken);
    assert.equal(notifsAAfter.data.unreadCount, 0);

    // Preference opt-out keeps securityNotices locked ON
    const prefRes = await reqJson(
      env,
      '/api/v1/push/preferences',
      { method: 'PUT', body: JSON.stringify({ likes: false, securityNotices: false }) },
      userAToken
    );
    assert.equal(prefRes.status, 200);
    assert.equal(prefRes.data.preferences.likes, false);
    assert.equal(prefRes.data.preferences.securityNotices, true);
  });

  await check('Provider-agnostic push subscription register, account-switch detach, and unregister work', async () => {
    const regA = await reqJson(
      env,
      '/api/v1/push/register',
      { method: 'POST', body: JSON.stringify({ token: 'webpush_sub_token_123456', provider: 'webpush', platform: 'web' }) },
      userAToken
    );
    assert.equal(regA.status, 201);
    assert.equal(regA.data.provider, 'webpush');

    const regB = await reqJson(
      env,
      '/api/v1/push/register',
      { method: 'POST', body: JSON.stringify({ token: 'webpush_sub_token_123456', provider: 'webpush', platform: 'web' }) },
      userBToken
    );
    assert.equal(regB.status, 201);

    const row = await d1
      .prepare('SELECT uid FROM push_subscriptions WHERE token_or_endpoint = ?')
      .bind('webpush_sub_token_123456')
      .first<{ uid: string }>();
    assert.equal(row?.uid, userBUid, 'Same device token must detach from previous account on switch');

    const unreg = await reqJson(
      env,
      '/api/v1/push/unregister',
      { method: 'DELETE', body: JSON.stringify({ token: 'webpush_sub_token_123456' }) },
      userBToken
    );
    assert.equal(unreg.status, 200);
  });

  await check('Deleting a post removes it from D1 (404) AND deletes private R2 objects (404)', async () => {
    const del = await reqJson(
      env,
      `/api/v1/vlogs/${encodeURIComponent(carouselPostId)}`,
      { method: 'DELETE' },
      userAToken
    );
    assert.equal(del.status, 200);

    const gonePost = await reqJson(env, `/api/v1/vlogs/${encodeURIComponent(carouselPostId)}`, {}, userBToken);
    assert.equal(gonePost.status, 404);

    const goneM1 = await reqJson(env, `/api/v1/media/${encodeURIComponent(photo1MediaId)}`, {}, userAToken);
    assert.equal(goneM1.status, 404);
    const goneM2 = await reqJson(env, `/api/v1/media/${encodeURIComponent(photo2MediaId)}`, {}, userAToken);
    assert.equal(goneM2.status, 404);
  });

  await check('Migration script dry-run validates JSON and rollback SQL drops tables cleanly', async () => {
    const sampleJson = '/tmp/cf-migrate-sample.json';
    const sampleOut = '/tmp/cf-migrate-out.sql';
    fs.writeFileSync(
      sampleJson,
      JSON.stringify({
        users: [{ uid: 'legacy_u1', displayName: 'Legacy Learner', bio: 'Preserved', photoURL: '' }],
        wallet_accounts: [{ uid: 'legacy_u1', points: 2500, usdBalance: 1.25 }],
        vlogs: [{ id: 'legacy_p1', uid: 'legacy_u1', title: 'Old Post', category: 'learning', mediaKind: 'photo', videoUrl: 'https://example.com/a.jpg' }],
      })
    );
    execFileSync('node', ['scripts/migrate-firebase-to-d1.mjs', '--input', sampleJson, '--output', sampleOut, '--dry-run'], {
      cwd: ROOT,
      stdio: 'pipe',
    });
    const rollbackSql = fs.readFileSync(path.join(ROOT, 'migrations/rollback_0001.sql'), 'utf8');
    sqlDb.exec(rollbackSql);
    const remaining = sqlDb.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='posts'").get();
    assert.equal(remaining, undefined);
    fs.rmSync(sampleJson, { force: true });
    fs.rmSync(sampleOut, { force: true });
  });

  console.log(`\nALL ${passed}/${passed} CLOUDFLARE R2 + D1 + QUEUE + AUTH E2E CHECKS PASSED.`);
}

main().catch((err) => {
  console.error('CLOUDFLARE_E2E_FAILED:', err);
  process.exit(1);
});

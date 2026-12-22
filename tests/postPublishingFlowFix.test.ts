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
const TEST_HMAC_SECRET = 'pub_flow_test_hmac_secret_do_not_use_in_prod_012345';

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
    async get(key, options) {
      const entry = objects.get(key);
      if (!entry) return null;
      let start = 0;
      let end = entry.data.byteLength - 1;
      if (options?.range && typeof options.range === 'object') {
        const offset = options.range.offset ?? 0;
        const length = options.range.length ?? entry.data.byteLength - offset;
        start = Math.max(0, offset);
        end = Math.min(entry.data.byteLength - 1, start + length - 1);
      }
      const slice = entry.data.slice(start, end + 1);
      const bodyObj: CfR2ObjectBody = {
        key,
        size: entry.data.byteLength,
        httpMetadata: { contentType: entry.contentType, cacheControl: entry.cacheControl },
        body: new ReadableStream({
          start(controller) {
            controller.enqueue(slice);
            controller.close();
          },
        }),
        async arrayBuffer() {
          return slice.buffer.slice(slice.byteOffset, slice.byteOffset + slice.byteLength);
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
  ]) {
    const sql = fs.readFileSync(path.join(ROOT, 'migrations', file), 'utf8');
    sqlDb.exec(sql);
  }
}

async function testExpressPublishingFlow() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'joyearn-pub-test-'));
  const { app } = await createJoyEarnServer({ dataDir: tmpDir, disableGcpMetadata: true });
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const base = `http://127.0.0.1:${address.port}`;

  try {
    // 1. Health routes
    const healthRes = await fetch(`${base}/api/v1/health`);
    assert.equal(healthRes.status, 200);
    const health = (await healthRes.json()) as any;
    assert.equal(health.ok, true);
    assert.equal(health.storageReady, true);

    const cfHealthRes = await fetch(`${base}/api/v1/health/cloudflare`);
    assert.equal(cfHealthRes.status, 200);
    const cfHealth = (await cfHealthRes.json()) as any;
    assert.equal(cfHealth.backend, 'express_local');

    // 2. Guest auth + auth/me + Bearer UID preservation
    const guestRes = await fetch(`${base}/api/v1/auth/guest`, {
      method: 'POST',
      headers: { 'X-Requested-With': 'JoyEarn' },
    });
    assert.equal(guestRes.status, 200);
    const guest = (await guestRes.json()) as any;
    assert.ok(guest.token && guest.uid.startsWith('guest_'));

    const meRes = await fetch(`${base}/api/v1/auth/me`, {
      headers: { Authorization: `Bearer ${guest.token}` },
    });
    assert.equal(meRes.status, 200);
    const me = (await meRes.json()) as any;
    assert.equal(me.uid, guest.uid);

    const guestRestoreRes = await fetch(`${base}/api/v1/auth/guest`, {
      method: 'POST',
      headers: {
        'X-Requested-With': 'JoyEarn',
        Authorization: `Bearer ${guest.token}`,
      },
    });
    assert.equal(guestRestoreRes.status, 200);
    const restored = (await guestRestoreRes.json()) as any;
    assert.equal(restored.uid, guest.uid);

    // 3. Single photo upload (previously 404 API route not found!)
    const fakeJpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0xff, 0xd9]);
    const photoRes = await fetch(`${base}/api/v1/media/upload?fileName=photo.jpg&mimeType=image%2Fjpeg`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${guest.token}`,
        'Content-Type': 'image/jpeg',
      },
      body: fakeJpeg,
    });
    assert.equal(photoRes.status, 201);
    const photo = (await photoRes.json()) as any;
    assert.ok(photo.mediaId && photo.mediaUrl === `/api/v1/media/${photo.mediaId}`);
    assert.equal(photo.url, photo.mediaUrl);
    assert.equal(photo.videoUrl, photo.mediaUrl);
    assert.equal(photo.size, fakeJpeg.length);
    assert.equal(photo.sizeBytes, fakeJpeg.length);

    // Verify application/octet-stream infers MIME from fileName
    const fakePng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
    const octetRes = await fetch(`${base}/api/v1/media/upload?fileName=orphan_snap.png`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${guest.token}`,
        'Content-Type': 'application/octet-stream',
      },
      body: fakePng,
    });
    assert.equal(octetRes.status, 201);
    const orphan = (await octetRes.json()) as any;
    assert.equal(orphan.mimeType, 'image/png');

    // Verify uploaded media bytes served cleanly
    const fetchPhoto = await fetch(`${base}${photo.mediaUrl}`);
    assert.equal(fetchPhoto.status, 200);
    assert.equal(fetchPhoto.headers.get('content-type'), 'image/jpeg');
    const fetchedBuf = Buffer.from(await fetchPhoto.arrayBuffer());
    assert.deepEqual(fetchedBuf, fakeJpeg);

    // 4. Publish photo with EMPTY caption (allowEmptyCaption: true, title: '')
    const idempotencyKey = `pub_${guest.uid}_vlog_empty_cap_1`;
    const postRes = await fetch(`${base}/api/v1/vlogs`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${guest.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: 'vlog_empty_cap_1',
        title: '',
        description: '',
        category: 'other',
        mediaKind: 'photo',
        videoType: 'photo',
        videoUrl: photo.mediaUrl,
        thumbnail: photo.mediaUrl,
        allowEmptyCaption: true,
        visibility: 'public',
        idempotencyKey,
      }),
    });
    assert.equal(postRes.status, 201);
    const postJson = (await postRes.json()) as any;
    assert.equal(postJson.vlog.id, 'vlog_empty_cap_1');
    assert.equal(postJson.vlog.title, '');

    // 5. Idempotent retry returns 200 duplicate: true
    const dupRes = await fetch(`${base}/api/v1/vlogs`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${guest.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: 'vlog_empty_cap_1',
        title: '',
        mediaKind: 'photo',
        videoUrl: photo.mediaUrl,
        idempotencyKey,
      }),
    });
    assert.equal(dupRes.status, 200);
    const dupJson = (await dupRes.json()) as any;
    assert.equal(dupJson.duplicate, true);
    assert.equal(dupJson.vlog.id, 'vlog_empty_cap_1');

    // 6. Public feed & ?uid= & ?creatorUid= parity
    const pubFeed = await fetch(`${base}/api/v1/vlogs`);
    assert.equal(pubFeed.status, 200);
    const pubFeedJson = (await pubFeed.json()) as any;
    assert.ok(pubFeedJson.vlogs.some((v: any) => v.id === 'vlog_empty_cap_1'));

    const byUid = await fetch(`${base}/api/v1/vlogs?uid=${encodeURIComponent(guest.uid)}`);
    const byUidJson = (await byUid.json()) as any;
    assert.equal(byUidJson.vlogs.length, 1);

    const byCreatorUid = await fetch(`${base}/api/v1/vlogs?creatorUid=${encodeURIComponent(guest.uid)}`);
    const byCreatorUidJson = (await byCreatorUid.json()) as any;
    assert.equal(byCreatorUidJson.vlogs.length, 1);

    // 7. Media delete refuses referenced media (409) & deletes orphan (200)
    const delRefRes = await fetch(`${base}/api/v1/media/${photo.mediaId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${guest.token}` },
    });
    assert.equal(delRefRes.status, 409);

    const delOrphanRes = await fetch(`${base}/api/v1/media/${orphan.mediaId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${guest.token}` },
    });
    assert.equal(delOrphanRes.status, 200);
    const delOrphanJson = (await delOrphanRes.json()) as any;
    assert.equal(delOrphanJson.deleted, true);

    // 8. Chunked video upload + empty caption without explicit allowEmptyCaption + Range 206 stream
    const videoBytes = Buffer.alloc(64 * 1024, 0x41);
    const initRes = await fetch(`${base}/api/v1/uploads/init`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${guest.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fileName: 'clip.mp4', mimeType: 'application/octet-stream', totalBytes: videoBytes.length }),
    });
    assert.equal(initRes.status, 201);
    const initJson = (await initRes.json()) as any;
    assert.ok(initJson.uploadId);

    const chunkRes = await fetch(`${base}/api/v1/uploads/${initJson.uploadId}/chunk`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${guest.token}`,
        'Content-Type': 'application/octet-stream',
        'X-Upload-Offset': '0',
      },
      body: videoBytes,
    });
    assert.equal(chunkRes.status, 200);

    const completeRes = await fetch(`${base}/api/v1/uploads/${initJson.uploadId}/complete`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${guest.token}` },
    });
    assert.equal(completeRes.status, 200);
    const completeJson = (await completeRes.json()) as any;
    assert.equal(completeJson.mediaUrl, completeJson.videoUrl);
    assert.equal(completeJson.url, completeJson.videoUrl);
    assert.equal(completeJson.mimeType, 'video/mp4');
    assert.equal(completeJson.size, videoBytes.length);

    const rangeRes = await fetch(`${base}${completeJson.mediaUrl}`, {
      headers: { Range: 'bytes=0-1023' },
    });
    assert.equal(rangeRes.status, 206);
    assert.equal((await rangeRes.arrayBuffer()).byteLength, 1024);

    // Logout clears cookie
    const logoutRes = await fetch(`${base}/api/v1/auth/logout`, { method: 'POST' });
    assert.equal(logoutRes.status, 200);
    assert.match(logoutRes.headers.get('set-cookie') || '', /Max-Age=0/);
  } finally {
    (server as any).closeAllConnections?.();
    await new Promise<void>((resolve) => server.close(() => resolve()));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function testWorkerPublishingFlow() {
  // 1. Unbound Worker GET /api/v1/health must return 200 (not 404 API route not found!)
  const unboundHealth = await handleAdMobWorkerRequest(
    new Request(`${WORKER_ORIGIN}/api/v1/health`),
    {} as WorkerEnv
  );
  assert.equal(unboundHealth.status, 200);
  const unboundJson = (await unboundHealth.json()) as any;
  assert.equal(unboundJson.ok, true);
  assert.equal(unboundJson.backend, 'cloudflare');
  assert.equal(unboundJson.d1Bound, false);
  assert.equal(unboundJson.r2Bound, false);
  assert.equal(unboundJson.queueBound, false);
  assert.equal(unboundJson.hmacSecretConfigured, false);
  assert.equal(unboundJson.storageReady, false);

  // 2. Bound Worker end-to-end publishing flow
  const sqlDb = new DatabaseSync(':memory:');
  applyMigrations(sqlDb);
  const env: WorkerEnv = {
    JOYEARN_DB: createSqliteD1Adapter(sqlDb),
    JOYEARN_MEDIA: createInMemoryPrivateR2(),
    NOTIFICATION_QUEUE: { async send() {} },
    SESSION_HMAC_SECRET: TEST_HMAC_SECRET,
  };

  const boundHealth = await handleAdMobWorkerRequest(new Request(`${WORKER_ORIGIN}/api/v1/health`), env);
  assert.equal(boundHealth.status, 200);
  const boundJson = (await boundHealth.json()) as any;
  assert.equal(boundJson.d1Bound, true);
  assert.equal(boundJson.r2Bound, true);
  assert.equal(boundJson.queueBound, true);
  assert.equal(boundJson.hmacSecretConfigured, true);
  assert.equal(boundJson.storageReady, true);

  const guestRes = await handleAdMobWorkerRequest(
    new Request(`${WORKER_ORIGIN}/api/v1/auth/guest`, {
      method: 'POST',
      headers: { 'X-Requested-With': 'JoyEarn' },
    }),
    env
  );
  assert.equal(guestRes.status, 200);
  const guest = (await guestRes.json()) as any;

  // Single photo upload with octet-stream header falling back to filename extension
  const webpBytes = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0x10, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50]);
  const uploadRes = await handleAdMobWorkerRequest(
    new Request(`${WORKER_ORIGIN}/api/v1/media/upload?fileName=snap.webp`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${guest.token}`,
        'Content-Type': 'application/octet-stream',
      },
      body: webpBytes,
    }),
    env
  );
  assert.equal(uploadRes.status, 201);
  const uploaded = (await uploadRes.json()) as any;
  assert.equal(uploaded.mimeType, 'image/webp');
  assert.ok(uploaded.mediaUrl && uploaded.url === uploaded.mediaUrl);

  // Publish with empty caption
  const publishRes = await handleAdMobWorkerRequest(
    new Request(`${WORKER_ORIGIN}/api/v1/vlogs`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${guest.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: 'vlog_worker_webp_1',
        title: '',
        mediaKind: 'photo',
        videoType: 'photo',
        videoUrl: uploaded.mediaUrl,
        thumbnail: uploaded.mediaUrl,
        visibility: 'public',
        idempotencyKey: `pub_${guest.uid}_vlog_worker_webp_1`,
      }),
    }),
    env
  );
  assert.equal(publishRes.status, 201);

  // Verify ?uid= and ?creatorUid= both return the post
  const byUid = await handleAdMobWorkerRequest(
    new Request(`${WORKER_ORIGIN}/api/v1/vlogs?uid=${encodeURIComponent(guest.uid)}`),
    env
  );
  assert.equal(((await byUid.json()) as any).vlogs.length, 1);

  const byCreatorUid = await handleAdMobWorkerRequest(
    new Request(`${WORKER_ORIGIN}/api/v1/vlogs?creatorUid=${encodeURIComponent(guest.uid)}`),
    env
  );
  assert.equal(((await byCreatorUid.json()) as any).vlogs.length, 1);

  // Verify chunked upload init infers MIME from filename and complete returns mediaUrl/url/size/mimeType
  const videoBytes = new Uint8Array(4096);
  videoBytes.fill(0x22);
  const initRes = await handleAdMobWorkerRequest(
    new Request(`${WORKER_ORIGIN}/api/v1/uploads/init`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${guest.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fileName: 'clip.mp4', mimeType: '', totalBytes: videoBytes.byteLength }),
    }),
    env
  );
  assert.equal(initRes.status, 201);
  const initJson = (await initRes.json()) as any;

  const chunkRes = await handleAdMobWorkerRequest(
    new Request(`${WORKER_ORIGIN}/api/v1/uploads/${initJson.uploadId}/chunk`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${guest.token}`,
        'Content-Type': 'application/octet-stream',
        'X-Upload-Offset': '0',
      },
      body: videoBytes,
    }),
    env
  );
  assert.equal(chunkRes.status, 200);

  const completeRes = await handleAdMobWorkerRequest(
    new Request(`${WORKER_ORIGIN}/api/v1/uploads/${initJson.uploadId}/complete`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${guest.token}` },
    }),
    env
  );
  assert.equal(completeRes.status, 200);
  const completeJson = (await completeRes.json()) as any;
  assert.equal(completeJson.mediaUrl, completeJson.videoUrl);
  assert.equal(completeJson.url, completeJson.videoUrl);
  assert.equal(completeJson.mimeType, 'video/mp4');
  assert.equal(completeJson.size, videoBytes.byteLength);
  assert.equal(completeJson.sizeBytes, videoBytes.byteLength);
}

async function main() {
  await testExpressPublishingFlow();
  await testWorkerPublishingFlow();
  console.log('PASS: postPublishingFlowFix (Express + Cloudflare Worker end-to-end)');
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

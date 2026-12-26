import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { handleAdMobWorkerRequest, type WorkerEnv } from '../worker';
import {
  computeCloudinarySignature,
  isValidCloudinarySecureUrl,
  MAX_CLOUDINARY_VIDEO_BYTES,
  type CfD1Database,
  type CfD1PreparedStatement,
  type CfR2Bucket,
} from '../shared/cloudflareSocialApi';
import { ChunkedUploadController, setPlatformApiSessionToken } from '../src/services/platformApiService';
import { formatUploadFailureMessage } from '../src/services/vlogService';
import { createJoyEarnServer } from '../server';

const ROOT = process.cwd();
const WORKER_ORIGIN = 'https://joyearn.fatimakiduniya362.workers.dev';
const TEST_CLOUD_NAME = 'demo-joyearn-cloud';
const TEST_API_KEY = '123456789012345';
const TEST_API_SECRET = 'super_secret_test_cloudinary_key_do_not_leak';
const TEST_HMAC_SECRET = 'cf_cld_test_hmac_secret_0123456789abcdef';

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

function applyMigrations(sqlDb: DatabaseSync): void {
  const migrationsDir = path.join(ROOT, 'migrations');
  const files = ['0001_cloudflare_initial.sql', '0004_performance_indexes.sql', '0005_engagement_integrity.sql', '0006_saved_posts.sql'];
  for (const file of files) {
    sqlDb.exec(fs.readFileSync(path.join(migrationsDir, file), 'utf8'));
  }
}

async function main() {
  // 1. Direct SHA-1 signature formula verification
  {
    const sig = await computeCloudinarySignature(
      { timestamp: 1700000000, folder: 'joyearn/uid_abc', public_id: 'med_123' },
      TEST_API_SECRET
    );
    const expected = crypto
      .createHash('sha1')
      .update(`folder=joyearn/uid_abc&public_id=med_123&timestamp=1700000000${TEST_API_SECRET}`)
      .digest('hex');
    assert.equal(sig, expected, 'Cloudinary SHA-1 signature must match canonical alphabetical format');
  }

  // 2. Strict URL validation rejects spoofed URLs
  {
    const valid = `https://res.cloudinary.com/${TEST_CLOUD_NAME}/video/upload/v1700000001/joyearn/fb_user_1/med_1.mp4`;
    assert.equal(
      isValidCloudinarySecureUrl(valid, TEST_CLOUD_NAME, 'joyearn/fb_user_1/med_1'),
      true
    );
    assert.equal(
      isValidCloudinarySecureUrl(
        `http://res.cloudinary.com/${TEST_CLOUD_NAME}/video/upload/v1/joyearn/fb_user_1/med_1.mp4`,
        TEST_CLOUD_NAME,
        'joyearn/fb_user_1/med_1'
      ),
      false,
      'http:// must be rejected'
    );
    assert.equal(
      isValidCloudinarySecureUrl(
        `https://evil.example/${TEST_CLOUD_NAME}/video/upload/v1/joyearn/fb_user_1/med_1.mp4`,
        TEST_CLOUD_NAME,
        'joyearn/fb_user_1/med_1'
      ),
      false,
      'non-Cloudinary host must be rejected'
    );
    assert.equal(
      isValidCloudinarySecureUrl(
        `https://res.cloudinary.com/other-cloud/video/upload/v1/joyearn/fb_user_1/med_1.mp4`,
        TEST_CLOUD_NAME,
        'joyearn/fb_user_1/med_1'
      ),
      false,
      'wrong cloud name must be rejected'
    );
    assert.equal(
      isValidCloudinarySecureUrl(
        `https://res.cloudinary.com/${TEST_CLOUD_NAME}/video/upload/v1/joyearn/other_user/med_1.mp4`,
        TEST_CLOUD_NAME,
        'joyearn/fb_user_1/med_1'
      ),
      false,
      'wrong user folder must be rejected'
    );
    assert.equal(
      isValidCloudinarySecureUrl(
        `https://res.cloudinary.com/${TEST_CLOUD_NAME}/video/upload/v1/../joyearn/fb_user_1/med_1.mp4`,
        TEST_CLOUD_NAME,
        'joyearn/fb_user_1/med_1'
      ),
      false,
      'path traversal must be rejected'
    );
  }

  // 3. Worker end-to-end tests with SQLite D1 adapter & injected Firebase JWT verifier
  const sqlDb = new DatabaseSync(':memory:');
  applyMigrations(sqlDb);
  const d1 = createSqliteD1Adapter(sqlDb);

  let r2DeleteCalls = 0;
  const mockR2: CfR2Bucket = {
    async put() { return null; },
    async get() { return null; },
    async delete() { r2DeleteCalls += 1; },
  };

  const baseEnv: WorkerEnv = {
    JOYEARN_DB: d1,
    SESSION_HMAC_SECRET: TEST_HMAC_SECRET,
    CLOUDINARY_CLOUD_NAME: TEST_CLOUD_NAME,
    CLOUDINARY_API_KEY: TEST_API_KEY,
    CLOUDINARY_API_SECRET: TEST_API_SECRET,
  };

  const workerDeps = {
    verifyFirebaseBearerToken: async (token: string) => {
      if (token === 'fb-token-alice') {
        return { uid: 'fb_alice_123', email: 'alice@example.com', emailVerified: true };
      }
      if (token === 'fb-token-bob') {
        return { uid: 'fb_bob_456', email: 'bob@example.com', emailVerified: true };
      }
      return null;
    },
  };

  // Health reports Cloudinary configured without leaking secret
  {
    const healthRes = await handleAdMobWorkerRequest(
      new Request(`${WORKER_ORIGIN}/api/v1/health/cloudflare`),
      baseEnv,
      undefined,
      workerDeps
    );
    assert.equal(healthRes.status, 200);
    const healthText = await healthRes.text();
    assert.equal(healthText.includes(TEST_API_SECRET), false, 'health must never leak API secret');
    const health = JSON.parse(healthText);
    assert.equal(health.cloudinaryConfigured, true);
    assert.equal(health.mediaStorage, 'cloudinary');

    const rootHealthRes = await handleAdMobWorkerRequest(
      new Request(`${WORKER_ORIGIN}/api/v1/health`),
      baseEnv,
      undefined,
      workerDeps
    );
    const rootHealth = (await rootHealthRes.json()) as Record<string, unknown>;
    assert.equal(rootHealth.cloudinaryConfigured, true);
    assert.equal(rootHealth.storageReady, true);
  }

  // Health reports none when Cloudinary & R2 are unset
  {
    const unsetEnv: WorkerEnv = { JOYEARN_DB: d1, SESSION_HMAC_SECRET: TEST_HMAC_SECRET };
    const res = await handleAdMobWorkerRequest(
      new Request(`${WORKER_ORIGIN}/api/v1/health/cloudflare`),
      unsetEnv,
      undefined,
      workerDeps
    );
    const body = (await res.json()) as Record<string, unknown>;
    assert.equal(body.cloudinaryConfigured, false);
    assert.equal(body.mediaStorage, 'none');

    const signUnset = await handleAdMobWorkerRequest(
      new Request(`${WORKER_ORIGIN}/api/v1/uploads/cloudinary/sign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer fb-token-alice' },
        body: JSON.stringify({ fileName: 'reel.mp4', mimeType: 'video/mp4', totalBytes: 2048 }),
      }),
      unsetEnv,
      undefined,
      workerDeps
    );
    assert.equal(signUnset.status, 503);
  }

  // Unauthenticated /sign and /complete return 401
  {
    const res1 = await handleAdMobWorkerRequest(
      new Request(`${WORKER_ORIGIN}/api/v1/uploads/cloudinary/sign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName: 'reel.mp4', mimeType: 'video/mp4', totalBytes: 2048 }),
      }),
      baseEnv,
      undefined,
      workerDeps
    );
    assert.equal(res1.status, 401);

    const res2 = await handleAdMobWorkerRequest(
      new Request(`${WORKER_ORIGIN}/api/v1/uploads/cloudinary/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uploadId: 'upl_fake_1234', secureUrl: 'https://res.cloudinary.com/x' }),
      }),
      baseEnv,
      undefined,
      workerDeps
    );
    assert.equal(res2.status, 401);
  }

  // Non-video MIME & >100 MB rejected
  {
    const badMime = await handleAdMobWorkerRequest(
      new Request(`${WORKER_ORIGIN}/api/v1/uploads/cloudinary/sign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer fb-token-alice' },
        body: JSON.stringify({ fileName: 'photo.jpg', mimeType: 'image/jpeg', totalBytes: 1024 }),
      }),
      baseEnv,
      undefined,
      workerDeps
    );
    assert.equal(badMime.status, 400);

    const tooLarge = await handleAdMobWorkerRequest(
      new Request(`${WORKER_ORIGIN}/api/v1/uploads/cloudinary/sign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer fb-token-alice' },
        body: JSON.stringify({
          fileName: 'huge.mp4',
          mimeType: 'video/mp4',
          totalBytes: MAX_CLOUDINARY_VIDEO_BYTES + 1,
        }),
      }),
      baseEnv,
      undefined,
      workerDeps
    );
    assert.equal(tooLarge.status, 413);
  }

  // Authenticated Firebase user signs, completes, publishes vlog, and lists it for playback
  {
    const signRes = await handleAdMobWorkerRequest(
      new Request(`${WORKER_ORIGIN}/api/v1/uploads/cloudinary/sign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer fb-token-alice' },
        body: JSON.stringify({ fileName: 'my_reel.mp4', mimeType: 'video/mp4', totalBytes: 5_242_880 }),
      }),
      baseEnv,
      undefined,
      workerDeps
    );
    assert.equal(signRes.status, 201);
    const signText = await signRes.text();
    assert.equal(signText.includes(TEST_API_SECRET), false, '/sign must never leak API secret');
    const signData = JSON.parse(signText) as Record<string, any>;
    assert.equal(signData.cloudName, TEST_CLOUD_NAME);
    assert.equal(signData.apiKey, TEST_API_KEY);
    assert.equal(signData.folder, 'joyearn/fb_alice_123');
    assert.equal(signData.uploadUrl, `https://api.cloudinary.com/v1_1/${TEST_CLOUD_NAME}/video/upload`);

    const expectedSig = crypto
      .createHash('sha1')
      .update(`folder=${signData.folder}&public_id=${signData.publicId}&timestamp=${signData.timestamp}${TEST_API_SECRET}`)
      .digest('hex');
    assert.equal(signData.signature, expectedSig);

    const validSecureUrl = `https://res.cloudinary.com/${TEST_CLOUD_NAME}/video/upload/v1700000010/${signData.fullPublicId}.mp4`;

    // Cross-user /complete rejected
    const crossUser = await handleAdMobWorkerRequest(
      new Request(`${WORKER_ORIGIN}/api/v1/uploads/cloudinary/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer fb-token-bob' },
        body: JSON.stringify({
          uploadId: signData.uploadId,
          secureUrl: validSecureUrl,
          publicId: signData.fullPublicId,
          bytes: 5_242_880,
        }),
      }),
      baseEnv,
      undefined,
      workerDeps
    );
    assert.equal(crossUser.status, 403);

    // Spoofed URL rejected
    const spoofed = await handleAdMobWorkerRequest(
      new Request(`${WORKER_ORIGIN}/api/v1/uploads/cloudinary/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer fb-token-alice' },
        body: JSON.stringify({
          uploadId: signData.uploadId,
          secureUrl: 'https://evil.example/video.mp4',
          publicId: signData.fullPublicId,
        }),
      }),
      baseEnv,
      undefined,
      workerDeps
    );
    assert.equal(spoofed.status, 400);

    // Valid completion persists to media_objects with r2_key = cloudinary:<fullPublicId>
    const completeRes = await handleAdMobWorkerRequest(
      new Request(`${WORKER_ORIGIN}/api/v1/uploads/cloudinary/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer fb-token-alice' },
        body: JSON.stringify({
          uploadId: signData.uploadId,
          secureUrl: validSecureUrl,
          publicId: signData.fullPublicId,
          bytes: 5_100_000,
        }),
      }),
      baseEnv,
      undefined,
      workerDeps
    );
    assert.equal(completeRes.status, 200);
    const completeData = (await completeRes.json()) as Record<string, any>;
    assert.equal(completeData.storage, 'cloudinary');
    assert.equal(completeData.videoUrl, validSecureUrl);
    assert.equal(completeData.size, 5_100_000);

    const mediaRow = sqlDb
      .prepare('SELECT r2_key, owner_uid, kind FROM media_objects WHERE media_id = ?')
      .get(completeData.mediaId) as Record<string, unknown> | undefined;
    assert.ok(mediaRow);
    assert.equal(mediaRow.r2_key, `cloudinary:${signData.fullPublicId}`);
    assert.equal(mediaRow.owner_uid, 'fb_alice_123');
    assert.equal(mediaRow.kind, 'video');

    // Publish Reel/Vlog using the Cloudinary HTTPS URL via Firebase Bearer JWT
    const publishRes = await handleAdMobWorkerRequest(
      new Request(`${WORKER_ORIGIN}/api/v1/vlogs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer fb-token-alice' },
        body: JSON.stringify({
          title: 'Morning Chai Vlog',
          description: 'Uploaded cleanly via Cloudinary.',
          category: 'cooking',
          mediaKind: 'video',
          videoType: 'upload',
          videoUrl: validSecureUrl,
          isShort: true,
        }),
      }),
      baseEnv,
      undefined,
      workerDeps
    );
    assert.equal(publishRes.status, 201);
    const publishData = (await publishRes.json()) as Record<string, any>;
    assert.equal(publishData.vlog.videoUrl, validSecureUrl);
    assert.equal(publishData.vlog.uid, 'fb_alice_123');

    // List Reels/Vlogs confirms playback URL is returned publicly
    const listRes = await handleAdMobWorkerRequest(
      new Request(`${WORKER_ORIGIN}/api/v1/vlogs?limit=10`),
      baseEnv,
      undefined,
      workerDeps
    );
    assert.equal(listRes.status, 200);
    const listData = (await listRes.json()) as { vlogs: Array<Record<string, any>> };
    assert.equal(listData.vlogs.length, 1);
    assert.equal(listData.vlogs[0].videoUrl, validSecureUrl);

    // DELETE unreferenced Cloudinary media_objects skips r2.delete cleanly
    const sign2Res = await handleAdMobWorkerRequest(
      new Request(`${WORKER_ORIGIN}/api/v1/uploads/cloudinary/sign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer fb-token-alice' },
        body: JSON.stringify({ fileName: 'orphan.mp4', mimeType: 'video/mp4', totalBytes: 1024 }),
      }),
      { ...baseEnv, JOYEARN_MEDIA: mockR2 },
      undefined,
      workerDeps
    );
    const sign2 = (await sign2Res.json()) as Record<string, any>;
    const comp2 = await handleAdMobWorkerRequest(
      new Request(`${WORKER_ORIGIN}/api/v1/uploads/cloudinary/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer fb-token-alice' },
        body: JSON.stringify({
          uploadId: sign2.uploadId,
          secureUrl: `https://res.cloudinary.com/${TEST_CLOUD_NAME}/video/upload/v1/${sign2.fullPublicId}.mp4`,
          publicId: sign2.fullPublicId,
          bytes: 1024,
        }),
      }),
      { ...baseEnv, JOYEARN_MEDIA: mockR2 },
      undefined,
      workerDeps
    );
    const comp2Data = (await comp2.json()) as Record<string, any>;
    const delRes = await handleAdMobWorkerRequest(
      new Request(`${WORKER_ORIGIN}/api/v1/media/${comp2Data.mediaId}`, {
        method: 'DELETE',
        headers: { Authorization: 'Bearer fb-token-alice' },
      }),
      { ...baseEnv, JOYEARN_MEDIA: mockR2 },
      undefined,
      workerDeps
    );
    assert.equal(delRes.status, 200);
    assert.equal(r2DeleteCalls, 0, 'DELETE must skip r2.delete for cloudinary: entries');
  }

  // 4. Client ChunkedUploadController uses Cloudinary XHR progress flow + falls back on 503
  {
    const origWindow = (globalThis as any).window;
    const origFetch = globalThis.fetch;
    const origXhr = (globalThis as any).XMLHttpRequest;
    const origLocalStorage = (globalThis as any).localStorage;
    const storeMap = new Map<string, string>();
    (globalThis as any).localStorage = {
      getItem: (k: string) => storeMap.get(k) ?? null,
      setItem: (k: string, v: string) => storeMap.set(k, v),
      removeItem: (k: string) => storeMap.delete(k),
    };
    (globalThis as any).window = {
      location: { origin: 'https://joyearn.fatimakiduniya362.workers.dev', hostname: 'joyearn.fatimakiduniya362.workers.dev' },
    };
    setPlatformApiSessionToken('guest_tok', 'guest_1');

    const progressSeen: number[] = [];
    const statusesSeen: string[] = [];
    const expectedUrl = `https://res.cloudinary.com/${TEST_CLOUD_NAME}/video/upload/v1/joyearn/guest_1/med_99.mp4`;

    class MockXhr {
      upload: { onprogress: ((e: { lengthComputable: boolean; loaded: number; total: number }) => void) | null } = { onprogress: null };
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      ontimeout: (() => void) | null = null;
      onabort: (() => void) | null = null;
      status = 200;
      timeout = 0;
      responseText = JSON.stringify({
        secure_url: expectedUrl,
        public_id: 'joyearn/guest_1/med_99',
        bytes: 4096,
      });
      open() {}
      send() {
        this.upload.onprogress?.({ lengthComputable: true, loaded: 2048, total: 4096 });
        this.onload?.();
      }
      abort() {
        this.onabort?.();
      }
    }

    const jsonResp = (data: unknown, status: number) =>
      new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });

    (globalThis as any).XMLHttpRequest = MockXhr;
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const u = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (u.includes('/api/v1/auth/guest')) {
        return jsonResp({ token: 'guest_tok', uid: 'guest_1' }, 200);
      }
      if (u.includes('/api/v1/uploads/cloudinary/sign')) {
        return jsonResp(
          {
            uploadId: 'upl_client_1',
            mediaId: 'med_99',
            cloudName: TEST_CLOUD_NAME,
            apiKey: TEST_API_KEY,
            timestamp: 1700000000,
            signature: 'sig_abc',
            folder: 'joyearn/guest_1',
            publicId: 'med_99',
            uploadUrl: `https://api.cloudinary.com/v1_1/${TEST_CLOUD_NAME}/video/upload`,
            maxBytes: MAX_CLOUDINARY_VIDEO_BYTES,
          },
          201
        );
      }
      if (u.includes('/api/v1/uploads/cloudinary/complete')) {
        return jsonResp(
          {
            uploadId: 'upl_client_1',
            mediaId: 'med_99',
            videoUrl: expectedUrl,
            mediaUrl: expectedUrl,
            mimeType: 'video/mp4',
            size: 4096,
          },
          200
        );
      }
      return jsonResp({ error: `unexpected: ${u}` }, 500);
    }) as typeof fetch;

    try {
      const ctrl = new ChunkedUploadController();
      const result = await ctrl.uploadBlob(
        new Blob([new Uint8Array(4096)], { type: 'video/mp4' }),
        'clip.mp4',
        {
          onProgress: (p) => progressSeen.push(p),
          onStatusChange: (s) => statusesSeen.push(s),
        }
      );
      assert.equal(result.videoUrl, expectedUrl);
      assert.equal(result.mediaId, 'med_99');
      assert.ok(progressSeen.some((p) => p >= 40 && p <= 95), 'must emit real XHR upload progress');
      assert.equal(progressSeen[progressSeen.length - 1], 100);
      assert.ok(statusesSeen.includes('uploading') && statusesSeen.includes('processing') && statusesSeen.includes('ready'));

      // Verify clean fallback to /api/v1/uploads/init when /cloudinary/sign returns 503
      let hitInit = false;
      globalThis.fetch = (async (input: RequestInfo | URL) => {
        const u = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
        if (u.includes('/api/v1/auth/guest')) {
          return jsonResp({ token: 'guest_tok', uid: 'guest_1' }, 200);
        }
        if (u.includes('/api/v1/uploads/cloudinary/sign')) {
          return jsonResp({ error: 'not configured' }, 503);
        }
        if (u.includes('/api/v1/uploads/init')) {
          hitInit = true;
          return jsonResp({ uploadId: 'upl_fb_1', chunkSize: 1024 * 1024 }, 201);
        }
        if (u.includes('/chunk')) {
          return jsonResp({ receivedBytes: 128, percent: 100 }, 200);
        }
        if (u.includes('/complete')) {
          return jsonResp({ mediaId: 'med_fb_1', mediaUrl: '/api/v1/media/med_fb_1', size: 128 }, 200);
        }
        return jsonResp({}, 404);
      }) as typeof fetch;

      const fbCtrl = new ChunkedUploadController();
      const fbResult = await fbCtrl.uploadBlob(new Blob([new Uint8Array(128)], { type: 'video/mp4' }), 'fb.mp4');
      assert.equal(hitInit, true, 'must fall back to /uploads/init on 503');
      assert.equal(fbResult.mediaId, 'med_fb_1');
    } finally {
      setPlatformApiSessionToken(null, null);
      (globalThis as any).window = origWindow;
      globalThis.fetch = origFetch;
      (globalThis as any).XMLHttpRequest = origXhr;
      (globalThis as any).localStorage = origLocalStorage;
    }
  }

  // 5. Express server.ts Cloudinary routes work with process.env.CLOUDINARY_*
  {
    const prevName = process.env.CLOUDINARY_CLOUD_NAME;
    const prevKey = process.env.CLOUDINARY_API_KEY;
    const prevSecret = process.env.CLOUDINARY_API_SECRET;
    process.env.CLOUDINARY_CLOUD_NAME = TEST_CLOUD_NAME;
    process.env.CLOUDINARY_API_KEY = TEST_API_KEY;
    process.env.CLOUDINARY_API_SECRET = TEST_API_SECRET;
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'joyearn-cld-'));
    const { app } = await createJoyEarnServer({ dataDir: tmpDir, attachVite: false });
    const server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
    const addr = server.address();
    const port = typeof addr === 'object' && addr ? addr.port : 0;
    const baseUrl = `http://127.0.0.1:${port}`;
    try {
      const guestRes = await fetch(`${baseUrl}/api/v1/auth/guest`, { method: 'POST' });
      assert.equal(guestRes.status, 200);
      const guestData = (await guestRes.json()) as { token: string };

      const signRes = await fetch(`${baseUrl}/api/v1/uploads/cloudinary/sign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${guestData.token}` },
        body: JSON.stringify({ fileName: 'express_test.mp4', mimeType: 'video/mp4', totalBytes: 2048 }),
      });
      assert.equal(signRes.status, 201);
      const signText = await signRes.text();
      assert.equal(signText.includes(TEST_API_SECRET), false, 'Express /sign must never leak secret');
      const signData = JSON.parse(signText) as Record<string, any>;

      const secureUrl = `https://res.cloudinary.com/${TEST_CLOUD_NAME}/video/upload/v1/${signData.fullPublicId}.mp4`;
      const completeRes = await fetch(`${baseUrl}/api/v1/uploads/cloudinary/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${guestData.token}` },
        body: JSON.stringify({
          uploadId: signData.uploadId,
          secureUrl,
          publicId: signData.fullPublicId,
          bytes: 2048,
        }),
      });
      assert.equal(completeRes.status, 200);
      const completeData = (await completeRes.json()) as Record<string, any>;
      assert.equal(completeData.videoUrl, secureUrl);
      assert.equal(completeData.storage, 'cloudinary');
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
      fs.rmSync(tmpDir, { recursive: true, force: true });
      if (prevName === undefined) delete process.env.CLOUDINARY_CLOUD_NAME;
      else process.env.CLOUDINARY_CLOUD_NAME = prevName;
      if (prevKey === undefined) delete process.env.CLOUDINARY_API_KEY;
      else process.env.CLOUDINARY_API_KEY = prevKey;
      if (prevSecret === undefined) delete process.env.CLOUDINARY_API_SECRET;
      else process.env.CLOUDINARY_API_SECRET = prevSecret;
    }
  }

  // 6. Error message formatting for size/Cloudinary/schema errors
  {
    assert.match(formatUploadFailureMessage({ message: '413 Video size exceeds the 100 MB limit' }), /100 mb/i);
    assert.match(formatUploadFailureMessage({ message: 'Cloudinary video upload failed' }), /cloudinary/i);
    assert.match(formatUploadFailureMessage({ message: 'D1 schema is not initialized yet' }), /not initialized/i);
  }

  console.log('cloudinaryUpload.test.ts PASSED (all checks)');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

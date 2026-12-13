import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { verifyAdMobSsvCallbackUrl, AdMobPublicKeyEntry } from '../shared/admobSsvVerifier';
import { createJoyEarnServer, issueVerifiedSessionToken } from '../server';
import { handleAdMobWorkerRequest, WorkerKvNamespace } from '../worker';
import { adMobManager, PRODUCTION_ADMOB_SSV_CALLBACK_URL } from '../src/services/adMobService';

function signAdMobQuery(
  unsignedDecodedQuery: string,
  unsignedEncodedQuery: string,
  privateKeyPem: string,
  keyId: number
): string {
  const signer = crypto.createSign('SHA256');
  signer.update(unsignedDecodedQuery);
  signer.end();
  const derSignature = signer.sign(privateKeyPem);
  const sigB64Url = derSignature.toString('base64url');
  return `/api/v1/admob/ssv?${unsignedEncodedQuery}&signature=${encodeURIComponent(sigB64Url)}&key_id=${keyId}`;
}

async function httpJson(url: string, init?: RequestInit): Promise<{ status: number; json: any }> {
  const resp = await fetch(url, init);
  const json = await resp.json().catch(() => ({}));
  return { status: resp.status, json };
}

async function runAdMobSsvTests() {
  console.log('Running AdMob Server-Side Verification (SSV) Cryptographic & End-to-End Tests...');

  // Generate real ECDSA P-256 keypair matching Google AdMob's verifier-keys.json format
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ec', {
    namedCurve: 'prime256v1',
  });
  const spkiDer = publicKey.export({ type: 'spki', format: 'der' }) as Buffer;
  const spkiPem = publicKey.export({ type: 'spki', format: 'pem' }) as string;
  const privPem = privateKey.export({ type: 'pkcs8', format: 'pem' }) as string;

  const TEST_KEY_ID = 3335741209;
  const testKeyEntry: AdMobPublicKeyEntry = {
    keyId: TEST_KEY_ID,
    base64: spkiDer.toString('base64'),
    pem: spkiPem,
  };
  const keyLookup = async (keyId: number) => (keyId === TEST_KEY_ID ? testKeyEntry : null);

  const txId = `tx_admob_real_${Date.now()}`;
  const customNonce = 'tasks_focus_perk_1765123456';
  const uid = 'uid_learner_alpha_001';
  const ts = String(Date.now());

  const unsignedDecoded =
    `ad_network=5450213213286189855&ad_unit=1234567890&custom_data=${customNonce}` +
    `&reward_amount=1&reward_item=in_app_perk&timestamp=${ts}&transaction_id=${txId}&user_id=${uid}`;
  const unsignedEncoded =
    `ad_network=5450213213286189855&ad_unit=1234567890&custom_data=${encodeURIComponent(customNonce)}` +
    `&reward_amount=1&reward_item=${encodeURIComponent('in_app_perk')}&timestamp=${ts}&transaction_id=${encodeURIComponent(txId)}&user_id=${encodeURIComponent(uid)}`;

  const validCallbackPath = signAdMobQuery(unsignedDecoded, unsignedEncoded, privPem, TEST_KEY_ID);

  // 1. Cryptographic signature verification
  {
    const okRes = await verifyAdMobSsvCallbackUrl(validCallbackPath, { keyLookup });
    assert.equal(okRes.ok, true, `Expected valid ECDSA SSV signature to verify: ${okRes.error}`);
    assert.equal(okRes.statusCode, 200);
    assert.equal(okRes.payload?.transactionId, txId);
    assert.equal(okRes.payload?.nonce, customNonce);
    assert.equal(okRes.payload?.userId, uid);
    assert.equal(okRes.payload?.rewardAmount, 1);

    // Tampered reward amount MUST fail with 403
    const tamperedReward = validCallbackPath.replace('reward_amount=1', 'reward_amount=9999');
    const badRewardRes = await verifyAdMobSsvCallbackUrl(tamperedReward, { keyLookup });
    assert.equal(badRewardRes.ok, false);
    assert.equal(badRewardRes.statusCode, 403);

    // Tampered user_id MUST fail with 403
    const tamperedUser = validCallbackPath.replace(`user_id=${uid}`, 'user_id=attacker_uid');
    const badUserRes = await verifyAdMobSsvCallbackUrl(tamperedUser, { keyLookup });
    assert.equal(badUserRes.ok, false);
    assert.equal(badUserRes.statusCode, 403);

    // Unknown key_id MUST fail with 403
    const unknownKey = validCallbackPath.replace(`key_id=${TEST_KEY_ID}`, 'key_id=99999999');
    const badKeyRes = await verifyAdMobSsvCallbackUrl(unknownKey, { keyLookup });
    assert.equal(badKeyRes.ok, false);
    assert.equal(badKeyRes.statusCode, 403);

    // Missing signature MUST fail with 400
    const missingSigRes = await verifyAdMobSsvCallbackUrl(`/api/v1/admob/ssv?${unsignedEncoded}`, { keyLookup });
    assert.equal(missingSigRes.ok, false);
    assert.equal(missingSigRes.statusCode, 400);

    console.log('✓ 1. ECDSA P-256 SHA-256 signature verification & tamper rejection verified');
  }

  // 2. Express server endpoints: SSV callback, idempotency, balance safety, and authenticated verify
  {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'joyearn_ssv_test_'));
    try {
      const { app, store } = await createJoyEarnServer({
        dataDir: tmpDir,
        attachVite: false,
        admobKeyLookup: keyLookup,
        disableGcpMetadata: true,
      });

      const server = http.createServer(app);
      await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
      const addr = server.address() as { port: number };
      const baseUrl = `http://127.0.0.1:${addr.port}`;

      try {
        // Seed unrelated historical wallet/tx data to confirm SSV never alters/resets existing records
        store.writeCollection('vlogs', [{ id: 'existing_vlog_1', title: 'Existing Creator Video' }]);

        // First SSV callback -> 200 verified, duplicate=false
        const firstCb = await httpJson(`${baseUrl}${validCallbackPath}`);
        assert.equal(firstCb.status, 200);
        assert.equal(firstCb.json.verified, true);
        assert.equal(firstCb.json.duplicate, false);
        assert.equal(firstCb.json.transactionId, txId);
        assert.equal(firstCb.json.userId, uid);

        // Replay exact same transaction_id -> 200 verified, duplicate=true (single stored entry)
        const replayCb = await httpJson(`${baseUrl}${validCallbackPath}`);
        assert.equal(replayCb.status, 200);
        assert.equal(replayCb.json.verified, true);
        assert.equal(replayCb.json.duplicate, true);
        const storedMap = store.readCollection<Record<string, any>>('admob_ssv_transactions', {});
        assert.equal(Object.keys(storedMap).length, 1, 'Replay must not create duplicate SSV entries');

        // Existing store collections untouched
        const vlogsAfter = store.readCollection<Array<{ id: string }>>('vlogs', []);
        assert.equal(vlogsAfter.length, 1);
        assert.equal(vlogsAfter[0].id, 'existing_vlog_1');

        // Tampered callback -> 403
        const tamperedUrl = `${baseUrl}${validCallbackPath.replace('reward_amount=1', 'reward_amount=500')}`;
        const badCb = await httpJson(tamperedUrl);
        assert.equal(badCb.status, 403);
        assert.equal(badCb.json.verified, false);

        // Unauthenticated client verify -> 401
        const unauthVerify = await httpJson(`${baseUrl}/api/v1/admob/ssv/verify`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ txId: customNonce }),
        });
        assert.equal(unauthVerify.status, 401);

        // Wrong user verify -> 403
        const otherToken = issueVerifiedSessionToken({ uid: 'uid_other_person', name: 'Other' });
        const crossUserVerify = await httpJson(`${baseUrl}/api/v1/admob/ssv/verify`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${otherToken}`,
          },
          body: JSON.stringify({ txId: customNonce }),
        });
        assert.equal(crossUserVerify.status, 403);

        // Owner verify by nonce OR transactionId -> 200 verified: true
        const ownerToken = issueVerifiedSessionToken({ uid, name: 'Alpha Learner' });
        const ownerVerifyByNonce = await httpJson(`${baseUrl}/api/v1/admob/ssv/verify`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${ownerToken}`,
          },
          body: JSON.stringify({ txId: customNonce }),
        });
        assert.equal(ownerVerifyByNonce.status, 200);
        assert.equal(ownerVerifyByNonce.json.verified, true);
        assert.equal(ownerVerifyByNonce.json.transactionId, txId);

        // Spoofed/unseen nonce -> verified: false
        const spoofedVerify = await httpJson(`${baseUrl}/api/v1/admob/ssv/verify`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${ownerToken}`,
          },
          body: JSON.stringify({ txId: 'spoofed_fake_nonce_999' }),
        });
        assert.equal(spoofedVerify.status, 200);
        assert.equal(spoofedVerify.json.verified, false);
        assert.equal(spoofedVerify.json.status, 'not_found');

        console.log('✓ 2. Express SSV endpoint, atomic replay protection & auth verification verified');
      } finally {
        await new Promise<void>((resolve) => server.close(() => resolve()));
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }

  // 3. Cloudflare Worker (`worker.ts`) production URL routing, KV deduplication, and Firestore sync
  {
    const kvStore = new Map<string, string>();
    const mockKv: WorkerKvNamespace = {
      async get(key) {
        return kvStore.get(key) ?? null;
      },
      async put(key, value) {
        kvStore.set(key, value);
      },
    };
    let firestoreCommitCalls = 0;

    const workerDeps = {
      keyLookup,
      verifyFirebaseBearerToken: async (token: string) =>
        token === 'valid_firebase_token_alpha' ? { uid } : null,
      commitToFirestore: async () => {
        firestoreCommitCalls += 1;
        return { synced: true, duplicate: false };
      },
      lookupInFirestore: async () => null,
    };

    const workerBase = 'https://joyearn.fatimakiduniya362.workers.dev';
    const workerCbReq1 = new Request(`${workerBase}${validCallbackPath}`, { method: 'GET' });
    const workerCbRes1 = await handleAdMobWorkerRequest(
      workerCbReq1,
      { ADMOB_SSV_KV: mockKv },
      undefined,
      workerDeps
    );
    const workerJson1 = await workerCbRes1.json();
    assert.equal(workerCbRes1.status, 200);
    assert.equal(workerJson1.verified, true);
    assert.equal(workerJson1.duplicate, false);
    assert.equal(workerJson1.firestoreSynced, true);
    assert.equal(firestoreCommitCalls, 1);

    // Duplicate callback at Cloudflare edge blocked by KV without re-committing Firestore
    const workerCbRes2 = await handleAdMobWorkerRequest(
      new Request(`${workerBase}${validCallbackPath}`, { method: 'GET' }),
      { ADMOB_SSV_KV: mockKv },
      undefined,
      workerDeps
    );
    const workerJson2 = await workerCbRes2.json();
    assert.equal(workerCbRes2.status, 200);
    assert.equal(workerJson2.verified, true);
    assert.equal(workerJson2.duplicate, true);
    assert.equal(firestoreCommitCalls, 1, 'Duplicate callback must not trigger extra Firestore commit');

    // Authenticated client lookup against Cloudflare Worker
    const workerVerifyRes = await handleAdMobWorkerRequest(
      new Request(`${workerBase}/api/v1/admob/ssv/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer valid_firebase_token_alpha',
        },
        body: JSON.stringify({ txId: customNonce }),
      }),
      { ADMOB_SSV_KV: mockKv },
      undefined,
      workerDeps
    );
    const workerVerifyJson = await workerVerifyRes.json();
    assert.equal(workerVerifyRes.status, 200);
    assert.equal(workerVerifyJson.verified, true);
    assert.equal(workerVerifyJson.transactionId, txId);

    // app-ads.txt passes through ASSETS cleanly
    const appAdsRes = await handleAdMobWorkerRequest(
      new Request(`${workerBase}/app-ads.txt`, { method: 'GET' }),
      {}
    );
    assert.equal(appAdsRes.status, 200);
    const appAdsBody = await appAdsRes.text();
    assert.ok(appAdsBody.includes('google.com, pub-6394573678638730, DIRECT, f08c47fec0942fa0'));

    // CORS preflight & allowlisted Android fallback / Cloud Run origin headers
    const preflightAllowed = await handleAdMobWorkerRequest(
      new Request(`${workerBase}/api/v1/admob/ssv/verify`, {
        method: 'OPTIONS',
        headers: { Origin: 'https://appassets.androidplatform.net' },
      }),
      {}
    );
    assert.equal(preflightAllowed.status, 204);
    assert.equal(
      preflightAllowed.headers.get('access-control-allow-origin'),
      'https://appassets.androidplatform.net'
    );

    const preflightDisallowed = await handleAdMobWorkerRequest(
      new Request(`${workerBase}/api/v1/admob/ssv/verify`, {
        method: 'OPTIONS',
        headers: { Origin: 'https://untrusted-site.example' },
      }),
      {}
    );
    assert.equal(preflightDisallowed.status, 204);
    assert.equal(preflightDisallowed.headers.get('access-control-allow-origin'), null);

    console.log('✓ 3. Cloudflare Worker SSV callback, KV replay lock, CORS preflight & app-ads.txt routing verified');
  }

  // 3b. Cloudflare Worker verification lookup WITHOUT KV (relies purely on Firestore lookup with ownerUid)
  {
    const noKvVerifyRes = await handleAdMobWorkerRequest(
      new Request('https://joyearn.fatimakiduniya362.workers.dev/api/v1/admob/ssv/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer valid_firebase_token_alpha',
          Origin: 'https://joyearn-preview.run.app',
        },
        body: JSON.stringify({ txId: customNonce }),
      }),
      {},
      undefined,
      {
        verifyFirebaseBearerToken: async (token: string) =>
          token === 'valid_firebase_token_alpha' ? { uid } : null,
        lookupInFirestore: async (candidate, _env, ownerUid) => {
          assert.equal(candidate, customNonce);
          assert.equal(ownerUid, uid);
          return {
            uid: { stringValue: uid },
            transactionId: { stringValue: txId },
            placement: { stringValue: 'tasks_focus_perk' },
            format: { stringValue: 'rewarded' },
            verifiedAt: { stringValue: new Date().toISOString() },
          };
        },
      }
    );
    const noKvJson = await noKvVerifyRes.json();
    assert.equal(noKvVerifyRes.status, 200);
    assert.equal(noKvVerifyRes.headers.get('access-control-allow-origin'), 'https://joyearn-preview.run.app');
    assert.equal(noKvJson.verified, true);
    assert.equal(noKvJson.transactionId, txId);

    // Live Google gstatic.com key endpoint verification (real SPKI ECDSA P-256 rejection test)
    const fakeSigWithLiveKey = signAdMobQuery(unsignedDecoded, unsignedEncoded, privPem, 3335741209);
    const liveKeyReject = await verifyAdMobSsvCallbackUrl(fakeSigWithLiveKey);
    assert.equal(liveKeyReject.ok, false);
    assert.equal(liveKeyReject.statusCode, 403);
    assert.equal(liveKeyReject.error, 'Invalid AdMob SSV ECDSA signature.');

    console.log('✓ 3b. Non-KV Firestore nonce lookup, CORS allowlist & live Google gstatic verifier-keys.json SPKI import verified');
  }

  // 4. Security hygiene & zero-config frontend SSV endpoint resolution
  {
    assert.equal(PRODUCTION_ADMOB_SSV_CALLBACK_URL, 'https://joyearn.fatimakiduniya362.workers.dev/api/v1/admob/ssv');
    assert.equal(adMobManager.resolveSsvVerifyEndpoint(), '', 'Node environment without window.location returns empty');

    const prevWindow = (globalThis as any).window;
    (globalThis as any).window = { location: { origin: 'https://joyearn.fatimakiduniya362.workers.dev' } };
    try {
      assert.equal(
        adMobManager.resolveSsvVerifyEndpoint(),
        'https://joyearn.fatimakiduniya362.workers.dev/api/v1/admob/ssv/verify'
      );
      (globalThis as any).window = {
        location: { origin: 'https://appassets.androidplatform.net', protocol: 'https:', hostname: 'appassets.androidplatform.net' },
      };
      assert.equal(
        adMobManager.resolveSsvVerifyEndpoint(),
        'https://joyearn.fatimakiduniya362.workers.dev/api/v1/admob/ssv/verify'
      );
    } finally {
      (globalThis as any).window = prevWindow;
    }

    const envExample = fs.readFileSync(path.join(process.cwd(), '.env.example'), 'utf8');
    assert.ok(!envExample.includes('VITE_FIREBASE_SERVICE_ACCOUNT'), 'Never expose service account JSON in VITE_ vars');
    assert.ok(envExample.includes('FIREBASE_SERVICE_ACCOUNT_JSON='), 'Document server-only FIREBASE_SERVICE_ACCOUNT_JSON');

    console.log('✓ 4. Zero-prompt same-origin / Android WebView SSV resolution & secret isolation verified');
  }

  console.log('\n✅ ALL ADMOB SSV CRYPTOGRAPHIC & END-TO-END TESTS PASSED.');
}

runAdMobSsvTests().catch((err) => {
  console.error('❌ AdMob SSV Test Suite FAILED:', err);
  process.exit(1);
});

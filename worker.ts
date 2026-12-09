/**
 * Cloudflare Worker Entrypoint for JoyEarn Production Hosting
 * (`https://joyearn.fatimakiduniya362.workers.dev`)
 *
 * Responsibilities:
 * 1. `GET /api/v1/admob/ssv`: Official Google AdMob Server-Side Verification (SSV) callback
 *    using WebCrypto ECDSA P-256 SHA-256 signature verification against Google's
 *    `https://www.gstatic.com/admob/reward/verifier-keys.json`, atomic `transaction_id`
 *    replay protection, and non-destructive Firestore REST ledger persistence.
 * 2. `POST /api/v1/admob/ssv/verify` & `GET /api/v1/admob/ssv/status`: Authenticated
 *    SSV verification lookup guarded by Firebase ID Token RS256 JWK verification.
 * 3. `GET /app-ads.txt` & all SPA static routes: Delegates to Cloudflare Static Assets
 *    (`env.ASSETS`) with guaranteed fallback for `pub-6394573678638730`.
 */

import {
  verifyAdMobSsvCallbackUrl,
  AdMobPublicKeyLookup,
  base64ToUint8Array,
} from './shared/admobSsvVerifier';
import {
  commitVerifiedAdMobSsvToFirestore,
  lookupAdMobSsvTransactionInFirestore,
  FirestoreSsvCommitResult,
} from './shared/firestoreRestSsv';

const FIREBASE_PROJECT_ID = 'gen-lang-client-0919717194';
const FIREBASE_JWK_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const PRODUCTION_SSV_CALLBACK_URL = 'https://joyearn.fatimakiduniya362.workers.dev/api/v1/admob/ssv';
const TX_ID_REGEX = /^[A-Za-z0-9_.:-]{4,160}$/;

export interface WorkerKvNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

export interface WorkerAssetsBinding {
  fetch(request: Request): Promise<Response>;
}

export interface WorkerEnv {
  ASSETS?: WorkerAssetsBinding;
  ADMOB_SSV_KV?: WorkerKvNamespace;
  FIREBASE_SERVICE_ACCOUNT_JSON?: string;
  FIREBASE_PROJECT_ID?: string;
  FIREBASE_DATABASE_ID?: string;
}

export interface WorkerExecutionContext {
  waitUntil?(promise: Promise<unknown>): void;
}

export interface WorkerSsvDeps {
  keyLookup?: AdMobPublicKeyLookup;
  verifyFirebaseBearerToken?: (token: string, projectId: string) => Promise<{ uid: string } | null>;
  commitToFirestore?: (
    verified: NonNullable<Awaited<ReturnType<typeof verifyAdMobSsvCallbackUrl>>['payload']>,
    env: WorkerEnv
  ) => Promise<FirestoreSsvCommitResult>;
  lookupInFirestore?: (
    transactionId: string,
    env: WorkerEnv,
    ownerUid?: string
  ) => Promise<Record<string, unknown> | null>;
}

let cachedFirebaseJwks: { keysByKid: Map<string, JsonWebKey>; expiresAt: number } | null = null;

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function decodeBase64UrlJson<T = Record<string, any>>(segment: string): T | null {
  try {
    const bytes = base64ToUint8Array(segment);
    const jsonStr = new TextDecoder().decode(bytes);
    return JSON.parse(jsonStr) as T;
  } catch {
    return null;
  }
}

async function fetchFirebaseJwks(forceRefresh = false): Promise<Map<string, JsonWebKey>> {
  const now = Date.now();
  if (!forceRefresh && cachedFirebaseJwks && now < cachedFirebaseJwks.expiresAt) {
    return cachedFirebaseJwks.keysByKid;
  }
  const resp = await fetch(FIREBASE_JWK_URL, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!resp.ok) {
    if (cachedFirebaseJwks) return cachedFirebaseJwks.keysByKid;
    throw new Error(`Unable to fetch Firebase public JWKs (${resp.status})`);
  }
  const data = (await resp.json()) as { keys?: Array<JsonWebKey & { kid?: string }> };
  const map = new Map<string, JsonWebKey>();
  for (const key of data?.keys || []) {
    if (key?.kid && key.kty === 'RSA') {
      map.set(key.kid, key);
    }
  }
  const cc = resp.headers.get('cache-control') || '';
  const maxAgeMatch = cc.match(/max-age=(\d+)/i);
  const ttlMs = maxAgeMatch ? Math.max(60, Number(maxAgeMatch[1])) * 1000 : 3600 * 1000;
  cachedFirebaseJwks = { keysByKid: map, expiresAt: now + ttlMs };
  return map;
}

export async function verifyFirebaseBearerJwt(
  token: string,
  projectId: string
): Promise<{ uid: string } | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const header = decodeBase64UrlJson<{ alg?: string; kid?: string }>(parts[0]);
  const payload = decodeBase64UrlJson<{
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
  }>(parts[1]);

  if (!header || header.alg !== 'RS256' || typeof header.kid !== 'string' || !payload) {
    return null;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (
    payload.aud !== projectId ||
    payload.iss !== `https://securetoken.google.com/${projectId}` ||
    typeof payload.sub !== 'string' ||
    !payload.sub ||
    typeof payload.exp !== 'number' ||
    payload.exp <= nowSec ||
    typeof payload.iat !== 'number' ||
    payload.iat > nowSec + 300
  ) {
    return null;
  }

  try {
    let jwks = await fetchFirebaseJwks(false);
    let jwk = jwks.get(header.kid);
    if (!jwk) {
      jwks = await fetchFirebaseJwks(true);
      jwk = jwks.get(header.kid);
    }
    if (!jwk) return null;

    const cryptoKey = await globalThis.crypto.subtle.importKey(
      'jwk',
      jwk,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify']
    );
    const sigBytes = base64ToUint8Array(parts[2]);
    const inputBytes = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
    const valid = await globalThis.crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      cryptoKey,
      new Uint8Array(sigBytes).buffer,
      new Uint8Array(inputBytes).buffer
    );
    if (!valid) return null;
    return { uid: payload.sub };
  } catch {
    return null;
  }
}

function getFirestoreFieldString(fields: Record<string, any> | null, key: string): string | null {
  const val = fields?.[key]?.stringValue;
  return typeof val === 'string' && val.trim() ? val.trim() : null;
}

export async function handleAdMobWorkerRequest(
  request: Request,
  env: WorkerEnv = {},
  _ctx?: WorkerExecutionContext,
  deps?: WorkerSsvDeps
): Promise<Response> {
  const url = new URL(request.url);
  const projectId = env.FIREBASE_PROJECT_ID || FIREBASE_PROJECT_ID;

  // 1. Official Google AdMob SSV Callback: GET /api/v1/admob/ssv
  if (url.pathname === '/api/v1/admob/ssv') {
    if (request.method !== 'GET') {
      return jsonResponse({ verified: false, error: 'Method not allowed. AdMob SSV uses GET.' }, 405);
    }

    const result = await verifyAdMobSsvCallbackUrl(request.url, {
      keyLookup: deps?.keyLookup,
    });
    if (!result.ok || !result.payload) {
      return jsonResponse({ verified: false, error: result.error || 'SSV verification failed.' }, result.statusCode);
    }

    const verified = result.payload;
    let duplicate = false;

    // Fast edge idempotency guard if Workers KV is bound
    if (env.ADMOB_SSV_KV) {
      const txKey = `ssv:tx:${verified.transactionId}`;
      const existing = await env.ADMOB_SSV_KV.get(txKey);
      if (existing) {
        duplicate = true;
      } else {
        const recordJson = JSON.stringify({
          transactionId: verified.transactionId,
          nonce: verified.nonce,
          uid: verified.userId,
          adUnit: verified.adUnit,
          placement: verified.placement,
          format: verified.format,
          rewardAmount: verified.rewardAmount,
          rewardItem: verified.rewardItem,
          keyId: verified.keyId,
          verifiedAt: verified.verifiedAt,
        });
        await env.ADMOB_SSV_KV.put(txKey, recordJson, { expirationTtl: 60 * 60 * 24 * 90 });
        if (verified.nonce && verified.nonce !== verified.transactionId) {
          await env.ADMOB_SSV_KV.put(`ssv:nonce:${verified.nonce}`, verified.transactionId, {
            expirationTtl: 60 * 60 * 24 * 30,
          });
        }
      }
    }

    const commitFn =
      deps?.commitToFirestore ||
      ((payload, wEnv) =>
        commitVerifiedAdMobSsvToFirestore(payload, {
          projectId,
          databaseId: wEnv.FIREBASE_DATABASE_ID,
          serviceAccountJson: wEnv.FIREBASE_SERVICE_ACCOUNT_JSON,
          allowGcpMetadata: false,
        }));

    const fsResult = duplicate
      ? { synced: true, duplicate: true }
      : await commitFn(verified, env);

    if (fsResult.duplicate) {
      duplicate = true;
    }

    return jsonResponse(
      {
        verified: true,
        duplicate,
        transactionId: verified.transactionId,
        nonce: verified.nonce,
        userId: verified.userId,
        placement: verified.placement,
        format: verified.format,
        keyId: verified.keyId,
        firestoreSynced: fsResult.synced,
        firestoreReason: fsResult.reason || null,
      },
      200
    );
  }

  // 2. Public SSV endpoint metadata (non-secret)
  if (url.pathname === '/api/v1/admob/ssv/info' && request.method === 'GET') {
    return jsonResponse({
      configured: true,
      productionCallbackUrl: PRODUCTION_SSV_CALLBACK_URL,
      verifyPath: '/api/v1/admob/ssv/verify',
      algorithm: 'ECDSA_P256_SHA256',
      firestoreConfigured: Boolean(env.FIREBASE_SERVICE_ACCOUNT_JSON),
      kvConfigured: Boolean(env.ADMOB_SSV_KV),
    });
  }

  // 3. Authenticated SSV status / verification lookup for JoyEarn clients
  if (
    (url.pathname === '/api/v1/admob/ssv/verify' && request.method === 'POST') ||
    (url.pathname === '/api/v1/admob/ssv/status' && request.method === 'GET')
  ) {
    const authHeader = request.headers.get('authorization') || '';
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const verifier = deps?.verifyFirebaseBearerToken || verifyFirebaseBearerJwt;
    const caller = bearer ? await verifier(bearer, projectId) : null;
    if (!caller) {
      return jsonResponse(
        { verified: false, reason: 'Valid Firebase authentication token required.' },
        401
      );
    }

    let candidateId = (url.searchParams.get('transactionId') || url.searchParams.get('txId') || '').trim();
    if (request.method === 'POST') {
      try {
        const body = (await request.json()) as { transactionId?: string; txId?: string };
        candidateId = String(body?.transactionId || body?.txId || candidateId).trim();
      } catch {
        return jsonResponse({ verified: false, reason: 'Invalid JSON request body.' }, 400);
      }
    }

    if (!candidateId || !TX_ID_REGEX.test(candidateId)) {
      return jsonResponse({ verified: false, reason: 'Valid txId or transactionId required.' }, 400);
    }

    // Check KV first if configured
    if (env.ADMOB_SSV_KV) {
      let resolvedTxId = candidateId;
      const mapped = await env.ADMOB_SSV_KV.get(`ssv:nonce:${candidateId}`);
      if (mapped) resolvedTxId = mapped;
      const raw = await env.ADMOB_SSV_KV.get(`ssv:tx:${resolvedTxId}`);
      if (raw) {
        try {
          const rec = JSON.parse(raw) as { uid?: string | null; transactionId?: string; verifiedAt?: string; placement?: string; format?: string };
          if (rec.uid && rec.uid !== caller.uid) {
            return jsonResponse({ verified: false, reason: 'Transaction belongs to another user.' }, 403);
          }
          return jsonResponse({
            verified: true,
            status: 'verified',
            transactionId: rec.transactionId || resolvedTxId,
            placement: rec.placement || 'rewarded_ssv',
            format: rec.format || 'rewarded',
            verifiedAt: rec.verifiedAt || null,
          });
        } catch {
          // Fall through to Firestore check
        }
      }
    }

    const lookupFn =
      deps?.lookupInFirestore ||
      ((txId, wEnv, ownerUid) =>
        lookupAdMobSsvTransactionInFirestore(
          txId,
          {
            projectId,
            databaseId: wEnv.FIREBASE_DATABASE_ID,
            serviceAccountJson: wEnv.FIREBASE_SERVICE_ACCOUNT_JSON,
            allowGcpMetadata: false,
          },
          ownerUid
        ));

    const fsFields = await lookupFn(candidateId, env, caller.uid);
    if (fsFields) {
      const recordUid = getFirestoreFieldString(fsFields, 'uid');
      if (recordUid && recordUid !== caller.uid) {
        return jsonResponse({ verified: false, reason: 'Transaction belongs to another user.' }, 403);
      }
      return jsonResponse({
        verified: true,
        status: 'verified',
        transactionId: getFirestoreFieldString(fsFields, 'transactionId') || candidateId,
        placement: getFirestoreFieldString(fsFields, 'placement') || 'rewarded_ssv',
        format: getFirestoreFieldString(fsFields, 'format') || 'rewarded',
        verifiedAt: getFirestoreFieldString(fsFields, 'verifiedAt'),
      });
    }

    return jsonResponse({
      verified: false,
      status: 'not_found',
      reason: 'No verified Google AdMob SSV callback recorded for this transaction yet.',
    });
  }

  // 4. Delegate static assets (including /app-ads.txt & SPA) to Cloudflare Assets binding
  if (env.ASSETS) {
    const assetResponse = await env.ASSETS.fetch(request);
    if (url.pathname === '/app-ads.txt' && !assetResponse.ok) {
      return new Response('google.com, pub-6394573678638730, DIRECT, f08c47fec0942fa0\n', {
        status: 200,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'no-cache',
        },
      });
    }
    return assetResponse;
  }

  if (url.pathname === '/app-ads.txt') {
    return new Response('google.com, pub-6394573678638730, DIRECT, f08c47fec0942fa0\n', {
      status: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
      },
    });
  }

  return jsonResponse({ error: 'Not found' }, 404);
}

export default {
  fetch: handleAdMobWorkerRequest,
};

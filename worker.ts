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
 *    (`env.ASSETS`) with guaranteed fallback for `pub-9417570083314502`.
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
import {
  dispatchAdPlatformApi,
  createInitialAdPlatformState,
  AdPlatformState,
  AdPlatformCaller,
} from './shared/adPlatformApi';
import {
  dispatchLegalComplianceApi,
  matchPublicLegalHtmlPage,
  createInitialLegalComplianceState,
  LegalComplianceState,
} from './shared/publicLegalPages';
import {
  dispatchTaskMarketplaceApi,
  createInitialTaskMarketplaceState,
} from './shared/taskMarketplaceApi';
import type { TaskMarketplaceState } from './shared/taskMarketplaceTypes';
import { getTradingMarketSnapshot } from './shared/tradingMarketApi';
import {
  dispatchCloudflareSocialApi,
  getCloudinaryConfig,
  resolveCfCaller,
  processNotificationQueueBatch,
  type CfVerifiedCaller,
  type CloudflareSocialEnv,
  type CfNotificationJob,
} from './shared/cloudflareSocialApi';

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

export interface WorkerEnv extends CloudflareSocialEnv {
  ASSETS?: WorkerAssetsBinding;
  ADMOB_SSV_KV?: WorkerKvNamespace;
  FIREBASE_SERVICE_ACCOUNT_JSON?: string;
  FIREBASE_PROJECT_ID?: string;
  FIREBASE_DATABASE_ID?: string;
  TASK_CALLBACK_HMAC_SECRET?: string;
}

export interface WorkerExecutionContext {
  waitUntil?(promise: Promise<unknown>): void;
}

export interface WorkerSsvDeps {
  keyLookup?: AdMobPublicKeyLookup;
  verifyFirebaseBearerToken?: (token: string, projectId: string) => Promise<AdPlatformCaller | null>;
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

const isolateFallbackAdState = new WeakMap<WorkerEnv, AdPlatformState>();
const isolateFallbackTaskState = new WeakMap<WorkerEnv, TaskMarketplaceState>();
const isolateFallbackLegalState = new WeakMap<WorkerEnv, LegalComplianceState>();

let cachedFirebaseJwks: { keysByKid: Map<string, JsonWebKey>; expiresAt: number } | null = null;

function isAllowedCorsOrigin(origin: string): boolean {
  if (!origin) return false;
  const trimmed = origin.trim();
  if (
    trimmed === 'https://joyearn.fatimakiduniya362.workers.dev' ||
    trimmed === 'https://appassets.androidplatform.net' ||
    trimmed === 'capacitor://localhost' ||
    trimmed === 'http://localhost' ||
    trimmed === 'https://localhost'
  ) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (parsed.protocol === 'https:' && (host.endsWith('.workers.dev') || host.endsWith('.run.app'))) {
      return true;
    }
    if (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      (host === 'localhost' || host === '127.0.0.1')
    ) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

function buildSsvCorsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get('origin') || '';
  if (!isAllowedCorsOrigin(origin)) {
    return { Vary: 'Origin' };
  }
  return {
    'Access-Control-Allow-Origin': origin.trim(),
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With, X-Upload-Offset',
    'Access-Control-Expose-Headers': 'Accept-Ranges, Content-Range, Content-Length',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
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
): Promise<AdPlatformCaller | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const header = decodeBase64UrlJson<{ alg?: string; kid?: string }>(parts[0]);
  const payload = decodeBase64UrlJson<{
    aud?: string;
    iss?: string;
    sub?: string;
    email?: string;
    email_verified?: boolean;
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
    return {
      uid: payload.sub,
      email: typeof payload.email === 'string' ? payload.email : null,
      emailVerified: Boolean(payload.email_verified),
    };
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
  const corsHeaders = buildSsvCorsHeaders(request);

  // 0. Reverse-proxy Firebase Auth helper endpoints (/__/auth/*, /__/firebase/*)
  // Prevents third-party storage partitioning blocks in Chrome Custom Tabs / Safari when Workers origin is configured
  if (url.pathname.startsWith('/__/auth/') || url.pathname.startsWith('/__/firebase/')) {
    const upstreamOrigin = `https://${projectId}.firebaseapp.com`;
    const upstreamUrl = new URL(`${upstreamOrigin}${url.pathname}${url.search}`);
    const fwdHeaders = new Headers(request.headers);
    fwdHeaders.delete('host');
    const upstreamReq = new Request(upstreamUrl.toString(), {
      method: request.method,
      headers: fwdHeaders,
      body: request.method !== 'GET' && request.method !== 'HEAD' ? request.body : undefined,
      redirect: 'manual',
    });
    try {
      const upstreamRes = await fetch(upstreamReq);
      const resHeaders = new Headers(upstreamRes.headers);
      const loc = resHeaders.get('location');
      if (loc && loc.startsWith(`${upstreamOrigin}/__/`)) {
        resHeaders.set('location', `${url.origin}${loc.slice(upstreamOrigin.length)}`);
      }
      resHeaders.set('Cache-Control', 'no-store');
      return new Response(upstreamRes.body, {
        status: upstreamRes.status,
        statusText: upstreamRes.statusText,
        headers: resHeaders,
      });
    } catch {
      return new Response('Authentication proxy upstream temporarily unavailable.', {
        status: 502,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      });
    }
  }

  if (
    (url.pathname.startsWith('/api/v1/admob/ssv') ||
      url.pathname.startsWith('/api/v1/ads') ||
      url.pathname.startsWith('/api/v1/tasks') ||
      url.pathname.startsWith('/api/v1/account')) &&
    request.method === 'OPTIONS'
  ) {
    return new Response(null, {
      status: 204,
      headers: {
        'Cache-Control': 'no-store',
        ...corsHeaders,
      },
    });
  }

  // 1. Official Google AdMob SSV Callback: GET /api/v1/admob/ssv
  if (url.pathname === '/api/v1/admob/ssv') {
    if (request.method !== 'GET') {
      return jsonResponse({ verified: false, error: 'Method not allowed. AdMob SSV uses GET.' }, 405, corsHeaders);
    }

    const result = await verifyAdMobSsvCallbackUrl(request.url, {
      keyLookup: deps?.keyLookup,
    });
    if (!result.ok || !result.payload) {
      return jsonResponse({ verified: false, error: result.error || 'SSV verification failed.' }, result.statusCode, corsHeaders);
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
      200,
      corsHeaders
    );
  }

  // 2. Public SSV endpoint metadata (non-secret)
  if (url.pathname === '/api/v1/admob/ssv/info' && request.method === 'GET') {
    return jsonResponse(
      {
        configured: true,
        productionCallbackUrl: PRODUCTION_SSV_CALLBACK_URL,
        verifyPath: '/api/v1/admob/ssv/verify',
        algorithm: 'ECDSA_P256_SHA256',
        firestoreConfigured: Boolean(env.FIREBASE_SERVICE_ACCOUNT_JSON),
        kvConfigured: Boolean(env.ADMOB_SSV_KV),
      },
      200,
      corsHeaders
    );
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
        401,
        corsHeaders
      );
    }

    let candidateId = (url.searchParams.get('transactionId') || url.searchParams.get('txId') || '').trim();
    if (request.method === 'POST') {
      try {
        const body = (await request.json()) as { transactionId?: string; txId?: string };
        candidateId = String(body?.transactionId || body?.txId || candidateId).trim();
      } catch {
        return jsonResponse({ verified: false, reason: 'Invalid JSON request body.' }, 400, corsHeaders);
      }
    }

    if (!candidateId || !TX_ID_REGEX.test(candidateId)) {
      return jsonResponse({ verified: false, reason: 'Valid txId or transactionId required.' }, 400, corsHeaders);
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
            return jsonResponse({ verified: false, reason: 'Transaction belongs to another user.' }, 403, corsHeaders);
          }
          return jsonResponse(
            {
              verified: true,
              status: 'verified',
              transactionId: rec.transactionId || resolvedTxId,
              placement: rec.placement || 'rewarded_ssv',
              format: rec.format || 'rewarded',
              verifiedAt: rec.verifiedAt || null,
            },
            200,
            corsHeaders
          );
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
        return jsonResponse({ verified: false, reason: 'Transaction belongs to another user.' }, 403, corsHeaders);
      }
      return jsonResponse(
        {
          verified: true,
          status: 'verified',
          transactionId: getFirestoreFieldString(fsFields, 'transactionId') || candidateId,
          placement: getFirestoreFieldString(fsFields, 'placement') || 'rewarded_ssv',
          format: getFirestoreFieldString(fsFields, 'format') || 'rewarded',
          verifiedAt: getFirestoreFieldString(fsFields, 'verifiedAt'),
        },
        200,
        corsHeaders
      );
    }

    return jsonResponse(
      {
        verified: false,
        status: 'not_found',
        reason: 'No verified Google AdMob SSV callback recorded for this transaction yet.',
      },
      200,
      corsHeaders
    );
  }

  // 3b. Unified Advertising, Direct Sponsorship & 7-Ledger Governance API
  if (url.pathname.startsWith('/api/v1/ads')) {
    const authHeader = request.headers.get('authorization') || '';
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const verifier = deps?.verifyFirebaseBearerToken || verifyFirebaseBearerJwt;
    const caller = bearer ? await verifier(bearer, projectId) : null;

    let body: any = undefined;
    if (request.method === 'POST' || request.method === 'PUT' || request.method === 'PATCH') {
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ error: 'Invalid JSON request body.' }, 400, corsHeaders);
      }
    }

    const kvAdapter = {
      async readState(): Promise<AdPlatformState> {
        if (env.ADMOB_SSV_KV) {
          try {
            const raw = await env.ADMOB_SSV_KV.get('ads:platform_state');
            if (raw) return { ...createInitialAdPlatformState(), ...JSON.parse(raw) };
          } catch {}
        }
        return isolateFallbackAdState.get(env) || createInitialAdPlatformState();
      },
      async writeState(nextState: AdPlatformState): Promise<void> {
        isolateFallbackAdState.set(env, nextState);
        if (env.ADMOB_SSV_KV) {
          await env.ADMOB_SSV_KV.put('ads:platform_state', JSON.stringify(nextState));
        }
      },
    };

    const apiResult = await dispatchAdPlatformApi({
      pathname: url.pathname,
      method: request.method,
      body,
      caller,
      adapter: kvAdapter,
    });
    if (apiResult) {
      return jsonResponse(apiResult.body, apiResult.status, corsHeaders);
    }
  }

  // 3c. Genuine Task-Based Revenue Marketplace API
  if (url.pathname.startsWith('/api/v1/tasks')) {
    const authHeader = request.headers.get('authorization') || '';
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const verifier = deps?.verifyFirebaseBearerToken || verifyFirebaseBearerJwt;
    const caller = bearer ? await verifier(bearer, projectId) : null;

    let body: any = undefined;
    if (request.method === 'POST' || request.method === 'PUT' || request.method === 'PATCH') {
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ error: 'Invalid JSON request body.' }, 400, corsHeaders);
      }
    }

    const query: Record<string, string | undefined> = {};
    url.searchParams.forEach((v, k) => {
      query[k] = v;
    });

    const kvTaskAdapter = {
      async readState(): Promise<TaskMarketplaceState> {
        if (env.ADMOB_SSV_KV) {
          try {
            const raw = await env.ADMOB_SSV_KV.get('tasks:marketplace_state');
            if (raw) return { ...createInitialTaskMarketplaceState(), ...JSON.parse(raw) };
          } catch {}
        }
        return isolateFallbackTaskState.get(env) || createInitialTaskMarketplaceState();
      },
      async writeState(nextState: TaskMarketplaceState): Promise<void> {
        isolateFallbackTaskState.set(env, nextState);
        if (env.ADMOB_SSV_KV) {
          await env.ADMOB_SSV_KV.put('tasks:marketplace_state', JSON.stringify(nextState));
        }
      },
    };

    const taskCaller = caller
      ? { uid: caller.uid, email: caller.email ?? null, emailVerified: caller.emailVerified }
      : null;

    const taskResult = await dispatchTaskMarketplaceApi({
      pathname: url.pathname,
      method: request.method,
      query,
      body,
      caller: taskCaller,
      adapter: kvTaskAdapter,
      callbackHmacSecret: env.TASK_CALLBACK_HMAC_SECRET,
    });
    if (taskResult) {
      return jsonResponse(taskResult.body, taskResult.status, corsHeaders);
    }
  }

  // 3d. Google Play Account Deletion Web Portal API
  if (url.pathname.startsWith('/api/v1/account/delete-request')) {
    const authHeader = request.headers.get('authorization') || '';
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const verifier = deps?.verifyFirebaseBearerToken || verifyFirebaseBearerJwt;
    const caller = bearer ? await verifier(bearer, projectId) : null;

    let body: any = undefined;
    if (request.method === 'POST' || request.method === 'PUT' || request.method === 'PATCH') {
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ error: 'Invalid JSON request body.' }, 400, corsHeaders);
      }
    }

    const kvLegalAdapter = {
      async readState(): Promise<LegalComplianceState> {
        if (env.ADMOB_SSV_KV) {
          try {
            const raw = await env.ADMOB_SSV_KV.get('legal:compliance_state');
            if (raw) return { ...createInitialLegalComplianceState(), ...JSON.parse(raw) };
          } catch {}
        }
        return isolateFallbackLegalState.get(env) || createInitialLegalComplianceState();
      },
      async writeState(nextState: LegalComplianceState): Promise<void> {
        isolateFallbackLegalState.set(env, nextState);
        if (env.ADMOB_SSV_KV) {
          await env.ADMOB_SSV_KV.put('legal:compliance_state', JSON.stringify(nextState));
        }
      },
    };

    const legalCaller = caller
      ? { uid: caller.uid, email: caller.email ?? null, emailVerified: caller.emailVerified }
      : null;

    const legalResult = await dispatchLegalComplianceApi({
      pathname: url.pathname,
      method: request.method,
      body,
      caller: legalCaller,
      adapter: kvLegalAdapter,
    });
    if (legalResult) {
      return jsonResponse(legalResult.body, legalResult.status, corsHeaders);
    }
  }

  // Standalone Google Play Policy Public HTML Pages (served directly without requiring client SPA)
  if (request.method === 'GET') {
    const legalPage = matchPublicLegalHtmlPage(url.pathname);
    if (legalPage) {
      return new Response(legalPage.html, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache',
        },
      });
    }
  }

  // 3e. Unified health check endpoint (prevents 404 on /api/v1/health)
  if (request.method === 'GET' && url.pathname === '/api/v1/health') {
    const d1Bound = Boolean(env.JOYEARN_DB);
    const r2Bound = Boolean(env.JOYEARN_MEDIA);
    const cloudinaryConfigured = Boolean(getCloudinaryConfig(env));
    const queueBound = Boolean(env.NOTIFICATION_QUEUE);
    const hmacSecretConfigured = Boolean(
      env.SESSION_HMAC_SECRET && env.SESSION_HMAC_SECRET.trim().length >= 16
    );
    return jsonResponse(
      {
        ok: true,
        backend: 'cloudflare',
        d1Bound,
        r2Bound,
        cloudinaryConfigured,
        mediaStorage: r2Bound ? 'r2' : cloudinaryConfigured ? 'cloudinary' : 'none',
        queueBound,
        hmacSecretConfigured,
        storageReady: d1Bound && (r2Bound || cloudinaryConfigured),
        timestamp: new Date().toISOString(),
      },
      200,
      corsHeaders
    );
  }

  // 3e. Public legitimate market candles & FX snapshot for JoyEarn Demo Trading UI
  if (request.method === 'GET' && url.pathname === '/api/v1/trading/market') {
    const snapshot = await getTradingMarketSnapshot({
      symbol: url.searchParams.get('symbol') || undefined,
      interval: url.searchParams.get('interval') || undefined,
    });
    return jsonResponse(snapshot as unknown as Record<string, unknown>, 200, corsHeaders);
  }

  // 3f. Cloudflare-native Auth, Media Uploads/Streaming (Cloudinary/R2), Social Feed, Profile, Notifications & Push
  // Allow existing Firebase Google Sign-In users to call authenticated upload/vlog/media/channel routes
  // using their verified Firebase RS256 Bearer JWT when no HMAC guest session token is present.
  let verifiedCallerOverride: CfVerifiedCaller | null | undefined = undefined;
  const isFirebaseEligibleSocialRoute =
    url.pathname.startsWith('/api/v1/uploads') ||
    url.pathname.startsWith('/api/v1/media') ||
    url.pathname.startsWith('/api/v1/vlogs') ||
    url.pathname.startsWith('/api/v1/channels');
  if (isFirebaseEligibleSocialRoute && request.method.toUpperCase() !== 'OPTIONS') {
    const authHeader = request.headers.get('authorization') || '';
    if (authHeader.startsWith('Bearer ')) {
      const hmacCaller = await resolveCfCaller(request, env);
      if (!hmacCaller) {
        const bearerToken = authHeader.slice(7).trim();
        const projectId = env.FIREBASE_PROJECT_ID || FIREBASE_PROJECT_ID;
        const verifyFn = deps?.verifyFirebaseBearerToken || verifyFirebaseBearerJwt;
        const fbCaller = await verifyFn(bearerToken, projectId).catch(() => null);
        if (fbCaller && fbCaller.uid) {
          const adminEmail = (env.ADMIN_EMAIL || 'joyearnlearner@gmail.com').trim().toLowerCase();
          const nowSec = Math.floor(Date.now() / 1000);
          verifiedCallerOverride = {
            uid: fbCaller.uid,
            name: fbCaller.email ? fbCaller.email.split('@')[0] : 'Creator',
            photoURL: '',
            isGuest: false,
            isAdmin: Boolean(fbCaller.emailVerified && fbCaller.email?.toLowerCase() === adminEmail),
            iat: nowSec,
            exp: nowSec + 3600,
          };
        }
      }
    }
  }

  let cfSocialResponse: Response | null = null;
  try {
    cfSocialResponse = await dispatchCloudflareSocialApi({
      request,
      url,
      env,
      corsHeaders,
      waitUntil: _ctx?.waitUntil ? _ctx.waitUntil.bind(_ctx) : undefined,
      verifiedCallerOverride,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err ?? '');
    const lower = msg.toLowerCase();
    const isSchemaNotReady =
      lower.includes('no such table') ||
      lower.includes('no such column') ||
      (lower.includes('d1_error') && lower.includes('does not exist'));
    console.error('[JoyEarn:Worker] Unhandled API error', {
      path: url.pathname,
      method: request.method,
      code: isSchemaNotReady ? 'd1_schema_not_ready' : 'worker_api_error',
    });
    if (isSchemaNotReady) {
      return jsonResponse(
        {
          error:
            'Cloudflare D1 schema is not initialized yet. Apply pending D1 migrations to joyearn-db.',
          code: 'd1_schema_not_ready',
        },
        503,
        corsHeaders
      );
    }
    return jsonResponse(
      {
        error: 'Backend request failed. Please try again.',
        code: 'worker_api_error',
      },
      500,
      corsHeaders
    );
  }
  if (cfSocialResponse) {
    return cfSocialResponse;
  }

  // Keep API responses strictly separated from frontend SPA HTML fallback
  if (url.pathname.startsWith('/api/')) {
    return jsonResponse({ error: 'API route not found.' }, 404, corsHeaders);
  }

  // 4. Delegate static assets (including /app-ads.txt & SPA) to Cloudflare Assets binding
  if (env.ASSETS) {
    const assetResponse = await env.ASSETS.fetch(request);
    if (url.pathname === '/app-ads.txt' && !assetResponse.ok) {
      return new Response('google.com, pub-9417570083314502, DIRECT, f08c47fec0942fa0\n', {
        status: 200,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'no-cache',
        },
      });
    }
    if (url.pathname.startsWith('/assets/')) {
      const ct = (assetResponse.headers.get('content-type') || '').toLowerCase();
      if (ct.includes('text/html')) {
        return new Response('Static asset not found.', {
          status: 404,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-store',
          },
        });
      }
    }
    return assetResponse;
  }

  if (url.pathname === '/app-ads.txt') {
    return new Response('google.com, pub-9417570083314502, DIRECT, f08c47fec0942fa0\n', {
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
  async queue(
    batch: { messages: Array<{ body: CfNotificationJob; ack(): void; retry(): void }> },
    env: WorkerEnv
  ): Promise<void> {
    await processNotificationQueueBatch(batch, env);
  },
};

/**
 * Shared Firestore REST SSV Writer & Atomic Idempotency Bridge.
 *
 * Uses pure WebCrypto + Fetch so both Express (`server.ts`) and Cloudflare Workers (`worker.ts`)
 * can record verified AdMob SSV transactions into Firestore atomically without resetting
 * existing balances or modifying historical transactions.
 *
 * Authentication order:
 * 1. `FIREBASE_SERVICE_ACCOUNT_JSON` secret (Cloudflare Worker secret / Node env)
 * 2. Google Cloud Metadata Server default service account token (Cloud Run / Node only)
 */

import { VerifiedAdMobSsvPayload, base64ToUint8Array, pemToSpkiBytes } from './admobSsvVerifier';

export interface FirestoreSsvConfig {
  projectId: string;
  databaseId?: string;
  serviceAccountJson?: string;
  allowGcpMetadata?: boolean;
}

export interface FirestoreSsvCommitResult {
  synced: boolean;
  duplicate?: boolean;
  reason?: string;
}

interface ServiceAccountCredentials {
  client_email: string;
  private_key: string;
  token_uri?: string;
}

let cachedAccessToken: { token: string; expiresAt: number; cacheKey: string } | null = null;

function uint8ToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function utf8ToBase64Url(str: string): string {
  return uint8ToBase64Url(new TextEncoder().encode(str));
}

function pkcs8PemToBytes(pem: string): Uint8Array {
  const clean = pem
    .replace(/-----BEGIN PRIVATE KEY-----/g, '')
    .replace(/-----END PRIVATE KEY-----/g, '')
    .replace(/\s+/g, '');
  return base64ToUint8Array(clean);
}

// Re-export check helper to keep imports tree-shaken cleanly
void pemToSpkiBytes;

async function mintServiceAccountAccessToken(sa: ServiceAccountCredentials): Promise<string> {
  const now = Date.now();
  const cacheKey = `sa:${sa.client_email}`;
  if (cachedAccessToken && cachedAccessToken.cacheKey === cacheKey && now < cachedAccessToken.expiresAt - 60_000) {
    return cachedAccessToken.token;
  }

  const tokenUri = sa.token_uri || 'https://oauth2.googleapis.com/token';
  const parsedTokenUrl = new URL(tokenUri);
  if (parsedTokenUrl.protocol !== 'https:' || parsedTokenUrl.hostname !== 'oauth2.googleapis.com') {
    throw new Error('Disallowed OAuth token endpoint in service account config.');
  }

  const iat = Math.floor(now / 1000);
  const exp = iat + 3600;
  const headerB64 = utf8ToBase64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claimB64 = utf8ToBase64Url(
    JSON.stringify({
      iss: sa.client_email,
      sub: sa.client_email,
      scope: 'https://www.googleapis.com/auth/datastore',
      aud: tokenUri,
      iat,
      exp,
    })
  );
  const signingInput = `${headerB64}.${claimB64}`;

  const keyBytes = pkcs8PemToBytes(sa.private_key);
  const cryptoKey = await globalThis.crypto.subtle.importKey(
    'pkcs8',
    new Uint8Array(keyBytes).buffer,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signature = await globalThis.crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    cryptoKey,
    new Uint8Array(new TextEncoder().encode(signingInput)).buffer
  );
  const jwt = `${signingInput}.${uint8ToBase64Url(new Uint8Array(signature))}`;

  const resp = await fetch(tokenUri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }).toString(),
  });
  if (!resp.ok) {
    throw new Error(`OAuth token exchange failed (${resp.status})`);
  }
  const data = (await resp.json()) as { access_token?: string; expires_in?: number };
  if (!data?.access_token) {
    throw new Error('OAuth token response missing access_token.');
  }

  cachedAccessToken = {
    token: data.access_token,
    expiresAt: now + Math.max(300, Number(data.expires_in || 3600)) * 1000,
    cacheKey,
  };
  return data.access_token;
}

async function fetchMetadataAccessToken(): Promise<string | null> {
  const now = Date.now();
  if (cachedAccessToken && cachedAccessToken.cacheKey === 'gcp_metadata' && now < cachedAccessToken.expiresAt - 60_000) {
    return cachedAccessToken.token;
  }
  try {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 1500) : null;
    const resp = await fetch(
      'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token',
      {
        headers: { 'Metadata-Flavor': 'Google' },
        signal: controller?.signal,
      }
    );
    if (timer) clearTimeout(timer);
    if (!resp.ok) return null;
    const data = (await resp.json()) as { access_token?: string; expires_in?: number };
    if (!data?.access_token) return null;
    cachedAccessToken = {
      token: data.access_token,
      expiresAt: now + Math.max(120, Number(data.expires_in || 300)) * 1000,
      cacheKey: 'gcp_metadata',
    };
    return data.access_token;
  } catch {
    return null;
  }
}

async function resolveFirestoreAccessToken(cfg: FirestoreSsvConfig): Promise<string | null> {
  if (cfg.serviceAccountJson && cfg.serviceAccountJson.trim().startsWith('{')) {
    const parsed = JSON.parse(cfg.serviceAccountJson) as ServiceAccountCredentials;
    if (parsed?.client_email && parsed?.private_key) {
      return mintServiceAccountAccessToken(parsed);
    }
  }
  if (cfg.allowGcpMetadata) {
    return fetchMetadataAccessToken();
  }
  return null;
}

export function sanitizeFirestoreDocId(raw: string, fallback = 'ssv_tx'): string {
  const clean = raw.trim().replace(/[^A-Za-z0-9_.-]/g, '_').slice(0, 140);
  if (!clean || clean === '.' || clean === '..') return fallback;
  return clean;
}

function toFsString(value: string) {
  return { stringValue: value };
}

function toFsInt(value: number) {
  return { integerValue: String(Math.trunc(value)) };
}

function toFsBool(value: boolean) {
  return { booleanValue: Boolean(value) };
}

/**
 * Atomically commits the verified SSV transaction to Firestore:
 * 1. Creates `admob_ssv_transactions/{transactionId}` with `exists: false` precondition.
 * 2. When `userId` is present, links immutable audit docs in:
 *    - `users/{uid}/ad_reward_verifications/{txDocId}` (walletPointsDelta=0, cashValueUsd=0)
 *    - `users/{uid}/reward_ledger/{ledgerId}` (points=0, verified_rewarded_ad, create-once)
 * 3. Increments `users/{uid}.ssvVerifiedAdCount` via `updateMask` + `updateTransforms`
 *    WITHOUT modifying `points`, `totalEarned`, `eligiblePoints`, or `approvedBalanceUSD`.
 */
export async function commitVerifiedAdMobSsvToFirestore(
  verified: VerifiedAdMobSsvPayload,
  cfg: FirestoreSsvConfig
): Promise<FirestoreSsvCommitResult> {
  if (!cfg.projectId) {
    return { synced: false, reason: 'Firebase projectId missing.' };
  }

  let accessToken: string | null = null;
  try {
    accessToken = await resolveFirestoreAccessToken(cfg);
  } catch (err: any) {
    return { synced: false, reason: err?.message || 'Service account authentication failed.' };
  }

  if (!accessToken) {
    return {
      synced: false,
      reason: 'Server Firestore credentials not configured (set FIREBASE_SERVICE_ACCOUNT_JSON or grant IAM roles/datastore.user).',
    };
  }

  const dbId = cfg.databaseId && cfg.databaseId.trim() ? cfg.databaseId.trim() : '(default)';
  const basePath = `projects/${cfg.projectId}/databases/${dbId}/documents`;
  const commitUrl = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${encodeURIComponent(
    dbId
  )}/documents:commit`;

  const ssvDocId = sanitizeFirestoreDocId(verified.transactionId);
  const txDocId = sanitizeFirestoreDocId(verified.nonce || `ssv_${verified.transactionId}`);
  const ledgerDocId = sanitizeFirestoreDocId(`ssv_${verified.transactionId}`);

  const writes: Array<Record<string, unknown>> = [
    {
      currentDocument: { exists: false },
      update: {
        name: `${basePath}/admob_ssv_transactions/${ssvDocId}`,
        fields: {
          transactionId: toFsString(verified.transactionId),
          nonce: toFsString(verified.nonce || verified.transactionId),
          uid: toFsString(verified.userId || ''),
          adNetwork: toFsString(verified.adNetwork),
          adUnit: toFsString(verified.adUnit),
          rewardItem: toFsString(verified.rewardItem),
          rewardAmount: toFsInt(verified.rewardAmount),
          timestampMs: toFsInt(verified.timestampMs),
          placement: toFsString(verified.placement),
          format: toFsString(verified.format),
          keyId: toFsInt(verified.keyId),
          ssvVerified: toFsBool(true),
          verifiedAt: toFsString(verified.verifiedAt),
        },
      },
    },
  ];

  if (verified.userId) {
    writes.push(
      {
        updateMask: {
          fieldPaths: [
            'uid',
            'txId',
            'transactionId',
            'format',
            'placement',
            'perkType',
            'perkAmount',
            'walletPointsDelta',
            'cashValueUsd',
            'sdkVerified',
            'ssvVerified',
            'ssvKeyId',
            'adNetwork',
            'adUnit',
            'rewardItem',
            'rewardAmount',
            'adStatus',
            'verifiedAt',
          ],
        },
        update: {
          name: `${basePath}/users/${verified.userId}/ad_reward_verifications/${txDocId}`,
          fields: {
            uid: toFsString(verified.userId),
            txId: toFsString(txDocId),
            transactionId: toFsString(verified.transactionId),
            format: toFsString(verified.format),
            placement: toFsString(verified.placement.slice(0, 100)),
            perkType: toFsString('in_app_perk'),
            perkAmount: toFsInt(1),
            walletPointsDelta: toFsInt(0),
            cashValueUsd: toFsInt(0),
            sdkVerified: toFsBool(true),
            ssvVerified: toFsBool(true),
            ssvKeyId: toFsInt(verified.keyId),
            adNetwork: toFsString(verified.adNetwork),
            adUnit: toFsString(verified.adUnit),
            rewardItem: toFsString(verified.rewardItem),
            rewardAmount: toFsInt(verified.rewardAmount),
            adStatus: toFsString('reward_earned'),
            verifiedAt: toFsString(verified.verifiedAt),
          },
        },
      },
      {
        currentDocument: { exists: false },
        update: {
          name: `${basePath}/users/${verified.userId}/reward_ledger/${ledgerDocId}`,
          fields: {
            txId: toFsString(ledgerDocId),
            transactionId: toFsString(verified.transactionId),
            uid: toFsString(verified.userId),
            points: toFsInt(0),
            reason: toFsString(`AdMob SSV Verified Perk (${verified.placement.slice(0, 80)})`),
            activityRef: toFsString(`admob_ssv_${verified.placement}`.slice(0, 100)),
            category: toFsString('verified_rewarded_ad'),
            sdkVerified: toFsBool(true),
            ssvVerified: toFsBool(true),
            adUnit: toFsString(verified.adUnit),
            status: toFsString('verified'),
            createdAt: toFsString(verified.verifiedAt),
          },
        },
      },
      {
        // Strictly update SSV tracking fields only; NEVER reset or touch points/totalEarned/USD fields
        updateMask: {
          fieldPaths: ['lastSsvVerifiedAt', 'lastSsvTransactionId'],
        },
        update: {
          name: `${basePath}/users/${verified.userId}`,
          fields: {
            lastSsvVerifiedAt: toFsString(verified.verifiedAt),
            lastSsvTransactionId: toFsString(verified.transactionId),
          },
        },
        updateTransforms: [
          {
            fieldPath: 'ssvVerifiedAdCount',
            increment: toFsInt(1),
          },
        ],
      }
    );
  }

  try {
    const resp = await fetch(commitUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ writes }),
    });

    if (resp.status === 409) {
      return { synced: true, duplicate: true };
    }
    if (!resp.ok) {
      const errText = await resp.text().catch(() => '');
      if (resp.status === 409 || errText.includes('ALREADY_EXISTS')) {
        return { synced: true, duplicate: true };
      }
      return {
        synced: false,
        reason: `Firestore commit returned HTTP ${resp.status}${errText ? `: ${errText.slice(0, 180)}` : ''}`,
      };
    }

    return { synced: true, duplicate: false };
  } catch (err: any) {
    return {
      synced: false,
      reason: err?.message || 'Unable to reach Firestore REST API.',
    };
  }
}

export async function lookupAdMobSsvTransactionInFirestore(
  transactionOrNonceId: string,
  cfg: FirestoreSsvConfig,
  ownerUid?: string
): Promise<Record<string, unknown> | null> {
  if (!cfg.projectId || !transactionOrNonceId) return null;
  let accessToken: string | null = null;
  try {
    accessToken = await resolveFirestoreAccessToken(cfg);
  } catch {
    return null;
  }
  if (!accessToken) return null;

  const dbId = cfg.databaseId && cfg.databaseId.trim() ? cfg.databaseId.trim() : '(default)';
  const docId = sanitizeFirestoreDocId(transactionOrNonceId);
  const dbBaseUrl = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${encodeURIComponent(dbId)}`;

  // 1. Direct lookup by authoritative Google transaction_id
  try {
    const resp = await fetch(`${dbBaseUrl}/documents/admob_ssv_transactions/${encodeURIComponent(docId)}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (resp.ok) {
      const data = (await resp.json()) as { fields?: Record<string, any> };
      if (data?.fields) return data.fields;
    }
  } catch {
    // Continue to nonce / owner lookup
  }

  // 2. Single-field equality query on admob_ssv_transactions.nonce (handles custom_data nonce lookups without KV)
  try {
    const queryResp = await fetch(`${dbBaseUrl}/documents:runQuery`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'admob_ssv_transactions' }],
          where: {
            fieldFilter: {
              field: { fieldPath: 'nonce' },
              op: 'EQUAL',
              value: { stringValue: transactionOrNonceId.trim() },
            },
          },
          limit: 1,
        },
      }),
    });
    if (queryResp.ok) {
      const rows = (await queryResp.json()) as Array<{ document?: { fields?: Record<string, any> } }>;
      const match = Array.isArray(rows) ? rows.find((r) => r?.document?.fields) : undefined;
      if (match?.document?.fields) return match.document.fields;
    }
  } catch {
    // Continue to owner subcollection check
  }

  // 3. Direct O(1) lookup under caller's verified subcollection only when SSV-verified
  if (ownerUid) {
    try {
      const userDocUrl = `${dbBaseUrl}/documents/users/${encodeURIComponent(
        sanitizeFirestoreDocId(ownerUid)
      )}/ad_reward_verifications/${encodeURIComponent(docId)}`;
      const userResp = await fetch(userDocUrl, {
        method: 'GET',
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (userResp.ok) {
        const data = (await userResp.json()) as { fields?: Record<string, any> };
        if (data?.fields?.ssvVerified?.booleanValue === true) {
          return data.fields;
        }
      }
    } catch {
      return null;
    }
  }

  return null;
}

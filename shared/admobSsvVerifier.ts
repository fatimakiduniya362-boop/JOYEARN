/**
 * Shared Google AdMob Server-Side Verification (SSV) Cryptographic Engine.
 *
 * Runtime-neutral TypeScript using Web Standard SubtleCrypto + Fetch so it runs
 * identically inside Node.js (>= 20 Express server) and Cloudflare Workers.
 *
 * Security guarantees:
 * - Only fetches Google's official AdMob key endpoint:
 *   https://www.gstatic.com/admob/reward/verifier-keys.json
 * - Validates ASN.1 DER ECDSA P-256 SHA-256 signatures against Google's key_id
 * - Validates canonical query parameter slice strictly before `&signature=`
 * - Validates and normalizes `transaction_id` for atomic replay protection
 */

export const ADMOB_VERIFIER_KEYS_URL = 'https://www.gstatic.com/admob/reward/verifier-keys.json';

export interface AdMobPublicKeyEntry {
  keyId: number;
  pem?: string;
  base64?: string;
}

export interface AdMobVerifierKeysResponse {
  keys: AdMobPublicKeyEntry[];
}

export type AdMobPublicKeyLookup = (
  keyId: number,
  forceRefresh?: boolean
) => Promise<AdMobPublicKeyEntry | null>;

export interface VerifiedAdMobSsvPayload {
  transactionId: string;
  adNetwork: string;
  adUnit: string;
  rewardAmount: number;
  rewardItem: string;
  timestampMs: number;
  userId: string | null;
  customData: string | null;
  nonce: string | null;
  placement: string;
  format: 'rewarded' | 'rewarded_interstitial';
  keyId: number;
  verifiedAt: string;
}

export interface VerifyAdMobSsvResult {
  ok: boolean;
  statusCode: 200 | 400 | 403 | 502;
  error?: string;
  payload?: VerifiedAdMobSsvPayload;
}

const TX_ID_REGEX = /^[A-Za-z0-9_.:-]{4,160}$/;
const UID_REGEX = /^[A-Za-z0-9_-]{4,128}$/;
const BASE64URL_REGEX = /^[A-Za-z0-9_-]+=*$/;
const KEY_ID_REGEX = /^\d{1,12}$/;
const TIMESTAMP_REGEX = /^\d{10,16}$/;

interface CachedKeyStore {
  byId: Map<number, AdMobPublicKeyEntry>;
  expiresAt: number;
  lastForcedRefreshAt: number;
}

const keyCache: CachedKeyStore = {
  byId: new Map(),
  expiresAt: 0,
  lastForcedRefreshAt: 0,
};

function parseCacheControlMaxAgeMs(cacheControlHeader: string | null): number {
  if (!cacheControlHeader) return 6 * 60 * 60 * 1000;
  const match = cacheControlHeader.match(/max-age=(\d+)/i);
  if (!match) return 6 * 60 * 60 * 1000;
  const seconds = Number(match[1]);
  if (!Number.isFinite(seconds) || seconds <= 0) return 5 * 60 * 1000;
  // Clamp between 5 minutes and 24 hours per Google key-rotation guidance
  return Math.max(5 * 60 * 1000, Math.min(24 * 60 * 60 * 1000, seconds * 1000));
}

export const fetchOfficialAdMobPublicKey: AdMobPublicKeyLookup = async (
  keyId: number,
  forceRefresh = false
): Promise<AdMobPublicKeyEntry | null> => {
  const now = Date.now();
  const canUseCache = !forceRefresh && keyCache.byId.size > 0 && now < keyCache.expiresAt;
  if (canUseCache) {
    const cached = keyCache.byId.get(keyId);
    if (cached) return cached;
  }

  // Throttle forced refreshes when an unknown keyId is supplied to at most once every 30s
  if (forceRefresh && now - keyCache.lastForcedRefreshAt < 30_000 && keyCache.byId.has(keyId)) {
    return keyCache.byId.get(keyId) || null;
  }
  if (forceRefresh && now - keyCache.lastForcedRefreshAt < 10_000 && keyCache.byId.size > 0) {
    return keyCache.byId.get(keyId) || null;
  }

  // SSRF Guard: fixed allowlisted Google URL only
  const parsedUrl = new URL(ADMOB_VERIFIER_KEYS_URL);
  if (
    parsedUrl.protocol !== 'https:' ||
    parsedUrl.hostname !== 'www.gstatic.com' ||
    parsedUrl.pathname !== '/admob/reward/verifier-keys.json'
  ) {
    throw new Error('Blocked disallowed key endpoint.');
  }

  if (forceRefresh) {
    keyCache.lastForcedRefreshAt = now;
  }

  const resp = await fetch(parsedUrl.toString(), {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!resp.ok) {
    if (keyCache.byId.has(keyId)) {
      return keyCache.byId.get(keyId) || null;
    }
    throw new Error(`Google verifier-keys endpoint responded with HTTP ${resp.status}`);
  }

  const body = (await resp.json()) as AdMobVerifierKeysResponse;
  if (!body || !Array.isArray(body.keys)) {
    throw new Error('Invalid verifier-keys.json payload from Google');
  }

  const nextMap = new Map<number, AdMobPublicKeyEntry>();
  for (const item of body.keys) {
    if (
      item &&
      typeof item.keyId === 'number' &&
      Number.isInteger(item.keyId) &&
      (typeof item.base64 === 'string' || typeof item.pem === 'string')
    ) {
      nextMap.set(item.keyId, item);
    }
  }
  keyCache.byId = nextMap;
  keyCache.expiresAt = now + parseCacheControlMaxAgeMs(resp.headers.get('cache-control'));

  return nextMap.get(keyId) || null;
};

export function base64ToUint8Array(base64OrUrl: string): Uint8Array {
  let b64 = base64OrUrl.trim().replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4 !== 0) {
    b64 += '=';
  }
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function pemToSpkiBytes(pem: string): Uint8Array {
  const clean = pem
    .replace(/-----BEGIN PUBLIC KEY-----/g, '')
    .replace(/-----END PUBLIC KEY-----/g, '')
    .replace(/\s+/g, '');
  return base64ToUint8Array(clean);
}

/**
 * Converts an ASN.1 DER ECDSA signature (`30 len 02 rLen r 02 sLen s`)
 * into a fixed 64-byte IEEE P1363 `(r || s)` signature expected by WebCrypto P-256.
 * Accepts already-64-byte IEEE P1363 input defensively as well.
 */
export function derEcdsaToP1363(sigBytes: Uint8Array): Uint8Array | null {
  if (sigBytes.length === 64 && sigBytes[0] !== 0x30) {
    return sigBytes;
  }
  if (sigBytes.length < 8 || sigBytes[0] !== 0x30) {
    return null;
  }

  let offset = 1;
  let seqLen = sigBytes[offset++];
  if (seqLen & 0x80) {
    const numLenBytes = seqLen & 0x7f;
    if (numLenBytes === 0 || numLenBytes > 2 || offset + numLenBytes > sigBytes.length) {
      return null;
    }
    seqLen = 0;
    for (let i = 0; i < numLenBytes; i++) {
      seqLen = (seqLen << 8) | sigBytes[offset++];
    }
  }
  if (offset + seqLen !== sigBytes.length) {
    return null;
  }

  if (sigBytes[offset++] !== 0x02) return null;
  const rLen = sigBytes[offset++];
  if (offset + rLen > sigBytes.length) return null;
  let r = sigBytes.subarray(offset, offset + rLen);
  offset += rLen;

  if (sigBytes[offset++] !== 0x02) return null;
  const sLen = sigBytes[offset++];
  if (offset + sLen !== sigBytes.length) return null;
  let s = sigBytes.subarray(offset, offset + sLen);

  while (r.length > 32 && r[0] === 0x00) r = r.subarray(1);
  while (s.length > 32 && s[0] === 0x00) s = s.subarray(1);
  if (r.length > 32 || s.length > 32) return null;

  const out = new Uint8Array(64);
  out.set(r, 32 - r.length);
  out.set(s, 64 - s.length);
  return out;
}

function safeDecodeQueryComponent(raw: string): string {
  try {
    return decodeURIComponent(raw.replace(/\+/g, '%20'));
  } catch {
    return raw;
  }
}

/**
 * Builds candidate UTF-8 signed query substrings strictly preceding `&signature=`.
 * Primary matches Google Tink's RewardedAdsVerifier (URL-decoded query values in
 * original query order); secondary matches raw encoded query substring if different.
 */
export function extractAdMobSignedPayloads(rawUrlOrQuery: string): {
  candidates: string[];
  queryString: string;
} | null {
  const qIdx = rawUrlOrQuery.indexOf('?');
  const queryString = qIdx >= 0 ? rawUrlOrQuery.slice(qIdx + 1) : rawUrlOrQuery;
  if (!queryString) return null;

  const sigIdx = queryString.indexOf('&signature=');
  const splitIdx =
    sigIdx >= 0
      ? sigIdx
      : queryString.startsWith('signature=')
      ? 0
      : -1;
  if (splitIdx <= 0) {
    return null;
  }

  const rawSignedSlice = queryString.slice(0, splitIdx);
  const decodedPairs = rawSignedSlice
    .split('&')
    .map((pair) => {
      const eq = pair.indexOf('=');
      if (eq < 0) return safeDecodeQueryComponent(pair);
      const k = safeDecodeQueryComponent(pair.slice(0, eq));
      const v = safeDecodeQueryComponent(pair.slice(eq + 1));
      return `${k}=${v}`;
    })
    .join('&');

  const candidates = decodedPairs === rawSignedSlice ? [decodedPairs] : [decodedPairs, rawSignedSlice];
  return { candidates, queryString };
}

export function parseCustomDataMetadata(
  customData: string | null,
  adUnit: string,
  txIdFallback: string
): {
  nonce: string | null;
  placement: string;
  format: 'rewarded' | 'rewarded_interstitial';
  uidFromCustomData: string | null;
} {
  let nonce: string | null = null;
  let placement = 'rewarded_ssv';
  let format: 'rewarded' | 'rewarded_interstitial' = adUnit.includes('5354046379')
    ? 'rewarded_interstitial'
    : 'rewarded';
  let uidFromCustomData: string | null = null;

  if (customData && customData.trim()) {
    const trimmed = customData.trim();
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      try {
        const obj = JSON.parse(trimmed);
        if (typeof obj.nonce === 'string' && TX_ID_REGEX.test(obj.nonce.trim())) {
          nonce = obj.nonce.trim();
        } else if (typeof obj.txId === 'string' && TX_ID_REGEX.test(obj.txId.trim())) {
          nonce = obj.txId.trim();
        }
        if (typeof obj.placement === 'string' && obj.placement.trim()) {
          placement = obj.placement.trim().slice(0, 80);
        }
        if (obj.format === 'rewarded_interstitial' || obj.format === 'rewarded') {
          format = obj.format;
        }
        if (typeof obj.uid === 'string' && UID_REGEX.test(obj.uid.trim())) {
          uidFromCustomData = obj.uid.trim();
        }
      } catch {
        // Ignore malformed JSON and treat raw custom_data as nonce below
      }
    }
    if (!nonce && TX_ID_REGEX.test(trimmed)) {
      nonce = trimmed;
      if (trimmed.includes('_ri_')) {
        format = 'rewarded_interstitial';
      }
      const prefix = trimmed.replace(/_ri_\d+.*$|_\d{10,}.*$/, '').slice(0, 64);
      if (prefix) placement = prefix;
    }
  }

  return {
    nonce: nonce || txIdFallback,
    placement,
    format,
    uidFromCustomData,
  };
}

export async function verifyAdMobSsvCallbackUrl(
  rawUrlOrQuery: string,
  options?: { keyLookup?: AdMobPublicKeyLookup }
): Promise<VerifyAdMobSsvResult> {
  const extracted = extractAdMobSignedPayloads(rawUrlOrQuery);
  if (!extracted) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Missing or malformed SSV query parameters before signature.',
    };
  }

  const params = new URLSearchParams(extracted.queryString);
  const signatureParam = (params.get('signature') || '').trim();
  const keyIdParam = (params.get('key_id') || '').trim();
  const transactionId = (params.get('transaction_id') || '').trim();
  const adNetwork = (params.get('ad_network') || '').trim();
  const adUnit = (params.get('ad_unit') || '').trim();
  const rewardAmountRaw = (params.get('reward_amount') || '').trim();
  const rewardItem = (params.get('reward_item') || '').trim();
  const timestampRaw = (params.get('timestamp') || '').trim();
  const userIdRaw = (params.get('user_id') || '').trim();
  const customDataRaw = params.get('custom_data');

  if (!signatureParam || !BASE64URL_REGEX.test(signatureParam)) {
    return { ok: false, statusCode: 400, error: 'Invalid or missing signature parameter.' };
  }
  if (!keyIdParam || !KEY_ID_REGEX.test(keyIdParam)) {
    return { ok: false, statusCode: 400, error: 'Invalid or missing key_id parameter.' };
  }
  if (!transactionId || !TX_ID_REGEX.test(transactionId)) {
    return { ok: false, statusCode: 400, error: 'Invalid or missing transaction_id parameter.' };
  }
  if (!adUnit || adUnit.length > 120) {
    return { ok: false, statusCode: 400, error: 'Invalid or missing ad_unit parameter.' };
  }
  if (!timestampRaw || !TIMESTAMP_REGEX.test(timestampRaw)) {
    return { ok: false, statusCode: 400, error: 'Invalid or missing timestamp parameter.' };
  }
  if (!adNetwork || adNetwork.length > 80 || !rewardItem || rewardItem.length > 120) {
    return { ok: false, statusCode: 400, error: 'Missing required ad_network or reward_item parameter.' };
  }

  const rewardAmount = Number(rewardAmountRaw);
  const keyId = Number(keyIdParam);
  const timestampMs = Number(timestampRaw);
  if (!Number.isFinite(rewardAmount) || rewardAmount <= 0 || !Number.isSafeInteger(keyId) || !Number.isFinite(timestampMs)) {
    return { ok: false, statusCode: 400, error: 'Invalid numeric SSV reward, key_id, or timestamp parameter.' };
  }

  let derBytes: Uint8Array;
  try {
    derBytes = base64ToUint8Array(signatureParam);
  } catch {
    return { ok: false, statusCode: 400, error: 'Malformed base64url signature.' };
  }
  const p1363Sig = derEcdsaToP1363(derBytes);
  if (!p1363Sig) {
    return { ok: false, statusCode: 403, error: 'Invalid ECDSA DER signature encoding.' };
  }

  const lookup = options?.keyLookup || fetchOfficialAdMobPublicKey;
  let keyEntry: AdMobPublicKeyEntry | null = null;
  try {
    keyEntry = await lookup(keyId, false);
    if (!keyEntry) {
      keyEntry = await lookup(keyId, true);
    }
  } catch (err: any) {
    return {
      ok: false,
      statusCode: 502,
      error: err?.message || 'Unable to retrieve Google AdMob public keys.',
    };
  }

  if (!keyEntry) {
    return { ok: false, statusCode: 403, error: `Unknown AdMob verifier key_id (${keyId}).` };
  }

  let spkiBytes: Uint8Array;
  try {
    if (typeof keyEntry.base64 === 'string' && keyEntry.base64.trim()) {
      spkiBytes = base64ToUint8Array(keyEntry.base64);
    } else if (typeof keyEntry.pem === 'string' && keyEntry.pem.trim()) {
      spkiBytes = pemToSpkiBytes(keyEntry.pem);
    } else {
      return { ok: false, statusCode: 403, error: 'Public key material unavailable for key_id.' };
    }
  } catch {
    return { ok: false, statusCode: 403, error: 'Invalid AdMob public key encoding.' };
  }

  try {
    const spkiBuffer = new Uint8Array(spkiBytes).buffer;
    const cryptoKey = await globalThis.crypto.subtle.importKey(
      'spki',
      spkiBuffer,
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['verify']
    );

    const encoder = new TextEncoder();
    let verified = false;
    const sigBuffer = new Uint8Array(p1363Sig).buffer;
    for (const candidate of extracted.candidates) {
      const msgBuffer = new Uint8Array(encoder.encode(candidate)).buffer;
      const valid = await globalThis.crypto.subtle.verify(
        { name: 'ECDSA', hash: 'SHA-256' },
        cryptoKey,
        sigBuffer,
        msgBuffer
      );
      if (valid) {
        verified = true;
        break;
      }
    }

    if (!verified) {
      return { ok: false, statusCode: 403, error: 'Invalid AdMob SSV ECDSA signature.' };
    }
  } catch (err: any) {
    return {
      ok: false,
      statusCode: 403,
      error: err?.message || 'Cryptographic SSV verification failed.',
    };
  }

  const cleanCustomData =
    typeof customDataRaw === 'string' && customDataRaw.trim().length > 0
      ? customDataRaw.trim().slice(0, 512)
      : null;
  const parsedCustom = parseCustomDataMetadata(cleanCustomData, adUnit, transactionId);
  const validUserId =
    userIdRaw && UID_REGEX.test(userIdRaw) && userIdRaw !== 'local' && userIdRaw !== 'guest'
      ? userIdRaw
      : parsedCustom.uidFromCustomData;

  return {
    ok: true,
    statusCode: 200,
    payload: {
      transactionId,
      adNetwork,
      adUnit,
      rewardAmount,
      rewardItem,
      timestampMs,
      userId: validUserId || null,
      customData: cleanCustomData,
      nonce: parsedCustom.nonce,
      placement: parsedCustom.placement,
      format: parsedCustom.format,
      keyId,
      verifiedAt: new Date().toISOString(),
    },
  };
}

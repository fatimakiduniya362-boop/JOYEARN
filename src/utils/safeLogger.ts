// ============================================================================
// 🔒 SAFE DIAGNOSTIC LOGGER (Zero Secret, Token, API Key, or PII Exposure)
// ============================================================================

export type JoyEarnLogDomain = 'Ads' | 'Camera' | 'Upload' | 'Wallet' | 'Security' | 'Auth' | 'Firestore' | 'Storage' | 'API';
export type JoyEarnLogLevel = 'info' | 'warn' | 'error';

const EMAIL_REGEX = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const BEARER_REGEX = /\bBearer\s+[A-Za-z0-9._~+/=-]+/gi;
const API_KEY_REGEX = /\b(?:AIza[0-9A-Za-z\-_]{20,}|sk-[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{16,})\b/g;
const ADMOB_ID_REGEX = /\bca-app-pub-\d{10,}~?\d*\b/g;
const ADMOB_UNIT_REGEX = /\bca-app-pub-\d{10,}\/\d{6,}\b/g;
const PHONE_REGEX = /\b(?:\+?\d{1,3}[\s-]?)?(?:\d[\s-]?){9,13}\b/g;

const USER_PATH_UID_REGEX = /(\busers\/)([A-Za-z0-9_-]{6,})/g;

const SENSITIVE_KEY_PATTERN =
  /secret|token|apikey|api_key|password|passwd|auth|bearer|credential|email|phone|account|iban|card|balance|usd|dollar|cash|pin|otp|signature|private|displayname|username|user_name|userid|user_uid|^uid$/i;

export function redactSensitiveText(input: string): string {
  return String(input || '')
    .replace(BEARER_REGEX, 'Bearer [REDACTED]')
    .replace(API_KEY_REGEX, '[REDACTED_KEY]')
    .replace(ADMOB_UNIT_REGEX, 'ca-app-pub-[REDACTED_UNIT]')
    .replace(ADMOB_ID_REGEX, 'ca-app-pub-[REDACTED_APP]')
    .replace(EMAIL_REGEX, '[REDACTED_EMAIL]')
    .replace(USER_PATH_UID_REGEX, '$1[REDACTED_UID]')
    .replace(PHONE_REGEX, (match) => (match.replace(/\D/g, '').length >= 10 ? '[REDACTED_NUMBER]' : match))
    .slice(0, 400);
}

const SAFE_PROJECT_ID_REGEX = /^[a-z][a-z0-9-]{4,29}$/;

export function sanitizeLogMeta(meta?: Record<string, unknown>): Record<string, unknown> | undefined {
  if (!meta || typeof meta !== 'object') return undefined;
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(meta)) {
    if (
      key === 'authState' &&
      (value === 'authenticated' || value === 'unauthenticated')
    ) {
      clean[key] = value;
      continue;
    }
    if (key === 'projectId' && typeof value === 'string' && SAFE_PROJECT_ID_REGEX.test(value)) {
      clean[key] = value;
      continue;
    }
    if (SENSITIVE_KEY_PATTERN.test(key)) {
      clean[key] = '[REDACTED]';
      continue;
    }
    if (typeof value === 'string') {
      clean[key] = redactSensitiveText(value);
    } else if (typeof value === 'number' || typeof value === 'boolean' || value === null) {
      clean[key] = value;
    } else if (Array.isArray(value)) {
      clean[key] = `[Array(${value.length})]`;
    } else if (value instanceof Error) {
      clean[key] = redactSensitiveText(value.message);
    } else if (typeof value === 'object') {
      clean[key] = '[Object]';
    }
  }
  return clean;
}

export function safeLog(
  domain: JoyEarnLogDomain,
  level: JoyEarnLogLevel,
  message: string,
  meta?: Record<string, unknown>
): void {
  const prefix = `[JoyEarn:${domain}]`;
  const cleanMsg = redactSensitiveText(message);
  const cleanMeta = sanitizeLogMeta(meta);

  if (level === 'error') {
    if (cleanMeta) console.error(prefix, cleanMsg, cleanMeta);
    else console.error(prefix, cleanMsg);
  } else if (level === 'warn') {
    if (cleanMeta) console.warn(prefix, cleanMsg, cleanMeta);
    else console.warn(prefix, cleanMsg);
  } else {
    if (cleanMeta) console.info(prefix, cleanMsg, cleanMeta);
    else console.info(prefix, cleanMsg);
  }
}

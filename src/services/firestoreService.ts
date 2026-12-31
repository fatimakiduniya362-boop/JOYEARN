/**
 * Firebase Firestore Service for JoyEarn
 * Handles cloud persistence for points, streaks, and withdrawal history
 * with automatic fallback to local device storage, 1-hour/10-min cache limits,
 * daily write quota protections, and batched writes.
 */

import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  doc,
  setDoc,
  getDoc,
  getDocFromServer,
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  runTransaction,
  writeBatch,
  Firestore
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { firebaseApp, auth, waitForAuthReady, getFreshFirebaseIdToken } from './googleAuth';
import { WithdrawalRequest, WithdrawalStatus } from '../types';
import { getConfiguredPointsPerDollar, WELCOME_BONUS_POINTS } from '../config/paymentConfig';
import { calculatePayoutFee } from './monthlyPoolService';
import { getLocalDateKey, getLocalMonthKey } from './learningStreakService';
import { redactSensitiveText, safeLog } from '../utils/safeLogger';
import {
  apiFetch,
  shouldUseCloudflareWalletForUid,
} from './platformApiService';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    hasUser: boolean;
    providerCount: number;
    providerInfo?: Array<{
      providerId?: string | null;
      email?: string | null;
    }>;
  };
}

export interface SafeFirestoreDiagContext {
  authState: 'authenticated' | 'unauthenticated';
  uidMatch: boolean | null;
  projectId: string;
  databaseId: string;
  path: string;
}

function extractUserIdFromPath(docPath?: string | null): string | null {
  if (!docPath) return null;
  const match = /^\/?users\/([^/]+)/.exec(docPath);
  return match ? match[1] : null;
}

function redactPathWithKnownUids(
  docPath: string | null | undefined,
  knownUids: Array<string | null | undefined>
): string {
  if (!docPath) return 'unknown';
  let scrubbed = docPath;
  for (const candidate of knownUids) {
    if (candidate && candidate.length > 0) {
      scrubbed = scrubbed.split(candidate).join('[REDACTED_UID]');
    }
  }
  return redactSensitiveText(scrubbed);
}

export function formatSafeFirestoreDiagContext(input: {
  currentAuthUid: string | null | undefined;
  targetUid?: string | null;
  docPath?: string | null;
}): SafeFirestoreDiagContext {
  const effectiveTargetUid = input.targetUid ?? extractUserIdFromPath(input.docPath);
  const hasAuth = typeof input.currentAuthUid === 'string' && input.currentAuthUid.length > 0;
  const hasTarget = typeof effectiveTargetUid === 'string' && effectiveTargetUid.length > 0;
  const uidMatch: boolean | null = hasAuth
    ? hasTarget
      ? input.currentAuthUid === effectiveTargetUid
      : null
    : hasTarget
      ? false
      : null;

  return {
    authState: hasAuth ? 'authenticated' : 'unauthenticated',
    uidMatch,
    projectId: firebaseConfig.projectId,
    databaseId: getConfiguredDatabaseId() || '(default)',
    path: redactPathWithKnownUids(input.docPath, [effectiveTargetUid, input.currentAuthUid]),
  };
}

export function buildSafeFirestoreDiagContext(
  targetUid?: string | null,
  docPath?: string | null
): SafeFirestoreDiagContext {
  return formatSafeFirestoreDiagContext({
    currentAuthUid: auth.currentUser?.uid ?? null,
    targetUid,
    docPath,
  });
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errMsg = redactSensitiveText(error instanceof Error ? error.message : String(error));
  const diag = buildSafeFirestoreDiagContext(null, path);
  const safePath = path ? diag.path : null;
  const currentUser = auth.currentUser;
  const info: FirestoreErrorInfo = {
    error: errMsg.slice(0, 260),
    operationType,
    path: safePath,
    authInfo: {
      userId: currentUser?.uid ? '[REDACTED_UID]' : null,
      email: currentUser?.email ? '[REDACTED_EMAIL]' : null,
      emailVerified: currentUser?.emailVerified ?? null,
      isAnonymous: currentUser?.isAnonymous ?? null,
      tenantId: currentUser?.tenantId ?? null,
      hasUser: Boolean(currentUser) || (typeof window !== 'undefined' && Boolean(localStorage.getItem('joyearn_stable_device_uid'))),
      providerCount: currentUser?.providerData?.length ?? (typeof window !== 'undefined' && localStorage.getItem('joyearn_stable_device_uid') ? 1 : 0),
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email ? '[REDACTED_EMAIL]' : null,
        })) || [],
    },
  };
  safeLog('Security', 'error', `Firestore ${operationType} failed on ${safePath || 'unknown'}`, {
    operationType,
    ...diag,
    error: info.error,
  });
  throw new Error(JSON.stringify(info));
}

type AtomicPointsTxHandler = (params: {
  uid: string;
  txId: string;
  pointsDelta: number;
  reason: string;
  activityRef: string;
  category?: any;
  sdkVerified?: boolean;
  adStatus?: string;
  adFormat?: 'rewarded' | 'rewarded_interstitial';
  email?: string | null;
  displayName?: string | null;
  streakDays?: number;
  isOfflineReplay?: boolean;
}) => Promise<{
  status: string;
  errorClassification?: FirestoreErrorClassification;
  errorCode?: string;
  requiresReauth?: boolean;
}>;

let registeredAtomicPointsTxHandler: AtomicPointsTxHandler | null = null;

export function registerAtomicPointsTxHandler(handler: AtomicPointsTxHandler): void {
  registeredAtomicPointsTxHandler = handler;
}
import {
  MIN_WITHDRAW_USD,
  MAX_WITHDRAW_USD_PER_REQUEST,
  MAX_WITHDRAWALS_PER_MONTH,
  MIN_ACCOUNT_AGE_DAYS,
  MIN_ACTIVE_DAYS_TO_WITHDRAW,
  PAYOUT_REVIEW_TEXT,
  POINTS_PER_DOLLAR,
  MIN_WITHDRAWAL_POINTS,
  MAX_WITHDRAWAL_POINTS,
  DAILY_MAX_POINTS,
  OWNER_PERCENT,
  USERS_PERCENT,
  RESERVE_PERCENT,
  MAX_POINT_VALUE_USD,
  PAYOUT_FEE_PERCENT,
  POOL_CARRY_OVER,
  MANDATORY_REWARDS_NOTICE,
  POOL_REVENUE_NOTICE,
} from '../config/paymentConfig';

export {
  MIN_WITHDRAW_USD,
  MAX_WITHDRAW_USD_PER_REQUEST,
  MAX_WITHDRAWALS_PER_MONTH,
  MIN_ACCOUNT_AGE_DAYS,
  MIN_ACTIVE_DAYS_TO_WITHDRAW,
  PAYOUT_REVIEW_TEXT,
  POINTS_PER_DOLLAR,
  WELCOME_BONUS_POINTS,
  MIN_WITHDRAWAL_POINTS,
  MAX_WITHDRAWAL_POINTS,
  DAILY_MAX_POINTS,
  OWNER_PERCENT,
  USERS_PERCENT,
  RESERVE_PERCENT,
  MAX_POINT_VALUE_USD,
  PAYOUT_FEE_PERCENT,
  POOL_CARRY_OVER,
  MANDATORY_REWARDS_NOTICE,
  POOL_REVENUE_NOTICE,
};


// ============================================================================
// ⚙️ EDITABLE CONSTANTS (FREE PLAN & CACHING LIMITS)
// ============================================================================
export const MAX_WRITES_PER_USER_PER_DAY = 40; // Max allowed Firestore writes per user per day

// Cache Time-To-Live (TTL) limits (No onSnapshot, strictly one-time reads + cache)
export const SPONSOR_ADS_CACHE_TTL = 60 * 60 * 1000; // 1 hour for sponsor ads
export const POOL_CONFIG_CACHE_TTL = 60 * 60 * 1000; // 1 hour for monthly pool and config
export const LEADERBOARD_CACHE_TTL = 60 * 60 * 1000; // 1 hour for leaderboard / top lists
export const USER_WALLET_CACHE_TTL = 10 * 60 * 1000; // 10 minutes for user's own wallet
export const USER_TASKS_CACHE_TTL = 10 * 60 * 1000;  // 10 minutes for user's completed tasks

let firestoreInstance: Firestore | null = null;

let connectionTestRun = false;
let connectionTestInFlight: Promise<{
  online: boolean;
  reason?: string;
  code?: string;
}> | null = null;
let lastConnectionTestResult: {
  online: boolean;
  reason?: string;
  code?: string;
  checkedAt: number;
} | null = null;
const CONNECTION_HEALTHY_CACHE_TTL_MS = 30_000;

let firestoreServiceBlockedUntil = 0;
let firestoreServiceFailureCount = 0;
let firestoreServiceFailureReason: string | null = null;
let firestoreServiceLastWarnedAt = 0;

function getOrInitFirebaseApp() {
  return firebaseApp;
}

export function getConfiguredDatabaseId(): string | undefined {
  const configured = (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId;
  if (typeof configured === 'string' && configured.trim().length > 0) {
    return configured.trim();
  }
  return undefined;
}

export function isServiceLevelFirestoreUnavailable(err: any): boolean {
  if (!err) return false;
  const code = String(err?.code || '').toLowerCase();
  const msg = String(err?.message || err || '').toLowerCase();
  // Explicit security-rules / document-level authorization denials are NEVER service outages,
  // even when the SDK/transport error includes the firestore.googleapis.com endpoint URL.
  if (
    msg.includes('missing or insufficient permissions') ||
    msg.includes('insufficient permissions')
  ) {
    return false;
  }
  const hasExplicitServiceOutageMsg =
    msg.includes('permission denied on the service') ||
    msg.includes('has not been used in project') ||
    msg.includes('service_disabled') ||
    msg.includes('api_not_activated') ||
    (msg.includes('firestore.googleapis.com') &&
      (msg.includes('disabled') ||
        msg.includes('not been used') ||
        msg.includes('not activated') ||
        msg.includes('service_disabled') ||
        msg.includes('api_not_activated'))) ||
    (/\bdatabase\b(?!s\/)/i.test(msg) &&
      (msg.includes('not found') || msg.includes('does not exist') || code === 'not-found'));
  return hasExplicitServiceOutageMsg;
}

export function markFirestoreServiceUnavailable(
  errOrReason?: unknown,
  source: string = 'firestore',
  diagContext?: { targetUid?: string | null; path?: string | null }
): { blockedUntil: number; failureCount: number; reason: string } {
  // Never let a rules permission-denied or unauthenticated error (object OR string)
  // trip the service outage circuit breaker.
  const isAuthErr =
    errOrReason != null &&
    !isServiceLevelFirestoreUnavailable(errOrReason) &&
    (typeof errOrReason === 'string'
      ? isPermissionOrAuthError({ message: errOrReason })
      : isPermissionOrAuthError(errOrReason));
  if (isAuthErr) {
    const diag = buildSafeFirestoreDiagContext(diagContext?.targetUid, diagContext?.path);
    const normalizedErr =
      typeof errOrReason === 'string' ? { message: errOrReason } : errOrReason;
    safeLog('Security', 'warn', 'Ignored authorization error in service circuit breaker', {
      source,
      classification: classifyFirestoreError(normalizedErr),
      ...diag,
    });
    return {
      blockedUntil: firestoreServiceBlockedUntil,
      failureCount: firestoreServiceFailureCount,
      reason: firestoreServiceFailureReason || 'Authorization error — service circuit breaker not opened.',
    };
  }

  firestoreServiceFailureCount = Math.min(10, firestoreServiceFailureCount + 1);
  const backoffMs = Math.min(
    300_000,
    30_000 * Math.pow(2, Math.min(4, firestoreServiceFailureCount - 1))
  );
  firestoreServiceBlockedUntil = Date.now() + backoffMs;
  const rawMsg =
    errOrReason instanceof Error
      ? errOrReason.message
      : typeof errOrReason === 'string'
        ? errOrReason
        : 'Cloud Firestore service unavailable';
  const reason = rawMsg.toLowerCase().includes('permission denied on the service')
    ? `Cloud Firestore API/database is unavailable or disabled on project "${firebaseConfig.projectId}" (PERMISSION_DENIED on firestore.googleapis.com).`
    : rawMsg.slice(0, 240);
  firestoreServiceFailureReason = reason;
  lastConnectionTestResult = {
    online: false,
    code: 'service-unavailable',
    reason,
    checkedAt: Date.now(),
  };

  const now = Date.now();
  if (now - firestoreServiceLastWarnedAt >= 60_000) {
    firestoreServiceLastWarnedAt = now;
    const diag = buildSafeFirestoreDiagContext(diagContext?.targetUid, diagContext?.path);
    safeLog('Security', 'warn', 'Firestore service circuit breaker opened after cloud error', {
      source,
      ...diag,
      failureCount: firestoreServiceFailureCount,
      retryInSec: Math.round(backoffMs * 0.001),
    });
  }

  return {
    blockedUntil: firestoreServiceBlockedUntil,
    failureCount: firestoreServiceFailureCount,
    reason,
  };
}

export function clearFirestoreServiceUnavailable(): void {
  firestoreServiceBlockedUntil = 0;
  firestoreServiceFailureCount = 0;
  firestoreServiceFailureReason = null;
}

export function isFirestoreServiceUnavailableBlocked(): boolean {
  return Date.now() < firestoreServiceBlockedUntil;
}

export function getFirestoreServiceAvailabilityState(): {
  blocked: boolean;
  blockedUntil: number;
  failureCount: number;
  reason: string | null;
} {
  return {
    blocked: isFirestoreServiceUnavailableBlocked(),
    blockedUntil: firestoreServiceBlockedUntil,
    failureCount: firestoreServiceFailureCount,
    reason: firestoreServiceFailureReason,
  };
}

export function resetFirestoreCircuitBreakerForTests(): void {
  clearFirestoreServiceUnavailable();
  lastConnectionTestResult = null;
  connectionTestInFlight = null;
  firestoreServiceLastWarnedAt = 0;
}

export type FirestoreErrorClassification =
  | 'service_unavailable'
  | 'permission_denied'
  | 'unauthenticated'
  | 'quota_exceeded'
  | 'offline'
  | 'transient_error';

export function isPermissionOrAuthError(err: any): boolean {
  if (!err) return false;
  const code = String(err?.code || '').toLowerCase();
  const msg = String(err?.message || '').toLowerCase();
  return (
    code === 'permission-denied' ||
    code === 'unauthenticated' ||
    msg.includes('permission-denied') ||
    msg.includes('permission_denied') ||
    msg.includes('missing or insufficient permissions') ||
    msg.includes('unauthenticated')
  );
}

export type FirestoreErrorCategory =
  | 'authorization'
  | 'service_unavailable'
  | 'quota_exceeded'
  | 'transient';

export function getFirestoreErrorCategory(
  classification: FirestoreErrorClassification
): FirestoreErrorCategory {
  if (classification === 'permission_denied' || classification === 'unauthenticated') {
    return 'authorization';
  }
  if (classification === 'service_unavailable' || classification === 'offline') {
    return 'service_unavailable';
  }
  if (classification === 'quota_exceeded') {
    return 'quota_exceeded';
  }
  return 'transient';
}

export function classifyFirestoreError(err: any): FirestoreErrorClassification {
  if (!err) return 'transient_error';
  if (isServiceLevelFirestoreUnavailable(err)) {
    return 'service_unavailable';
  }
  const code = String(err?.code || '').toLowerCase();
  const msg = String(err?.message || err || '').toLowerCase();
  if (
    code === 'permission-denied' ||
    msg.includes('permission-denied') ||
    msg.includes('permission_denied') ||
    msg.includes('missing or insufficient permissions')
  ) {
    return 'permission_denied';
  }
  if (code === 'unauthenticated' || msg.includes('unauthenticated')) {
    return 'unauthenticated';
  }
  if (isQuotaOrResourceExhausted(err)) {
    return 'quota_exceeded';
  }
  if (
    code === 'unavailable' ||
    msg.includes('the client is offline') ||
    msg === 'connectivity_timeout'
  ) {
    return 'offline';
  }
  return 'transient_error';
}

async function ensureAuthenticatedFirestoreUser(userId?: string | null): Promise<boolean> {
  if (
    !userId ||
    userId === 'guest' ||
    userId === 'device_user' ||
    userId === 'local' ||
    userId.startsWith('joy_')
  ) {
    return false;
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }
  const user = auth.currentUser?.uid === userId
    ? auth.currentUser
    : await waitForAuthReady().catch(() => auth.currentUser);
  if (!user || user.uid !== userId) {
    return false;
  }
  const token = await getFreshFirebaseIdToken(false).catch(() => null);
  return Boolean(token);
}

export function getFirestoreDB(): Firestore | null {
  if (firestoreInstance) return firestoreInstance;
  try {
    const app = getOrInitFirebaseApp();
    const databaseId = getConfiguredDatabaseId();
    const hasIndexedDB = typeof window !== 'undefined' && typeof indexedDB !== 'undefined';

    try {
      // Auto-detect long polling prevents WebChannel offline errors inside iframes,
      // Android WebViews, and restrictive mobile networks while keeping persistent cache.
      const settings = hasIndexedDB
        ? {
            experimentalAutoDetectLongPolling: true,
            localCache: persistentLocalCache({
              tabManager: persistentMultipleTabManager(),
            }),
          }
        : {
            experimentalAutoDetectLongPolling: true,
          };

      firestoreInstance = databaseId
        ? initializeFirestore(app, settings, databaseId)
        : initializeFirestore(app, settings);
    } catch {
      // If Firestore was already initialized in this JS context, reuse existing instance
      firestoreInstance = databaseId ? getFirestore(app, databaseId) : getFirestore(app);
    }

    if (!connectionTestRun && typeof window !== 'undefined') {
      connectionTestRun = true;
      void testFirestoreConnection();
    }
    return firestoreInstance;
  } catch (err) {
    safeLog('Security', 'warn', 'Firestore initialization warning (using local fallback)');
    return null;
  }
}

/**
 * Deprecated: Firebase Storage has been removed. All media uploads use private
 * Cloudflare R2 via `/api/v1/media/upload` and `/api/v1/uploads/*`.
 */
export function getFirebaseStorage(): null {
  return null;
}

/**
 * Verifies real server connectivity to Firestore using getDocFromServer.
 * Uses single-flight deduplication, healthy TTL caching, and a service-level circuit breaker
 * so transient outages or disabled cloud APIs never spam repeated RPC failures.
 */
export async function testFirestoreConnection(options?: { force?: boolean }): Promise<{
  online: boolean;
  reason?: string;
  code?: string;
}> {
  connectionTestRun = true;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { online: false, code: 'device-offline', reason: 'Device is offline.' };
  }

  if (!options?.force) {
    if (isFirestoreServiceUnavailableBlocked()) {
      return {
        online: false,
        code: 'service-unavailable',
        reason:
          firestoreServiceFailureReason ||
          `Cloud Firestore API/database is unavailable or disabled on project "${firebaseConfig.projectId}".`,
      };
    }
    if (
      lastConnectionTestResult &&
      lastConnectionTestResult.online &&
      Date.now() - lastConnectionTestResult.checkedAt < CONNECTION_HEALTHY_CACHE_TTL_MS
    ) {
      return { online: true };
    }
  }

  if (connectionTestInFlight) {
    return connectionTestInFlight;
  }

  const db = firestoreInstance || getFirestoreDB();
  if (!db) {
    return { online: false, code: 'not-initialized', reason: 'Firestore is not initialized.' };
  }

  connectionTestInFlight = (async () => {
    try {
      await Promise.race([
        getDocFromServer(doc(db, 'test', 'connection')),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('connectivity_timeout')), 8000)
        ),
      ]);
      clearFirestoreServiceUnavailable();
      lastConnectionTestResult = { online: true, checkedAt: Date.now() };
      return { online: true };
    } catch (error: any) {
      const code = String(error?.code || '');
      const msg = error instanceof Error ? error.message : String(error);
      if (isServiceLevelFirestoreUnavailable(error)) {
        const opened = markFirestoreServiceUnavailable(error, 'testFirestoreConnection', {
          path: 'test/connection',
        });
        return { online: false, code: code || 'service-unavailable', reason: opened.reason };
      }
      if (code === 'permission-denied' || code === 'unauthenticated') {
        const res = {
          online: false,
          code,
          reason: msg,
        };
        lastConnectionTestResult = { ...res, checkedAt: Date.now() };
        safeLog('Security', 'warn', 'Firestore server check denied by authorization rules', {
          code,
          errorCategory: 'authorization',
          ...buildSafeFirestoreDiagContext(null, 'test/connection'),
        });
        return res;
      }
      if (code === 'not-found') {
        const opened = markFirestoreServiceUnavailable(
          `Firestore database "${getConfiguredDatabaseId() || '(default)'}" was not found for project "${firebaseConfig.projectId}".`,
          'testFirestoreConnection',
          { path: 'test/connection' }
        );
        return { online: false, code: 'not-found', reason: opened.reason };
      }
      if (msg.includes('the client is offline') || code === 'unavailable' || msg === 'connectivity_timeout') {
        safeLog('Security', 'info', 'Firestore connectivity check offline/unavailable; using local cache until cloud channel is reachable');
        const res = { online: false, code: code || 'unavailable', reason: msg };
        lastConnectionTestResult = { ...res, checkedAt: Date.now() };
        return res;
      }
      const res = { online: false, code: code || 'unknown', reason: msg };
      lastConnectionTestResult = { ...res, checkedAt: Date.now() };
      return res;
    } finally {
      connectionTestInFlight = null;
    }
  })();

  return connectionTestInFlight;
}

/**
 * Notifies the UI and user when Firestore encounters rate limits or quota exhaustion.
 */
export function notifyServerBusy() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('joyearn_server_busy', {
        detail: {
          message: 'The server is busy right now. Your progress is saved on your device and will sync later.',
        },
      })
    );
  }
}

/**
 * Helper to check if a Firestore error is related to quota or resource exhaustion
 */
export function isQuotaOrResourceExhausted(err: any): boolean {
  if (!err) return false;
  const code = String(err.code || '');
  const msg = String(err.message || '').toLowerCase();
  return (
    code === 'resource-exhausted' ||
    code === '8' ||
    err.status === 429 ||
    msg.includes('resource-exhausted') ||
    msg.includes('quota') ||
    msg.includes('rate limit') ||
    msg.includes('exceeded')
  );
}

/**
 * Tracks daily Firestore write quota per user to remain strictly on free tier
 */
export function getDailyWriteCount(userId: string): number {
  const today = getLocalDateKey();
  const key = `joyearn_writes_${userId || 'guest'}_${today}`;
  try {
    return parseInt(localStorage.getItem(key) || '0', 10);
  } catch {
    return 0;
  }
}

export function incrementDailyWriteCount(userId: string): number {
  const today = getLocalDateKey();
  const key = `joyearn_writes_${userId || 'guest'}_${today}`;
  try {
    const current = parseInt(localStorage.getItem(key) || '0', 10);
    const next = current + 1;
    localStorage.setItem(key, String(next));
    return next;
  } catch {
    return 1;
  }
}

export function canPerformFirestoreWrite(userId: string): boolean {
  return getDailyWriteCount(userId) < MAX_WRITES_PER_USER_PER_DAY;
}

/**
 * Local offline queue for pending writes when offline or quota is temporarily exhausted
 */
export interface OfflineQueuedWrite {
  type: string;
  payload: any;
  timestamp: number;
  retryCount?: number;
  lastErrorCode?: string;
  requiresReauth?: boolean;
  nextRetryAt?: number;
}

let flushQueueInFlight: Promise<{ synced: number; remaining: number }> | null = null;

export function queueWriteLocally(action: OfflineQueuedWrite): void {
  try {
    const queue = JSON.parse(localStorage.getItem('joyearn_pending_write_queue') || '[]');
    const safeQueue = Array.isArray(queue) ? queue : [];
    let filtered = safeQueue;
    if (
      action.type === 'syncUserData' ||
      action.type === 'syncLearningStreak' ||
      action.type === 'syncNotificationPreferences'
    ) {
      filtered = safeQueue.filter((q: any) => !(q.type === action.type && q.payload?.uid === action.payload?.uid));
    } else if (action.type === 'atomicPointsTx' && action.payload?.txId) {
      filtered = safeQueue.filter(
        (q: any) => !(q.type === 'atomicPointsTx' && q.payload?.uid === action.payload?.uid && q.payload?.txId === action.payload?.txId)
      );
    }
    filtered.push(action);
    localStorage.setItem('joyearn_pending_write_queue', JSON.stringify(filtered.slice(-50)));
  } catch {}
}

export function getPendingWriteQueueCount(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const queue = JSON.parse(localStorage.getItem('joyearn_pending_write_queue') || '[]');
    return Array.isArray(queue) ? queue.length : 0;
  } catch {
    return 0;
  }
}

function computeNextRetryTimestamp(retryCount: number): number {
  const backoffMs = Math.min(300_000, 15_000 * Math.pow(2, Math.min(4, Math.max(0, retryCount))));
  return Date.now() + backoffMs;
}

/**
 * Safely flushes queued offline writes to Firestore when connectivity returns.
 * Uses single-flight locking, circuit-breaker gating, and exponential backoff.
 * Never processes offline withdrawals (withdrawals strictly require live server verification).
 */
async function probeUserFirestoreReadPermission(
  db: Firestore,
  uid: string
): Promise<'granted' | 'denied' | 'unauthenticated' | 'service_unavailable' | 'offline'> {
  try {
    await getFreshFirebaseIdToken(true).catch(() => null);
    await getDocFromServer(doc(db, 'users', uid));
    clearFirestoreServiceUnavailable();
    return 'granted';
  } catch (err: any) {
    const cls = classifyFirestoreError(err);
    if (cls === 'service_unavailable') {
      markFirestoreServiceUnavailable(err, 'probeUserFirestoreReadPermission');
      return 'service_unavailable';
    }
    if (cls === 'permission_denied') {
      return 'denied';
    }
    if (cls === 'unauthenticated') {
      return 'unauthenticated';
    }
    return 'offline';
  }
}

export async function flushOfflineWriteQueue(options?: {
  respectBackoff?: boolean;
  forcePermissionRetry?: boolean;
  permissionProbe?: (uid: string) => Promise<'granted' | 'denied' | 'unauthenticated' | 'service_unavailable' | 'offline'>;
}): Promise<{ synced: number; remaining: number }> {
  if (typeof window === 'undefined') return { synced: 0, remaining: 0 };
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { synced: 0, remaining: getPendingWriteQueueCount() };
  }
  if (isFirestoreServiceUnavailableBlocked()) {
    return { synced: 0, remaining: getPendingWriteQueueCount() };
  }
  if (flushQueueInFlight) {
    return flushQueueInFlight;
  }

  const db = getFirestoreDB();
  if (!db) return { synced: 0, remaining: getPendingWriteQueueCount() };

  flushQueueInFlight = (async () => {
    let queue: OfflineQueuedWrite[] = [];
    try {
      queue = JSON.parse(localStorage.getItem('joyearn_pending_write_queue') || '[]');
    } catch {
      return { synced: 0, remaining: 0 };
    }
    if (!Array.isArray(queue) || queue.length === 0) return { synced: 0, remaining: 0 };

    const remaining: OfflineQueuedWrite[] = [];
    const reconciledUids = new Set<string>();
    const reconciledTxIds: string[] = [];
    const permissionProbeByUid = new Map<
      string,
      'granted' | 'denied' | 'unauthenticated' | 'service_unavailable' | 'offline'
    >();
    let synced = 0;
    let circuitOpenedMidBatch = false;

    for (const item of queue) {
      if (circuitOpenedMidBatch || isFirestoreServiceUnavailableBlocked()) {
        remaining.push(item);
        continue;
      }

      const targetUid = item.payload?.uid || item.payload?.userId;
      const isReauthBlocked = Boolean(
        item.requiresReauth ||
          item.payload?.requiresReauth ||
          item.lastErrorCode === 'permission-denied' ||
          item.lastErrorCode === 'unauthenticated'
      );
      const retries = typeof item.retryCount === 'number' ? item.retryCount : 0;

      // Respect per-item exponential backoff during background/periodic flushes
      if (
        options?.respectBackoff &&
        typeof item.nextRetryAt === 'number' &&
        Date.now() < item.nextRetryAt
      ) {
        remaining.push(item);
        continue;
      }

      // Stop blind permission-denied loops without an active matching Firebase Auth session
      if ((isReauthBlocked || retries >= 3) && !(await ensureAuthenticatedFirestoreUser(targetUid))) {
        remaining.push(item);
        continue;
      }

      // For items previously blocked by permission-denied/unauthenticated, verify permission is actually restored before replaying writes
      if (isReauthBlocked && targetUid && !options?.forcePermissionRetry) {
        let probeStatus = permissionProbeByUid.get(targetUid);
        if (!probeStatus) {
          probeStatus = options?.permissionProbe
            ? await options.permissionProbe(targetUid)
            : await probeUserFirestoreReadPermission(db, targetUid);
          permissionProbeByUid.set(targetUid, probeStatus);
        }
        if (probeStatus === 'service_unavailable') {
          circuitOpenedMidBatch = true;
          remaining.push({
            ...item,
            lastErrorCode: 'service-unavailable',
            nextRetryAt: computeNextRetryTimestamp(retries),
          });
          continue;
        }
        if (probeStatus !== 'granted') {
          const isAuthBlocked = probeStatus === 'denied' || probeStatus === 'unauthenticated';
          remaining.push({
            ...item,
            lastErrorCode:
              probeStatus === 'denied'
                ? 'permission-denied'
                : probeStatus === 'unauthenticated'
                  ? 'unauthenticated'
                  : item.lastErrorCode,
            requiresReauth: isAuthBlocked ? true : item.requiresReauth,
            nextRetryAt: computeNextRetryTimestamp(retries),
          });
          continue;
        }
      }

      try {
        if (item.type === 'syncUserData' && item.payload?.uid) {
          if (!(await ensureAuthenticatedFirestoreUser(item.payload.uid))) {
            remaining.push(item);
            continue;
          }
          const ok = await syncUserDataToCloud(item.payload.uid, item.payload.data || {});
          if (ok) synced++;
          else {
            remaining.push({
              ...item,
              retryCount: retries + 1,
              nextRetryAt: computeNextRetryTimestamp(retries),
            });
            if (isFirestoreServiceUnavailableBlocked()) {
              circuitOpenedMidBatch = true;
            }
          }
        } else if (item.type === 'recordTask' && item.payload?.userId && item.payload?.taskId) {
          if (!(await ensureAuthenticatedFirestoreUser(item.payload.userId))) {
            if (item.payload.userId !== 'guest' && item.payload.userId !== 'device_user') {
              remaining.push(item);
            }
            continue;
          }
          const taskRecordId = `${item.payload.taskId}_${item.payload.dateStr}`;
          const taskRef = doc(db, 'users', item.payload.userId, 'completed_tasks', taskRecordId);
          await setDoc(taskRef, {
            userId: item.payload.userId,
            taskId: item.payload.taskId,
            date: item.payload.dateStr,
            completedAt: new Date(item.timestamp || Date.now()).toISOString(),
          });
          clearFirestoreServiceUnavailable();
          synced++;
        } else if (item.type === 'recordDailySummary' && item.payload?.userId && item.payload?.dateStr) {
          if (!(await ensureAuthenticatedFirestoreUser(item.payload.userId))) {
            if (item.payload.userId !== 'guest' && item.payload.userId !== 'device_user') {
              remaining.push(item);
            }
            continue;
          }
          const summaryDocRef = doc(db, 'users', item.payload.userId, 'daily_summaries', item.payload.dateStr);
          await setDoc(
            summaryDocRef,
            {
              userId: item.payload.userId,
              date: item.payload.dateStr,
              completedTasks: Array.isArray(item.payload.completedTasks) ? item.payload.completedTasks : [],
              is100Percent: Boolean(item.payload.is100Percent),
              points: typeof item.payload.points === 'number' ? item.payload.points : 0,
              updatedAt: new Date(item.timestamp || Date.now()).toISOString(),
            },
            { merge: true }
          );
          clearFirestoreServiceUnavailable();
          synced++;
        } else if (item.type === 'claimWelcomeBonus' && item.payload?.uid) {
          if (!(await ensureAuthenticatedFirestoreUser(item.payload.uid))) {
            remaining.push(item);
            continue;
          }
          await claimWelcomeBonusInFirestore(item.payload.uid, item.payload.email || null, item.payload.displayName || null);
          synced++;
        } else if (item.type === 'syncLearningStreak' && item.payload?.uid) {
          if (!(await ensureAuthenticatedFirestoreUser(item.payload.uid))) {
            remaining.push(item);
            continue;
          }
          const streakRef = doc(db, 'users', item.payload.uid, 'learning_streak', 'state');
          const existingSnap = await getDoc(streakRef);
          const existingData = existingSnap.exists() ? existingSnap.data() : {};
          const cloudDates: string[] = Array.isArray(existingData.completedDates) ? existingData.completedDates : [];
          const queuedDates: string[] = Array.isArray(item.payload.completedDates) ? item.payload.completedDates : [];
          const mergedDates = Array.from(new Set([...cloudDates, ...queuedDates])).sort();
          const cloudBest = typeof existingData.bestStreak === 'number' ? existingData.bestStreak : 0;
          const queuedBest = typeof item.payload.bestStreak === 'number' ? item.payload.bestStreak : 0;
          const cloudMilestones: number[] = Array.isArray(existingData.claimedMilestones) ? existingData.claimedMilestones : [];
          const queuedMilestones: number[] = Array.isArray(item.payload.claimedMilestones) ? item.payload.claimedMilestones : [];
          const mergedMilestones = Array.from(new Set([...cloudMilestones, ...queuedMilestones])).sort((a, b) => a - b);

          await setDoc(
            streakRef,
            {
              uid: item.payload.uid,
              completedDates: mergedDates,
              bestStreak: Math.max(cloudBest, queuedBest),
              claimedMilestones: mergedMilestones,
              lastCompletedDate: mergedDates.length > 0 ? mergedDates[mergedDates.length - 1] : null,
              lastActivityLabel: item.payload.lastActivityLabel || existingData.lastActivityLabel || 'Daily Learning',
              updatedAt: new Date().toISOString(),
            },
            { merge: true }
          );
          clearFirestoreServiceUnavailable();
          synced++;
        } else if (item.type === 'syncNotificationPreferences' && item.payload?.uid && item.payload?.prefs) {
          if (!(await ensureAuthenticatedFirestoreUser(item.payload.uid))) {
            remaining.push(item);
            continue;
          }
          const prefRef = doc(db, 'users', item.payload.uid, 'notification_settings', 'preferences');
          await setDoc(
            prefRef,
            {
              ...item.payload.prefs,
              uid: item.payload.uid,
              updatedAt: item.payload.prefs.updatedAt || new Date().toISOString(),
            },
            { merge: true }
          );
          clearFirestoreServiceUnavailable();
          synced++;
        } else if (item.type === 'atomicPointsTx' && item.payload?.uid && item.payload?.txId) {
          if (!registeredAtomicPointsTxHandler) {
            remaining.push(item);
            continue;
          }
          const res = await registeredAtomicPointsTxHandler({
            uid: item.payload.uid,
            txId: item.payload.txId,
            pointsDelta: item.payload.pointsDelta,
            reason: item.payload.reason || 'Offline reward sync',
            activityRef: item.payload.activityRef || 'offline_sync',
            category: item.payload.category,
            sdkVerified: item.payload.sdkVerified,
            adStatus: item.payload.adStatus,
            adFormat: item.payload.adFormat,
            email: item.payload.email || null,
            displayName: item.payload.displayName || null,
            streakDays: item.payload.streakDays,
            isOfflineReplay: true,
          });
          if (res.status === 'committed' || res.status === 'duplicate' || res.status === 'rejected') {
            synced++;
            if (res.status === 'committed' || res.status === 'duplicate') {
              reconciledUids.add(item.payload.uid);
              reconciledTxIds.push(item.payload.txId);
            }
          } else if (res.status === 'queued_offline') {
            const isServiceErr =
              res.errorClassification === 'service_unavailable' ||
              (!res.errorClassification && isFirestoreServiceUnavailableBlocked());
            const isPermDenied =
              res.errorClassification === 'permission_denied' ||
              res.errorCode === 'permission-denied';
            const isUnauth =
              res.errorClassification === 'unauthenticated' ||
              res.errorCode === 'unauthenticated';
            const isAuthBlocked = isPermDenied || isUnauth || Boolean(res.requiresReauth);
            if (isServiceErr) {
              circuitOpenedMidBatch = true;
            }
            remaining.push({
              ...item,
              retryCount: retries + 1,
              lastErrorCode: isServiceErr
                ? 'service-unavailable'
                : isPermDenied
                  ? 'permission-denied'
                  : isUnauth
                    ? 'unauthenticated'
                    : res.errorClassification === 'offline'
                      ? 'unavailable'
                      : res.errorCode || item.lastErrorCode,
              requiresReauth: isAuthBlocked ? true : Boolean(item.requiresReauth),
              nextRetryAt: computeNextRetryTimestamp(retries),
            });
          }
        } else if (item.type === 'submitWithdrawal') {
          // Security rule: never auto-submit offline withdrawals without live user confirmation
          continue;
        }
      } catch (err: any) {
        const cls = classifyFirestoreError(err);
        const serviceErr = cls === 'service_unavailable';
        if (serviceErr) {
          markFirestoreServiceUnavailable(err, 'flushOfflineWriteQueue');
          circuitOpenedMidBatch = true;
        }
        const permDenied = cls === 'permission_denied';
        const unauth = cls === 'unauthenticated';
        const denied = permDenied || unauth;
        remaining.push({
          ...item,
          retryCount: retries + 1,
          lastErrorCode: serviceErr
            ? 'service-unavailable'
            : permDenied
              ? 'permission-denied'
              : unauth
                ? 'unauthenticated'
                : cls === 'offline'
                  ? 'unavailable'
                  : String(err?.code || 'error'),
          requiresReauth: denied ? true : item.requiresReauth,
          nextRetryAt: computeNextRetryTimestamp(retries),
        });
      }
    }

    try {
      localStorage.setItem('joyearn_pending_write_queue', JSON.stringify(remaining));
    } catch {}

    if (
      reconciledUids.size > 0 &&
      typeof window !== 'undefined' &&
      typeof window.dispatchEvent === 'function' &&
      typeof CustomEvent !== 'undefined'
    ) {
      window.dispatchEvent(
        new CustomEvent('joyearn_wallet_queue_reconciled', {
          detail: {
            uids: Array.from(reconciledUids),
            txIds: reconciledTxIds,
            syncedCount: synced,
            remainingCount: remaining.length,
          },
        })
      );
    }

    return { synced, remaining: remaining.length };
  })().finally(() => {
    flushQueueInFlight = null;
  });

  return flushQueueInFlight;
}

export interface UserCloudData {
  uid: string;
  email: string | null;
  displayName: string | null;
  points: number;
  streakDays: number;
  todayPoints: number;
  totalEarned?: number;
  approvedBalanceUSD?: number;
  convertedDollarBalance?: number;
  lastActiveDate: string;
  updatedAt: string;
  welcomeBonusClaimed?: boolean;
  welcomeBonusClaimedAt?: string;
  localDirty?: boolean;
}

/**
 * Checks Firestore/local mirror if +50 welcome bonus has already been claimed for this Google account
 */
export async function checkWelcomeBonusClaimed(uid: string): Promise<boolean> {
  if (!uid) return false;

  // 1. Check local mirror
  try {
    const local = localStorage.getItem(`joyearn_auth_bonus_${uid}`);
    if (local === 'true') return true;
  } catch {}

  // 2. One-time check in Firestore user doc (only when Firebase Auth UID is verified and service available)
  const db = getFirestoreDB();
  if (db && !isFirestoreServiceUnavailableBlocked() && (await ensureAuthenticatedFirestoreUser(uid))) {
    try {
      const userRef = doc(db, 'users', uid);
      const snap = await getDoc(userRef);
      clearFirestoreServiceUnavailable();
      if (snap.exists()) {
        const data = snap.data();
        if (data?.welcomeBonusClaimed === true) {
          localStorage.setItem(`joyearn_auth_bonus_${uid}`, 'true');
          return true;
        }
      }

      const bonusRef = doc(db, 'welcome_bonuses', uid);
      const bonusSnap = await getDoc(bonusRef);
      if (bonusSnap.exists()) {
        localStorage.setItem(`joyearn_auth_bonus_${uid}`, 'true');
        return true;
      }
    } catch (err: any) {
      const cls = classifyFirestoreError(err);
      if (cls === 'service_unavailable') {
        markFirestoreServiceUnavailable(err, 'checkWelcomeBonusClaimed');
      } else if (cls === 'quota_exceeded') {
        notifyServerBusy();
      } else {
        safeLog('Firestore', 'warn', 'Welcome bonus check deferred to local state', {
          classification: cls,
          code: err?.code || 'unknown',
        });
      }
    }
  }

  return false;
}

/**
 * Atomically marks +50 welcome bonus as claimed in Firestore for this Google account
 */
export async function claimWelcomeBonusInFirestore(
  uid: string,
  email: string | null,
  displayName: string | null
): Promise<{ success: boolean; alreadyClaimed: boolean }> {
  if (!uid) return { success: false, alreadyClaimed: false };

  const alreadyClaimed = await checkWelcomeBonusClaimed(uid);
  if (alreadyClaimed) {
    return { success: false, alreadyClaimed: true };
  }

  try {
    localStorage.setItem(`joyearn_auth_bonus_${uid}`, 'true');
  } catch {}

  if (
    isFirestoreServiceUnavailableBlocked() ||
    !canPerformFirestoreWrite(uid) ||
    !(await ensureAuthenticatedFirestoreUser(uid))
  ) {
    queueWriteLocally({ type: 'claimWelcomeBonus', payload: { uid, email, displayName }, timestamp: Date.now() });
    return { success: true, alreadyClaimed: false };
  }

  const db = getFirestoreDB();
  if (db) {
    try {
      const now = new Date().toISOString();
      const batch = writeBatch(db);

      const userRef = doc(db, 'users', uid);
      batch.set(
        userRef,
        {
          uid,
          email,
          displayName,
          welcomeBonusClaimed: true,
          welcomeBonusClaimedAt: now,
          updatedAt: now,
        },
        { merge: true }
      );

      const bonusRef = doc(db, 'welcome_bonuses', uid);
      batch.set(bonusRef, {
        uid,
        email,
        displayName,
        claimedAt: now,
        bonusAmount: 0,
      });

      await batch.commit();
      clearFirestoreServiceUnavailable();
      incrementDailyWriteCount(uid);
      return { success: true, alreadyClaimed: false };
    } catch (err: any) {
      const cls = classifyFirestoreError(err);
      const denied = cls === 'permission_denied' || cls === 'unauthenticated';
      if (cls === 'service_unavailable') {
        markFirestoreServiceUnavailable(err, 'claimWelcomeBonusInFirestore');
      } else if (cls === 'quota_exceeded') {
        notifyServerBusy();
      } else {
        safeLog('Firestore', 'warn', 'Welcome bonus sync queued locally', {
          classification: cls,
          code: err?.code || 'unknown',
        });
      }
      queueWriteLocally({
        type: 'claimWelcomeBonus',
        payload: { uid, email, displayName },
        timestamp: Date.now(),
        lastErrorCode:
          cls === 'service_unavailable'
            ? 'service-unavailable'
            : cls === 'permission_denied'
              ? 'permission-denied'
              : cls === 'unauthenticated'
                ? 'unauthenticated'
                : cls === 'offline'
                  ? 'unavailable'
                  : String(err?.code || 'error'),
        requiresReauth: denied,
      });
      return { success: true, alreadyClaimed: false };
    }
  }

  return { success: true, alreadyClaimed: false };
}

/**
 * Records a unique, immutable reward transaction in `/users/{uid}/reward_ledger/{txId}`
 * and local storage to guarantee duplicate rewards are never issued and earned points
 * remain permanently protected across daily resets and logouts.
 */
export async function recordPermanentRewardTransaction(
  uid: string,
  txId: string,
  pointsAwarded: number,
  reason: string,
  source: string = 'activity'
): Promise<{ recorded: boolean; alreadyClaimed: boolean }> {
  const cleanTxId = txId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 100);
  const ledgerKey = `joyearn_reward_ledger_${uid || 'guest'}`;

  try {
    const raw = localStorage.getItem(ledgerKey);
    const seen: Record<string, { points: number; reason: string; at: string }> = raw ? JSON.parse(raw) : {};
    if (seen[cleanTxId]) {
      return { recorded: false, alreadyClaimed: true };
    }
    seen[cleanTxId] = { points: pointsAwarded, reason, at: new Date().toISOString() };
    localStorage.setItem(ledgerKey, JSON.stringify(seen));
  } catch {}

  if (
    !uid ||
    uid === 'guest' ||
    isFirestoreServiceUnavailableBlocked() ||
    !(await ensureAuthenticatedFirestoreUser(uid))
  ) {
    return { recorded: true, alreadyClaimed: false };
  }

  const db = getFirestoreDB();
  if (db) {
    try {
      const txRef = doc(db, 'users', uid, 'reward_ledger', cleanTxId);
      const result = await runTransaction(db, async (tx) => {
        const existing = await tx.get(txRef);
        if (existing.exists()) {
          return { recorded: false, alreadyClaimed: true };
        }
        tx.set(txRef, {
          txId: cleanTxId,
          uid,
          points: 0,
          category: 'activity_xp',
          reason,
          source,
          createdAt: new Date().toISOString(),
        });
        return { recorded: true, alreadyClaimed: false };
      });
      clearFirestoreServiceUnavailable();
      return result;
    } catch (err) {
      if (isServiceLevelFirestoreUnavailable(err)) {
        markFirestoreServiceUnavailable(err, 'recordPermanentRewardTransaction');
      } else if (isQuotaOrResourceExhausted(err)) {
        notifyServerBusy();
      }
      // Keep local duplicate guard active if offline
      return { recorded: true, alreadyClaimed: false };
    }
  }
  return { recorded: true, alreadyClaimed: false };
}

/**
 * Saves user profile/streak metadata to Firestore using a transaction so stale offline
 * data NEVER overwrites newer/higher server points and never violates firestore.rules
 * client-escalation checks.
 */
export async function syncUserDataToCloud(
  uid: string,
  data: Partial<UserCloudData>,
  options?: { allowPointsDecrease?: boolean }
): Promise<boolean> {
  const cacheKey = `joyearn_cloud_user_${uid}`;
  const timeKey = `joyearn_cloud_user_time_${uid}`;
  let existingLocal: Partial<UserCloudData> = {};

  try {
    const raw = localStorage.getItem(cacheKey);
    if (raw) {
      existingLocal = JSON.parse(raw);
    }
  } catch {}

  const cloudPayload = {
    ...existingLocal,
    ...data,
    uid,
    updatedAt: new Date().toISOString(),
  };
  delete (cloudPayload as any).localDirty;

  // Save locally first with localDirty=true until cloud write succeeds
  try {
    localStorage.setItem(cacheKey, JSON.stringify({ ...cloudPayload, localDirty: true }));
  } catch {}

  if (!uid) return false;

  if (
    isFirestoreServiceUnavailableBlocked() ||
    !canPerformFirestoreWrite(uid) ||
    !(await ensureAuthenticatedFirestoreUser(uid))
  ) {
    queueWriteLocally({
      type: 'syncUserData',
      payload: { uid, data: cloudPayload },
      timestamp: Date.now(),
      lastErrorCode: isFirestoreServiceUnavailableBlocked() ? 'service-unavailable' : undefined,
    });
    return false;
  }

  const db = getFirestoreDB();
  if (db) {
    try {
      const userRef = doc(db, 'users', uid);
      const executeSyncTx = () =>
        runTransaction(db, async (tx) => {
          const snap = await tx.get(userRef);
          const serverData = snap.exists() ? (snap.data() as Partial<UserCloudData> & Record<string, any>) : {};
          const serverPoints = typeof serverData.points === 'number' ? Math.max(0, serverData.points) : 0;
          const incomingPoints = typeof cloudPayload.points === 'number' ? Math.max(0, cloudPayload.points) : serverPoints;

          // Rule-safe points invariant:
          // Client profile sync must NEVER escalate points directly without a reward_ledger tx;
          // deductions are only allowed when explicitly authorized.
          const safePoints = options?.allowPointsDecrease
            ? Math.min(serverPoints, incomingPoints)
            : serverPoints;

          const serverStreak = typeof serverData.streakDays === 'number' ? Math.max(0, serverData.streakDays) : 0;
          const incomingStreak = typeof cloudPayload.streakDays === 'number' ? Math.max(0, cloudPayload.streakDays) : serverStreak;
          const safeStreak = snap.exists()
            ? Math.min(serverStreak + 1, Math.max(serverStreak, incomingStreak))
            : Math.min(1, incomingStreak);

          // Strip protected financial/role fields from generic client profile syncs
          const sanitizedCloud: Record<string, any> = { ...cloudPayload };
          delete sanitizedCloud.approvedBalanceUSD;
          delete sanitizedCloud.convertedDollarBalance;
          delete sanitizedCloud.eligiblePoints;
          delete sanitizedCloud.totalEligiblePointsEarned;
          delete sanitizedCloud.taskPoints;
          delete sanitizedCloud.referralPoints;
          delete sanitizedCloud.role;
          delete sanitizedCloud.points;
          delete sanitizedCloud.streakDays;

          const mergedPayload: Record<string, any> = {
            ...sanitizedCloud,
            uid,
            points: snap.exists() ? safePoints : 0,
            streakDays: safeStreak,
            updatedAt: new Date().toISOString(),
          };
          if (!snap.exists()) {
            mergedPayload.approvedBalanceUSD = 0;
            mergedPayload.role = 'member';
          }
          tx.set(userRef, mergedPayload, { merge: true });
          return {
            ...serverData,
            ...cloudPayload,
            points: Math.max(safePoints, incomingPoints),
            streakDays: Math.max(serverStreak, incomingStreak),
            updatedAt: mergedPayload.updatedAt,
          };
        });

      let finalMerged;
      try {
        finalMerged = await executeSyncTx();
      } catch (firstErr: any) {
        if (
          !isServiceLevelFirestoreUnavailable(firstErr) &&
          isPermissionOrAuthError(firstErr) &&
          auth.currentUser?.uid === uid &&
          (await getFreshFirebaseIdToken(true).catch(() => null))
        ) {
          finalMerged = await executeSyncTx();
        } else {
          throw firstErr;
        }
      }

      clearFirestoreServiceUnavailable();
      incrementDailyWriteCount(uid);
      try {
        localStorage.setItem(cacheKey, JSON.stringify({ ...finalMerged, localDirty: false }));
        localStorage.setItem(timeKey, String(Date.now()));
      } catch {}
      return true;
    } catch (err: any) {
      const cls = classifyFirestoreError(err);
      const serviceErr = cls === 'service_unavailable';
      const denied = cls === 'permission_denied' || cls === 'unauthenticated';
      if (serviceErr) {
        markFirestoreServiceUnavailable(err, 'syncUserDataToCloud');
      } else if (cls === 'quota_exceeded') {
        notifyServerBusy();
      } else {
        safeLog('Firestore', 'warn', 'User profile sync queued for retry', {
          classification: cls,
          code: err?.code || 'unknown',
        });
      }
      queueWriteLocally({
        type: 'syncUserData',
        payload: { uid, data: cloudPayload },
        timestamp: Date.now(),
        lastErrorCode: serviceErr
          ? 'service-unavailable'
          : cls === 'permission_denied'
            ? 'permission-denied'
            : cls === 'unauthenticated'
              ? 'unauthenticated'
              : cls === 'offline'
                ? 'unavailable'
                : String(err?.code || 'error'),
        requiresReauth: denied,
      });
      return false;
    }
  }
  return false;
}

/**
 * Loads user points and streak from Firestore with 10-minute cache TTL.
 * Never lets an empty or stale cloud doc overwrite newer un-synced local points.
 */
export async function loadUserDataFromCloud(uid: string, forceRefresh = false): Promise<UserCloudData | null> {
  if (!uid) return null;

  const cacheKey = `joyearn_cloud_user_${uid}`;
  const timeKey = `joyearn_cloud_user_time_${uid}`;
  const now = Date.now();

  let localCached: UserCloudData | null = null;
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) localCached = JSON.parse(cached);
  } catch {}

  // If local data has unsynced edits or is still inside cache TTL, return it immediately
  if (!forceRefresh && localCached) {
    if (localCached.localDirty) {
      return localCached;
    }
    try {
      const lastTime = parseInt(localStorage.getItem(timeKey) || '0', 10);
      if (now - lastTime < USER_WALLET_CACHE_TTL) {
        return localCached;
      }
    } catch {}
  }

  if (isFirestoreServiceUnavailableBlocked() || !(await ensureAuthenticatedFirestoreUser(uid))) {
    return localCached;
  }

  const db = getFirestoreDB();
  if (db) {
    try {
      const userRef = doc(db, 'users', uid);
      let snap;
      try {
        snap = await getDoc(userRef);
      } catch (firstErr: any) {
        if (
          !isServiceLevelFirestoreUnavailable(firstErr) &&
          isPermissionOrAuthError(firstErr) &&
          auth.currentUser?.uid === uid &&
          (await getFreshFirebaseIdToken(true).catch(() => null))
        ) {
          snap = await getDoc(userRef);
        } else {
          throw firstErr;
        }
      }
      clearFirestoreServiceUnavailable();
      if (snap.exists()) {
        const cloudData = snap.data() as UserCloudData;
        // If local has higher/dirty points from recent offline activity, preserve local points
        if (localCached?.localDirty && typeof localCached.points === 'number') {
          const merged: UserCloudData = {
            ...cloudData,
            ...localCached,
            points: Math.max(cloudData.points || 0, localCached.points),
          };
          localStorage.setItem(cacheKey, JSON.stringify(merged));
          localStorage.setItem(timeKey, String(now));
          return merged;
        }
        localStorage.setItem(cacheKey, JSON.stringify({ ...cloudData, localDirty: false }));
        localStorage.setItem(timeKey, String(now));
        return cloudData;
      }
    } catch (err: any) {
      const cls = classifyFirestoreError(err);
      if (cls === 'service_unavailable') {
        markFirestoreServiceUnavailable(err, 'loadUserDataFromCloud');
      } else if (cls === 'quota_exceeded') {
        notifyServerBusy();
      } else {
        safeLog('Firestore', 'warn', 'User cloud load fell back to cached state', {
          classification: cls,
          code: err?.code || 'unknown',
        });
      }
    }
  }

  return localCached;
}

export function maskAccountDetails(method: string, account: string): string {
  if (!account) return '';
  const clean = account.trim();
  if (method === 'PayPal') {
    const parts = clean.split('@');
    if (parts.length === 2) {
      const name = parts[0];
      const domain = parts[1];
      const maskedName = name.length <= 2 ? name + '***' : name.slice(0, 2) + '***' + name.slice(-1);
      return `${maskedName}@${domain}`;
    }
    return clean.slice(0, 3) + '***';
  }
  if (method === 'Bank' || method === 'Bank transfer') {
    if (clean.length > 8) {
      return clean.slice(0, 4) + '****' + clean.slice(-4);
    }
    return clean;
  }
  // Easypaisa / JazzCash (11 digits: 03001234567)
  if (clean.length === 11) {
    return clean.slice(0, 4) + '****' + clean.slice(-3);
  }
  if (clean.length > 6) {
    return clean.slice(0, 3) + '****' + clean.slice(-3);
  }
  return clean;
}

/**
 * Creates a new withdrawal request in Firestore atomically:
 * 1. Blocks if user already has an existing active request (Submitted, Under review, Verified, Pending)
 * 2. Enforces MIN_WITHDRAW_USD ($100) and MAX_WITHDRAW_USD_PER_REQUEST ($500)
 * 3. Enforces MAX_WITHDRAWALS_PER_MONTH (2 requests per calendar month)
 * 4. Deducts points atomically in Firestore runTransaction
 */
export async function submitWithdrawalRequestToCloud(
  request: Omit<WithdrawalRequest, 'id' | 'createdAt'>
): Promise<WithdrawalRequest> {
  const userUid = request.userUid || 'device_user';
  const now = new Date();
  const currentMonth = getLocalMonthKey(now);
  const newId = 'wd_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);

  // 1. Check if user already has an active request in progress
  const userExisting = await loadUserWithdrawals(userUid);
  const hasActive = userExisting.some((r) =>
    ['Submitted', 'Under review', 'Verified', 'Pending'].includes(r.status)
  );
  if (hasActive) {
    throw new Error('A withdrawal request is currently in progress. You may only have one active request at a time.');
  }

  // 2. Monthly withdrawal limit check (MAX_WITHDRAWALS_PER_MONTH = 2)
  const monthlyCount = userExisting.filter((r) =>
    r.createdAt && r.createdAt.slice(0, 7) === currentMonth && r.status !== 'Rejected'
  ).length;
  if (monthlyCount >= MAX_WITHDRAWALS_PER_MONTH) {
    throw new Error(`Monthly limit reached: Maximum ${MAX_WITHDRAWALS_PER_MONTH} withdrawal requests allowed per calendar month.`);
  }

  // 3. Strictly enforce MIN_WITHDRAW_USD ($100) and MAX_WITHDRAW_USD_PER_REQUEST ($500)
  const cashAmountUsd = +(request.cashAmount || (request.points ? request.points / getConfiguredPointsPerDollar() : MIN_WITHDRAW_USD)).toFixed(2);
  if (cashAmountUsd < MIN_WITHDRAW_USD) {
    throw new Error(
      `Minimum withdrawal requirement is $${MIN_WITHDRAW_USD}.00 USD in approved balance.`
    );
  }
  if (cashAmountUsd > MAX_WITHDRAW_USD_PER_REQUEST) {
    throw new Error(
      `Maximum withdrawal per request is $${MAX_WITHDRAW_USD_PER_REQUEST}.00 USD.`
    );
  }

  const masked = maskAccountDetails(String(request.paymentMethod || ''), request.accountDetails || '');
  const nowIso = now.toISOString();
  const exactWholeDollars = Math.floor(cashAmountUsd);
  const pointsRequired = exactWholeDollars * POINTS_PER_DOLLAR;
  if (exactWholeDollars < MIN_WITHDRAW_USD || pointsRequired < MIN_WITHDRAWAL_POINTS) {
    throw new Error(`Minimum withdrawal is $${MIN_WITHDRAW_USD}.00 USD (${MIN_WITHDRAWAL_POINTS.toLocaleString()} verified points).`);
  }
  const normalizedCashAmount = exactWholeDollars;
  const normalizedFee = calculatePayoutFee(normalizedCashAmount);

  const fullRequest: WithdrawalRequest = {
    ...request,
    id: newId,
    points: pointsRequired,
    createdAt: nowIso,
    status: 'Submitted',
    maskedAccount: masked,
    statusUpdatedAt: nowIso,
    cashAmount: normalizedCashAmount,
    feePercent: normalizedFee.feePercent,
    feeAmount: normalizedFee.feeAmount,
    netAmount: normalizedFee.netAmount,
    paidAmount: normalizedFee.netAmount,
    timeline: [
      {
        status: 'Submitted',
        date: nowIso,
        note: `Withdrawal request submitted for verification ($${normalizedCashAmount.toFixed(2)} USD / ${pointsRequired.toLocaleString()} pts, 2% transfer fee $${normalizedFee.feeAmount.toFixed(2)}, net $${normalizedFee.netAmount.toFixed(2)})`,
      },
    ],
  };

  const useCloudflareWithdrawals = shouldUseCloudflareWalletForUid(userUid);
  if (useCloudflareWithdrawals) {
    const idempotencyKey = `wd_${userUid.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 20)}_${now.toISOString().slice(0, 10)}_${normalizedCashAmount}_${Math.random().toString(36).slice(2, 8)}`;
    const cfRes = await apiFetch<{
      ok?: boolean;
      duplicate?: boolean;
      request?: WithdrawalRequest;
      wallet?: { points?: number; approvedBalanceUSD?: number; convertedDollarBalance?: number };
      error?: string;
    }>('/api/v1/wallet/withdrawals', {
      method: 'POST',
      requireAuth: true,
      timeoutMs: 15_000,
      body: JSON.stringify({
        cashAmount: normalizedCashAmount,
        paymentMethod: request.paymentMethod,
        accountDetails: request.accountDetails,
        idempotencyKey,
      }),
    });
    if (!cfRes.ok || !cfRes.data?.request) {
      throw new Error(
        cfRes.data?.error ||
          cfRes.error ||
          'Could not verify your withdrawal with the Cloudflare server right now. No balance was deducted.'
      );
    }
    const createdReq = cfRes.data.request;
    try {
      const nextApproved = cfRes.data.wallet?.approvedBalanceUSD;
      const nextConverted = cfRes.data.wallet?.convertedDollarBalance;
      const nextPoints = cfRes.data.wallet?.points;
      if (typeof nextApproved === 'number') {
        localStorage.setItem('joyearn_approved_balance_usd', String(nextApproved));
      }
      const cachedProfileRaw = localStorage.getItem('joyearn_cached_profile');
      if (cachedProfileRaw && typeof nextApproved === 'number') {
        const p = JSON.parse(cachedProfileRaw);
        p.approvedBalanceUSD = nextApproved;
        if (typeof nextConverted === 'number') p.convertedDollarBalance = nextConverted;
        if (typeof nextPoints === 'number') p.points = nextPoints;
        localStorage.setItem('joyearn_cached_profile', JSON.stringify(p));
      }
      const vaultRaw = localStorage.getItem(`joyearn_points_vault_v2_${userUid}`);
      if (vaultRaw && typeof nextApproved === 'number') {
        const v = JSON.parse(vaultRaw);
        if (typeof nextPoints === 'number') v.points = nextPoints;
        v.approvedBalanceUSD = nextApproved;
        if (typeof nextConverted === 'number') v.convertedDollarBalance = nextConverted;
        localStorage.setItem(`joyearn_points_vault_v2_${userUid}`, JSON.stringify(v));
      }
      const localRequests: WithdrawalRequest[] = JSON.parse(
        localStorage.getItem('joyearn_all_withdrawals') || '[]'
      );
      localStorage.setItem(
        'joyearn_all_withdrawals',
        JSON.stringify([createdReq, ...localRequests.filter((r) => r.id !== createdReq.id)])
      );
      localStorage.setItem(`joyearn_withdrawals_time_${userUid}`, String(Date.now()));
      localStorage.setItem(
        `joyearn_withdrawals_${userUid}`,
        JSON.stringify([createdReq, ...userExisting.filter((r) => r.id !== createdReq.id)])
      );
    } catch {}
    return createdReq;
  }

  // 4. Atomic Firestore transaction (legacy Firebase-only sessions when no Cloudflare token is active)
  let postTxLocalSync: {
    points: number;
    approvedBalanceUSD: number;
    convertedDollarBalance: number;
  } | null = null;

  const db = getFirestoreDB();
  if (db && userUid && userUid !== 'device_user') {
    if (canPerformFirestoreWrite(userUid)) {
      try {
        await runTransaction(db, async (transaction) => {
          const userDocRef = doc(db, 'users', userUid);
          const userDoc = await transaction.get(userDocRef);

          if (!userDoc.exists()) {
            throw new Error('User profile record not found in cloud.');
          }

          const userData = userDoc.data() || {};
          const serverApproved = Math.max(0, Number(userData.approvedBalanceUSD ?? 0));
          const serverConverted = Math.max(0, Number(userData.convertedDollarBalance ?? 0));
          const serverTotalEligible = Math.max(0, Number(userData.totalEligiblePointsEarned ?? 0));
          const serverPoints = Math.max(0, Number(userData.points ?? 0));

          const verifiedConvertedUsd = Math.min(
            serverConverted,
            Math.floor(serverTotalEligible / POINTS_PER_DOLLAR)
          );
          const withdrawableUsd = Math.max(serverApproved, verifiedConvertedUsd);

          if (withdrawableUsd < normalizedCashAmount) {
            throw new Error(
              `Insufficient verified balance: You have $${withdrawableUsd.toFixed(2)} USD verified, but requested $${normalizedCashAmount.toFixed(2)} USD. Minimum withdrawal is $100.00 USD in verified/approved balance.`
            );
          }

          const nextApproved = Math.max(0, +(serverApproved - normalizedCashAmount).toFixed(2));
          const nextConverted = Math.max(0, +(serverConverted - normalizedCashAmount).toFixed(2));
          const nextPoints =
            serverPoints >= pointsRequired ? serverPoints - pointsRequired : serverPoints;

          const userPatch: Record<string, any> = {
            approvedBalanceUSD: nextApproved,
            convertedDollarBalance: nextConverted,
            updatedAt: nowIso,
          };
          if (nextPoints !== serverPoints) {
            userPatch.points = nextPoints;
          }

          transaction.update(userDocRef, userPatch);

          if (nextPoints < serverPoints) {
            const ledgerRef = doc(db, 'users', userUid, 'reward_ledger', newId);
            transaction.set(ledgerRef, {
              txId: newId,
              uid: userUid,
              points: -pointsRequired,
              balanceAfter: nextPoints,
              reason: `Withdrawal submitted ($${normalizedCashAmount} USD via ${request.paymentMethod || 'Wallet'})`,
              activityRef: `withdrawal_${newId}`,
              category: 'general',
              sdkVerified: false,
              status: 'verified',
              createdAt: nowIso,
            });
          }

          // Create withdrawal doc (Submitted -> requires manual admin verification before payment)
          const wdDocRef = doc(db, 'withdrawals', newId);
          transaction.set(wdDocRef, fullRequest);

          postTxLocalSync = {
            points: nextPoints,
            approvedBalanceUSD: nextApproved,
            convertedDollarBalance: nextConverted,
          };
        });
        incrementDailyWriteCount(userUid);
      } catch (err: any) {
        if (isQuotaOrResourceExhausted(err)) {
          notifyServerBusy();
        }
        console.warn('Firestore withdrawal transaction error:', err);
        if (
          err?.message?.includes('Insufficient') ||
          err?.message?.includes('in progress') ||
          err?.message?.includes('Monthly limit') ||
          err?.message?.includes('Minimum withdrawal')
        ) {
          throw err;
        }
        throw new Error(
          'Could not verify your withdrawal with the server right now. Please check your connection and try again. No balance was deducted.'
        );
      }
    } else {
      throw new Error(
        'Withdrawals require a live server connection for security verification. Please try again when your connection is restored.'
      );
    }
  } else {
    throw new Error(
      'Withdrawals require an active connection to the server. Offline withdrawal requests are not allowed.'
    );
  }

  // Deduct from local storage mirror as well
  try {
    const curLocal = parseFloat(localStorage.getItem('joyearn_approved_balance_usd') || '0');
    const nextApproved = postTxLocalSync
      ? (postTxLocalSync as any).approvedBalanceUSD
      : Math.max(0, +(curLocal - normalizedCashAmount).toFixed(2));
    localStorage.setItem('joyearn_approved_balance_usd', String(nextApproved));
    const cachedProfileRaw = localStorage.getItem('joyearn_cached_profile');
    if (cachedProfileRaw) {
      const p = JSON.parse(cachedProfileRaw);
      p.approvedBalanceUSD = nextApproved;
      if (postTxLocalSync) {
        p.convertedDollarBalance = (postTxLocalSync as any).convertedDollarBalance;
        p.points = (postTxLocalSync as any).points;
      }
      localStorage.setItem('joyearn_cached_profile', JSON.stringify(p));
    }
    const vaultRaw = localStorage.getItem(`joyearn_points_vault_v2_${userUid}`);
    if (vaultRaw && postTxLocalSync) {
      const v = JSON.parse(vaultRaw);
      v.points = (postTxLocalSync as any).points;
      v.approvedBalanceUSD = (postTxLocalSync as any).approvedBalanceUSD;
      v.convertedDollarBalance = (postTxLocalSync as any).convertedDollarBalance;
      localStorage.setItem(`joyearn_points_vault_v2_${userUid}`, JSON.stringify(v));
    }
  } catch {}

  // 5. Local storage save and cache invalidation
  try {
    const localRequests: WithdrawalRequest[] = JSON.parse(
      localStorage.getItem('joyearn_all_withdrawals') || '[]'
    );
    localRequests.unshift(fullRequest);
    localStorage.setItem('joyearn_all_withdrawals', JSON.stringify(localRequests));
    localStorage.setItem(`joyearn_withdrawals_time_${userUid}`, String(Date.now()));
  } catch (e) {
    console.warn('Local storage save error:', e);
  }

  return fullRequest;
}

/**
 * Loads all withdrawal requests for a user with 10-minute cache TTL
 */
export async function loadUserWithdrawals(userUid: string, forceRefresh = false): Promise<WithdrawalRequest[]> {
  const cacheKey = `joyearn_withdrawals_${userUid || 'guest'}`;
  const timeKey = `joyearn_withdrawals_time_${userUid || 'guest'}`;
  const now = Date.now();

  if (!forceRefresh) {
    try {
      const lastTime = parseInt(localStorage.getItem(timeKey) || '0', 10);
      if (now - lastTime < USER_WALLET_CACHE_TTL) {
        const cached = localStorage.getItem(cacheKey);
        if (cached) return JSON.parse(cached);
      }
    } catch {}
  }

  // Cloudflare withdrawal history load (opt-in only; defaults to Firebase Firestore)
  if (shouldUseCloudflareWalletForUid(userUid)) {
    const cfRes = await apiFetch<{ ok?: boolean; requests?: WithdrawalRequest[] }>(
      '/api/v1/wallet/withdrawals',
      { method: 'GET', requireAuth: true, timeoutMs: 12_000 }
    );
    if (cfRes.ok && Array.isArray(cfRes.data?.requests)) {
      const list = cfRes.data!.requests!;
      if (list.length === 0) {
        // Never overwrite existing cached withdrawal history with an empty D1 response
        try {
          const cachedRaw = localStorage.getItem(cacheKey);
          if (cachedRaw) {
            const cachedList = JSON.parse(cachedRaw);
            if (Array.isArray(cachedList) && cachedList.length > 0) {
              return cachedList;
            }
          }
          const allRaw = localStorage.getItem('joyearn_all_withdrawals');
          if (allRaw) {
            const allList: WithdrawalRequest[] = JSON.parse(allRaw);
            const matching = Array.isArray(allList)
              ? allList.filter((r) => !userUid || r.userUid === userUid || !r.userUid)
              : [];
            if (matching.length > 0) {
              return matching;
            }
          }
        } catch {}
      }
      try {
        localStorage.setItem(cacheKey, JSON.stringify(list));
        localStorage.setItem(timeKey, String(now));
      } catch {}
      return list;
    }
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) return JSON.parse(cached);
    } catch {}
    return [];
  }

  const db = getFirestoreDB();
  if (db && !isFirestoreServiceUnavailableBlocked() && (await ensureAuthenticatedFirestoreUser(userUid))) {
    try {
      const colRef = collection(db, 'withdrawals');
      const q = query(colRef, where('userUid', '==', userUid));
      const querySnapshot = await getDocs(q);
      clearFirestoreServiceUnavailable();
      const list: WithdrawalRequest[] = [];
      querySnapshot.forEach((d) => {
        list.push(d.data() as WithdrawalRequest);
      });
      if (list.length > 0) {
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        localStorage.setItem(cacheKey, JSON.stringify(list));
        localStorage.setItem(timeKey, String(now));
        return list;
      }
    } catch (err: any) {
      const cls = classifyFirestoreError(err);
      if (cls === 'service_unavailable') {
        markFirestoreServiceUnavailable(err, 'loadUserWithdrawals');
      } else if (cls === 'quota_exceeded') {
        notifyServerBusy();
      } else {
        safeLog('Firestore', 'warn', 'Withdrawals load fell back to local state', {
          classification: cls,
          code: err?.code || 'unknown',
        });
      }
    }
  }

  // Local fallback
  try {
    const all: WithdrawalRequest[] = JSON.parse(
      localStorage.getItem('joyearn_all_withdrawals') || '[]'
    );
    return all.filter((r) => !userUid || r.userUid === userUid || !r.userUid);
  } catch {
    return [];
  }
}

/**
 * Loads paginated withdrawals for Admin (50 items per query)
 */
export async function loadPaginatedWithdrawalsForAdmin(
  pageSize: number = 50,
  lastVisibleCreatedAt?: string
): Promise<{ requests: WithdrawalRequest[]; hasMore: boolean; lastCreatedAt?: string }> {
  if (shouldUseCloudflareWalletForUid()) {
    const qs = new URLSearchParams({ limit: String(pageSize) });
    if (lastVisibleCreatedAt) qs.set('beforeCreatedAt', lastVisibleCreatedAt);
    const cfRes = await apiFetch<{
      ok?: boolean;
      requests?: WithdrawalRequest[];
      hasMore?: boolean;
      lastCreatedAt?: string;
    }>(`/api/v1/admin/withdrawals?${qs.toString()}`, {
      method: 'GET',
      requireAuth: true,
      timeoutMs: 12_000,
    });
    if (cfRes.ok && Array.isArray(cfRes.data?.requests)) {
      return {
        requests: cfRes.data!.requests!,
        hasMore: Boolean(cfRes.data!.hasMore),
        lastCreatedAt: cfRes.data!.lastCreatedAt,
      };
    }
    return { requests: [], hasMore: false };
  }

  const db = getFirestoreDB();
  if (db) {
    try {
      const colRef = collection(db, 'withdrawals');
      let q = query(colRef, orderBy('createdAt', 'desc'), limit(pageSize));

      if (lastVisibleCreatedAt) {
        q = query(colRef, orderBy('createdAt', 'desc'), startAfter(lastVisibleCreatedAt), limit(pageSize));
      }

      const snap = await getDocs(q);
      const list: WithdrawalRequest[] = [];
      snap.forEach((d) => {
        list.push(d.data() as WithdrawalRequest);
      });

      if (list.length > 0) {
        const hasMore = list.length === pageSize;
        const lastCreatedAt = list[list.length - 1].createdAt;
        return { requests: list, hasMore, lastCreatedAt };
      }
    } catch (err) {
      if (isQuotaOrResourceExhausted(err)) {
        notifyServerBusy();
      }
      console.warn('Error loading paginated admin withdrawals:', err);
    }
  }

  // Fallback to local storage
  try {
    const all: WithdrawalRequest[] = JSON.parse(
      localStorage.getItem('joyearn_all_withdrawals') || '[]'
    );
    return { requests: all.slice(0, pageSize), hasMore: all.length > pageSize };
  } catch {
    return { requests: [], hasMore: false };
  }
}

/**
 * Backward-compatible helper to load all withdrawals for Admin
 */
export async function loadAllWithdrawalsForAdmin(): Promise<WithdrawalRequest[]> {
  const result = await loadPaginatedWithdrawalsForAdmin(50);
  return result.requests;
}

/**
 * Updates withdrawal request status (Admin only):
 * Statuses: 'Submitted' | 'Under review' | 'Verified' | 'Paid' | 'Rejected'
 * When 'Paid', requires paymentReference and paidAmount.
 * When 'Rejected', requires rejectionReason and automatically refunds points in an atomic Firestore transaction.
 */
export async function updateWithdrawalStatus(
  requestId: string,
  newStatus: WithdrawalStatus,
  options?: {
    note?: string;
    paymentReference?: string;
    paidAmount?: number;
    rejectionReason?: string;
  } | string
): Promise<boolean> {
  const opts = typeof options === 'string' ? { note: options } : options || {};
  const db = getFirestoreDB();
  const all = await loadAllWithdrawalsForAdmin();
  const targetReq = all.find((r) => r.id === requestId);
  const now = new Date().toISOString();
  const note = opts.note || (newStatus === 'Paid' ? 'Payment processed' : newStatus === 'Rejected' ? opts.rejectionReason : '');

  if (newStatus === 'Paid' && !opts.paymentReference?.trim()) {
    throw new Error('A Payment Reference is required when marking a withdrawal as Paid.');
  }
  if (newStatus === 'Rejected' && !opts.rejectionReason?.trim()) {
    throw new Error('A Rejection Reason is required when rejecting a withdrawal.');
  }

  if (shouldUseCloudflareWalletForUid()) {
    const cfRes = await apiFetch<{ ok?: boolean; request?: WithdrawalRequest; error?: string }>(
      `/api/v1/admin/withdrawals/${encodeURIComponent(requestId)}`,
      {
        method: 'PATCH',
        requireAuth: true,
        timeoutMs: 12_000,
        body: JSON.stringify({
          status: newStatus,
          note,
          paymentReference: opts.paymentReference,
          paidAmount: opts.paidAmount,
          rejectionReason: opts.rejectionReason,
        }),
      }
    );
    if (!cfRes.ok || !cfRes.data?.request) {
      throw new Error(cfRes.data?.error || cfRes.error || 'Could not update withdrawal status on Cloudflare server.');
    }
    try {
      const updatedReq = cfRes.data.request;
      const cachedAll: WithdrawalRequest[] = JSON.parse(
        localStorage.getItem('joyearn_all_withdrawals') || '[]'
      );
      localStorage.setItem(
        'joyearn_all_withdrawals',
        JSON.stringify(cachedAll.map((r) => (r.id === requestId ? updatedReq : r)))
      );
    } catch {}
    return true;
  }

  // If rejected, atomically refund approvedBalanceUSD to user in Firestore (legacy Firebase-only sessions)
  if (newStatus === 'Rejected' && targetReq && targetReq.status !== 'Rejected' && targetReq.userUid) {
    const refundCash = +(targetReq.cashAmount || (targetReq.points ? targetReq.points / getConfiguredPointsPerDollar() : 0)).toFixed(2);
    if (db && targetReq.userUid !== 'device_user') {
      try {
        await runTransaction(db, async (transaction) => {
          const userDocRef = doc(db, 'users', targetReq.userUid!);
          const userSnap = await transaction.get(userDocRef);
          if (userSnap.exists()) {
            const curApproved = userSnap.data()?.approvedBalanceUSD ?? 0;
            transaction.update(userDocRef, {
              approvedBalanceUSD: +(curApproved + refundCash).toFixed(2),
              updatedAt: now,
            });
          }
          const wdDocRef = doc(db, 'withdrawals', requestId);
          const newTimeline = [
            ...(targetReq.timeline || []),
            {
              status: 'Rejected',
              date: now,
              note: opts.rejectionReason || `$${refundCash.toFixed(2)} USD returned to approved balance`,
            },
          ];
          transaction.update(wdDocRef, {
            status: 'Rejected',
            rejectionReason: opts.rejectionReason,
            adminNote: note,
            processedAt: now,
            statusUpdatedAt: now,
            timeline: newTimeline,
          });
        });
      } catch (err) {
        if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
        console.warn('Error refunding approved balance in Firestore atomic transaction:', err);
      }
    }

    // Refund in local mirror as well
    try {
      const curLocal = parseFloat(localStorage.getItem('joyearn_approved_balance_usd') || '0');
      const nextApproved = +(curLocal + refundCash).toFixed(2);
      localStorage.setItem('joyearn_approved_balance_usd', String(nextApproved));
      const cachedProfileRaw = localStorage.getItem('joyearn_cached_profile');
      if (cachedProfileRaw) {
        const p = JSON.parse(cachedProfileRaw);
        p.approvedBalanceUSD = nextApproved;
        localStorage.setItem('joyearn_cached_profile', JSON.stringify(p));
      }
    } catch {}
  } else if (db) {
    try {
      const docRef = doc(db, 'withdrawals', requestId);
      const newTimeline = [
        ...(targetReq?.timeline || []),
        {
          status: newStatus,
          date: now,
          note: opts.paymentReference ? `Reference: ${opts.paymentReference}` : note,
        },
      ];
      const gross = targetReq ? (targetReq.cashAmount || targetReq.points / POINTS_PER_DOLLAR) : 0;
      const feeAmt = targetReq?.feeAmount ?? +((gross * PAYOUT_FEE_PERCENT) / 100).toFixed(2);
      const netAmt = targetReq?.netAmount ?? +(gross - feeAmt).toFixed(2);
      const finalPaidAmt = opts.paidAmount ?? netAmt;

      await updateDoc(docRef, {
        status: newStatus,
        adminNote: note,
        paymentReference: opts.paymentReference || targetReq?.paymentReference || null,
        paidAmount: finalPaidAmt,
        feePercent: targetReq?.feePercent ?? PAYOUT_FEE_PERCENT,
        feeAmount: feeAmt,
        netAmount: netAmt,
        rejectionReason: opts.rejectionReason || null,
        processedAt: (newStatus === 'Paid' || newStatus === 'Rejected') ? now : targetReq?.processedAt || null,
        statusUpdatedAt: now,
        timeline: newTimeline,
      });
    } catch (err) {
      if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
      console.warn('Firestore update error:', err);
    }
  }

  // Local storage mirror update
  try {
    const updated = all.map((r) => {
      if (r.id === requestId) {
        const gross = r.cashAmount || r.points / POINTS_PER_DOLLAR;
        const feeAmt = r.feeAmount ?? +((gross * PAYOUT_FEE_PERCENT) / 100).toFixed(2);
        const netAmt = r.netAmount ?? +(gross - feeAmt).toFixed(2);
        const finalPaidAmt = opts.paidAmount ?? r.paidAmount ?? netAmt;

        const newTimeline = [
          ...(r.timeline || []),
          {
            status: newStatus,
            date: now,
            note: opts.paymentReference ? `Reference: ${opts.paymentReference}` : note,
          },
        ];
        return {
          ...r,
          status: newStatus,
          adminNote: note,
          paymentReference: opts.paymentReference || r.paymentReference,
          paidAmount: finalPaidAmt,
          feePercent: r.feePercent ?? PAYOUT_FEE_PERCENT,
          feeAmount: feeAmt,
          netAmount: netAmt,
          rejectionReason: opts.rejectionReason || r.rejectionReason,
          processedAt: (newStatus === 'Paid' || newStatus === 'Rejected') ? now : r.processedAt,
          statusUpdatedAt: now,
          timeline: newTimeline,
        };
      }
      return r;
    });
    localStorage.setItem('joyearn_all_withdrawals', JSON.stringify(updated));

  } catch (e) {
    console.warn('Local update error:', e);
  }

  return true;
}

/**
 * Detects if the same account number, IBAN, or PayPal email appears
 * in withdrawal requests from different users (Fraud & Multi-Account Prevention)
 */
export function detectDuplicateAccounts(requests: WithdrawalRequest[]): Record<string, string[]> {
  const map: Record<string, Set<string>> = {};

  for (const r of requests) {
    if (!r.accountDetails) continue;
    const cleanAccount = r.accountDetails.trim().toLowerCase().replace(/[\s-]/g, '');
    if (!cleanAccount) continue;
    const userIdentifier = r.userEmail || r.userUid || 'Unknown User';

    if (!map[cleanAccount]) {
      map[cleanAccount] = new Set();
    }
    map[cleanAccount].add(userIdentifier);
  }

  const duplicates: Record<string, string[]> = {};
  for (const [account, users] of Object.entries(map)) {
    if (users.size > 1) {
      duplicates[account] = Array.from(users);
    }
  }
  return duplicates;
}

export interface MonthlyWithdrawalSummary {
  monthYear: string;
  totalPaidPoints: number;
  totalPaidDollars: number;
  totalPendingPoints: number;
  totalPendingDollars: number;
  monthlyPoolDollars: number;
  ownerShareDollars: number;
  usersPoolDollars: number;
}

export async function getMonthlyWithdrawalSummary(monthYear: string): Promise<MonthlyWithdrawalSummary> {
  const all = await loadAllWithdrawalsForAdmin();
  const currentMonthRequests = all.filter((r) => r.createdAt && r.createdAt.startsWith(monthYear));

  const totalPaidPoints = currentMonthRequests
    .filter((r) => r.status === 'Paid')
    .reduce((sum, r) => sum + (r.points || 0), 0);

  const totalPendingPoints = currentMonthRequests
    .filter((r) => r.status === 'Pending')
    .reduce((sum, r) => sum + (r.points || 0), 0);

  const totalPaidDollars = +(totalPaidPoints / POINTS_PER_DOLLAR).toFixed(2);
  const totalPendingDollars = +(totalPendingPoints / POINTS_PER_DOLLAR).toFixed(2);

  const monthlyPoolDollars = 50.0;
  const ownerShareDollars = +(monthlyPoolDollars * 0.70).toFixed(2);
  const usersPoolDollars = +(monthlyPoolDollars * 0.30).toFixed(2);

  return {
    monthYear,
    totalPaidPoints,
    totalPaidDollars,
    totalPendingPoints,
    totalPendingDollars,
    monthlyPoolDollars,
    ownerShareDollars,
    usersPoolDollars,
  };
}

/**
 * Permanently deletes user profile document from Firestore
 */
export async function deleteUserDataFromFirestore(userId: string): Promise<boolean> {
  const db = getFirestoreDB();
  if (!db || !userId) return false;
  try {
    const userDocRef = doc(db, 'users', userId);
    await deleteDoc(userDocRef);

    // Best-effort cleanup of personal channel and user-authored vlogs while leaving financial audit records intact
    for (const collName of ['creator_channels', 'channels']) {
      try {
        await deleteDoc(doc(db, collName, userId));
      } catch {
        // Ignore if doc/collection does not exist or rules restrict
      }
    }
    try {
      const vlogsSnap = await getDocs(query(collection(db, 'vlogs'), where('uid', '==', userId)));
      for (const d of vlogsSnap.docs) {
        try {
          await deleteDoc(d.ref);
        } catch {
          // Ignore individual permission error
        }
      }
    } catch {
      // Ignore query errors if rules restrict
    }

    return true;
  } catch (err) {
    if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
    console.warn('Error deleting user document from Firestore:', err);
    return false;
  }
}

/**
 * Saves a content or video safety report to Firestore
 */
export async function submitContentReport(
  itemType: 'video' | 'chat_message' | 'user',
  itemId: string,
  titleOrText: string,
  reason: string = 'User safety report'
): Promise<boolean> {
  const db = getFirestoreDB();
  const reportData = {
    itemType,
    itemId,
    titleOrText,
    reason,
    reportedAt: new Date().toISOString(),
    status: 'pending_review',
  };

  try {
    const existing = JSON.parse(localStorage.getItem('joyearn_safety_reports') || '[]');
    existing.push(reportData);
    localStorage.setItem('joyearn_safety_reports', JSON.stringify(existing));
  } catch {}

  if (db && !isFirestoreServiceUnavailableBlocked()) {
    try {
      await addDoc(collection(db, 'reports'), reportData);
      return true;
    } catch (err) {
      if (isServiceLevelFirestoreUnavailable(err)) {
        markFirestoreServiceUnavailable(err, 'submitContentReport');
        return true;
      }
      if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
      console.warn('Failed saving report to Firestore, saved locally:', err);
    }
  }
  return true;
}

/**
 * Records individual daily task completion in Firestore (one write per action)
 */
export async function recordTaskCompletionInFirestore(
  userId: string,
  taskId: string,
  dateStr: string
): Promise<boolean> {
  const effectiveUserId = userId || 'guest';
  const recordId = `${taskId}_${dateStr}`;
  const localKey = `joyearn_tasks_${effectiveUserId}_${dateStr}`;

  // 1. Update local storage mirror immediately
  try {
    const localTasks: string[] = JSON.parse(localStorage.getItem(localKey) || '[]');
    if (!localTasks.includes(taskId)) {
      localTasks.push(taskId);
      localStorage.setItem(localKey, JSON.stringify(localTasks));
    }
  } catch {}

  if (!userId || userId === 'guest' || userId === 'device_user') {
    return true;
  }

  if (
    isFirestoreServiceUnavailableBlocked() ||
    !canPerformFirestoreWrite(userId) ||
    !(await ensureAuthenticatedFirestoreUser(userId))
  ) {
    queueWriteLocally({ type: 'recordTask', payload: { userId, taskId, dateStr }, timestamp: Date.now() });
    return true;
  }

  const db = getFirestoreDB();
  if (db) {
    try {
      const taskDocRef = doc(db, 'users', userId, 'completed_tasks', recordId);
      await setDoc(taskDocRef, {
        userId,
        taskId,
        date: dateStr,
        completedAt: new Date().toISOString(),
      });
      clearFirestoreServiceUnavailable();
      incrementDailyWriteCount(userId);
      return true;
    } catch (err: any) {
      const cls = classifyFirestoreError(err);
      const denied = cls === 'permission_denied' || cls === 'unauthenticated';
      if (cls === 'service_unavailable') {
        markFirestoreServiceUnavailable(err, 'recordTaskCompletionInFirestore');
      } else if (cls === 'quota_exceeded') {
        notifyServerBusy();
      } else {
        safeLog('Firestore', 'warn', 'Daily task completion queued locally', {
          classification: cls,
          code: err?.code || 'unknown',
        });
      }
      queueWriteLocally({
        type: 'recordTask',
        payload: { userId, taskId, dateStr },
        timestamp: Date.now(),
        lastErrorCode:
          cls === 'service_unavailable'
            ? 'service-unavailable'
            : cls === 'permission_denied'
              ? 'permission-denied'
              : cls === 'unauthenticated'
                ? 'unauthenticated'
                : cls === 'offline'
                  ? 'unavailable'
                  : String(err?.code || 'error'),
        requiresReauth: denied,
      });
    }
  }
  return true;
}

export interface UserDailySummary {
  date: string;
  completedTasks: string[];
  is100Percent: boolean;
  points: number;
  synced?: boolean;
}

export interface MonthlySummariesResult {
  qualifyingDates: string[];
  qualifyingPoints: number;
  totalCommunityPoints: number;
  source: 'firestore' | 'local_cache';
  synced: boolean;
  errorReason?: string;
}

/**
 * Reads locally persisted daily summaries and any previously cached monthly summary
 * without discarding or resetting existing user progress.
 */
function readLocalMonthlySummariesFallback(
  userId: string,
  monthYearStr: string
): {
  qualifyingDates: string[];
  qualifyingPoints: number;
  totalCommunityPoints: number;
} {
  const effectiveUid = userId || 'guest';
  const dateMap = new Map<string, number>();
  let cachedCommunityPoints = 0;

  try {
    const cachedRaw = localStorage.getItem(`joyearn_monthly_summaries_${effectiveUid}_${monthYearStr}`);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw);
      if (Array.isArray(cached?.qualifyingDates)) {
        for (const d of cached.qualifyingDates) {
          if (typeof d === 'string' && d.startsWith(monthYearStr)) {
            dateMap.set(d, 0);
          }
        }
      }
      if (typeof cached?.qualifyingPoints === 'number' && cached.qualifyingPoints > 0 && dateMap.size === 1) {
        const onlyDate = Array.from(dateMap.keys())[0];
        dateMap.set(onlyDate, cached.qualifyingPoints);
      }
      if (typeof cached?.totalCommunityPoints === 'number' && cached.totalCommunityPoints > 0) {
        cachedCommunityPoints = cached.totalCommunityPoints;
      }
    }
  } catch {}

  try {
    const localSummariesRaw = localStorage.getItem(`joyearn_daily_summaries_${effectiveUid}`);
    if (localSummariesRaw) {
      const summaries = JSON.parse(localSummariesRaw) as Record<string, UserDailySummary>;
      for (const [dateKey, entry] of Object.entries(summaries || {})) {
        const dateStr = entry?.date || dateKey;
        if (dateStr.startsWith(monthYearStr) && entry?.is100Percent) {
          const pts = typeof entry.points === 'number' && Number.isFinite(entry.points) ? Math.max(0, entry.points) : 0;
          dateMap.set(dateStr, Math.max(dateMap.get(dateStr) || 0, pts));
        }
      }
    }
  } catch {}

  // Also include any pending offline daily summary writes so local progress is never lost
  try {
    const queue = JSON.parse(localStorage.getItem('joyearn_pending_write_queue') || '[]');
    if (Array.isArray(queue)) {
      for (const item of queue) {
        if (
          item?.type === 'recordDailySummary' &&
          item?.payload?.userId === effectiveUid &&
          typeof item?.payload?.dateStr === 'string' &&
          item.payload.dateStr.startsWith(monthYearStr) &&
          item.payload.is100Percent
        ) {
          const pts = typeof item.payload.points === 'number' ? Math.max(0, item.payload.points) : 0;
          dateMap.set(item.payload.dateStr, Math.max(dateMap.get(item.payload.dateStr) || 0, pts));
        }
      }
    }
  } catch {}

  // Also check cached monthly_pools mirror if present
  try {
    const poolRaw = localStorage.getItem(`joyearn_monthly_pool_${monthYearStr}`);
    if (poolRaw) {
      const pool = JSON.parse(poolRaw);
      if (typeof pool?.totalQualifyingPoints === 'number' && pool.totalQualifyingPoints > 0) {
        cachedCommunityPoints = Math.max(cachedCommunityPoints, pool.totalQualifyingPoints);
      }
    }
  } catch {}

  const qualifyingDates = Array.from(dateMap.keys()).sort();
  let qualifyingPoints = 0;
  for (const pts of dateMap.values()) {
    qualifyingPoints += pts;
  }

  // Preserve previously cached qualifyingPoints total if individual day points weren't stored in old cache
  try {
    const cachedRaw = localStorage.getItem(`joyearn_monthly_summaries_${effectiveUid}_${monthYearStr}`);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw);
      if (typeof cached?.qualifyingPoints === 'number' && cached.qualifyingPoints > qualifyingPoints) {
        qualifyingPoints = cached.qualifyingPoints;
      }
    }
  } catch {}

  return {
    qualifyingDates,
    qualifyingPoints,
    totalCommunityPoints: Math.max(qualifyingPoints, cachedCommunityPoints),
  };
}

/**
 * Records daily 100% summary in Firestore when all 5 tasks are completed.
 * Writes strictly to /users/{userId}/daily_summaries/{dateStr} (never admin-only /monthly_pools).
 */
export async function recordDailySummaryInFirestore(
  userId: string,
  dateStr: string,
  completedTasks: string[],
  is100Percent: boolean,
  points: number
): Promise<boolean> {
  const effectiveUserId = userId || 'guest';
  const localSummariesKey = `joyearn_daily_summaries_${effectiveUserId}`;

  // Update local summaries mirror without downgrading an already-100% day
  try {
    const summaries: Record<string, UserDailySummary> = JSON.parse(
      localStorage.getItem(localSummariesKey) || '{}'
    );
    const prev = summaries[dateStr];
    summaries[dateStr] = {
      date: dateStr,
      completedTasks: Array.from(new Set([...(prev?.completedTasks || []), ...completedTasks])),
      is100Percent: Boolean(prev?.is100Percent || is100Percent),
      points: Math.max(prev?.points || 0, points || 0),
      synced: false,
    };
    localStorage.setItem(localSummariesKey, JSON.stringify(summaries));
  } catch {}

  if (!userId || userId === 'guest' || userId === 'device_user') {
    return true;
  }

  if (
    isFirestoreServiceUnavailableBlocked() ||
    !canPerformFirestoreWrite(userId) ||
    !(await ensureAuthenticatedFirestoreUser(userId))
  ) {
    queueWriteLocally({
      type: 'recordDailySummary',
      payload: { userId, dateStr, completedTasks, is100Percent, points },
      timestamp: Date.now(),
    });
    return true;
  }

  const db = getFirestoreDB();
  if (db) {
    try {
      const summaryDocRef = doc(db, 'users', userId, 'daily_summaries', dateStr);
      await setDoc(
        summaryDocRef,
        {
          userId,
          date: dateStr,
          completedTasks,
          is100Percent,
          points,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
      clearFirestoreServiceUnavailable();
      try {
        const summaries: Record<string, UserDailySummary> = JSON.parse(
          localStorage.getItem(localSummariesKey) || '{}'
        );
        if (summaries[dateStr]) {
          summaries[dateStr].synced = true;
          localStorage.setItem(localSummariesKey, JSON.stringify(summaries));
        }
      } catch {}
      incrementDailyWriteCount(userId);
      return true;
    } catch (err: any) {
      const cls = classifyFirestoreError(err);
      const denied = cls === 'permission_denied' || cls === 'unauthenticated';
      if (cls === 'service_unavailable') {
        markFirestoreServiceUnavailable(err, 'recordDailySummaryInFirestore');
      } else if (cls === 'quota_exceeded') {
        notifyServerBusy();
      } else {
        safeLog('Firestore', 'warn', 'Daily summary queued locally', {
          classification: cls,
          code: err?.code || 'unknown',
        });
      }
      queueWriteLocally({
        type: 'recordDailySummary',
        payload: { userId, dateStr, completedTasks, is100Percent, points },
        timestamp: Date.now(),
        lastErrorCode:
          cls === 'service_unavailable'
            ? 'service-unavailable'
            : cls === 'permission_denied'
              ? 'permission-denied'
              : cls === 'unauthenticated'
                ? 'unauthenticated'
                : cls === 'offline'
                  ? 'unavailable'
                  : String(err?.code || 'error'),
        requiresReauth: denied,
      });
    }
  }
  return true;
}

/**
 * Loads monthly completed 100% days with 1-hour cache TTL.
 * Preserves local daily summaries when offline/unavailable and explicitly reports
 * whether data came from Firestore or local cache.
 */
export async function loadUserMonthlySummaries(
  userId: string,
  monthYearStr: string,
  forceRefresh = false
): Promise<MonthlySummariesResult> {
  const effectiveUserId = userId || 'guest';
  const cacheKey = `joyearn_monthly_summaries_${effectiveUserId}_${monthYearStr}`;
  const timeKey = `joyearn_monthly_summaries_time_${effectiveUserId}_${monthYearStr}`;
  const now = Date.now();
  const localFallback = readLocalMonthlySummariesFallback(effectiveUserId, monthYearStr);

  // 1. Read from local cache if within 1-hour TTL AND previously verified from Firestore
  if (!forceRefresh) {
    try {
      const lastTime = parseInt(localStorage.getItem(timeKey) || '0', 10);
      if (now - lastTime < POOL_CONFIG_CACHE_TTL) {
        const cachedRaw = localStorage.getItem(cacheKey);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw);
          if (cached?.source === 'firestore') {
            const mergedDates = Array.from(
              new Set([
                ...(Array.isArray(cached.qualifyingDates) ? cached.qualifyingDates : []),
                ...localFallback.qualifyingDates,
              ])
            ).sort();
            const mergedPoints = Math.max(cached.qualifyingPoints || 0, localFallback.qualifyingPoints);
            return {
              qualifyingDates: mergedDates,
              qualifyingPoints: mergedPoints,
              totalCommunityPoints: Math.max(
                mergedPoints,
                cached.totalCommunityPoints || 0,
                localFallback.totalCommunityPoints
              ),
              source: 'firestore',
              synced: true,
            };
          }
        }
      }
    } catch {}
  }

  // Avoid throwing "Failed to get document because the client is offline" when browser is offline
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      ...localFallback,
      source: 'local_cache',
      synced: false,
      errorReason: 'Device is offline; showing cached local summaries until connection resumes.',
    };
  }

  if (isFirestoreServiceUnavailableBlocked()) {
    return {
      ...localFallback,
      source: 'local_cache',
      synced: false,
      errorReason: firestoreServiceFailureReason || 'Cloud Firestore temporarily unavailable; showing cached local summaries.',
    };
  }

  // Wait for Firebase Auth session restoration before reading cloud summaries
  const canReadUserSummaries = await ensureAuthenticatedFirestoreUser(userId);
  const db = getFirestoreDB();

  if (db) {
    try {
      const withTimeout = <T,>(promise: Promise<T>, label: string): Promise<T> =>
        Promise.race([
          promise,
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error(`${label}_timeout`)), 7000)
          ),
        ]);

      const serverDatePoints = new Map<string, number>();
      let reachedCloud = false;
      let partialErrorReason: string | undefined;

      if (canReadUserSummaries) {
        const colRef = collection(db, 'users', userId, 'daily_summaries');
        const q = query(colRef, where('is100Percent', '==', true));
        const snap = await withTimeout(getDocs(q), 'monthly_summaries_query');
        reachedCloud = true;
        snap.forEach((d) => {
          const data = d.data();
          if (data.date && String(data.date).startsWith(monthYearStr)) {
            const pts = typeof data.points === 'number' && Number.isFinite(data.points) ? Math.max(0, data.points) : 0;
            serverDatePoints.set(String(data.date), pts);
          }
        });
      }

      let totalCommunityPoints = localFallback.totalCommunityPoints;
      const poolRef = doc(db, 'monthly_pools', monthYearStr);
      try {
        const poolSnap = await withTimeout(getDocFromServer(poolRef), 'monthly_pools_fetch');
        reachedCloud = true;
        if (poolSnap.exists()) {
          const poolData = poolSnap.data();
          if (typeof poolData.totalQualifyingPoints === 'number') {
            totalCommunityPoints = poolData.totalQualifyingPoints;
          }
        }
      } catch (poolErr: any) {
        const code = String(poolErr?.code || '');
        const msg = String(poolErr?.message || poolErr || '');
        const isOfflineOrTimeout =
          code === 'unavailable' ||
          msg.toLowerCase().includes('offline') ||
          msg.includes('_timeout');
        if (isOfflineOrTimeout) {
          partialErrorReason = 'Firestore network unreachable; using cached monthly pool summary.';
          try {
            const cachedPoolSnap = await getDoc(poolRef);
            if (cachedPoolSnap.exists()) {
              const poolData = cachedPoolSnap.data();
              if (typeof poolData.totalQualifyingPoints === 'number') {
                totalCommunityPoints = poolData.totalQualifyingPoints;
              }
            }
          } catch {}
        } else {
          throw poolErr;
        }
      }

      // Merge any unsynced local 100% completions without overwriting server data
      const localSummariesRaw = localStorage.getItem(`joyearn_daily_summaries_${effectiveUserId}`);
      if (localSummariesRaw) {
        try {
          const localMap = JSON.parse(localSummariesRaw) as Record<string, UserDailySummary>;
          for (const [dateKey, entry] of Object.entries(localMap || {})) {
            const dStr = entry?.date || dateKey;
            if (dStr.startsWith(monthYearStr) && entry?.is100Percent && !serverDatePoints.has(dStr)) {
              serverDatePoints.set(dStr, typeof entry.points === 'number' ? Math.max(0, entry.points) : 0);
            }
          }
        } catch {}
      }

      const qualifyingDates = canReadUserSummaries
        ? Array.from(serverDatePoints.keys()).sort()
        : Array.from(
            new Set([...Array.from(serverDatePoints.keys()), ...localFallback.qualifyingDates])
          ).sort();
      let qualifyingPoints = 0;
      for (const pts of serverDatePoints.values()) {
        qualifyingPoints += pts;
      }

      const isSynced = Boolean(canReadUserSummaries && reachedCloud);
      const result: MonthlySummariesResult = {
        qualifyingDates,
        qualifyingPoints: Math.max(qualifyingPoints, localFallback.qualifyingPoints),
        totalCommunityPoints: Math.max(qualifyingPoints, localFallback.qualifyingPoints, totalCommunityPoints),
        source: isSynced ? 'firestore' : 'local_cache',
        synced: isSynced,
        errorReason: isSynced
          ? partialErrorReason
          : partialErrorReason || 'Sign in to sync personal monthly summaries with Firestore.',
      };

      try {
        if (isSynced || qualifyingDates.length > 0) {
          localStorage.setItem(cacheKey, JSON.stringify(result));
        }
        if (isSynced) {
          localStorage.setItem(timeKey, String(now));
        }
      } catch {}
      return result;
    } catch (err: any) {
      if (isServiceLevelFirestoreUnavailable(err)) {
        markFirestoreServiceUnavailable(err, 'loadUserMonthlySummaries');
      } else if (isQuotaOrResourceExhausted(err)) {
        notifyServerBusy();
      }
      const errMsg = err instanceof Error ? err.message : String(err);
      if (!isServiceLevelFirestoreUnavailable(err)) {
        safeLog('Firestore', 'warn', `Monthly summaries using cached local data (${errMsg})`);
      }
      return {
        ...localFallback,
        source: 'local_cache',
        synced: false,
        errorReason: errMsg,
      };
    }
  }

  return {
    ...localFallback,
    source: 'local_cache',
    synced: false,
    errorReason: 'Firestore client unavailable; showing cached local data.',
  };
}

/**
 * Records an immutable AdMob rewarded / rewarded-interstitial non-cash perk claim.
 * Enforced by firestore.rules: walletPointsDelta === 0 & cashValueUsd === 0, create-once per txId.
 */
export async function recordAdRewardVerificationInFirestore(params: {
  userId: string;
  txId: string;
  format: 'rewarded' | 'rewarded_interstitial';
  placement: string;
  perkType: string;
  perkAmount: number;
  sdkVerified?: boolean;
  ssvVerified?: boolean;
  ssvTransactionId?: string;
}): Promise<{ recorded: boolean; duplicate?: boolean; error?: string }> {
  const {
    userId,
    txId,
    format,
    placement,
    perkType,
    perkAmount,
    sdkVerified = true,
    ssvVerified = false,
    ssvTransactionId,
  } = params;
  if (!userId || !txId) {
    return { recorded: false, error: 'Missing userId or txId' };
  }
  if (!(await ensureAuthenticatedFirestoreUser(userId))) {
    return { recorded: false, error: 'Authentication required' };
  }
  const db = getFirestoreDB();
  if (!db) {
    return { recorded: false, error: 'Firestore unavailable' };
  }
  try {
    const ref = doc(db, 'users', userId, 'ad_reward_verifications', txId);
    const result = await runTransaction(db, async (tx) => {
      const existing = await tx.get(ref);
      if (existing.exists()) {
        return { recorded: false, duplicate: true };
      }
      tx.set(ref, {
        uid: userId,
        txId,
        format,
        placement: placement.slice(0, 100),
        perkType: (perkType === 'eligible_reward_point' ? 'in_app_perk' : perkType || 'in_app_perk').slice(0, 60),
        perkAmount: Math.max(0, Math.min(10, Math.floor(perkAmount || 1))),
        walletPointsDelta: 0,
        cashValueUsd: 0,
        sdkVerified: Boolean(sdkVerified),
        ssvVerified: Boolean(ssvVerified),
        ...(ssvTransactionId ? { transactionId: ssvTransactionId.slice(0, 160) } : {}),
        adStatus: 'reward_earned',
        verifiedAt: new Date().toISOString(),
      });
      return { recorded: true, duplicate: false };
    });
    return result;
  } catch (err: any) {
    safeLog('Ads', 'warn', 'Failed to record ad reward verification');
    return {
      recorded: false,
      error: err?.message || 'Failed to record ad reward verification',
    };
  }
}

export interface AdminUserLiabilitySummary {
  totalUsers: number;
  activeTodayUsers: number;
  newTodayUsers: number;
  returningTodayUsers: number;
  totalUserPoints: number;
  totalEligiblePoints: number;
  totalConvertedUsd: number;
  totalApprovedUsd: number;
  source: 'firestore' | 'fallback';
}

/**
 * Loads an aggregated summary of real user counts (DAU, new vs returning) and
 * outstanding user liabilities (eligiblePoints, converted USD, JoyPoints) from Firestore.
 */
export async function loadAdminUserLiabilitySummary(): Promise<AdminUserLiabilitySummary> {
  const empty: AdminUserLiabilitySummary = {
    totalUsers: 0,
    activeTodayUsers: 0,
    newTodayUsers: 0,
    returningTodayUsers: 0,
    totalUserPoints: 0,
    totalEligiblePoints: 0,
    totalConvertedUsd: 0,
    totalApprovedUsd: 0,
    source: 'fallback',
  };

  const currentUser = auth.currentUser;
  const isVerifiedAdmin =
    Boolean(currentUser?.emailVerified) &&
    currentUser?.email?.toLowerCase() === 'joyearnlearner@gmail.com';
  const db = isVerifiedAdmin ? getFirestoreDB() : null;
  if (!db) return empty;

  try {
    const now = new Date();
    const localToday = getLocalDateKey(now);
    const todayIso = localToday;
    const q = query(collection(db, 'users'), limit(500));
    const snap = await getDocs(q);

    let totalUsers = 0;
    let activeTodayUsers = 0;
    let newTodayUsers = 0;
    let returningTodayUsers = 0;
    let totalUserPoints = 0;
    let totalEligiblePoints = 0;
    let totalConvertedUsd = 0;
    let totalApprovedUsd = 0;

    snap.forEach((docSnap) => {
      const data = docSnap.data() || {};
      totalUsers += 1;

      const pts = typeof data.points === 'number' && Number.isFinite(data.points) ? Math.max(0, data.points) : 0;
      const elig = typeof data.eligiblePoints === 'number' && Number.isFinite(data.eligiblePoints) ? Math.max(0, data.eligiblePoints) : 0;
      const convUsd = typeof data.convertedDollarBalance === 'number' && Number.isFinite(data.convertedDollarBalance) ? Math.max(0, data.convertedDollarBalance) : 0;
      const apprUsd = typeof data.approvedBalanceUSD === 'number' && Number.isFinite(data.approvedBalanceUSD) ? Math.max(0, data.approvedBalanceUSD) : 0;

      totalUserPoints += pts;
      totalEligiblePoints += elig;
      totalConvertedUsd += convUsd;
      totalApprovedUsd += apprUsd;

      const lastActive = typeof data.lastActiveDate === 'string' ? data.lastActiveDate.slice(0, 10) : '';
      const createdDate = typeof data.createdAt === 'string' ? data.createdAt.slice(0, 10) : '';
      const isActiveToday = lastActive === localToday || lastActive === todayIso;
      if (isActiveToday) {
        activeTodayUsers += 1;
        if (createdDate && (createdDate === localToday || createdDate === todayIso)) {
          newTodayUsers += 1;
        } else {
          returningTodayUsers += 1;
        }
      }
    });

    return {
      totalUsers,
      activeTodayUsers,
      newTodayUsers,
      returningTodayUsers,
      totalUserPoints,
      totalEligiblePoints,
      totalConvertedUsd: Number(totalConvertedUsd.toFixed(2)),
      totalApprovedUsd: Number(totalApprovedUsd.toFixed(2)),
      source: 'firestore',
    };
  } catch (err) {
    if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
    safeLog('Security', 'warn', 'Unable to load admin user liability summary from Firestore');
    return empty;
  }
}



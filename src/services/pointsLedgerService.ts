import {
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  collection,
  query,
  orderBy,
  limit,
  runTransaction,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import {
  getFirestoreDB,
  queueWriteLocally,
  notifyServerBusy,
  registerAtomicPointsTxHandler,
  isServiceLevelFirestoreUnavailable,
  isFirestoreServiceUnavailableBlocked,
  markFirestoreServiceUnavailable,
  clearFirestoreServiceUnavailable,
  classifyFirestoreError,
  buildSafeFirestoreDiagContext,
  FirestoreErrorClassification,
} from './firestoreService';
import {
  auth,
  waitForAuthReady,
  getFreshFirebaseIdToken,
} from './googleAuth';
import {
  apiFetch,
  shouldUseCloudflareWalletForUid,
} from './platformApiService';
import { getLocalDateKey } from './learningStreakService';
import {
  MIN_WITHDRAW_USD,
  ELIGIBLE_POINTS_PER_REWARDED_AD,
  DEFAULT_POINTS_PER_DOLLAR,
  clampPointsPerDollar,
  getConfiguredPointsPerDollar,
} from '../config/paymentConfig';
import { redactSensitiveText, safeLog } from '../utils/safeLogger';

export const ELIGIBLE_ACTIVITY_REWARD_POINTS = ELIGIBLE_POINTS_PER_REWARDED_AD;

export type LedgerTxStatus = 'verified' | 'pending_sync' | 'reconciled' | 'admin_adjustment';
export type PointCategory =
  | 'verified_rewarded_ad'
  | 'task_reward'
  | 'activity_xp'
  | 'eligible_activity'
  | 'daily_reward'
  | 'referral'
  | 'general';

export interface DollarConversionRecord {
  conversionId: string;
  uid: string;
  pointsConverted: number;
  thresholdUsed: number;
  dollarsAdded: number;
  remainingPointsCarriedForward: number;
  dollarBalanceAfter: number;
  createdAt: string;
}

export interface PointsLedgerEntry {
  txId: string;
  uid: string;
  points: number; // positive for earn, negative for deduction
  balanceAfter?: number;
  reason: string;
  activityRef: string;
  category?: PointCategory;
  status: LedgerTxStatus;
  createdAt: string;
  adminEmail?: string;
}

export interface LocalPointsVault {
  uid: string;
  points: number;
  todayPoints: number;
  todayDateKey: string;
  totalEarned: number;
  streakDays: number;
  approvedBalanceUSD: number;
  // Saved Eligible Points from legacy balances (strictly preserved; new ads earn 0 points / $0.00)
  eligiblePoints: number;
  totalEligiblePointsEarned: number;
  convertedDollarBalance: number;
  conversionCount: number;
  conversionTxs: DollarConversionRecord[];
  // Verified persistent JoyPoints earned from completed learning tasks, games, check-ins & vlogs (never auto-converts to USD)
  taskPoints: number;
  taskRewardTxs: PointsLedgerEntry[];
  // Strictly non-cash Engagement / Learning / Game XP (NEVER converts to USD or eligible points)
  activityXp: number;
  activityXpTxs: PointsLedgerEntry[];
  // Legacy non-cash daily/referral buckets kept separate (0 eligiblePoints / $0.00 conversion)
  dailyRewardPoints: number;
  dailyRewardTxs: PointsLedgerEntry[];
  referralPoints: number;
  referralTxs: PointsLedgerEntry[];
  lastVerifiedAt: string | null;
  pendingTxs: PointsLedgerEntry[];
  verifiedTxs: PointsLedgerEntry[];
  pointsResetMigrationId?: string;
  pointsResetAt?: string;
  updatedAt?: string;
}

export type PointsCommitStatus = 'committed' | 'duplicate' | 'queued_offline' | 'rejected';

export interface AtomicTxResult {
  status: PointsCommitStatus;
  txId: string;
  balance: number;
  totalEarned: number;
  category?: PointCategory;
  eligiblePoints?: number;
  totalEligiblePointsEarned?: number;
  convertedDollarBalance?: number;
  approvedBalanceUSD?: number;
  dollarsConvertedNow?: number;
  taskPoints?: number;
  activityXp?: number;
  dailyRewardPoints?: number;
  referralPoints?: number;
  entry?: PointsLedgerEntry;
  conversion?: DollarConversionRecord;
  reason?: string;
  errorClassification?: FirestoreErrorClassification;
  errorCode?: string;
  requiresReauth?: boolean;
}

export interface VerifiedBalanceLoadResult {
  syncStatus: 'verified' | 'reconciled' | 'new_account' | 'cached_unverified';
  points: number;
  todayPoints: number;
  totalEarned: number;
  streakDays: number;
  approvedBalanceUSD: number;
  pendingSyncCount: number;
  transactions: PointsLedgerEntry[];
  reconciledDiff?: number;
  pointsResetMigrationId?: string;
  pointsResetAt?: string;
  errorReason?: string;
  errorClassification?: FirestoreErrorClassification;
  errorCode?: string;
}

export interface ReconciliationDecision {
  action: 'none' | 'reconcile_upward' | 'flag_for_review';
  trustedBalance: number;
  ledgerNetTotal: number;
  duplicateCount: number;
  diff: number;
  note: string;
}

const VAULT_PREFIX = 'joyearn_points_vault_v2_';
const BACKUP_PREFIX = 'joyearn_points_backup_v2_';
const MAX_SINGLE_EARN = 2500;
const inFlightAtomicTxMap = new Map<string, Promise<AtomicTxResult>>();
const inFlightBalanceLoadMap = new Map<string, Promise<VerifiedBalanceLoadResult>>();
const lastVerifiedBalanceLoadAtMap = new Map<string, number>();
let lastPendingQueueWarnAt = 0;

function isAuthenticatedUid(uid?: string): uid is string {
  return Boolean(uid && uid !== 'guest' && uid !== 'local' && uid !== 'device_user' && !uid.startsWith('joy_'));
}

function isPermissionOrAuthError(err: any): boolean {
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

async function verifyFirebaseSessionForUid(uid: string): Promise<{
  ok: boolean;
  reason: 'ok' | 'offline' | 'unauthenticated' | 'uid_mismatch' | 'token_unavailable';
}> {
  if (!isAuthenticatedUid(uid)) {
    return { ok: false, reason: 'unauthenticated' };
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { ok: false, reason: 'offline' };
  }
  const user = await waitForAuthReady().catch(() => auth.currentUser);
  if (!user) {
    return { ok: false, reason: 'unauthenticated' };
  }
  if (user.uid !== uid) {
    return { ok: false, reason: 'uid_mismatch' };
  }
  const token = await getFreshFirebaseIdToken(false).catch(() => null);
  if (!token) {
    return { ok: false, reason: 'token_unavailable' };
  }
  return { ok: true, reason: 'ok' };
}

export function sanitizeTxId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 100);
}

export function generatePointsTxId(activityRef: string, dateKey: string = getLocalDateKey()): string {
  const cleanRef = activityRef.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 48);
  const rand = Math.random().toString(36).slice(2, 8);
  return sanitizeTxId(`ptx_${dateKey}_${cleanRef}_${Date.now()}_${rand}`);
}

export function isAdMobActivity(activityRef = '', reason = ''): boolean {
  const combined = `${activityRef} ${reason}`.toLowerCase();
  return /\b(admob|rewarded_ad|partner_ad|watch.*ad|ad_click|interstitial_ad|banner_ad)\b/.test(combined);
}

export function isUnverifiedAdOrAutoBonus(activityRef = '', reason = ''): boolean {
  const combined = `${activityRef} ${reason}`.toLowerCase();
  return /\b(ad_click|banner_click|ad_load|ad_dismissed|ad_unavailable|welcome_bonus|login_bonus|signup_bonus|rate_bonus|play_store_review|daily_checkin|daily_chest|lucky_wheel|free_spin|test_button|watch_timer|auto_point)\b/.test(
    combined
  );
}

export function isProhibitedAutoOrAdMintForTask(activityRef = '', reason = ''): boolean {
  const combined = `${activityRef} ${reason}`.toLowerCase();
  return /\b(admob|rewarded_ad|partner_ad|ad_rew_|ad_click|banner_click|ad_load|ad_dismissed|ad_unavailable|welcome_bonus|login_bonus|signup_bonus|rate_bonus|play_store_review|test_button|auto_point|spam_like|fake_view)\b/.test(
    combined
  );
}

export function classifyPointCategory(activityRef = '', reason = ''): PointCategory {
  const combined = `${activityRef} ${reason}`.toLowerCase();
  if (/\b(rewarded_ad_verified|verified_rewarded_ad|ad_rew_)\b/.test(combined)) {
    return 'verified_rewarded_ad';
  }
  if (
    /\b(daily_checkin|daily_login|daily_bonus|daily_reward|daily_chest|treasure_chest|lucky_wheel|free_spin|spin_wheel|check-in|check in|login bonus)\b/.test(
      combined
    )
  ) {
    return 'daily_reward';
  }
  if (/\b(referral|invite_friend|invite friend|ref_bonus)\b/.test(combined)) {
    return 'referral';
  }
  return 'activity_xp';
}

/**
 * Pure dollar conversion invariant:
 * 10,000 eligible points = $1.00 USD (never increases USD without >= 10,000 eligible points).
 */

export function evaluateDollarConversion(
  eligiblePoints: number,
  threshold?: number
): {
  dollarsEarned: number;
  remainingPoints: number;
  pointsConverted: number;
  thresholdUsed: number;
} {
  const thresholdUsed = clampPointsPerDollar(threshold ?? getConfiguredPointsPerDollar());
  const safePts = Math.max(0, Math.floor(eligiblePoints));
  if (safePts < thresholdUsed) {
    return {
      dollarsEarned: 0,
      remainingPoints: safePts,
      pointsConverted: 0,
      thresholdUsed,
    };
  }
  const dollarsEarned = Math.floor(safePts / thresholdUsed);
  const pointsConverted = dollarsEarned * thresholdUsed;
  const remainingPoints = safePts - pointsConverted;
  return {
    dollarsEarned,
    remainingPoints,
    pointsConverted,
    thresholdUsed,
  };
}

export function canWithdrawFromDollarWallet(dollarBalance: number): boolean {
  return typeof dollarBalance === 'number' && Number.isFinite(dollarBalance) && dollarBalance >= MIN_WITHDRAW_USD;
}

function applyCategoryBalances(
  vault: LocalPointsVault,
  category: PointCategory,
  cleanDelta: number,
  entry: PointsLedgerEntry,
  _nowIso: string,
  _conversionThresholdOverride?: number
): {
  eligiblePoints: number;
  totalEligiblePointsEarned: number;
  convertedDollarBalance: number;
  conversionCount: number;
  conversionTxs: DollarConversionRecord[];
  taskPoints: number;
  taskRewardTxs: PointsLedgerEntry[];
  activityXp: number;
  activityXpTxs: PointsLedgerEntry[];
  dailyRewardPoints: number;
  dailyRewardTxs: PointsLedgerEntry[];
  referralPoints: number;
  referralTxs: PointsLedgerEntry[];
  conversionRecord?: DollarConversionRecord;
} {
  let eligiblePoints = vault.eligiblePoints;
  let totalEligiblePointsEarned = vault.totalEligiblePointsEarned;
  let convertedDollarBalance = Math.min(
    vault.convertedDollarBalance,
    Math.floor(vault.totalEligiblePointsEarned / DEFAULT_POINTS_PER_DOLLAR)
  );
  let conversionCount = vault.conversionCount;
  let conversionTxs = [...vault.conversionTxs];
  let taskPoints = vault.taskPoints || 0;
  let taskRewardTxs = [...(vault.taskRewardTxs || [])];
  let activityXp = vault.activityXp;
  let activityXpTxs = [...vault.activityXpTxs];
  let dailyRewardPoints = vault.dailyRewardPoints;
  let dailyRewardTxs = [...vault.dailyRewardTxs];
  let referralPoints = vault.referralPoints;
  let referralTxs = [...vault.referralTxs];
  let conversionRecord: DollarConversionRecord | undefined;

  if (category === 'task_reward') {
    // Completed learning task / game / check-in / vlog reward: updates persistent JoyPoints
    // without fabricating eligiblePoints or convertedDollarBalance.
    taskPoints = Math.max(0, taskPoints + Math.max(0, cleanDelta));
    taskRewardTxs = [entry, ...taskRewardTxs.filter((t) => t.txId !== entry.txId)].slice(0, 200);
  } else if (category === 'activity_xp' || category === 'daily_reward' || category === 'referral') {
    // Non-cash engagement XP / streaks ONLY: NEVER increases eligiblePoints or convertedDollarBalance
    activityXp = Math.max(0, activityXp + Math.max(0, cleanDelta));
    activityXpTxs = [entry, ...activityXpTxs.filter((t) => t.txId !== entry.txId)].slice(0, 200);
    if (category === 'daily_reward') {
      dailyRewardPoints = Math.max(0, dailyRewardPoints + Math.max(0, cleanDelta));
      dailyRewardTxs = [entry, ...dailyRewardTxs.filter((t) => t.txId !== entry.txId)].slice(0, 200);
    } else if (category === 'referral') {
      referralPoints = Math.max(0, referralPoints + Math.max(0, cleanDelta));
      referralTxs = [entry, ...referralTxs.filter((t) => t.txId !== entry.txId)].slice(0, 200);
    }
  } else if (category === 'verified_rewarded_ad') {
    // STRICT POLICY SEPARATION: Ads unlock non-cash in-app perks ONLY and NEVER mint
    // eligiblePoints, points, or convertedDollarBalance. Existing balances remain untouched.
  }

  // Enforce strict invariant: dollar balance can NEVER exceed floor(totalEligiblePointsEarned / 10000)
  const maxAllowedDollars = Math.floor(totalEligiblePointsEarned / DEFAULT_POINTS_PER_DOLLAR);
  if (convertedDollarBalance > maxAllowedDollars) {
    convertedDollarBalance = maxAllowedDollars;
  }

  return {
    eligiblePoints,
    totalEligiblePointsEarned,
    convertedDollarBalance,
    conversionCount,
    conversionTxs,
    taskPoints,
    taskRewardTxs,
    activityXp,
    activityXpTxs,
    dailyRewardPoints,
    dailyRewardTxs,
    referralPoints,
    referralTxs,
    conversionRecord,
  };
}

export function readLocalPointsVault(uid?: string): LocalPointsVault {
  const key = `${VAULT_PREFIX}${uid || 'local'}`;
  const todayKey = getLocalDateKey();

  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalPointsVault>;
      const sameDay = parsed.todayDateKey === todayKey;
      const eligiblePoints =
        typeof parsed.eligiblePoints === 'number' && Number.isFinite(parsed.eligiblePoints)
          ? Math.max(0, parsed.eligiblePoints)
          : 0;
      const totalEligiblePointsEarned =
        typeof parsed.totalEligiblePointsEarned === 'number' && Number.isFinite(parsed.totalEligiblePointsEarned)
          ? Math.max(eligiblePoints, parsed.totalEligiblePointsEarned)
          : eligiblePoints;
      const rawDollar =
        typeof parsed.convertedDollarBalance === 'number' && Number.isFinite(parsed.convertedDollarBalance)
          ? Math.max(0, parsed.convertedDollarBalance)
          : 0;
      const maxValidDollar = Math.floor(totalEligiblePointsEarned / DEFAULT_POINTS_PER_DOLLAR);
      const convertedDollarBalance = Math.min(rawDollar, maxValidDollar);

      // CRITICAL PROTECTION: Never wipe or clamp existing user wallet/task points to 0!
      const safePoints =
        typeof parsed.points === 'number' && Number.isFinite(parsed.points)
          ? Math.max(0, parsed.points)
          : eligiblePoints;
      const safeTotalEarned =
        typeof parsed.totalEarned === 'number' && Number.isFinite(parsed.totalEarned)
          ? Math.max(parsed.totalEarned, safePoints, totalEligiblePointsEarned)
          : Math.max(safePoints, totalEligiblePointsEarned);
      const safeApprovedUsd =
        typeof parsed.approvedBalanceUSD === 'number' && Number.isFinite(parsed.approvedBalanceUSD)
          ? Math.max(parsed.approvedBalanceUSD, convertedDollarBalance)
          : convertedDollarBalance;

      return {
        uid: uid || 'local',
        points: safePoints,
        todayPoints: sameDay && typeof parsed.todayPoints === 'number' ? Math.max(0, parsed.todayPoints) : 0,
        todayDateKey: todayKey,
        totalEarned: safeTotalEarned,
        streakDays: typeof parsed.streakDays === 'number' ? Math.max(0, parsed.streakDays) : 0,
        approvedBalanceUSD: safeApprovedUsd,
        eligiblePoints,
        totalEligiblePointsEarned,
        convertedDollarBalance,
        conversionCount: typeof parsed.conversionCount === 'number' ? Math.max(0, parsed.conversionCount) : 0,
        conversionTxs: Array.isArray(parsed.conversionTxs) ? parsed.conversionTxs : [],
        taskPoints: typeof parsed.taskPoints === 'number' ? Math.max(0, parsed.taskPoints) : 0,
        taskRewardTxs: Array.isArray(parsed.taskRewardTxs) ? parsed.taskRewardTxs : [],
        activityXp: typeof parsed.activityXp === 'number' ? Math.max(0, parsed.activityXp) : 0,
        activityXpTxs: Array.isArray(parsed.activityXpTxs) ? parsed.activityXpTxs : [],
        dailyRewardPoints: typeof parsed.dailyRewardPoints === 'number' ? Math.max(0, parsed.dailyRewardPoints) : 0,
        dailyRewardTxs: Array.isArray(parsed.dailyRewardTxs) ? parsed.dailyRewardTxs : [],
        referralPoints: typeof parsed.referralPoints === 'number' ? Math.max(0, parsed.referralPoints) : 0,
        referralTxs: Array.isArray(parsed.referralTxs) ? parsed.referralTxs : [],
        lastVerifiedAt: typeof parsed.lastVerifiedAt === 'string' ? parsed.lastVerifiedAt : null,
        pendingTxs: Array.isArray(parsed.pendingTxs) ? parsed.pendingTxs : [],
        verifiedTxs: Array.isArray(parsed.verifiedTxs) ? parsed.verifiedTxs : [],
        pointsResetMigrationId: typeof parsed.pointsResetMigrationId === 'string' ? parsed.pointsResetMigrationId : undefined,
        pointsResetAt: typeof parsed.pointsResetAt === 'string' ? parsed.pointsResetAt : undefined,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : undefined,
      };
    }
  } catch {}

  return {
    uid: uid || 'local',
    points: 0,
    todayPoints: 0,
    todayDateKey: todayKey,
    totalEarned: 0,
    streakDays: 0,
    approvedBalanceUSD: 0,
    eligiblePoints: 0,
    totalEligiblePointsEarned: 0,
    convertedDollarBalance: 0,
    conversionCount: 0,
    conversionTxs: [],
    taskPoints: 0,
    taskRewardTxs: [],
    activityXp: 0,
    activityXpTxs: [],
    dailyRewardPoints: 0,
    dailyRewardTxs: [],
    referralPoints: 0,
    referralTxs: [],
    lastVerifiedAt: null,
    pendingTxs: [],
    verifiedTxs: [],
  };
}

export function saveLocalPointsVault(uid: string | undefined, vault: LocalPointsVault): void {
  try {
    localStorage.setItem(`${VAULT_PREFIX}${uid || 'local'}`, JSON.stringify(vault));
  } catch {}
}

/**
 * Saves an immutable point-in-time local backup snapshot before reconciliation or migration.
 */
export function savePointsBackupSnapshot(uid: string, vault: LocalPointsVault, label: string): void {
  try {
    const backup = {
      label,
      capturedAt: new Date().toISOString(),
      uid,
      points: vault.points,
      totalEarned: vault.totalEarned,
      approvedBalanceUSD: vault.approvedBalanceUSD,
      verifiedTxCount: vault.verifiedTxs.length,
      pendingTxCount: vault.pendingTxs.length,
    };
    localStorage.setItem(`${BACKUP_PREFIX}${uid}`, JSON.stringify(backup));
  } catch {}
}

/**
 * Pure, deterministic reconciliation evaluator:
 * - Deduplicates ledger entries by txId.
 * - Computes net points from verified ledger entries.
 * - Never invents points and never silently removes legitimate pre-ledger balances.
 * - If verified ledger total exceeds saved balance (e.g. interrupted write), reconciles upward.
 * - If saved balance exceeds ledger total (e.g. legacy pre-ledger points), preserves saved balance
 *   and flags for authorized review without wiping user points.
 */
export function evaluateLedgerReconciliation(
  serverPoints: number,
  ledgerEntries: PointsLedgerEntry[],
  hasLegacyPreLedgerBalance = false
): ReconciliationDecision {
  const seen = new Set<string>();
  let duplicateCount = 0;
  let ledgerNetTotal = 0;

  for (const entry of ledgerEntries) {
    if (!entry || !entry.txId || typeof entry.points !== 'number' || !Number.isFinite(entry.points)) {
      continue;
    }
    if (seen.has(entry.txId)) {
      duplicateCount += 1;
      continue;
    }
    seen.add(entry.txId);
    if (entry.status === 'verified' || entry.status === 'reconciled' || entry.status === 'admin_adjustment') {
      ledgerNetTotal += entry.points;
    }
  }

  const safeServer = Math.max(0, Math.round(serverPoints));
  const safeLedger = Math.max(0, Math.round(ledgerNetTotal));
  const diff = safeLedger - safeServer;

  if (seen.size === 0 || diff === 0) {
    return {
      action: 'none',
      trustedBalance: safeServer,
      ledgerNetTotal: safeLedger,
      duplicateCount,
      diff: 0,
      note: 'Balance matches verified ledger.',
    };
  }

  if (diff > 0) {
    return {
      action: 'reconcile_upward',
      trustedBalance: safeLedger,
      ledgerNetTotal: safeLedger,
      duplicateCount,
      diff,
      note: `Recovered +${diff} verified ledger points that were missing from user balance document.`,
    };
  }

  // safeServer > safeLedger: preserve user's existing balance (could include legacy pre-ledger points)
  return {
    action: hasLegacyPreLedgerBalance ? 'none' : 'flag_for_review',
    trustedBalance: safeServer,
    ledgerNetTotal: safeLedger,
    duplicateCount,
    diff,
    note: 'Saved balance exceeds ledger sum (likely includes pre-ledger history); balance preserved and flagged for audit review.',
  };
}

/**
 * Commits a single points earn or deduction atomically to Firestore:
 * 1. Enforces idempotency via `/users/{uid}/reward_ledger/{txId}` inside `runTransaction`.
 * 2. Computes `nextBalance = serverPoints + pointsDelta` atomically on the server document
 *    so simultaneous multi-device updates NEVER overwrite each other.
 * 3. If offline or Firestore is temporarily unreachable, queues the exact idempotent delta
 *    locally (`pending_sync`) and replays it safely on reconnect.
 */
export async function commitAtomicPointsTransaction(params: {
  uid?: string;
  txId: string;
  pointsDelta: number;
  reason: string;
  activityRef: string;
  category?: PointCategory;
  sdkVerified?: boolean;
  adStatus?: string;
  adFormat?: 'rewarded' | 'rewarded_interstitial';
  conversionThresholdOverride?: number;
  email?: string | null;
  displayName?: string | null;
  streakDays?: number;
  isOfflineReplay?: boolean;
}): Promise<AtomicTxResult> {
  const cleanTxIdForKey = sanitizeTxId(params.txId || '');
  const dedupeKey = `${params.uid || 'local'}::${cleanTxIdForKey}`;
  const existingInFlight = cleanTxIdForKey ? inFlightAtomicTxMap.get(dedupeKey) : undefined;
  if (existingInFlight) {
    return existingInFlight;
  }

  const runPromise = executeCommitAtomicPointsTransaction(params).finally(() => {
    if (cleanTxIdForKey && inFlightAtomicTxMap.get(dedupeKey) === runPromise) {
      inFlightAtomicTxMap.delete(dedupeKey);
    }
  });
  if (cleanTxIdForKey) {
    inFlightAtomicTxMap.set(dedupeKey, runPromise);
  }
  return runPromise;
}

async function executeCommitAtomicPointsTransaction(params: {
  uid?: string;
  txId: string;
  pointsDelta: number;
  reason: string;
  activityRef: string;
  category?: PointCategory;
  sdkVerified?: boolean;
  adStatus?: string;
  adFormat?: 'rewarded' | 'rewarded_interstitial';
  conversionThresholdOverride?: number;
  email?: string | null;
  displayName?: string | null;
  streakDays?: number;
  isOfflineReplay?: boolean;
}): Promise<AtomicTxResult> {
  const {
    uid,
    pointsDelta,
    reason,
    activityRef,
    sdkVerified = false,
    adStatus = '',
    adFormat,
    conversionThresholdOverride,
    email = null,
    displayName = null,
    streakDays,
    isOfflineReplay = false,
  } = params;

  const category: PointCategory = params.category || classifyPointCategory(activityRef, reason);
  const cleanDelta = Math.round(pointsDelta);
  if (!Number.isFinite(cleanDelta) || cleanDelta === 0) {
    return { status: 'rejected', txId: params.txId, balance: 0, totalEarned: 0, reason: 'Invalid points amount.' };
  }

  // STRICT REWARD INTEGRITY GATE:
  // Ads NEVER mint wallet points or USD ($0.00 / 0 pts — non-cash in-app perks only).
  // Non-cash activity_xp & task_reward NEVER fabricate eligiblePoints or convertedDollarBalance.
  if (cleanDelta > 0) {
    if (category === 'verified_rewarded_ad') {
      return {
        status: 'rejected',
        txId: params.txId,
        balance: readLocalPointsVault(uid).points,
        totalEarned: readLocalPointsVault(uid).totalEarned,
        reason: 'Rewarded Ads unlock non-cash in-app perks only and never award wallet points or cash.',
      };
    } else if (category === 'task_reward') {
      if (cleanDelta < 1 || cleanDelta > 500 || isProhibitedAutoOrAdMintForTask(activityRef, reason)) {
        safeLog('Wallet', 'warn', 'Rejected invalid task reward claim', {
          txId: params.txId,
          activityRef,
          cleanDelta,
        });
        return {
          status: 'rejected',
          txId: params.txId,
          balance: readLocalPointsVault(uid).points,
          totalEarned: readLocalPointsVault(uid).totalEarned,
          reason: 'Task reward rejected: invalid amount or prohibited unverified ad/auto bonus source.',
        };
      }
    } else if (category === 'eligible_activity' || isUnverifiedAdOrAutoBonus(activityRef, reason)) {
      safeLog('Wallet', 'warn', 'Blocked unbacked automatic or non-ad eligible point grant', {
        activityRef,
        category,
      });
      return {
        status: 'rejected',
        txId: params.txId,
        balance: readLocalPointsVault(uid).points,
        totalEarned: readLocalPointsVault(uid).totalEarned,
        reason: 'Non-ad activities and automatic bonuses do not grant cash-convertible eligible points.',
      };
    }
  }

  if (cleanDelta > MAX_SINGLE_EARN) {
    return { status: 'rejected', txId: params.txId, balance: 0, totalEarned: 0, reason: 'Exceeds single-transaction ceiling.' };
  }

  const cleanTxId = sanitizeTxId(params.txId);
  const nowIso = new Date().toISOString();
  const todayKey = getLocalDateKey();
  const vault = readLocalPointsVault(uid);

  const alreadyInVerifiedLocal =
    vault.verifiedTxs.some((t) => t.txId === cleanTxId) ||
    (vault.taskRewardTxs || []).some((t) => t.txId === cleanTxId && t.status !== 'pending_sync') ||
    vault.activityXpTxs.some((t) => t.txId === cleanTxId && t.status !== 'pending_sync') ||
    vault.dailyRewardTxs.some((t) => t.txId === cleanTxId && t.status !== 'pending_sync') ||
    vault.referralTxs.some((t) => t.txId === cleanTxId && t.status !== 'pending_sync');
  const alreadyInPendingLocal = vault.pendingTxs.some((t) => t.txId === cleanTxId);
  const alreadyInLocal = isOfflineReplay ? alreadyInVerifiedLocal : (alreadyInVerifiedLocal || alreadyInPendingLocal);

  if (alreadyInLocal) {
    return {
      status: 'duplicate',
      txId: cleanTxId,
      balance: vault.points,
      totalEarned: vault.totalEarned,
      category,
      eligiblePoints: vault.eligiblePoints,
      totalEligiblePointsEarned: vault.totalEligiblePointsEarned,
      convertedDollarBalance: vault.convertedDollarBalance,
      approvedBalanceUSD: vault.approvedBalanceUSD,
      dollarsConvertedNow: 0,
      taskPoints: vault.taskPoints || 0,
      activityXp: vault.activityXp,
      dailyRewardPoints: vault.dailyRewardPoints,
      referralPoints: vault.referralPoints,
    };
  }

  if (cleanDelta < 0 && !(isOfflineReplay && alreadyInPendingLocal) && vault.points + cleanDelta < 0) {
    return {
      status: 'rejected',
      txId: cleanTxId,
      balance: vault.points,
      totalEarned: vault.totalEarned,
      approvedBalanceUSD: vault.approvedBalanceUSD,
      reason: 'Insufficient points balance.',
    };
  }

  // verified_rewarded_ad (+1 eligible), task_reward (persistent JoyPoints from completed tasks), or deductions (<0) update points balance.
  const walletDelta =
    category === 'verified_rewarded_ad' || category === 'task_reward' || cleanDelta < 0
      ? cleanDelta
      : 0;
  const remainingPendingOthers = vault.pendingTxs.filter((t) => t.txId !== cleanTxId);
  const optimisticBalance =
    isOfflineReplay && alreadyInPendingLocal
      ? vault.points
      : Math.max(0, vault.points + walletDelta);
  const optimisticTotal =
    isOfflineReplay && alreadyInPendingLocal
      ? vault.totalEarned
      : walletDelta > 0
      ? Math.max(vault.totalEarned, vault.points) + walletDelta
      : vault.totalEarned;
  const optimisticToday =
    isOfflineReplay && alreadyInPendingLocal
      ? vault.todayPoints
      : walletDelta > 0
      ? vault.todayPoints + walletDelta
      : vault.todayPoints;

  const localEntry: PointsLedgerEntry = {
    txId: cleanTxId,
    uid: uid || 'local',
    points: cleanDelta,
    balanceAfter: optimisticBalance,
    reason: reason.slice(0, 200),
    activityRef: activityRef.slice(0, 100),
    category,
    status: isAuthenticatedUid(uid) && walletDelta !== 0 ? 'pending_sync' : 'verified',
    createdAt: nowIso,
  };

  const catUpdate = applyCategoryBalances(
    vault,
    category,
    cleanDelta,
    localEntry,
    nowIso,
    conversionThresholdOverride
  );
  const localApprovedAfter = Math.max(
    vault.approvedBalanceUSD || 0,
    +((vault.approvedBalanceUSD || 0) + (catUpdate.conversionRecord?.dollarsAdded || 0)).toFixed(2),
    catUpdate.convertedDollarBalance
  );

  // Unauthenticated / local-only session OR non-cash activity XP (stays strictly off dollar/eligible balances)
  if (!isAuthenticatedUid(uid) || walletDelta === 0) {
    const nextVault: LocalPointsVault = {
      ...vault,
      points: optimisticBalance,
      todayPoints: optimisticToday,
      todayDateKey: todayKey,
      totalEarned: optimisticTotal,
      streakDays: typeof streakDays === 'number' ? Math.max(vault.streakDays, streakDays) : vault.streakDays,
      approvedBalanceUSD: localApprovedAfter,
      eligiblePoints: catUpdate.eligiblePoints,
      totalEligiblePointsEarned: catUpdate.totalEligiblePointsEarned,
      convertedDollarBalance: catUpdate.convertedDollarBalance,
      conversionCount: catUpdate.conversionCount,
      conversionTxs: catUpdate.conversionTxs,
      taskPoints: catUpdate.taskPoints,
      taskRewardTxs: catUpdate.taskRewardTxs,
      activityXp: catUpdate.activityXp,
      activityXpTxs: catUpdate.activityXpTxs,
      dailyRewardPoints: catUpdate.dailyRewardPoints,
      dailyRewardTxs: catUpdate.dailyRewardTxs,
      referralPoints: catUpdate.referralPoints,
      referralTxs: catUpdate.referralTxs,
      pendingTxs: remainingPendingOthers,
      verifiedTxs: [localEntry, ...vault.verifiedTxs.filter((t) => t.txId !== cleanTxId)].slice(0, 200),
    };
    saveLocalPointsVault(uid, nextVault);
    return {
      status: 'committed',
      txId: cleanTxId,
      balance: optimisticBalance,
      totalEarned: optimisticTotal,
      category,
      eligiblePoints: catUpdate.eligiblePoints,
      totalEligiblePointsEarned: catUpdate.totalEligiblePointsEarned,
      convertedDollarBalance: catUpdate.convertedDollarBalance,
      approvedBalanceUSD: localApprovedAfter,
      dollarsConvertedNow: catUpdate.conversionRecord?.dollarsAdded || 0,
      taskPoints: catUpdate.taskPoints,
      activityXp: catUpdate.activityXp,
      dailyRewardPoints: catUpdate.dailyRewardPoints,
      referralPoints: catUpdate.referralPoints,
      entry: localEntry,
      conversion: catUpdate.conversionRecord,
    };
  }

  // Cloudflare wallet transaction (opt-in only; defaults to Firebase Firestore)
  if (shouldUseCloudflareWalletForUid(uid)) {
    const cfRes = await apiFetch<{
      status?: 'committed' | 'duplicate' | 'rejected';
      txId?: string;
      points?: number;
      totalEarned?: number;
      todayPoints?: number;
      streakDays?: number;
      taskPoints?: number;
      activityXp?: number;
      dailyRewardPoints?: number;
      referralPoints?: number;
      eligiblePoints?: number;
      totalEligiblePointsEarned?: number;
      convertedDollarBalance?: number;
      approvedBalanceUSD?: number;
      entry?: PointsLedgerEntry;
      reason?: string;
      error?: string;
    }>('/api/v1/wallet/transactions', {
      method: 'POST',
      requireAuth: true,
      timeoutMs: 12_000,
      body: JSON.stringify({
        txId: cleanTxId,
        pointsDelta: walletDelta,
        reason: reason.slice(0, 200),
        activityRef: activityRef.slice(0, 100),
        category,
        sdkVerified: Boolean(sdkVerified),
        todayKey,
        streakDays,
      }),
    });

    if (cfRes.ok && cfRes.data && (cfRes.data.status === 'committed' || cfRes.data.status === 'duplicate')) {
      const txStatus: 'committed' | 'duplicate' = cfRes.data.status;
      const d = cfRes.data;
      const confirmedBalance = Math.max(0, Number(d.points ?? vault.points));
      const confirmedTotal = Math.max(confirmedBalance, Number(d.totalEarned ?? vault.totalEarned));
      const confirmedToday = Math.max(0, Number(d.todayPoints ?? vault.todayPoints));
      const confirmedStreak = Math.max(vault.streakDays, Number(d.streakDays ?? vault.streakDays));
      const confirmedApprovedUsd = Math.max(vault.approvedBalanceUSD || 0, Number(d.approvedBalanceUSD ?? 0));
      const verifiedEntry: PointsLedgerEntry = d.entry
        ? { ...d.entry, uid, status: 'verified' }
        : { ...localEntry, balanceAfter: confirmedBalance, status: 'verified' };

      saveLocalPointsVault(uid, {
        ...vault,
        uid,
        points: confirmedBalance,
        todayPoints: confirmedToday,
        todayDateKey: todayKey,
        totalEarned: confirmedTotal,
        streakDays: confirmedStreak,
        approvedBalanceUSD: confirmedApprovedUsd,
        eligiblePoints: Math.max(vault.eligiblePoints, Number(d.eligiblePoints ?? 0)),
        totalEligiblePointsEarned: Math.max(vault.totalEligiblePointsEarned, Number(d.totalEligiblePointsEarned ?? 0)),
        convertedDollarBalance: Math.max(vault.convertedDollarBalance, Number(d.convertedDollarBalance ?? 0)),
        taskPoints: Math.max(vault.taskPoints || 0, Number(d.taskPoints ?? 0)),
        activityXp: Math.max(vault.activityXp, Number(d.activityXp ?? 0)),
        dailyRewardPoints: Math.max(vault.dailyRewardPoints, Number(d.dailyRewardPoints ?? 0)),
        referralPoints: Math.max(vault.referralPoints, Number(d.referralPoints ?? 0)),
        lastVerifiedAt: nowIso,
        pendingTxs: remainingPendingOthers,
        verifiedTxs: [verifiedEntry, ...vault.verifiedTxs.filter((t) => t.txId !== cleanTxId)].slice(0, 200),
      });

      return {
        status: txStatus,
        txId: cleanTxId,
        balance: confirmedBalance,
        totalEarned: confirmedTotal,
        category,
        eligiblePoints: Math.max(vault.eligiblePoints, Number(d.eligiblePoints ?? 0)),
        totalEligiblePointsEarned: Math.max(vault.totalEligiblePointsEarned, Number(d.totalEligiblePointsEarned ?? 0)),
        convertedDollarBalance: Math.max(vault.convertedDollarBalance, Number(d.convertedDollarBalance ?? 0)),
        approvedBalanceUSD: confirmedApprovedUsd,
        taskPoints: Math.max(vault.taskPoints || 0, Number(d.taskPoints ?? 0)),
        activityXp: Math.max(vault.activityXp, Number(d.activityXp ?? 0)),
        dailyRewardPoints: Math.max(vault.dailyRewardPoints, Number(d.dailyRewardPoints ?? 0)),
        referralPoints: Math.max(vault.referralPoints, Number(d.referralPoints ?? 0)),
        entry: verifiedEntry,
      };
    }

    if (cfRes.status === 400 || cfRes.status === 409) {
      return {
        status: 'rejected',
        txId: cleanTxId,
        balance: vault.points,
        totalEarned: vault.totalEarned,
        approvedBalanceUSD: vault.approvedBalanceUSD,
        reason: cfRes.data?.reason || cfRes.error || 'Wallet transaction rejected by server.',
      };
    }

    // Hold reward safely in pendingTxs when Cloudflare D1 API is offline/unreachable (never hit Firestore!)
    const pendingEntryCf: PointsLedgerEntry = {
      ...localEntry,
      balanceAfter: vault.points,
      status: 'pending_sync',
    };
    const cfIsPermDenied = cfRes.status === 403;
    const cfIsUnauth = cfRes.status === 401;
    const cfIsServiceUnavailable = cfRes.status === 503 || cfRes.status === 502 || cfRes.status === 504;
    const cfErrorClass: FirestoreErrorClassification = cfIsPermDenied
      ? 'permission_denied'
      : cfIsUnauth
        ? 'unauthenticated'
        : cfIsServiceUnavailable
          ? 'service_unavailable'
          : 'offline';
    const cfRequiresReauth = cfIsPermDenied || cfIsUnauth;
    const cfErrorCode = cfRes.status ? `http-${cfRes.status}` : 'unavailable';
    if (!(isOfflineReplay && alreadyInPendingLocal)) {
      saveLocalPointsVault(uid, {
        ...vault,
        pendingTxs: [pendingEntryCf, ...remainingPendingOthers].slice(0, 100),
      });
      queueWriteLocally({
        type: 'atomicPointsTx',
        payload: {
          uid,
          txId: cleanTxId,
          pointsDelta: walletDelta,
          reason: reason.slice(0, 200),
          activityRef: activityRef.slice(0, 100),
          category,
          sdkVerified: Boolean(sdkVerified),
          adStatus,
          adFormat,
          email,
          displayName,
          streakDays,
          requiresReauth: cfRequiresReauth,
        },
        timestamp: Date.now(),
        lastErrorCode: cfIsPermDenied
          ? 'permission-denied'
          : cfIsUnauth
            ? 'unauthenticated'
            : cfIsServiceUnavailable
              ? 'service-unavailable'
              : cfErrorCode,
        requiresReauth: cfRequiresReauth,
        nextRetryAt: Date.now() + 15_000,
      });
    }
    return {
      status: 'queued_offline',
      txId: cleanTxId,
      balance: vault.points,
      totalEarned: vault.totalEarned,
      category,
      eligiblePoints: vault.eligiblePoints,
      totalEligiblePointsEarned: vault.totalEligiblePointsEarned,
      convertedDollarBalance: vault.convertedDollarBalance,
      approvedBalanceUSD: vault.approvedBalanceUSD,
      dollarsConvertedNow: 0,
      taskPoints: vault.taskPoints || 0,
      activityXp: vault.activityXp,
      dailyRewardPoints: vault.dailyRewardPoints,
      referralPoints: vault.referralPoints,
      entry: vault.pendingTxs.find((t) => t.txId === cleanTxId) || pendingEntryCf,
      reason:
        cfRes.error ||
        (cfIsPermDenied
          ? 'Authorization denied by wallet service — reward held safely in pending queue.'
          : cfIsUnauth
            ? 'Sign in required to verify reward — held safely in pending queue.'
            : 'Cloudflare wallet verification temporarily unavailable — reward held safely in pending queue.'),
      errorClassification: cfErrorClass,
      errorCode: cfErrorCode,
      requiresReauth: cfRequiresReauth,
    };
  }

  // Legacy Firebase Auth fallback (only when no Cloudflare session token is active)
  const db = getFirestoreDB();
  let firestorePermissionDenied = false;
  let firestoreServiceUnavailable = isFirestoreServiceUnavailableBlocked();
  let errorClassification: FirestoreErrorClassification | undefined = firestoreServiceUnavailable
    ? 'service_unavailable'
    : undefined;
  let errorCode: string | undefined = firestoreServiceUnavailable ? 'service-unavailable' : undefined;
  let firestoreFailureReason: string | undefined = firestoreServiceUnavailable
    ? 'Cloud reward verification is temporarily paused; holding reward safely in pending verification queue.'
    : undefined;
  const sessionCheck =
    db && !firestoreServiceUnavailable
      ? await verifyFirebaseSessionForUid(uid)
      : firestoreServiceUnavailable
        ? ({ ok: false, reason: 'offline' } as const)
        : ({ ok: false, reason: 'unauthenticated' } as const);

  if (db && !firestoreServiceUnavailable && sessionCheck.ok) {
    const executeLedgerTransaction = async () => {
      const userRef = doc(db, 'users', uid);
      const ledgerRef = doc(db, 'users', uid, 'reward_ledger', cleanTxId);
      const adVerifyRef =
        category === 'verified_rewarded_ad'
          ? doc(db, 'users', uid, 'ad_reward_verifications', cleanTxId)
          : null;

      return runTransaction(db, async (tx) => {
        const [existingLedgerSnap, userSnap] = await Promise.all([
          tx.get(ledgerRef),
          tx.get(userRef),
        ]);

        const serverData = userSnap.exists() ? userSnap.data() : {};
        const serverPoints = typeof serverData.points === 'number' ? Math.max(0, serverData.points) : 0;
        const serverTotal = typeof serverData.totalEarned === 'number' ? Math.max(serverData.totalEarned, serverPoints) : serverPoints;
        const serverToday =
          serverData.lastActiveDate === todayKey && typeof serverData.todayPoints === 'number'
            ? Math.max(0, serverData.todayPoints)
            : 0;
        const hasServerStreak = typeof serverData.streakDays === 'number';
        const serverStreak = hasServerStreak ? Math.max(0, serverData.streakDays) : 0;

        const serverEligible =
          typeof serverData.eligiblePoints === 'number' ? Math.max(0, serverData.eligiblePoints) : 0;
        const serverTotalEligible =
          typeof serverData.totalEligiblePointsEarned === 'number'
            ? Math.max(serverEligible, serverData.totalEligiblePointsEarned)
            : serverEligible;
        const serverConvertedUsd =
          typeof serverData.convertedDollarBalance === 'number'
            ? Math.max(0, serverData.convertedDollarBalance)
            : 0;
        const serverConversionCount =
          typeof serverData.conversionCount === 'number'
            ? Math.max(0, serverData.conversionCount)
            : Math.floor(serverConvertedUsd);
        const serverTaskPoints =
          typeof serverData.taskPoints === 'number' ? Math.max(0, serverData.taskPoints) : 0;
        const serverActivityXp =
          typeof serverData.activityXp === 'number' ? Math.max(0, serverData.activityXp) : 0;
        const serverDailyRewardPoints =
          typeof serverData.dailyRewardPoints === 'number' ? Math.max(0, serverData.dailyRewardPoints) : 0;
        const serverReferralPoints =
          typeof serverData.referralPoints === 'number' ? Math.max(0, serverData.referralPoints) : 0;

        if (existingLedgerSnap.exists()) {
          return {
            duplicate: true as const,
            balance: serverPoints,
            totalEarned: serverTotal,
            todayPoints: serverToday,
            streakDays: serverStreak,
            serverCat: {
              eligiblePoints: serverEligible,
              totalEligiblePointsEarned: serverTotalEligible,
              convertedDollarBalance: serverConvertedUsd,
              conversionCount: serverConversionCount,
              conversionTxs: vault.conversionTxs,
              taskPoints: serverTaskPoints,
              taskRewardTxs: vault.taskRewardTxs,
              activityXp: serverActivityXp,
              activityXpTxs: vault.activityXpTxs,
              dailyRewardPoints: serverDailyRewardPoints,
              dailyRewardTxs: vault.dailyRewardTxs,
              referralPoints: serverReferralPoints,
              referralTxs: vault.referralTxs,
              conversionRecord: undefined,
            },
          };
        }

        if (walletDelta < 0 && serverPoints + walletDelta < 0) {
          throw new Error('INSUFFICIENT_SERVER_POINTS');
        }

        const nextServerBalance = Math.max(0, serverPoints + walletDelta);
        const nextServerTotal = walletDelta > 0 ? serverTotal + walletDelta : serverTotal;
        const nextServerToday = walletDelta > 0 ? serverToday + walletDelta : serverToday;
        const nextServerStreak =
          typeof streakDays === 'number'
            ? userSnap.exists()
              ? Math.min(serverStreak + 1, Math.max(serverStreak, Math.round(streakDays)))
              : Math.min(1, Math.max(0, Math.round(streakDays)))
            : serverStreak;

        const serverBaselineVault: LocalPointsVault = {
          ...vault,
          uid,
          points: serverPoints,
          todayPoints: serverToday,
          totalEarned: serverTotal,
          streakDays: serverStreak,
          eligiblePoints: serverEligible,
          totalEligiblePointsEarned: serverTotalEligible,
          convertedDollarBalance: serverConvertedUsd,
          conversionCount: serverConversionCount,
          taskPoints: serverTaskPoints,
          activityXp: serverActivityXp,
          dailyRewardPoints: serverDailyRewardPoints,
          referralPoints: serverReferralPoints,
        };

        const serverEntry: PointsLedgerEntry = {
          ...localEntry,
          balanceAfter: nextServerBalance,
          status: 'verified',
        };

        const serverCatUpdate = applyCategoryBalances(
          serverBaselineVault,
          category,
          cleanDelta,
          serverEntry,
          nowIso,
          conversionThresholdOverride
        );

        tx.set(ledgerRef, {
          txId: cleanTxId,
          uid,
          points: Math.round(walletDelta),
          balanceAfter: Math.round(nextServerBalance),
          reason: (reason || 'Reward transaction').slice(0, 200),
          activityRef: activityRef.slice(0, 100),
          category,
          sdkVerified: Boolean(sdkVerified),
          status: 'verified',
          createdAt: nowIso,
          serverCreatedAt: serverTimestamp(),
        });

        if (adVerifyRef) {
          tx.set(adVerifyRef, {
            uid,
            txId: cleanTxId,
            format: adFormat || 'rewarded',
            placement: activityRef.slice(0, 100),
            perkType: 'in_app_perk',
            perkAmount: 1,
            walletPointsDelta: 0,
            cashValueUsd: 0,
            sdkVerified: true,
            adStatus: 'reward_earned',
            verifiedAt: nowIso,
          });
        }

        const userPatch: Record<string, any> = {
          uid,
          points: Math.round(nextServerBalance),
          totalEarned: Math.round(nextServerTotal),
          todayPoints: Math.round(nextServerToday),
          streakDays: Math.round(nextServerStreak),
          taskPoints: Math.round(serverCatUpdate.taskPoints),
          activityXp: Math.round(serverCatUpdate.activityXp),
          dailyRewardPoints: Math.round(serverCatUpdate.dailyRewardPoints),
          referralPoints: Math.round(serverCatUpdate.referralPoints),
          lastActiveDate: todayKey,
          updatedAt: nowIso,
          serverUpdatedAt: serverTimestamp(),
        };
        if (email) userPatch.email = email;
        if (displayName) userPatch.displayName = displayName;
        if (!userSnap.exists()) {
          userPatch.eligiblePoints = 0;
          userPatch.totalEligiblePointsEarned = 0;
          userPatch.convertedDollarBalance = 0;
          userPatch.approvedBalanceUSD = 0;
          userPatch.role = 'member';
        }

        tx.set(userRef, userPatch, { merge: true });

        return {
          duplicate: false as const,
          balance: nextServerBalance,
          totalEarned: nextServerTotal,
          todayPoints: nextServerToday,
          streakDays: nextServerStreak,
          serverCat: serverCatUpdate,
        };
      });
    };

    try {
      let txOutcome: Awaited<ReturnType<typeof executeLedgerTransaction>>;
      try {
        txOutcome = await executeLedgerTransaction();
      } catch (firstErr: any) {
        if (
          !isServiceLevelFirestoreUnavailable(firstErr) &&
          isPermissionOrAuthError(firstErr) &&
          auth.currentUser?.uid === uid
        ) {
          const refreshed = await getFreshFirebaseIdToken(true).catch(() => null);
          if (refreshed) {
            txOutcome = await executeLedgerTransaction();
          } else {
            throw firstErr;
          }
        } else {
          throw firstErr;
        }
      }

      clearFirestoreServiceUnavailable();

      if (txOutcome.duplicate) {
        const verifiedBalance = Math.max(0, txOutcome.balance);
        const dupApprovedUsd = Math.max(vault.approvedBalanceUSD || 0, txOutcome.serverCat.convertedDollarBalance);
        if (alreadyInPendingLocal || !alreadyInVerifiedLocal) {
          saveLocalPointsVault(uid, {
            ...vault,
            points: verifiedBalance,
            todayPoints: Math.max(txOutcome.todayPoints, vault.todayPoints),
            totalEarned: Math.max(txOutcome.totalEarned, verifiedBalance),
            approvedBalanceUSD: dupApprovedUsd,
            taskPoints: Math.max(vault.taskPoints || 0, txOutcome.serverCat.taskPoints),
            pendingTxs: remainingPendingOthers,
            verifiedTxs: [
              { ...localEntry, balanceAfter: txOutcome.balance, status: 'verified' as const },
              ...vault.verifiedTxs.filter((t) => t.txId !== cleanTxId),
            ].slice(0, 200),
          });
        }
        return {
          status: 'duplicate',
          txId: cleanTxId,
          balance: verifiedBalance,
          totalEarned: Math.max(txOutcome.totalEarned, verifiedBalance),
          category,
          eligiblePoints: txOutcome.serverCat.eligiblePoints,
          totalEligiblePointsEarned: txOutcome.serverCat.totalEligiblePointsEarned,
          convertedDollarBalance: txOutcome.serverCat.convertedDollarBalance,
          approvedBalanceUSD: dupApprovedUsd,
          taskPoints: txOutcome.serverCat.taskPoints,
          activityXp: txOutcome.serverCat.activityXp,
          dailyRewardPoints: txOutcome.serverCat.dailyRewardPoints,
          referralPoints: txOutcome.serverCat.referralPoints,
        };
      }

      const verifiedEntry: PointsLedgerEntry = {
        ...localEntry,
        balanceAfter: txOutcome.balance,
        status: 'verified',
      };
      const committedCat = txOutcome.serverCat;
      const finalConfirmedBalance = Math.max(0, txOutcome.balance);
      const finalConfirmedTotal = Math.max(txOutcome.totalEarned, finalConfirmedBalance);
      const committedApprovedUsd = Math.max(
        vault.approvedBalanceUSD || 0,
        +((vault.approvedBalanceUSD || 0) + (committedCat.conversionRecord?.dollarsAdded || 0)).toFixed(2),
        committedCat.convertedDollarBalance
      );

      const nextVault: LocalPointsVault = {
        ...vault,
        points: finalConfirmedBalance,
        todayPoints: txOutcome.todayPoints,
        todayDateKey: todayKey,
        totalEarned: finalConfirmedTotal,
        streakDays: txOutcome.streakDays,
        approvedBalanceUSD: committedApprovedUsd,
        eligiblePoints: committedCat.eligiblePoints,
        totalEligiblePointsEarned: committedCat.totalEligiblePointsEarned,
        convertedDollarBalance: committedCat.convertedDollarBalance,
        conversionCount: committedCat.conversionCount,
        conversionTxs: committedCat.conversionTxs,
        taskPoints: committedCat.taskPoints,
        taskRewardTxs: committedCat.taskRewardTxs,
        activityXp: committedCat.activityXp,
        activityXpTxs: committedCat.activityXpTxs,
        dailyRewardPoints: committedCat.dailyRewardPoints,
        dailyRewardTxs: committedCat.dailyRewardTxs,
        referralPoints: committedCat.referralPoints,
        referralTxs: committedCat.referralTxs,
        lastVerifiedAt: nowIso,
        pendingTxs: remainingPendingOthers,
        verifiedTxs: [verifiedEntry, ...vault.verifiedTxs.filter((t) => t.txId !== cleanTxId)].slice(0, 200),
      };
      saveLocalPointsVault(uid, nextVault);

      safeLog('Wallet', 'info', 'Committed verified wallet transaction', {
        txId: cleanTxId,
        category,
        walletDelta,
      });

      return {
        status: 'committed',
        txId: cleanTxId,
        balance: finalConfirmedBalance,
        totalEarned: finalConfirmedTotal,
        category,
        eligiblePoints: committedCat.eligiblePoints,
        totalEligiblePointsEarned: committedCat.totalEligiblePointsEarned,
        convertedDollarBalance: committedCat.convertedDollarBalance,
        approvedBalanceUSD: committedApprovedUsd,
        dollarsConvertedNow: committedCat.conversionRecord?.dollarsAdded || 0,
        taskPoints: committedCat.taskPoints,
        activityXp: committedCat.activityXp,
        dailyRewardPoints: committedCat.dailyRewardPoints,
        referralPoints: committedCat.referralPoints,
        entry: verifiedEntry,
        conversion: committedCat.conversionRecord,
      };
    } catch (err: any) {
      if (err?.message === 'INSUFFICIENT_SERVER_POINTS') {
        return {
          status: 'rejected',
          txId: cleanTxId,
          balance: vault.points,
          totalEarned: vault.totalEarned,
          approvedBalanceUSD: vault.approvedBalanceUSD,
          reason: 'Insufficient verified balance.',
        };
      }
      const cls = classifyFirestoreError(err);
      errorClassification = cls;
      const serviceErr = cls === 'service_unavailable';
      if (serviceErr) {
        firestoreServiceUnavailable = true;
        markFirestoreServiceUnavailable(err, 'commitAtomicPointsTransaction', {
          targetUid: uid,
          path: `users/${uid}/reward_ledger/${cleanTxId}`,
        });
      } else if (cls === 'quota_exceeded') {
        notifyServerBusy();
      }
      const isPermDenied = cls === 'permission_denied';
      const isUnauth = cls === 'unauthenticated';
      firestorePermissionDenied = isPermDenied || isUnauth;
      errorCode = serviceErr
        ? 'service-unavailable'
        : isPermDenied
          ? 'permission-denied'
          : isUnauth
            ? 'unauthenticated'
            : cls === 'quota_exceeded'
              ? 'resource-exhausted'
              : cls === 'offline'
                ? 'unavailable'
                : String(err?.code || 'unavailable');
      firestoreFailureReason = serviceErr
        ? 'Cloud reward verification is temporarily unavailable; holding reward safely in pending verification queue.'
        : isPermDenied
          ? 'Authorization error while verifying reward — held safely in pending queue until permissions are restored.'
          : isUnauth
            ? 'Sign in required to verify reward — held safely in pending queue until signed in.'
            : cls === 'offline'
              ? 'Service temporarily unreachable — reward held safely in pending verification queue.'
              : 'Saved offline — pending verification once online.';
      const nowMs = Date.now();
      if (nowMs - lastPendingQueueWarnAt >= 30_000) {
        lastPendingQueueWarnAt = nowMs;
        safeLog('Wallet', 'warn', 'Firestore transaction failed; holding reward in pending verification queue', {
          category,
          errorClassification: cls,
          errorCategory:
            firestorePermissionDenied
              ? 'authorization'
              : serviceErr
                ? 'service_unavailable'
                : cls === 'quota_exceeded'
                  ? 'quota_exceeded'
                  : 'transient',
          serviceUnavailable: serviceErr,
          permissionDenied: isPermDenied,
          unauthenticated: isUnauth,
          code: errorCode,
          ...buildSafeFirestoreDiagContext(uid, `users/${uid}/reward_ledger/${cleanTxId}`),
        });
      }
    }
  } else if (db && !sessionCheck.ok && !firestoreServiceUnavailable) {
    const isUidMismatch = sessionCheck.reason === 'uid_mismatch';
    const isOffline = sessionCheck.reason === 'offline';
    firestorePermissionDenied = !isOffline;
    errorClassification = isOffline
      ? 'offline'
      : isUidMismatch
        ? 'permission_denied'
        : 'unauthenticated';
    errorCode = isOffline
      ? 'unavailable'
      : isUidMismatch
        ? 'permission-denied'
        : 'unauthenticated';
    firestoreFailureReason = isOffline
      ? 'Offline — reward queued pending verification once online.'
      : isUidMismatch
        ? 'Account authorization mismatch — reward held safely in pending verification queue.'
        : 'Account sign-in required — reward held safely in pending verification queue.';
    if (!isOffline) {
      const nowMs = Date.now();
      if (nowMs - lastPendingQueueWarnAt >= 30_000) {
        lastPendingQueueWarnAt = nowMs;
        safeLog('Wallet', 'warn', 'Skipped Firestore transaction because auth session check failed', {
          category,
          sessionReason: sessionCheck.reason,
          errorClassification,
          code: errorCode,
          ...buildSafeFirestoreDiagContext(uid, `users/${uid}/reward_ledger/${cleanTxId}`),
        });
      }
    }
  } else if (!db && !firestoreServiceUnavailable) {
    errorClassification = 'offline';
    errorCode = 'unavailable';
  }

  // CRITICAL: Unconfirmed / failed-sync / permission-denied rewards MUST NEVER be added to
  // confirmed/spendable vault.points, totalEarned, taskPoints, or approvedBalanceUSD!
  // Hold them strictly in pendingTxs until Firestore confirms commitment.
  const pendingEntry: PointsLedgerEntry = {
    ...localEntry,
    balanceAfter: vault.points,
    status: 'pending_sync',
  };

  if (isOfflineReplay && alreadyInPendingLocal) {
    return {
      status: 'queued_offline',
      txId: cleanTxId,
      balance: vault.points,
      totalEarned: vault.totalEarned,
      category,
      eligiblePoints: vault.eligiblePoints,
      totalEligiblePointsEarned: vault.totalEligiblePointsEarned,
      convertedDollarBalance: vault.convertedDollarBalance,
      approvedBalanceUSD: vault.approvedBalanceUSD,
      dollarsConvertedNow: 0,
      taskPoints: vault.taskPoints || 0,
      activityXp: vault.activityXp,
      dailyRewardPoints: vault.dailyRewardPoints,
      referralPoints: vault.referralPoints,
      entry: vault.pendingTxs.find((t) => t.txId === cleanTxId) || pendingEntry,
      reason: firestoreFailureReason,
      errorClassification,
      errorCode,
      requiresReauth: firestorePermissionDenied,
    };
  }

  const queuedVault: LocalPointsVault = {
    ...vault,
    points: vault.points,
    todayPoints: vault.todayPoints,
    todayDateKey: todayKey,
    totalEarned: vault.totalEarned,
    approvedBalanceUSD: vault.approvedBalanceUSD,
    pendingTxs: [pendingEntry, ...remainingPendingOthers].slice(0, 100),
  };
  saveLocalPointsVault(uid, queuedVault);

  queueWriteLocally({
    type: 'atomicPointsTx',
    payload: {
      uid,
      txId: cleanTxId,
      pointsDelta: walletDelta,
      reason: reason.slice(0, 200),
      activityRef: activityRef.slice(0, 100),
      category,
      sdkVerified: Boolean(sdkVerified),
      adStatus,
      adFormat,
      email,
      displayName,
      streakDays,
      requiresReauth: firestorePermissionDenied,
    },
    timestamp: Date.now(),
    lastErrorCode: firestoreServiceUnavailable
      ? 'service-unavailable'
      : errorCode || (firestorePermissionDenied ? 'permission-denied' : 'unavailable'),
    requiresReauth: firestorePermissionDenied,
    nextRetryAt: Date.now() + 15_000,
  });

  return {
    status: 'queued_offline',
    txId: cleanTxId,
    balance: vault.points,
    totalEarned: vault.totalEarned,
    category,
    eligiblePoints: vault.eligiblePoints,
    totalEligiblePointsEarned: vault.totalEligiblePointsEarned,
    convertedDollarBalance: vault.convertedDollarBalance,
    approvedBalanceUSD: vault.approvedBalanceUSD,
    dollarsConvertedNow: 0,
    taskPoints: vault.taskPoints || 0,
    activityXp: vault.activityXp,
    dailyRewardPoints: vault.dailyRewardPoints,
    referralPoints: vault.referralPoints,
    entry: pendingEntry,
    reason: firestoreFailureReason || 'Reward pending verification — not yet credited to spendable balance.',
    errorClassification,
    errorCode,
    requiresReauth: firestorePermissionDenied,
  };
}

/**
 * STRICT PRODUCTION POLICY:
 * Rewarded Ads unlock non-cash in-app perks ONLY ($0.00 cash / 0 wallet points).
 * Records an idempotent non-cash verification audit entry when SDK-verified without
 * ever incrementing points, eligiblePoints, or dollar balances.
 */
export async function commitVerifiedRewardedAdPoint(params: {
  uid?: string;
  txId: string;
  adFormat: 'rewarded' | 'rewarded_interstitial';
  placement: string;
  sdkVerified: boolean;
  adStatus: 'reward_earned' | 'dismissed_no_reward' | 'unavailable' | 'blocked_invalid' | 'duplicate_blocked';
  conversionThresholdOverride?: number;
  email?: string | null;
  displayName?: string | null;
  streakDays?: number;
}): Promise<AtomicTxResult> {
  const vault = readLocalPointsVault(params.uid);
  if (
    !params.txId ||
    !params.placement ||
    !params.sdkVerified ||
    params.adStatus !== 'reward_earned' ||
    (params.adFormat !== 'rewarded' && params.adFormat !== 'rewarded_interstitial')
  ) {
    return {
      status: 'rejected',
      txId: params.txId || '',
      balance: vault.points,
      totalEarned: vault.totalEarned,
      eligiblePoints: vault.eligiblePoints,
      totalEligiblePointsEarned: vault.totalEligiblePointsEarned,
      convertedDollarBalance: vault.convertedDollarBalance,
      approvedBalanceUSD: vault.approvedBalanceUSD,
      dollarsConvertedNow: 0,
      reason: 'Rewarded ad not verified for non-cash in-app perk.',
    };
  }

  const cleanTxId = sanitizeTxId(params.txId);
  const alreadyRecorded = vault.verifiedTxs.some((t) => t.txId === cleanTxId);
  if (alreadyRecorded) {
    return {
      status: 'duplicate',
      txId: cleanTxId,
      balance: vault.points,
      totalEarned: vault.totalEarned,
      eligiblePoints: vault.eligiblePoints,
      totalEligiblePointsEarned: vault.totalEligiblePointsEarned,
      convertedDollarBalance: vault.convertedDollarBalance,
      approvedBalanceUSD: vault.approvedBalanceUSD,
      dollarsConvertedNow: 0,
      reason: 'Duplicate rewarded ad nonce blocked.',
    };
  }

  const nowIso = new Date().toISOString();
  const auditEntry: PointsLedgerEntry = {
    txId: cleanTxId,
    uid: params.uid || 'local',
    points: 0,
    balanceAfter: vault.points,
    reason: `Non-Cash Ad Perk (${params.placement})`,
    activityRef: `ad_perk_${params.placement}`.slice(0, 100),
    category: 'verified_rewarded_ad',
    status: 'verified',
    createdAt: nowIso,
  };

  saveLocalPointsVault(params.uid, {
    ...vault,
    verifiedTxs: [auditEntry, ...vault.verifiedTxs.filter((t) => t.txId !== cleanTxId)].slice(0, 200),
  });

  const hasMatchingCfSession = shouldUseCloudflareWalletForUid(params.uid);
  if (!hasMatchingCfSession && isAuthenticatedUid(params.uid) && !isFirestoreServiceUnavailableBlocked()) {
    const adSession = await verifyFirebaseSessionForUid(params.uid);
    const db = adSession.ok ? getFirestoreDB() : null;
    if (db) {
      try {
        await Promise.race([
          setDoc(
            doc(db, 'users', params.uid, 'ad_reward_verifications', cleanTxId),
            {
              uid: params.uid,
              txId: cleanTxId,
              format: params.adFormat,
              placement: params.placement.slice(0, 100),
              perkType: 'in_app_perk',
              perkAmount: 1,
              walletPointsDelta: 0,
              cashValueUsd: 0,
              sdkVerified: true,
              adStatus: 'reward_earned',
              verifiedAt: nowIso,
            },
            { merge: false }
          ),
          new Promise<void>((resolve) => setTimeout(resolve, 1500)),
        ]);
      } catch {
        // Never disrupt user or reduce existing balance if optional audit log write is offline
      }
    }
  }

  return {
    status: 'committed',
    txId: cleanTxId,
    balance: vault.points,
    totalEarned: vault.totalEarned,
    category: 'verified_rewarded_ad',
    eligiblePoints: vault.eligiblePoints,
    totalEligiblePointsEarned: vault.totalEligiblePointsEarned,
    convertedDollarBalance: vault.convertedDollarBalance,
    approvedBalanceUSD: vault.approvedBalanceUSD,
    dollarsConvertedNow: 0,
    entry: auditEntry,
    reason: 'Non-cash in-app perk unlocked (0 wallet points / $0.00 cash).',
  };
}

/**
 * Records non-cash Activity XP (quizzes, mini-games, daily check-ins, videos).
 * NEVER modifies eligiblePoints or convertedDollarBalance ($0.00).
 */
export async function commitActivityXp(params: {
  uid?: string;
  txId: string;
  xpDelta: number;
  reason: string;
  activityRef: string;
}): Promise<AtomicTxResult> {
  return commitAtomicPointsTransaction({
    uid: params.uid,
    txId: params.txId,
    pointsDelta: Math.max(0, Math.round(params.xpDelta)),
    reason: params.reason,
    activityRef: params.activityRef,
    category: 'activity_xp',
  });
}

/**
 * Credits persistent JoyPoints upon verified completion of an in-app task, game, check-in,
 * weekly milestone, or vlog publish WITHOUT requiring an AdMob ad and WITHOUT altering
 * cash-convertible eligiblePoints / convertedDollarBalance.
 */
export async function commitTaskRewardPoints(params: {
  uid?: string;
  txId: string;
  pointsDelta: number;
  reason: string;
  activityRef: string;
  email?: string | null;
  displayName?: string | null;
  streakDays?: number;
}): Promise<AtomicTxResult> {
  const cleanAmount = Math.round(params.pointsDelta);
  if (!Number.isFinite(cleanAmount) || cleanAmount < 1 || cleanAmount > 500) {
    return {
      status: 'rejected',
      txId: params.txId,
      balance: readLocalPointsVault(params.uid).points,
      totalEarned: readLocalPointsVault(params.uid).totalEarned,
      reason: 'Task reward must be between 1 and 500 points.',
    };
  }
  return commitAtomicPointsTransaction({
    uid: params.uid,
    txId: params.txId,
    pointsDelta: cleanAmount,
    reason: params.reason,
    activityRef: params.activityRef,
    category: 'task_reward',
    email: params.email,
    displayName: params.displayName,
    streakDays: params.streakDays,
  });
}

/**
 * Legacy helper now strictly enforces non-cash boundary:
 * non-ad activities CANNOT mint cash-convertible eligible points.
 */
export async function recordEligibleActivityPoint(params: {
  uid?: string;
  txId: string;
  reason: string;
  activityRef: string;
  conversionThresholdOverride?: number;
  email?: string | null;
  displayName?: string | null;
}): Promise<AtomicTxResult> {
  return {
    status: 'rejected',
    txId: params.txId,
    balance: readLocalPointsVault(params.uid).points,
    totalEarned: readLocalPointsVault(params.uid).totalEarned,
    reason: 'Non-ad activity cannot mint eligible cash points.',
  };
}

/**
 * Loads the authoritative server points balance and recent verified ledger history.
 * - NEVER returns a false zero balance when Firestore is temporarily unavailable.
 * - Keeps approvedBalanceUSD strictly separate from points.
 * - Automatically detects & safely reconciles verified ledger mismatches with audit logging.
 */
export async function loadVerifiedUserBalance(
  uid: string,
  options?: { forceRefresh?: boolean }
): Promise<VerifiedBalanceLoadResult> {
  const vault = readLocalPointsVault(uid);
  const buildCachedResult = (
    errorReason: string,
    errorClassification?: FirestoreErrorClassification,
    errorCode?: string
  ): VerifiedBalanceLoadResult => ({
    syncStatus: 'cached_unverified',
    points: vault.points,
    todayPoints: vault.todayPoints,
    totalEarned: Math.max(vault.totalEarned, vault.points),
    streakDays: vault.streakDays,
    approvedBalanceUSD: vault.approvedBalanceUSD,
    pendingSyncCount: vault.pendingTxs.length,
    transactions: [...vault.pendingTxs, ...vault.verifiedTxs].slice(0, 150),
    errorReason,
    errorClassification,
    errorCode,
  });

  if (isFirestoreServiceUnavailableBlocked()) {
    return buildCachedResult(
      'Cloud verification paused temporarily; showing last confirmed balance.',
      'service_unavailable',
      'service-unavailable'
    );
  }

  const existingLoad = inFlightBalanceLoadMap.get(uid);
  if (existingLoad) {
    return existingLoad;
  }

  const lastLoadedAt = lastVerifiedBalanceLoadAtMap.get(uid) || 0;
  if (!options?.forceRefresh && vault.lastVerifiedAt && Date.now() - lastLoadedAt < 10_000) {
    return {
      syncStatus: 'verified',
      points: vault.points,
      todayPoints: vault.todayPoints,
      totalEarned: Math.max(vault.totalEarned, vault.points),
      streakDays: vault.streakDays,
      approvedBalanceUSD: vault.approvedBalanceUSD,
      pendingSyncCount: vault.pendingTxs.length,
      transactions: [...vault.pendingTxs, ...vault.verifiedTxs].slice(0, 150),
      pointsResetMigrationId: vault.pointsResetMigrationId,
      pointsResetAt: vault.pointsResetAt,
    };
  }

  const loadPromise = executeLoadVerifiedUserBalance(uid).finally(() => {
    if (inFlightBalanceLoadMap.get(uid) === loadPromise) {
      inFlightBalanceLoadMap.delete(uid);
    }
  });
  inFlightBalanceLoadMap.set(uid, loadPromise);
  return loadPromise;
}

async function executeLoadVerifiedUserBalance(uid: string): Promise<VerifiedBalanceLoadResult> {
  const vault = readLocalPointsVault(uid);
  const todayKey = getLocalDateKey();

  // Cloudflare wallet balance & ledger load (opt-in only; defaults to Firebase Firestore)
  if (shouldUseCloudflareWalletForUid(uid)) {
    const cfRes = await apiFetch<{
      ok?: boolean;
      exists?: boolean;
      points?: number;
      totalEarned?: number;
      todayPoints?: number;
      streakDays?: number;
      taskPoints?: number;
      activityXp?: number;
      dailyRewardPoints?: number;
      referralPoints?: number;
      eligiblePoints?: number;
      totalEligiblePointsEarned?: number;
      convertedDollarBalance?: number;
      approvedBalanceUSD?: number;
      transactions?: PointsLedgerEntry[];
    }>(`/api/v1/wallet/balance?todayKey=${encodeURIComponent(todayKey)}`, {
      method: 'GET',
      requireAuth: true,
      timeoutMs: 12_000,
    });

    if (cfRes.ok && cfRes.data) {
      lastVerifiedBalanceLoadAtMap.set(uid, Date.now());
      const d = cfRes.data;
      const serverLedger = Array.isArray(d.transactions) ? d.transactions : [];
      const serverTxIds = new Set(serverLedger.map((t) => t.txId));
      const stillPending = vault.pendingTxs.filter((t) => !serverTxIds.has(t.txId));

      // Preserve existing balance when server account is uninitialized or looks like an empty zero-balance stub
      const serverPointsRaw = Math.max(0, Number(d.points ?? 0));
      const serverLooksEmptyZero =
        Boolean(d.exists) &&
        serverPointsRaw === 0 &&
        serverLedger.length === 0 &&
        vault.points > 0;
      const treatAsServerVerified = Boolean(d.exists) && !serverLooksEmptyZero;
      const confirmedPoints = treatAsServerVerified ? serverPointsRaw : vault.points;
      const confirmedTotal = treatAsServerVerified
        ? Math.max(confirmedPoints, Number(d.totalEarned ?? 0))
        : Math.max(vault.totalEarned, confirmedPoints);
      const confirmedToday = treatAsServerVerified
        ? Math.max(Number(d.todayPoints ?? 0), vault.todayDateKey === todayKey ? vault.todayPoints : 0)
        : vault.todayPoints;
      const confirmedStreak = Math.max(vault.streakDays, Number(d.streakDays ?? 0));
      const confirmedApprovedUsd = Math.max(vault.approvedBalanceUSD || 0, Number(d.approvedBalanceUSD ?? 0));
      const mergedLedger = serverLedger.length > 0 ? serverLedger : vault.verifiedTxs;

      saveLocalPointsVault(uid, {
        ...vault,
        uid,
        points: confirmedPoints,
        todayPoints: confirmedToday,
        todayDateKey: todayKey,
        totalEarned: confirmedTotal,
        streakDays: confirmedStreak,
        approvedBalanceUSD: confirmedApprovedUsd,
        eligiblePoints: Math.max(vault.eligiblePoints, Number(d.eligiblePoints ?? 0)),
        totalEligiblePointsEarned: Math.max(vault.totalEligiblePointsEarned, Number(d.totalEligiblePointsEarned ?? 0)),
        convertedDollarBalance: Math.max(vault.convertedDollarBalance, Number(d.convertedDollarBalance ?? 0)),
        taskPoints: Math.max(vault.taskPoints || 0, Number(d.taskPoints ?? 0)),
        activityXp: Math.max(vault.activityXp, Number(d.activityXp ?? 0)),
        dailyRewardPoints: Math.max(vault.dailyRewardPoints, Number(d.dailyRewardPoints ?? 0)),
        referralPoints: Math.max(vault.referralPoints, Number(d.referralPoints ?? 0)),
        lastVerifiedAt: treatAsServerVerified ? new Date().toISOString() : vault.lastVerifiedAt,
        pendingTxs: stillPending,
        verifiedTxs: mergedLedger,
      });

      return {
        syncStatus: treatAsServerVerified ? 'verified' : d.exists ? 'cached_unverified' : 'new_account',
        points: confirmedPoints,
        todayPoints: confirmedToday,
        totalEarned: confirmedTotal,
        streakDays: confirmedStreak,
        approvedBalanceUSD: confirmedApprovedUsd,
        pendingSyncCount: stillPending.length,
        transactions: [...stillPending, ...mergedLedger].slice(0, 150),
      };
    }

    return {
      syncStatus: 'cached_unverified',
      points: vault.points,
      todayPoints: vault.todayPoints,
      totalEarned: Math.max(vault.totalEarned, vault.points),
      streakDays: vault.streakDays,
      approvedBalanceUSD: vault.approvedBalanceUSD,
      pendingSyncCount: vault.pendingTxs.length,
      transactions: [...vault.pendingTxs, ...vault.verifiedTxs].slice(0, 150),
      errorReason: cfRes.error || 'Showing last confirmed balance while reconnecting to Cloudflare wallet service.',
      errorClassification:
        cfRes.status === 403
          ? 'permission_denied'
          : cfRes.status === 401
            ? 'unauthenticated'
            : cfRes.status === 503 || cfRes.status === 502 || cfRes.status === 504
              ? 'service_unavailable'
              : 'offline',
      errorCode: cfRes.status ? `http-${cfRes.status}` : 'unavailable',
    };
  }

  const sessionCheck = await verifyFirebaseSessionForUid(uid);
  if (!sessionCheck.ok) {
    const isOffline = sessionCheck.reason === 'offline';
    const isUidMismatch = sessionCheck.reason === 'uid_mismatch';
    if (!isOffline) {
      const nowMs = Date.now();
      if (nowMs - lastPendingQueueWarnAt >= 30_000) {
        lastPendingQueueWarnAt = nowMs;
        safeLog('Firestore', 'warn', 'Skipped Firestore balance/ledger read due to auth session check', {
          sessionReason: sessionCheck.reason,
          errorClassification: isUidMismatch ? 'permission_denied' : 'unauthenticated',
          ...buildSafeFirestoreDiagContext(uid, `users/${uid}`),
        });
      }
    }
    return {
      syncStatus: 'cached_unverified',
      points: vault.points,
      todayPoints: vault.todayPoints,
      totalEarned: vault.totalEarned,
      streakDays: vault.streakDays,
      approvedBalanceUSD: vault.approvedBalanceUSD,
      pendingSyncCount: vault.pendingTxs.length,
      transactions: [...vault.pendingTxs, ...vault.verifiedTxs].slice(0, 150),
      errorReason: isOffline
        ? 'Device is offline; showing last confirmed balance.'
        : isUidMismatch
          ? 'Account authorization mismatch; showing last confirmed balance.'
          : 'Waiting for verified account session; showing last confirmed balance.',
      errorClassification: isOffline
        ? 'offline'
        : isUidMismatch
          ? 'permission_denied'
          : 'unauthenticated',
      errorCode: isOffline
        ? 'unavailable'
        : isUidMismatch
          ? 'permission-denied'
          : 'unauthenticated',
    };
  }

  const db = getFirestoreDB();
  if (!db) {
    return {
      syncStatus: 'cached_unverified',
      points: vault.points,
      todayPoints: vault.todayPoints,
      totalEarned: vault.totalEarned,
      streakDays: vault.streakDays,
      approvedBalanceUSD: vault.approvedBalanceUSD,
      pendingSyncCount: vault.pendingTxs.length,
      transactions: [...vault.pendingTxs, ...vault.verifiedTxs].slice(0, 150),
      errorReason: 'Cloud database unavailable; showing last verified balance.',
    };
  }

  try {
    const userRef = doc(db, 'users', uid);
    const ledgerQuery = query(
      collection(db, 'users', uid, 'reward_ledger'),
      orderBy('createdAt', 'desc'),
      limit(150)
    );

    const fetchUserAndLedger = async () => Promise.all([getDoc(userRef), getDocs(ledgerQuery)]);

    let userSnap;
    let ledgerSnap;
    try {
      [userSnap, ledgerSnap] = await fetchUserAndLedger();
    } catch (firstReadErr: any) {
      if (
        !isServiceLevelFirestoreUnavailable(firstReadErr) &&
        isPermissionOrAuthError(firstReadErr) &&
        auth.currentUser?.uid === uid
      ) {
        const refreshed = await getFreshFirebaseIdToken(true).catch(() => null);
        if (refreshed) {
          [userSnap, ledgerSnap] = await fetchUserAndLedger();
        } else {
          throw firstReadErr;
        }
      } else {
        throw firstReadErr;
      }
    }
    clearFirestoreServiceUnavailable();
    lastVerifiedBalanceLoadAtMap.set(uid, Date.now());

    const serverLedger: PointsLedgerEntry[] = ledgerSnap
      ? ledgerSnap.docs.map((d) => {
          const data = d.data();
          return {
            txId: String(data.txId || d.id),
            uid: String(data.uid || uid),
            points: typeof data.points === 'number' ? data.points : 0,
            balanceAfter: typeof data.balanceAfter === 'number' ? data.balanceAfter : undefined,
            reason: String(data.reason || 'Reward transaction'),
            activityRef: String(data.activityRef || data.source || 'activity'),
            category: (data.category as PointCategory) || undefined,
            status: (data.status as LedgerTxStatus) || 'verified',
            createdAt: typeof data.createdAt === 'string' ? data.createdAt : new Date().toISOString(),
            adminEmail: typeof data.adminEmail === 'string' ? data.adminEmail : undefined,
          };
        })
      : vault.verifiedTxs;

    if (!userSnap.exists() && userSnap.metadata?.fromCache) {
      try {
        userSnap = await getDocFromServer(userRef);
      } catch (serverErr: any) {
        const cls = classifyFirestoreError(serverErr);
        const errCode =
          cls === 'service_unavailable'
            ? 'service-unavailable'
            : cls === 'permission_denied'
              ? 'permission-denied'
              : cls === 'unauthenticated'
                ? 'unauthenticated'
                : cls === 'quota_exceeded'
                  ? 'resource-exhausted'
                  : cls === 'offline'
                    ? 'unavailable'
                    : String(serverErr?.code || 'unavailable');
        if (cls === 'service_unavailable') {
          markFirestoreServiceUnavailable(serverErr, 'loadVerifiedUserBalance', {
            targetUid: uid,
            path: `users/${uid}`,
          });
        }
        safeLog('Firestore', 'warn', 'Server profile read failed during balance verification', {
          errorClassification: cls,
          code: errCode,
          ...buildSafeFirestoreDiagContext(uid, `users/${uid}`),
        });
        return {
          syncStatus: 'cached_unverified',
          points: vault.points,
          todayPoints: vault.todayPoints,
          totalEarned: Math.max(vault.totalEarned, vault.points),
          streakDays: vault.streakDays,
          approvedBalanceUSD: vault.approvedBalanceUSD,
          pendingSyncCount: vault.pendingTxs.length,
          transactions: [...vault.pendingTxs, ...vault.verifiedTxs].slice(0, 150),
          errorReason: redactSensitiveText(
            serverErr?.message || 'Unable to verify cloud account right now; showing last confirmed balance.'
          ),
          errorClassification: cls,
          errorCode: errCode,
        };
      }
    }

    if (!userSnap.exists()) {
      return {
        syncStatus: 'new_account',
        points: vault.points,
        todayPoints: vault.todayPoints,
        totalEarned: Math.max(vault.totalEarned, vault.points),
        streakDays: vault.streakDays,
        approvedBalanceUSD: vault.approvedBalanceUSD || 0,
        pendingSyncCount: vault.pendingTxs.length,
        transactions: [...vault.pendingTxs, ...serverLedger].slice(0, 150),
      };
    }

    const data = userSnap.data();
    const serverPoints = typeof data.points === 'number' ? Math.max(0, data.points) : 0;
    const serverTotal = typeof data.totalEarned === 'number' ? Math.max(data.totalEarned, serverPoints) : serverPoints;
    const serverToday =
      data.lastActiveDate === todayKey && typeof data.todayPoints === 'number'
        ? Math.max(0, data.todayPoints)
        : 0;
    const serverStreak = typeof data.streakDays === 'number' ? Math.max(0, data.streakDays) : 0;
    const serverConverted =
      typeof data.convertedDollarBalance === 'number' ? Math.max(0, data.convertedDollarBalance) : 0;
    const serverTotalEligible =
      typeof data.totalEligiblePointsEarned === 'number' ? Math.max(0, data.totalEligiblePointsEarned) : 0;
    const legacyApprovedFromConverted =
      serverConverted > Math.floor(serverTotalEligible / DEFAULT_POINTS_PER_DOLLAR) ? serverConverted : 0;
    const approvedBalanceUSD =
      typeof data.approvedBalanceUSD === 'number'
        ? Math.max(0, data.approvedBalanceUSD, legacyApprovedFromConverted)
        : legacyApprovedFromConverted;

    const serverResetMigrationId =
      typeof data.pointsResetMigrationId === 'string' ? data.pointsResetMigrationId : undefined;
    const serverResetAt =
      typeof data.pointsResetAt === 'string' ? data.pointsResetAt : undefined;

    // Remove any local pendingTxs that are already present in serverLedger
    const serverTxIds = new Set(serverLedger.map((t) => t.txId));
    const stillPending = vault.pendingTxs.filter((t) => {
      if (serverTxIds.has(t.txId)) return false;
      // Ignore stale pre-reset pending transactions if server has completed a controlled reset
      if (serverResetAt && t.createdAt && t.createdAt < serverResetAt) return false;
      return true;
    });

    // CRITICAL BALANCE PROTECTION:
    // - Confirmed spendable balance comes ONLY from authoritative server data (never inflated by unconfirmed pendingTxs)
    // - Existing saved balances (points, $0.01+, $2.50+, eligiblePoints) are strictly preserved
    const confirmedPoints = Math.max(0, serverPoints);
    const confirmedTotal = Math.max(serverTotal, confirmedPoints);

    const updatedVault: LocalPointsVault = {
      ...vault,
      uid,
      points: confirmedPoints,
      todayPoints: Math.max(serverToday, vault.todayDateKey === todayKey ? vault.todayPoints : 0),
      todayDateKey: todayKey,
      totalEarned: confirmedTotal,
      streakDays: Math.max(serverStreak, vault.streakDays),
      approvedBalanceUSD: Math.max(approvedBalanceUSD, vault.approvedBalanceUSD || 0, serverConverted),
      eligiblePoints: Math.max(
        vault.eligiblePoints,
        typeof data.eligiblePoints === 'number' ? Math.max(0, data.eligiblePoints) : 0
      ),
      totalEligiblePointsEarned: Math.max(
        vault.totalEligiblePointsEarned,
        typeof data.totalEligiblePointsEarned === 'number' ? Math.max(0, data.totalEligiblePointsEarned) : 0
      ),
      convertedDollarBalance: Math.max(
        vault.convertedDollarBalance,
        typeof data.convertedDollarBalance === 'number' ? Math.max(0, data.convertedDollarBalance) : 0
      ),
      taskPoints: Math.max(
        vault.taskPoints || 0,
        typeof data.taskPoints === 'number' ? Math.max(0, data.taskPoints) : 0
      ),
      dailyRewardPoints: Math.max(
        vault.dailyRewardPoints,
        typeof data.dailyRewardPoints === 'number' ? Math.max(0, data.dailyRewardPoints) : 0
      ),
      referralPoints: Math.max(
        vault.referralPoints,
        typeof data.referralPoints === 'number' ? Math.max(0, data.referralPoints) : 0
      ),
      pointsResetMigrationId: serverResetMigrationId ?? vault.pointsResetMigrationId,
      pointsResetAt: serverResetAt ?? vault.pointsResetAt,
      lastVerifiedAt: new Date().toISOString(),
      pendingTxs: stillPending,
      verifiedTxs: serverLedger,
    };
    saveLocalPointsVault(uid, updatedVault);

    return {
      syncStatus: 'verified',
      points: confirmedPoints,
      todayPoints: updatedVault.todayPoints,
      totalEarned: confirmedTotal,
      streakDays: updatedVault.streakDays,
      approvedBalanceUSD: updatedVault.approvedBalanceUSD,
      pendingSyncCount: stillPending.length,
      transactions: [...stillPending, ...serverLedger].slice(0, 150),
      pointsResetMigrationId: updatedVault.pointsResetMigrationId,
      pointsResetAt: updatedVault.pointsResetAt,
    };
  } catch (err: any) {
    const cls = classifyFirestoreError(err);
    const errCode =
      cls === 'service_unavailable'
        ? 'service-unavailable'
        : cls === 'permission_denied'
          ? 'permission-denied'
          : cls === 'unauthenticated'
            ? 'unauthenticated'
            : cls === 'quota_exceeded'
              ? 'resource-exhausted'
              : cls === 'offline'
                ? 'unavailable'
                : String(err?.code || 'unavailable');
    if (cls === 'service_unavailable') {
      markFirestoreServiceUnavailable(err, 'loadVerifiedUserBalance', {
        targetUid: uid,
        path: `users/${uid}`,
      });
    } else if (cls === 'quota_exceeded') {
      notifyServerBusy();
    }
    const nowMs = Date.now();
    if (nowMs - lastPendingQueueWarnAt >= 30_000) {
      lastPendingQueueWarnAt = nowMs;
      safeLog('Firestore', 'warn', 'Profile/reward ledger read failed; preserving last confirmed balance', {
        errorClassification: cls,
        errorCategory:
          cls === 'permission_denied' || cls === 'unauthenticated'
            ? 'authorization'
            : cls === 'service_unavailable' || cls === 'offline'
              ? 'service_unavailable'
              : cls === 'quota_exceeded'
                ? 'quota_exceeded'
                : 'transient',
        code: errCode,
        ...buildSafeFirestoreDiagContext(uid, `users/${uid}/reward_ledger`),
      });
    }
    // CRITICAL: Never return 0 on transient Firestore/network failure!
    return {
      syncStatus: 'cached_unverified',
      points: vault.points,
      todayPoints: vault.todayPoints,
      totalEarned: Math.max(vault.totalEarned, vault.points),
      streakDays: vault.streakDays,
      approvedBalanceUSD: vault.approvedBalanceUSD,
      pendingSyncCount: vault.pendingTxs.length,
      transactions: [...vault.pendingTxs, ...vault.verifiedTxs].slice(0, 150),
      errorReason: redactSensitiveText(
        cls === 'permission_denied'
          ? 'Authorization error while reading account records; showing last confirmed balance.'
          : cls === 'unauthenticated'
            ? 'Sign in required to verify cloud records; showing last confirmed balance.'
            : cls === 'service_unavailable'
              ? 'Cloud reward service temporarily unavailable; showing last confirmed balance.'
              : cls === 'offline'
                ? 'Network unavailable; showing last confirmed balance.'
                : err?.message || 'Unable to verify balance right now; showing last verified balance.'
      ),
      errorClassification: cls,
      errorCode: errCode,
    };
  }
}

registerAtomicPointsTxHandler(commitAtomicPointsTransaction);
export const writeLocalPointsVault = saveLocalPointsVault;



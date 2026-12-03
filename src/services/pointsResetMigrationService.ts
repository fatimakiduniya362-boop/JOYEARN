import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { getFirestoreDB } from './firestoreService';
import { readLocalPointsVault, writeLocalPointsVault } from './pointsLedgerService';

export const POINTS_RESET_MIGRATION_ID = 'points_reset_2026_11_v1';
const OWNER_EMAIL = 'joyearnlearner@gmail.com';

export interface PointsResetBackupRecord {
  uid: string;
  migrationId: string;
  backedUpAt: string;
  email: string | null;
  displayName: string | null;
  previousPoints: number;
  previousTodayPoints: number;
  previousTotalEarned: number;
  previousEligiblePoints: number;
  previousTotalEligiblePointsEarned: number;
  previousDailyRewardPoints: number;
  previousReferralPoints: number;
  previousApprovedBalanceUSD: number;
  previousStreakDays: number;
}

export interface PointsResetMigrationStatus {
  migrationId: string;
  status: 'not_started' | 'completed' | 'rolled_back';
  completedAt?: string;
  rolledBackAt?: string;
  executedBy?: string;
  usersBackedUp: number;
  usersReset: number;
}

function getLocalAppliedKey(uid: string): string {
  return `joyearn_points_reset_applied_${POINTS_RESET_MIGRATION_ID}_${uid || 'local'}`;
}

function getLocalBackupKey(uid: string): string {
  return `joyearn_points_backup_${POINTS_RESET_MIGRATION_ID}_${uid || 'local'}`;
}

/**
 * Performs a strictly ONE-TIME local cache reset for the current device/user
 * so stale cached balances cannot reappear after the controlled points reset.
 * - Backs up the pre-reset local snapshot before clearing current balance.
 * - Preserves all historical transactions (verifiedTxs, pendingTxs, conversionTxs,
 *   dailyRewardTxs, referralTxs), approvedBalanceUSD, and streakDays.
 * - Never runs a second time on subsequent logins, refreshes, midnight, or restarts.
 */
export function applyOneTimeLocalPointsResetIfNeeded(uid: string): {
  appliedNow: boolean;
  alreadyApplied: boolean;
  previousPoints: number;
} {
  // Permanently disabled: existing user points and dollar balances must NEVER be reset or erased on refresh/restart/update.
  if (typeof window === 'undefined') {
    return { appliedNow: false, alreadyApplied: false, previousPoints: 0 };
  }
  try {
    const safeUid = uid || 'local';
    const vault = readLocalPointsVault(safeUid);
    return { appliedNow: false, alreadyApplied: false, previousPoints: vault.points || 0 };
  } catch {
    return { appliedNow: false, alreadyApplied: false, previousPoints: 0 };
  }
}

/**
 * Restores a device's pre-reset local points snapshot from the one-time backup.
 */
export function rollbackLocalPointsReset(uid: string): { restored: boolean; restoredPoints: number } {
  if (typeof window === 'undefined') return { restored: false, restoredPoints: 0 };
  const safeUid = uid || 'local';
  try {
    const raw = localStorage.getItem(getLocalBackupKey(safeUid));
    if (!raw) return { restored: false, restoredPoints: 0 };
    const parsed = JSON.parse(raw);
    if (!parsed?.vault) return { restored: false, restoredPoints: 0 };
    writeLocalPointsVault(safeUid, parsed.vault);
    if (parsed.legacyPoints !== null && parsed.legacyPoints !== undefined) {
      localStorage.setItem('joyearn_points', String(parsed.legacyPoints));
    }
    if (parsed.legacyUserPoints !== null && parsed.legacyUserPoints !== undefined) {
      localStorage.setItem(`joyearn_points_${safeUid}`, String(parsed.legacyUserPoints));
    }
    return { restored: true, restoredPoints: parsed.vault.points || 0 };
  } catch {
    return { restored: false, restoredPoints: 0 };
  }
}

export async function getCloudPointsResetMigrationStatus(): Promise<PointsResetMigrationStatus> {
  const db = getFirestoreDB();
  if (!db) {
    return {
      migrationId: POINTS_RESET_MIGRATION_ID,
      status: 'not_started',
      usersBackedUp: 0,
      usersReset: 0,
    };
  }

  try {
    const snap = await getDoc(doc(db, 'config', 'points_reset_migration'));
    if (!snap.exists()) {
      return {
        migrationId: POINTS_RESET_MIGRATION_ID,
        status: 'not_started',
        usersBackedUp: 0,
        usersReset: 0,
      };
    }
    const d = snap.data();
    return {
      migrationId: String(d.migrationId || POINTS_RESET_MIGRATION_ID),
      status: (d.status as PointsResetMigrationStatus['status']) || 'not_started',
      completedAt: typeof d.completedAt === 'string' ? d.completedAt : undefined,
      rolledBackAt: typeof d.rolledBackAt === 'string' ? d.rolledBackAt : undefined,
      executedBy: typeof d.executedBy === 'string' ? d.executedBy : undefined,
      usersBackedUp: typeof d.usersBackedUp === 'number' ? d.usersBackedUp : 0,
      usersReset: typeof d.usersReset === 'number' ? d.usersReset : 0,
    };
  } catch {
    return {
      migrationId: POINTS_RESET_MIGRATION_ID,
      status: 'not_started',
      usersBackedUp: 0,
      usersReset: 0,
    };
  }
}

/**
 * Controlled ONE-TIME Firestore database migration (Owner-only: joyearnlearner@gmail.com).
 * 1. Verifies migration has not already completed.
 * 2. Backs up every user's pre-reset balances into /migration_backups/{migrationId}/users/{uid}.
 * 3. Sets current available points balance to 0 while preserving reward_ledger, referrals,
 *    withdrawals, and user profile records.
 * 4. Writes an immutable reconciliation log per user and marks /config/points_reset_migration complete.
 */
export async function executeOwnerPointsResetMigration(_ownerEmail: string | null | undefined): Promise<{
  ok: boolean;
  alreadyCompleted?: boolean;
  usersBackedUp: number;
  usersReset: number;
  error?: string;
}> {
  // Permanently disabled to protect all existing JoyEarn users' saved points and dollar balances.
  return {
    ok: false,
    usersBackedUp: 0,
    usersReset: 0,
    error: 'Mass points reset is permanently disabled to protect existing user points and dollar balances.',
  };
}

/**
 * Rollback plan implementation (Owner-only: joyearnlearner@gmail.com).
 * Restores all backed-up user balances from /migration_backups/{migrationId}/users/*.
 */
export async function rollbackOwnerPointsResetMigration(ownerEmail: string | null | undefined): Promise<{
  ok: boolean;
  usersRestored: number;
  error?: string;
}> {
  if (!ownerEmail || ownerEmail.trim().toLowerCase() !== OWNER_EMAIL) {
    return { ok: false, usersRestored: 0, error: 'Only verified owner joyearnlearner@gmail.com may roll back this migration.' };
  }

  const db = getFirestoreDB();
  if (!db) {
    return { ok: false, usersRestored: 0, error: 'Firestore is not initialized.' };
  }

  const nowIso = new Date().toISOString();
  let usersRestored = 0;

  try {
    const backupsSnap = await getDocs(
      collection(db, 'migration_backups', POINTS_RESET_MIGRATION_ID, 'users')
    );

    for (const backupDoc of backupsSnap.docs) {
      const b = backupDoc.data() as PointsResetBackupRecord;
      await updateDoc(doc(db, 'users', b.uid), {
        points: b.previousPoints,
        todayPoints: b.previousTodayPoints,
        totalEarned: b.previousTotalEarned,
        eligiblePoints: b.previousEligiblePoints,
        totalEligiblePointsEarned: b.previousTotalEligiblePointsEarned,
        dailyRewardPoints: b.previousDailyRewardPoints,
        referralPoints: b.previousReferralPoints,
        pointsResetMigrationId: null,
        pointsResetAt: null,
        updatedAt: nowIso,
        serverUpdatedAt: serverTimestamp(),
      });
      usersRestored++;
    }

    await setDoc(
      doc(db, 'config', 'points_reset_migration'),
      {
        migrationId: POINTS_RESET_MIGRATION_ID,
        status: 'rolled_back',
        rolledBackAt: nowIso,
        executedBy: OWNER_EMAIL,
        usersRestored,
        updatedAt: nowIso,
      },
      { merge: true }
    );

    return { ok: true, usersRestored };
  } catch (err: any) {
    return {
      ok: false,
      usersRestored,
      error: err?.message || 'Rollback failed.',
    };
  }
}

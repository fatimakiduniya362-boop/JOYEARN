import { CURRENT_DATA_VERSION } from '../config/paymentConfig';

/**
 * Non-destructive app version migration check.
 * CRITICAL DATA PROTECTION: Never deletes, clears, or resets existing user points,
 * dollar balances, streaks, transaction history, or withdrawal records on app update.
 */
export function runDataCleanMigrationIfNeeded(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;

  try {
    const versionKey = 'joyearn_data_version';
    const storedVersion = localStorage.getItem(versionKey);

    if (storedVersion !== CURRENT_DATA_VERSION) {
      // Preserve ALL user points, dollar balances, vaults, streaks, transactions, and withdrawals.
      // Only record the upgraded schema/app data version marker.
      localStorage.setItem(versionKey, CURRENT_DATA_VERSION);
    }
  } catch (err) {
    console.warn('Error during non-destructive data version check:', err);
  }
}

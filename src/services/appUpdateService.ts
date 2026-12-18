/**
 * JoyEarn Production App Update Notification Service
 * - Fetches live update metadata from Firestore `/config/app_update`
 * - Performs semantic version + Android versionCode comparisons
 * - Supports optional (dismissible per version) vs critical/below-minimum (mandatory) updates
 * - Gracefully handles offline/missing/corrupted configs without crashing or blocking users
 */

import { doc, getDoc, getDocFromServer, setDoc } from 'firebase/firestore';
import {
  APP_PACKAGE_ID,
  APP_VERSION,
  APP_VERSION_CODE,
  PLAY_STORE_UPDATE_URL,
} from '../config/appVersion';
import {
  getFirestoreDB,
  isFirestoreServiceUnavailableBlocked,
  isServiceLevelFirestoreUnavailable,
  markFirestoreServiceUnavailable,
  clearFirestoreServiceUnavailable,
} from './firestoreService';
import { safeLog } from '../utils/safeLogger';

export type UpdatePriority = 'optional' | 'critical';

export interface AppUpdateConfig {
  isActive: boolean;
  latestVersion: string;
  latestVersionCode?: number;
  minimumSupportedVersion?: string;
  minimumSupportedVersionCode?: number;
  updatePriority: UpdatePriority;
  releaseTitle: string;
  releaseMessage: string;
  changelog: string[];
  releaseDate: string;
  playStoreUrl?: string;
  updatedAt?: string;
  updatedBy?: string;
}

export interface AppUpdateEvaluation {
  hasUpdate: boolean;
  isMandatory: boolean;
  isDismissedForCurrentVersion: boolean;
  shouldPromptModal: boolean;
  currentVersion: string;
  currentVersionCode: number;
  latestVersion: string;
  latestVersionCode: number;
  updatePriority: UpdatePriority;
  releaseTitle: string;
  releaseMessage: string;
  changelog: string[];
  releaseDate: string;
  playStoreUrl: string;
  source: 'firestore' | 'cache' | 'default';
  error?: string;
}

const UPDATE_CACHE_KEY = 'joyearn_cached_app_update_config_v1';
const DISMISSED_VERSION_KEY = 'joyearn_dismissed_update_version_v1';
const UPDATE_CHANGE_EVENT = 'joyearn_app_update_changed';
let updateCheckInFlight: Promise<AppUpdateEvaluation> | null = null;
let lastUpdateCheckAt = 0;

/**
 * Compares two semantic version strings (e.g. "1.2.1" vs "1.3.0").
 * Returns -1 if a < b, 0 if equal, 1 if a > b.
 * Tolerates optional leading "v" and prerelease suffixes.
 */
export function compareSemanticVersions(a: string, b: string): -1 | 0 | 1 {
  const parse = (raw: string): number[] => {
    const cleaned = String(raw || '')
      .trim()
      .replace(/^v/i, '')
      .split('-')[0];
    if (!/^\d+(\.\d+){0,3}$/.test(cleaned)) {
      return [];
    }
    return cleaned.split('.').map((part) => parseInt(part, 10) || 0);
  };

  const partsA = parse(a);
  const partsB = parse(b);
  if (partsA.length === 0 || partsB.length === 0) {
    return 0;
  }

  const maxLen = Math.max(partsA.length, partsB.length);
  for (let i = 0; i < maxLen; i++) {
    const numA = partsA[i] ?? 0;
    const numB = partsB[i] ?? 0;
    if (numA < numB) return -1;
    if (numA > numB) return 1;
  }
  return 0;
}

export function isValidSemanticVersion(version: unknown): version is string {
  if (typeof version !== 'string') return false;
  const cleaned = version.trim().replace(/^v/i, '').split('-')[0];
  return /^\d+(\.\d+){0,3}$/.test(cleaned);
}

/**
 * Ensures the update destination is strictly a safe Google Play HTTPS link
 * pointing to JoyEarn (`com.joyearn.rewards.learning`).
 */
export function getPlayStoreUpdateUrl(config?: Partial<AppUpdateConfig> | null): string {
  const candidate = typeof config?.playStoreUrl === 'string' ? config.playStoreUrl.trim() : '';
  if (candidate) {
    try {
      const url = new URL(candidate);
      if (
        url.protocol === 'https:' &&
        (url.hostname === 'play.google.com' || url.hostname.endsWith('.play.google.com')) &&
        candidate.includes(APP_PACKAGE_ID)
      ) {
        return url.toString();
      }
    } catch {
      // fall through to authoritative Play Store URL
    }
  }
  return PLAY_STORE_UPDATE_URL;
}

/**
 * Normalizes and validates remote/cached AppUpdateConfig payloads.
 * Returns null if missing, malformed, or corrupted so callers never crash.
 */
export function sanitizeAppUpdateConfig(raw: unknown): AppUpdateConfig | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  if (!isValidSemanticVersion(obj.latestVersion)) {
    return null;
  }

  const priority: UpdatePriority = obj.updatePriority === 'critical' ? 'critical' : 'optional';
  const latestCode =
    typeof obj.latestVersionCode === 'number' && Number.isFinite(obj.latestVersionCode) && obj.latestVersionCode > 0
      ? Math.round(obj.latestVersionCode)
      : undefined;
  const minCode =
    typeof obj.minimumSupportedVersionCode === 'number' &&
    Number.isFinite(obj.minimumSupportedVersionCode) &&
    obj.minimumSupportedVersionCode > 0
      ? Math.round(obj.minimumSupportedVersionCode)
      : undefined;

  const changelog: string[] = Array.isArray(obj.changelog)
    ? obj.changelog
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        .map((item) => item.trim().slice(0, 180))
        .slice(0, 10)
    : [];

  return {
    isActive: obj.isActive !== false,
    latestVersion: obj.latestVersion.trim().replace(/^v/i, ''),
    latestVersionCode: latestCode,
    minimumSupportedVersion: isValidSemanticVersion(obj.minimumSupportedVersion)
      ? obj.minimumSupportedVersion.trim().replace(/^v/i, '')
      : undefined,
    minimumSupportedVersionCode: minCode,
    updatePriority: priority,
    releaseTitle:
      typeof obj.releaseTitle === 'string' && obj.releaseTitle.trim()
        ? obj.releaseTitle.trim().slice(0, 120)
        : 'New JoyEarn Update Available!',
    releaseMessage:
      typeof obj.releaseMessage === 'string' && obj.releaseMessage.trim()
        ? obj.releaseMessage.trim().slice(0, 500)
        : 'A newer version of JoyEarn is live on Google Play with performance, reliability, and security improvements.',
    changelog,
    releaseDate:
      typeof obj.releaseDate === 'string' && obj.releaseDate.trim()
        ? obj.releaseDate.trim().slice(0, 40)
        : new Date().toISOString().slice(0, 10),
    playStoreUrl: getPlayStoreUpdateUrl({ playStoreUrl: obj.playStoreUrl as string }),
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : undefined,
    updatedBy: typeof obj.updatedBy === 'string' ? obj.updatedBy : undefined,
  };
}

export function getDismissedOptionalUpdateVersion(): string | null {
  try {
    return localStorage.getItem(DISMISSED_VERSION_KEY);
  } catch {
    return null;
  }
}

export function dismissOptionalUpdateVersion(version: string): void {
  if (!isValidSemanticVersion(version)) return;
  try {
    localStorage.setItem(DISMISSED_VERSION_KEY, version.trim().replace(/^v/i, ''));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(UPDATE_CHANGE_EVENT));
    }
  } catch {
    // ignore storage errors
  }
}

export function resetDismissedUpdateVersion(): void {
  try {
    localStorage.removeItem(DISMISSED_VERSION_KEY);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(UPDATE_CHANGE_EVENT));
    }
  } catch {
    // ignore
  }
}

/**
 * Pure deterministic evaluator used by both the UI and unit tests.
 */
export function evaluateAppUpdate(
  rawConfig: unknown,
  currentVersion: string = APP_VERSION,
  currentVersionCode: number = APP_VERSION_CODE,
  dismissedOptionalVersion: string | null = getDismissedOptionalUpdateVersion(),
  source: 'firestore' | 'cache' | 'default' = 'firestore'
): AppUpdateEvaluation {
  const cleanCurrent = isValidSemanticVersion(currentVersion)
    ? currentVersion.trim().replace(/^v/i, '')
    : APP_VERSION;

  const baseNoUpdate: AppUpdateEvaluation = {
    hasUpdate: false,
    isMandatory: false,
    isDismissedForCurrentVersion: false,
    shouldPromptModal: false,
    currentVersion: cleanCurrent,
    currentVersionCode,
    latestVersion: cleanCurrent,
    latestVersionCode: currentVersionCode,
    updatePriority: 'optional',
    releaseTitle: 'JoyEarn is Up to Date',
    releaseMessage: `You are running the latest version (v${cleanCurrent}).`,
    changelog: [],
    releaseDate: '',
    playStoreUrl: PLAY_STORE_UPDATE_URL,
    source,
  };

  const config = sanitizeAppUpdateConfig(rawConfig);
  if (!config || !config.isActive) {
    return baseNoUpdate;
  }

  const semverCompare = compareSemanticVersions(cleanCurrent, config.latestVersion);
  const codeOutdated =
    typeof config.latestVersionCode === 'number' &&
    semverCompare === 0 &&
    config.latestVersionCode > currentVersionCode;

  const hasUpdate = semverCompare < 0 || codeOutdated;
  if (!hasUpdate) {
    return {
      ...baseNoUpdate,
      latestVersion: config.latestVersion,
      latestVersionCode: config.latestVersionCode ?? currentVersionCode,
    };
  }

  const belowMinSemver =
    Boolean(config.minimumSupportedVersion) &&
    compareSemanticVersions(cleanCurrent, config.minimumSupportedVersion!) < 0;
  const belowMinCode =
    typeof config.minimumSupportedVersionCode === 'number' &&
    currentVersionCode < config.minimumSupportedVersionCode;

  const isMandatory =
    config.updatePriority === 'critical' || belowMinSemver || belowMinCode;

  const normalizedDismissed = dismissedOptionalVersion
    ? dismissedOptionalVersion.trim().replace(/^v/i, '')
    : null;
  const isDismissedForCurrentVersion =
    !isMandatory && normalizedDismissed === config.latestVersion;

  return {
    hasUpdate: true,
    isMandatory,
    isDismissedForCurrentVersion,
    shouldPromptModal: isMandatory || !isDismissedForCurrentVersion,
    currentVersion: cleanCurrent,
    currentVersionCode,
    latestVersion: config.latestVersion,
    latestVersionCode: config.latestVersionCode ?? currentVersionCode + 1,
    updatePriority: isMandatory ? 'critical' : config.updatePriority,
    releaseTitle: config.releaseTitle,
    releaseMessage: config.releaseMessage,
    changelog: config.changelog,
    releaseDate: config.releaseDate,
    playStoreUrl: getPlayStoreUpdateUrl(config),
    source,
  };
}

export function getCachedAppUpdateConfig(): AppUpdateConfig | null {
  try {
    const raw = localStorage.getItem(UPDATE_CACHE_KEY);
    if (!raw) return null;
    return sanitizeAppUpdateConfig(JSON.parse(raw));
  } catch {
    return null;
  }
}

function saveCachedAppUpdateConfig(config: AppUpdateConfig): void {
  try {
    localStorage.setItem(UPDATE_CACHE_KEY, JSON.stringify(config));
  } catch {
    // ignore storage limits
  }
}

/**
 * Fetches `/config/app_update` from Firestore with resilient offline fallback.
 * Never throws when offline, unconfigured, or when remote data is malformed.
 */
export async function checkForAppUpdate(options?: {
  forceServer?: boolean;
}): Promise<AppUpdateEvaluation> {
  const dismissed = getDismissedOptionalUpdateVersion();
  const buildFallback = () => {
    const cached = getCachedAppUpdateConfig();
    if (cached) {
      return evaluateAppUpdate(cached, APP_VERSION, APP_VERSION_CODE, dismissed, 'cache');
    }
    return evaluateAppUpdate(null, APP_VERSION, APP_VERSION_CODE, dismissed, 'default');
  };

  if (
    !options?.forceServer &&
    (isFirestoreServiceUnavailableBlocked() || Date.now() - lastUpdateCheckAt < 60_000)
  ) {
    return buildFallback();
  }

  if (updateCheckInFlight) {
    return updateCheckInFlight;
  }

  const db = getFirestoreDB();
  const isOnline = typeof navigator === 'undefined' || navigator.onLine !== false;
  if (!db || !isOnline || (options?.forceServer && isFirestoreServiceUnavailableBlocked())) {
    return buildFallback();
  }

  updateCheckInFlight = (async () => {
    lastUpdateCheckAt = Date.now();
    try {
      const ref = doc(db, 'config', 'app_update');
      const snap = await Promise.race([
        options?.forceServer ? getDocFromServer(ref) : getDoc(ref),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('update_check_timeout')), 8000)
        ),
      ]);
      clearFirestoreServiceUnavailable();
      if (snap.exists()) {
        const sanitized = sanitizeAppUpdateConfig(snap.data());
        if (sanitized) {
          saveCachedAppUpdateConfig(sanitized);
          return evaluateAppUpdate(
            sanitized,
            APP_VERSION,
            APP_VERSION_CODE,
            dismissed,
            'firestore'
          );
        }
      }
      return evaluateAppUpdate(null, APP_VERSION, APP_VERSION_CODE, dismissed, 'firestore');
    } catch (err) {
      if (isServiceLevelFirestoreUnavailable(err)) {
        markFirestoreServiceUnavailable(err, 'checkForAppUpdate');
      } else {
        safeLog('Security', 'info', 'Remote app update check deferred; using cached/default version metadata');
      }
      return buildFallback();
    }
  })().finally(() => {
    updateCheckInFlight = null;
  });

  return updateCheckInFlight;
}

export async function saveAppUpdateConfig(
  config: AppUpdateConfig,
  adminEmail: string
): Promise<AppUpdateConfig> {
  const sanitized = sanitizeAppUpdateConfig({
    ...config,
    updatedAt: new Date().toISOString(),
    updatedBy: adminEmail,
  });
  if (!sanitized) {
    throw new Error('Invalid semantic version format. Use X.Y.Z (for example 1.2.2).');
  }

  const db = getFirestoreDB();
  if (!db) {
    throw new Error('Firestore database connection unavailable.');
  }

  await setDoc(doc(db, 'config', 'app_update'), sanitized, { merge: true });
  saveCachedAppUpdateConfig(sanitized);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(UPDATE_CHANGE_EVENT));
  }
  return sanitized;
}

/**
 * Opens the verified Google Play Store JoyEarn listing safely without using window.open/alert.
 */
export function openPlayStoreUpdate(playStoreUrl: string = PLAY_STORE_UPDATE_URL): void {
  const safeUrl = getPlayStoreUpdateUrl({ playStoreUrl });
  try {
    const win = window as any;
    if (win.AndroidNativeApp && typeof win.AndroidNativeApp.openExternalUrl === 'function') {
      win.AndroidNativeApp.openExternalUrl(safeUrl);
      return;
    }
    if (typeof document !== 'undefined') {
      const a = document.createElement('a');
      a.href = safeUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  } catch {
    // graceful no-op in non-DOM test runtimes
  }
}

export function subscribeAppUpdateChanges(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener(UPDATE_CHANGE_EVENT, handler);
  return () => window.removeEventListener(UPDATE_CHANGE_EVENT, handler);
}

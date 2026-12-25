/**
 * ============================================================================
 * JOYEARN SMART GOOGLE ADMOB MONETIZATION ENGINE (ALL 6 FORMATS)
 * ============================================================================
 * Formats supported:
 *  - banner (Adaptive Anchored Banner)
 *  - native (Native Advanced Card)
 *  - interstitial (Natural transitions & post-task completion)
 *  - rewarded (Opt-in video for non-cash in-app perks ONLY)
 *  - rewarded_interstitial (Transition perk format)
 *  - app_open (Foreground cold-start & resume AdMob format on Android)
 *
 * Reliability & Anti-Drop Architecture:
 *  1. Per-format slot state machine (idle | loading | ready | expired | backoff | unavailable)
 *  2. Exponential backoff retry schedule [5s, 15s, 45s, 120s] (max 4 retries per cycle)
 *  3. Expiration invalidation (55m interstitial/rewarded/native, 4h app_open)
 *  4. Network offline -> online auto-recovery + visibilitychange foreground refresh
 *  5. Duplicate-free reward nonce verification (localStorage + Firestore ad_reward_verifications)
 *  6. Strict Google AdMob Compensation Policy: 0 withdrawable cash / 0 wallet points
 *  7. 100% Factual Reporting: ZERO simulated impressions, clicks, or dollar figures.
 */

import {
  ADS_ENABLED as STATIC_ADS_ENABLED,
  AD_AFTER_FEATURE as STATIC_AD_AFTER_FEATURE,
  INTERSTITIAL_COOLDOWN_SECONDS as STATIC_COOLDOWN_SEC,
  MAX_FULLSCREEN_ADS_PER_DAY as STATIC_MAX_DAILY,
  MAX_REWARDED_ADS_PER_DAY as STATIC_MAX_REWARDED_DAILY,
  APP_OPEN_COOLDOWN_SECONDS as STATIC_APP_OPEN_COOLDOWN_SEC,
  NATIVE_AD_EVERY_N_ITEMS as STATIC_NATIVE_EVERY_N,
  getDynamicAdsConfig,
  saveDynamicAdsConfig,
  DynamicAdsConfig,
  BannerPosition,
  BannerSize,
  RewardedInterval,
} from '../config/adsConfig';

export type { BannerPosition, BannerSize, RewardedInterval };

import {
  PRODUCTION_ADMOB_IDS,
  isDuplicateAdMobAppId,
  isPermanentAdMobErrorCode,
  isValidProductionAdMobAppId,
  isValidProductionAdMobUnitId,
  validateProductionAdMobConfig,
} from '../../shared/adPlatformValidation';
import { safeLog } from '../utils/safeLogger';

export const ADS_ENABLED = STATIC_ADS_ENABLED;
export const AD_AFTER_FEATURE = STATIC_AD_AFTER_FEATURE;
export const INTERSTITIAL_COOLDOWN_SECONDS = STATIC_COOLDOWN_SEC;
export const MAX_FULLSCREEN_ADS_PER_DAY = STATIC_MAX_DAILY;
export const MAX_REWARDED_ADS_PER_DAY = STATIC_MAX_REWARDED_DAILY;
export const APP_OPEN_COOLDOWN_SECONDS = STATIC_APP_OPEN_COOLDOWN_SEC;
export const NATIVE_AD_EVERY_N_ITEMS = STATIC_NATIVE_EVERY_N;

export const RETRY_BACKOFF_DELAYS_MS = [5000, 15000, 45000, 120000] as const;
export const MAX_RETRY_ATTEMPTS = 4;
export const FULLSCREEN_AD_EXPIRATION_MS = 55 * 60 * 1000; // 55 minutes
export const APP_OPEN_EXPIRATION_MS = 4 * 60 * 60 * 1000; // 4 hours (Google App Open cache TTL)
export const APP_OPEN_COOLDOWN_MS = STATIC_APP_OPEN_COOLDOWN_SEC * 1000; // 5 minutes between foreground resumes
export const ANTI_STACK_GAP_MS = 10 * 1000; // 10s safety gap so two automatic fullscreen ads never stack back-to-back
export const RETRY_COOLDOWN_RESET_MS = 5 * 60 * 1000; // 5 minutes before resetting exhausted retry window
export const JOYEARN_APP_VERSION = '1.2.1';

export type WorkflowBusyReason = 'camera' | 'upload' | 'wallet' | 'checkout';

/**
 * Computes exponential backoff with ±20% randomized jitter to prevent
 * synchronized retry bursts across devices after NO_FILL or offline drops.
 */
export function computeJitteredBackoffMs(
  attemptIndex: number,
  randomFn: () => number = Math.random
): number {
  const clampedIdx = Math.max(0, Math.min(attemptIndex, RETRY_BACKOFF_DELAYS_MS.length - 1));
  const baseMs = RETRY_BACKOFF_DELAYS_MS[clampedIdx];
  const r = Math.max(0, Math.min(1, randomFn()));
  const jitterFactor = 0.8 + r * 0.4; // [0.80, 1.20] => +/- 20%
  return Math.max(1000, Math.round(baseMs * jitterFactor));
}

const env = ((import.meta as any)?.env) || {};

const TEST_IDS = {
  ADMOB_APP_ID: 'ca-app-pub-3940256099942544~3347511713',
  BANNER_HOME_UNIT_ID: 'ca-app-pub-3940256099942544/6300978111',
  INTERSTITIAL_UNIT_ID: 'ca-app-pub-3940256099942544/1033173712',
  REWARDED_UNIT_ID: 'ca-app-pub-3940256099942544/5224354917',
  REWARDED_INTERSTITIAL_UNIT_ID: 'ca-app-pub-3940256099942544/5354046379',
  APP_OPEN_UNIT_ID: 'ca-app-pub-3940256099942544/9257395921',
  NATIVE_UNIT_ID: 'ca-app-pub-3940256099942544/2247696110',
} as const;

const PROD_IDS = {
  ADMOB_APP_ID: PRODUCTION_ADMOB_IDS.APP_ID,
  BANNER_HOME_UNIT_ID: PRODUCTION_ADMOB_IDS.BANNER,
  NATIVE_UNIT_ID: PRODUCTION_ADMOB_IDS.NATIVE,
  INTERSTITIAL_UNIT_ID: PRODUCTION_ADMOB_IDS.INTERSTITIAL,
  REWARDED_UNIT_ID: PRODUCTION_ADMOB_IDS.REWARDED,
  REWARDED_INTERSTITIAL_UNIT_ID: PRODUCTION_ADMOB_IDS.REWARDED_INTERSTITIAL,
  APP_OPEN_UNIT_ID: PRODUCTION_ADMOB_IDS.APP_OPEN,
} as const;

export function resolveDefaultAdMobIds(isProdBuild: boolean) {
  return isProdBuild ? PROD_IDS : TEST_IDS;
}

const DEFAULT_IDS = resolveDefaultAdMobIds(Boolean(env.PROD));

export const JOYEARN_ADMOB_PUBLISHER_ID = 'pub-9417570083314502';
export const PRODUCTION_APP_ADS_URL = 'https://joyearn.fatimakiduniya362.workers.dev/app-ads.txt';
export const PRODUCTION_ADMOB_SSV_CALLBACK_URL = 'https://joyearn.fatimakiduniya362.workers.dev/api/v1/admob/ssv';
export const PRODUCTION_ADMOB_SSV_VERIFY_ENDPOINT = 'https://joyearn.fatimakiduniya362.workers.dev/api/v1/admob/ssv/verify';

export function normalizeAdMobPublisherId(raw?: string | null): string {
  const fallback = 'ca-pub-9417570083314502';
  const trimmed = String(raw || '').trim();
  if (!trimmed) return fallback;
  const pubMatch = trimmed.match(/(?:ca-)?pub-\d{10,20}/i);
  if (pubMatch) {
    const token = pubMatch[0].toLowerCase();
    return token.startsWith('ca-') ? token : `ca-${token}`;
  }
  return fallback;
}

export const ADMOB_CONFIG = {
  ADMOB_APP_ID: String(env.VITE_ADMOB_APP_ID || DEFAULT_IDS.ADMOB_APP_ID || '').trim(),
  PUBLISHER_ID: normalizeAdMobPublisherId(env.VITE_ADMOB_PUBLISHER_ID),
  BANNER_HOME_UNIT_ID: String(env.VITE_ADMOB_BANNER_UNIT_ID || DEFAULT_IDS.BANNER_HOME_UNIT_ID || '').trim(),
  INTERSTITIAL_UNIT_ID: String(env.VITE_ADMOB_INTERSTITIAL_UNIT_ID || DEFAULT_IDS.INTERSTITIAL_UNIT_ID || '').trim(),
  REWARDED_UNIT_ID: String(env.VITE_ADMOB_REWARDED_UNIT_ID || DEFAULT_IDS.REWARDED_UNIT_ID || '').trim(),
  REWARDED_INTERSTITIAL_UNIT_ID: String(
    env.VITE_ADMOB_REWARDED_INTERSTITIAL_UNIT_ID || DEFAULT_IDS.REWARDED_INTERSTITIAL_UNIT_ID || ''
  ).trim(),
  APP_OPEN_UNIT_ID: String(env.VITE_ADMOB_APP_OPEN_UNIT_ID || DEFAULT_IDS.APP_OPEN_UNIT_ID || '').trim(),
  NATIVE_UNIT_ID: String(env.VITE_ADMOB_NATIVE_UNIT_ID || DEFAULT_IDS.NATIVE_UNIT_ID || '').trim(),
  INTERSTITIAL_QUIZ_UNIT_ID: String(env.VITE_ADMOB_INTERSTITIAL_UNIT_ID || DEFAULT_IDS.INTERSTITIAL_UNIT_ID || '').trim(),
  REWARDED_BENEFIT_UNIT_ID: String(env.VITE_ADMOB_REWARDED_UNIT_ID || DEFAULT_IDS.REWARDED_UNIT_ID || '').trim(),
  REWARDED_POINTS_UNIT_ID: String(env.VITE_ADMOB_REWARDED_UNIT_ID || DEFAULT_IDS.REWARDED_UNIT_ID || '').trim(),
  ADSENSE_BANNER_SLOT: String(env.VITE_ADSENSE_BANNER_SLOT || '').trim(),
  ADSENSE_NATIVE_SLOT: String(env.VITE_ADSENSE_NATIVE_SLOT || '').trim(),
};

/**
 * Returns true only when all 7 production AdMob IDs are valid, distinct, and non-test.
 */
export function isProductionAdMobConfigured(
  overrideConfig?: Partial<typeof ADMOB_CONFIG>
): boolean {
  const result = validateProductionAdMobConfig({
    ADMOB_APP_ID: overrideConfig?.ADMOB_APP_ID ?? ADMOB_CONFIG.ADMOB_APP_ID,
    BANNER_HOME_UNIT_ID: overrideConfig?.BANNER_HOME_UNIT_ID ?? ADMOB_CONFIG.BANNER_HOME_UNIT_ID,
    NATIVE_UNIT_ID: overrideConfig?.NATIVE_UNIT_ID ?? ADMOB_CONFIG.NATIVE_UNIT_ID,
    INTERSTITIAL_UNIT_ID: overrideConfig?.INTERSTITIAL_UNIT_ID ?? ADMOB_CONFIG.INTERSTITIAL_UNIT_ID,
    REWARDED_UNIT_ID: overrideConfig?.REWARDED_UNIT_ID ?? ADMOB_CONFIG.REWARDED_UNIT_ID,
    REWARDED_INTERSTITIAL_UNIT_ID:
      overrideConfig?.REWARDED_INTERSTITIAL_UNIT_ID ?? ADMOB_CONFIG.REWARDED_INTERSTITIAL_UNIT_ID,
    APP_OPEN_UNIT_ID: overrideConfig?.APP_OPEN_UNIT_ID ?? ADMOB_CONFIG.APP_OPEN_UNIT_ID,
  });
  return result.configured;
}

export function isAdMobFormatUnitConfigured(
  format: AdFormat,
  isProdBuild: boolean = Boolean(env.PROD)
): boolean {
  const unitId =
    format === 'banner'
      ? ADMOB_CONFIG.BANNER_HOME_UNIT_ID
      : format === 'native'
      ? ADMOB_CONFIG.NATIVE_UNIT_ID
      : format === 'interstitial'
      ? ADMOB_CONFIG.INTERSTITIAL_UNIT_ID
      : format === 'rewarded'
      ? ADMOB_CONFIG.REWARDED_UNIT_ID
      : format === 'rewarded_interstitial'
      ? ADMOB_CONFIG.REWARDED_INTERSTITIAL_UNIT_ID
      : ADMOB_CONFIG.APP_OPEN_UNIT_ID;
  if (!unitId) return false;
  return isProdBuild ? isValidProductionAdMobUnitId(unitId) : true;
}

export const ALL_AD_FORMATS: AdFormat[] = [
  'banner',
  'native',
  'interstitial',
  'rewarded',
  'rewarded_interstitial',
  'app_open',
];

export type AdFormat =
  | 'banner'
  | 'native'
  | 'interstitial'
  | 'rewarded'
  | 'rewarded_interstitial'
  | 'app_open';

export type AdSdkStatus =
  | 'uninitialized'
  | 'native_bridge_ready'
  | 'web_adsense_ready'
  | 'external_wrapper_managed'
  | 'web_preview_no_native_sdk'
  | 'offline';

/**
 * Detects an external Android WebView wrapper APK (e.g., AppCreator24) that does NOT
 * expose JoyEarn's custom window.AndroidAdMob or Capacitor AdMob bridge.
 * Inside such wrappers, the wrapper itself owns native banner, interstitial, app-open,
 * native, and rewarded ads — the web layer must not double-initialize or compete.
 */
export function isExternalAndroidWebViewWrapper(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as any;
  if (w.AndroidAdMob || w.Capacitor?.Plugins?.AdMob || w.admob || w.AdMob) {
    return false;
  }
  const ua = typeof navigator !== 'undefined' ? String(navigator.userAgent || '') : '';
  return /;\s*wv\)|AppCreator24|\bWebView\b/i.test(ua);
}

export type ConsentStatus = 'unknown' | 'personalized' | 'non_personalized' | 'not_required';

export function redactAdUnitId(unitId?: string | null): string {
  if (!unitId) return 'unset';
  const trimmed = String(unitId).trim();
  if (trimmed.length <= 6) return '*****';
  return `*****${trimmed.slice(-6)}`;
}

export function getRedactedUnitIdForFormat(format: AdFormat): string {
  switch (format) {
    case 'banner':
      return redactAdUnitId(ADMOB_CONFIG.BANNER_HOME_UNIT_ID);
    case 'native':
      return redactAdUnitId(ADMOB_CONFIG.NATIVE_UNIT_ID);
    case 'interstitial':
      return redactAdUnitId(ADMOB_CONFIG.INTERSTITIAL_UNIT_ID);
    case 'rewarded':
      return redactAdUnitId(ADMOB_CONFIG.REWARDED_UNIT_ID);
    case 'rewarded_interstitial':
      return redactAdUnitId(ADMOB_CONFIG.REWARDED_INTERSTITIAL_UNIT_ID);
    case 'app_open':
      return redactAdUnitId(ADMOB_CONFIG.APP_OPEN_UNIT_ID);
  }
}

export type AdSlotState =
  | 'uninitialized'
  | 'idle'
  | 'loading'
  | 'ready'
  | 'showing'
  | 'dismissed'
  | 'failed'
  | 'reloading'
  | 'recovering'
  | 'expired'
  | 'backoff'
  | 'unavailable';

export interface FormatSlotHealth {
  state: AdSlotState;
  redactedUnitId: string;
  loadedAt: number | null;
  expiresAt: number | null;
  retryAttempts: number;
  nextRetryAt: number | null;
  exhaustedAt: number | null;
  lastErrorCode: string | null;
  lastErrorMessage: string | null;
  lastErrorDomain: string | null;
  lastErrorTimestamp: string | null;
  lastRequestAt: string | null;
  lastLoadedAt: string | null;
  lastShownAt: string | null;
  lastErrorAt: string | null;
  loadStatus: string;
  showStatus: string;
  rewardVerificationStatus: string;
  adSourceName?: string;
  adapterClassName?: string;
  loadLatencyMs?: number;
  responseId?: string;
  mediationSummary?: string;
}

export interface DiagnosticErrorEntry {
  format: AdFormat;
  kind: 'NO_FILL' | 'LOAD_ERROR' | 'SHOW_ERROR';
  errorCode: string;
  errorMessage: string;
  errorDomain: string;
  timestamp: string;
  appVersion: string;
  deviceBucket: DeviceEnvironmentDiagnostics['deviceBucket'];
}

export interface FormatAnalytics {
  requests: number;
  matched: number;
  loaded: number;
  impressions: number;
  clicks: number;
  noFillErrors: number;
  loadErrors: number;
  showErrors: number;
  reportedRevenueUsd: number;
}

export interface DeviceEnvironmentDiagnostics {
  deviceBucket: 'android_webview' | 'android_twa' | 'android_browser' | 'ios_safari' | 'desktop_browser' | 'unknown';
  connectionType: string;
  networkOnline: boolean;
  userAgentSummary: string;
}

export interface AdMobAnalyticsReport {
  date: string;
  month: string;
  appVersion: string;
  sdkStatus: AdSdkStatus;
  isUsingTestIds: boolean;
  consentStatus: ConsentStatus;
  umpStatus?: string;
  canRequestAds?: boolean;
  mediationAdaptersReady?: number;
  mediationAdapterCount?: number;
  regionLocale: string;
  networkOnline: boolean;
  deviceDiagnostics: DeviceEnvironmentDiagnostics;
  deviceModel: string;
  androidVersion: string;
  lastError: string | null;
  recentErrors: DiagnosticErrorEntry[];
  lastUpdatedAt: string;
  formats: Record<AdFormat, FormatAnalytics>;
  slotHealth: Record<AdFormat, FormatSlotHealth>;
  monthlyReportedRevenueUsd: number;
  reportingApiConnected: boolean;
  ssvEndpointConfigured: boolean;
}

export interface SSVVerificationResult {
  ssvVerified: boolean;
  status: 'verified' | 'rejected' | 'sdk_nonce_only_no_ssv_server' | 'endpoint_unreachable';
  details?: string;
}

export interface TodayAdImpressions {
  date: string;
  banner: number;
  native: number;
  interstitial: number;
  rewarded: number;
  rewarded_interstitial: number;
  app_open: number;
}

export interface NativeRewardedOutcome {
  status: 'reward_earned' | 'dismissed_no_reward' | 'unavailable' | 'duplicate_blocked';
  txId?: string;
  sdkVerified?: boolean;
  adFormat?: 'rewarded' | 'rewarded_interstitial';
  perkType?: string;
  perkAmount?: number;
  errorCode?: string;
  errorDomain?: string;
  errorMessage?: string;
  message: string;
}

export interface AppAdsTxtCheckResult {
  status: 'verified' | 'placeholder_only' | 'missing' | 'unreachable';
  details: string;
  checkedAt: string;
  targetUrl?: string;
}

export type AdUnitConfigMode = 'live' | 'test' | 'invalid' | 'unset';

export type AdTrafficClassification =
  | 'production_sdk'
  | 'google_test_ids'
  | 'web_adsense'
  | 'external_wrapper_managed'
  | 'web_preview_idle';

export interface AdUnitAuditRow {
  key: string;
  label: string;
  format: AdFormat | 'app_id';
  envKey: string;
  androidKey: string;
  fullUnitId: string;
  redactedId: string;
  isTestId: boolean;
  isValidFormat: boolean;
  mode: AdUnitConfigMode;
  isProductionConfigured: boolean;
  duplicateWithKeys: string[];
}

export interface FormatComputedMetrics {
  format: AdFormat;
  requests: number;
  matched: number;
  loaded: number;
  impressions: number;
  clicks: number;
  noFillErrors: number;
  loadErrors: number;
  showErrors: number;
  failedAdLoads: number;
  matchRatePct: number;
  fillRatePct: number;
  showRatePct: number;
  reportedRevenueUsd: number;
}

export interface AdMobDiagnosticsSnapshot {
  generatedAt: string;
  appVersion: string;
  sdkStatus: AdSdkStatus;
  isUsingTestIds: boolean;
  networkOnline: boolean;
  consentStatus: ConsentStatus;
  umpStatus: string;
  canRequestAds: boolean | undefined;
  mediationAdaptersReady: number;
  mediationAdapterCount: number;
  totalRequests: number;
  totalMatched: number;
  totalLoaded: number;
  totalImpressions: number;
  totalClicks: number;
  totalNoFillErrors: number;
  totalLoadErrors: number;
  totalShowErrors: number;
  totalFailedLoads: number;
  matchRatePct: number;
  fillRatePct: number;
  showRatePct: number;
  totalDailyRevenueUsd: number;
  monthlyReportedRevenueUsd: number;
  ecpmUsd: number;
  trafficClassification: AdTrafficClassification;
  missingProductionKeys: string[];
  duplicateUnitWarnings: string[];
  perFormat: Record<AdFormat, FormatComputedMetrics>;
  unitAudit: AdUnitAuditRow[];
  appAdsStatus: AppAdsTxtCheckResult['status'] | 'unchecked';
  readinessBlockers: string[];
}

const ADMOB_APP_ID_REGEX = /^ca-app-pub-\d{16}~\d{10}$/;
const ADMOB_UNIT_ID_REGEX = /^ca-app-pub-\d{16}\/\d{10}$/;

export function isValidReportingEndpointUrl(raw?: string | null): boolean {
  if (!raw) return false;
  const trimmed = String(raw).trim();
  if (!trimmed || /^ca-app-pub-/i.test(trimmed)) return false;
  return /^https:\/\//i.test(trimmed) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(trimmed);
}

const NON_RETRY_REJECTION_CODES = new Set([
  'COOLDOWN_ACTIVE',
  'ANTI_STACK_GAP',
  'WORKFLOW_BUSY',
  'DAILY_CAP_REACHED',
  'ALREADY_IN_PROGRESS',
  'SDK_SHOWING',
  'CONSENT_PENDING',
  'DUPLICATE_NONCE',
]);

export function validateAdUnitFormat(kind: 'app_id' | 'unit_id', id?: string | null): boolean {
  if (!id) return false;
  const trimmed = String(id).trim();
  if (!trimmed) return false;
  return kind === 'app_id' ? ADMOB_APP_ID_REGEX.test(trimmed) : ADMOB_UNIT_ID_REGEX.test(trimmed);
}

export function getAdUnitAuditRows(
  overrideConfig?: Partial<Record<'ADMOB_APP_ID' | 'BANNER_HOME_UNIT_ID' | 'NATIVE_UNIT_ID' | 'INTERSTITIAL_UNIT_ID' | 'REWARDED_UNIT_ID' | 'REWARDED_INTERSTITIAL_UNIT_ID' | 'APP_OPEN_UNIT_ID', string>>
): AdUnitAuditRow[] {
  const cfg = {
    ADMOB_APP_ID: overrideConfig?.ADMOB_APP_ID ?? ADMOB_CONFIG.ADMOB_APP_ID,
    BANNER_HOME_UNIT_ID: overrideConfig?.BANNER_HOME_UNIT_ID ?? ADMOB_CONFIG.BANNER_HOME_UNIT_ID,
    NATIVE_UNIT_ID: overrideConfig?.NATIVE_UNIT_ID ?? ADMOB_CONFIG.NATIVE_UNIT_ID,
    INTERSTITIAL_UNIT_ID: overrideConfig?.INTERSTITIAL_UNIT_ID ?? ADMOB_CONFIG.INTERSTITIAL_UNIT_ID,
    REWARDED_UNIT_ID: overrideConfig?.REWARDED_UNIT_ID ?? ADMOB_CONFIG.REWARDED_UNIT_ID,
    REWARDED_INTERSTITIAL_UNIT_ID:
      overrideConfig?.REWARDED_INTERSTITIAL_UNIT_ID ?? ADMOB_CONFIG.REWARDED_INTERSTITIAL_UNIT_ID,
    APP_OPEN_UNIT_ID: overrideConfig?.APP_OPEN_UNIT_ID ?? ADMOB_CONFIG.APP_OPEN_UNIT_ID,
  };

  const entries: {
    key: string;
    label: string;
    format: AdFormat | 'app_id';
    envKey: string;
    androidKey: string;
    kind: 'app_id' | 'unit_id';
    unitId: string;
  }[] = [
    {
      key: 'ADMOB_APP_ID',
      label: 'AdMob App ID',
      format: 'app_id',
      envKey: 'VITE_ADMOB_APP_ID',
      androidKey: 'ADMOB_APP_ID',
      kind: 'app_id',
      unitId: cfg.ADMOB_APP_ID,
    },
    {
      key: 'BANNER_HOME_UNIT_ID',
      label: 'Adaptive Banner',
      format: 'banner',
      envKey: 'VITE_ADMOB_BANNER_UNIT_ID',
      androidKey: 'ADMOB_BANNER_UNIT_ID',
      kind: 'unit_id',
      unitId: cfg.BANNER_HOME_UNIT_ID,
    },
    {
      key: 'NATIVE_UNIT_ID',
      label: 'Native Advanced',
      format: 'native',
      envKey: 'VITE_ADMOB_NATIVE_UNIT_ID',
      androidKey: 'ADMOB_NATIVE_UNIT_ID',
      kind: 'unit_id',
      unitId: cfg.NATIVE_UNIT_ID,
    },
    {
      key: 'INTERSTITIAL_UNIT_ID',
      label: 'Interstitial',
      format: 'interstitial',
      envKey: 'VITE_ADMOB_INTERSTITIAL_UNIT_ID',
      androidKey: 'ADMOB_INTERSTITIAL_UNIT_ID',
      kind: 'unit_id',
      unitId: cfg.INTERSTITIAL_UNIT_ID,
    },
    {
      key: 'REWARDED_UNIT_ID',
      label: 'Rewarded Video',
      format: 'rewarded',
      envKey: 'VITE_ADMOB_REWARDED_UNIT_ID',
      androidKey: 'ADMOB_REWARDED_UNIT_ID',
      kind: 'unit_id',
      unitId: cfg.REWARDED_UNIT_ID,
    },
    {
      key: 'REWARDED_INTERSTITIAL_UNIT_ID',
      label: 'Rewarded Interstitial',
      format: 'rewarded_interstitial',
      envKey: 'VITE_ADMOB_REWARDED_INTERSTITIAL_UNIT_ID',
      androidKey: 'ADMOB_REWARDED_INTERSTITIAL_UNIT_ID',
      kind: 'unit_id',
      unitId: cfg.REWARDED_INTERSTITIAL_UNIT_ID,
    },
    {
      key: 'APP_OPEN_UNIT_ID',
      label: 'App Open',
      format: 'app_open',
      envKey: 'VITE_ADMOB_APP_OPEN_UNIT_ID',
      androidKey: 'ADMOB_APP_OPEN_UNIT_ID',
      kind: 'unit_id',
      unitId: cfg.APP_OPEN_UNIT_ID,
    },
  ];

  const keysByUnitId = new Map<string, string[]>();
  entries.forEach((item) => {
    const trimmed = String(item.unitId || '').trim();
    if (!trimmed) return;
    const list = keysByUnitId.get(trimmed) || [];
    list.push(item.key);
    keysByUnitId.set(trimmed, list);
  });

  return entries.map((item) => {
    const trimmed = String(item.unitId || '').trim();
    const isValidFormat = validateAdUnitFormat(item.kind, trimmed);
    const isTestId = trimmed.includes('3940256099942544');
    const duplicateWithKeys = trimmed
      ? (keysByUnitId.get(trimmed) || []).filter((k) => k !== item.key)
      : [];
    const mode: AdUnitConfigMode = !trimmed
      ? 'unset'
      : !isValidFormat
      ? 'invalid'
      : isTestId
      ? 'test'
      : 'live';
    return {
      key: item.key,
      label: item.label,
      format: item.format,
      envKey: item.envKey,
      androidKey: item.androidKey,
      fullUnitId: trimmed || 'unset',
      redactedId: redactAdUnitId(trimmed),
      isTestId,
      isValidFormat,
      mode,
      isProductionConfigured: mode === 'live' && duplicateWithKeys.length === 0,
      duplicateWithKeys,
    };
  });
}

export function getMissingProductionConfigKeys(auditRows: AdUnitAuditRow[] = getAdUnitAuditRows()): string[] {
  return auditRows
    .filter((row) => !row.isProductionConfigured)
    .map((row) => `${row.androidKey} / ${row.envKey}`);
}

export function computeFormatMetrics(format: AdFormat, row: FormatAnalytics): FormatComputedMetrics {
  const requests = row.requests || 0;
  const matched = row.matched || 0;
  const loaded = row.loaded || 0;
  const impressions = row.impressions || 0;
  const clicks = row.clicks || 0;
  const noFillErrors = row.noFillErrors || 0;
  const loadErrors = row.loadErrors || 0;
  const showErrors = row.showErrors || 0;
  const failedAdLoads = loadErrors + showErrors;
  const matchRatePct = requests > 0 ? Number(((matched / requests) * 100).toFixed(1)) : 0;
  const fillRatePct = requests > 0 ? Number(((impressions / requests) * 100).toFixed(1)) : 0;
  const showRatePct = matched > 0 ? Number(((impressions / matched) * 100).toFixed(1)) : 0;

  return {
    format,
    requests,
    matched,
    loaded,
    impressions,
    clicks,
    noFillErrors,
    loadErrors,
    showErrors,
    failedAdLoads,
    matchRatePct,
    fillRatePct,
    showRatePct,
    reportedRevenueUsd: row.reportedRevenueUsd || 0,
  };
}

const ANALYTICS_STORAGE_KEY = 'joyearn_admob_real_analytics_v2';
const CONSENT_STORAGE_KEY = 'joyearn_privacy_consent_v1';
const CONSUMED_NONCES_STORAGE_KEY = 'joyearn_consumed_ad_nonces_v1';
const OWNER_EXEMPT_EMAIL = 'joyearnlearner@gmail.com';

function emptyFormatStats(): FormatAnalytics {
  return {
    requests: 0,
    matched: 0,
    loaded: 0,
    impressions: 0,
    clicks: 0,
    noFillErrors: 0,
    loadErrors: 0,
    showErrors: 0,
    reportedRevenueUsd: 0,
  };
}

function emptySlotHealth(format?: AdFormat): FormatSlotHealth {
  return {
    state: 'idle',
    redactedUnitId: format ? getRedactedUnitIdForFormat(format) : 'unset',
    loadedAt: null,
    expiresAt: null,
    retryAttempts: 0,
    nextRetryAt: null,
    exhaustedAt: null,
    lastErrorCode: null,
    lastErrorMessage: null,
    lastErrorDomain: null,
    lastErrorTimestamp: null,
    lastRequestAt: null,
    lastLoadedAt: null,
    lastShownAt: null,
    lastErrorAt: null,
    loadStatus: 'idle',
    showStatus: 'idle',
    rewardVerificationStatus:
      format === 'rewarded' || format === 'rewarded_interstitial' ? 'awaiting_sdk_reward' : 'not_applicable',
    adSourceName: '',
    adapterClassName: '',
    loadLatencyMs: 0,
    responseId: '',
    mediationSummary: '',
  };
}

function createAllFormatStats(): Record<AdFormat, FormatAnalytics> {
  return {
    banner: emptyFormatStats(),
    native: emptyFormatStats(),
    interstitial: emptyFormatStats(),
    rewarded: emptyFormatStats(),
    rewarded_interstitial: emptyFormatStats(),
    app_open: emptyFormatStats(),
  };
}

function createAllSlotHealth(): Record<AdFormat, FormatSlotHealth> {
  return {
    banner: emptySlotHealth('banner'),
    native: emptySlotHealth('native'),
    interstitial: emptySlotHealth('interstitial'),
    rewarded: emptySlotHealth('rewarded'),
    rewarded_interstitial: emptySlotHealth('rewarded_interstitial'),
    app_open: emptySlotHealth('app_open'),
  };
}

function getExpirationTtlMs(format: AdFormat): number {
  return format === 'app_open' ? APP_OPEN_EXPIRATION_MS : FULLSCREEN_AD_EXPIRATION_MS;
}

export type VerificationPersistenceHandler = (params: {
  userId: string;
  txId: string;
  format: 'rewarded' | 'rewarded_interstitial';
  placement: string;
  perkType: string;
  perkAmount: number;
}) => Promise<unknown>;

class AdMobManager {
  private lastFullscreenTimestamp: number = 0;
  private lastInterstitialTimestamp: number = 0;
  private lastAppOpenTimestamp: number = 0;
  private isAdShowing: boolean = false;
  private sdkStatus: AdSdkStatus = 'uninitialized';
  private initialized: boolean = false;
  private slotHealth: Record<AdFormat, FormatSlotHealth> = createAllSlotHealth();
  private retryTimers: Partial<Record<AdFormat, ReturnType<typeof setTimeout>>> = {};
  private consumedNonces: Set<string> = new Set();
  private workflowBusyReasons: Set<WorkflowBusyReason> = new Set();
  private activeBannerTokens: Set<string> = new Set();
  private activeNativeTokens: Set<string> = new Set();
  private activeShowFormats: Set<AdFormat> = new Set();
  private listenersAttached: boolean = false;
  private verificationPersistenceHandler: VerificationPersistenceHandler | null = null;
  private nativeDeviceModel: string = 'web_or_unknown';
  private nativeAndroidVersion: string = 'web_or_unknown';
  private nativeUmpStatus: string = 'unknown';
  private nativeCanRequestAds: boolean | undefined = undefined;
  private nativeMediationAdaptersReady: number = 0;
  private nativeMediationAdapterCount: number = 0;
  private activeUserUid: string | null = null;
  private slotHealthListeners: Set<() => void> = new Set();
  private pageViewsSinceInterstitial: number = 0;
  private gamePlaysSinceInterstitial: number = 0;
  private videoViewsSinceInterstitial: number = 0;
  private chatBreaksSinceInterstitial: number = 0;
  private appLaunchCount: number = 0;
  private rewardedLastShownMap: Record<string, number> = {};

  public subscribeSlotHealth(listener: () => void): () => void {
    this.slotHealthListeners.add(listener);
    return () => {
      this.slotHealthListeners.delete(listener);
    };
  }

  private notifySlotHealthListeners(): void {
    this.slotHealthListeners.forEach((listener) => {
      try {
        listener();
      } catch {}
    });
  }

  public registerVerificationPersistence(handler: VerificationPersistenceHandler): void {
    this.verificationPersistenceHandler = handler;
  }

  public setWorkflowBusy(reason: WorkflowBusyReason, busy: boolean): void {
    if (busy) {
      this.workflowBusyReasons.add(reason);
    } else {
      this.workflowBusyReasons.delete(reason);
    }
    const bridge = this.getNativeAndroidBridge();
    if (bridge && typeof bridge.setWorkflowBusy === 'function') {
      try {
        bridge.setWorkflowBusy(reason, busy);
      } catch {}
    }
  }

  public isWorkflowBusy(): boolean {
    return this.workflowBusyReasons.size > 0;
  }

  public getWorkflowBusyReasons(): WorkflowBusyReason[] {
    return Array.from(this.workflowBusyReasons);
  }

  public clearAllWorkflowBusy(): void {
    const reasons = Array.from(this.workflowBusyReasons);
    this.workflowBusyReasons.clear();
    const bridge = this.getNativeAndroidBridge();
    if (bridge && typeof bridge.setWorkflowBusy === 'function') {
      reasons.forEach((reason) => {
        try {
          bridge.setWorkflowBusy(reason, false);
        } catch {}
      });
    }
  }

  private sanitizeUid(uid?: string | null): string {
    return typeof uid === 'string' &&
      uid.trim() &&
      uid !== 'local' &&
      uid !== 'guest' &&
      uid !== 'device_user' &&
      !uid.startsWith('joy_')
      ? uid.trim()
      : '';
  }

  public setActiveUserUid(uid?: string | null): void {
    const cleanUid = this.sanitizeUid(uid);
    this.activeUserUid = cleanUid || null;
    const bridge = this.getNativeAndroidBridge();
    if (bridge && typeof bridge.setActiveUserUid === 'function') {
      try {
        bridge.setActiveUserUid(cleanUid);
      } catch {}
    }
  }

  public getActiveUserUid(): string | null {
    return this.activeUserUid;
  }

  public resolveSsvVerifyEndpoint(): string {
    const configured = String(env.VITE_ADMOB_SSV_VERIFY_ENDPOINT || '').trim();
    if (configured) return configured;
    if (
      typeof window !== 'undefined' &&
      typeof window.location?.origin === 'string'
    ) {
      const origin = window.location.origin;
      const protocol = (window.location.protocol || '').toLowerCase();
      const host = (window.location.hostname || '').toLowerCase();
      if (
        host === 'appassets.androidplatform.net' ||
        protocol === 'capacitor:' ||
        protocol === 'file:'
      ) {
        return PRODUCTION_ADMOB_SSV_VERIFY_ENDPOINT;
      }
      if (/^https?:\/\//i.test(origin)) {
        return `${origin}/api/v1/admob/ssv/verify`;
      }
    }
    return '';
  }

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const savedTime = localStorage.getItem('joyearn_last_fullscreen_ad_time');
        if (savedTime) this.lastFullscreenTimestamp = parseInt(savedTime, 10) || 0;
        const savedInterstitial = localStorage.getItem('joyearn_last_interstitial_ad_time');
        if (savedInterstitial) {
          this.lastInterstitialTimestamp = parseInt(savedInterstitial, 10) || 0;
        }
        const savedAppOpen = localStorage.getItem('joyearn_last_app_open_ad_time');
        if (savedAppOpen) this.lastAppOpenTimestamp = parseInt(savedAppOpen, 10) || 0;
        const rawNonces = localStorage.getItem(CONSUMED_NONCES_STORAGE_KEY);
        if (rawNonces) {
          const parsed = JSON.parse(rawNonces);
          if (Array.isArray(parsed)) {
            parsed.forEach((n) => typeof n === 'string' && this.consumedNonces.add(n));
          }
        }
        const savedLaunchCount = localStorage.getItem('joyearn_app_launch_count');
        if (savedLaunchCount) {
          this.appLaunchCount = Math.max(0, parseInt(savedLaunchCount, 10) || 0);
        }
        const rawRewardedMap = localStorage.getItem('joyearn_rewarded_last_shown_map');
        if (rawRewardedMap) {
          const parsedMap = JSON.parse(rawRewardedMap);
          if (parsedMap && typeof parsedMap === 'object') {
            this.rewardedLastShownMap = parsedMap;
          }
        }
      } catch {}
      this.attachEnvironmentListeners();
      this.initializeAdMob();
    }
  }

  private attachEnvironmentListeners(): void {
    if (
      this.listenersAttached ||
      typeof window === 'undefined' ||
      typeof window.addEventListener !== 'function'
    ) {
      return;
    }
    this.listenersAttached = true;

    window.addEventListener('online', () => {
      this.resetAllBackoffs();
      this.initializeAdMob();
      this.preloadAllFormats();
    });

    window.addEventListener('offline', () => {
      this.sdkStatus = 'offline';
    });

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          this.invalidateExpiredSlots();
          this.recoverExhaustedSlots();
          this.preloadAllFormats();
        }
      });
    }
  }

  public isUsingTestAdUnits(): boolean {
    return (
      ADMOB_CONFIG.ADMOB_APP_ID.includes('3940256099942544') ||
      ADMOB_CONFIG.BANNER_HOME_UNIT_ID.includes('3940256099942544') ||
      ADMOB_CONFIG.INTERSTITIAL_UNIT_ID.includes('3940256099942544') ||
      ADMOB_CONFIG.REWARDED_UNIT_ID.includes('3940256099942544') ||
      ADMOB_CONFIG.REWARDED_INTERSTITIAL_UNIT_ID.includes('3940256099942544') ||
      ADMOB_CONFIG.APP_OPEN_UNIT_ID.includes('3940256099942544')
    );
  }

  public isOwnerAdExempt(userEmail?: string | null): boolean {
    return Boolean(userEmail && userEmail.trim().toLowerCase() === OWNER_EXEMPT_EMAIL);
  }

  public getRegionLocale(): string {
    if (typeof navigator === 'undefined') return 'en-US';
    return navigator.language || 'en-US';
  }

  public getDeviceDiagnostics(): DeviceEnvironmentDiagnostics {
    if (typeof navigator === 'undefined') {
      return {
        deviceBucket: 'unknown',
        connectionType: 'unknown',
        networkOnline: true,
        userAgentSummary: 'node-runtime',
      };
    }

    const ua = navigator.userAgent || '';
    const w = typeof window !== 'undefined' ? (window as any) : {};
    const referrer = typeof document !== 'undefined' ? document.referrer || '' : '';
    const isTwaStandalone =
      typeof w.matchMedia === 'function' && Boolean(w.matchMedia('(display-mode: standalone)')?.matches);
    let deviceBucket: DeviceEnvironmentDiagnostics['deviceBucket'] = 'desktop_browser';

    if (w.AndroidAdMob || w.Capacitor?.isNativePlatform?.() || /; wv\)/i.test(ua)) {
      deviceBucket = 'android_webview';
    } else if (
      referrer.includes('android-app://com.joyearn.rewards.learning') ||
      (/Android/i.test(ua) && isTwaStandalone)
    ) {
      deviceBucket = 'android_twa';
    } else if (/Android/i.test(ua)) {
      deviceBucket = 'android_browser';
    } else if (/iPhone|iPad|iPod/i.test(ua)) {
      deviceBucket = 'ios_safari';
    }

    const conn = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
    const isOnline = navigator.onLine !== false;
    const connectionType = conn?.effectiveType || (isOnline ? 'online' : 'offline');

    return {
      deviceBucket,
      connectionType: String(connectionType),
      networkOnline: isOnline,
      userAgentSummary: ua.slice(0, 96),
    };
  }

  public getConsentStatus(): ConsentStatus {
    if (typeof window === 'undefined') return 'unknown';
    try {
      const saved = localStorage.getItem(CONSENT_STORAGE_KEY) as ConsentStatus | null;
      if (saved) return saved;
    } catch {}
    return 'non_personalized';
  }

  public setConsentStatus(status: ConsentStatus): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, status);
    } catch {}
  }

  public getNativeAndroidBridge(): any | null {
    if (typeof window === 'undefined') return null;
    const w = window as any;
    return w.AndroidAdMob || null;
  }

  public getCapacitorAdMob(): any | null {
    if (typeof window === 'undefined') return null;
    const w = window as any;
    return w.Capacitor?.Plugins?.AdMob || w.admob || w.AdMob || null;
  }

  /**
   * Initializes Google Mobile Ads SDK if running inside Android WebView / Capacitor,
   * or detects Web AdSense if configured. Never fakes SDK readiness in plain browser mode.
   */
  public initializeAdMob(): AdSdkStatus {
    if (typeof window === 'undefined') return 'uninitialized';
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      this.sdkStatus = 'offline';
      return this.sdkStatus;
    }

    // Strict idempotency guard: avoid duplicate SDK initialization and redundant native diagnostic syncs
    if (this.initialized && this.sdkStatus !== 'uninitialized' && this.sdkStatus !== 'offline') {
      return this.sdkStatus;
    }

    const androidBridge = this.getNativeAndroidBridge();
    if (androidBridge) {
      this.initialized = true;
      this.sdkStatus = 'native_bridge_ready';
      this.syncRuntimeConfigToNativeBridge(this.getConfig());
      this.syncNativeDiagnostics();
      return this.sdkStatus;
    }

    const capAdMob = this.getCapacitorAdMob();
    if (capAdMob) {
      if (isDuplicateAdMobAppId(ADMOB_CONFIG.ADMOB_APP_ID)) {
        this.recordAdError('interstitial', 'LOAD_ERROR', 'Duplicate AdMob App ID rejected', {
          errorCode: 'DUPLICATE_APP_ID',
          errorDomain: 'joyearn.config',
        });
        this.sdkStatus = 'web_preview_no_native_sdk';
        return this.sdkStatus;
      }
      if (Boolean(env.PROD) && !isValidProductionAdMobAppId(ADMOB_CONFIG.ADMOB_APP_ID)) {
        this.sdkStatus = 'web_preview_no_native_sdk';
        return this.sdkStatus;
      }
      try {
        if (typeof capAdMob.initialize === 'function' && !this.initialized) {
          capAdMob.initialize({
            requestTrackingAuthorization: false,
            initializeForTesting: this.isUsingTestAdUnits(),
          });
        }
        this.initialized = true;
        this.sdkStatus = 'native_bridge_ready';
        return this.sdkStatus;
      } catch (err: any) {
        this.recordAdError('interstitial', 'LOAD_ERROR', err?.message || 'Native AdMob init failed');
      }
    }

    if (isExternalAndroidWebViewWrapper()) {
      this.initialized = true;
      this.sdkStatus = 'external_wrapper_managed';
      return this.sdkStatus;
    }

    const w = window as any;
    if (Array.isArray(w.adsbygoogle) && Boolean(ADMOB_CONFIG.PUBLISHER_ID)) {
      this.initialized = true;
      this.sdkStatus = 'web_adsense_ready';
      return this.sdkStatus;
    }

    this.sdkStatus = 'web_preview_no_native_sdk';
    return this.sdkStatus;
  }

  public getSdkStatus(): AdSdkStatus {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'offline';
    if (this.sdkStatus === 'uninitialized' || this.sdkStatus === 'offline') {
      return this.initializeAdMob();
    }
    return this.sdkStatus;
  }

  /**
   * Reads native Android JoyEarnAdsController diagnostics via @JavascriptInterface when active.
   */
  public syncNativeDiagnostics(): Record<string, any> | null {
    const bridge = this.getNativeAndroidBridge();
    if (!bridge || typeof bridge.getDiagnosticsJson !== 'function') return null;
    try {
      const jsonStr = bridge.getDiagnosticsJson();
      const parsed = JSON.parse(jsonStr);
      const now = Date.now();
      if (typeof parsed.deviceModel === 'string' && parsed.deviceModel) {
        this.nativeDeviceModel = parsed.deviceModel;
      }
      if (typeof parsed.androidVersion === 'string' && parsed.androidVersion) {
        this.nativeAndroidVersion = parsed.androidVersion;
      }
      if (typeof parsed.umpStatus === 'string' && parsed.umpStatus) {
        this.nativeUmpStatus = parsed.umpStatus;
      }
      if (typeof parsed.canRequestAds === 'boolean') {
        this.nativeCanRequestAds = parsed.canRequestAds;
      }
      if (typeof parsed.mediationAdaptersReady === 'number') {
        this.nativeMediationAdaptersReady = parsed.mediationAdaptersReady;
      }
      if (typeof parsed.mediationAdapterCount === 'number') {
        this.nativeMediationAdapterCount = parsed.mediationAdapterCount;
      }
      const prevSlotSnapshot = ALL_AD_FORMATS.map((f) => this.slotHealth[f].state).join(',');
      if (parsed.bannerReady) this.markSlotLoaded('banner', now);
      if (parsed.interstitialReady) this.markSlotLoaded('interstitial', now);
      if (parsed.rewardedReady) this.markSlotLoaded('rewarded', now);
      if (parsed.rewardedInterstitialReady) this.markSlotLoaded('rewarded_interstitial', now);
      if (parsed.appOpenReady) this.markSlotLoaded('app_open', now);
      if (parsed.nativeReady) this.markSlotLoaded('native', now);

      if (parsed.formatDiagnostics && typeof parsed.formatDiagnostics === 'object') {
        const report = this.getAnalyticsReport();
        const todayImps = this.getTodayImpressions();
        let reportChanged = false;
        let impsChanged = false;

        for (const f of ALL_AD_FORMATS) {
          const nativeFmt = parsed.formatDiagnostics[f];
          if (!nativeFmt || typeof nativeFmt !== 'object') continue;
          const prev = this.slotHealth[f];
          const mappedNativeState = this.mapNativeStateToSlotState(nativeFmt.state, prev.state);
          const nativeErrCode =
            typeof nativeFmt.lastErrorCode === 'number' && nativeFmt.lastErrorCode >= 0
              ? String(nativeFmt.lastErrorCode)
              : typeof nativeFmt.lastErrorCode === 'string' && nativeFmt.lastErrorCode
              ? nativeFmt.lastErrorCode
              : prev.lastErrorCode;

          this.slotHealth[f] = {
            ...prev,
            state: mappedNativeState,
            redactedUnitId: typeof nativeFmt.redactedUnitId === 'string' ? nativeFmt.redactedUnitId : prev.redactedUnitId,
            retryAttempts: typeof nativeFmt.retryCount === 'number' ? nativeFmt.retryCount : prev.retryAttempts,
            nextRetryAt:
              typeof nativeFmt.nextRetryAtMs === 'number' && nativeFmt.nextRetryAtMs > 0
                ? nativeFmt.nextRetryAtMs
                : prev.nextRetryAt,
            lastRequestAt:
              typeof nativeFmt.lastRequestAtMs === 'number' && nativeFmt.lastRequestAtMs > 0
                ? new Date(nativeFmt.lastRequestAtMs).toISOString()
                : prev.lastRequestAt,
            lastLoadedAt:
              typeof nativeFmt.lastLoadedAtMs === 'number' && nativeFmt.lastLoadedAtMs > 0
                ? new Date(nativeFmt.lastLoadedAtMs).toISOString()
                : prev.lastLoadedAt,
            lastShownAt:
              typeof nativeFmt.lastShownAtMs === 'number' && nativeFmt.lastShownAtMs > 0
                ? new Date(nativeFmt.lastShownAtMs).toISOString()
                : prev.lastShownAt,
            lastErrorAt:
              typeof nativeFmt.lastErrorAtMs === 'number' && nativeFmt.lastErrorAtMs > 0
                ? new Date(nativeFmt.lastErrorAtMs).toISOString()
                : prev.lastErrorAt,
            lastErrorCode: nativeErrCode,
            lastErrorDomain:
              typeof nativeFmt.lastErrorDomain === 'string' && nativeFmt.lastErrorDomain
                ? nativeFmt.lastErrorDomain
                : prev.lastErrorDomain,
            lastErrorMessage:
              typeof nativeFmt.lastErrorMessage === 'string' && nativeFmt.lastErrorMessage
                ? nativeFmt.lastErrorMessage
                : prev.lastErrorMessage,
            loadStatus: typeof nativeFmt.loadStatus === 'string' ? nativeFmt.loadStatus : prev.loadStatus,
            showStatus: typeof nativeFmt.showStatus === 'string' ? nativeFmt.showStatus : prev.showStatus,
            rewardVerificationStatus:
              typeof nativeFmt.rewardVerificationStatus === 'string'
                ? nativeFmt.rewardVerificationStatus
                : prev.rewardVerificationStatus,
            adSourceName: typeof nativeFmt.adSourceName === 'string' ? nativeFmt.adSourceName : prev.adSourceName,
            adapterClassName:
              typeof nativeFmt.adapterClassName === 'string' ? nativeFmt.adapterClassName : prev.adapterClassName,
            loadLatencyMs:
              typeof nativeFmt.loadLatencyMs === 'number' ? nativeFmt.loadLatencyMs : prev.loadLatencyMs,
            responseId: typeof nativeFmt.responseId === 'string' ? nativeFmt.responseId : prev.responseId,
            mediationSummary:
              typeof nativeFmt.mediationSummary === 'string' ? nativeFmt.mediationSummary : prev.mediationSummary,
          };

          const row = report.formats[f];
          const counterPairs: [keyof FormatAnalytics, unknown][] = [
            ['requests', nativeFmt.requests],
            ['matched', nativeFmt.matched],
            ['loaded', nativeFmt.loaded],
            ['impressions', nativeFmt.impressions],
            ['clicks', nativeFmt.clicks],
            ['noFillErrors', nativeFmt.noFill],
            ['loadErrors', nativeFmt.loadErrors],
            ['showErrors', nativeFmt.showErrors],
          ];
          for (const [jsField, nativeVal] of counterPairs) {
            if (typeof nativeVal === 'number' && Number.isFinite(nativeVal) && nativeVal > (row[jsField] || 0)) {
              (row[jsField] as number) = nativeVal;
              reportChanged = true;
            }
          }
          if (row.impressions > (todayImps[f] || 0)) {
            todayImps[f] = row.impressions;
            impsChanged = true;
          }
        }

        const nativeErr = parsed.lastErrorMessage || parsed.lastError;
        if (nativeErr && typeof nativeErr === 'string' && nativeErr !== report.lastError) {
          report.lastError = nativeErr;
          reportChanged = true;
        }
        if (reportChanged) {
          this.saveAnalyticsReport(report);
        }
        if (impsChanged && typeof window !== 'undefined') {
          try {
            localStorage.setItem('joyearn_ad_impressions_today', JSON.stringify(todayImps));
          } catch {}
        }
      } else {
        const nativeErr = parsed.lastErrorMessage || parsed.lastError;
        if (nativeErr && typeof nativeErr === 'string') {
          const report = this.getAnalyticsReport();
          report.lastError = nativeErr;
          this.saveAnalyticsReport(report);
        }
      }
      const nextSlotSnapshot = ALL_AD_FORMATS.map((f) => this.slotHealth[f].state).join(',');
      if (nextSlotSnapshot !== prevSlotSnapshot) {
        this.notifySlotHealthListeners();
      }
      return parsed;
    } catch {
      return null;
    }
  }

  private mapNativeStateToSlotState(nativeState: unknown, fallback: AdSlotState): AdSlotState {
    if (typeof nativeState !== 'string') return fallback;
    switch (nativeState.toUpperCase()) {
      case 'READY':
        return 'ready';
      case 'LOADING':
        return 'loading';
      case 'SHOWING':
        return 'showing';
      case 'BACKOFF':
        return 'backoff';
      case 'EXPIRED':
        return 'expired';
      case 'UNAVAILABLE':
        return 'unavailable';
      case 'RECOVERING':
        return 'recovering';
      case 'FAILED':
        return 'failed';
      case 'IDLE':
        return 'idle';
      default:
        return fallback;
    }
  }

  /**
   * Controlled preload across all formats without tight retry loops.
   */
  public preloadAllFormats(): void {
    const config = this.getConfig();
    if (!config.adsEnabled) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    if (this.sdkStatus === 'external_wrapper_managed' || isExternalAndroidWebViewWrapper()) {
      this.sdkStatus = 'external_wrapper_managed';
      return;
    }
    this.invalidateExpiredSlots();
    this.recoverExhaustedSlots();

    const androidBridge = this.getNativeAndroidBridge();
    if (androidBridge && typeof androidBridge.preloadAll === 'function') {
      try {
        androidBridge.preloadAll();
        ALL_AD_FORMATS.forEach((f) => {
          const st = this.slotHealth[f].state;
          if (st === 'uninitialized' || st === 'idle' || st === 'expired' || st === 'dismissed' || st === 'reloading') {
            this.transitionSlotState(f, 'loading');
          }
        });
        this.syncNativeDiagnostics();
      } catch {}
      return;
    }

    const capAdMob = this.getCapacitorAdMob();
    if (capAdMob) {
      const now = Date.now();
      if (
        isAdMobFormatUnitConfigured('interstitial') &&
        typeof capAdMob.prepareInterstitial === 'function' &&
        this.canAttemptLoad('interstitial', now)
      ) {
        this.transitionSlotState('interstitial', 'loading');
        this.recordAdRequest('interstitial');
        Promise.resolve(
          capAdMob.prepareInterstitial({
            adId: ADMOB_CONFIG.INTERSTITIAL_UNIT_ID,
            isTesting: this.isUsingTestAdUnits(),
          })
        )
          .then(() => {
            this.recordAdMatched('interstitial');
            this.recordAdLoaded('interstitial');
            this.markSlotLoaded('interstitial');
          })
          .catch((err: any) => {
            this.scheduleSlotRetry('interstitial', 'NO_FILL', err?.message || 'Interstitial preload failed');
          });
      }

      if (
        isAdMobFormatUnitConfigured('rewarded') &&
        typeof capAdMob.prepareRewardVideoAd === 'function' &&
        this.canAttemptLoad('rewarded', now)
      ) {
        this.transitionSlotState('rewarded', 'loading');
        this.recordAdRequest('rewarded');
        Promise.resolve(
          capAdMob.prepareRewardVideoAd({
            adId: ADMOB_CONFIG.REWARDED_UNIT_ID,
            isTesting: this.isUsingTestAdUnits(),
          })
        )
          .then(() => {
            this.recordAdMatched('rewarded');
            this.recordAdLoaded('rewarded');
            this.markSlotLoaded('rewarded');
          })
          .catch((err: any) => {
            this.scheduleSlotRetry('rewarded', 'NO_FILL', err?.message || 'Rewarded preload failed');
          });
      }

      if (
        isAdMobFormatUnitConfigured('rewarded_interstitial') &&
        typeof capAdMob.prepareRewardInterstitialAd === 'function' &&
        this.canAttemptLoad('rewarded_interstitial', now)
      ) {
        this.transitionSlotState('rewarded_interstitial', 'loading');
        this.recordAdRequest('rewarded_interstitial');
        Promise.resolve(
          capAdMob.prepareRewardInterstitialAd({
            adId: ADMOB_CONFIG.REWARDED_INTERSTITIAL_UNIT_ID,
            isTesting: this.isUsingTestAdUnits(),
          })
        )
          .then(() => {
            this.recordAdMatched('rewarded_interstitial');
            this.recordAdLoaded('rewarded_interstitial');
            this.markSlotLoaded('rewarded_interstitial');
          })
          .catch((err: any) => {
            this.scheduleSlotRetry('rewarded_interstitial', 'NO_FILL', err?.message || 'Rewarded interstitial preload failed');
          });
      }
    }
  }

  public transitionSlotState(format: AdFormat, nextState: AdSlotState, reason?: string): boolean {
    const current = this.slotHealth[format]?.state ?? 'idle';
    if (nextState === 'loading' && (current === 'loading' || current === 'showing')) {
      return false;
    }
    if (nextState === 'showing' && (current === 'showing' || current === 'uninitialized' || current === 'failed' || current === 'unavailable')) {
      safeLog('Ads', 'warn', `Blocked invalid ad transition ${format}: ${current} -> showing`, { reason });
      return false;
    }
    this.slotHealth[format] = {
      ...this.slotHealth[format],
      state: nextState,
    };
    this.notifySlotHealthListeners();
    return true;
  }

  public markWebPreviewIdle(format: AdFormat): void {
    const prev = this.slotHealth[format];
    if (!prev) return;
    this.slotHealth[format] = {
      ...prev,
      state: 'idle',
      loadStatus: 'web_preview_native_only',
    };
    this.notifySlotHealthListeners();
  }

  public markExternalWrapperManaged(format: AdFormat): void {
    const prev = this.slotHealth[format];
    if (!prev) return;
    if (prev.state === 'idle' && prev.loadStatus === 'external_wrapper_managed') return;
    this.slotHealth[format] = {
      ...prev,
      state: 'idle',
      loadStatus: 'external_wrapper_managed',
    };
    this.notifySlotHealthListeners();
  }

  public canAttemptLoad(format: AdFormat, now: number = Date.now()): boolean {
    this.recoverExhaustedSlots(now);
    const slot = this.slotHealth[format];
    if (slot.state === 'loading' || slot.state === 'ready' || slot.state === 'showing') return false;
    if (slot.state === 'backoff' && slot.nextRetryAt && now < slot.nextRetryAt) return false;
    if (slot.retryAttempts >= MAX_RETRY_ATTEMPTS) return false;
    return true;
  }

  public recoverExhaustedSlots(now: number = Date.now()): AdFormat[] {
    const recovered: AdFormat[] = [];
    for (const format of ALL_AD_FORMATS) {
      const slot = this.slotHealth[format];
      if (
        (slot.state === 'unavailable' || slot.state === 'failed') &&
        slot.exhaustedAt !== null &&
        now - slot.exhaustedAt >= RETRY_COOLDOWN_RESET_MS
      ) {
        this.slotHealth[format] = {
          ...slot,
          state: 'recovering',
          retryAttempts: 0,
          nextRetryAt: null,
          exhaustedAt: null,
          loadStatus: 'recovering_after_cooldown',
        };
        this.slotHealth[format] = {
          ...this.slotHealth[format],
          state: 'idle',
        };
        recovered.push(format);
      }
    }
    return recovered;
  }

  public markSlotLoaded(format: AdFormat, now: number = Date.now()): void {
    const timer = this.retryTimers[format];
    if (timer) {
      clearTimeout(timer);
      delete this.retryTimers[format];
    }
    const prev = this.slotHealth[format];
    const iso = new Date(now).toISOString();
    this.slotHealth[format] = {
      ...prev,
      state: 'ready',
      redactedUnitId: prev?.redactedUnitId || getRedactedUnitIdForFormat(format),
      loadedAt: now,
      expiresAt: now + getExpirationTtlMs(format),
      retryAttempts: 0,
      nextRetryAt: null,
      exhaustedAt: null,
      lastErrorCode: null,
      lastErrorMessage: null,
      lastErrorDomain: null,
      lastErrorTimestamp: null,
      lastLoadedAt: iso,
      loadStatus: 'loaded',
    };
    this.notifySlotHealthListeners();
  }

  public invalidateExpiredSlots(now: number = Date.now()): AdFormat[] {
    const invalidated: AdFormat[] = [];
    for (const format of ALL_AD_FORMATS) {
      const slot = this.slotHealth[format];
      if (slot.state === 'ready' && slot.expiresAt && now >= slot.expiresAt) {
        this.slotHealth[format] = {
          ...slot,
          state: 'expired',
          loadedAt: null,
          expiresAt: null,
          loadStatus: 'expired',
        };
        invalidated.push(format);
      }
    }
    return invalidated;
  }

  public scheduleSlotRetry(
    format: AdFormat,
    kind: 'NO_FILL' | 'LOAD_ERROR' | 'SHOW_ERROR',
    message: string,
    now: number = Date.now(),
    errorMeta?: { errorCode?: string; errorDomain?: string }
  ): number | null {
    const timestamp = new Date(now).toISOString();
    const errorCode = errorMeta?.errorCode || kind;
    const errorDomain = errorMeta?.errorDomain || 'com.google.android.gms.ads';
    this.recordAdError(format, kind, message, { errorCode, errorDomain, timestamp });
    const prev = this.slotHealth[format];

    // Permanent configuration/account errors MUST NOT retry infinitely or reset via cooldown.
    if (isPermanentAdMobErrorCode(errorCode)) {
      const existing = this.retryTimers[format];
      if (existing) {
        clearTimeout(existing);
        delete this.retryTimers[format];
      }
      this.slotHealth[format] = {
        ...prev,
        state: 'failed',
        loadedAt: null,
        expiresAt: null,
        retryAttempts: MAX_RETRY_ATTEMPTS,
        nextRetryAt: null,
        exhaustedAt: null,
        lastErrorCode: errorCode,
        lastErrorMessage: message,
        lastErrorDomain: errorDomain,
        lastErrorTimestamp: timestamp,
        lastErrorAt: timestamp,
        loadStatus: `permanent_error_${errorCode}`,
        showStatus: kind === 'SHOW_ERROR' ? `show_failed_${errorCode}` : prev.showStatus,
      };
      safeLog('Ads', 'warn', `Stopped retries for permanent AdMob error on ${format}`, {
        format,
        errorCode,
        errorDomain,
      });
      this.notifySlotHealthListeners();
      return null;
    }

    const nextAttempt = prev.retryAttempts + 1;

    if (nextAttempt > MAX_RETRY_ATTEMPTS) {
      this.slotHealth[format] = {
        ...prev,
        state: 'unavailable',
        retryAttempts: prev.retryAttempts,
        nextRetryAt: null,
        exhaustedAt: now,
        lastErrorCode: errorCode,
        lastErrorMessage: message,
        lastErrorDomain: errorDomain,
        lastErrorTimestamp: timestamp,
        lastErrorAt: timestamp,
        loadStatus: kind === 'SHOW_ERROR' ? prev.loadStatus : `failed_${errorCode}`,
        showStatus: kind === 'SHOW_ERROR' ? `show_failed_${errorCode}` : prev.showStatus,
      };
      this.notifySlotHealthListeners();
      return null;
    }

    const delayMs = computeJitteredBackoffMs(nextAttempt - 1);
    const nextRetryAt = now + delayMs;
    this.slotHealth[format] = {
      ...prev,
      state: 'backoff',
      loadedAt: null,
      expiresAt: null,
      retryAttempts: nextAttempt,
      nextRetryAt,
      exhaustedAt: null,
      lastErrorCode: errorCode,
      lastErrorMessage: message,
      lastErrorDomain: errorDomain,
      lastErrorTimestamp: timestamp,
      lastErrorAt: timestamp,
      loadStatus: kind === 'SHOW_ERROR' ? prev.loadStatus : `retry_${nextAttempt}_${errorCode}`,
      showStatus: kind === 'SHOW_ERROR' ? `show_failed_${errorCode}` : prev.showStatus,
    };
    safeLog('Ads', 'warn', `Scheduled jittered retry for ${format}`, {
      format,
      attempt: nextAttempt,
      delayMs,
      kind,
      errorCode,
      errorDomain,
    });

    if (typeof window !== 'undefined') {
      const existing = this.retryTimers[format];
      if (existing) clearTimeout(existing);
      const retryTimer = setTimeout(() => {
        delete this.retryTimers[format];
        if (this.slotHealth[format].state === 'backoff') {
          this.transitionSlotState(format, 'reloading');
          this.slotHealth[format].state = 'idle';
          this.preloadAllFormats();
        }
      }, delayMs);
      (retryTimer as any)?.unref?.();
      this.retryTimers[format] = retryTimer;
    }

    this.notifySlotHealthListeners();
    return delayMs;
  }

  public resetAllBackoffs(): void {
    ALL_AD_FORMATS.forEach((format) => {
      const timer = this.retryTimers[format];
      if (timer) {
        clearTimeout(timer);
        delete this.retryTimers[format];
      }
      const st = this.slotHealth[format].state;
      if (st === 'backoff' || st === 'unavailable' || st === 'failed') {
        this.slotHealth[format] = {
          ...this.slotHealth[format],
          state: 'recovering',
          retryAttempts: 0,
          nextRetryAt: null,
          exhaustedAt: null,
          loadStatus: 'recovering',
        };
        this.slotHealth[format] = {
          ...this.slotHealth[format],
          state: 'idle',
        };
      }
    });
    this.notifySlotHealthListeners();
  }

  public getSlotHealth(now: number = Date.now()): Record<AdFormat, FormatSlotHealth> {
    this.invalidateExpiredSlots(now);
    this.recoverExhaustedSlots(now);
    return {
      banner: { ...this.slotHealth.banner },
      native: { ...this.slotHealth.native },
      interstitial: { ...this.slotHealth.interstitial },
      rewarded: { ...this.slotHealth.rewarded },
      rewarded_interstitial: { ...this.slotHealth.rewarded_interstitial },
      app_open: { ...this.slotHealth.app_open },
    };
  }

  /**
   * Policy Compliance Guard (Google AdMob Compensation Program Policy):
   * Google-served ads MUST NEVER grant withdrawable cash or cash-convertible wallet points.
   * Only non-transferable in-app perks (e.g. quiz hint, theme preview, practice shield) are permitted.
   */
  public isRewardPolicyCompliant(
    rewardType: 'withdrawable_points' | 'cash' | 'in_app_hint' | 'cosmetic_perk'
  ): boolean {
    return rewardType === 'in_app_hint' || rewardType === 'cosmetic_perk';
  }

  public isRewardNonceConsumed(nonce: string): boolean {
    return this.consumedNonces.has(nonce);
  }

  public consumeRewardNonce(
    nonce: string,
    meta?: {
      userUid?: string | null;
      format?: 'rewarded' | 'rewarded_interstitial';
      placement?: string;
      perkType?: string;
      perkAmount?: number;
    }
  ): boolean {
    if (!nonce || this.consumedNonces.has(nonce)) {
      return false;
    }
    this.consumedNonces.add(nonce);
    const fmt: AdFormat = meta?.format || 'rewarded';
    this.slotHealth[fmt] = {
      ...this.slotHealth[fmt],
      rewardVerificationStatus: this.resolveSsvVerifyEndpoint()
        ? 'sdk_verified_pending_ssv'
        : 'sdk_verified_nonce_no_ssv_server',
    };
    if (typeof window !== 'undefined') {
      try {
        const recent = Array.from(this.consumedNonces).slice(-200);
        localStorage.setItem(CONSUMED_NONCES_STORAGE_KEY, JSON.stringify(recent));
      } catch {}
    }

    const rawUid = meta?.userUid && meta.userUid !== 'local' && meta.userUid !== 'guest' && meta.userUid !== 'device_user'
      ? meta.userUid
      : this.activeUserUid;

    if (
      rawUid &&
      this.verificationPersistenceHandler
    ) {
      void this.verificationPersistenceHandler({
        userId: rawUid,
        txId: nonce,
        format: meta?.format || 'rewarded',
        placement: meta?.placement || 'in_app_perk',
        perkType: meta?.perkType || 'in_app_hint',
        perkAmount: meta?.perkAmount ?? 1,
      }).catch(() => {});
    }

    return true;
  }

  /**
   * AdMob Server-Side Verification (SSV) lookup against JoyEarn's real ECDSA verifier endpoint.
   * Uses `VITE_ADMOB_SSV_VERIFY_ENDPOINT` when explicitly set or auto-resolves same-origin `/api/v1/admob/ssv/verify`.
   */
  public async verifyRewardedAdSSV(payload: {
    txId: string;
    transactionId?: string;
    userUid?: string | null;
    placement: string;
    format: 'rewarded' | 'rewarded_interstitial';
    authToken?: string | null;
  }): Promise<SSVVerificationResult> {
    const endpoint = this.resolveSsvVerifyEndpoint();
    if (!endpoint) {
      return {
        ssvVerified: false,
        status: 'sdk_nonce_only_no_ssv_server',
        details: 'VITE_ADMOB_SSV_VERIFY_ENDPOINT is not configured; relying on Google SDK reward nonce.',
      };
    }
    if (typeof fetch !== 'function') {
      return {
        ssvVerified: false,
        status: 'endpoint_unreachable',
        details: 'Fetch API unavailable in runtime.',
      };
    }
    const cleanPayloadUid =
      payload.userUid && payload.userUid !== 'local' && payload.userUid !== 'guest' && payload.userUid !== 'device_user'
        ? payload.userUid
        : this.activeUserUid;
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (payload.authToken && payload.authToken.trim()) {
        headers.Authorization = `Bearer ${payload.authToken.trim()}`;
      }
      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          txId: payload.txId,
          transactionId: payload.transactionId,
          userUid: cleanPayloadUid,
          placement: payload.placement,
          format: payload.format,
        }),
      });
      if (!res.ok) {
        return {
          ssvVerified: false,
          status: res.status === 401 || res.status === 403 ? 'rejected' : 'endpoint_unreachable',
          details: `SSV endpoint responded with HTTP ${res.status}`,
        };
      }
      const data = await res.json().catch(() => ({}));
      if (data?.verified === true) {
        this.slotHealth[payload.format] = {
          ...this.slotHealth[payload.format],
          rewardVerificationStatus: 'ssv_verified',
        };
        return {
          ssvVerified: true,
          status: 'verified',
          details: typeof data?.transactionId === 'string' ? data.transactionId : undefined,
        };
      }
      return {
        ssvVerified: false,
        status: 'rejected',
        details: typeof data?.reason === 'string' ? data.reason : 'SSV verification returned false',
      };
    } catch (err: any) {
      return {
        ssvVerified: false,
        status: 'endpoint_unreachable',
        details: err?.message || 'SSV endpoint unreachable',
      };
    }
  }

  /**
   * Executes real native Interstitial Ad via Capacitor or AndroidAdMob JS bridge.
   * Never fabricates a shown interstitial in plain web browser preview.
   */
  public async showNativeInterstitial(userEmail?: string | null): Promise<{
    shown: boolean;
    nativeHandled: boolean;
    error?: string;
    errorCode?: string;
    errorDomain?: string;
  }> {
    if (this.activeShowFormats.has('interstitial')) {
      return {
        shown: false,
        nativeHandled: false,
        error: 'Interstitial presentation already in progress',
        errorCode: 'ALREADY_IN_PROGRESS',
        errorDomain: 'joyearn.ads',
      };
    }
    if (!this.canShowInterstitial(userEmail)) {
      return {
        shown: false,
        nativeHandled: false,
        error: 'Cooldown, daily cap, or exemption active',
        errorCode: 'COOLDOWN_OR_EXEMPT',
        errorDomain: 'joyearn.ads',
      };
    }
    if (this.sdkStatus === 'external_wrapper_managed' || isExternalAndroidWebViewWrapper()) {
      this.sdkStatus = 'external_wrapper_managed';
      return {
        shown: false,
        nativeHandled: false,
        error: 'Advertising managed by external app wrapper.',
        errorCode: 'EXTERNAL_WRAPPER_MANAGED',
        errorDomain: 'joyearn.wrapper',
      };
    }
    if (!this.getNativeAndroidBridge() && Boolean(env.PROD) && !isAdMobFormatUnitConfigured('interstitial', true)) {
      return {
        shown: false,
        nativeHandled: false,
        error: 'Production interstitial AdMob unit ID not configured yet',
        errorCode: 'UNCONFIGURED_UNIT_ID',
        errorDomain: 'joyearn.config',
      };
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      this.recordAdError('interstitial', 'LOAD_ERROR', 'Device offline', {
        errorCode: 'OFFLINE',
        errorDomain: 'joyearn.network',
      });
      return {
        shown: false,
        nativeHandled: false,
        error: 'Device offline',
        errorCode: 'OFFLINE',
        errorDomain: 'joyearn.network',
      };
    }

    const capAdMob = this.getCapacitorAdMob();
    if (capAdMob && typeof capAdMob.showInterstitial === 'function') {
      this.activeShowFormats.add('interstitial');
      try {
        this.recordAdRequest('interstitial');
        this.setIsAdShowing(true);
        if (typeof capAdMob.prepareInterstitial === 'function') {
          await capAdMob.prepareInterstitial({
            adId: ADMOB_CONFIG.INTERSTITIAL_UNIT_ID,
            isTesting: this.isUsingTestAdUnits(),
          });
        }
        this.recordAdMatched('interstitial');
        this.recordAdLoaded('interstitial');
        await capAdMob.showInterstitial();
        this.setIsAdShowing(false);
        this.recordInterstitialShown();
        this.slotHealth.interstitial.state = 'idle';
        this.preloadAllFormats();
        return { shown: true, nativeHandled: true };
      } catch (err: any) {
        this.setIsAdShowing(false);
        this.scheduleSlotRetry('interstitial', 'LOAD_ERROR', err?.message || 'Capacitor interstitial failed');
        return { shown: false, nativeHandled: true, error: err?.message || 'Interstitial failed' };
      } finally {
        this.activeShowFormats.delete('interstitial');
      }
    }

    const androidBridge = this.getNativeAndroidBridge();
    if (androidBridge && typeof androidBridge.showInterstitial === 'function') {
      this.activeShowFormats.add('interstitial');
      this.recordAdRequest('interstitial');
      return new Promise((resolve) => {
        const w = window as any;
        const callbackId = `joyearn_inter_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        this.setIsAdShowing(true);
        this.slotHealth.interstitial = { ...this.slotHealth.interstitial, state: 'showing' };
        const safetyTimer = setTimeout(() => {
          if (w[callbackId]) {
            delete w[callbackId];
            this.activeShowFormats.delete('interstitial');
            this.setIsAdShowing(false);
            this.scheduleSlotRetry('interstitial', 'SHOW_ERROR', 'Interstitial bridge timeout (>65s)', Date.now(), {
              errorCode: 'BRIDGE_TIMEOUT',
              errorDomain: 'joyearn.bridge',
            });
            resolve({ shown: false, nativeHandled: true, error: 'Interstitial bridge timeout' });
          }
        }, 65000);

        w[callbackId] = (result: {
          shown?: boolean;
          showError?: boolean;
          skipRetry?: boolean;
          reasonCode?: string;
          errorCode?: string;
          errorDomain?: string;
          error?: string;
        }) => {
          clearTimeout(safetyTimer);
          delete w[callbackId];
          this.activeShowFormats.delete('interstitial');
          this.setIsAdShowing(false);
          if (result?.shown) {
            this.recordAdMatched('interstitial');
            this.recordAdLoaded('interstitial');
            this.recordInterstitialShown();
            this.slotHealth.interstitial = { ...this.slotHealth.interstitial, state: 'dismissed' };
            this.slotHealth.interstitial.state = 'reloading';
            this.preloadAllFormats();
            resolve({ shown: true, nativeHandled: true });
          } else if (
            result?.skipRetry === true ||
            (result?.reasonCode && NON_RETRY_REJECTION_CODES.has(result.reasonCode) && !result?.showError)
          ) {
            const reasonCode = result?.reasonCode || result?.errorCode || 'PACING_SKIP';
            this.slotHealth.interstitial = {
              ...this.slotHealth.interstitial,
              state: 'idle',
              showStatus: `skipped_${reasonCode.toLowerCase()}`,
            };
            this.syncNativeDiagnostics();
            resolve({
              shown: false,
              nativeHandled: true,
              error: result?.error || 'Interstitial skipped by pacing policy',
              errorCode: reasonCode,
              errorDomain: result?.errorDomain || 'joyearn.ads',
            });
          } else {
            const errKind = result?.showError ? 'SHOW_ERROR' : 'NO_FILL';
            this.scheduleSlotRetry(
              'interstitial',
              errKind,
              result?.error || 'Native interstitial not ready',
              Date.now(),
              { errorCode: result?.errorCode, errorDomain: result?.errorDomain }
            );
            this.preloadAllFormats();
            resolve({
              shown: false,
              nativeHandled: true,
              error: result?.error || 'Native interstitial not ready',
              errorCode: result?.errorCode || errKind,
              errorDomain: result?.errorDomain || 'com.google.android.gms.ads',
            });
          }
        };

        try {
          androidBridge.showInterstitial(callbackId);
        } catch (err: any) {
          clearTimeout(safetyTimer);
          delete w[callbackId];
          this.activeShowFormats.delete('interstitial');
          this.setIsAdShowing(false);
          this.scheduleSlotRetry('interstitial', 'SHOW_ERROR', err?.message || 'Android bridge error');
          resolve({
            shown: false,
            nativeHandled: true,
            error: err?.message || 'Android bridge error',
            errorCode: 'BRIDGE_EXCEPTION',
            errorDomain: 'joyearn.bridge',
          });
        }
      });
    }

    return {
      shown: false,
      nativeHandled: false,
      error: 'No interstitial ad available right now.',
      errorCode: 'WEB_PREVIEW_NO_SDK',
      errorDomain: 'joyearn.environment',
    };
  }

  /**
   * Executes real native Rewarded or Rewarded-Interstitial ad with duplicate nonce protection.
   * Never awards fake perks without real SDK completion.
   */
  public async showNativeRewarded(
    placement: string,
    adNonce: string,
    options?: {
      format?: 'rewarded' | 'rewarded_interstitial';
      userUid?: string | null;
      perkType?: string;
    }
  ): Promise<NativeRewardedOutcome> {
    const format: 'rewarded' | 'rewarded_interstitial' = options?.format || 'rewarded';
    const perkType = options?.perkType || 'in_app_hint';

    const config = this.getConfig();
    if (!config.adsEnabled) {
      return {
        status: 'unavailable',
        errorCode: 'ADS_DISABLED',
        errorDomain: 'joyearn.config',
        errorMessage: 'Ads are currently disabled in configuration.',
        message: 'Ads are currently disabled in configuration.',
      };
    }
    if (config.rewardedPerksEnabled === false) {
      return {
        status: 'unavailable',
        errorCode: 'REWARDED_DISABLED',
        errorDomain: 'joyearn.config',
        errorMessage: 'Rewarded video ads are currently disabled in ad settings.',
        message: 'Rewarded video ads are currently disabled in ad settings.',
      };
    }
    const intervalCheck = this.canShowRewardedForPlacement(placement);
    if (!intervalCheck.allowed) {
      return {
        status: 'unavailable',
        errorCode: 'REWARDED_INTERVAL_LOCKED',
        errorDomain: 'joyearn.ads',
        errorMessage: intervalCheck.reason || 'Rewarded ad interval has not elapsed yet.',
        message: intervalCheck.reason || 'This optional rewarded ad is not available again yet.',
      };
    }
    if (this.sdkStatus === 'external_wrapper_managed' || isExternalAndroidWebViewWrapper()) {
      this.sdkStatus = 'external_wrapper_managed';
      return {
        status: 'unavailable',
        errorCode: 'EXTERNAL_WRAPPER_MANAGED',
        errorDomain: 'joyearn.wrapper',
        errorMessage: 'Rewarded video ads are managed by the app wrapper.',
        message: 'Rewarded video ads are managed by your app wrapper. No in-app reward is granted without verified provider completion.',
      };
    }
    if (format === 'rewarded_interstitial' && Boolean(env.PROD) && !ADMOB_CONFIG.REWARDED_INTERSTITIAL_UNIT_ID) {
      return {
        status: 'unavailable',
        errorCode: 'UNCONFIGURED_UNIT_ID',
        errorDomain: 'joyearn.config',
        errorMessage: 'Rewarded Interstitial is disabled because no production unit ID is configured.',
        message: 'This ad format is currently unavailable.',
      };
    }
    if (!this.getNativeAndroidBridge() && Boolean(env.PROD) && !isAdMobFormatUnitConfigured(format, true)) {
      return {
        status: 'unavailable',
        errorCode: 'UNCONFIGURED_UNIT_ID',
        errorDomain: 'joyearn.config',
        errorMessage: 'Production rewarded AdMob unit ID not configured yet.',
        message: 'This ad format is currently unavailable.',
      };
    }

    const dailyRewardedLimit = Math.max(10, config.maxRewardedAdsPerDay || MAX_REWARDED_ADS_PER_DAY);
    if (this.getTodayRewardedCount() >= dailyRewardedLimit) {
      return {
        status: 'unavailable',
        errorCode: 'DAILY_CAP_REACHED',
        errorDomain: 'joyearn.ads',
        errorMessage: 'Daily voluntary rewarded ad limit reached.',
        message: 'Daily voluntary rewarded ad limit reached. Banner & learning sections remain active.',
      };
    }

    if (this.activeShowFormats.has(format)) {
      return {
        status: 'duplicate_blocked',
        errorCode: 'ALREADY_IN_PROGRESS',
        errorDomain: 'joyearn.ads',
        errorMessage: 'A rewarded ad request is already in progress.',
        message: 'A rewarded ad request is already in progress.',
      };
    }

    if (this.isRewardNonceConsumed(adNonce)) {
      return {
        status: 'duplicate_blocked',
        errorCode: 'DUPLICATE_NONCE',
        errorDomain: 'joyearn.security',
        errorMessage: 'This ad perk claim has already been processed.',
        message: 'This ad perk claim has already been processed.',
      };
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      this.recordAdError(format, 'LOAD_ERROR', 'Device offline', {
        errorCode: 'OFFLINE',
        errorDomain: 'joyearn.network',
      });
      return {
        status: 'unavailable',
        errorCode: 'OFFLINE',
        errorDomain: 'joyearn.network',
        errorMessage: 'Device offline',
        message: 'You appear to be offline. Reconnect to load a rewarded ad.',
      };
    }

    this.recordAdRequest(format);
    const capAdMob = this.getCapacitorAdMob();

    if (format === 'rewarded' && capAdMob && typeof capAdMob.prepareRewardVideoAd === 'function') {
      this.activeShowFormats.add(format);
      try {
        this.setIsAdShowing(true);
        this.slotHealth.rewarded = { ...this.slotHealth.rewarded, state: 'showing' };
        await capAdMob.prepareRewardVideoAd({
          adId: ADMOB_CONFIG.REWARDED_UNIT_ID,
          isTesting: this.isUsingTestAdUnits(),
        });
        this.recordAdMatched('rewarded');
        this.recordAdLoaded('rewarded');
        const reward = await capAdMob.showRewardVideoAd();
        this.setIsAdShowing(false);
        this.slotHealth.rewarded = { ...this.slotHealth.rewarded, state: 'dismissed' };

        if (reward && (reward.amount > 0 || reward.type)) {
          const accepted = this.consumeRewardNonce(adNonce, {
            userUid: options?.userUid,
            format: 'rewarded',
            placement,
            perkType,
            perkAmount: 1,
          });
          if (!accepted) {
            return { status: 'duplicate_blocked', message: 'Duplicate reward claim blocked.' };
          }
          this.recordRewardedShown(placement);
          this.slotHealth.rewarded.state = 'reloading';
          this.preloadAllFormats();
          safeLog('Ads', 'info', 'Verified Capacitor Rewarded Ad completion', { placement });
          return {
            status: 'reward_earned',
            txId: adNonce,
            sdkVerified: true,
            adFormat: 'rewarded',
            perkType,
            perkAmount: 1,
            message: 'Rewarded ad completed! Non-cash in-app perk unlocked.',
          };
        }
        this.slotHealth.rewarded.state = 'reloading';
        this.preloadAllFormats();
        return {
          status: 'dismissed_no_reward',
          message: 'Ad closed early before completion. No point or perk earned.',
        };
      } catch (err: any) {
        this.setIsAdShowing(false);
        const errCode = String(err?.code || 'NO_FILL');
        const errMsg = String(err?.message || 'Rewarded ad failed');
        this.scheduleSlotRetry('rewarded', 'NO_FILL', errMsg, Date.now(), {
          errorCode: errCode,
          errorDomain: 'com.google.android.gms.ads',
        });
        this.preloadAllFormats();
        return {
          status: 'unavailable',
          errorCode: errCode,
          errorDomain: 'com.google.android.gms.ads',
          errorMessage: errMsg,
          message: 'No rewarded ad is available right now. Please try again shortly.',
        };
      } finally {
        this.activeShowFormats.delete(format);
      }
    }

    const androidBridge = this.getNativeAndroidBridge();
    const canCallAndroid =
      format === 'rewarded_interstitial'
        ? androidBridge && typeof androidBridge.showRewardedInterstitialAd === 'function'
        : androidBridge && typeof androidBridge.showRewardedAd === 'function';

    if (canCallAndroid) {
      this.activeShowFormats.add(format);
      return new Promise<NativeRewardedOutcome>((resolve) => {
        const w = window as any;
        const callbackId = `joyearn_rew_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        this.setIsAdShowing(true);
        this.slotHealth[format] = { ...this.slotHealth[format], state: 'showing' };
            const safetyTimer = setTimeout(() => {
              if (w[callbackId]) {
                delete w[callbackId];
                this.activeShowFormats.delete(format);
                this.setIsAdShowing(false);
                this.scheduleSlotRetry(format, 'SHOW_ERROR', 'Rewarded bridge timeout (>65s)', Date.now(), {
                  errorCode: 'BRIDGE_TIMEOUT',
                  errorDomain: 'joyearn.bridge',
                });
                resolve({
                  status: 'unavailable',
                  errorCode: 'BRIDGE_TIMEOUT',
                  errorDomain: 'joyearn.bridge',
                  errorMessage: 'Rewarded bridge timeout (>65s)',
                  message: 'No ad could be loaded right now. Please try again shortly.',
                });
              }
            }, 65000);

        w[callbackId] = (result: {
          earned?: boolean;
          perkType?: string;
          amount?: number;
          txId?: string;
          showError?: boolean;
          skipRetry?: boolean;
          reasonCode?: string;
          errorCode?: string;
          errorDomain?: string;
          error?: string;
        }) => {
          clearTimeout(safetyTimer);
          delete w[callbackId];
          this.activeShowFormats.delete(format);
          this.setIsAdShowing(false);

          if (result?.earned) {
            const finalTxId = result.txId || adNonce;
            const accepted = this.consumeRewardNonce(finalTxId, {
              userUid: options?.userUid,
              format,
              placement,
              perkType: result.perkType || perkType,
              perkAmount: 1,
            });
            if (!accepted) {
              this.slotHealth[format] = { ...this.slotHealth[format], state: 'dismissed' };
              this.preloadAllFormats();
              resolve({
                status: 'duplicate_blocked',
                errorCode: 'DUPLICATE_NONCE',
                errorDomain: 'joyearn.security',
                errorMessage: 'Duplicate reward claim blocked.',
                message: 'Duplicate reward claim blocked.',
              });
              return;
            }
            this.recordAdMatched(format);
            this.recordAdLoaded(format);
            if (format === 'rewarded_interstitial') {
              this.recordRewardedInterstitialShown(placement);
            } else {
              this.recordRewardedShown(placement);
            }
            this.slotHealth[format] = { ...this.slotHealth[format], state: 'reloading' };
            this.preloadAllFormats();
            safeLog('Ads', 'info', 'Verified Android AdMob Rewarded completion', { format, placement });
            resolve({
              status: 'reward_earned',
              txId: finalTxId,
              sdkVerified: true,
              adFormat: format,
              perkType: result.perkType || perkType,
              perkAmount: 1,
              message: 'Rewarded ad completed! Non-cash in-app perk unlocked.',
            });
          } else if (
            result?.skipRetry === true &&
            !result?.showError
          ) {
            const reasonCode = result?.reasonCode || result?.errorCode || 'SKIPPED';
            const isDuplicateOrInProgress = reasonCode === 'ALREADY_IN_PROGRESS' || reasonCode === 'DUPLICATE_NONCE';
            this.slotHealth[format] = {
              ...this.slotHealth[format],
              state: 'idle',
              showStatus: `skipped_${reasonCode.toLowerCase()}`,
            };
            this.syncNativeDiagnostics();
            resolve({
              status: isDuplicateOrInProgress ? 'duplicate_blocked' : 'unavailable',
              errorCode: reasonCode,
              errorDomain: result?.errorDomain || 'joyearn.ads',
              errorMessage: result?.error || 'Rewarded ad skipped.',
              message: result?.error || 'No rewarded ad is available right now. Please try again shortly.',
            });
          } else if (result?.showError || result?.error) {
            const errKind = result?.showError ? 'SHOW_ERROR' : 'NO_FILL';
            const errCode = result?.errorCode || errKind;
            const errDomain = result?.errorDomain || 'com.google.android.gms.ads';
            const errMsg = result.error || 'Rewarded ad failed';
            this.scheduleSlotRetry(format, errKind, errMsg, Date.now(), {
              errorCode: errCode,
              errorDomain: errDomain,
            });
            this.preloadAllFormats();
            resolve({
              status: 'unavailable',
              errorCode: errCode,
              errorDomain: errDomain,
              errorMessage: errMsg,
              message: 'No ad is available right now. Please try again shortly.',
            });
          } else {
            this.slotHealth[format] = { ...this.slotHealth[format], state: 'reloading' };
            this.preloadAllFormats();
            resolve({
              status: 'dismissed_no_reward',
              errorCode: 'DISMISSED_EARLY',
              errorDomain: 'joyearn.ads',
              errorMessage: 'Ad closed early before completion.',
              message: 'Ad closed early before completion. No point or perk earned.',
            });
          }
        };

        try {
          const effectiveUid = this.sanitizeUid(options?.userUid) || this.activeUserUid;
          if (effectiveUid) {
            this.setActiveUserUid(effectiveUid);
          }
          if (format === 'rewarded_interstitial') {
            if (typeof androidBridge.showRewardedInterstitialAdWithNonce === 'function') {
              androidBridge.showRewardedInterstitialAdWithNonce(placement, callbackId, adNonce);
            } else {
              androidBridge.showRewardedInterstitialAd(placement, callbackId);
            }
          } else if (typeof androidBridge.showRewardedAdWithNonce === 'function') {
            androidBridge.showRewardedAdWithNonce(
              ADMOB_CONFIG.REWARDED_UNIT_ID,
              placement,
              callbackId,
              adNonce
            );
          } else {
            androidBridge.showRewardedAd(ADMOB_CONFIG.REWARDED_UNIT_ID, placement, callbackId);
          }
        } catch (err: any) {
          clearTimeout(safetyTimer);
          delete w[callbackId];
          this.activeShowFormats.delete(format);
          this.setIsAdShowing(false);
          const errMsg = err?.message || 'Android bridge error';
          this.scheduleSlotRetry(format, 'SHOW_ERROR', errMsg, Date.now(), {
            errorCode: 'BRIDGE_EXCEPTION',
            errorDomain: 'joyearn.bridge',
          });
          resolve({
            status: 'unavailable',
            errorCode: 'BRIDGE_EXCEPTION',
            errorDomain: 'joyearn.bridge',
            errorMessage: errMsg,
            message: 'Unable to display this ad right now. Please try again shortly.',
          });
        }
      });
    }

    this.recordAdError(
      format,
      'NO_FILL',
      'Web preview active — native Android AdMob SDK not attached.',
      { errorCode: 'WEB_PREVIEW_NO_SDK', errorDomain: 'joyearn.environment' }
    );
    return {
      status: 'unavailable',
      errorCode: 'WEB_PREVIEW_NO_SDK',
      errorDomain: 'joyearn.environment',
      errorMessage: 'Web preview active — native Android AdMob SDK not attached.',
      message: 'No rewarded ad is available right now. Please try again shortly.',
    };
  }

  /**
   * Triggers native App Open Ad via AndroidAdMob bridge when running inside an embedded WebView shell.
   */
  public async showNativeAppOpen(userEmail?: string | null): Promise<{ shown: boolean; reason: string }> {
    if (this.sdkStatus === 'external_wrapper_managed' || isExternalAndroidWebViewWrapper()) {
      this.sdkStatus = 'external_wrapper_managed';
      return { shown: false, reason: 'external_wrapper_managed' };
    }
    if (!this.canShowAppOpenAd(userEmail)) {
      return { shown: false, reason: 'cooldown_or_exempt' };
    }
    if (!this.getNativeAndroidBridge() && Boolean(env.PROD) && !isAdMobFormatUnitConfigured('app_open', true)) {
      return { shown: false, reason: 'unconfigured_unit_id' };
    }
    if (this.activeShowFormats.has('app_open')) {
      return { shown: false, reason: 'already_in_progress' };
    }
    const androidBridge = this.getNativeAndroidBridge();
    if (!androidBridge || typeof androidBridge.showAppOpenAd !== 'function') {
      return { shown: false, reason: 'no_native_bridge' };
    }
    this.activeShowFormats.add('app_open');
    return new Promise((resolve) => {
      const w = window as any;
      const callbackId = `joyearn_app_open_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      this.setIsAdShowing(true);
      const timer = setTimeout(() => {
        if (w[callbackId]) {
          delete w[callbackId];
          this.activeShowFormats.delete('app_open');
          this.setIsAdShowing(false);
          resolve({ shown: false, reason: 'timeout' });
        }
      }, 15000);
      w[callbackId] = (result: {
        shown?: boolean;
        reason?: string;
        reasonCode?: string;
        skipRetry?: boolean;
      }) => {
        clearTimeout(timer);
        delete w[callbackId];
        this.activeShowFormats.delete('app_open');
        this.setIsAdShowing(false);
        if (result?.shown) {
          this.recordAdMatched('app_open');
          this.recordAdLoaded('app_open');
          this.recordAppOpenShown();
          this.syncNativeDiagnostics();
          resolve({ shown: true, reason: 'shown' });
        } else {
          this.syncNativeDiagnostics();
          resolve({ shown: false, reason: result?.reasonCode || result?.reason || 'not_ready' });
        }
      };
      try {
        androidBridge.showAppOpenAd(callbackId);
      } catch {
        clearTimeout(timer);
        delete w[callbackId];
        this.activeShowFormats.delete('app_open');
        this.setIsAdShowing(false);
        resolve({ shown: false, reason: 'bridge_error' });
      }
    });
  }

  /**
   * Reference-counted native banner lifecycle so closing a child modal or tab never hides the
   * global Android adaptive banner while another AdBannerSlot screen remains mounted.
   */
  public registerBannerMount(token: string, placement: string): void {
    if (!this.isBannerActive()) {
      this.syncNativeBannerSlot(false, placement);
      return;
    }
    if (token) {
      this.activeBannerTokens.add(token);
    }
    this.syncNativeBannerSlot(true, placement);
  }

  public unregisterBannerMount(token: string, placement: string): void {
    if (token) {
      this.activeBannerTokens.delete(token);
    }
    if (this.activeBannerTokens.size === 0) {
      this.syncNativeBannerSlot(false, placement);
    }
  }

  public getActiveBannerMountCount(): number {
    return this.activeBannerTokens.size;
  }

  public registerNativeMount(token: string, placement: string): void {
    if (!this.isNativePlacementEnabled(placement)) {
      return;
    }
    if (token) {
      this.activeNativeTokens.add(token);
    }
    const androidBridge = this.getNativeAndroidBridge();
    if (androidBridge && typeof androidBridge.showNativeAd === 'function') {
      try {
        androidBridge.showNativeAd(placement);
      } catch {}
    }
  }

  public unregisterNativeMount(token: string, _placement: string): void {
    if (token) {
      this.activeNativeTokens.delete(token);
    }
    if (this.activeNativeTokens.size === 0) {
      const androidBridge = this.getNativeAndroidBridge();
      if (androidBridge && typeof androidBridge.hideNativeAd === 'function') {
        try {
          androidBridge.hideNativeAd();
        } catch {}
      }
    }
  }

  public getActiveNativeMountCount(): number {
    return this.activeNativeTokens.size;
  }

  public retryNativeConsentAndPreload(): boolean {
    this.resetAllBackoffs();
    const androidBridge = this.getNativeAndroidBridge();
    if (androidBridge && typeof androidBridge.retryConsentAndPreload === 'function') {
      try {
        androidBridge.retryConsentAndPreload();
        return true;
      } catch {}
    }
    this.preloadAllFormats();
    return false;
  }

  public openNativePrivacyOptions(): boolean {
    const androidBridge = this.getNativeAndroidBridge();
    if (androidBridge && typeof androidBridge.openPrivacyOptions === 'function') {
      try {
        androidBridge.openPrivacyOptions();
        return true;
      } catch {}
    }
    return false;
  }

  public async openNativeAdInspector(): Promise<{ opened: boolean; error?: string }> {
    const androidBridge = this.getNativeAndroidBridge();
    if (!androidBridge || typeof androidBridge.openAdInspector !== 'function') {
      return {
        opened: false,
        error: 'Google Mobile Ads Inspector runs inside the installed Android app build.',
      };
    }
    return new Promise((resolve) => {
      const w = window as any;
      const callbackId = `joyearn_inspector_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const timer = setTimeout(() => {
        if (w[callbackId]) {
          delete w[callbackId];
          resolve({ opened: true });
        }
      }, 15000);
      w[callbackId] = (res: { opened?: boolean; error?: string }) => {
        clearTimeout(timer);
        delete w[callbackId];
        resolve({ opened: Boolean(res?.opened), error: res?.error });
      };
      try {
        androidBridge.openAdInspector(callbackId);
      } catch (err: any) {
        clearTimeout(timer);
        delete w[callbackId];
        resolve({ opened: false, error: err?.message || 'Unable to launch Ad Inspector' });
      }
    });
  }

  /**
   * Coordinates native Adaptive Banner visibility / refresh on Android WebView shells.
   */
  public syncNativeBannerSlot(visible: boolean, placement: string): boolean {
    const androidBridge = this.getNativeAndroidBridge();
    if (!androidBridge) return false;
    try {
      if (visible && typeof androidBridge.showBanner === 'function') {
        androidBridge.showBanner(placement);
        return true;
      }
      if (!visible && typeof androidBridge.hideBanner === 'function') {
        androidBridge.hideBanner();
        return true;
      }
    } catch {}
    return false;
  }

  /**
   * Fetches native ad asset metadata from AndroidAdMob bridge for in-feed Native Card rendering.
   */
  public async requestNativeAdAsset(): Promise<{
    loaded: boolean;
    headline?: string;
    body?: string;
    advertiser?: string;
    callToAction?: string;
    hasNativeUiAttached?: boolean;
  }> {
    const androidBridge = this.getNativeAndroidBridge();
    if (!androidBridge || typeof androidBridge.requestNativeAd !== 'function') {
      this.transitionSlotState('native', 'idle', 'native_bridge_unavailable');
      return { loaded: false };
    }
    return new Promise((resolve) => {
      const w = window as any;
      const callbackId = `joyearn_native_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const timer = setTimeout(() => {
        if (w[callbackId]) {
          delete w[callbackId];
          this.transitionSlotState('native', 'idle', 'native_request_timeout');
          resolve({ loaded: false });
        }
      }, 8000);
      w[callbackId] = (res: any) => {
        clearTimeout(timer);
        delete w[callbackId];
        if (res && res.loaded) {
          this.recordAdMatched('native');
          this.recordAdLoaded('native');
          this.markSlotLoaded('native');
          resolve(res);
        } else {
          if (res?.error) {
            this.recordAdError('native', 'LOAD_ERROR', String(res.error), {
              errorCode: res.errorCode ? String(res.errorCode) : 'NATIVE_NOT_LOADED',
              errorDomain: 'joyearn.native',
            });
          }
          this.transitionSlotState('native', 'idle', res?.error ? String(res.error) : 'native_not_loaded');
          resolve({ loaded: false });
        }
      };
      try {
        androidBridge.requestNativeAd(callbackId);
      } catch (err: any) {
        clearTimeout(timer);
        delete w[callbackId];
        this.recordAdError('native', 'LOAD_ERROR', err?.message || 'Native ad bridge exception', {
          errorCode: 'BRIDGE_EXCEPTION',
          errorDomain: 'joyearn.native',
        });
        this.transitionSlotState('native', 'idle', 'native_bridge_exception');
        resolve({ loaded: false });
      }
    });
  }

  public async checkAppAdsTxtStatus(targetUrl: string = '/app-ads.txt'): Promise<AppAdsTxtCheckResult> {
    const checkedAt = new Date().toISOString();
    if (typeof fetch !== 'function') {
      return { status: 'unreachable', details: 'Fetch unavailable in runtime', checkedAt, targetUrl };
    }
    try {
      const res = await fetch(targetUrl, { cache: 'no-store' });
      if (!res.ok) {
        return {
          status: 'missing',
          details: `HTTP ${res.status} — ${targetUrl} is not published yet`,
          checkedAt,
          targetUrl,
        };
      }
      const text = (await res.text()).trim();
      if (!text.toLowerCase().includes('google.com')) {
        return {
          status: 'missing',
          details: `${targetUrl} does not contain a google.com authorized seller line`,
          checkedAt,
          targetUrl,
        };
      }
      if (/pub-0{6,}|pub-x+|3940256099942544/i.test(text)) {
        return {
          status: 'placeholder_only',
          details: `Placeholder publisher ID found at ${targetUrl}; deploy pub-9417570083314502`,
          checkedAt,
          targetUrl,
        };
      }
      if (!text.includes(JOYEARN_ADMOB_PUBLISHER_ID)) {
        return {
          status: 'placeholder_only',
          details: `Missing expected JoyEarn Publisher ID (${JOYEARN_ADMOB_PUBLISHER_ID}) at ${targetUrl}`,
          checkedAt,
          targetUrl,
        };
      }
      return {
        status: 'verified',
        details: `Verified ${JOYEARN_ADMOB_PUBLISHER_ID} entry at ${targetUrl}`,
        checkedAt,
        targetUrl,
      };
    } catch (err: any) {
      return {
        status: 'unreachable',
        details: err?.message || `Unable to check ${targetUrl}`,
        checkedAt,
        targetUrl,
      };
    }
  }

  public getConfig(): DynamicAdsConfig {
    return getDynamicAdsConfig();
  }

  private syncRuntimeConfigToNativeBridge(config: DynamicAdsConfig): void {
    const androidBridge = this.getNativeAndroidBridge();
    if (!androidBridge || typeof androidBridge.applyRuntimeConfig !== 'function') {
      return;
    }
    try {
      androidBridge.applyRuntimeConfig(
        JSON.stringify({
          adsEnabled: config.adsEnabled !== false,
          bannersEnabled: config.bannersEnabled !== false,
          feedNativeEnabled: config.feedNativeEnabled !== false,
          gamesInterstitialsEnabled: config.gamesInterstitialsEnabled !== false,
          rewardedPerksEnabled: config.rewardedPerksEnabled !== false,
          bannerPosition: config.bannerPosition || 'bottom',
          interstitialCooldownSeconds: config.interstitialCooldownSeconds,
          appOpenCooldownSeconds: config.appOpenCooldownSeconds,
          maxFullscreenAdsPerDay: config.maxFullscreenAdsPerDay,
          maxRewardedAdsPerDay: config.maxRewardedAdsPerDay,
        })
      );
    } catch {}
  }

  public updateConfig(partial: Partial<DynamicAdsConfig>): DynamicAdsConfig {
    const updated = saveDynamicAdsConfig(partial);
    this.syncRuntimeConfigToNativeBridge(updated);
    if (!this.isBannerActive()) {
      this.syncNativeBannerSlot(false, 'config_update');
    }
    return updated;
  }

  public getBannerPosition(): BannerPosition {
    return this.getConfig().bannerPosition || 'bottom';
  }

  public getBannerSize(): BannerSize {
    return this.getConfig().bannerSize || 'normal';
  }

  public isBannerActive(): boolean {
    const cfg = this.getConfig();
    return Boolean(cfg.adsEnabled && cfg.bannersEnabled !== false && cfg.bannerPosition !== 'inactive');
  }

  public isNativePlacementEnabled(placement: string): boolean {
    const cfg = this.getConfig();
    if (!cfg.adsEnabled || cfg.feedNativeEnabled === false) return false;
    const p = String(placement || '').toLowerCase();
    if (p === 'profile') return cfg.nativeProfileEnabled !== false;
    if (p === 'home' || p === 'tasks' || p === 'learn' || p === 'games' || p === 'rewards' || p === 'menu') {
      return cfg.nativeMenuEnabled !== false;
    }
    if (p === 'vlogs' || p === 'watch' || p === 'wallet' || p === 'settings' || p === 'submenu') {
      return cfg.nativeSubmenuEnabled !== false;
    }
    return true;
  }

  public getRewardedIntervalMs(interval: RewardedInterval): number | null {
    switch (interval) {
      case '1d':
        return 24 * 60 * 60 * 1000;
      case '3d':
        return 3 * 24 * 60 * 60 * 1000;
      case '7d':
        return 7 * 24 * 60 * 60 * 1000;
      case '15d':
        return 15 * 24 * 60 * 60 * 1000;
      case '30d':
        return 30 * 24 * 60 * 60 * 1000;
      default:
        return null;
    }
  }

  public canShowRewardedForPlacement(placement: string): {
    allowed: boolean;
    reason?: string;
    retryAfterMs?: number;
  } {
    const cfg = this.getConfig();
    if (!cfg.adsEnabled) {
      return { allowed: false, reason: 'Ads are currently disabled.' };
    }
    if (cfg.rewardedPerksEnabled === false) {
      return { allowed: false, reason: 'Rewarded video ads are currently disabled.' };
    }
    const interval: RewardedInterval = cfg.rewardedInterval || 'always';
    if (interval === 'always') return { allowed: true };

    const key = placement || 'default';
    let lastShown = this.rewardedLastShownMap[key] || 0;
    if (!lastShown && typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem('joyearn_rewarded_last_shown_map');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed[key] === 'number') {
            lastShown = parsed[key];
            this.rewardedLastShownMap[key] = lastShown;
          }
        }
      } catch {}
    }

    if (!lastShown) return { allowed: true };
    if (interval === 'once') {
      return {
        allowed: false,
        reason: 'This optional rewarded video ad is configured to show once per placement.',
      };
    }
    const intervalMs = this.getRewardedIntervalMs(interval);
    if (!intervalMs) return { allowed: true };
    const elapsed = Date.now() - lastShown;
    if (elapsed < intervalMs) {
      const remainingMs = intervalMs - elapsed;
      const hoursLeft = Math.max(1, Math.ceil(remainingMs / (60 * 60 * 1000)));
      return {
        allowed: false,
        retryAfterMs: remainingMs,
        reason:
          hoursLeft >= 24
            ? `Available again in about ${Math.ceil(hoursLeft / 24)} day(s).`
            : `Available again in about ${hoursLeft} hour(s).`,
      };
    }
    return { allowed: true };
  }

  public recordAppLaunch(): number {
    this.appLaunchCount += 1;
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('joyearn_app_launch_count', String(this.appLaunchCount));
      } catch {}
    }
    return this.appLaunchCount;
  }

  public getAppLaunchCount(): number {
    return this.appLaunchCount;
  }

  public resetFrequencyCountersForTest(): void {
    this.pageViewsSinceInterstitial = 0;
    this.gamePlaysSinceInterstitial = 0;
    this.videoViewsSinceInterstitial = 0;
    this.chatBreaksSinceInterstitial = 0;
    this.appLaunchCount = 0;
    this.rewardedLastShownMap = {};
  }

  public recordPageViewForInterstitial(userEmail?: string | null): boolean {
    const cfg = this.getConfig();
    const everyN = Math.max(2, Math.min(15, cfg.interstitialPageEveryN ?? 5));
    this.pageViewsSinceInterstitial += 1;
    if (this.pageViewsSinceInterstitial < everyN) return false;
    if (!this.canShowInterstitial(userEmail)) return false;
    this.pageViewsSinceInterstitial = 0;
    return true;
  }

  public recordGamePlayForInterstitial(userEmail?: string | null): boolean {
    const cfg = this.getConfig();
    const everyN = Math.max(2, Math.min(15, cfg.interstitialGameEveryN ?? 3));
    this.gamePlaysSinceInterstitial += 1;
    if (this.gamePlaysSinceInterstitial < everyN) return false;
    if (!this.canShowInterstitial(userEmail, { isGameTransition: true })) return false;
    this.gamePlaysSinceInterstitial = 0;
    return true;
  }

  public recordSocialVideoViewForInterstitial(userEmail?: string | null): boolean {
    const cfg = this.getConfig();
    const everyN = Math.max(2, Math.min(20, cfg.interstitialVideoEveryN ?? 5));
    this.videoViewsSinceInterstitial += 1;
    if (this.videoViewsSinceInterstitial < everyN) return false;
    if (!this.canShowInterstitial(userEmail)) return false;
    this.videoViewsSinceInterstitial = 0;
    return true;
  }

  public recordChatBreakForInterstitial(userEmail?: string | null): boolean {
    const cfg = this.getConfig();
    if (!cfg.interstitialChatEnabled) return false;
    const everyN = Math.max(2, Math.min(15, cfg.interstitialChatEveryN ?? 8));
    this.chatBreaksSinceInterstitial += 1;
    if (this.chatBreaksSinceInterstitial < everyN) return false;
    if (!this.canShowInterstitial(userEmail)) return false;
    this.chatBreaksSinceInterstitial = 0;
    return true;
  }

  public canShowLaunchInterstitial(userEmail?: string | null): boolean {
    const cfg = this.getConfig();
    const everyN = cfg.interstitialAppLaunchEveryN ?? 3;
    if (everyN <= 0) return false;
    if (this.appLaunchCount <= 0) return false;
    if (this.appLaunchCount % everyN !== 0) return false;
    return this.canShowInterstitial(userEmail);
  }

  private getTodayDateStr(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  private getCurrentMonthStr(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  public getAnalyticsReport(): AdMobAnalyticsReport {
    const today = this.getTodayDateStr();
    const month = this.getCurrentMonthStr();
    const fallback: AdMobAnalyticsReport = {
      date: today,
      month,
      appVersion: JOYEARN_APP_VERSION,
      sdkStatus: this.getSdkStatus(),
      isUsingTestIds: this.isUsingTestAdUnits(),
      consentStatus: this.getConsentStatus(),
      umpStatus: this.nativeUmpStatus,
      canRequestAds: this.nativeCanRequestAds,
      mediationAdaptersReady: this.nativeMediationAdaptersReady,
      mediationAdapterCount: this.nativeMediationAdapterCount,
      regionLocale: this.getRegionLocale(),
      networkOnline: typeof navigator !== 'undefined' ? navigator.onLine !== false : true,
      deviceDiagnostics: this.getDeviceDiagnostics(),
      deviceModel: this.nativeDeviceModel,
      androidVersion: this.nativeAndroidVersion,
      lastError: null,
      recentErrors: [],
      lastUpdatedAt: new Date().toISOString(),
      formats: createAllFormatStats(),
      slotHealth: this.getSlotHealth(),
      monthlyReportedRevenueUsd: 0,
      reportingApiConnected: isValidReportingEndpointUrl(env.VITE_ADMOB_REPORTING_ENDPOINT),
      ssvEndpointConfigured: Boolean(this.resolveSsvVerifyEndpoint()),
    };

    if (typeof window === 'undefined') return fallback;
    try {
      const raw = localStorage.getItem(ANALYTICS_STORAGE_KEY);
      if (raw) {
        const parsed: Partial<AdMobAnalyticsReport> = JSON.parse(raw);
        const sameDay = parsed.date === today;
        const sameMonth = parsed.month === month;
        const mergedFormats = createAllFormatStats();
        if (sameDay && parsed.formats) {
          for (const f of ALL_AD_FORMATS) {
            if (parsed.formats[f]) {
              mergedFormats[f] = { ...emptyFormatStats(), ...parsed.formats[f] };
            }
          }
        }
        return {
          ...fallback,
          formats: mergedFormats,
          lastError: sameDay ? parsed.lastError || null : null,
          recentErrors: sameDay && Array.isArray(parsed.recentErrors) ? parsed.recentErrors : [],
          monthlyReportedRevenueUsd: sameMonth ? parsed.monthlyReportedRevenueUsd || 0 : 0,
          sdkStatus: this.getSdkStatus(),
          isUsingTestIds: this.isUsingTestAdUnits(),
          consentStatus: this.getConsentStatus(),
          umpStatus: this.nativeUmpStatus,
          canRequestAds: this.nativeCanRequestAds,
          mediationAdaptersReady: this.nativeMediationAdaptersReady,
          mediationAdapterCount: this.nativeMediationAdapterCount,
          networkOnline: typeof navigator !== 'undefined' ? navigator.onLine !== false : true,
          deviceDiagnostics: this.getDeviceDiagnostics(),
          deviceModel: this.nativeDeviceModel,
          androidVersion: this.nativeAndroidVersion,
          slotHealth: this.getSlotHealth(),
        };
      }
    } catch {}
    return fallback;
  }

  private saveAnalyticsReport(report: AdMobAnalyticsReport): void {
    if (typeof window === 'undefined') return;
    try {
      report.lastUpdatedAt = new Date().toISOString();
      localStorage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(report));
    } catch {}
  }

  public recordAdRequest(format: AdFormat): void {
    const iso = new Date().toISOString();
    this.slotHealth[format] = {
      ...this.slotHealth[format],
      lastRequestAt: iso,
      loadStatus: 'requested',
    };
    const report = this.getAnalyticsReport();
    report.formats[format].requests += 1;
    this.saveAnalyticsReport(report);
  }

  public recordAdMatched(format: AdFormat): void {
    const report = this.getAnalyticsReport();
    report.formats[format].matched += 1;
    this.saveAnalyticsReport(report);
  }

  public recordAdLoaded(format: AdFormat): void {
    const iso = new Date().toISOString();
    this.slotHealth[format] = {
      ...this.slotHealth[format],
      lastLoadedAt: iso,
      loadStatus: 'loaded',
    };
    const report = this.getAnalyticsReport();
    report.formats[format].loaded += 1;
    this.saveAnalyticsReport(report);
  }

  public recordAdClick(format: AdFormat): void {
    const report = this.getAnalyticsReport();
    report.formats[format].clicks += 1;
    this.saveAnalyticsReport(report);
  }

  public recordAdError(
    format: AdFormat,
    kind: 'NO_FILL' | 'LOAD_ERROR' | 'SHOW_ERROR',
    message?: string,
    meta?: { errorCode?: string; errorDomain?: string; timestamp?: string }
  ): void {
    const report = this.getAnalyticsReport();
    if (kind === 'NO_FILL') report.formats[format].noFillErrors += 1;
    else if (kind === 'LOAD_ERROR') report.formats[format].loadErrors += 1;
    else report.formats[format].showErrors += 1;

    const timestamp = meta?.timestamp || new Date().toISOString();
    const errorCode = meta?.errorCode || kind;
    const errorDomain = meta?.errorDomain || 'com.google.android.gms.ads';
    const cleanMessage = message || 'Ad inventory unavailable';

    report.lastError = `[${format.toUpperCase()} ${kind}] ${cleanMessage}`;
    const entry: DiagnosticErrorEntry = {
      format,
      kind,
      errorCode,
      errorMessage: cleanMessage.slice(0, 200),
      errorDomain,
      timestamp,
      appVersion: JOYEARN_APP_VERSION,
      deviceBucket: report.deviceDiagnostics.deviceBucket,
    };
    report.recentErrors = [entry, ...(report.recentErrors || [])].slice(0, 10);
    this.saveAnalyticsReport(report);

    safeLog('Ads', 'warn', `Ad diagnostic error (${format})`, {
      format,
      kind,
      errorCode,
      errorDomain,
      errorMessage: cleanMessage,
      timestamp,
      appVersion: JOYEARN_APP_VERSION,
      deviceBucket: report.deviceDiagnostics.deviceBucket,
    });
  }

  public getTodayImpressions(): TodayAdImpressions {
    const today = this.getTodayDateStr();
    const empty: TodayAdImpressions = {
      date: today,
      banner: 0,
      native: 0,
      interstitial: 0,
      rewarded: 0,
      rewarded_interstitial: 0,
      app_open: 0,
    };
    if (typeof window === 'undefined') {
      return empty;
    }
    try {
      const raw = localStorage.getItem('joyearn_ad_impressions_today');
      if (raw) {
        const parsed: Partial<TodayAdImpressions> = JSON.parse(raw);
        if (parsed.date === today) {
          return { ...empty, ...parsed, date: today };
        }
      }
    } catch {}
    return empty;
  }

  public recordImpression(format: AdFormat): void {
    if (typeof window === 'undefined') return;
    try {
      const iso = new Date().toISOString();
      this.slotHealth[format] = {
        ...this.slotHealth[format],
        lastShownAt: iso,
        showStatus: 'shown',
      };
      const stats = this.getTodayImpressions();
      stats[format] = (stats[format] || 0) + 1;
      localStorage.setItem('joyearn_ad_impressions_today', JSON.stringify(stats));

      const report = this.getAnalyticsReport();
      report.formats[format].impressions += 1;
      this.saveAnalyticsReport(report);
    } catch {}
  }

  public getTodayInterstitialCount(): number {
    const stats = this.getTodayImpressions();
    return stats.interstitial || 0;
  }

  public getTodayRewardedCount(): number {
    const stats = this.getTodayImpressions();
    return (stats.rewarded || 0) + (stats.rewarded_interstitial || 0);
  }

  public getFullscreenCountToday(): number {
    const stats = this.getTodayImpressions();
    return (
      (stats.interstitial || 0) +
      (stats.app_open || 0)
    );
  }

  public canShowRewardedAd(): boolean {
    const config = this.getConfig();
    if (!config.adsEnabled) return false;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
    if (this.isAdShowing) return false;
    const dailyRewardedLimit = Math.max(10, config.maxRewardedAdsPerDay || MAX_REWARDED_ADS_PER_DAY);
    return this.getTodayRewardedCount() < dailyRewardedLimit;
  }

  public canShowInterstitial(
    userEmail?: string | null,
    options?: { isGameTransition?: boolean }
  ): boolean {
    const config = this.getConfig();
    if (!config.adsEnabled || !config.adAfterFeature) return false;
    if (options?.isGameTransition && config.gamesInterstitialsEnabled === false) {
      return false;
    }

    if (this.isOwnerAdExempt(userEmail)) {
      return false;
    }

    if (this.isAdShowing || this.isWorkflowBusy()) return false;

    const now = Date.now();
    const effectiveCooldownSec = options?.isGameTransition
      ? Math.max(config.interstitialCooldownSeconds, config.gameInterstitialCooldownSeconds ?? 60)
      : config.interstitialCooldownSeconds;
    const elapsedInterstitialSeconds = (now - this.lastInterstitialTimestamp) / 1000;
    if (elapsedInterstitialSeconds < effectiveCooldownSec) {
      return false;
    }

    // Short anti-stacking gap only when cooldown > 0 (never blocks for 5m because of a Rewarded Ad)
    if (effectiveCooldownSec > 0 && this.lastFullscreenTimestamp > 0) {
      const antiStackSec = Math.min(ANTI_STACK_GAP_MS / 1000, effectiveCooldownSec);
      if ((now - this.lastFullscreenTimestamp) / 1000 < antiStackSec) {
        return false;
      }
    }

    if (this.getTodayInterstitialCount() >= config.maxFullscreenAdsPerDay) {
      return false;
    }

    return true;
  }

  public applyPrivacyPreferences(prefs: {
    childDirectedTreatment: boolean;
    nonPersonalizedAdsOnly: boolean;
  }): void {
    this.updateConfig({
      childDirectedTreatment: Boolean(prefs.childDirectedTreatment),
      nonPersonalizedAdsOnly: Boolean(prefs.nonPersonalizedAdsOnly),
    });
    if (prefs.childDirectedTreatment || prefs.nonPersonalizedAdsOnly) {
      this.setConsentStatus('non_personalized');
    }
    const bridge = this.getNativeAndroidBridge();
    if (bridge && typeof bridge.setPrivacyPreferences === 'function') {
      try {
        bridge.setPrivacyPreferences(
          Boolean(prefs.childDirectedTreatment),
          Boolean(prefs.nonPersonalizedAdsOnly)
        );
      } catch {}
    }
  }

  public canShowAppOpenAd(userEmail?: string | null): boolean {
    const config = this.getConfig();
    if (!config.adsEnabled) return false;
    if (this.isOwnerAdExempt(userEmail)) return false;
    if (this.isAdShowing || this.isWorkflowBusy()) return false;
    if (this.appLaunchCount === 1 && config.appOpenShowOnFirstLaunch === false) {
      return false;
    }
    if (this.appLaunchCount > 1) {
      const freq = Math.max(1, config.appOpenLaunchFrequency ?? 2);
      const offset = config.appOpenShowOnFirstLaunch ? this.appLaunchCount - 1 : this.appLaunchCount;
      if (offset % freq !== 0) return false;
    }
    const now = Date.now();
    const cooldownMs =
      typeof config.appOpenCooldownSeconds === 'number'
        ? config.appOpenCooldownSeconds * 1000
        : APP_OPEN_COOLDOWN_MS;
    if (this.lastAppOpenTimestamp > 0 && now - this.lastAppOpenTimestamp < cooldownMs) return false;
    if (this.lastFullscreenTimestamp > 0 && now - this.lastFullscreenTimestamp < ANTI_STACK_GAP_MS) {
      return false;
    }
    const stats = this.getTodayImpressions();
    if ((stats.app_open || 0) >= Math.max(12, config.maxFullscreenAdsPerDay)) return false;
    return true;
  }

  public recordInterstitialShown(): void {
    const now = Date.now();
    this.lastInterstitialTimestamp = now;
    this.lastFullscreenTimestamp = now;
    if (typeof window !== 'undefined') {
      localStorage.setItem('joyearn_last_interstitial_ad_time', String(now));
      localStorage.setItem('joyearn_last_fullscreen_ad_time', String(now));
    }
    this.recordImpression('interstitial');
  }

  public recordRewardedShown(placement?: string): void {
    const now = Date.now();
    // Voluntary Rewarded Ads update anti-stacking timestamp ONLY (never trigger interstitial cooldown!)
    this.lastFullscreenTimestamp = now;
    if (placement) {
      this.rewardedLastShownMap[placement] = now;
    }
    if (typeof window !== 'undefined') {
      localStorage.setItem('joyearn_last_fullscreen_ad_time', String(now));
      if (placement) {
        try {
          localStorage.setItem(
            'joyearn_rewarded_last_shown_map',
            JSON.stringify(this.rewardedLastShownMap)
          );
        } catch {}
      }
    }
    this.recordImpression('rewarded');
  }

  public recordRewardedInterstitialShown(placement?: string): void {
    const now = Date.now();
    this.lastFullscreenTimestamp = now;
    if (placement) {
      this.rewardedLastShownMap[placement] = now;
    }
    if (typeof window !== 'undefined') {
      localStorage.setItem('joyearn_last_fullscreen_ad_time', String(now));
      if (placement) {
        try {
          localStorage.setItem(
            'joyearn_rewarded_last_shown_map',
            JSON.stringify(this.rewardedLastShownMap)
          );
        } catch {}
      }
    }
    this.recordImpression('rewarded_interstitial');
  }

  public recordAppOpenShown(): void {
    const now = Date.now();
    this.lastAppOpenTimestamp = now;
    this.lastFullscreenTimestamp = now;
    if (typeof window !== 'undefined') {
      localStorage.setItem('joyearn_last_fullscreen_ad_time', String(now));
      localStorage.setItem('joyearn_last_app_open_ad_time', String(now));
    }
    this.recordImpression('app_open');
  }

  public setIsAdShowing(showing: boolean): void {
    this.isAdShowing = showing;
  }

  public getIsAdShowing(): boolean {
    return this.isAdShowing;
  }

  public onQuizCompleted(userEmail?: string | null): boolean {
    return this.canShowInterstitial(userEmail);
  }

  /**
   * Safe task-completion monetization check (never fires inside wallet/checkout/camera/upload).
   */
  public onTaskCompletedMonetization(
    taskId: string,
    userEmail?: string | null
  ): { shouldShowInterstitial: boolean; reason: string } {
    if (!taskId) {
      return { shouldShowInterstitial: false, reason: 'Missing taskId' };
    }
    if (this.isOwnerAdExempt(userEmail)) {
      return { shouldShowInterstitial: false, reason: 'Owner account exempt' };
    }
    if (this.isWorkflowBusy()) {
      return { shouldShowInterstitial: false, reason: `Suppressed during active workflow (${this.getWorkflowBusyReasons().join(', ')})` };
    }
    const config = this.getConfig();
    if (!config.adsEnabled || !config.adAfterFeature) {
      return { shouldShowInterstitial: false, reason: 'Ad triggers disabled' };
    }
    if (this.isAdShowing) {
      return { shouldShowInterstitial: false, reason: 'Another ad is currently active' };
    }
    if (this.getTodayInterstitialCount() >= config.maxFullscreenAdsPerDay) {
      return { shouldShowInterstitial: false, reason: 'Daily interstitial ad cap reached' };
    }
    const now = Date.now();
    const elapsedSec = (now - this.lastInterstitialTimestamp) / 1000;
    if (elapsedSec < config.interstitialCooldownSeconds) {
      return {
        shouldShowInterstitial: false,
        reason: `Cooldown active (${Math.ceil(config.interstitialCooldownSeconds - elapsedSec)}s left)`,
      };
    }
    if (config.interstitialCooldownSeconds > 0 && this.lastFullscreenTimestamp > 0) {
      const antiStackSec = Math.min(ANTI_STACK_GAP_MS / 1000, config.interstitialCooldownSeconds);
      if ((now - this.lastFullscreenTimestamp) / 1000 < antiStackSec) {
        return {
          shouldShowInterstitial: false,
          reason: 'Brief anti-stacking pause after previous fullscreen ad',
        };
      }
    }
    return { shouldShowInterstitial: true, reason: 'Eligible after verified task completion' };
  }

  public shouldTriggerAdAfterFeature(featureName: string, userEmail?: string | null): boolean {
    const excludedFeatures = new Set([
      'wallet',
      'withdraw',
      'checkout',
      'camera',
      'upload',
      'live_stream',
      'community_chat',
    ]);
    if (excludedFeatures.has(featureName) || this.isWorkflowBusy()) {
      return false;
    }
    return this.canShowInterstitial(userEmail);
  }

  public getFormatComputedMetrics(format: AdFormat): FormatComputedMetrics {
    const report = this.getAnalyticsReport();
    return computeFormatMetrics(format, report.formats[format] || emptyFormatStats());
  }

  public buildDiagnosticsSnapshot(
    appAdsCheck?: AppAdsTxtCheckResult | null
  ): AdMobDiagnosticsSnapshot {
    const report = this.getAnalyticsReport();
    const perFormat = {} as Record<AdFormat, FormatComputedMetrics>;
    let totalRequests = 0;
    let totalMatched = 0;
    let totalLoaded = 0;
    let totalImpressions = 0;
    let totalClicks = 0;
    let totalNoFillErrors = 0;
    let totalLoadErrors = 0;
    let totalShowErrors = 0;
    let totalDailyRevenueUsd = 0;

    for (const f of ALL_AD_FORMATS) {
      const m = computeFormatMetrics(f, report.formats[f] || emptyFormatStats());
      perFormat[f] = m;
      totalRequests += m.requests;
      totalMatched += m.matched;
      totalLoaded += m.loaded;
      totalImpressions += m.impressions;
      totalClicks += m.clicks;
      totalNoFillErrors += m.noFillErrors;
      totalLoadErrors += m.loadErrors;
      totalShowErrors += m.showErrors;
      totalDailyRevenueUsd += m.reportedRevenueUsd;
    }

    const totalFailedLoads = totalLoadErrors + totalShowErrors;
    const matchRatePct = totalRequests > 0 ? Number(((totalMatched / totalRequests) * 100).toFixed(1)) : 0;
    const fillRatePct = totalRequests > 0 ? Number(((totalImpressions / totalRequests) * 100).toFixed(1)) : 0;
    const showRatePct = totalMatched > 0 ? Number(((totalImpressions / totalMatched) * 100).toFixed(1)) : 0;
    const ecpmUsd =
      totalImpressions > 0 ? Number(((totalDailyRevenueUsd / totalImpressions) * 1000).toFixed(2)) : 0;

    const unitAudit = getAdUnitAuditRows();
    const missingProductionKeys = getMissingProductionConfigKeys(unitAudit);
    const duplicateUnitWarnings = unitAudit
      .filter((u) => u.duplicateWithKeys.length > 0)
      .map((u) => `${u.key} shares unit ID with ${u.duplicateWithKeys.join(', ')}`);

    let trafficClassification: AdTrafficClassification = 'web_preview_idle';
    if (report.sdkStatus === 'native_bridge_ready' && !report.isUsingTestIds) {
      trafficClassification = 'production_sdk';
    } else if (report.isUsingTestIds && (report.sdkStatus === 'native_bridge_ready' || totalRequests > 0)) {
      trafficClassification = 'google_test_ids';
    } else if (report.sdkStatus === 'web_adsense_ready') {
      trafficClassification = 'web_adsense';
    } else if (report.sdkStatus === 'external_wrapper_managed') {
      trafficClassification = 'external_wrapper_managed';
    }

    const readinessBlockers: string[] = [];

    if (report.isUsingTestIds) {
      readinessBlockers.push(
        `Test Ad Unit IDs active (ca-app-pub-3940256099942544): supply ${missingProductionKeys.length} production keys (${missingProductionKeys.join(', ')}) for live AdMob impressions.`
      );
    }
    if (duplicateUnitWarnings.length > 0) {
      readinessBlockers.push(`Duplicate unit IDs detected: ${duplicateUnitWarnings.join('; ')}`);
    }
    if (unitAudit.some((u) => !u.isValidFormat)) {
      readinessBlockers.push('One or more configured AdMob App/Unit IDs failed ca-app-pub format validation.');
    }
    if (appAdsCheck && appAdsCheck.status !== 'verified') {
      readinessBlockers.push(`app-ads.txt: ${appAdsCheck.details}`);
    }
    if (!report.reportingApiConnected) {
      const rawReporting = String(env.VITE_ADMOB_REPORTING_ENDPOINT || '').trim();
      if (rawReporting && /^ca-app-pub-/i.test(rawReporting)) {
        readinessBlockers.push(
          'VITE_ADMOB_REPORTING_ENDPOINT is misconfigured with an AdMob Unit ID instead of an HTTPS URL (reported USD earnings remain $0.00).'
        );
      } else {
        readinessBlockers.push('VITE_ADMOB_REPORTING_ENDPOINT unset (reported USD earnings remain $0.00).');
      }
    }
    if (report.sdkStatus === 'external_wrapper_managed') {
      readinessBlockers.push('External Android WebView wrapper detected (e.g., AppCreator24); wrapper manages native ads externally with zero web-layer conflict.');
    } else if (report.sdkStatus === 'web_preview_no_native_sdk') {
      readinessBlockers.push('Running in desktop/web preview; native AdMob SDK executes inside the Android APK build.');
    }

    return {
      generatedAt: new Date().toISOString(),
      appVersion: report.appVersion,
      sdkStatus: report.sdkStatus,
      isUsingTestIds: report.isUsingTestIds,
      networkOnline: report.networkOnline,
      consentStatus: report.consentStatus,
      umpStatus: report.umpStatus || 'unknown',
      canRequestAds: report.canRequestAds,
      mediationAdaptersReady: report.mediationAdaptersReady || 0,
      mediationAdapterCount: report.mediationAdapterCount || 0,
      totalRequests,
      totalMatched,
      totalLoaded,
      totalImpressions,
      totalClicks,
      totalNoFillErrors,
      totalLoadErrors,
      totalShowErrors,
      totalFailedLoads,
      matchRatePct,
      fillRatePct,
      showRatePct,
      totalDailyRevenueUsd,
      monthlyReportedRevenueUsd: report.monthlyReportedRevenueUsd || 0,
      ecpmUsd,
      trafficClassification,
      missingProductionKeys,
      duplicateUnitWarnings,
      perFormat,
      unitAudit,
      appAdsStatus: appAdsCheck ? appAdsCheck.status : 'unchecked',
      readinessBlockers,
    };
  }
}

export const adMobManager = new AdMobManager();

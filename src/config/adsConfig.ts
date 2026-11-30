// ============================================================================
// 📱 JOYEARN ADMOB & ADS CONFIGURATION (EDITABLE & DYNAMIC)
// ============================================================================

export const ADS_CONFIG_VERSION = 'v3_max_legitimate';

export const DEFAULT_ADS_CONFIG = {
  ADS_ENABLED: true,
  AD_AFTER_FEATURE: true,
  INTERSTITIAL_COOLDOWN_SECONDS: 45, // Natural-break pacing between automatic interstitials
  MAX_FULLSCREEN_ADS_PER_DAY: 30, // Daily automatic interstitial cap (independent from Rewarded, Banner & Native)
  MAX_REWARDED_ADS_PER_DAY: 50, // Generous daily limit for voluntary user-initiated Rewarded Ads
  APP_OPEN_COOLDOWN_SECONDS: 300, // 5-minute cooldown between App Open Ads across resumes
  NATIVE_AD_EVERY_N_ITEMS: 4,
  DEFAULT_ECPM: 1.5,
  DEFAULT_DAILY_REVENUE_TARGET: 100,
  DEFAULT_ADS_PER_USER_DAY: 12,
};

export const ADS_ENABLED = DEFAULT_ADS_CONFIG.ADS_ENABLED;
export const AD_AFTER_FEATURE = DEFAULT_ADS_CONFIG.AD_AFTER_FEATURE;
export const INTERSTITIAL_COOLDOWN_SECONDS = DEFAULT_ADS_CONFIG.INTERSTITIAL_COOLDOWN_SECONDS;
export const MAX_FULLSCREEN_ADS_PER_DAY = DEFAULT_ADS_CONFIG.MAX_FULLSCREEN_ADS_PER_DAY;
export const MAX_REWARDED_ADS_PER_DAY = DEFAULT_ADS_CONFIG.MAX_REWARDED_ADS_PER_DAY;
export const APP_OPEN_COOLDOWN_SECONDS = DEFAULT_ADS_CONFIG.APP_OPEN_COOLDOWN_SECONDS;
export const NATIVE_AD_EVERY_N_ITEMS = DEFAULT_ADS_CONFIG.NATIVE_AD_EVERY_N_ITEMS;

export interface DynamicAdsConfig {
  adsEnabled: boolean;
  adAfterFeature: boolean;
  interstitialCooldownSeconds: number;
  maxFullscreenAdsPerDay: number;
  maxRewardedAdsPerDay: number;
  appOpenCooldownSeconds: number;
  nativeAdEveryNItems: number;
  dailyRevenueTargetUSD: number;
  averageECPMUSD: number;
  averageAdsPerUserDay: number;
  configVersion?: string;
}

const STORAGE_KEY = 'joyearn_dynamic_ads_config';

function buildDefaultDynamicConfig(): DynamicAdsConfig {
  return {
    adsEnabled: DEFAULT_ADS_CONFIG.ADS_ENABLED,
    adAfterFeature: DEFAULT_ADS_CONFIG.AD_AFTER_FEATURE,
    interstitialCooldownSeconds: DEFAULT_ADS_CONFIG.INTERSTITIAL_COOLDOWN_SECONDS,
    maxFullscreenAdsPerDay: DEFAULT_ADS_CONFIG.MAX_FULLSCREEN_ADS_PER_DAY,
    maxRewardedAdsPerDay: DEFAULT_ADS_CONFIG.MAX_REWARDED_ADS_PER_DAY,
    appOpenCooldownSeconds: DEFAULT_ADS_CONFIG.APP_OPEN_COOLDOWN_SECONDS,
    nativeAdEveryNItems: DEFAULT_ADS_CONFIG.NATIVE_AD_EVERY_N_ITEMS,
    dailyRevenueTargetUSD: DEFAULT_ADS_CONFIG.DEFAULT_DAILY_REVENUE_TARGET,
    averageECPMUSD: DEFAULT_ADS_CONFIG.DEFAULT_ECPM,
    averageAdsPerUserDay: DEFAULT_ADS_CONFIG.DEFAULT_ADS_PER_USER_DAY,
    configVersion: ADS_CONFIG_VERSION,
  };
}

export function getDynamicAdsConfig(): DynamicAdsConfig {
  if (typeof window === 'undefined') {
    return buildDefaultDynamicConfig();
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const isMigrated = parsed?.configVersion === ADS_CONFIG_VERSION;
      const base: DynamicAdsConfig = {
        adsEnabled: typeof parsed.adsEnabled === 'boolean' ? parsed.adsEnabled : DEFAULT_ADS_CONFIG.ADS_ENABLED,
        adAfterFeature: isMigrated
          ? (typeof parsed.adAfterFeature === 'boolean' ? parsed.adAfterFeature : DEFAULT_ADS_CONFIG.AD_AFTER_FEATURE)
          : DEFAULT_ADS_CONFIG.AD_AFTER_FEATURE,
        interstitialCooldownSeconds: isMigrated
          ? (typeof parsed.interstitialCooldownSeconds === 'number' && Number.isFinite(parsed.interstitialCooldownSeconds)
              ? Math.max(0, parsed.interstitialCooldownSeconds)
              : DEFAULT_ADS_CONFIG.INTERSTITIAL_COOLDOWN_SECONDS)
          : DEFAULT_ADS_CONFIG.INTERSTITIAL_COOLDOWN_SECONDS,
        maxFullscreenAdsPerDay: isMigrated
          ? (Number(parsed.maxFullscreenAdsPerDay) || DEFAULT_ADS_CONFIG.MAX_FULLSCREEN_ADS_PER_DAY)
          : DEFAULT_ADS_CONFIG.MAX_FULLSCREEN_ADS_PER_DAY,
        maxRewardedAdsPerDay: isMigrated
          ? (Number(parsed.maxRewardedAdsPerDay) || DEFAULT_ADS_CONFIG.MAX_REWARDED_ADS_PER_DAY)
          : DEFAULT_ADS_CONFIG.MAX_REWARDED_ADS_PER_DAY,
        appOpenCooldownSeconds: isMigrated
          ? (typeof parsed.appOpenCooldownSeconds === 'number' && Number.isFinite(parsed.appOpenCooldownSeconds)
              ? Math.max(0, parsed.appOpenCooldownSeconds)
              : DEFAULT_ADS_CONFIG.APP_OPEN_COOLDOWN_SECONDS)
          : DEFAULT_ADS_CONFIG.APP_OPEN_COOLDOWN_SECONDS,
        nativeAdEveryNItems: isMigrated
          ? (Number(parsed.nativeAdEveryNItems) || DEFAULT_ADS_CONFIG.NATIVE_AD_EVERY_N_ITEMS)
          : DEFAULT_ADS_CONFIG.NATIVE_AD_EVERY_N_ITEMS,
        dailyRevenueTargetUSD: Number(parsed.dailyRevenueTargetUSD) || DEFAULT_ADS_CONFIG.DEFAULT_DAILY_REVENUE_TARGET,
        averageECPMUSD: Number(parsed.averageECPMUSD) || DEFAULT_ADS_CONFIG.DEFAULT_ECPM,
        averageAdsPerUserDay: Number(parsed.averageAdsPerUserDay) || DEFAULT_ADS_CONFIG.DEFAULT_ADS_PER_USER_DAY,
        configVersion: ADS_CONFIG_VERSION,
      };
      if (!isMigrated) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(base));
        } catch {}
      }
      return base;
    }
  } catch {}

  return buildDefaultDynamicConfig();
}

export function saveDynamicAdsConfig(newConfig: Partial<DynamicAdsConfig>): DynamicAdsConfig {
  const current = getDynamicAdsConfig();
  const merged: DynamicAdsConfig = {
    ...current,
    ...newConfig,
    configVersion: ADS_CONFIG_VERSION,
  };
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    }
  } catch {}
  return merged;
}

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
  SPONSORED_REEL_EVERY_N_ITEMS: 5,
  STORY_AD_EVERY_N_ITEMS: 4,
  BANNER_COOLDOWN_SECONDS: 30,
  GAME_INTERSTITIAL_COOLDOWN_SECONDS: 60,
  MAX_SPONSORED_REELS_PER_SESSION: 4,
  MAX_SPONSORED_REELS_PER_DAY: 12,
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
  sponsoredReelEveryNItems?: number;
  storyAdEveryNItems?: number;
  bannerCooldownSeconds?: number;
  gameInterstitialCooldownSeconds?: number;
  maxSponsoredReelsPerSession?: number;
  maxSponsoredReelsPerDay?: number;
  reelsSponsoredEnabled?: boolean;
  feedNativeEnabled?: boolean;
  storiesSponsoredEnabled?: boolean;
  bannersEnabled?: boolean;
  gamesInterstitialsEnabled?: boolean;
  rewardedPerksEnabled?: boolean;
  childDirectedTreatment?: boolean;
  nonPersonalizedAdsOnly?: boolean;
  mediationEnabled?: boolean;
  adManagerReady?: boolean;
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
    sponsoredReelEveryNItems: DEFAULT_ADS_CONFIG.SPONSORED_REEL_EVERY_N_ITEMS,
    storyAdEveryNItems: DEFAULT_ADS_CONFIG.STORY_AD_EVERY_N_ITEMS,
    bannerCooldownSeconds: DEFAULT_ADS_CONFIG.BANNER_COOLDOWN_SECONDS,
    gameInterstitialCooldownSeconds: DEFAULT_ADS_CONFIG.GAME_INTERSTITIAL_COOLDOWN_SECONDS,
    maxSponsoredReelsPerSession: DEFAULT_ADS_CONFIG.MAX_SPONSORED_REELS_PER_SESSION,
    maxSponsoredReelsPerDay: DEFAULT_ADS_CONFIG.MAX_SPONSORED_REELS_PER_DAY,
    reelsSponsoredEnabled: true,
    feedNativeEnabled: true,
    storiesSponsoredEnabled: true,
    bannersEnabled: true,
    gamesInterstitialsEnabled: true,
    rewardedPerksEnabled: true,
    childDirectedTreatment: false,
    nonPersonalizedAdsOnly: false,
    mediationEnabled: true,
    adManagerReady: true,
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
        sponsoredReelEveryNItems:
          typeof parsed.sponsoredReelEveryNItems === 'number' && parsed.sponsoredReelEveryNItems >= 2
            ? parsed.sponsoredReelEveryNItems
            : DEFAULT_ADS_CONFIG.SPONSORED_REEL_EVERY_N_ITEMS,
        storyAdEveryNItems:
          typeof parsed.storyAdEveryNItems === 'number' && parsed.storyAdEveryNItems >= 2
            ? parsed.storyAdEveryNItems
            : DEFAULT_ADS_CONFIG.STORY_AD_EVERY_N_ITEMS,
        bannerCooldownSeconds:
          typeof parsed.bannerCooldownSeconds === 'number' && parsed.bannerCooldownSeconds >= 0
            ? parsed.bannerCooldownSeconds
            : DEFAULT_ADS_CONFIG.BANNER_COOLDOWN_SECONDS,
        gameInterstitialCooldownSeconds:
          typeof parsed.gameInterstitialCooldownSeconds === 'number' && parsed.gameInterstitialCooldownSeconds >= 10
            ? parsed.gameInterstitialCooldownSeconds
            : DEFAULT_ADS_CONFIG.GAME_INTERSTITIAL_COOLDOWN_SECONDS,
        maxSponsoredReelsPerSession:
          typeof parsed.maxSponsoredReelsPerSession === 'number' && parsed.maxSponsoredReelsPerSession >= 0
            ? parsed.maxSponsoredReelsPerSession
            : DEFAULT_ADS_CONFIG.MAX_SPONSORED_REELS_PER_SESSION,
        maxSponsoredReelsPerDay:
          typeof parsed.maxSponsoredReelsPerDay === 'number' && parsed.maxSponsoredReelsPerDay >= 0
            ? parsed.maxSponsoredReelsPerDay
            : DEFAULT_ADS_CONFIG.MAX_SPONSORED_REELS_PER_DAY,
        reelsSponsoredEnabled: typeof parsed.reelsSponsoredEnabled === 'boolean' ? parsed.reelsSponsoredEnabled : true,
        feedNativeEnabled: typeof parsed.feedNativeEnabled === 'boolean' ? parsed.feedNativeEnabled : true,
        storiesSponsoredEnabled: typeof parsed.storiesSponsoredEnabled === 'boolean' ? parsed.storiesSponsoredEnabled : true,
        bannersEnabled: typeof parsed.bannersEnabled === 'boolean' ? parsed.bannersEnabled : true,
        gamesInterstitialsEnabled: typeof parsed.gamesInterstitialsEnabled === 'boolean' ? parsed.gamesInterstitialsEnabled : true,
        rewardedPerksEnabled: typeof parsed.rewardedPerksEnabled === 'boolean' ? parsed.rewardedPerksEnabled : true,
        childDirectedTreatment: typeof parsed.childDirectedTreatment === 'boolean' ? parsed.childDirectedTreatment : false,
        nonPersonalizedAdsOnly: typeof parsed.nonPersonalizedAdsOnly === 'boolean' ? parsed.nonPersonalizedAdsOnly : false,
        mediationEnabled: typeof parsed.mediationEnabled === 'boolean' ? parsed.mediationEnabled : true,
        adManagerReady: typeof parsed.adManagerReady === 'boolean' ? parsed.adManagerReady : true,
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

/**
 * JoyEarn Unified Advertising Engine
 * Coordinates:
 *  - Google AdMob (6 formats + Native Advanced + UMP consent + Android Bridge)
 *  - AdMob Mediation Adapter Telemetry (genuine SDK adapter status only — never fabricated)
 *  - Direct Company & Brand Sponsorship Campaigns (Reels, Feed Native, Stories, Banners)
 *  - Frequency capping, cooldowns, session caps, hidden/reported exclusions, duplicate throttling
 *  - Future Google Ad Manager adapter slot readiness
 */

import {
  AdFrequencyConfig,
  AdNetworkSource,
  AdPlacement,
  AdTelemetryEvent,
  AdTelemetryEventType,
  DirectAdCampaign,
  MediationNetworkAdapterInfo,
  ReelsFeedSlotItem,
} from '../../shared/adPlatformTypes';
import {
  DEFAULT_AD_FREQUENCY_CONFIG,
  interleaveSponsoredReels,
  isCampaignEligibleToServe,
  isRewardEligibleForAdEvent,
  isVerifiedOwnerEmail,
} from '../../shared/adPlatformValidation';
import { adMobManager, ADMOB_CONFIG, PRODUCTION_APP_ADS_URL } from './adMobService';
import { buildPlatformApiUrl } from './platformApiService';
import { getFirestoreDB } from './firestoreService';
import { auth } from './googleAuth';
import { getLocalUserSocialSettings } from './userSocialSettingsService';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from 'firebase/firestore';

const HIDDEN_CAMPAIGNS_KEY = 'joyearn_hidden_ad_campaigns_v1';
const CAMPAIGN_CACHE_KEY = 'joyearn_direct_ad_campaigns_cache_v1';
const TELEMETRY_LOG_KEY = 'joyearn_ad_engine_telemetry_v1';
const FREQ_CONFIG_KEY = 'joyearn_ad_frequency_config_v1';
const SESSION_ID_KEY = 'joyearn_ad_session_id_v1';
const SESSION_IMPS_KEY = 'joyearn_ad_session_campaign_imps_v1';
const DAILY_IMPS_KEY = 'joyearn_ad_daily_campaign_imps_v1';

export interface TelemetrySummaryReport {
  totalRequests: number;
  totalFills: number;
  totalNoFills: number;
  totalImpressions: number;
  totalClicks: number;
  videoStarts: number;
  videoQ25: number;
  videoQ50: number;
  videoQ75: number;
  videoCompletions: number;
  fillRatePct: number;
  ctrPct: number;
  completionRatePct: number;
  byPlacement: Record<string, { requests: number; impressions: number; clicks: number; noFills: number }>;
  byNetwork: Record<string, { requests: number; impressions: number; clicks: number; noFills: number }>;
  byCountry: Record<string, { impressions: number; clicks: number }>;
  byDay: Record<string, { impressions: number; clicks: number; videoCompletions: number }>;
}

const recentlyRecordedEventKeys = new Map<string, number>();
let inFlightFreqConfig: Promise<AdFrequencyConfig> | null = null;
let inFlightCampaigns: Promise<DirectAdCampaign[]> | null = null;
let lastCampaignsFetchMs = 0;
let lastCampaignsMemory: DirectAdCampaign[] | null = null;
const AD_FETCH_TIMEOUT_MS = 4500;
const CAMPAIGNS_MEMORY_TTL_MS = 30_000;

async function fetchAdJsonWithTimeout(url: string, timeoutMs = AD_FETCH_TIMEOUT_MS): Promise<Response | null> {
  if (typeof fetch !== 'function') return null;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    return await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller?.signal,
    });
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function getTodayDateKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getAdSessionId(): string {
  if (typeof window === 'undefined') return 'ssr_session';
  try {
    let sid = sessionStorage.getItem(SESSION_ID_KEY);
    if (!sid) {
      sid = `jes_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      sessionStorage.setItem(SESSION_ID_KEY, sid);
    }
    return sid;
  } catch {
    return 'local_session';
  }
}

export function getHiddenCampaignIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(HIDDEN_CAMPAIGNS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function hideCampaignLocally(campaignId: string): string[] {
  const existing = getHiddenCampaignIds();
  if (!existing.includes(campaignId)) {
    const next = [...existing, campaignId];
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(HIDDEN_CAMPAIGNS_KEY, JSON.stringify(next));
      }
    } catch {}
    return next;
  }
  return existing;
}

export function getSessionCampaignImpressions(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_IMPS_KEY) || '{}') || {};
  } catch {
    return {};
  }
}

export function getDailyCampaignImpressions(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  const today = getTodayDateKey();
  try {
    const raw = JSON.parse(localStorage.getItem(DAILY_IMPS_KEY) || '{}');
    if (raw?.date === today && raw?.counts) {
      return raw.counts;
    }
  } catch {}
  return {};
}

function incrementCampaignImpressionCap(campaignId: string): void {
  if (typeof window === 'undefined' || !campaignId) return;
  try {
    const sess = getSessionCampaignImpressions();
    sess[campaignId] = (sess[campaignId] || 0) + 1;
    sessionStorage.setItem(SESSION_IMPS_KEY, JSON.stringify(sess));
  } catch {}
  try {
    const today = getTodayDateKey();
    const daily = getDailyCampaignImpressions();
    daily[campaignId] = (daily[campaignId] || 0) + 1;
    localStorage.setItem(DAILY_IMPS_KEY, JSON.stringify({ date: today, counts: daily }));
  } catch {}
}

export function getLocalFrequencyConfig(): AdFrequencyConfig {
  const admobCfg = adMobManager.getConfig();
  if (typeof window === 'undefined') {
    return {
      ...DEFAULT_AD_FREQUENCY_CONFIG,
      adsEnabled: admobCfg.adsEnabled,
      interstitialCooldownSeconds: admobCfg.interstitialCooldownSeconds,
      maxFullscreenAdsPerDay: admobCfg.maxFullscreenAdsPerDay,
      maxRewardedAdsPerDay: admobCfg.maxRewardedAdsPerDay,
    };
  }
  try {
    const raw = localStorage.getItem(FREQ_CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AdFrequencyConfig>;
      return {
        ...DEFAULT_AD_FREQUENCY_CONFIG,
        ...parsed,
        adsEnabled: admobCfg.adsEnabled,
        interstitialCooldownSeconds: admobCfg.interstitialCooldownSeconds,
        maxFullscreenAdsPerDay: admobCfg.maxFullscreenAdsPerDay,
        maxRewardedAdsPerDay: admobCfg.maxRewardedAdsPerDay,
      };
    }
  } catch {}
  return {
    ...DEFAULT_AD_FREQUENCY_CONFIG,
    adsEnabled: admobCfg.adsEnabled,
    sponsoredReelEveryNItems: admobCfg.sponsoredReelEveryNItems ?? DEFAULT_AD_FREQUENCY_CONFIG.sponsoredReelEveryNItems,
    storyAdEveryNItems: admobCfg.storyAdEveryNItems ?? DEFAULT_AD_FREQUENCY_CONFIG.storyAdEveryNItems,
    feedNativeEveryNItems: admobCfg.nativeAdEveryNItems ?? DEFAULT_AD_FREQUENCY_CONFIG.feedNativeEveryNItems,
    interstitialCooldownSeconds: admobCfg.interstitialCooldownSeconds,
    gameInterstitialCooldownSeconds:
      admobCfg.gameInterstitialCooldownSeconds ?? DEFAULT_AD_FREQUENCY_CONFIG.gameInterstitialCooldownSeconds,
    bannerCooldownSeconds: admobCfg.bannerCooldownSeconds ?? DEFAULT_AD_FREQUENCY_CONFIG.bannerCooldownSeconds,
    maxSponsoredReelsPerSession:
      admobCfg.maxSponsoredReelsPerSession ?? DEFAULT_AD_FREQUENCY_CONFIG.maxSponsoredReelsPerSession,
    maxSponsoredReelsPerDay:
      admobCfg.maxSponsoredReelsPerDay ?? DEFAULT_AD_FREQUENCY_CONFIG.maxSponsoredReelsPerDay,
    maxFullscreenAdsPerDay: admobCfg.maxFullscreenAdsPerDay,
    maxRewardedAdsPerDay: admobCfg.maxRewardedAdsPerDay,
    childDirectedTreatment: Boolean(admobCfg.childDirectedTreatment),
    nonPersonalizedAdsOnly: Boolean(admobCfg.nonPersonalizedAdsOnly),
  };
}

export async function syncFrequencyConfigFromServer(): Promise<AdFrequencyConfig> {
  if (inFlightFreqConfig) return inFlightFreqConfig;
  const localCfg = getLocalFrequencyConfig();
  inFlightFreqConfig = (async () => {
    try {
      const res = await fetchAdJsonWithTimeout(buildPlatformApiUrl('/api/v1/ads/config'));
      if (res && res.ok) {
        const data = await res.json();
        if (data?.config) {
          const merged: AdFrequencyConfig = { ...localCfg, ...data.config };
          if (typeof window !== 'undefined') {
            localStorage.setItem(FREQ_CONFIG_KEY, JSON.stringify(merged));
          }
          adMobManager.updateConfig({
            adsEnabled: merged.adsEnabled,
            interstitialCooldownSeconds: merged.interstitialCooldownSeconds,
            maxFullscreenAdsPerDay: merged.maxFullscreenAdsPerDay,
            maxRewardedAdsPerDay: merged.maxRewardedAdsPerDay,
            nativeAdEveryNItems: merged.feedNativeEveryNItems,
            sponsoredReelEveryNItems: merged.sponsoredReelEveryNItems,
            storyAdEveryNItems: merged.storyAdEveryNItems,
            bannerCooldownSeconds: merged.bannerCooldownSeconds,
            gameInterstitialCooldownSeconds: merged.gameInterstitialCooldownSeconds,
            maxSponsoredReelsPerSession: merged.maxSponsoredReelsPerSession,
            maxSponsoredReelsPerDay: merged.maxSponsoredReelsPerDay,
            childDirectedTreatment: merged.childDirectedTreatment,
            nonPersonalizedAdsOnly: merged.nonPersonalizedAdsOnly,
            mediationEnabled: merged.mediationEnabled,
            adManagerReady: merged.adManagerReady,
          });
          return merged;
        }
      }
    } catch {}

    if (auth?.currentUser) {
      const db = getFirestoreDB();
      if (db) {
        try {
          const snap = await getDoc(doc(db, 'ad_frequency_config', 'global'));
          if (snap.exists()) {
            const merged: AdFrequencyConfig = {
              ...localCfg,
              ...(snap.data() as Partial<AdFrequencyConfig>),
            };
            if (typeof window !== 'undefined') {
              localStorage.setItem(FREQ_CONFIG_KEY, JSON.stringify(merged));
            }
            return merged;
          }
        } catch {}
      }
    }

    return localCfg;
  })().finally(() => {
    inFlightFreqConfig = null;
  });
  return inFlightFreqConfig;
}

export function getCachedDirectCampaigns(): DirectAdCampaign[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CAMPAIGN_CACHE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCachedDirectCampaigns(campaigns: DirectAdCampaign[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CAMPAIGN_CACHE_KEY, JSON.stringify(campaigns));
  } catch {}
}

export async function loadActiveDirectCampaigns(forceRefresh = false): Promise<DirectAdCampaign[]> {
  if (!forceRefresh && lastCampaignsMemory && Date.now() - lastCampaignsFetchMs < CAMPAIGNS_MEMORY_TTL_MS) {
    return lastCampaignsMemory;
  }
  if (!forceRefresh && inFlightCampaigns) {
    return inFlightCampaigns;
  }

  inFlightCampaigns = (async () => {
    const byId = new Map<string, DirectAdCampaign>();

    // 1. Try server / worker public active campaigns feed with bounded timeout
    try {
      const res = await fetchAdJsonWithTimeout(buildPlatformApiUrl('/api/v1/ads/campaigns/active'));
      if (res && res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.campaigns)) {
          for (const c of data.campaigns as DirectAdCampaign[]) {
            if (c?.id) byId.set(c.id, c);
          }
        }
      }
    } catch {}

    // 2. Also query Firestore active owner-approved campaigns only when a Firebase account session is active
    if (auth?.currentUser) {
      const db = getFirestoreDB();
      if (db) {
        try {
          const q = query(
            collection(db, 'ad_campaigns'),
            where('status', '==', 'active'),
            where('ownerApproved', '==', true),
            where('ownerEnabled', '==', true)
          );
          const snap = await getDocs(q);
          snap.forEach((d) => {
            const data = d.data() as DirectAdCampaign;
            if (data?.id) byId.set(data.id, data);
          });
        } catch {}
      }
    }

    // 3. Merge local cache (never overrides verified server status if server returned it)
    for (const cached of getCachedDirectCampaigns()) {
      if (cached?.id && !byId.has(cached.id)) {
        byId.set(cached.id, cached);
      }
    }

    const list = Array.from(byId.values());
    if (list.length > 0) {
      saveCachedDirectCampaigns(list);
    }
    lastCampaignsMemory = list;
    lastCampaignsFetchMs = Date.now();
    return list;
  })().finally(() => {
    inFlightCampaigns = null;
  });

  return inFlightCampaigns;
}

export function selectEligibleCampaigns(
  campaigns: DirectAdCampaign[],
  options: {
    placement: AdPlacement;
    userEmail?: string | null;
    userUid?: string | null;
    hasAdFree?: boolean;
    userCountry?: string;
    userLanguage?: 'English' | 'Urdu' | 'both';
    hiddenAdCategories?: string[];
  }
): DirectAdCampaign[] {
  const cfg = getLocalFrequencyConfig();
  if (!cfg.adsEnabled) return [];
  if (options.placement === 'reels_sponsored' && !cfg.reelsSponsoredEnabled) return [];
  if (options.placement === 'feed_native' && !cfg.feedNativeEnabled) return [];
  if (options.placement === 'stories_sponsored' && !cfg.storiesSponsoredEnabled) return [];
  if (options.placement === 'banner' && !cfg.bannersEnabled) return [];

  const todayDateKey = getTodayDateKey();
  const hiddenCampaignIds = getHiddenCampaignIds();
  const hiddenAdCategories =
    options.hiddenAdCategories ??
    getLocalUserSocialSettings(options.userUid || auth?.currentUser?.uid || null).hiddenAdCategories;
  const sessionImpressionCounts = getSessionCampaignImpressions();
  const dailyCampaignImpressionCounts = getDailyCampaignImpressions();

  return campaigns.filter((c) =>
    isCampaignEligibleToServe(c, {
      placement: options.placement,
      todayDateKey,
      userEmail: options.userEmail,
      hasAdFree: options.hasAdFree,
      userCountry: options.userCountry,
      userLanguage: options.userLanguage,
      hiddenCampaignIds,
      hiddenAdCategories,
      sessionImpressionCounts,
      dailyCampaignImpressionCounts,
    })
  );
}

export function buildReelsFeedWithSponsoredSlots<T extends { id: string }>(
  organicItems: T[],
  campaigns: DirectAdCampaign[],
  options: {
    userEmail?: string | null;
    hasAdFree?: boolean;
    userLanguage?: 'English' | 'Urdu' | 'both';
    userCountry?: string;
  }
): ReelsFeedSlotItem<T>[] {
  const cfg = getLocalFrequencyConfig();
  if (!cfg.adsEnabled || !cfg.reelsSponsoredEnabled || isVerifiedOwnerEmail(options.userEmail) || options.hasAdFree) {
    return organicItems.map((item, organicIndex) => ({
      kind: 'organic' as const,
      key: `org_${item.id}`,
      item,
      organicIndex,
    }));
  }

  const eligible = selectEligibleCampaigns(campaigns, {
    placement: 'reels_sponsored',
    userEmail: options.userEmail,
    hasAdFree: options.hasAdFree,
    userLanguage: options.userLanguage,
    userCountry: options.userCountry,
  });

  return interleaveSponsoredReels(organicItems, eligible, {
    everyN: cfg.sponsoredReelEveryNItems || 5,
    maxSponsoredPerSession: cfg.maxSponsoredReelsPerSession ?? 4,
    enabled: cfg.reelsSponsoredEnabled && cfg.adsEnabled,
  });
}

function appendLocalTelemetry(event: AdTelemetryEvent): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(TELEMETRY_LOG_KEY);
    const existing: AdTelemetryEvent[] = raw ? JSON.parse(raw) : [];
    const next = [event, ...(Array.isArray(existing) ? existing : [])].slice(0, 600);
    localStorage.setItem(TELEMETRY_LOG_KEY, JSON.stringify(next));
  } catch {}
}

export function getLocalTelemetryEvents(): AdTelemetryEvent[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(TELEMETRY_LOG_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function summarizeTelemetryEvents(events: AdTelemetryEvent[]): TelemetrySummaryReport {
  const byPlacement: TelemetrySummaryReport['byPlacement'] = {};
  const byNetwork: TelemetrySummaryReport['byNetwork'] = {};
  const byCountry: TelemetrySummaryReport['byCountry'] = {};
  const byDay: TelemetrySummaryReport['byDay'] = {};

  let totalRequests = 0;
  let totalFills = 0;
  let totalNoFills = 0;
  let totalImpressions = 0;
  let totalClicks = 0;
  let videoStarts = 0;
  let videoQ25 = 0;
  let videoQ50 = 0;
  let videoQ75 = 0;
  let videoCompletions = 0;

  for (const ev of events) {
    const pKey = ev.placement || 'unknown';
    const nKey = ev.network || 'direct_sponsor';
    const cKey = ev.country || 'GLOBAL';
    const dKey = ev.dateKey || ev.timestamp.slice(0, 10);

    byPlacement[pKey] ||= { requests: 0, impressions: 0, clicks: 0, noFills: 0 };
    byNetwork[nKey] ||= { requests: 0, impressions: 0, clicks: 0, noFills: 0 };
    byCountry[cKey] ||= { impressions: 0, clicks: 0 };
    byDay[dKey] ||= { impressions: 0, clicks: 0, videoCompletions: 0 };

    switch (ev.eventType) {
      case 'request':
        totalRequests += 1;
        byPlacement[pKey].requests += 1;
        byNetwork[nKey].requests += 1;
        break;
      case 'fill':
        totalFills += 1;
        break;
      case 'no_fill':
        totalNoFills += 1;
        byPlacement[pKey].noFills += 1;
        byNetwork[nKey].noFills += 1;
        break;
      case 'impression':
        totalImpressions += 1;
        byPlacement[pKey].impressions += 1;
        byNetwork[nKey].impressions += 1;
        byCountry[cKey].impressions += 1;
        byDay[dKey].impressions += 1;
        break;
      case 'click':
        totalClicks += 1;
        byPlacement[pKey].clicks += 1;
        byNetwork[nKey].clicks += 1;
        byCountry[cKey].clicks += 1;
        byDay[dKey].clicks += 1;
        break;
      case 'video_start':
        videoStarts += 1;
        break;
      case 'video_25':
        videoQ25 += 1;
        break;
      case 'video_50':
        videoQ50 += 1;
        break;
      case 'video_75':
        videoQ75 += 1;
        break;
      case 'video_100':
        videoCompletions += 1;
        byDay[dKey].videoCompletions += 1;
        break;
    }
  }

  const fillRatePct = totalRequests > 0 ? Number(((totalFills / totalRequests) * 100).toFixed(1)) : 0;
  const ctrPct = totalImpressions > 0 ? Number(((totalClicks / totalImpressions) * 100).toFixed(2)) : 0;
  const completionRatePct =
    videoStarts > 0 ? Number(((videoCompletions / videoStarts) * 100).toFixed(1)) : 0;

  return {
    totalRequests,
    totalFills,
    totalNoFills,
    totalImpressions,
    totalClicks,
    videoStarts,
    videoQ25,
    videoQ50,
    videoQ75,
    videoCompletions,
    fillRatePct,
    ctrPct,
    completionRatePct,
    byPlacement,
    byNetwork,
    byCountry,
    byDay,
  };
}

/**
 * Records deduplicated ad telemetry.
 * Enforces zero JoyPoints / $0 USD wallet delta on impressions, clicks, and sponsored reels.
 */
export async function trackAdTelemetry(params: {
  campaignId?: string;
  network: AdNetworkSource;
  placement: AdPlacement;
  eventType: AdTelemetryEventType;
  country?: string;
  viewerUid?: string | null;
  reason?: string;
  dedupeWindowMs?: number;
}): Promise<{ recorded: boolean; policy: ReturnType<typeof isRewardEligibleForAdEvent> }> {
  const sessionId = getAdSessionId();
  const policy = isRewardEligibleForAdEvent(params.eventType, params.placement, params.network);
  const windowMs =
    params.dedupeWindowMs ??
    (params.eventType === 'impression' || params.eventType === 'video_start' ? 20_000 : 1500);
  const dedupeKey = `${sessionId}:${params.campaignId || params.network}:${params.placement}:${params.eventType}`;
  const nowMs = Date.now();
  const prevMs = recentlyRecordedEventKeys.get(dedupeKey) || 0;
  if (nowMs - prevMs < windowMs) {
    return { recorded: false, policy };
  }
  recentlyRecordedEventKeys.set(dedupeKey, nowMs);

  const event: AdTelemetryEvent = {
    id: `tel_${nowMs}_${Math.random().toString(36).slice(2, 7)}`,
    campaignId: params.campaignId,
    network: params.network,
    placement: params.placement,
    eventType: params.eventType,
    country: (params.country || adMobManager.getRegionLocale().split('-')[1] || 'GLOBAL').toUpperCase(),
    sessionId,
    viewerUid: params.viewerUid || null,
    reason: params.reason,
    timestamp: new Date(nowMs).toISOString(),
    dateKey: getTodayDateKey(),
  };

  if (params.campaignId && params.eventType === 'impression') {
    incrementCampaignImpressionCap(params.campaignId);
  }
  if (params.campaignId && params.eventType === 'hide') {
    hideCampaignLocally(params.campaignId);
  }

  appendLocalTelemetry(event);

  // Also reflect click/impression locally in cached campaigns for responsive UI
  if (params.campaignId) {
    const cached = getCachedDirectCampaigns();
    const updated = cached.map((c) => {
      if (c.id !== params.campaignId) return c;
      if (params.eventType === 'impression') return { ...c, verifiedImpressions: (c.verifiedImpressions || 0) + 1 };
      if (params.eventType === 'click') return { ...c, verifiedClicks: (c.verifiedClicks || 0) + 1 };
      if (params.eventType === 'video_start') return { ...c, videoStarts: (c.videoStarts || 0) + 1 };
      if (params.eventType === 'video_25') return { ...c, videoQ25: (c.videoQ25 || 0) + 1 };
      if (params.eventType === 'video_50') return { ...c, videoQ50: (c.videoQ50 || 0) + 1 };
      if (params.eventType === 'video_75') return { ...c, videoQ75: (c.videoQ75 || 0) + 1 };
      if (params.eventType === 'video_100') return { ...c, videoCompletions: (c.videoCompletions || 0) + 1 };
      return c;
    });
    saveCachedDirectCampaigns(updated);
  }

  // Send asynchronously to backend server/worker for authoritative validation & deduplication
  try {
    const idToken = auth?.currentUser ? await auth.currentUser.getIdToken().catch(() => null) : null;
    await fetch(buildPlatformApiUrl('/api/v1/ads/telemetry'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
      },
      body: JSON.stringify(event),
    });
  } catch {}

  return { recorded: true, policy };
}

/**
 * Returns factual AdMob + Mediation + Direct Engine + Google Ad Manager readiness inventory.
 * Never claims fake third-party auto-serve networks.
 */
export function getMediationAdaptersStatus(): MediationNetworkAdapterInfo[] {
  const report = adMobManager.getAnalyticsReport();
  const cfg = getLocalFrequencyConfig();
  const isNative = report.sdkStatus === 'native_bridge_ready';

  return [
    {
      id: 'admob_core',
      name: 'Google AdMob Primary SDK',
      adapterClass: 'com.google.android.gms.ads.MobileAds',
      role: 'primary_sdk',
      configured: Boolean(ADMOB_CONFIG.ADMOB_APP_ID),
      ready: isNative ? (report.canRequestAds !== false) : report.sdkStatus === 'web_adsense_ready',
      note: isNative
        ? `Native SDK active (${report.mediationAdaptersReady || 0}/${report.mediationAdapterCount || 0} adapters ready)`
        : 'Runs live inside Android APK build; desktop web preview stays idle safely.',
    },
    {
      id: 'admob_mediation_bridge',
      name: 'AdMob Mediation Waterfall / Bidding Bridge',
      adapterClass: 'com.google.android.gms.ads.initialization.AdapterStatus',
      role: 'admob_mediation_adapter',
      configured: Boolean(cfg.mediationEnabled),
      ready: Boolean(isNative && (report.mediationAdapterCount || 0) > 0),
      note: isNative && (report.mediationAdapterCount || 0) > 0
        ? `Adapter telemetry live (${report.mediationAdaptersReady}/${report.mediationAdapterCount}). Add partner Gradle adapters in AdMob Console.`
        : 'Mediation adapter status telemetry ready; third-party bidder SDKs are configured only via real AdMob Mediation adapters.',
    },
    {
      id: 'direct_sponsor_engine',
      name: 'JoyEarn Direct Brand Sponsorship Engine',
      adapterClass: 'DirectAdCampaignEngine',
      role: 'direct_engine',
      configured: true,
      ready: true,
      note: 'Owner-approved direct Reels, Feed Native, Stories, and Banner sponsorship campaigns.',
    },
    {
      id: 'google_ad_manager_slot',
      name: 'Google Ad Manager (GAM) Adapter Slot',
      adapterClass: 'com.google.android.gms.ads.admanager.AdManagerAdRequest',
      role: 'future_ad_manager',
      configured: Boolean(cfg.adManagerReady),
      ready: false,
      note: `Architecture prepared for future /123456/ GAM unit mapping once app-ads.txt (${PRODUCTION_APP_ADS_URL}) & Ad Manager account are linked.`,
    },
  ];
}

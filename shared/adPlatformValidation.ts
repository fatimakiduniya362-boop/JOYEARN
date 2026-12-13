import {
  AdFinancialLedgerEntry,
  AdFrequencyConfig,
  AdPlacement,
  AdTelemetryEventType,
  CampaignStatus,
  DirectAdCampaign,
  ReelsFeedSlotItem,
  SevenLedgerSummary,
} from './adPlatformTypes';

export const JOYEARN_OWNER_EMAIL = 'joyearnlearner@gmail.com';
export const JOYEARN_PACKAGE_NAME = 'com.joyearn.rewards.learning';
export const JOYEARN_FIREBASE_PROJECT_ID = 'gen-lang-client-0919717194';
export const JOYEARN_WORKER_URL = 'https://joyearn.fatimakiduniya362.workers.dev';

export const PRODUCTION_ADMOB_IDS = {
  APP_ID: 'ca-app-pub-6394573678638730~2311915982',
  BANNER: 'ca-app-pub-6394573678638730/2583378727',
  NATIVE: 'ca-app-pub-6394573678638730/2994442261',
  INTERSTITIAL: 'ca-app-pub-6394573678638730/7406340892',
  REWARDED: 'ca-app-pub-6394573678638730/6751734774',
  REWARDED_INTERSTITIAL: 'ca-app-pub-6394573678638730/5474759236',
  APP_OPEN: 'ca-app-pub-6394573678638730/6348857202',
  APP_ADS_TXT: 'google.com, pub-6394573678638730, DIRECT, f08c47fec0942fa0',
} as const;

export const SPONSOR_AD_CATEGORIES = [
  'Education & Learning',
  'Family Apps',
  'Books & Stationery',
  'Tech & Utilities',
  'Food & Beverages',
  'Health & Wellness',
  'Events & Community',
] as const;

export function calculateCampaignContractedAmountUsd(params: {
  pricingModel?: 'cpm' | 'cpc' | 'fixed';
  unitRateUsd?: number;
  targetImpressions?: number;
  estimatedClicks?: number;
  fixedAmountUsd?: number;
}): number {
  const model = params.pricingModel || 'fixed';
  const rate = Math.max(0, Number(params.unitRateUsd) || 0);
  if (model === 'cpm') {
    const imps = Math.max(0, Number(params.targetImpressions) || 0);
    return Number(((imps / 1000) * rate).toFixed(2));
  }
  if (model === 'cpc') {
    const clicks = Math.max(0, Number(params.estimatedClicks) || Math.round((Number(params.targetImpressions) || 0) * 0.02));
    return Number((clicks * rate).toFixed(2));
  }
  return Number(Math.max(0, Number(params.fixedAmountUsd ?? params.unitRateUsd) || 0).toFixed(2));
}

export const PROHIBITED_AD_KEYWORDS = [
  'casino',
  'gambling',
  'betting',
  '1xbet',
  'melbet',
  'slots',
  'poker',
  'porn',
  'xxx',
  'nsfw',
  'escort',
  'adult-only',
  'get rich quick',
  'guaranteed double money',
  'ponzi',
  'payday loan shark',
  'fake-earning',
  'free cash hack',
  'mod apk hack',
] as const;

export const ALLOWED_SPONSOR_IMAGE_MIMES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
] as const;

export const ALLOWED_SPONSOR_VIDEO_MIMES = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
] as const;

export const MAX_SPONSOR_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_SPONSOR_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

export const DEFAULT_AD_FREQUENCY_CONFIG: AdFrequencyConfig = {
  adsEnabled: true,
  reelsSponsoredEnabled: true,
  feedNativeEnabled: true,
  storiesSponsoredEnabled: true,
  bannersEnabled: true,
  gamesInterstitialsEnabled: true,
  rewardedPerksEnabled: true,
  sponsoredReelEveryNItems: 5,
  feedNativeEveryNItems: 4,
  storyAdEveryNItems: 4,
  interstitialCooldownSeconds: 45,
  gameInterstitialCooldownSeconds: 60,
  bannerCooldownSeconds: 30,
  maxSponsoredReelsPerSession: 4,
  maxSponsoredReelsPerDay: 12,
  maxFullscreenAdsPerDay: 30,
  maxRewardedAdsPerDay: 50,
  childDirectedTreatment: false,
  nonPersonalizedAdsOnly: false,
  adManagerReady: true,
  mediationEnabled: true,
  updatedAt: '2026-12-12T00:00:00.000Z',
};

export function isVerifiedOwnerEmail(email?: string | null, emailVerified = true): boolean {
  if (!email || !emailVerified) return false;
  return email.trim().toLowerCase() === JOYEARN_OWNER_EMAIL;
}

export function validateSponsorDestinationUrl(rawUrl?: string | null): {
  valid: boolean;
  normalizedUrl: string;
  error?: string;
} {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) {
    return { valid: false, normalizedUrl: '', error: 'Destination URL is required.' };
  }
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('file:') ||
    lower.startsWith('http://')
  ) {
    return {
      valid: false,
      normalizedUrl: trimmed,
      error: 'Only secure https:// destination URLs are permitted.',
    };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return {
        valid: false,
        normalizedUrl: trimmed,
        error: 'Destination URL must use https://.',
      };
    }
    const host = parsed.hostname.toLowerCase();
    if (
      !host ||
      !host.includes('.') ||
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.endsWith('.local')
    ) {
      return {
        valid: false,
        normalizedUrl: trimmed,
        error: 'Destination URL must point to a valid public https:// domain.',
      };
    }
    return { valid: true, normalizedUrl: parsed.toString() };
  } catch {
    return {
      valid: false,
      normalizedUrl: trimmed,
      error: 'Please enter a valid https:// destination URL.',
    };
  }
}

export const FAMILY_SAFE_PROHIBITED_TERMS = [
  // Adult / Nudity / Sexual Content
  'nude', 'naked', 'nudity', 'sex', 'sexual', 'sexy', 'erotic', 'porn', 'pornography', 'pornhub',
  'onlyfans', 'xxx', 'nsfw', 'hentai', 'adult', 'bikini', 'lingerie', 'stripper', 'stripping',
  'escort', 'breast', 'boobs', 'dick', 'cock', 'pussy', 'vagina', 'penis', 'fetish', 'camgirl',
  // Profanity / Vulgarity
  'curse', 'swear', 'fuck', 'fucking', 'shit', 'bullshit', 'bitch', 'ass', 'asshole', 'bastard',
  'cunt', 'whore', 'slut', 'motherfucker', 'dickhead', 'crap',
  // Violence / Gore / Weapons / Self-Harm
  'kill', 'murder', 'blood', 'gore', 'behead', 'torture', 'suicide', 'selfharm', 'self-harm',
  'death', 'weapon', 'gun', 'firearm', 'violent', 'violence', 'terror', 'terrorist', 'bomb',
  // Hate / Slurs / Harassment
  'hate', 'racist', 'racism', 'nazi', 'supremacy', 'slur', 'harass', 'harassment', 'threaten',
  'doxx', 'blackmail', 'extortion', 'bullying',
  // Drugs / Alcohol / Gambling / Scams / Pranks
  'gamble', 'gambling', 'casino', 'betting', '1xbet', 'melbet', 'poker', 'slots', 'tobacco',
  'smoke', 'smoking', 'vape', 'vaping', 'alcohol', 'beer', 'wine', 'vodka', 'whiskey', 'drugs',
  'weed', 'marijuana', 'cannabis', 'cocaine', 'heroin', 'meth', 'ponzi', 'scam', 'phishing',
  'fraud', 'prank',
] as const;

export const STRICT_SAFE_MODE_EXTRA_TERMS = [
  'roast',
  'revenge',
  'drunk',
  'hangover',
  'gambler',
  'intimate',
  'seduce',
  'explicit',
  'profane',
  'scandal',
  'gossip',
] as const;

function normalizeObfuscationToken(token: string): string {
  return token
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/@/g, 'a')
    .replace(/\$/g, 's')
    .replace(/[.*_~`'"!?-]+/g, '');
}

export function screenFamilySafeContent(
  inputs: string | Array<string | undefined | null>,
  options: { strictSafeMode?: boolean } = {}
): { isSafe: boolean; matchedTerm?: string; reason?: string } {
  const combined = Array.isArray(inputs)
    ? inputs.filter((x): x is string => typeof x === 'string' && x.trim().length > 0).join(' ')
    : String(inputs || '');
  const lower = combined.toLowerCase();
  if (!lower.trim()) return { isSafe: true };

  const terms: readonly string[] = options.strictSafeMode
    ? [...FAMILY_SAFE_PROHIBITED_TERMS, ...STRICT_SAFE_MODE_EXTRA_TERMS]
    : FAMILY_SAFE_PROHIBITED_TERMS;

  const normalizedTokens = lower
    .split(/[\s,;#/\\|()[\]{}]+/)
    .map(normalizeObfuscationToken)
    .filter(Boolean);
  const normalizedJoined = normalizedTokens.join(' ');

  for (const term of terms) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(lower) || regex.test(normalizedJoined)) {
      return {
        isSafe: false,
        matchedTerm: term,
        reason: `Content contains prohibited keyword "${term}". JoyEarn is strictly family-friendly and free from adult, vulgar, violent, hateful, or inappropriate material.`,
      };
    }
  }

  return { isSafe: true };
}

export function containsProhibitedAdContent(text?: string | null): {
  blocked: boolean;
  matchedKeyword?: string;
} {
  const hay = String(text || '').toLowerCase();
  if (!hay) return { blocked: false };
  for (const kw of PROHIBITED_AD_KEYWORDS) {
    if (hay.includes(kw)) {
      return { blocked: true, matchedKeyword: kw };
    }
  }
  const familyCheck = screenFamilySafeContent(hay);
  if (!familyCheck.isSafe) {
    return { blocked: true, matchedKeyword: familyCheck.matchedTerm };
  }
  return { blocked: false };
}

export function validateSponsorMediaFile(
  mimeType: string,
  sizeBytes: number
): { valid: boolean; mediaType?: 'image' | 'video'; error?: string } {
  const cleanMime = String(mimeType || '').toLowerCase().split(';')[0].trim();
  if ((ALLOWED_SPONSOR_IMAGE_MIMES as readonly string[]).includes(cleanMime)) {
    if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
      return { valid: false, error: 'Image file appears empty.' };
    }
    if (sizeBytes > MAX_SPONSOR_IMAGE_BYTES) {
      return { valid: false, error: 'Brand image must be 5 MB or smaller.' };
    }
    return { valid: true, mediaType: 'image' };
  }
  if ((ALLOWED_SPONSOR_VIDEO_MIMES as readonly string[]).includes(cleanMime)) {
    if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
      return { valid: false, error: 'Video file appears empty.' };
    }
    if (sizeBytes > MAX_SPONSOR_VIDEO_BYTES) {
      return { valid: false, error: 'Sponsored Reel video must be 50 MB or smaller.' };
    }
    return { valid: true, mediaType: 'video' };
  }
  return {
    valid: false,
    error: 'Unsupported creative format. Use MP4/WebM/MOV video or JPG/PNG/WebP image.',
  };
}

export function isValidSponsorCreativeUrl(rawUrl?: string | null): boolean {
  const s = String(rawUrl || '').trim();
  if (!s) return false;
  if (s.startsWith('https://')) return true;
  if (s.startsWith('/api/v1/media/') || s.startsWith('/api/v1/thumbs/')) return true;
  if (s.startsWith('/assets/') || s === '/icon.svg') return true;
  if (s.startsWith('data:image/png;base64,') || s.startsWith('data:image/jpeg;base64,') || s.startsWith('data:image/webp;base64,')) {
    return s.length <= 2_500_000;
  }
  return false;
}

export function resolveCampaignEffectiveStatus(
  campaign: Pick<
    DirectAdCampaign,
    'status' | 'startDate' | 'endDate' | 'targetImpressions' | 'verifiedImpressions'
  >,
  todayDateKey: string
): CampaignStatus {
  if (
    campaign.status === 'rejected' ||
    campaign.status === 'cancelled' ||
    campaign.status === 'paused' ||
    campaign.status === 'pending_approval' ||
    campaign.status === 'completed' ||
    campaign.status === 'expired'
  ) {
    return campaign.status;
  }
  if (campaign.targetImpressions > 0 && campaign.verifiedImpressions >= campaign.targetImpressions) {
    return 'completed';
  }
  if (campaign.endDate && todayDateKey > campaign.endDate) {
    return 'expired';
  }
  return campaign.status;
}

export interface CampaignEligibilityContext {
  placement: AdPlacement;
  todayDateKey: string;
  userEmail?: string | null;
  hasAdFree?: boolean;
  userCountry?: string;
  userLanguage?: 'English' | 'Urdu' | 'both';
  hiddenCampaignIds?: string[];
  hiddenAdCategories?: string[];
  sessionImpressionCounts?: Record<string, number>;
  dailyCampaignImpressionCounts?: Record<string, number>;
}

export function isCampaignEligibleToServe(
  campaign: DirectAdCampaign,
  ctx: CampaignEligibilityContext
): boolean {
  if (!campaign) return false;
  if (isVerifiedOwnerEmail(ctx.userEmail, true) || ctx.hasAdFree) {
    return false;
  }
  if (!campaign.ownerApproved || !campaign.ownerEnabled) {
    return false;
  }
  const effectiveStatus = resolveCampaignEffectiveStatus(campaign, ctx.todayDateKey);
  if (effectiveStatus !== 'active') {
    return false;
  }
  if (!Array.isArray(campaign.placements) || !campaign.placements.includes(ctx.placement)) {
    return false;
  }
  if (campaign.startDate && ctx.todayDateKey < campaign.startDate) {
    return false;
  }
  if (campaign.endDate && ctx.todayDateKey > campaign.endDate) {
    return false;
  }
  if (!validateSponsorDestinationUrl(campaign.destinationUrl).valid) {
    return false;
  }
  if (!isValidSponsorCreativeUrl(campaign.creativeUrl)) {
    return false;
  }
  if (
    containsProhibitedAdContent(`${campaign.headline} ${campaign.caption} ${campaign.companyName}`).blocked
  ) {
    return false;
  }
  if (ctx.hiddenCampaignIds && ctx.hiddenCampaignIds.includes(campaign.id)) {
    return false;
  }
  if (
    ctx.hiddenAdCategories &&
    ctx.hiddenAdCategories.length > 0 &&
    campaign.adCategory &&
    ctx.hiddenAdCategories.some((cat) => cat.toLowerCase() === campaign.adCategory!.toLowerCase())
  ) {
    return false;
  }
  if (campaign.targetImpressions > 0 && campaign.verifiedImpressions >= campaign.targetImpressions) {
    return false;
  }
  const dailyUserCap = Math.max(1, campaign.dailyImpressionCap || 4);
  if (ctx.dailyCampaignImpressionCounts && (ctx.dailyCampaignImpressionCounts[campaign.id] || 0) >= dailyUserCap) {
    return false;
  }
  if (ctx.sessionImpressionCounts && (ctx.sessionImpressionCounts[campaign.id] || 0) >= 2) {
    return false;
  }
  if (
    ctx.userCountry &&
    Array.isArray(campaign.targetCountries) &&
    campaign.targetCountries.length > 0 &&
    !campaign.targetCountries.includes('ALL') &&
    !campaign.targetCountries.includes(ctx.userCountry.toUpperCase())
  ) {
    return false;
  }
  if (
    ctx.userLanguage &&
    ctx.userLanguage !== 'both' &&
    campaign.targetLanguage &&
    campaign.targetLanguage !== 'both' &&
    campaign.targetLanguage !== ctx.userLanguage
  ) {
    return false;
  }
  return true;
}

/**
 * Interleaves Instagram-style Sponsored Reels cleanly into an organic vertical Reels feed:
 * - Preserves 100% of organic items in their exact original order
 * - Inserts one Sponsored Reel after every `everyN` organic items
 * - Never inserts back-to-back sponsored reels
 * - Respects maxSponsoredPerSession
 */
export function interleaveSponsoredReels<T extends { id: string }>(
  organicItems: T[],
  eligibleCampaigns: DirectAdCampaign[],
  options: {
    everyN: number;
    maxSponsoredPerSession: number;
    enabled: boolean;
  }
): ReelsFeedSlotItem<T>[] {
  const result: ReelsFeedSlotItem<T>[] = [];
  if (!options.enabled || eligibleCampaigns.length === 0 || organicItems.length === 0) {
    organicItems.forEach((item, organicIndex) => {
      result.push({
        kind: 'organic',
        key: `org_${item.id}`,
        item,
        organicIndex,
      });
    });
    return result;
  }

  const stride = Math.max(2, Math.floor(options.everyN || 5));
  const maxAds = Math.max(0, Math.floor(options.maxSponsoredPerSession || 0));
  let insertedCount = 0;
  let campaignCursor = 0;

  organicItems.forEach((item, organicIndex) => {
    result.push({
      kind: 'organic',
      key: `org_${item.id}`,
      item,
      organicIndex,
    });

    const isSlotPosition = (organicIndex + 1) % stride === 0;
    if (isSlotPosition && insertedCount < maxAds) {
      const campaign = eligibleCampaigns[campaignCursor % eligibleCampaigns.length];
      campaignCursor += 1;
      insertedCount += 1;
      result.push({
        kind: 'sponsored',
        key: `sp_${campaign.id}_pos_${organicIndex}_${insertedCount}`,
        campaign,
        slotIndex: insertedCount - 1,
      });
    }
  });

  return result;
}

/**
 * Strict Ad Policy Guard:
 * Sponsored Reels, Stories, Banners, Native Cards, Interstitials, Impressions, and Clicks
 * NEVER grant JoyPoints or withdrawable USD. Only explicit Rewarded Ad completions grant
 * non-cash in-app perks (never wallet points or USD).
 */
export function isRewardEligibleForAdEvent(
  eventType: AdTelemetryEventType,
  placement: AdPlacement,
  network?: string
): {
  walletPointsDelta: 0;
  cashValueUsd: 0;
  nonCashPerkEligible: boolean;
} {
  const isRewardedVideoPerk =
    placement === 'rewarded_perk' &&
    network === 'admob' &&
    eventType === 'video_100';
  return {
    walletPointsDelta: 0,
    cashValueUsd: 0,
    nonCashPerkEligible: isRewardedVideoPerk,
  };
}

/**
 * Computes the 7 strict financial ledgers separately.
 * NEVER mixes estimated AdMob revenue with finalized/verified cash received.
 */
export function computeSevenLedgerSummary(
  entries: AdFinancialLedgerEntry[]
): SevenLedgerSummary {
  let admobEstimatedUsd = 0;
  let admobFinalizedUsd = 0;
  let otherNetworksUsd = 0;
  let directSponsorInvoicedUsd = 0;
  let directSponsorVerifiedReceivedUsd = 0;
  let explicitOutstandingUsd = 0;
  let refundsAndAdjustmentsUsd = 0;

  for (const e of entries) {
    const amt = Number.isFinite(e.amountUsd) ? e.amountUsd : 0;
    switch (e.ledgerType) {
      case 'admob_estimated':
        admobEstimatedUsd += Math.max(0, amt);
        break;
      case 'admob_finalized':
        if (e.manuallyVerified || e.verificationLabel === 'Finalized' || e.verificationLabel === 'Manually Verified') {
          admobFinalizedUsd += Math.max(0, amt);
        }
        break;
      case 'other_network':
        otherNetworksUsd += Math.max(0, amt);
        break;
      case 'sponsor_invoice':
        directSponsorInvoicedUsd += Math.max(0, amt);
        break;
      case 'sponsor_payment_verified':
        if (e.manuallyVerified && e.verificationLabel === 'Manually Verified') {
          directSponsorVerifiedReceivedUsd += Math.max(0, amt);
        }
        break;
      case 'outstanding_balance':
        explicitOutstandingUsd += Math.max(0, amt);
        break;
      case 'refund_adjustment':
        refundsAndAdjustmentsUsd += Math.abs(amt);
        break;
    }
  }

  const computedOutstandingFromInvoices = Math.max(
    0,
    directSponsorInvoicedUsd - directSponsorVerifiedReceivedUsd - refundsAndAdjustmentsUsd
  );

  const outstandingSponsorBalancesUsd =
    explicitOutstandingUsd > 0 && directSponsorInvoicedUsd === 0
      ? explicitOutstandingUsd
      : computedOutstandingFromInvoices;

  // Verified cash strictly excludes admob_estimated, unverified entries, and pending invoices
  const verifiedCashTotalUsd = Math.max(
    0,
    admobFinalizedUsd + directSponsorVerifiedReceivedUsd - refundsAndAdjustmentsUsd
  );

  const round2 = (n: number) => Number(n.toFixed(2));
  return {
    admobEstimatedUsd: round2(admobEstimatedUsd),
    admobFinalizedUsd: round2(admobFinalizedUsd),
    otherNetworksUsd: round2(otherNetworksUsd),
    directSponsorInvoicedUsd: round2(directSponsorInvoicedUsd),
    directSponsorVerifiedReceivedUsd: round2(directSponsorVerifiedReceivedUsd),
    outstandingSponsorBalancesUsd: round2(outstandingSponsorBalancesUsd),
    refundsAndAdjustmentsUsd: round2(refundsAndAdjustmentsUsd),
    verifiedCashTotalUsd: round2(verifiedCashTotalUsd),
  };
}

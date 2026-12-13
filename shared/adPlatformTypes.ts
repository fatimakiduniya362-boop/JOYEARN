/**
 * Shared Domain Types for JoyEarn Unified Advertising, Direct Sponsorship & Financial Ledger Platform
 */

export type AdPlacement =
  | 'reels_sponsored'
  | 'feed_native'
  | 'stories_sponsored'
  | 'banner'
  | 'games_interstitial'
  | 'rewarded_perk';

export type AdNetworkSource =
  | 'direct_sponsor'
  | 'admob'
  | 'admob_mediation'
  | 'google_ad_manager';

export type AdvertiserStatus = 'pending_approval' | 'approved' | 'rejected' | 'suspended';

export type CampaignStatus =
  | 'pending_approval'
  | 'approved'
  | 'active'
  | 'paused'
  | 'rejected'
  | 'completed'
  | 'expired'
  | 'cancelled';

export type CampaignPaymentStatus =
  | 'unpaid'
  | 'invoice_pending'
  | 'manually_verified'
  | 'refunded'
  | 'cancelled';

export type CreativeMediaType = 'image' | 'video';

export type SponsorCtaLabel = 'Learn More' | 'Install' | 'Visit Website';

export type CampaignPricingModel = 'cpm' | 'cpc' | 'fixed';

export interface AdvertiserAccount {
  uid: string;
  companyName: string;
  contactName: string;
  email: string;
  phone?: string;
  websiteUrl: string;
  logoUrl?: string;
  country: string;
  preferredLanguage: 'English' | 'Urdu' | 'both';
  category: string;
  description?: string;
  status: AdvertiserStatus;
  notes?: string;
  verifiedByOwnerEmail?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DirectAdCampaign {
  id: string;
  advertiserUid: string;
  advertiserName: string;
  companyName: string;
  brandLogoUrl?: string;
  headline: string;
  caption: string;
  ctaLabel: SponsorCtaLabel;
  destinationUrl: string; // strict https://
  creativeType: CreativeMediaType;
  creativeUrl: string; // https:// or verified upload URL
  posterImageUrl?: string;
  placements: AdPlacement[];
  targetCountries: string[]; // e.g., ['ALL'] or ['PK', 'US', 'GB', 'AE']
  targetLanguage: 'English' | 'Urdu' | 'both';
  targetAudience: string;
  adCategory?: string;
  packageName: string;
  pricingModel?: CampaignPricingModel;
  unitRateUsd?: number; // CPM rate per 1k impressions, CPC per click, or fixed fee
  contractedAmountUsd?: number;
  proposedBudgetUsd: number;
  targetImpressions: number;
  dailyImpressionCap: number;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  status: CampaignStatus;
  ownerApproved: boolean;
  ownerEnabled: boolean;
  paymentStatus: CampaignPaymentStatus;
  invoiceNumber?: string;
  verifiedImpressions: number;
  verifiedClicks: number;
  videoStarts: number;
  videoQ25: number;
  videoQ50: number;
  videoQ75: number;
  videoCompletions: number;
  rejectionReason?: string;
  editRequestNote?: string;
  cancellationRequested?: boolean;
  cancellationReason?: string;
  hasAdChoicesBadge?: boolean;
  createdAt: string;
  updatedAt: string;
  approvedAt?: string;
  approvedBy?: string;
  endedAt?: string;
}

export interface SupportTicketRecord {
  id: string;
  uid: string;
  userEmail?: string;
  userName?: string;
  category: 'technical_issue' | 'account_security' | 'wallet_payout' | 'content_safety' | 'advertising' | 'other';
  subject: string;
  description: string;
  appVersion?: string;
  deviceInfo?: string;
  status: 'open' | 'in_review' | 'resolved' | 'closed';
  ownerReply?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserSafetyReportRecord {
  id: string;
  targetType: 'user' | 'vlog' | 'comment' | 'ad';
  targetId: string;
  targetUid?: string;
  targetName?: string;
  reporterUid: string;
  reason: string;
  details?: string;
  status: 'pending_review' | 'resolved_action_taken' | 'dismissed';
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface AdFrequencyConfig {
  adsEnabled: boolean;
  reelsSponsoredEnabled: boolean;
  feedNativeEnabled: boolean;
  storiesSponsoredEnabled: boolean;
  bannersEnabled: boolean;
  gamesInterstitialsEnabled: boolean;
  rewardedPerksEnabled: boolean;
  sponsoredReelEveryNItems: number;
  feedNativeEveryNItems: number;
  storyAdEveryNItems: number;
  interstitialCooldownSeconds: number;
  gameInterstitialCooldownSeconds: number;
  bannerCooldownSeconds: number;
  maxSponsoredReelsPerSession: number;
  maxSponsoredReelsPerDay: number;
  maxFullscreenAdsPerDay: number;
  maxRewardedAdsPerDay: number;
  childDirectedTreatment: boolean;
  nonPersonalizedAdsOnly: boolean;
  adManagerReady: boolean;
  mediationEnabled: boolean;
  updatedAt: string;
  updatedBy?: string;
}

export type AdTelemetryEventType =
  | 'request'
  | 'fill'
  | 'no_fill'
  | 'impression'
  | 'click'
  | 'video_start'
  | 'video_25'
  | 'video_50'
  | 'video_75'
  | 'video_100'
  | 'hide'
  | 'report';

export interface AdTelemetryEvent {
  id: string;
  campaignId?: string;
  network: AdNetworkSource;
  placement: AdPlacement;
  eventType: AdTelemetryEventType;
  country?: string;
  sessionId: string;
  viewerUid?: string | null;
  reason?: string;
  timestamp: string;
  dateKey: string; // YYYY-MM-DD
}

export type FinancialLedgerType =
  | 'admob_estimated'
  | 'admob_finalized'
  | 'other_network'
  | 'sponsor_invoice'
  | 'sponsor_payment_verified'
  | 'outstanding_balance'
  | 'refund_adjustment';

export type VerificationStatusLabel =
  | 'Estimated'
  | 'Pending'
  | 'Finalized'
  | 'Manually Verified';

export interface AdFinancialLedgerEntry {
  id: string;
  ledgerType: FinancialLedgerType;
  verificationLabel: VerificationStatusLabel;
  amountUsd: number;
  currency: 'USD';
  campaignId?: string;
  advertiserName?: string;
  invoiceNumber?: string;
  transactionReference?: string;
  networkName?: string;
  evidenceNote?: string;
  paymentMethod?: string;
  entryDate: string; // YYYY-MM-DD
  verifiedByOwnerEmail: string;
  manuallyVerified: boolean;
  createdAt: string;
}

export interface SevenLedgerSummary {
  admobEstimatedUsd: number;
  admobFinalizedUsd: number;
  otherNetworksUsd: number;
  directSponsorInvoicedUsd: number;
  directSponsorVerifiedReceivedUsd: number;
  outstandingSponsorBalancesUsd: number;
  refundsAndAdjustmentsUsd: number;
  verifiedCashTotalUsd: number; // strictly finalized/verified cash ONLY (excludes estimates & pending)
}

export interface AdModerationReport {
  id: string;
  campaignId: string;
  advertiserName: string;
  reporterUid: string;
  placement: AdPlacement;
  action: 'report' | 'hide';
  reason: string;
  details?: string;
  status: 'pending_review' | 'resolved_hidden' | 'resolved_kept' | 'campaign_paused';
  createdAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface OwnerAuditLogEntry {
  id: string;
  actorEmail: string;
  action: string;
  targetType: 'advertiser' | 'campaign' | 'ledger' | 'config' | 'moderation';
  targetId: string;
  summary: string;
  createdAt: string;
}

export interface MediationNetworkAdapterInfo {
  id: string;
  name: string;
  adapterClass: string;
  role: 'primary_sdk' | 'admob_mediation_adapter' | 'direct_engine' | 'future_ad_manager';
  configured: boolean;
  ready: boolean;
  note: string;
}

export interface OwnerReadinessChecklistItem {
  id: string;
  category: 'AdMob' | 'Native' | 'Mediation' | 'Sponsor Portal' | 'Payments' | 'Privacy' | 'Cloudflare';
  title: string;
  status: 'ready' | 'attention' | 'external_action';
  detail: string;
  actionHint?: string;
}

export type ReelsFeedSlotItem<T> =
  | { kind: 'organic'; key: string; item: T; organicIndex: number }
  | { kind: 'sponsored'; key: string; campaign: DirectAdCampaign; slotIndex: number };

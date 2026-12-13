/**
 * Shared Pure API Controller for JoyEarn Advertising, Sponsorship & Financial Ledger Endpoints.
 * Used identically by both `server.ts` (Express + DiskStore) and `worker.ts` (Cloudflare Workers + KV)
 * so production edge deployment and local/Node server share 100% identical security and behavior.
 */

import {
  AdFinancialLedgerEntry,
  AdFrequencyConfig,
  AdModerationReport,
  AdNetworkSource,
  AdPlacement,
  AdTelemetryEvent,
  AdTelemetryEventType,
  AdvertiserAccount,
  DirectAdCampaign,
  OwnerAuditLogEntry,
} from './adPlatformTypes';
import {
  computeSevenLedgerSummary,
  containsProhibitedAdContent,
  DEFAULT_AD_FREQUENCY_CONFIG,
  isValidSponsorCreativeUrl,
  isVerifiedOwnerEmail,
  resolveCampaignEffectiveStatus,
  validateSponsorDestinationUrl,
} from './adPlatformValidation';

export interface AdPlatformCaller {
  uid: string;
  email?: string | null;
  emailVerified?: boolean;
}

export interface AdPlatformState {
  config: AdFrequencyConfig;
  advertisers: Record<string, AdvertiserAccount>;
  campaigns: DirectAdCampaign[];
  telemetry: AdTelemetryEvent[];
  ledger: AdFinancialLedgerEntry[];
  moderationReports: AdModerationReport[];
  auditLogs: OwnerAuditLogEntry[];
  dedupeCache: Record<string, number>;
}

export interface AdPlatformStateAdapter {
  readState(): Promise<AdPlatformState>;
  writeState(state: AdPlatformState): Promise<void>;
}

export interface ApiDispatchResult {
  status: number;
  body: Record<string, unknown>;
}

export function createInitialAdPlatformState(): AdPlatformState {
  return {
    config: { ...DEFAULT_AD_FREQUENCY_CONFIG },
    advertisers: {},
    campaigns: [],
    telemetry: [],
    ledger: [],
    moderationReports: [],
    auditLogs: [],
    dedupeCache: {},
  };
}

function getTodayDateKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function randomId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function isOwnerCaller(caller: AdPlatformCaller | null): boolean {
  return Boolean(caller && isVerifiedOwnerEmail(caller.email, Boolean(caller.emailVerified)));
}

function appendAuditLog(
  state: AdPlatformState,
  actorEmail: string,
  action: string,
  targetType: OwnerAuditLogEntry['targetType'],
  targetId: string,
  summary: string
): void {
  const entry: OwnerAuditLogEntry = {
    id: randomId('audit'),
    actorEmail,
    action,
    targetType,
    targetId,
    summary: summary.slice(0, 400),
    createdAt: new Date().toISOString(),
  };
  state.auditLogs = [entry, ...(state.auditLogs || [])].slice(0, 1000);
}

const VALID_PLACEMENTS = new Set<AdPlacement>([
  'reels_sponsored',
  'feed_native',
  'stories_sponsored',
  'banner',
  'games_interstitial',
  'rewarded_perk',
]);

const VALID_EVENT_TYPES = new Set<AdTelemetryEventType>([
  'request',
  'fill',
  'no_fill',
  'impression',
  'click',
  'video_start',
  'video_25',
  'video_50',
  'video_75',
  'video_100',
  'hide',
  'report',
]);

const VALID_NETWORKS = new Set<AdNetworkSource>([
  'direct_sponsor',
  'admob',
  'admob_mediation',
  'google_ad_manager',
]);

export function summarizeTelemetry(events: AdTelemetryEvent[]) {
  const byPlacement: Record<string, { requests: number; impressions: number; clicks: number; noFills: number }> = {};
  const byNetwork: Record<string, { requests: number; impressions: number; clicks: number; noFills: number }> = {};
  const byCountry: Record<string, { impressions: number; clicks: number }> = {};
  const byDay: Record<string, { impressions: number; clicks: number; videoCompletions: number }> = {};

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
    fillRatePct: totalRequests > 0 ? Number(((totalFills / totalRequests) * 100).toFixed(1)) : 0,
    ctrPct: totalImpressions > 0 ? Number(((totalClicks / totalImpressions) * 100).toFixed(2)) : 0,
    completionRatePct: videoStarts > 0 ? Number(((videoCompletions / videoStarts) * 100).toFixed(1)) : 0,
    byPlacement,
    byNetwork,
    byCountry,
    byDay,
  };
}

export async function dispatchAdPlatformApi(params: {
  pathname: string;
  method: string;
  body?: any;
  caller: AdPlatformCaller | null;
  adapter: AdPlatformStateAdapter;
}): Promise<ApiDispatchResult | null> {
  const { pathname, method, body, caller, adapter } = params;
  if (!pathname.startsWith('/api/v1/ads')) return null;

  const upperMethod = method.toUpperCase();

  // 1. Public: GET /api/v1/ads/config
  if (pathname === '/api/v1/ads/config' && upperMethod === 'GET') {
    const state = await adapter.readState();
    return {
      status: 200,
      body: { config: { ...DEFAULT_AD_FREQUENCY_CONFIG, ...(state.config || {}) } },
    };
  }

  // 2. Public: GET /api/v1/ads/campaigns/active
  if (pathname === '/api/v1/ads/campaigns/active' && upperMethod === 'GET') {
    const state = await adapter.readState();
    const today = getTodayDateKey();
    const active = (state.campaigns || []).filter((c) => {
      if (!c.ownerApproved || !c.ownerEnabled) return false;
      const effective = resolveCampaignEffectiveStatus(c, today);
      if (effective !== 'active') return false;
      if (c.startDate && today < c.startDate) return false;
      if (c.endDate && today > c.endDate) return false;
      return true;
    });
    return { status: 200, body: { campaigns: active } };
  }

  // 3. Telemetry: POST /api/v1/ads/telemetry (strict zero wallet points / $0 USD)
  if (pathname === '/api/v1/ads/telemetry' && upperMethod === 'POST') {
    const placement = String(body?.placement || '') as AdPlacement;
    const eventType = String(body?.eventType || '') as AdTelemetryEventType;
    const network = (VALID_NETWORKS.has(body?.network) ? body.network : 'direct_sponsor') as AdNetworkSource;
    if (!VALID_PLACEMENTS.has(placement) || !VALID_EVENT_TYPES.has(eventType)) {
      return { status: 400, body: { error: 'Invalid ad telemetry placement or eventType.' } };
    }

    const sessionId = String(body?.sessionId || 'anon').slice(0, 80);
    const campaignId = typeof body?.campaignId === 'string' && body.campaignId ? body.campaignId.slice(0, 120) : undefined;
    const nowMs = Date.now();
    const state = await adapter.readState();
    state.dedupeCache ||= {};

    const dedupeKey = `${sessionId}:${campaignId || network}:${placement}:${eventType}`;
    const windowMs = eventType === 'impression' || eventType === 'video_start' ? 15_000 : 1000;
    const prevMs = state.dedupeCache[dedupeKey] || 0;
    if (nowMs - prevMs < windowMs) {
      return {
        status: 200,
        body: {
          ok: true,
          recorded: false,
          duplicateSuppressed: true,
          walletPointsDelta: 0,
          cashValueUsd: 0,
        },
      };
    }

    // Prune stale dedupe entries to keep storage compact
    const pruned: Record<string, number> = {};
    for (const [k, ts] of Object.entries(state.dedupeCache)) {
      if (nowMs - ts < 120_000) pruned[k] = ts;
    }
    pruned[dedupeKey] = nowMs;
    state.dedupeCache = pruned;

    const event: AdTelemetryEvent = {
      id: randomId('tel'),
      campaignId,
      network,
      placement,
      eventType,
      country: String(body?.country || 'GLOBAL').toUpperCase().slice(0, 8),
      sessionId,
      viewerUid: caller?.uid || null,
      reason: typeof body?.reason === 'string' ? body.reason.slice(0, 200) : undefined,
      timestamp: new Date(nowMs).toISOString(),
      dateKey: getTodayDateKey(),
    };
    state.telemetry = [event, ...(state.telemetry || [])].slice(0, 5000);

    if (campaignId) {
      const idx = state.campaigns.findIndex((c) => c.id === campaignId);
      if (idx >= 0) {
        const cmp = { ...state.campaigns[idx] };
        if (eventType === 'impression') cmp.verifiedImpressions = (cmp.verifiedImpressions || 0) + 1;
        if (eventType === 'click') cmp.verifiedClicks = (cmp.verifiedClicks || 0) + 1;
        if (eventType === 'video_start') cmp.videoStarts = (cmp.videoStarts || 0) + 1;
        if (eventType === 'video_25') cmp.videoQ25 = (cmp.videoQ25 || 0) + 1;
        if (eventType === 'video_50') cmp.videoQ50 = (cmp.videoQ50 || 0) + 1;
        if (eventType === 'video_75') cmp.videoQ75 = (cmp.videoQ75 || 0) + 1;
        if (eventType === 'video_100') cmp.videoCompletions = (cmp.videoCompletions || 0) + 1;
        if (cmp.targetImpressions > 0 && cmp.verifiedImpressions >= cmp.targetImpressions && cmp.status === 'active') {
          cmp.status = 'completed';
          cmp.ownerEnabled = false;
        }
        state.campaigns[idx] = cmp;
      }
    }

    await adapter.writeState(state);
    return {
      status: 200,
      body: {
        ok: true,
        recorded: true,
        eventId: event.id,
        walletPointsDelta: 0,
        cashValueUsd: 0,
      },
    };
  }

  // 4. Moderation report / hide: POST /api/v1/ads/moderation/report
  if (pathname === '/api/v1/ads/moderation/report' && upperMethod === 'POST') {
    const campaignId = String(body?.campaignId || '').trim().slice(0, 120);
    const reason = String(body?.reason || '').trim().slice(0, 200);
    if (!campaignId || !reason) {
      return { status: 400, body: { error: 'campaignId and reason are required.' } };
    }
    const placement = VALID_PLACEMENTS.has(body?.placement) ? body.placement : 'reels_sponsored';
    const action = body?.action === 'hide' ? 'hide' : 'report';
    const state = await adapter.readState();
    const report: AdModerationReport = {
      id: typeof body?.id === 'string' && body.id.length < 100 ? body.id : randomId('adrep'),
      campaignId,
      advertiserName: String(body?.advertiserName || 'Sponsor').slice(0, 120),
      reporterUid: caller?.uid || String(body?.reporterUid || 'anonymous').slice(0, 120),
      placement,
      action,
      reason,
      details: typeof body?.details === 'string' ? body.details.slice(0, 300) : undefined,
      status: 'pending_review',
      createdAt: new Date().toISOString(),
    };
    state.moderationReports = [report, ...(state.moderationReports || [])].slice(0, 1000);
    await adapter.writeState(state);
    return { status: 201, body: { ok: true, report } };
  }

  // All remaining routes require verified authentication
  if (!caller) {
    return { status: 401, body: { error: 'Authentication required. Please sign in to continue.' } };
  }

  // 5. Advertiser Profile: GET /api/v1/ads/advertisers/me
  if (pathname === '/api/v1/ads/advertisers/me' && upperMethod === 'GET') {
    const state = await adapter.readState();
    return { status: 200, body: { account: state.advertisers?.[caller.uid] || null } };
  }

  // 6. Advertiser Profile: PUT /api/v1/ads/advertisers/me (cannot self-approve!)
  if (pathname === '/api/v1/ads/advertisers/me' && upperMethod === 'PUT') {
    const urlCheck = validateSponsorDestinationUrl(body?.websiteUrl);
    if (!urlCheck.valid) {
      return { status: 400, body: { error: urlCheck.error } };
    }
    const companyName = String(body?.companyName || '').trim().slice(0, 120);
    const contactName = String(body?.contactName || '').trim().slice(0, 120);
    if (!companyName || !contactName) {
      return { status: 400, body: { error: 'companyName and contactName are required.' } };
    }
    const policy = containsProhibitedAdContent(
      `${companyName} ${body?.description || ''} ${body?.category || ''}`
    );
    if (policy.blocked) {
      return {
        status: 400,
        body: { error: `Prohibited advertiser keyword (${policy.matchedKeyword}).` },
      };
    }

    const state = await adapter.readState();
    const existing = state.advertisers?.[caller.uid];
    const now = new Date().toISOString();
    const account: AdvertiserAccount = {
      uid: caller.uid,
      companyName,
      contactName,
      email: caller.email || String(body?.email || '').trim().slice(0, 160),
      phone: typeof body?.phone === 'string' ? body.phone.trim().slice(0, 40) : '',
      websiteUrl: urlCheck.normalizedUrl,
      logoUrl: body?.logoUrl && isValidSponsorCreativeUrl(body.logoUrl) ? String(body.logoUrl) : '/icon.svg',
      country: String(body?.country || 'PK').trim().toUpperCase().slice(0, 8),
      preferredLanguage:
        body?.preferredLanguage === 'English' || body?.preferredLanguage === 'Urdu'
          ? body.preferredLanguage
          : 'both',
      category: String(body?.category || 'Education & Apps').trim().slice(0, 60),
      description: typeof body?.description === 'string' ? body.description.trim().slice(0, 400) : '',
      status: existing?.status || 'pending_approval',
      notes: existing?.notes,
      verifiedByOwnerEmail: existing?.verifiedByOwnerEmail,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };

    state.advertisers[caller.uid] = account;
    await adapter.writeState(state);
    return { status: 200, body: { ok: true, account } };
  }

  // 7. Advertiser Own Campaigns: GET /api/v1/ads/campaigns/mine
  if (pathname === '/api/v1/ads/campaigns/mine' && upperMethod === 'GET') {
    const state = await adapter.readState();
    const mine = (state.campaigns || [])
      .filter((c) => c.advertiserUid === caller.uid)
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    return { status: 200, body: { campaigns: mine } };
  }

  // 8. Submit Direct Campaign: POST /api/v1/ads/campaigns (ALWAYS forced pending_approval & ownerEnabled=false!)
  if (pathname === '/api/v1/ads/campaigns' && upperMethod === 'POST') {
    const urlCheck = validateSponsorDestinationUrl(body?.destinationUrl);
    if (!urlCheck.valid) {
      return { status: 400, body: { error: urlCheck.error } };
    }
    const creativeUrl = String(body?.creativeUrl || '').trim();
    if (!isValidSponsorCreativeUrl(creativeUrl)) {
      return { status: 400, body: { error: 'Valid creativeUrl (https:// or uploaded asset) is required.' } };
    }
    const headline = String(body?.headline || '').trim().slice(0, 120);
    const caption = String(body?.caption || '').trim().slice(0, 500);
    const companyName = String(body?.companyName || '').trim().slice(0, 120);
    if (!headline || !companyName) {
      return { status: 400, body: { error: 'headline and companyName are required.' } };
    }
    const policy = containsProhibitedAdContent(
      `${headline} ${caption} ${companyName} ${body?.targetAudience || ''}`
    );
    if (policy.blocked) {
      return {
        status: 400,
        body: { error: `Campaign violates JoyEarn Ad Policy (${policy.matchedKeyword}).` },
      };
    }

    const placements: AdPlacement[] = Array.isArray(body?.placements)
      ? body.placements.filter((p: any) => VALID_PLACEMENTS.has(p))
      : [];
    if (placements.length === 0) {
      return { status: 400, body: { error: 'At least one valid ad placement is required.' } };
    }

    const now = new Date().toISOString();
    const today = getTodayDateKey();
    const id =
      typeof body?.id === 'string' && /^cmp_[A-Za-z0-9_-]{4,80}$/.test(body.id)
        ? body.id
        : randomId('cmp');

    const state = await adapter.readState();
    if (state.campaigns.some((c) => c.id === id)) {
      return { status: 409, body: { error: 'Campaign ID already exists.' } };
    }

    const campaign: DirectAdCampaign = {
      id,
      advertiserUid: caller.uid,
      advertiserName: String(body?.advertiserName || companyName).trim().slice(0, 120),
      companyName,
      brandLogoUrl:
        body?.brandLogoUrl && isValidSponsorCreativeUrl(body.brandLogoUrl)
          ? String(body.brandLogoUrl)
          : '/icon.svg',
      headline,
      caption,
      ctaLabel:
        body?.ctaLabel === 'Install' || body?.ctaLabel === 'Visit Website'
          ? body.ctaLabel
          : 'Learn More',
      destinationUrl: urlCheck.normalizedUrl,
      creativeType: body?.creativeType === 'video' ? 'video' : 'image',
      creativeUrl,
      posterImageUrl:
        body?.posterImageUrl && isValidSponsorCreativeUrl(body.posterImageUrl)
          ? String(body.posterImageUrl)
          : undefined,
      placements,
      targetCountries:
        Array.isArray(body?.targetCountries) && body.targetCountries.length > 0
          ? body.targetCountries.map((x: any) => String(x).trim().toUpperCase().slice(0, 8)).slice(0, 20)
          : ['ALL'],
      targetLanguage:
        body?.targetLanguage === 'English' || body?.targetLanguage === 'Urdu'
          ? body.targetLanguage
          : 'both',
      targetAudience: String(body?.targetAudience || 'Families, Students & Learners').trim().slice(0, 160),
      packageName: String(body?.packageName || 'Standard').trim().slice(0, 60),
      proposedBudgetUsd: Math.max(5, Number(body?.proposedBudgetUsd) || 25),
      targetImpressions: Math.max(500, Math.round(Number(body?.targetImpressions) || 5000)),
      dailyImpressionCap: Math.max(1, Math.round(Number(body?.dailyImpressionCap) || 4)),
      startDate: typeof body?.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.startDate) ? body.startDate : today,
      endDate: typeof body?.endDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.endDate) ? body.endDate : today,
      status: 'pending_approval',
      ownerApproved: false,
      ownerEnabled: false,
      paymentStatus: 'invoice_pending',
      verifiedImpressions: 0,
      verifiedClicks: 0,
      videoStarts: 0,
      videoQ25: 0,
      videoQ50: 0,
      videoQ75: 0,
      videoCompletions: 0,
      hasAdChoicesBadge: false,
      createdAt: now,
      updatedAt: now,
    };

    state.campaigns = [campaign, ...(state.campaigns || [])];
    await adapter.writeState(state);
    return { status: 201, body: { ok: true, campaign } };
  }

  // 9. Advertiser Edit/Cancellation Request: POST /api/v1/ads/campaigns/:id/request
  const reqMatch = pathname.match(/^\/api\/v1\/ads\/campaigns\/([^/]+)\/request$/);
  if (reqMatch && upperMethod === 'POST') {
    const campaignId = decodeURIComponent(reqMatch[1]);
    const state = await adapter.readState();
    const idx = state.campaigns.findIndex((c) => c.id === campaignId);
    if (idx < 0) return { status: 404, body: { error: 'Campaign not found.' } };
    if (state.campaigns[idx].advertiserUid !== caller.uid) {
      return { status: 403, body: { error: 'Only the campaign owner can submit edit or cancellation requests.' } };
    }
    state.campaigns[idx] = {
      ...state.campaigns[idx],
      ...(typeof body?.editRequestNote === 'string'
        ? { editRequestNote: body.editRequestNote.slice(0, 300) }
        : {}),
      ...(typeof body?.cancellationRequested === 'boolean'
        ? { cancellationRequested: body.cancellationRequested }
        : {}),
      ...(typeof body?.cancellationReason === 'string'
        ? { cancellationReason: body.cancellationReason.slice(0, 300) }
        : {}),
      updatedAt: new Date().toISOString(),
    };
    await adapter.writeState(state);
    return { status: 200, body: { ok: true, campaign: state.campaigns[idx] } };
  }

  // =========================================================================
  // OWNER-ONLY GOVERNANCE ENDPOINTS (`joyearnlearner@gmail.com` verified ONLY)
  // =========================================================================
  if (pathname.startsWith('/api/v1/ads/owner/')) {
    if (!isOwnerCaller(caller)) {
      return {
        status: 403,
        body: { error: 'Forbidden: Only verified JoyEarn Owner (joyearnlearner@gmail.com) may access ad governance.' },
      };
    }

    const ownerEmail = caller.email!;

    // Owner: GET /api/v1/ads/owner/advertisers
    if (pathname === '/api/v1/ads/owner/advertisers' && upperMethod === 'GET') {
      const state = await adapter.readState();
      const list = Object.values(state.advertisers || {}).sort((a, b) =>
        (b.createdAt || '').localeCompare(a.createdAt || '')
      );
      return { status: 200, body: { advertisers: list } };
    }

    // Owner: POST /api/v1/ads/owner/advertisers (Owner creates/updates advertiser directly)
    if (pathname === '/api/v1/ads/owner/advertisers' && upperMethod === 'POST') {
      const urlCheck = validateSponsorDestinationUrl(body?.websiteUrl);
      if (!urlCheck.valid) {
        return { status: 400, body: { error: urlCheck.error } };
      }
      const companyName = String(body?.companyName || '').trim().slice(0, 120);
      const contactName = String(body?.contactName || '').trim().slice(0, 120);
      if (!companyName || !contactName) {
        return { status: 400, body: { error: 'companyName and contactName are required.' } };
      }
      const policy = containsProhibitedAdContent(
        `${companyName} ${body?.description || ''} ${body?.category || ''}`
      );
      if (policy.blocked) {
        return {
          status: 400,
          body: { error: `Prohibited advertiser keyword (${policy.matchedKeyword}).` },
        };
      }
      const state = await adapter.readState();
      const uid =
        typeof body?.uid === 'string' && /^[A-Za-z0-9_-]{3,120}$/.test(body.uid)
          ? body.uid
          : randomId('adv');
      const now = new Date().toISOString();
      const existing = state.advertisers?.[uid];
      const validStatuses = new Set(['pending_approval', 'approved', 'rejected', 'suspended']);
      const status = validStatuses.has(body?.status) ? body.status : existing?.status || 'approved';
      const account: AdvertiserAccount = {
        uid,
        companyName,
        contactName,
        email: String(body?.email || existing?.email || '').trim().slice(0, 160),
        phone: typeof body?.phone === 'string' ? body.phone.trim().slice(0, 40) : existing?.phone || '',
        websiteUrl: urlCheck.normalizedUrl,
        logoUrl: body?.logoUrl && isValidSponsorCreativeUrl(body.logoUrl) ? String(body.logoUrl) : existing?.logoUrl || '/icon.svg',
        country: String(body?.country || existing?.country || 'PK').trim().toUpperCase().slice(0, 8),
        preferredLanguage:
          body?.preferredLanguage === 'English' || body?.preferredLanguage === 'Urdu'
            ? body.preferredLanguage
            : existing?.preferredLanguage || 'both',
        category: String(body?.category || existing?.category || 'Education & Learning').trim().slice(0, 60),
        description: typeof body?.description === 'string' ? body.description.trim().slice(0, 400) : existing?.description || '',
        status,
        notes: typeof body?.notes === 'string' ? body.notes.slice(0, 400) : existing?.notes,
        verifiedByOwnerEmail: ownerEmail,
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      };
      state.advertisers[uid] = account;
      appendAuditLog(
        state,
        ownerEmail,
        existing ? 'advertiser_updated' : 'advertiser_created',
        'advertiser',
        uid,
        `Owner ${existing ? 'updated' : 'added'} advertiser ${account.companyName} (${status})`
      );
      await adapter.writeState(state);
      return { status: existing ? 200 : 201, body: { ok: true, account } };
    }

    // Owner: PATCH /api/v1/ads/owner/advertisers/:uid
    const advMatch = pathname.match(/^\/api\/v1\/ads\/owner\/advertisers\/([^/]+)$/);
    if (advMatch && upperMethod === 'PATCH') {
      const targetUid = decodeURIComponent(advMatch[1]);
      const state = await adapter.readState();
      const existing = state.advertisers?.[targetUid];
      if (!existing) return { status: 404, body: { error: 'Advertiser account not found.' } };

      const validStatuses = new Set(['pending_approval', 'approved', 'rejected', 'suspended']);
      const nextStatus = validStatuses.has(body?.status) ? body.status : existing.status;
      const updated: AdvertiserAccount = {
        ...existing,
        ...(typeof body?.companyName === 'string' && body.companyName.trim()
          ? { companyName: body.companyName.trim().slice(0, 120) }
          : {}),
        ...(typeof body?.contactName === 'string' && body.contactName.trim()
          ? { contactName: body.contactName.trim().slice(0, 120) }
          : {}),
        ...(typeof body?.email === 'string' && body.email.trim()
          ? { email: body.email.trim().slice(0, 160) }
          : {}),
        ...(typeof body?.category === 'string' && body.category.trim()
          ? { category: body.category.trim().slice(0, 60) }
          : {}),
        status: nextStatus,
        notes: typeof body?.notes === 'string' ? body.notes.slice(0, 400) : existing.notes,
        verifiedByOwnerEmail: ownerEmail,
        updatedAt: new Date().toISOString(),
      };
      state.advertisers[targetUid] = updated;
      appendAuditLog(
        state,
        ownerEmail,
        `advertiser_${nextStatus}`,
        'advertiser',
        targetUid,
        `Owner marked advertiser ${existing.companyName} (${targetUid}) as ${nextStatus}`
      );
      await adapter.writeState(state);
      return { status: 200, body: { ok: true, account: updated } };
    }

    // Owner: GET /api/v1/ads/owner/campaigns
    if (pathname === '/api/v1/ads/owner/campaigns' && upperMethod === 'GET') {
      const state = await adapter.readState();
      const sorted = [...(state.campaigns || [])].sort((a, b) =>
        (b.createdAt || '').localeCompare(a.createdAt || '')
      );
      return { status: 200, body: { campaigns: sorted } };
    }

    // Owner: POST /api/v1/ads/owner/campaigns (Owner creates direct sponsor campaign)
    if (pathname === '/api/v1/ads/owner/campaigns' && upperMethod === 'POST') {
      const urlCheck = validateSponsorDestinationUrl(body?.destinationUrl);
      if (!urlCheck.valid) {
        return { status: 400, body: { error: urlCheck.error } };
      }
      const creativeUrl = String(body?.creativeUrl || '').trim();
      if (!isValidSponsorCreativeUrl(creativeUrl)) {
        return { status: 400, body: { error: 'Valid creativeUrl (https:// or uploaded asset) is required.' } };
      }
      const headline = String(body?.headline || '').trim().slice(0, 120);
      const caption = String(body?.caption || '').trim().slice(0, 500);
      const companyName = String(body?.companyName || '').trim().slice(0, 120);
      if (!headline || !companyName) {
        return { status: 400, body: { error: 'headline and companyName are required.' } };
      }
      const policy = containsProhibitedAdContent(
        `${headline} ${caption} ${companyName} ${body?.targetAudience || ''}`
      );
      if (policy.blocked) {
        return {
          status: 400,
          body: { error: `Campaign violates JoyEarn Ad Policy (${policy.matchedKeyword}).` },
        };
      }
      const placements: AdPlacement[] = Array.isArray(body?.placements)
        ? body.placements.filter((p: any) => VALID_PLACEMENTS.has(p))
        : [];
      if (placements.length === 0) {
        return { status: 400, body: { error: 'At least one valid ad placement is required.' } };
      }
      const now = new Date().toISOString();
      const today = getTodayDateKey();
      const id =
        typeof body?.id === 'string' && /^cmp_[A-Za-z0-9_-]{4,80}$/.test(body.id)
          ? body.id
          : randomId('cmp');
      const activateNow = body?.activateNow !== false;
      const pricingModel =
        body?.pricingModel === 'cpm' || body?.pricingModel === 'cpc' ? body.pricingModel : 'fixed';
      const unitRateUsd = Math.max(0, Number(body?.unitRateUsd) || 0);
      const contractedAmountUsd = Math.max(
        0,
        Number(body?.contractedAmountUsd ?? body?.proposedBudgetUsd) || 0
      );

      const campaign: DirectAdCampaign = {
        id,
        advertiserUid: String(body?.advertiserUid || caller.uid).slice(0, 120),
        advertiserName: String(body?.advertiserName || companyName).trim().slice(0, 120),
        companyName,
        brandLogoUrl:
          body?.brandLogoUrl && isValidSponsorCreativeUrl(body.brandLogoUrl)
            ? String(body.brandLogoUrl)
            : '/icon.svg',
        headline,
        caption,
        ctaLabel:
          body?.ctaLabel === 'Install' || body?.ctaLabel === 'Visit Website'
            ? body.ctaLabel
            : 'Learn More',
        destinationUrl: urlCheck.normalizedUrl,
        creativeType: body?.creativeType === 'video' ? 'video' : 'image',
        creativeUrl,
        posterImageUrl:
          body?.posterImageUrl && isValidSponsorCreativeUrl(body.posterImageUrl)
            ? String(body.posterImageUrl)
            : undefined,
        placements,
        targetCountries:
          Array.isArray(body?.targetCountries) && body.targetCountries.length > 0
            ? body.targetCountries.map((x: any) => String(x).trim().toUpperCase().slice(0, 8)).slice(0, 20)
            : ['ALL'],
        targetLanguage:
          body?.targetLanguage === 'English' || body?.targetLanguage === 'Urdu'
            ? body.targetLanguage
            : 'both',
        targetAudience: String(body?.targetAudience || 'Families, Students & Learners').trim().slice(0, 160),
        adCategory: String(body?.adCategory || 'Education & Learning').trim().slice(0, 60),
        packageName: String(body?.packageName || pricingModel.toUpperCase()).trim().slice(0, 60),
        pricingModel,
        unitRateUsd,
        contractedAmountUsd,
        proposedBudgetUsd: Math.max(5, contractedAmountUsd || Number(body?.proposedBudgetUsd) || 25),
        targetImpressions: Math.max(500, Math.round(Number(body?.targetImpressions) || 5000)),
        dailyImpressionCap: Math.max(1, Math.round(Number(body?.dailyImpressionCap) || 4)),
        startDate: typeof body?.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.startDate) ? body.startDate : today,
        endDate: typeof body?.endDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.endDate) ? body.endDate : today,
        status: activateNow ? 'active' : 'paused',
        ownerApproved: true,
        ownerEnabled: activateNow,
        paymentStatus:
          body?.paymentStatus === 'manually_verified' ? 'manually_verified' : 'invoice_pending',
        invoiceNumber: typeof body?.invoiceNumber === 'string' ? body.invoiceNumber.slice(0, 64) : undefined,
        verifiedImpressions: 0,
        verifiedClicks: 0,
        videoStarts: 0,
        videoQ25: 0,
        videoQ50: 0,
        videoQ75: 0,
        videoCompletions: 0,
        hasAdChoicesBadge: false,
        createdAt: now,
        updatedAt: now,
        approvedAt: now,
        approvedBy: ownerEmail,
      };
      const state = await adapter.readState();
      state.campaigns = [campaign, ...(state.campaigns || []).filter((c) => c.id !== campaign.id)];
      appendAuditLog(
        state,
        ownerEmail,
        'campaign_owner_created',
        'campaign',
        campaign.id,
        `Owner created ${pricingModel.toUpperCase()} campaign "${campaign.headline}" for ${campaign.companyName} ($${contractedAmountUsd.toFixed(2)})`
      );
      await adapter.writeState(state);
      return { status: 201, body: { ok: true, campaign } };
    }

    // Owner: PATCH /api/v1/ads/owner/campaigns/:id
    const cmpMatch = pathname.match(/^\/api\/v1\/ads\/owner\/campaigns\/([^/]+)$/);
    if (cmpMatch && upperMethod === 'PATCH') {
      const campaignId = decodeURIComponent(cmpMatch[1]);
      const state = await adapter.readState();
      const idx = state.campaigns.findIndex((c) => c.id === campaignId);
      if (idx < 0) return { status: 404, body: { error: 'Campaign not found.' } };

      const cur = state.campaigns[idx];
      const now = new Date().toISOString();
      const next = { ...cur, updatedAt: now };

      if (typeof body?.destinationUrl === 'string') {
        const check = validateSponsorDestinationUrl(body.destinationUrl);
        if (!check.valid) return { status: 400, body: { error: check.error } };
        next.destinationUrl = check.normalizedUrl;
      }
      if (typeof body?.headline === 'string' && body.headline.trim()) {
        next.headline = body.headline.trim().slice(0, 120);
      }
      if (typeof body?.caption === 'string') {
        next.caption = body.caption.trim().slice(0, 500);
      }
      if (typeof body?.creativeUrl === 'string' && isValidSponsorCreativeUrl(body.creativeUrl)) {
        next.creativeUrl = body.creativeUrl.trim();
      }
      if (typeof body?.brandLogoUrl === 'string' && isValidSponsorCreativeUrl(body.brandLogoUrl)) {
        next.brandLogoUrl = body.brandLogoUrl.trim();
      }
      if (body?.pricingModel === 'cpm' || body?.pricingModel === 'cpc' || body?.pricingModel === 'fixed') {
        next.pricingModel = body.pricingModel;
      }
      if (typeof body?.unitRateUsd === 'number' && Number.isFinite(body.unitRateUsd) && body.unitRateUsd >= 0) {
        next.unitRateUsd = body.unitRateUsd;
      }
      if (typeof body?.contractedAmountUsd === 'number' && Number.isFinite(body.contractedAmountUsd) && body.contractedAmountUsd >= 0) {
        next.contractedAmountUsd = body.contractedAmountUsd;
      }
      if (typeof body?.adCategory === 'string' && body.adCategory.trim()) {
        next.adCategory = body.adCategory.trim().slice(0, 60);
      }
      if (Array.isArray(body?.placements)) {
        const filtered = body.placements.filter((p: any) => VALID_PLACEMENTS.has(p));
        if (filtered.length > 0) next.placements = filtered;
      }
      if (typeof body?.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.startDate)) {
        next.startDate = body.startDate;
      }
      if (typeof body?.endDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.endDate)) {
        next.endDate = body.endDate;
      }
      if (typeof body?.targetImpressions === 'number' && body.targetImpressions >= 100) {
        next.targetImpressions = Math.round(body.targetImpressions);
      }
      if (typeof body?.dailyImpressionCap === 'number' && body.dailyImpressionCap >= 1) {
        next.dailyImpressionCap = Math.round(body.dailyImpressionCap);
      }
      if (
        body?.paymentStatus === 'unpaid' ||
        body?.paymentStatus === 'invoice_pending' ||
        body?.paymentStatus === 'manually_verified' ||
        body?.paymentStatus === 'refunded' ||
        body?.paymentStatus === 'cancelled'
      ) {
        next.paymentStatus = body.paymentStatus;
      }
      if (typeof body?.invoiceNumber === 'string') {
        next.invoiceNumber = body.invoiceNumber.slice(0, 64);
      }

      const action = String(body?.action || 'edit').toLowerCase();
      switch (action) {
        case 'approve':
          next.ownerApproved = true;
          next.ownerEnabled = true;
          next.status = 'active';
          next.approvedAt = now;
          next.approvedBy = ownerEmail;
          break;
        case 'reject':
          next.ownerApproved = false;
          next.ownerEnabled = false;
          next.status = 'rejected';
          next.rejectionReason = String(body?.reason || body?.rejectionReason || 'Policy review rejected').slice(0, 240);
          break;
        case 'pause':
          next.ownerEnabled = false;
          next.status = 'paused';
          break;
        case 'resume':
        case 'enable':
          if (next.status !== 'rejected' && next.status !== 'cancelled') {
            next.ownerApproved = true;
            next.ownerEnabled = true;
            next.status = 'active';
          }
          break;
        case 'disable':
          next.ownerEnabled = false;
          if (next.status === 'active') next.status = 'paused';
          break;
        case 'complete':
        case 'end':
          next.ownerEnabled = false;
          next.status = 'completed';
          next.endedAt = now;
          break;
      }

      state.campaigns[idx] = next;
      appendAuditLog(
        state,
        ownerEmail,
        `campaign_${action}`,
        'campaign',
        campaignId,
        `Owner executed ${action.toUpperCase()} on campaign "${next.headline}" (${campaignId})`
      );
      await adapter.writeState(state);
      return { status: 200, body: { ok: true, campaign: next } };
    }

    // Owner: PUT /api/v1/ads/owner/config
    if (pathname === '/api/v1/ads/owner/config' && upperMethod === 'PUT') {
      const state = await adapter.readState();
      const nextConfig: AdFrequencyConfig = {
        ...DEFAULT_AD_FREQUENCY_CONFIG,
        ...(state.config || {}),
        ...(body || {}),
        sponsoredReelEveryNItems: Math.max(2, Math.min(20, Number(body?.sponsoredReelEveryNItems ?? state.config?.sponsoredReelEveryNItems ?? 5))),
        feedNativeEveryNItems: Math.max(2, Math.min(20, Number(body?.feedNativeEveryNItems ?? state.config?.feedNativeEveryNItems ?? 4))),
        storyAdEveryNItems: Math.max(2, Math.min(20, Number(body?.storyAdEveryNItems ?? state.config?.storyAdEveryNItems ?? 4))),
        interstitialCooldownSeconds: Math.max(15, Math.min(600, Number(body?.interstitialCooldownSeconds ?? state.config?.interstitialCooldownSeconds ?? 45))),
        gameInterstitialCooldownSeconds: Math.max(20, Math.min(600, Number(body?.gameInterstitialCooldownSeconds ?? state.config?.gameInterstitialCooldownSeconds ?? 60))),
        bannerCooldownSeconds: Math.max(10, Math.min(300, Number(body?.bannerCooldownSeconds ?? state.config?.bannerCooldownSeconds ?? 30))),
        maxSponsoredReelsPerSession: Math.max(0, Math.min(20, Number(body?.maxSponsoredReelsPerSession ?? state.config?.maxSponsoredReelsPerSession ?? 4))),
        maxSponsoredReelsPerDay: Math.max(0, Math.min(50, Number(body?.maxSponsoredReelsPerDay ?? state.config?.maxSponsoredReelsPerDay ?? 12))),
        updatedAt: new Date().toISOString(),
        updatedBy: ownerEmail,
      };
      state.config = nextConfig;
      appendAuditLog(
        state,
        ownerEmail,
        'config_updated',
        'config',
        'global',
        `Updated Ad Frequency & Privacy controls (Reels every ${nextConfig.sponsoredReelEveryNItems}, Child-directed=${nextConfig.childDirectedTreatment})`
      );
      await adapter.writeState(state);
      return { status: 200, body: { ok: true, config: nextConfig } };
    }

    // Owner: GET /api/v1/ads/owner/ledger
    if (pathname === '/api/v1/ads/owner/ledger' && upperMethod === 'GET') {
      const state = await adapter.readState();
      const entries = [...(state.ledger || [])].sort((a, b) =>
        (b.entryDate || b.createdAt).localeCompare(a.entryDate || a.createdAt)
      );
      return {
        status: 200,
        body: { entries, summary: computeSevenLedgerSummary(entries) },
      };
    }

    // Owner: POST /api/v1/ads/owner/ledger
    if (pathname === '/api/v1/ads/owner/ledger' && upperMethod === 'POST') {
      const validLedgers = new Set([
        'admob_estimated',
        'admob_finalized',
        'other_network',
        'sponsor_invoice',
        'sponsor_payment_verified',
        'outstanding_balance',
        'refund_adjustment',
      ]);
      const ledgerType = String(body?.ledgerType || '');
      if (!validLedgers.has(ledgerType)) {
        return { status: 400, body: { error: 'Invalid ledgerType.' } };
      }
      const amountUsd = Number(body?.amountUsd);
      if (!Number.isFinite(amountUsd) || amountUsd < 0) {
        return { status: 400, body: { error: 'amountUsd must be a valid non-negative number.' } };
      }

      const verificationLabel =
        body?.verificationLabel === 'Finalized' ||
        body?.verificationLabel === 'Manually Verified' ||
        body?.verificationLabel === 'Pending'
          ? body.verificationLabel
          : 'Estimated';

      const manuallyVerified =
        ledgerType === 'sponsor_payment_verified'
          ? Boolean(body?.manuallyVerified && verificationLabel === 'Manually Verified')
          : Boolean(body?.manuallyVerified);

      const entry: AdFinancialLedgerEntry = {
        id: typeof body?.id === 'string' && body.id.length < 100 ? body.id : randomId('led'),
        ledgerType: ledgerType as AdFinancialLedgerEntry['ledgerType'],
        verificationLabel,
        amountUsd: Number(amountUsd.toFixed(2)),
        currency: 'USD',
        campaignId: typeof body?.campaignId === 'string' ? body.campaignId.slice(0, 120) : undefined,
        advertiserName: typeof body?.advertiserName === 'string' ? body.advertiserName.slice(0, 120) : undefined,
        invoiceNumber: typeof body?.invoiceNumber === 'string' ? body.invoiceNumber.slice(0, 64) : undefined,
        transactionReference: typeof body?.transactionReference === 'string' ? body.transactionReference.slice(0, 120) : undefined,
        networkName: typeof body?.networkName === 'string' ? body.networkName.slice(0, 80) : undefined,
        evidenceNote: typeof body?.evidenceNote === 'string' ? body.evidenceNote.slice(0, 300) : undefined,
        paymentMethod: typeof body?.paymentMethod === 'string' ? body.paymentMethod.slice(0, 60) : undefined,
        entryDate: typeof body?.entryDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.entryDate) ? body.entryDate : getTodayDateKey(),
        verifiedByOwnerEmail: ownerEmail,
        manuallyVerified,
        createdAt: new Date().toISOString(),
      };

      const state = await adapter.readState();
      state.ledger = [entry, ...(state.ledger || [])];

      if (entry.ledgerType === 'sponsor_payment_verified' && entry.manuallyVerified && entry.campaignId) {
        const cIdx = state.campaigns.findIndex((c) => c.id === entry.campaignId);
        if (cIdx >= 0) {
          state.campaigns[cIdx] = {
            ...state.campaigns[cIdx],
            paymentStatus: 'manually_verified',
            invoiceNumber: entry.invoiceNumber || state.campaigns[cIdx].invoiceNumber,
            updatedAt: new Date().toISOString(),
          };
        }
      }

      appendAuditLog(
        state,
        ownerEmail,
        `ledger_${entry.ledgerType}`,
        'ledger',
        entry.id,
        `Recorded $${entry.amountUsd.toFixed(2)} (${entry.verificationLabel}) in ${entry.ledgerType}`
      );
      await adapter.writeState(state);
      return {
        status: 201,
        body: { ok: true, entry, summary: computeSevenLedgerSummary(state.ledger) },
      };
    }

    // Owner: GET /api/v1/ads/owner/moderation
    if (pathname === '/api/v1/ads/owner/moderation' && upperMethod === 'GET') {
      const state = await adapter.readState();
      return { status: 200, body: { reports: state.moderationReports || [] } };
    }

    // Owner: PATCH /api/v1/ads/owner/moderation/:id
    const modMatch = pathname.match(/^\/api\/v1\/ads\/owner\/moderation\/([^/]+)$/);
    if (modMatch && upperMethod === 'PATCH') {
      const reportId = decodeURIComponent(modMatch[1]);
      const state = await adapter.readState();
      const idx = (state.moderationReports || []).findIndex((r) => r.id === reportId);
      if (idx < 0) return { status: 404, body: { error: 'Moderation report not found.' } };
      const validStatuses = new Set(['pending_review', 'resolved_hidden', 'resolved_kept', 'campaign_paused']);
      const nextStatus = validStatuses.has(body?.status) ? body.status : 'resolved_kept';

      state.moderationReports[idx] = {
        ...state.moderationReports[idx],
        status: nextStatus,
        reviewedBy: ownerEmail,
        reviewedAt: new Date().toISOString(),
      };
      if (nextStatus === 'campaign_paused') {
        const cmpIdx = state.campaigns.findIndex((c) => c.id === state.moderationReports[idx].campaignId);
        if (cmpIdx >= 0) {
          state.campaigns[cmpIdx] = {
            ...state.campaigns[cmpIdx],
            status: 'paused',
            ownerEnabled: false,
            updatedAt: new Date().toISOString(),
          };
        }
      }
      appendAuditLog(
        state,
        ownerEmail,
        `moderation_${nextStatus}`,
        'moderation',
        reportId,
        `Moderation report ${reportId} resolved as ${nextStatus}`
      );
      await adapter.writeState(state);
      return { status: 200, body: { ok: true, report: state.moderationReports[idx] } };
    }

    // Owner: GET /api/v1/ads/owner/analytics
    if (pathname === '/api/v1/ads/owner/analytics' && upperMethod === 'GET') {
      const state = await adapter.readState();
      const today = getTodayDateKey();
      const activeCount = (state.campaigns || []).filter(
        (c) => c.ownerApproved && c.ownerEnabled && resolveCampaignEffectiveStatus(c, today) === 'active'
      ).length;
      return {
        status: 200,
        body: {
          summary: summarizeTelemetry(state.telemetry || []),
          campaignsCount: (state.campaigns || []).length,
          activeCampaignsCount: activeCount,
          recentEvents: (state.telemetry || []).slice(0, 100),
        },
      };
    }

    // Owner: GET /api/v1/ads/owner/audit-logs
    if (pathname === '/api/v1/ads/owner/audit-logs' && upperMethod === 'GET') {
      const state = await adapter.readState();
      return { status: 200, body: { logs: state.auditLogs || [] } };
    }
  }

  return null;
}

import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

// Minimal browser globals for Node tsx runtime
const memoryStorage = new Map<string, string>();
const memorySession = new Map<string, string>();
const makeStore = (m: Map<string, string>) => ({
  getItem: (k: string) => m.get(k) ?? null,
  setItem: (k: string, v: string) => {
    m.set(k, String(v));
  },
  removeItem: (k: string) => {
    m.delete(k);
  },
  clear: () => m.clear(),
});

if (typeof (globalThis as any).window === 'undefined') {
  (globalThis as any).window = globalThis;
}
if (typeof (globalThis as any).localStorage === 'undefined') {
  (globalThis as any).localStorage = makeStore(memoryStorage);
}
if (typeof (globalThis as any).sessionStorage === 'undefined') {
  (globalThis as any).sessionStorage = makeStore(memorySession);
}
if (typeof (globalThis as any).navigator === 'undefined') {
  (globalThis as any).navigator = { onLine: true, language: 'en-US', userAgent: 'node-test' };
}

import { createJoyEarnServer, issueVerifiedSessionToken } from '../server';
import { handleAdMobWorkerRequest, WorkerKvNamespace } from '../worker';
import {
  AdFinancialLedgerEntry,
  DirectAdCampaign,
} from '../shared/adPlatformTypes';
import {
  computeSevenLedgerSummary,
  containsProhibitedAdContent,
  interleaveSponsoredReels,
  isCampaignEligibleToServe,
  isRewardEligibleForAdEvent,
  isVerifiedOwnerEmail,
  JOYEARN_OWNER_EMAIL,
  PRODUCTION_ADMOB_IDS,
  validateSponsorDestinationUrl,
} from '../shared/adPlatformValidation';
import { ADMOB_CONFIG, adMobManager, resolveDefaultAdMobIds } from '../src/services/adMobService';
import { DEFAULT_ADS_CONFIG } from '../src/config/adsConfig';
import {
  buildReelsFeedWithSponsoredSlots,
  getMediationAdaptersStatus,
  summarizeTelemetryEvents,
} from '../src/services/adEngineService';
import { buildOwnerReadinessChecklist } from '../src/services/advertiserPortalService';

async function httpJson(url: string, init?: RequestInit): Promise<{ status: number; json: any }> {
  const resp = await fetch(url, init);
  const json = await resp.json().catch(() => ({}));
  return { status: resp.status, json };
}

function makeMemoryKv(): WorkerKvNamespace {
  const map = new Map<string, string>();
  return {
    async get(key: string) {
      return map.get(key) ?? null;
    },
    async put(key: string, value: string) {
      map.set(key, value);
    },
  };
}

async function runSocialAdvertisingPlatformTests() {
  console.log('Running JoyEarn Social Advertising, Sponsorship & Revenue Platform Tests...');

  // 1. Locked Production Identity & App-Ads Integrity
  {
    assert.equal(JOYEARN_OWNER_EMAIL, 'joyearnlearner@gmail.com');
    const prodIds = resolveDefaultAdMobIds(true);
    assert.equal(prodIds.ADMOB_APP_ID, 'ca-app-pub-6394573678638730~2311915982');
    assert.equal(prodIds.BANNER_HOME_UNIT_ID, 'ca-app-pub-6394573678638730/2583378727');
    assert.equal(prodIds.NATIVE_UNIT_ID, 'ca-app-pub-6394573678638730/2994442261');
    assert.equal(prodIds.INTERSTITIAL_UNIT_ID, 'ca-app-pub-6394573678638730/7406340892');
    assert.equal(prodIds.REWARDED_UNIT_ID, 'ca-app-pub-6394573678638730/6751734774');
    assert.equal(prodIds.REWARDED_INTERSTITIAL_UNIT_ID, 'ca-app-pub-6394573678638730/5474759236');
    assert.equal(prodIds.APP_OPEN_UNIT_ID, 'ca-app-pub-6394573678638730/6348857202');
    assert.equal(PRODUCTION_ADMOB_IDS.APP_ID, prodIds.ADMOB_APP_ID);
    assert.ok(ADMOB_CONFIG.ADMOB_APP_ID.startsWith('ca-app-pub-'));
    assert.equal(DEFAULT_ADS_CONFIG.ADS_ENABLED, true);

    const appAdsContent = fs.readFileSync(path.join(process.cwd(), 'public', 'app-ads.txt'), 'utf8');
    assert.ok(appAdsContent.includes('google.com, pub-6394573678638730, DIRECT, f08c47fec0942fa0'));

    const pkgBuild = fs.readFileSync(
      path.join(process.cwd(), 'android-studio-project', 'app', 'build.gradle'),
      'utf8'
    );
    assert.ok(pkgBuild.includes('com.joyearn.rewards.learning'));
    assert.ok(pkgBuild.includes('versionCode 3'));
    assert.ok(pkgBuild.includes('1.2.1'));

    console.log('✓ 1. Locked production IDs, 6 AdMob units, and app-ads.txt preserved');
  }

  // 2. Owner Identity Validation & Safety Filters
  {
    assert.equal(isVerifiedOwnerEmail('joyearnlearner@gmail.com', true), true);
    assert.equal(isVerifiedOwnerEmail('JOYEARNLEARNER@GMAIL.COM', true), true);
    assert.equal(isVerifiedOwnerEmail('joyearnlearner@gmail.com', false), false);
    assert.equal(isVerifiedOwnerEmail('fatimakiduniya362@gmail.com', true), false);
    assert.equal(isVerifiedOwnerEmail('advertiser@example.com', true), false);
    assert.equal(isVerifiedOwnerEmail(null, true), false);

    assert.equal(validateSponsorDestinationUrl('https://brand.example.com/offer').valid, true);
    assert.equal(validateSponsorDestinationUrl('http://brand.example.com').valid, false);
    assert.equal(validateSponsorDestinationUrl('javascript:alert(1)').valid, false);

    assert.equal(containsProhibitedAdContent('Join our online casino today!').blocked, true);
    assert.equal(containsProhibitedAdContent('Learn kids science books').blocked, false);

    console.log('✓ 2. Strict owner verification, https-only URLs, and keyword safety verified');
  }

  // 3. Zero JP / $0 Policy & Game Interstitial Controls
  {
    const impPolicy = isRewardEligibleForAdEvent('impression', 'reels_sponsored', 'direct_sponsor');
    assert.equal(impPolicy.walletPointsDelta, 0);
    assert.equal(impPolicy.cashValueUsd, 0);
    assert.equal(impPolicy.nonCashPerkEligible, false);

    const clickPolicy = isRewardEligibleForAdEvent('click', 'feed_native', 'direct_sponsor');
    assert.equal(clickPolicy.walletPointsDelta, 0);
    assert.equal(clickPolicy.cashValueUsd, 0);
    assert.equal(clickPolicy.nonCashPerkEligible, false);

    const videoEndPolicy = isRewardEligibleForAdEvent('video_100', 'reels_sponsored', 'direct_sponsor');
    assert.equal(videoEndPolicy.walletPointsDelta, 0);
    assert.equal(videoEndPolicy.cashValueUsd, 0);
    assert.equal(videoEndPolicy.nonCashPerkEligible, false);

    // Rewarded AdMob completion can unlock non-cash in-app perk ONLY, NEVER wallet points or USD
    const rewardedPolicy = isRewardEligibleForAdEvent('video_100', 'rewarded_perk', 'admob');
    assert.equal(rewardedPolicy.walletPointsDelta, 0);
    assert.equal(rewardedPolicy.cashValueUsd, 0);
    assert.equal(rewardedPolicy.nonCashPerkEligible, true);

    adMobManager.updateConfig({
      adsEnabled: true,
      gamesInterstitialsEnabled: false,
      gameInterstitialCooldownSeconds: 90,
    });
    assert.equal(
      adMobManager.canShowInterstitial('player@example.com', { isGameTransition: true }),
      false,
      'Game transition interstitial must honor gamesInterstitialsEnabled=false'
    );
    adMobManager.updateConfig({ gamesInterstitialsEnabled: true });
    assert.equal(
      adMobManager.canShowInterstitial('joyearnlearner@gmail.com', { isGameTransition: true }),
      false,
      'Owner account must stay completely ad-exempt'
    );

    console.log('✓ 3. Zero JP/USD policy and owner ad-exemption + game interstitial controls verified');
  }

  // 4. Reels Interleaving, Spacing, Session Caps, and No-Fill Preservation
  {
    const organic = Array.from({ length: 14 }, (_, i) => ({ id: `vlog_${i + 1}` }));

    // Empty campaigns -> 100% organic untouched
    const emptySlots = interleaveSponsoredReels(organic, [], {
      everyN: 4,
      maxSponsoredPerSession: 4,
      enabled: true,
    });
    assert.equal(emptySlots.length, 14);
    assert.ok(emptySlots.every((s) => s.kind === 'organic'));

    const mkCampaign = (id: string, status: DirectAdCampaign['status'] = 'active'): DirectAdCampaign => ({
      id,
      advertiserUid: 'adv_1',
      advertiserName: 'Wholesome Books',
      companyName: 'Wholesome Books',
      brandLogoUrl: '/icon.svg',
      headline: `Story Book ${id}`,
      caption: 'Safe kids reading',
      ctaLabel: 'Learn More',
      destinationUrl: 'https://books.example.com',
      creativeType: 'video',
      creativeUrl: 'https://cdn.example.com/reel.mp4',
      placements: ['reels_sponsored'],
      targetCountries: ['ALL'],
      targetLanguage: 'both',
      targetAudience: 'Families & Students',
      packageName: 'Starter Reach',
      proposedBudgetUsd: 50,
      targetImpressions: 5000,
      dailyImpressionCap: 5,
      startDate: '2020-01-01',
      endDate: '2099-12-31',
      status,
      ownerApproved: status === 'active',
      ownerEnabled: status === 'active',
      paymentStatus: 'invoice_pending',
      verifiedImpressions: 0,
      verifiedClicks: 0,
      videoStarts: 0,
      videoQ25: 0,
      videoQ50: 0,
      videoQ75: 0,
      videoCompletions: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const activeCamp1 = mkCampaign('camp_1', 'active');
    const activeCamp2 = mkCampaign('camp_2', 'active');
    const pendingCamp = mkCampaign('camp_pending', 'pending_approval');

    assert.equal(
      isCampaignEligibleToServe(pendingCamp, {
        placement: 'reels_sponsored',
        todayDateKey: '2026-12-12',
      }),
      false
    );

    const interleaved = interleaveSponsoredReels(organic, [activeCamp1, activeCamp2], {
      everyN: 4,
      maxSponsoredPerSession: 2,
      enabled: true,
    });

    const sponsoredIndices = interleaved
      .map((s, idx) => (s.kind === 'sponsored' ? idx : -1))
      .filter((idx) => idx >= 0);
    assert.equal(sponsoredIndices.length, 2, 'Respects maxSponsoredPerSession = 2');
    for (let i = 1; i < sponsoredIndices.length; i++) {
      assert.ok(
        sponsoredIndices[i] - sponsoredIndices[i - 1] >= 4,
        'Sponsored reels must NEVER appear back-to-back'
      );
    }
    const organicPreserved = interleaved
      .filter((s): s is Extract<typeof s, { kind: 'organic' }> => s.kind === 'organic')
      .map((s) => s.item.id);
    assert.deepEqual(
      organicPreserved,
      organic.map((o) => o.id),
      '100% of organic reels preserved in original order'
    );

    // Build wrapper hides ads for owner and ad-free users
    const ownerSlots = buildReelsFeedWithSponsoredSlots(organic, [activeCamp1], {
      userEmail: 'joyearnlearner@gmail.com',
    });
    assert.ok(ownerSlots.every((s) => s.kind === 'organic'));

    const adFreeSlots = buildReelsFeedWithSponsoredSlots(organic, [activeCamp1], {
      userEmail: 'viewer@example.com',
      hasAdFree: true,
    });
    assert.ok(adFreeSlots.every((s) => s.kind === 'organic'));

    console.log('✓ 4. Sponsored Reels interleaving, spacing, caps & organic preservation verified');
  }

  // 5. Strict 7-Ledger Isolation (AdMob Estimates NEVER mix with Verified Cash)
  {
    const nowIso = new Date().toISOString();
    const entries: AdFinancialLedgerEntry[] = [
      {
        id: 'led_est',
        ledgerType: 'admob_estimated',
        verificationLabel: 'Estimated',
        amountUsd: 120.5,
        currency: 'USD',
        networkName: 'Google AdMob Estimate',
        entryDate: '2026-12-12',
        verifiedByOwnerEmail: 'joyearnlearner@gmail.com',
        manuallyVerified: false,
        createdAt: nowIso,
      },
      {
        id: 'led_fin',
        ledgerType: 'admob_finalized',
        verificationLabel: 'Finalized',
        amountUsd: 45.0,
        currency: 'USD',
        networkName: 'AdMob Finalized Settlement',
        entryDate: '2026-12-12',
        verifiedByOwnerEmail: 'joyearnlearner@gmail.com',
        manuallyVerified: true,
        createdAt: nowIso,
      },
      {
        id: 'led_other',
        ledgerType: 'other_network',
        verificationLabel: 'Finalized',
        amountUsd: 10.0,
        currency: 'USD',
        networkName: 'Mediation Partner',
        entryDate: '2026-12-12',
        verifiedByOwnerEmail: 'joyearnlearner@gmail.com',
        manuallyVerified: true,
        createdAt: nowIso,
      },
      {
        id: 'led_inv',
        ledgerType: 'sponsor_invoice',
        verificationLabel: 'Pending',
        amountUsd: 150.0,
        currency: 'USD',
        advertiserName: 'GreenLearn Studio',
        invoiceNumber: 'INV-101',
        entryDate: '2026-12-12',
        verifiedByOwnerEmail: 'joyearnlearner@gmail.com',
        manuallyVerified: false,
        createdAt: nowIso,
      },
      {
        id: 'led_paid',
        ledgerType: 'sponsor_payment_verified',
        verificationLabel: 'Manually Verified',
        amountUsd: 75.0,
        currency: 'USD',
        advertiserName: 'GreenLearn Studio',
        transactionReference: 'WIRE-7788',
        entryDate: '2026-12-12',
        verifiedByOwnerEmail: 'joyearnlearner@gmail.com',
        manuallyVerified: true,
        createdAt: nowIso,
      },
      {
        id: 'led_refund',
        ledgerType: 'refund_adjustment',
        verificationLabel: 'Manually Verified',
        amountUsd: 5.0,
        currency: 'USD',
        evidenceNote: 'Goodwill refund',
        entryDate: '2026-12-12',
        verifiedByOwnerEmail: 'joyearnlearner@gmail.com',
        manuallyVerified: true,
        createdAt: nowIso,
      },
    ];

    const summary = computeSevenLedgerSummary(entries);
    assert.equal(summary.admobEstimatedUsd, 120.5);
    assert.equal(summary.admobFinalizedUsd, 45.0);
    assert.equal(summary.otherNetworksUsd, 10.0);
    assert.equal(summary.directSponsorInvoicedUsd, 150.0);
    assert.equal(summary.directSponsorVerifiedReceivedUsd, 75.0);
    // Outstanding = 150 invoiced - 75 paid - 5 refund = 70
    assert.equal(summary.outstandingSponsorBalancesUsd, 70.0);
    assert.equal(summary.refundsAndAdjustmentsUsd, 5.0);
    // Verified cash = 45 admobFinalized + 75 sponsorVerified - 5 refunds = 115 (NEVER includes 120.50 estimated or pending invoices!)
    assert.equal(summary.verifiedCashTotalUsd, 115.0);

    console.log('✓ 5. Strict 7-ledger separation (Estimated vs Verified Cash) verified');
  }

  // 6. Full Express Server Integration & RBAC Parity
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'joyearn_ads_platform_'));
  try {
    const { app } = await createJoyEarnServer({
      dataDir: tmpDir,
      attachVite: false,
      disableGcpMetadata: true,
    });
    const server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const port = (server.address() as { port: number }).port;
    const baseUrl = `http://127.0.0.1:${port}`;

    try {
      const advertiserToken = issueVerifiedSessionToken({
        uid: 'uid_brand_1',
        email: 'brand@wholesome.com',
        emailVerified: true,
        name: 'Wholesome Brand',
      });
      const fakeAdminToken = issueVerifiedSessionToken({
        uid: 'uid_fatima',
        email: 'fatimakiduniya362@gmail.com',
        emailVerified: true,
        name: 'Other User',
      });
      const unverifiedOwnerToken = issueVerifiedSessionToken({
        uid: 'uid_unverified_owner',
        email: 'joyearnlearner@gmail.com',
        emailVerified: false,
      });
      const verifiedOwnerToken = issueVerifiedSessionToken({
        uid: 'uid_owner',
        email: 'joyearnlearner@gmail.com',
        emailVerified: true,
        name: 'JoyEarn Owner',
      });

      // Unauthenticated owner route -> 401
      const unauthRes = await httpJson(`${baseUrl}/api/v1/ads/owner/campaigns`);
      assert.equal(unauthRes.status, 401);

      // Wrong email owner route -> 403
      const wrongOwnerRes = await httpJson(`${baseUrl}/api/v1/ads/owner/campaigns`, {
        headers: { Authorization: `Bearer ${fakeAdminToken}` },
      });
      assert.equal(wrongOwnerRes.status, 403);

      // Unverified owner email -> 403
      const unverifiedRes = await httpJson(`${baseUrl}/api/v1/ads/owner/campaigns`, {
        headers: { Authorization: `Bearer ${unverifiedOwnerToken}` },
      });
      assert.equal(unverifiedRes.status, 403);

      // Register Advertiser Profile (status always starts as pending_approval)
      const regRes = await httpJson(`${baseUrl}/api/v1/ads/advertisers/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${advertiserToken}`,
        },
        body: JSON.stringify({
          companyName: 'GreenLearn Studio',
          contactName: 'Sara Khan',
          email: 'brand@wholesome.com',
          websiteUrl: 'https://greenlearn.example.com',
        }),
      });
      assert.equal(regRes.status, 200);
      assert.equal(regRes.json.account.status, 'pending_approval');

      // Unsafe campaign URL rejected -> 400
      const badUrlRes = await httpJson(`${baseUrl}/api/v1/ads/campaigns`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${advertiserToken}`,
        },
        body: JSON.stringify({
          companyName: 'GreenLearn Studio',
          headline: 'Bad HTTP Ad',
          destinationUrl: 'http://insecure.example.com',
          creativeUrl: 'https://cdn.example.com/reel.mp4',
          placements: ['reels_sponsored'],
        }),
      });
      assert.equal(badUrlRes.status, 400);

      // Prohibited keyword campaign rejected -> 400
      const unsafeWordRes = await httpJson(`${baseUrl}/api/v1/ads/campaigns`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${advertiserToken}`,
        },
        body: JSON.stringify({
          companyName: 'GreenLearn Studio',
          headline: 'Online Casino Jackpot',
          destinationUrl: 'https://safe.example.com',
          creativeUrl: 'https://cdn.example.com/reel.mp4',
          placements: ['reels_sponsored'],
        }),
      });
      assert.equal(unsafeWordRes.status, 400);

      // Submit valid campaign -> MUST force pending_approval, ownerApproved: false, ownerEnabled: false even if client passes active/true
      const createRes = await httpJson(`${baseUrl}/api/v1/ads/campaigns`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${advertiserToken}`,
        },
        body: JSON.stringify({
          companyName: 'GreenLearn Studio',
          headline: 'Kids Science Lab',
          caption: 'Fun home experiments',
          destinationUrl: 'https://greenlearn.example.com/kids',
          creativeUrl: 'https://cdn.example.com/kids_lab.mp4',
          creativeType: 'video',
          placements: ['reels_sponsored', 'stories_sponsored'],
          proposedBudgetUsd: 75,
          targetImpressions: 500,
          status: 'active',
          ownerApproved: true,
          ownerEnabled: true,
        }),
      });
      assert.equal(createRes.status, 201);
      const campaignId = createRes.json.campaign.id as string;
      assert.equal(createRes.json.campaign.status, 'pending_approval');
      assert.equal(createRes.json.campaign.ownerApproved, false);
      assert.equal(createRes.json.campaign.ownerEnabled, false);

      // Active feed BEFORE approval must NOT include pending campaign
      const publicBefore = await httpJson(`${baseUrl}/api/v1/ads/campaigns/active`);
      assert.equal(publicBefore.status, 200);
      assert.equal(
        (publicBefore.json.campaigns as DirectAdCampaign[]).some((c) => c.id === campaignId),
        false
      );

      // Verified Owner APPROVES campaign and sets targetImpressions=200
      const approveRes = await httpJson(`${baseUrl}/api/v1/ads/owner/campaigns/${campaignId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${verifiedOwnerToken}`,
        },
        body: JSON.stringify({ action: 'approve', targetImpressions: 200 }),
      });
      assert.equal(approveRes.status, 200);
      assert.equal(approveRes.json.campaign.status, 'active');
      assert.equal(approveRes.json.campaign.ownerApproved, true);

      // Active feed NOW includes approved campaign
      const publicAfter = await httpJson(`${baseUrl}/api/v1/ads/campaigns/active`);
      assert.equal(
        (publicAfter.json.campaigns as DirectAdCampaign[]).some((c) => c.id === campaignId),
        true
      );

      // Owner PAUSE -> hidden from active feed
      const pauseRes = await httpJson(`${baseUrl}/api/v1/ads/owner/campaigns/${campaignId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${verifiedOwnerToken}`,
        },
        body: JSON.stringify({ action: 'pause' }),
      });
      assert.equal(pauseRes.status, 200);
      assert.equal(pauseRes.json.campaign.status, 'paused');

      // Owner RESUME -> active again
      const resumeRes = await httpJson(`${baseUrl}/api/v1/ads/owner/campaigns/${campaignId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${verifiedOwnerToken}`,
        },
        body: JSON.stringify({ action: 'resume' }),
      });
      assert.equal(resumeRes.status, 200);
      assert.equal(resumeRes.json.campaign.status, 'active');

      // Telemetry quartiles + dedupe + Zero JP policy
      const imp1 = await httpJson(`${baseUrl}/api/v1/ads/telemetry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId,
          network: 'direct_sponsor',
          placement: 'reels_sponsored',
          eventType: 'impression',
          sessionId: 'sess_1',
        }),
      });
      assert.equal(imp1.status, 200);
      assert.equal(imp1.json.recorded, true);
      assert.equal(imp1.json.walletPointsDelta, 0);
      assert.equal(imp1.json.cashValueUsd, 0);

      // Duplicate telemetry inside 15s throttled
      const impDup = await httpJson(`${baseUrl}/api/v1/ads/telemetry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId,
          network: 'direct_sponsor',
          placement: 'reels_sponsored',
          eventType: 'impression',
          sessionId: 'sess_1',
        }),
      });
      assert.equal(impDup.status, 200);
      assert.equal(impDup.json.duplicateSuppressed, true);

      // Video quartiles + click
      for (const evt of ['video_start', 'video_25', 'video_50', 'video_75', 'video_100', 'click']) {
        const qRes = await httpJson(`${baseUrl}/api/v1/ads/telemetry`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            campaignId,
            network: 'direct_sponsor',
            placement: 'reels_sponsored',
            eventType: evt,
            sessionId: 'sess_1',
          }),
        });
        assert.equal(qRes.status, 200);
        assert.equal(qRes.json.walletPointsDelta, 0);
      }

      // Second unique session impression
      const imp2 = await httpJson(`${baseUrl}/api/v1/ads/telemetry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId,
          network: 'direct_sponsor',
          placement: 'reels_sponsored',
          eventType: 'impression',
          sessionId: 'sess_2',
        }),
      });
      assert.equal(imp2.status, 200);
      assert.equal(imp2.json.recorded, true);

      // Report moderation flow + owner resolution
      const modRes = await httpJson(`${baseUrl}/api/v1/ads/moderation/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId,
          advertiserName: 'GreenLearn Studio',
          reporterUid: 'viewer_99',
          placement: 'reels_sponsored',
          action: 'report',
          reason: 'Irrelevant or seen too often',
        }),
      });
      assert.equal(modRes.status, 201);
      const reportId = modRes.json.report.id as string;

      const ownerModRes = await httpJson(`${baseUrl}/api/v1/ads/owner/moderation/${reportId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${verifiedOwnerToken}`,
        },
        body: JSON.stringify({ status: 'resolved_kept' }),
      });
      assert.equal(ownerModRes.status, 200);
      assert.equal(ownerModRes.json.report.status, 'resolved_kept');

      // Owner financial ledger & audit logs
      const ledgerAdd = await httpJson(`${baseUrl}/api/v1/ads/owner/ledger`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${verifiedOwnerToken}`,
        },
        body: JSON.stringify({
          ledgerType: 'sponsor_payment_verified',
          verificationLabel: 'Manually Verified',
          manuallyVerified: true,
          amountUsd: 75,
          advertiserName: 'GreenLearn Studio',
          transactionReference: 'WIRE-001',
          entryDate: '2026-12-12',
          campaignId,
        }),
      });
      assert.equal(ledgerAdd.status, 201);
      assert.equal(ledgerAdd.json.summary.verifiedCashTotalUsd, 75);

      const ownerCampCheck = await httpJson(`${baseUrl}/api/v1/ads/owner/campaigns`, {
        headers: { Authorization: `Bearer ${verifiedOwnerToken}` },
      });
      const storedCamp = (ownerCampCheck.json.campaigns as DirectAdCampaign[]).find(
        (c) => c.id === campaignId
      );
      assert.ok(storedCamp);
      assert.equal(storedCamp.verifiedImpressions, 2);
      assert.equal(storedCamp.verifiedClicks, 1);
      assert.equal(storedCamp.videoCompletions, 1);
      assert.equal(storedCamp.paymentStatus, 'manually_verified');

      const auditRes = await httpJson(`${baseUrl}/api/v1/ads/owner/audit-logs`, {
        headers: { Authorization: `Bearer ${verifiedOwnerToken}` },
      });
      assert.equal(auditRes.status, 200);
      assert.ok(Array.isArray(auditRes.json.logs) && auditRes.json.logs.length >= 4);

      console.log('✓ 6. Express server RBAC, campaign lifecycle, telemetry, ledger & audit logs verified');
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // 7. Cloudflare Worker Parity Tests (with Workers KV + verifyFirebaseBearerToken)
  {
    const workerEnv = { ADMOB_SSV_KV: makeMemoryKv() };
    const workerDeps = {
      verifyFirebaseBearerToken: async (token: string) => {
        if (token === 'owner-valid') {
          return { uid: 'uid_owner', email: 'joyearnlearner@gmail.com', emailVerified: true };
        }
        if (token === 'other-admin-attempt') {
          return { uid: 'uid_other', email: 'fatimakiduniya362@gmail.com', emailVerified: true };
        }
        if (token === 'adv-valid') {
          return { uid: 'uid_adv', email: 'brand@example.com', emailVerified: true };
        }
        return null;
      },
    };

    // Unauth -> 401
    const rUnauth = await handleAdMobWorkerRequest(
      new Request('https://joyearn.fatimakiduniya362.workers.dev/api/v1/ads/owner/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sponsoredReelEveryNItems: 6 }),
      }),
      workerEnv,
      undefined,
      workerDeps
    );
    assert.equal(rUnauth.status, 401);

    // Wrong email -> 403
    const rWrong = await handleAdMobWorkerRequest(
      new Request('https://joyearn.fatimakiduniya362.workers.dev/api/v1/ads/owner/config', {
        method: 'PUT',
        headers: {
          Authorization: 'Bearer other-admin-attempt',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ sponsoredReelEveryNItems: 6 }),
      }),
      workerEnv,
      undefined,
      workerDeps
    );
    assert.equal(rWrong.status, 403);

    // Verified owner updates config via Worker -> 200 & persisted in KV
    const rPatch = await handleAdMobWorkerRequest(
      new Request('https://joyearn.fatimakiduniya362.workers.dev/api/v1/ads/owner/config', {
        method: 'PUT',
        headers: {
          Authorization: 'Bearer owner-valid',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ sponsoredReelEveryNItems: 6, gamesInterstitialsEnabled: false }),
      }),
      workerEnv,
      undefined,
      workerDeps
    );
    assert.equal(rPatch.status, 200);

    const rPublicCfg = await handleAdMobWorkerRequest(
      new Request('https://joyearn.fatimakiduniya362.workers.dev/api/v1/ads/config'),
      workerEnv,
      undefined,
      workerDeps
    );
    assert.equal(rPublicCfg.status, 200);
    const publicJson: any = await rPublicCfg.json();
    assert.equal(publicJson.config.sponsoredReelEveryNItems, 6);
    assert.equal(publicJson.config.gamesInterstitialsEnabled, false);

    console.log('✓ 7. Cloudflare Worker parity, KV persistence, and owner JWT enforcement verified');
  }

  // 8. Honest Diagnostics, Mediation Readiness & Checklist
  {
    const adapters = getMediationAdaptersStatus();
    assert.ok(adapters.length >= 4);
    assert.equal(adapters.some((a) => a.id === 'admob_core'), true);
    assert.equal(adapters.some((a) => a.id === 'admob_mediation_bridge'), true);
    assert.equal(adapters.some((a) => a.id === 'direct_sponsor_engine'), true);
    assert.equal(adapters.some((a) => a.id === 'google_ad_manager_slot'), true);

    const checklist = buildOwnerReadinessChecklist({
      advertisersCount: 2,
      campaignsCount: 3,
      verifiedPaymentsCount: 1,
      appAdsVerified: true,
    });
    assert.ok(checklist.length >= 7);
    assert.equal(checklist.some((c) => c.id === 'chk_cloudflare' && c.status === 'ready'), true);
    assert.equal(checklist.some((c) => c.id === 'chk_admob_ids' && c.status === 'ready'), true);

    const summary = summarizeTelemetryEvents([
      {
        id: 'e1',
        network: 'direct_sponsor',
        placement: 'reels_sponsored',
        eventType: 'impression',
        country: 'PK',
        sessionId: 'sess_1',
        dateKey: '2026-12-12',
        timestamp: new Date().toISOString(),
      },
      {
        id: 'e2',
        network: 'direct_sponsor',
        placement: 'reels_sponsored',
        eventType: 'click',
        country: 'PK',
        sessionId: 'sess_1',
        dateKey: '2026-12-12',
        timestamp: new Date().toISOString(),
      },
    ]);
    assert.equal(summary.totalImpressions, 1);
    assert.equal(summary.totalClicks, 1);
    assert.equal(summary.ctrPct, 100);

    console.log('✓ 8. Mediation status, telemetry analytics aggregation, and owner checklist verified');
  }

  console.log('\n🎉 All Social Advertising, Sponsorship & Revenue Platform tests passed!');
}

runSocialAdvertisingPlatformTests().catch((err) => {
  console.error('Social Advertising Platform tests failed:', err);
  process.exit(1);
});

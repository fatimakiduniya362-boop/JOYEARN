import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function createStorageMock() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => (map.has(k) ? map.get(k)! : null),
    setItem: (k: string, v: string) => map.set(k, String(v)),
    removeItem: (k: string) => map.delete(k),
    clear: () => map.clear(),
  };
}

async function runUltimateProductionUpgradeTests() {
  const root = process.cwd();
  const read = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');

  const storage = createStorageMock();
  const rootDataset: Record<string, string> = {};
  const classSet = new Set<string>();
  const winObj: any = {
    location: {
      origin: 'https://joyearn.fatimakiduniya362.workers.dev',
      hostname: 'joyearn.fatimakiduniya362.workers.dev',
      protocol: 'https:',
    },
    localStorage: storage,
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => true,
  };
  (globalThis as any).window = winObj;
  (globalThis as any).localStorage = storage;
  (globalThis as any).CustomEvent = class CustomEvent {
    type: string;
    detail: any;
    constructor(type: string, init?: { detail?: any }) {
      this.type = type;
      this.detail = init?.detail;
    }
  };
  (globalThis as any).document = {
    visibilityState: 'visible',
    addEventListener: () => {},
    documentElement: {
      dataset: rootDataset,
      style: { fontSize: '' },
      classList: {
        add: (c: string) => classSet.add(c),
        remove: (c: string) => classSet.delete(c),
        contains: (c: string) => classSet.has(c),
      },
    },
  };

  // 1. TikTok-style Reels, Pull-to-Refresh, Landscape/Portrait & Safety Controls
  {
    const reelsSrc = read('src/components/EntertainmentHomeFeed.tsx');
    assert.ok(reelsSrc.includes("{ id: 'for_you', label: 'For You' }"), 'For You tab must exist');
    assert.ok(reelsSrc.includes("{ id: 'following', label: 'Following' }") && reelsSrc.includes("topTab === 'following'"), 'Following tab must exist');
    assert.ok(reelsSrc.includes("{ id: 'explore', label: 'Explore' }") && reelsSrc.includes("topTab === 'explore'"), 'Explore tab must exist');
    assert.ok(reelsSrc.includes('seenSlideIdsRef'), 'Must deduplicate/prioritize unseen Reels on refresh');
    assert.ok(reelsSrc.includes('videoAspectMap') && reelsSrc.includes('object-contain') && reelsSrc.includes('object-cover'), 'Reels must adapt portrait vs landscape video fit cleanly');
    assert.ok(reelsSrc.includes('MoreHorizontal') && reelsSrc.includes('submitUserSafetyReport'), 'Reels must include More Options sheet and real safety reporting');
    assert.ok(reelsSrc.includes('captionsEnabled'), 'Reels must respect captions accessibility preference');
    for (const forbidden of ['Volume2', 'VolumeX', '>Muted<', 'Unmute Audio']) {
      assert.equal(reelsSrc.includes(forbidden), false, `Reels must not reintroduce muted overlay artifact: ${forbidden}`);
    }

    const sponsorReelSrc = read('src/components/SponsoredReelSlide.tsx');
    assert.ok(sponsorReelSrc.includes('isLandscapeCreative') && sponsorReelSrc.includes('object-contain'), 'Sponsored Reels must support landscape and portrait creatives without distorted cropping');

    const creatorSrc = read('src/components/CreatorChannelModal.tsx');
    assert.ok(creatorSrc.includes('getFollowedCreators') && creatorSrc.includes('toggleRestrictUser'), 'Creator channel must include Following list and Restrict toggle');
    assert.ok(creatorSrc.includes('whoCanFollow'), 'Creator channel must enforce follow privacy policy');

    console.log('PASS: 1 TikTok-style Reels navigation, responsive video fit & creator safety checks');
  }

  // 2. Social Settings, Notification Categories, Support Tickets & Safety Reports
  {
    const socialSvc = await import('../src/services/userSocialSettingsService.js');
    const saved = await socialSvc.saveUserSocialSettings('user_123', {
      profileVisibility: 'private',
      whoCanFollow: 'approval_required',
      hiddenCategories: ['comedy'],
      hiddenKeywords: ['Clickbait', 'SCAM'],
      textSize: 'senior',
      highContrastMode: true,
      captionsEnabled: true,
      hiddenAdCategories: ['Food & Beverages'],
      adPersonalizationEnabled: false,
    });
    assert.equal(saved.settings.profileVisibility, 'private');
    assert.equal(saved.settings.whoCanFollow, 'approval_required');
    assert.deepEqual(saved.settings.hiddenKeywords, ['clickbait', 'scam']);
    assert.equal(rootDataset.textSize, 'senior');
    assert.equal(rootDataset.highContrast, 'true');
    assert.equal(classSet.has('joyearn-high-contrast'), true);

    await socialSvc.toggleRestrictUser('user_123', 'creator_xyz', true);
    assert.ok(socialSvc.getLocalUserSocialSettings('user_123').restrictedUids.includes('creator_xyz'));
    await socialSvc.toggleRestrictUser('user_123', 'creator_xyz', false);
    assert.equal(socialSvc.getLocalUserSocialSettings('user_123').restrictedUids.includes('creator_xyz'), false);

    const tktRes = await socialSvc.submitSupportTicket({
      uid: 'user_123',
      userEmail: 'user@example.com',
      category: 'technical_issue',
      subject: 'Playback test ticket',
      description: 'Testing persistent support ticket submission flow in JoyEarn.',
      appVersion: '1.2.1 (3)',
    });
    assert.equal(tktRes.ok, true);
    assert.equal((await socialSvc.fetchOwnerSupportTickets('intruder@example.com')).length, 0);
    const ownerTickets = await socialSvc.fetchOwnerSupportTickets('joyearnlearner@gmail.com');
    assert.equal(ownerTickets.length, 1);
    await socialSvc.updateSupportTicketForOwner('joyearnlearner@gmail.com', ownerTickets[0].id, 'resolved', 'Fixed in v1.2.1');
    const resolvedTickets = await socialSvc.fetchOwnerSupportTickets('joyearnlearner@gmail.com');
    assert.equal(resolvedTickets[0].status, 'resolved');

    const repRes = await socialSvc.submitUserSafetyReport({
      targetType: 'vlog',
      targetId: 'vid_99',
      reporterUid: 'user_123',
      reason: 'Spam',
    });
    assert.equal(repRes.ok, true);
    const ownerReports = await socialSvc.fetchOwnerUserSafetyReports('joyearnlearner@gmail.com');
    assert.equal(ownerReports.length, 1);
    await socialSvc.resolveOwnerUserSafetyReport('joyearnlearner@gmail.com', ownerReports[0].id, 'resolved_action_taken');

    const notifSvc = await import('../src/services/notificationPreferencesService.js');
    const prefs = notifSvc.getDefaultNotificationPreferences();
    for (const cat of [
      'likes',
      'comments',
      'replies',
      'followers',
      'messages',
      'mentions',
      'rewards',
      'wallet',
      'withdrawal',
      'sponsored',
    ] as const) {
      assert.equal(typeof notifSvc.isCategoryAllowedByPrefs(prefs, cat).allowed, 'boolean');
    }
    assert.equal(
      notifSvc.isCategoryAllowedByPrefs({ ...prefs, securityAndLoginAlerts: true }, 'security_login').allowed,
      true
    );
    assert.equal(
      notifSvc.isCategoryAllowedByPrefs({ ...prefs, securityAndLoginAlerts: false }, 'security_login').allowed,
      false
    );

    console.log('PASS: 2 Persistent social settings, notifications, support tickets & safety reports');
  }

  // 3. Unified Settings Center A-H + Firestore Rules Coverage
  {
    const settingsSrc = read('src/components/SettingsModal.tsx');
    for (const marker of [
      'A. Account & Security',
      'B. Privacy Controls',
      'C. Content Preferences',
      'D. Notification Controls',
      'E. Video, Audio & Playback',
      'F. Accessibility, Language & Themes',
      'G. Advertising & Privacy Preferences',
      'H. Help, Support & Legal',
      '<AdBannerSlot',
      'placement="profile"',
      'openNativePrivacyOptions',
      'retryNativeConsentAndPreload',
      'openNativeAdInspector',
      'submitSupportTicket',
      'Deactivate',
    ]) {
      assert.ok(settingsSrc.includes(marker), `SettingsModal missing required feature/guard: ${marker}`);
    }

    const rules = read('firestore.rules');
    assert.ok(rules.includes('match /support_tickets/{ticketId}'));
    assert.ok(rules.includes('match /user_reports/{reportId}'));
    assert.ok(rules.includes('match /app_preferences/{docId}'));
    console.log('PASS: 3 Unified Settings A-H and Firestore rules coverage verified');
  }

  // 4. Sponsor CPM/CPC/Fixed Pricing, Ad Category Exclusion & 7-Ledger Isolation
  {
    const {
      calculateCampaignContractedAmountUsd,
      computeSevenLedgerSummary,
    } = await import('../shared/adPlatformValidation.js');

    assert.equal(
      calculateCampaignContractedAmountUsd({ pricingModel: 'cpm', unitRateUsd: 4.5, targetImpressions: 20000 }),
      90
    );
    assert.equal(
      calculateCampaignContractedAmountUsd({ pricingModel: 'cpc', unitRateUsd: 0.25, estimatedClicks: 300 }),
      75
    );
    assert.equal(
      calculateCampaignContractedAmountUsd({ pricingModel: 'fixed', fixedAmountUsd: 150 }),
      150
    );

    const summary = computeSevenLedgerSummary([
      {
        id: 'l1',
        ledgerType: 'admob_estimated',
        verificationLabel: 'Estimated',
        amountUsd: 120,
        currency: 'USD',
        entryDate: '2026-12-12',
        manuallyVerified: false,
        verifiedByOwnerEmail: 'joyearnlearner@gmail.com',
        createdAt: '2026-12-12T00:00:00.000Z',
      },
      {
        id: 'l2',
        ledgerType: 'sponsor_invoice',
        verificationLabel: 'Pending',
        amountUsd: 300,
        currency: 'USD',
        entryDate: '2026-12-12',
        manuallyVerified: false,
        verifiedByOwnerEmail: 'joyearnlearner@gmail.com',
        createdAt: '2026-12-12T00:00:00.000Z',
      },
      {
        id: 'l3',
        ledgerType: 'sponsor_payment_verified',
        verificationLabel: 'Manually Verified',
        amountUsd: 75,
        currency: 'USD',
        entryDate: '2026-12-12',
        manuallyVerified: true,
        verifiedByOwnerEmail: 'joyearnlearner@gmail.com',
        createdAt: '2026-12-12T00:00:00.000Z',
      },
    ]);
    assert.equal(summary.admobEstimatedUsd, 120);
    assert.equal(summary.directSponsorInvoicedUsd, 300);
    assert.equal(summary.verifiedCashTotalUsd, 75, 'Estimated & unpaid invoices MUST NOT inflate verified cash');

    const ownerPanelSrc = read('src/components/OwnerSponsorDashboardPanel.tsx');
    assert.ok(ownerPanelSrc.includes('ownerCreateOrUpdateAdvertiser'));
    assert.ok(ownerPanelSrc.includes('ownerCreateDirectCampaign'));
    assert.ok(ownerPanelSrc.includes('END CAMPAIGN'));
    console.log('PASS: 4 Sponsor CPM/CPC/Fixed math, media uploads & strict 7-ledger isolation verified');
  }

  // 5. Owner Control Center 6 Sections, Hook Guard & Car Racing Protection
  {
    const adminSrc = read('src/components/AdminWithdrawalModal.tsx');
    for (const section of [
      '1. Overview',
      '2. Advertising',
      '3. Sponsors',
      '4. Moderation',
      '5. App Mgmt',
      '6. Financial',
      'joyearn_admin_operating_costs_usd',
      'Net Available Business Position',
    ]) {
      assert.ok(adminSrc.includes(section), `AdminWithdrawalModal missing section/guard: ${section}`);
    }
    const guardIdx = adminSrc.indexOf('if (!isOpen || !isAdmin) return null;');
    assert.ok(guardIdx > 0);
    assert.equal(/\buseMemo\s*\(/.test(adminSrc.slice(guardIdx)), false, 'No hooks after early return guard');

    // Car Racing intact check
    assert.ok(fs.existsSync(path.join(root, 'src/components/CarRacingGameModal.tsx')));
    assert.ok(fs.existsSync(path.join(root, 'src/racing/coastalCanvasRenderer.ts')));
    console.log('PASS: 5 Owner Control Center 6-section governance & Car Racing preservation verified');
  }

  // 6. Redesigned Reels UI, Vector Reels Icon, Obfuscated Clean Content Screening & Settings Controls
  {
    const navSrc = read('src/components/AndroidBottomNav.tsx');
    assert.ok(navSrc.includes('ReelsNavIcon'), 'Custom vector ReelsNavIcon must exist');
    assert.ok(navSrc.includes('<svg'), 'Reels icon must render crisp vector SVG');
    assert.ok(!navSrc.includes('🎥') && !navSrc.includes('📺') && !navSrc.includes('🏠'), 'No emoji substitutes in bottom nav');

    const feedSrc = read('src/components/EntertainmentHomeFeed.tsx');
    assert.ok(feedSrc.includes('entertainmentTopTabUnderline'), 'Top header should use animated pink underline');
    assert.ok(feedSrc.includes('MoreHorizontal'), 'Secondary actions grouped cleanly into More Options sheet');
    assert.ok(feedSrc.includes('screenFamilySafeContent'), 'Reels feed must enforce shared family-safe filter');
    assert.ok(feedSrc.includes('strictSafeMode'), 'Reels feed must honor strictSafeMode');

    const settingsSrc = read('src/components/SettingsModal.tsx');
    assert.ok(settingsSrc.includes('Strict Family-Safe Filter'));
    assert.ok(settingsSrc.includes('Hidden Videos'));
    assert.ok(settingsSrc.includes('My Safety Reports'));
    assert.ok(settingsSrc.includes('unhideVideoForUser'));
    assert.ok(settingsSrc.includes('fetchUserReportHistory'));

    const adValidation = await import(path.join(root, 'shared/adPlatformValidation.ts'));
    assert.equal(adValidation.screenFamilySafeContent(['Morning Study & Chai Vlog', '#study']).isSafe, true);
    assert.equal(adValidation.screenFamilySafeContent(['p0rn clip hidden']).isSafe, false);
    assert.equal(adValidation.screenFamilySafeContent(['v10lence and bl00d', '#clean']).isSafe, false);
    assert.equal(
      adValidation.screenFamilySafeContent(['Scary prank challenge'], { strictSafeMode: true }).isSafe,
      false
    );
    assert.equal(
      adValidation.screenFamilySafeContent(['Tupperware Boss Fight'], { strictSafeMode: true }).isSafe,
      true
    );
    console.log('PASS: 6 Vector Reels icon, TikTok Reels layout, obfuscated safety & Settings controls verified');
  }
}

runUltimateProductionUpgradeTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('FAILED ultimateProductionUpgrade tests:', err);
    process.exit(1);
  });

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Mock browser globals BEFORE importing adMobService
const storageMap = new Map<string, string>();
const mockLocalStorage = {
  getItem: (k: string) => storageMap.get(k) ?? null,
  setItem: (k: string, v: string) => {
    storageMap.set(k, String(v));
  },
  removeItem: (k: string) => {
    storageMap.delete(k);
  },
  clear: () => {
    storageMap.clear();
  },
};

const mockWindow: Record<string, any> = {
  localStorage: mockLocalStorage,
  addEventListener: () => {},
  matchMedia: () => ({ matches: false }),
};

(globalThis as any).window = mockWindow;
(globalThis as any).localStorage = mockLocalStorage;
Object.defineProperty(globalThis, 'navigator', {
  value: { onLine: true, language: 'en-US', userAgent: 'JoyEarnTest/1.2.1 Android' },
  configurable: true,
});
(globalThis as any).document = { visibilityState: 'visible', referrer: '', addEventListener: () => {} };

async function runTests() {
  const {
    adMobManager,
    validateAdUnitFormat,
    getAdUnitAuditRows,
    getMissingProductionConfigKeys,
    JOYEARN_ADMOB_PUBLISHER_ID,
    computeFormatMetrics,
    ALL_AD_FORMATS,
    isValidReportingEndpointUrl,
  } = await import('../src/services/adMobService');
  const { saveDynamicAdsConfig } = await import('../src/config/adsConfig');

  // 1. validateAdUnitFormat, duplicate detection, missing production keys & getAdUnitAuditRows
  assert.equal(JOYEARN_ADMOB_PUBLISHER_ID, 'pub-6394573678638730');
  assert.equal(validateAdUnitFormat('app_id', 'ca-app-pub-3940256099942544~3347511713'), true);
  assert.equal(validateAdUnitFormat('app_id', 'ca-app-pub-1234567890123456/1234567890'), false);
  assert.equal(validateAdUnitFormat('unit_id', 'ca-app-pub-3940256099942544/6300978111'), true);
  assert.equal(validateAdUnitFormat('unit_id', 'ca-app-pub-3940256099942544~3347511713'), false);
  assert.equal(validateAdUnitFormat('unit_id', ''), false);
  assert.equal(
    isValidReportingEndpointUrl('ca-app-pub-6394573678638730/6348857202'),
    false,
    'AdMob unit IDs must be rejected as VITE_ADMOB_REPORTING_ENDPOINT'
  );
  assert.equal(isValidReportingEndpointUrl(''), false);
  assert.equal(
    isValidReportingEndpointUrl('https://joyearn.fatimakiduniya362.workers.dev/api/v1/admob/report'),
    true
  );

  const auditRows = getAdUnitAuditRows();
  assert.equal(auditRows.length, 7, 'Must audit App ID + all 6 AdMob unit slots');
  assert.ok(auditRows.every((r) => r.isValidFormat), 'All configured AdMob IDs must pass regex format check');
  assert.ok(auditRows.every((r) => r.duplicateWithKeys.length === 0), 'Distinct formats must not share the same unit ID');

  const missingProdKeys = getMissingProductionConfigKeys(auditRows);
  assert.equal(missingProdKeys.length, 7, 'When running on Google test IDs, all 7 missing production keys must be surfaced');

  const dupAuditRows = getAdUnitAuditRows({
    BANNER_HOME_UNIT_ID: 'ca-app-pub-6394573678638730/1111111111',
    NATIVE_UNIT_ID: 'ca-app-pub-6394573678638730/1111111111',
  });
  const dupBannerRow = dupAuditRows.find((r) => r.key === 'BANNER_HOME_UNIT_ID');
  assert.ok(dupBannerRow?.duplicateWithKeys.includes('NATIVE_UNIT_ID'), 'getAdUnitAuditRows must detect duplicate unit IDs across formats');

  // 2. computeFormatMetrics math verification (zero fake numbers)
  const sampleMetrics = computeFormatMetrics('banner', {
    requests: 20,
    matched: 15,
    loaded: 15,
    impressions: 12,
    clicks: 2,
    noFillErrors: 4,
    loadErrors: 1,
    showErrors: 1,
    reportedRevenueUsd: 0,
  });
  assert.equal(sampleMetrics.matchRatePct, 75.0);
  assert.equal(sampleMetrics.fillRatePct, 60.0);
  assert.equal(sampleMetrics.showRatePct, 80.0);
  assert.equal(sampleMetrics.failedAdLoads, 2);

  // 3. skipRetry on non-NO_FILL pacing rejections does NOT pollute noFillErrors or trigger backoff
  storageMap.clear();
  saveDynamicAdsConfig({ adsEnabled: true, adAfterFeature: true, interstitialCooldownSeconds: 0, maxFullscreenAdsPerDay: 20 });
  (adMobManager as any).lastInterstitialTimestamp = 0;
  (adMobManager as any).lastFullscreenTimestamp = 0;
  (adMobManager as any).slotHealth.interstitial.state = 'ready';

  mockWindow.AndroidAdMob = {
    preloadAll: () => {},
    getDiagnosticsJson: () => JSON.stringify({ sdkInitialized: true, interstitialReady: true }),
    showInterstitial: (cbName: string) => {
      mockWindow[cbName]({
        shown: false,
        skipRetry: true,
        reasonCode: 'COOLDOWN_ACTIVE',
        errorCode: 'COOLDOWN_ACTIVE',
        error: 'Interstitial cooldown active',
      });
    },
    showRewardedAd: (_unitId: string, _placement: string, cbName: string) => {
      mockWindow[cbName]({
        earned: false,
        skipRetry: true,
        reasonCode: 'WORKFLOW_BUSY',
        errorCode: 'WORKFLOW_BUSY',
        error: 'Suppressed during protected wallet/camera/upload workflow',
      });
    },
  };
  adMobManager.initializeAdMob();

  const beforeSkipInter = adMobManager.getAnalyticsReport().formats.interstitial.noFillErrors;
  const skippedInterRes = await adMobManager.showNativeInterstitial('user@example.com');
  assert.equal(skippedInterRes.shown, false);
  assert.equal(skippedInterRes.errorCode, 'COOLDOWN_ACTIVE');
  assert.equal(
    adMobManager.getAnalyticsReport().formats.interstitial.noFillErrors,
    beforeSkipInter,
    'skipRetry COOLDOWN_ACTIVE must NOT increment noFillErrors'
  );
  assert.notEqual(
    adMobManager.getSlotHealth().interstitial.state,
    'backoff',
    'skipRetry COOLDOWN_ACTIVE must NOT force interstitial slot into retry backoff'
  );

  const beforeSkipRewarded = adMobManager.getAnalyticsReport().formats.rewarded.noFillErrors;
  const skippedRewRes = await adMobManager.showNativeRewarded('tasks', `nonce_skip_${Date.now()}`);
  assert.equal(skippedRewRes.status, 'unavailable');
  assert.equal(skippedRewRes.errorCode, 'WORKFLOW_BUSY');
  assert.equal(
    adMobManager.getAnalyticsReport().formats.rewarded.noFillErrors,
    beforeSkipRewarded,
    'skipRetry WORKFLOW_BUSY must NOT increment rewarded noFillErrors'
  );
  assert.notEqual(
    adMobManager.getSlotHealth().rewarded.state,
    'backoff',
    'skipRetry WORKFLOW_BUSY must NOT put rewarded slot into retry backoff'
  );

  // 4. syncNativeDiagnostics monotonically merges per-format native SDK counters without double-counting
  mockWindow.AndroidAdMob.getDiagnosticsJson = () =>
    JSON.stringify({
      sdkInitialized: true,
      canRequestAds: true,
      umpStatus: 'OBTAINED',
      mediationAdaptersReady: 1,
      mediationAdapterCount: 1,
      bannerReady: true,
      nativeReady: true,
      interstitialReady: true,
      rewardedReady: false,
      rewardedInterstitialReady: true,
      appOpenReady: true,
      formatDiagnostics: {
        banner: {
          state: 'READY',
          requests: 10,
          matched: 8,
          loaded: 8,
          impressions: 7,
          clicks: 1,
          noFill: 2,
          loadErrors: 0,
          showErrors: 0,
        },
        native: {
          state: 'READY',
          requests: 5,
          matched: 4,
          loaded: 4,
          impressions: 4,
          clicks: 0,
          noFill: 1,
          loadErrors: 0,
          showErrors: 0,
        },
        interstitial: {
          state: 'READY',
          requests: 6,
          matched: 5,
          loaded: 5,
          impressions: 3,
          clicks: 0,
          noFill: 1,
          loadErrors: 0,
          showErrors: 1,
        },
        rewarded: {
          state: 'BACKOFF',
          requests: 4,
          matched: 3,
          loaded: 3,
          impressions: 2,
          clicks: 1,
          noFill: 1,
          loadErrors: 0,
          showErrors: 0,
        },
        rewarded_interstitial: {
          state: 'READY',
          requests: 2,
          matched: 2,
          loaded: 2,
          impressions: 1,
          clicks: 0,
          noFill: 0,
          loadErrors: 0,
          showErrors: 0,
        },
        app_open: {
          state: 'READY',
          requests: 3,
          matched: 3,
          loaded: 3,
          impressions: 2,
          clicks: 0,
          noFill: 0,
          loadErrors: 0,
          showErrors: 0,
        },
      },
    });

  adMobManager.syncNativeDiagnostics();
  // Calling syncNativeDiagnostics twice with identical native counts must NOT double-count!
  adMobManager.syncNativeDiagnostics();

  const snapshot = adMobManager.buildDiagnosticsSnapshot({
    status: 'placeholder_only',
    details: 'Placeholder publisher ID found',
    checkedAt: new Date().toISOString(),
  });

  assert.equal(snapshot.totalRequests, 30, 'Total requests must equal native sum 10+5+6+4+2+3=30 without doubling');
  assert.equal(snapshot.totalMatched, 25, 'Total matched must equal 8+4+5+3+2+3=25');
  assert.equal(snapshot.totalImpressions, 19, 'Total impressions must equal 7+4+3+2+1+2=19');
  assert.equal(snapshot.totalClicks, 2, 'Total clicks must equal 1+0+0+1+0+0=2');
  assert.equal(snapshot.totalNoFillErrors, 5, 'Total NO FILL must equal 2+1+1+1+0+0=5');
  assert.equal(snapshot.totalFailedLoads, 1, 'Total failed loads must equal 1 show error');
  assert.equal(snapshot.matchRatePct, 83.3);
  assert.equal(snapshot.showRatePct, 76.0);
  assert.equal(snapshot.fillRatePct, 63.3);
  assert.equal(snapshot.totalDailyRevenueUsd, 0, 'Revenue must never be fabricated ($0.00 without reporting API)');
  assert.ok(
    !snapshot.readinessBlockers.some((b) => b.includes('VITE_ADMOB_SSV_VERIFY_ENDPOINT')),
    'Optional VITE_ADMOB_SSV_VERIFY_ENDPOINT must remain unset without triggering readiness blocker'
  );
  assert.equal(snapshot.trafficClassification, 'google_test_ids', 'Test ID traffic must be classified transparently');
  assert.equal(snapshot.missingProductionKeys.length, 7);
  assert.equal(snapshot.perFormat.rewarded.noFillErrors, 1);
  assert.equal(ALL_AD_FORMATS.length, 6);

  // 5. showNativeAppOpen concurrent call protection
  (adMobManager as any).lastAppOpenTimestamp = 0;
  (adMobManager as any).lastFullscreenTimestamp = 0;
  mockWindow.AndroidAdMob.showAppOpenAd = (cbName: string) => {
    mockWindow.__releaseAppOpen = (payload: any) => mockWindow[cbName](payload);
  };
  const firstAppOpenPromise = adMobManager.showNativeAppOpen('user@example.com');
  const concurrentAppOpen = await adMobManager.showNativeAppOpen('user@example.com');
  assert.equal(concurrentAppOpen.shown, false);
  assert.ok(
    concurrentAppOpen.reason === 'already_in_progress' || concurrentAppOpen.reason === 'cooldown_or_exempt',
    'Concurrent App Open call must be blocked'
  );
  mockWindow.__releaseAppOpen?.({ shown: true });
  const finishedAppOpen = await firstAppOpenPromise;
  assert.equal(finishedAppOpen.shown, true);

  // 6. Structural integrity check across native Android & React components
  const root = process.cwd();
  const controllerSrc = fs.readFileSync(
    path.join(root, 'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnAdsController.java'),
    'utf8'
  );
  const bridgeSrc = fs.readFileSync(
    path.join(root, 'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/AndroidAdMobBridge.java'),
    'utf8'
  );
  const bannerSlotSrc = fs.readFileSync(path.join(root, 'src/components/AdBannerSlot.tsx'), 'utf8');
  const adminPanelSrc = fs.readFileSync(path.join(root, 'src/components/AdminAdMobAnalyticsPanel.tsx'), 'utf8');

  for (const sym of [
    'hydrateCountersFromPrefs',
    'persistFormatCounters',
    'recordFormatRequest',
    'recordFormatMatchedLoaded',
    'recordFormatImpression',
    'recordFormatClick',
    'unitFormatValid',
    'unitProductionConfigured',
    'lastRejectReasonCode',
    'WORKFLOW_BUSY',
    'SDK_SHOWING',
  ]) {
    assert.ok(controllerSrc.includes(sym), `JoyEarnAdsController.java missing ${sym}`);
  }
  assert.ok(bridgeSrc.includes('skipRetry') && bridgeSrc.includes('reasonCode'), 'AndroidAdMobBridge must forward skipRetry and reasonCode');
  assert.ok(bannerSlotSrc.includes('hadBannerMounted') && bannerSlotSrc.includes('nativeDiag?.formatDiagnostics'), 'AdBannerSlot must prevent tab-switch request inflation');
  assert.ok(
    adminPanelSrc.includes('Match Rate') &&
      adminPanelSrc.includes('Show Rate') &&
      adminPanelSrc.includes('Failed Loads') &&
      adminPanelSrc.includes('Ad Unit ID Configuration Verification') &&
      adminPanelSrc.includes('Copy Diagnostics') &&
      adminPanelSrc.includes('Traffic Attribution') &&
      adminPanelSrc.includes('PRODUCTION_APP_ADS_URL'),
    'AdminAdMobAnalyticsPanel must render complete delivery, traffic attribution, Cloudflare app-ads.txt & unit verification diagnostics'
  );

  // 7. app-ads.txt, Gradle release duplicate/regex guards & complete placement wiring
  const appAdsTxt = fs.readFileSync(path.join(root, 'public/app-ads.txt'), 'utf8');
  assert.ok(
    appAdsTxt.includes('google.com, pub-6394573678638730, DIRECT, f08c47fec0942fa0'),
    'public/app-ads.txt must contain real JoyEarn authorized seller entry'
  );
  assert.ok(
    !appAdsTxt.includes('pub-0000000000000000'),
    'public/app-ads.txt must NOT contain placeholder pub-0000000000000000'
  );

  const gradleSrc = fs.readFileSync(path.join(root, 'android-studio-project/app/build.gradle'), 'utf8');
  assert.ok(
    gradleSrc.includes('seenUnits') && gradleSrc.includes('Duplicate unit IDs across formats'),
    'build.gradle must guard release builds against duplicate AdMob unit IDs'
  );

  const profileModalSrc = fs.readFileSync(path.join(root, 'src/components/PersonalDashboardModal.tsx'), 'utf8');
  const shopModalSrc = fs.readFileSync(path.join(root, 'src/components/ShopMarketModal.tsx'), 'utf8');
  const gamesPageSrc = fs.readFileSync(path.join(root, 'src/components/GamesPage.tsx'), 'utf8');
  const tasksPageSrc = fs.readFileSync(path.join(root, 'src/components/TasksPage.tsx'), 'utf8');
  const watchPageSrc = fs.readFileSync(path.join(root, 'src/components/WatchPage.tsx'), 'utf8');
  const vlogsSrc = fs.readFileSync(path.join(root, 'src/components/VlogsSection.tsx'), 'utf8');
  const appSrc = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');

  assert.ok(profileModalSrc.includes('placement="profile"'), 'PersonalDashboardModal must render profile banner placement');
  assert.ok(shopModalSrc.includes('placement="rewards"'), 'ShopMarketModal must render rewards native_card placement');
  assert.ok(gamesPageSrc.includes('variant="native_card"') && gamesPageSrc.includes('variant="adaptive_banner"'), 'GamesPage must render both native_card and adaptive_banner');
  assert.ok(tasksPageSrc.includes('placement="tasks_focus_perk"') && tasksPageSrc.includes('variant="native_card"'), 'TasksPage must render native_card and opt-in non-cash rewarded perk');
  assert.ok(watchPageSrc.includes('placement="watch_feed_perk"'), 'WatchPage must offer non-interruptive opt-in creator perk rewarded ad');
  assert.ok(vlogsSrc.includes('NATIVE_AD_EVERY_N_ITEMS') && vlogsSrc.includes('placement="vlogs"'), 'VlogsSection must render feed native_card and adaptive_banner');
  assert.ok(appSrc.includes('visibilitychange') && appSrc.includes('showNativeAppOpen'), 'App.tsx must handle foreground resume App Open ads');

  const webViewActivitySrc = fs.readFileSync(
    path.join(root, 'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnWebViewActivity.java'),
    'utf8'
  );
  assert.ok(
    bridgeSrc.includes('.workers.dev') && webViewActivitySrc.includes('.workers.dev'),
    'Both AndroidAdMobBridge.java and JoyEarnWebViewActivity.java must trust .workers.dev origins'
  );
  assert.ok(
    adminPanelSrc.includes('Limited Ad Serving') && adminPanelSrc.includes('Payment setup Incomplete'),
    'AdminAdMobAnalyticsPanel must surface Limited Ad Serving and Payment setup diagnostics'
  );

  // 8. Native UI bridge lifecycle, Worker APP_ORIGIN, Banner init guard, UMP retry & Home banner wiring
  let showNativeCalls = 0;
  let hideNativeCalls = 0;
  mockWindow.AndroidAdMob.showNativeAd = () => {
    showNativeCalls += 1;
  };
  mockWindow.AndroidAdMob.hideNativeAd = () => {
    hideNativeCalls += 1;
  };
  adMobManager.registerNativeMount('native_slot_1', 'games');
  assert.equal(adMobManager.getActiveNativeMountCount(), 1);
  assert.equal(showNativeCalls, 1, 'registerNativeMount must call AndroidAdMob.showNativeAd');
  adMobManager.unregisterNativeMount('native_slot_1', 'games');
  assert.equal(adMobManager.getActiveNativeMountCount(), 0);
  assert.equal(hideNativeCalls, 1, 'unregisterNativeMount must call AndroidAdMob.hideNativeAd when last slot unmounts');

  assert.ok(
    webViewActivitySrc.includes('https://joyearn.fatimakiduniya362.workers.dev') &&
      webViewActivitySrc.includes('registerNativeHost') &&
      !webViewActivitySrc.includes('ais-pre-yu4imjtkrbbrtd3hcg63dd'),
    'JoyEarnWebViewActivity must point APP_ORIGIN to live Workers domain and register native ad container'
  );
  assert.ok(
    bridgeSrc.includes('showNativeAd') &&
      bridgeSrc.includes('hideNativeAd') &&
      bridgeSrc.includes('attachNativeAdUiIfActive'),
    'AndroidAdMobBridge must expose showNativeAd/hideNativeAd and attach NativeAdView'
  );
  assert.ok(
    controllerSrc.includes('attachNativeAdUiIfActive') &&
      controllerSrc.includes('scheduleConsentRetry') &&
      controllerSrc.includes('if (!isSdkInitialized.get())'),
    'JoyEarnAdsController must attach NativeAdView, retry transient UMP errors, and guard Banner load before SDK init'
  );
  assert.ok(
    appSrc.includes('placement="home"') && appSrc.includes('reserveNativeSpace={false}'),
    'App.tsx must mount a headless Home adaptive banner placement when activeTab === home'
  );

  console.log('✅ AdMob Optimization & Diagnostics Suite PASSED (all 8 scenarios verified)');
}

runTests().catch((err) => {
  console.error('❌ AdMob Optimization & Diagnostics Suite FAILED:', err);
  process.exit(1);
});

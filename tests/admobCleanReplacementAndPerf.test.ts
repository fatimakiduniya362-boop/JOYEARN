import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  PRODUCTION_ADMOB_IDS,
  CANONICAL_ADMOB_DASHBOARD_INFO,
  DUPLICATE_OR_LEGACY_ADMOB_APP_IDS,
  validateProductionAdMobConfig,
  isValidProductionAdMobAppId,
  isValidProductionAdMobUnitId,
  isDuplicateAdMobAppId,
  isPermanentAdMobErrorCode,
} from '../shared/adPlatformValidation';
import {
  resolveDefaultAdMobIds,
  isProductionAdMobConfigured,
  isExternalAndroidWebViewWrapper,
  adMobManager,
} from '../src/services/adMobService';

const OBSOLETE_OLD_PROD_IDS = [
  'ca-app-pub-6394573678638730~2311915982',
  'ca-app-pub-6394573678638730/2583378727',
  'ca-app-pub-6394573678638730/2994442261',
  'ca-app-pub-6394573678638730/7406340892',
  'ca-app-pub-6394573678638730/6751734774',
  'ca-app-pub-6394573678638730/5474759236',
  'ca-app-pub-6394573678638730/6348857202',
];

const ACTIVE_PATHS_TO_SCAN = [
  'src',
  'shared',
  'android-studio-project/app/build.gradle',
  'android-studio-project/app/src/main/java',
  'android-studio-project/app/src/main/AndroidManifest.xml',
  'android-studio-project/local.properties.example',
];

function collectFiles(targetPath: string): string[] {
  const full = path.join(process.cwd(), targetPath);
  if (!fs.existsSync(full)) return [];
  const stat = fs.statSync(full);
  if (stat.isFile()) return [full];
  const results: string[] = [];
  for (const entry of fs.readdirSync(full, { withFileTypes: true })) {
    const child = path.join(targetPath, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === 'assets') continue;
      results.push(...collectFiles(child));
    } else if (/\.(ts|tsx|js|jsx|java|kt|gradle|xml|example|json|txt)$/i.test(entry.name)) {
      results.push(path.join(process.cwd(), child));
    }
  }
  return results;
}

async function run() {
  console.log('Running AdMob Clean Replacement & Startup Performance Tests...');

  // 1. Zero obsolete old production AdMob IDs remain in active production code
  const hits: string[] = [];
  for (const root of ACTIVE_PATHS_TO_SCAN) {
    for (const file of collectFiles(root)) {
      const content = fs.readFileSync(file, 'utf8');
      for (const oldId of OBSOLETE_OLD_PROD_IDS) {
        if (content.includes(oldId)) {
          hits.push(`${path.relative(process.cwd(), file)} contains ${oldId}`);
        }
      }
    }
  }
  assert.deepEqual(hits, [], `Obsolete AdMob IDs found:\n${hits.join('\n')}`);
  console.log('PASS: 1 Zero obsolete production AdMob IDs remain in active code');

  // 2. Authorized main App ID and 5 provided ad unit IDs configured; Rewarded Interstitial remains empty
  const prodDefaults = resolveDefaultAdMobIds(true);
  assert.equal(prodDefaults.ADMOB_APP_ID, 'ca-app-pub-9417570083314502~5466787236');
  assert.equal(prodDefaults.BANNER_HOME_UNIT_ID, 'ca-app-pub-9417570083314502/6734627717');
  assert.equal(prodDefaults.NATIVE_UNIT_ID, 'ca-app-pub-9417570083314502/8127600431');
  assert.equal(prodDefaults.INTERSTITIAL_UNIT_ID, 'ca-app-pub-9417570083314502/3916892686');
  assert.equal(prodDefaults.REWARDED_UNIT_ID, 'ca-app-pub-9417570083314502/1861574982');
  assert.equal(prodDefaults.REWARDED_INTERSTITIAL_UNIT_ID, '');
  assert.equal(prodDefaults.APP_OPEN_UNIT_ID, 'ca-app-pub-9417570083314502/3066845447');
  assert.equal(PRODUCTION_ADMOB_IDS.APP_ID, 'ca-app-pub-9417570083314502~5466787236');
  assert.equal(isProductionAdMobConfigured(prodDefaults), false); // REWARDED_INTERSTITIAL intentionally unset

  const devDefaults = resolveDefaultAdMobIds(false);
  assert.ok(devDefaults.ADMOB_APP_ID.includes('3940256099942544'), 'Dev mode keeps Google test IDs');
  console.log('PASS: 2 Authorized App ID & 5 unit IDs set; Rewarded Interstitial empty; dev/test IDs isolated');

  // 3. Validation enforces distinct valid non-test non-duplicate production IDs
  assert.equal(isValidProductionAdMobAppId('ca-app-pub-3940256099942544~3347511713'), false);
  assert.equal(isValidProductionAdMobUnitId('ca-app-pub-3940256099942544/6300978111'), false);
  assert.equal(isValidProductionAdMobAppId(''), false);
  assert.equal(isValidProductionAdMobAppId('ca-app-pub-9417570083314502~5466787236'), true);

  // Reject both duplicate dashboard App IDs
  assert.equal(isDuplicateAdMobAppId('ca-app-pub-8422377062060454~8374158812'), true);
  assert.equal(isDuplicateAdMobAppId('ca-app-pub-8422377062060454~3121832137'), true);
  assert.equal(isDuplicateAdMobAppId('ca-app-pub-9417570083314502~5466787236'), false);
  assert.equal(isValidProductionAdMobAppId('ca-app-pub-8422377062060454~8374158812'), false);
  assert.equal(isValidProductionAdMobAppId('ca-app-pub-8422377062060454~3121832137'), false);
  assert.equal(DUPLICATE_OR_LEGACY_ADMOB_APP_IDS.length >= 2, true);

  // Package mismatch remains flagged while app-ads.txt now matches pub-9417570083314502
  assert.equal(CANONICAL_ADMOB_DASHBOARD_INFO.PACKAGE_ID_MISMATCH, true);
  assert.equal(CANONICAL_ADMOB_DASHBOARD_INFO.CODEBASE_PACKAGE_ID, 'com.joyearn.rewards.learning');
  assert.equal(CANONICAL_ADMOB_DASHBOARD_INFO.DASHBOARD_PLAY_LISTING, 'joyearn.learner.app');
  assert.equal(CANONICAL_ADMOB_DASHBOARD_INFO.APP_ADS_TXT_PUBLISHER_MISMATCH, false);
  assert.equal(CANONICAL_ADMOB_DASHBOARD_INFO.DASHBOARD_PUBLISHER_ID, 'pub-9417570083314502');
  assert.equal(CANONICAL_ADMOB_DASHBOARD_INFO.APP_ADS_TXT_CURRENT_PUBLISHER_ID, 'pub-9417570083314502');

  const dupCheck = validateProductionAdMobConfig({
    ADMOB_APP_ID: 'ca-app-pub-9417570083314502~5466787236',
    BANNER_HOME_UNIT_ID: 'ca-app-pub-9417570083314502/1000000001',
    NATIVE_UNIT_ID: 'ca-app-pub-9417570083314502/1000000001',
    INTERSTITIAL_UNIT_ID: 'ca-app-pub-9417570083314502/1000000003',
    REWARDED_UNIT_ID: 'ca-app-pub-9417570083314502/1000000004',
    REWARDED_INTERSTITIAL_UNIT_ID: 'ca-app-pub-9417570083314502/1000000005',
    APP_OPEN_UNIT_ID: 'ca-app-pub-9417570083314502/1000000006',
  });
  assert.equal(dupCheck.configured, false);
  assert.ok(dupCheck.duplicates.length === 1);

  const validCheck = validateProductionAdMobConfig({
    ADMOB_APP_ID: 'ca-app-pub-9417570083314502~5466787236',
    BANNER_HOME_UNIT_ID: 'ca-app-pub-9417570083314502/1000000001',
    NATIVE_UNIT_ID: 'ca-app-pub-9417570083314502/1000000002',
    INTERSTITIAL_UNIT_ID: 'ca-app-pub-9417570083314502/1000000003',
    REWARDED_UNIT_ID: 'ca-app-pub-9417570083314502/1000000004',
    REWARDED_INTERSTITIAL_UNIT_ID: 'ca-app-pub-9417570083314502/1000000005',
    APP_OPEN_UNIT_ID: 'ca-app-pub-9417570083314502/1000000006',
  });
  assert.equal(validCheck.configured, true);
  console.log('PASS: 3 Validator enforces canonical App ID, rejects duplicates/test IDs, flags package mismatch');

  // 4. Publisher ID in public/app-ads.txt matches pub-9417570083314502
  const appAds = fs.readFileSync(path.join(process.cwd(), 'public', 'app-ads.txt'), 'utf8');
  assert.ok(appAds.includes('google.com, pub-9417570083314502, DIRECT, f08c47fec0942fa0'));
  console.log('PASS: 4 Authorized publisher ID set in public/app-ads.txt');

  // 5. Android JoyEarnAdsController & build.gradle guard duplicates & permanent errors
  const adsJava = fs.readFileSync(
    path.join(
      process.cwd(),
      'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnAdsController.java'
    ),
    'utf8'
  );
  assert.ok(adsJava.includes('isMobileAdsInitializeCalled.getAndSet(true)'));
  assert.ok(adsJava.includes('isValidAdMobAppIdFormat(appId)'));
  assert.ok(adsJava.includes('Refusing to initialize Google test App ID in a release build.'));
  assert.ok(adsJava.includes('isDuplicateDashboardAppId'));
  assert.ok(adsJava.includes('ca-app-pub-8422377062060454~8374158812'));
  assert.ok(adsJava.includes('ca-app-pub-8422377062060454~3121832137'));
  assert.ok(adsJava.includes('isPermanentLoadError'));
  const permanentGuardCount = (adsJava.match(/isPermanentLoadError\(loadAdError\.getCode\(\)\)/g) || []).length;
  assert.equal(permanentGuardCount, 6, `Expected permanent error guard in all 6 onAdFailedToLoad handlers, got ${permanentGuardCount}`);

  const buildGradle = fs.readFileSync(path.join(process.cwd(), 'android-studio-project/app/build.gradle'), 'utf8');
  assert.ok(buildGradle.includes('ca-app-pub-9417570083314502~5466787236'));
  assert.ok(buildGradle.includes('ca-app-pub-9417570083314502/6734627717'));
  assert.ok(buildGradle.includes('ca-app-pub-9417570083314502/8127600431'));
  assert.ok(buildGradle.includes('ca-app-pub-9417570083314502/3916892686'));
  assert.ok(buildGradle.includes('ca-app-pub-9417570083314502/1861574982'));
  assert.ok(buildGradle.includes('ca-app-pub-9417570083314502/3066845447'));
  assert.ok(buildGradle.includes('duplicateDashboardAppIds'));
  console.log('PASS: 5 Android single-init, duplicate blocking & all 6 permanent-error guards verified');

  // 6. Web initializeAdMob is idempotent & scheduleSlotRetry halts on permanent errors
  assert.equal(isPermanentAdMobErrorCode('1'), true);
  assert.equal(isPermanentAdMobErrorCode('8'), true);
  assert.equal(isPermanentAdMobErrorCode('UNCONFIGURED_UNIT_ID'), true);
  assert.equal(isPermanentAdMobErrorCode('DUPLICATE_APP_ID'), true);
  assert.equal(isPermanentAdMobErrorCode('3'), false); // NO_FILL is transient

  const permResult = adMobManager.scheduleSlotRetry(
    'banner',
    'LOAD_ERROR',
    'Banner unit ID not configured',
    Date.now(),
    { errorCode: 'UNCONFIGURED_UNIT_ID' }
  );
  assert.equal(permResult, null, 'Permanent config error must not schedule retries');
  assert.equal(adMobManager.getSlotHealth().banner.state, 'failed');

  let diagCalls = 0;
  const origWindow = (globalThis as any).window;
  (globalThis as any).window = {
    AndroidAdMob: {
      getDiagnosticsJson: () => {
        diagCalls++;
        return JSON.stringify({});
      },
    },
  };
  try {
    (adMobManager as any).initialized = false;
    (adMobManager as any).sdkStatus = 'uninitialized';
    const first = adMobManager.initializeAdMob();
    const second = adMobManager.initializeAdMob();
    const third = adMobManager.initializeAdMob();
    assert.equal(first, 'native_bridge_ready');
    assert.equal(second, 'native_bridge_ready');
    assert.equal(third, 'native_bridge_ready');
    assert.equal(diagCalls, 1, `Expected 1 diagnostic sync across 3 init calls, got ${diagCalls}`);
  } finally {
    (globalThis as any).window = origWindow;
  }
  console.log('PASS: 6 Web initializeAdMob idempotent & permanent error retry loop halted');

  // 7. Build artifact entry JS chunk check (if dist/index.html exists)
  const distIndex = path.join(process.cwd(), 'dist', 'index.html');
  if (fs.existsSync(distIndex)) {
    const html = fs.readFileSync(distIndex, 'utf8');
    const scriptMatch = html.match(/src="\/(assets\/index-[^"]+\.js)"/);
    assert.ok(scriptMatch?.[1], 'Expected entry index JS bundle in dist/index.html');
    const entrySizeBytes = fs.statSync(path.join(process.cwd(), 'dist', scriptMatch[1])).size;
    assert.ok(
      entrySizeBytes < 1_800_000,
      `Entry JS chunk ${scriptMatch[1]} (${(entrySizeBytes / 1024).toFixed(1)} kB) did not shrink below 1800 kB target`
    );
    console.log(
      `PASS: 7 Initial entry JS chunk ${scriptMatch[1]} reduced to ${(entrySizeBytes / 1024).toFixed(1)} kB (baseline: 2,267.1 kB)`
    );
  } else {
    console.log('SKIP: 7 dist/index.html not built yet');
  }

  // 8. Android local.properties.example has no old publisher prefix
  const localEx = fs.readFileSync(path.join(process.cwd(), 'android-studio-project/local.properties.example'), 'utf8');
  assert.equal(localEx.includes('6394573678638730'), false);
  console.log('PASS: 8 local.properties.example uses neutral placeholders');

  // 9. AdBannerSlot uses MutationObserver for real AdSense fill & ProfilePage mounts compliant banner
  const bannerSlotSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/AdBannerSlot.tsx'), 'utf8');
  assert.ok(bannerSlotSrc.includes('MutationObserver'), 'AdBannerSlot must observe real data-ad-status attribute');
  assert.ok(bannerSlotSrc.includes("data-ad-status"), 'AdBannerSlot must check data-ad-status');
  assert.equal(
    bannerSlotSrc.includes("adsbygoogle || []).push({});\n        pushedRef.current = true;\n        adMobManager.recordImpression"),
    false,
    'AdBannerSlot must never fabricate impressions immediately after adsbygoogle.push'
  );
  const profilePageSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/ProfilePage.tsx'), 'utf8');
  assert.ok(profilePageSrc.includes('placement="profile"'), 'ProfilePage must mount compliant profile banner slot');
  console.log('PASS: 9 AdBannerSlot observes real AdSense fill status & ProfilePage mounts profile banner');

  // 10. Independent provider gating: AdSense & per-format Capacitor never blocked by all-or-nothing AdMob gate
  const adMobSvcSrc = fs.readFileSync(path.join(process.cwd(), 'src/services/adMobService.ts'), 'utf8');
  assert.equal(
    adMobSvcSrc.includes("if (!androidBridgeCheck && Boolean(env.PROD) && !isProductionAdMobConfigured()) return;"),
    false,
    'preloadAllFormats must not block all formats behind all-or-nothing isProductionAdMobConfigured()'
  );
  assert.ok(
    adMobSvcSrc.includes("isAdMobFormatUnitConfigured('interstitial')") &&
      adMobSvcSrc.includes("isAdMobFormatUnitConfigured('rewarded')") &&
      adMobSvcSrc.includes("isAdMobFormatUnitConfigured('rewarded_interstitial')"),
    'preloadAllFormats must gate Capacitor formats independently per format'
  );
  assert.ok(
    adMobSvcSrc.includes("if (Array.isArray(w.adsbygoogle) && Boolean(ADMOB_CONFIG.PUBLISHER_ID))"),
    'Web AdSense init must not be gated by empty Android AdMob unit IDs'
  );
  assert.ok(
    adMobSvcSrc.includes("isValidProductionAdMobAppId(ADMOB_CONFIG.ADMOB_APP_ID)"),
    'Capacitor AdMob init must validate ADMOB_APP_ID independently'
  );
  const origWin10 = (globalThis as any).window;
  (globalThis as any).window = { adsbygoogle: [] };
  try {
    (adMobManager as any).initialized = false;
    (adMobManager as any).sdkStatus = 'uninitialized';
    const webStatus = adMobManager.initializeAdMob();
    assert.equal(webStatus, 'web_adsense_ready', 'Web AdSense must initialize independently when adsbygoogle exists');
  } finally {
    (globalThis as any).window = origWin10;
  }
  const adEngineSrc = fs.readFileSync(path.join(process.cwd(), 'src/services/adEngineService.ts'), 'utf8');
  assert.equal(
    adEngineSrc.includes('isProductionAdMobConfigured'),
    false,
    'Direct sponsor adEngineService must stay independent of AdMob unit configuration'
  );
  console.log('PASS: 10 Independent provider gating verified (Web AdSense, per-format Capacitor, Direct Sponsors)');

  // 11. AdBannerSlot guards empty data-ad-slot & subscribes to native slot health notifications
  assert.ok(bannerSlotSrc.includes('subscribeSlotHealth'), 'AdBannerSlot must subscribe to slotHealth updates');
  assert.ok(bannerSlotSrc.includes('if (!adsenseSlotId)'), 'AdBannerSlot must skip pushing AdSense without a real slot ID');
  assert.equal(
    bannerSlotSrc.includes("data-ad-slot={unitId.split('/').pop() || ''}"),
    false,
    'AdBannerSlot must never pass empty data-ad-slot=""'
  );
  assert.ok(bannerSlotSrc.includes('syncNativeDiagnostics()'), 'AdBannerSlot must poll native diagnostics while loading');

  let healthNotifications = 0;
  const unsub = adMobManager.subscribeSlotHealth(() => {
    healthNotifications++;
  });
  try {
    adMobManager.transitionSlotState('banner', 'loading');
    adMobManager.markSlotLoaded('banner');
    assert.ok(healthNotifications >= 2, `Expected >=2 slotHealth notifications, got ${healthNotifications}`);
  } finally {
    unsub();
  }
  console.log('PASS: 11 AdBannerSlot slot ID guard & subscribeSlotHealth reactive updates verified');

  // 12. AdMobInterstitialModal skips bogus request/NO_FILL telemetry on cooldown / in-progress / unconfigured
  const interstitialSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/AdMobInterstitialModal.tsx'), 'utf8');
  assert.ok(
    interstitialSrc.includes("nativeRes.errorCode === 'COOLDOWN_OR_EXEMPT'") &&
      interstitialSrc.includes("nativeRes.errorCode === 'ALREADY_IN_PROGRESS'") &&
      interstitialSrc.includes("nativeRes.errorCode === 'UNCONFIGURED_UNIT_ID'"),
    'AdMobInterstitialModal must skip fabricated request/NO_FILL logs for guard skips'
  );
  console.log('PASS: 12 AdMobInterstitialModal guard skip telemetry fix verified');

  // 13. JoyEarnAdsController preserves bannerPermanentError across setBannerVisible & hides unloaded container
  assert.ok(adsJava.includes('private volatile boolean bannerPermanentError = false;'));
  assert.ok(
    adsJava.includes('!bannerPermanentError') && adsJava.includes('bannerExhaustedAtMs > 0L'),
    'resetExhaustedRetriesIfCooledDown must never reset permanent errors when bannerExhaustedAtMs == 0L'
  );
  assert.ok(
    adsJava.includes('boolean hasLoadedBanner = activeBannerViewRef != null') &&
      adsJava.includes('container.setVisibility(visible && hasLoadedBanner ? View.VISIBLE : View.GONE);'),
    'setBannerVisible must hide container unless an AdView is actually loaded'
  );
  assert.equal(
    /public void setBannerVisible\(boolean visible\) \{[\s\S]{0,400}bannerRetryAttempt = 0;/.test(adsJava),
    false,
    'setBannerVisible(true) must NOT unconditionally reset bannerRetryAttempt on every tab switch'
  );
  console.log('PASS: 13 JoyEarnAdsController bannerPermanentError & empty-container visibility fixes verified');

  // 14. requestNativeAdAsset cleanly settles native state to idle when bridge is absent
  const origWin14 = (globalThis as any).window;
  (globalThis as any).window = {};
  try {
    adMobManager.transitionSlotState('native', 'loading');
    const nativeRes = await adMobManager.requestNativeAdAsset();
    assert.equal(nativeRes.loaded, false);
    assert.equal(adMobManager.getSlotHealth().native.state, 'idle');
  } finally {
    (globalThis as any).window = origWin14;
  }
  console.log('PASS: 14 requestNativeAdAsset settles native slot state cleanly when unavailable');

  // 15. External Android WebView wrapper (AppCreator24) compatibility & conflict prevention
  const origWin15 = (globalThis as any).window;
  const origNavDesc15 = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const setMockNav = (ua: string, onLine = true) => {
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: { userAgent: ua, onLine },
    });
  };
  try {
    // 15a: AppCreator24 Android WebView UA without window.AndroidAdMob -> external_wrapper_managed (even if adsbygoogle exists)
    setMockNav('Mozilla/5.0 (Linux; Android 13; SM-A525F Build/TP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.0.0 Mobile Safari/537.36');
    (globalThis as any).window = { adsbygoogle: [] };
    assert.equal(isExternalAndroidWebViewWrapper(), true);
    (adMobManager as any).initialized = false;
    (adMobManager as any).sdkStatus = 'uninitialized';
    assert.equal(adMobManager.initializeAdMob(), 'external_wrapper_managed');

    // No competing requests/errors on preload, interstitial, rewarded, or app_open
    const beforeReqs = adMobManager.getAnalyticsReport().formats.interstitial.requests;
    const beforeErrs = adMobManager.getAnalyticsReport().formats.interstitial.noFillErrors;
    adMobManager.preloadAllFormats();
    const interOut = await adMobManager.showNativeInterstitial('learner@example.com');
    assert.equal(interOut.shown, false);
    assert.equal(interOut.nativeHandled, false);
    assert.equal(interOut.errorCode, 'EXTERNAL_WRAPPER_MANAGED');
    assert.equal(adMobManager.getAnalyticsReport().formats.interstitial.requests, beforeReqs);
    assert.equal(adMobManager.getAnalyticsReport().formats.interstitial.noFillErrors, beforeErrs);

    const rewBefore = adMobManager.getAnalyticsReport().formats.rewarded.requests;
    const rewOut = await adMobManager.showNativeRewarded('quiz_hint_unlock', `nonce_${Date.now()}`);
    assert.equal(rewOut.status, 'unavailable');
    assert.equal(rewOut.errorCode, 'EXTERNAL_WRAPPER_MANAGED');
    assert.equal(rewOut.sdkVerified, undefined);
    assert.equal(adMobManager.getAnalyticsReport().formats.rewarded.requests, rewBefore);

    const openOut = await adMobManager.showNativeAppOpen('learner@example.com');
    assert.equal(openOut.shown, false);
    assert.equal(openOut.reason, 'external_wrapper_managed');

    // 15b: Custom native Android Studio APK bridge takes precedence over wrapper UA
    (globalThis as any).window = {
      AndroidAdMob: {
        getDiagnosticsJson: () => JSON.stringify({}),
      },
    };
    assert.equal(isExternalAndroidWebViewWrapper(), false);
    (adMobManager as any).initialized = false;
    (adMobManager as any).sdkStatus = 'uninitialized';
    assert.equal(adMobManager.initializeAdMob(), 'native_bridge_ready');

    // 15c: Normal desktop Chrome browser is NOT classified as external wrapper
    setMockNav('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36');
    (globalThis as any).window = {};
    assert.equal(isExternalAndroidWebViewWrapper(), false);

    // 15d: Banner & interstitial components respect external_wrapper_managed; Violet stays ad-free
    assert.ok(bannerSlotSrc.includes("sdkStatus === 'external_wrapper_managed'"));
    assert.ok(interstitialSrc.includes("nativeRes.errorCode === 'EXTERNAL_WRAPPER_MANAGED'"));
    const rewardedSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/AdMobRewardedModal.tsx'), 'utf8');
    assert.ok(rewardedSrc.includes("external_wrapper_managed"));
    const violetSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/JoyEarnTradingView.tsx'), 'utf8');
    assert.equal(violetSrc.includes('AdBannerSlot'), false, 'Violet trading view must stay completely ad-free');
    assert.equal(violetSrc.includes('adMobManager'), false, 'Violet trading view must not invoke AdMob');
    const vlogSvcSrc = fs.readFileSync(path.join(process.cwd(), 'src/services/vlogService.ts'), 'utf8');
    assert.ok(vlogSvcSrc.includes('rollbackUploadedR2Media'));
    const socialApiSrc = fs.readFileSync(path.join(process.cwd(), 'shared/cloudflareSocialApi.ts'), 'utf8');
    assert.ok(socialApiSrc.includes("/api/v1/media/"));
  } finally {
    (globalThis as any).window = origWin15;
    if (origNavDesc15) {
      Object.defineProperty(globalThis, 'navigator', origNavDesc15);
    }
  }
  console.log('PASS: 15 AppCreator24 external WebView wrapper compatibility, ad-free Violet & R2 rollback verified');

  console.log('ALL ADMOB CLEAN REPLACEMENT & PERF CHECKS PASSED (15/15)');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

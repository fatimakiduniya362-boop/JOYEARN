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

  // 2. Canonical main App ID configured; all 6 ad unit IDs remain empty & gated
  const prodDefaults = resolveDefaultAdMobIds(true);
  assert.equal(prodDefaults.ADMOB_APP_ID, 'ca-app-pub-8422377062060454~6528217967');
  assert.equal(prodDefaults.BANNER_HOME_UNIT_ID, '');
  assert.equal(prodDefaults.NATIVE_UNIT_ID, '');
  assert.equal(prodDefaults.INTERSTITIAL_UNIT_ID, '');
  assert.equal(prodDefaults.REWARDED_UNIT_ID, '');
  assert.equal(prodDefaults.REWARDED_INTERSTITIAL_UNIT_ID, '');
  assert.equal(prodDefaults.APP_OPEN_UNIT_ID, '');
  assert.equal(PRODUCTION_ADMOB_IDS.APP_ID, 'ca-app-pub-8422377062060454~6528217967');
  assert.equal(isProductionAdMobConfigured(prodDefaults), false);

  const devDefaults = resolveDefaultAdMobIds(false);
  assert.ok(devDefaults.ADMOB_APP_ID.includes('3940256099942544'), 'Dev mode keeps Google test IDs');
  console.log('PASS: 2 Canonical main App ID set; 6 ad units remain empty & gated; dev/test IDs isolated');

  // 3. Validation enforces distinct valid non-test non-duplicate production IDs
  assert.equal(isValidProductionAdMobAppId('ca-app-pub-3940256099942544~3347511713'), false);
  assert.equal(isValidProductionAdMobUnitId('ca-app-pub-3940256099942544/6300978111'), false);
  assert.equal(isValidProductionAdMobAppId(''), false);
  assert.equal(isValidProductionAdMobAppId('ca-app-pub-8422377062060454~6528217967'), true);

  // Reject both duplicate dashboard App IDs
  assert.equal(isDuplicateAdMobAppId('ca-app-pub-8422377062060454~8374158812'), true);
  assert.equal(isDuplicateAdMobAppId('ca-app-pub-8422377062060454~3121832137'), true);
  assert.equal(isDuplicateAdMobAppId('ca-app-pub-8422377062060454~6528217967'), false);
  assert.equal(isValidProductionAdMobAppId('ca-app-pub-8422377062060454~8374158812'), false);
  assert.equal(isValidProductionAdMobAppId('ca-app-pub-8422377062060454~3121832137'), false);
  assert.equal(DUPLICATE_OR_LEGACY_ADMOB_APP_IDS.length >= 2, true);

  // Dashboard mismatch metadata accurately flagged
  assert.equal(CANONICAL_ADMOB_DASHBOARD_INFO.PACKAGE_ID_MISMATCH, true);
  assert.equal(CANONICAL_ADMOB_DASHBOARD_INFO.CODEBASE_PACKAGE_ID, 'com.joyearn.rewards.learning');
  assert.equal(CANONICAL_ADMOB_DASHBOARD_INFO.DASHBOARD_PLAY_LISTING, 'joyearn.learner.app');
  assert.equal(CANONICAL_ADMOB_DASHBOARD_INFO.APP_ADS_TXT_PUBLISHER_MISMATCH, true);
  assert.equal(CANONICAL_ADMOB_DASHBOARD_INFO.DASHBOARD_PUBLISHER_ID, 'pub-8422377062060454');
  assert.equal(CANONICAL_ADMOB_DASHBOARD_INFO.APP_ADS_TXT_CURRENT_PUBLISHER_ID, 'pub-6394573678638730');

  const dupCheck = validateProductionAdMobConfig({
    ADMOB_APP_ID: 'ca-app-pub-8422377062060454~6528217967',
    BANNER_HOME_UNIT_ID: 'ca-app-pub-8422377062060454/1000000001',
    NATIVE_UNIT_ID: 'ca-app-pub-8422377062060454/1000000001',
    INTERSTITIAL_UNIT_ID: 'ca-app-pub-8422377062060454/1000000003',
    REWARDED_UNIT_ID: 'ca-app-pub-8422377062060454/1000000004',
    REWARDED_INTERSTITIAL_UNIT_ID: 'ca-app-pub-8422377062060454/1000000005',
    APP_OPEN_UNIT_ID: 'ca-app-pub-8422377062060454/1000000006',
  });
  assert.equal(dupCheck.configured, false);
  assert.ok(dupCheck.duplicates.length === 1);

  const validCheck = validateProductionAdMobConfig({
    ADMOB_APP_ID: 'ca-app-pub-8422377062060454~6528217967',
    BANNER_HOME_UNIT_ID: 'ca-app-pub-8422377062060454/1000000001',
    NATIVE_UNIT_ID: 'ca-app-pub-8422377062060454/1000000002',
    INTERSTITIAL_UNIT_ID: 'ca-app-pub-8422377062060454/1000000003',
    REWARDED_UNIT_ID: 'ca-app-pub-8422377062060454/1000000004',
    REWARDED_INTERSTITIAL_UNIT_ID: 'ca-app-pub-8422377062060454/1000000005',
    APP_OPEN_UNIT_ID: 'ca-app-pub-8422377062060454/1000000006',
  });
  assert.equal(validCheck.configured, true);
  console.log('PASS: 3 Validator enforces canonical App ID, rejects duplicates/test IDs, flags mismatches');

  // 4. Publisher ID preserved in app-ads.txt pending account ownership confirmation
  const appAds = fs.readFileSync(path.join(process.cwd(), 'public', 'app-ads.txt'), 'utf8');
  assert.ok(appAds.includes('google.com, pub-6394573678638730, DIRECT, f08c47fec0942fa0'));
  console.log('PASS: 4 Publisher ID preserved in public/app-ads.txt (mismatch flagged)');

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
  assert.ok(buildGradle.includes('ca-app-pub-8422377062060454~6528217967'));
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

  console.log('ALL ADMOB CLEAN REPLACEMENT & PERF CHECKS PASSED (9/9)');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

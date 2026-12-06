import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Mock minimal browser localStorage & navigator when running in Node tsx
const memoryStorage = new Map<string, string>();
const mockLocalStorage = {
  getItem: (k: string) => memoryStorage.get(k) ?? null,
  setItem: (k: string, v: string) => {
    memoryStorage.set(k, String(v));
  },
  removeItem: (k: string) => {
    memoryStorage.delete(k);
  },
  clear: () => memoryStorage.clear(),
};

if (typeof (globalThis as any).window === 'undefined') {
  (globalThis as any).window = globalThis;
}
if (typeof (globalThis as any).localStorage === 'undefined') {
  (globalThis as any).localStorage = mockLocalStorage;
}
if (typeof (globalThis as any).navigator === 'undefined') {
  (globalThis as any).navigator = { onLine: true, language: 'en-US', userAgent: 'node-test' };
}

import {
  ADS_ENABLED,
  ALL_AD_FORMATS,
  ADMOB_CONFIG,
  FULLSCREEN_AD_EXPIRATION_MS,
  APP_OPEN_EXPIRATION_MS,
  RETRY_BACKOFF_DELAYS_MS,
  RETRY_COOLDOWN_RESET_MS,
  MAX_RETRY_ATTEMPTS,
  adMobManager,
} from '../src/services/adMobService';
import { redactSensitiveText } from '../src/utils/safeLogger';
import {
  commitAtomicPointsTransaction,
  readLocalPointsVault,
} from '../src/services/pointsLedgerService';
import { DEFAULT_ADS_CONFIG, saveDynamicAdsConfig } from '../src/config/adsConfig';
import {
  showRealRewardedAd,
  maybeShowGameInterstitial,
  saveBlockBlastAdSettings,
} from '../src/services/blockBlastAdService';
import {
  showCannonRewardedAd,
  maybeShowCannonInterstitial,
} from '../src/services/cannonAdService';
import {
  showMessyRewardedAd,
  maybeShowMessyLevelInterstitial,
} from '../src/services/messyRoomAdService';

async function runTests() {
  console.log('Running JoyEarn Final AdMob Audit & Integrity Test Suite...');

  // 1. Default Ads Config & All 6 Ad Formats
  assert.equal(ADS_ENABLED, true, 'ADS_ENABLED default should be true');
  assert.equal(DEFAULT_ADS_CONFIG.ADS_ENABLED, true, 'DEFAULT_ADS_CONFIG.ADS_ENABLED must be true');
  assert.deepEqual(
    ALL_AD_FORMATS,
    ['banner', 'native', 'interstitial', 'rewarded', 'rewarded_interstitial', 'app_open'],
    'All 6 AdMob formats must be configured'
  );
  assert.ok(ADMOB_CONFIG.APP_OPEN_UNIT_ID.includes('ca-app-pub-'), 'App Open Unit ID configured');
  assert.ok(
    ADMOB_CONFIG.REWARDED_INTERSTITIAL_UNIT_ID.includes('ca-app-pub-'),
    'Rewarded Interstitial Unit ID configured'
  );

  // 2. Policy Compliance (Zero Cash-for-Ads)
  assert.equal(adMobManager.isRewardPolicyCompliant('in_app_hint'), true);
  assert.equal(adMobManager.isRewardPolicyCompliant('cosmetic_perk'), true);
  assert.equal(adMobManager.isRewardPolicyCompliant('withdrawable_points'), false);
  assert.equal(adMobManager.isRewardPolicyCompliant('cash'), false);

  // 3. Slot Expiration Invalidation (55m fullscreen vs 4h App Open)
  const baseTime = Date.now();
  adMobManager.markSlotLoaded('interstitial', baseTime);
  adMobManager.markSlotLoaded('app_open', baseTime);
  assert.equal(adMobManager.getSlotHealth(baseTime).interstitial.state, 'ready');
  assert.equal(adMobManager.getSlotHealth(baseTime).app_open.state, 'ready');

  const expiredAt60m = adMobManager.invalidateExpiredSlots(baseTime + FULLSCREEN_AD_EXPIRATION_MS + 1000);
  assert.ok(expiredAt60m.includes('interstitial'), 'Interstitial must expire after 55 minutes');
  assert.ok(!expiredAt60m.includes('app_open'), 'App Open must remain valid at 55 minutes (4h TTL)');

  const expiredAt4h = adMobManager.invalidateExpiredSlots(baseTime + APP_OPEN_EXPIRATION_MS + 1000);
  assert.ok(expiredAt4h.includes('app_open'), 'App Open must expire after 4 hours');

  // 4. Controlled Exponential Backoff Scheduler
  adMobManager.resetAllBackoffs();
  for (let i = 0; i < MAX_RETRY_ATTEMPTS; i++) {
    const delay = adMobManager.scheduleSlotRetry('rewarded', 'NO_FILL', `Attempt ${i + 1}`, baseTime);
    const minJittered = Math.round(RETRY_BACKOFF_DELAYS_MS[i] * 0.8);
    const maxJittered = Math.round(RETRY_BACKOFF_DELAYS_MS[i] * 1.2);
    assert.ok(
      delay !== null && delay >= minJittered && delay <= maxJittered,
      `Backoff step ${i + 1} (${delay}ms) must stay within +/-20% jitter band [${minJittered}, ${maxJittered}]`
    );
    assert.equal(adMobManager.getSlotHealth(baseTime).rewarded.state, 'backoff');
  }
  const capped = adMobManager.scheduleSlotRetry('rewarded', 'NO_FILL', 'Exhausted', baseTime);
  assert.equal(capped, null, 'Must stop retrying after MAX_RETRY_ATTEMPTS');
  assert.equal(adMobManager.getSlotHealth(baseTime).rewarded.state, 'unavailable');

  adMobManager.resetAllBackoffs();
  assert.equal(adMobManager.getSlotHealth(baseTime).rewarded.state, 'idle', 'Network reset recovers unavailable state');

  // 5. Reward Nonce Replay Blocking
  const nonce = `test_nonce_${Date.now()}`;
  assert.equal(adMobManager.isRewardNonceConsumed(nonce), false);
  assert.equal(
    adMobManager.consumeRewardNonce(nonce, {
      format: 'rewarded',
      placement: 'quiz_hint',
      perkType: 'in_app_hint',
      perkAmount: 1,
    }),
    true
  );
  assert.equal(adMobManager.isRewardNonceConsumed(nonce), true);
  assert.equal(adMobManager.consumeRewardNonce(nonce), false, 'Duplicate reward nonce must be rejected');

  // 6. Task Completion Monetization & Feature / Owner Exemptions
  saveDynamicAdsConfig({ adsEnabled: true, adAfterFeature: true, interstitialCooldownSeconds: 90 });
  assert.equal(
    adMobManager.onTaskCompletedMonetization('task_daily', 'joyearnlearner@gmail.com').shouldShowInterstitial,
    false,
    'New owner account must remain completely exempt from interstitials'
  );
  assert.equal(
    adMobManager.onTaskCompletedMonetization('task_daily', 'romeelajutt23@gmail.com').shouldShowInterstitial,
    true,
    'Previous owner email must no longer receive owner exemption'
  );
  assert.equal(
    adMobManager.shouldTriggerAdAfterFeature('wallet', 'learner@example.com'),
    false,
    'Wallet screen must never trigger interstitial ads'
  );
  assert.equal(
    adMobManager.shouldTriggerAdAfterFeature('camera', 'learner@example.com'),
    false,
    'Active camera capture must never be interrupted by ads'
  );
  assert.equal(
    adMobManager.onTaskCompletedMonetization('task_daily', 'learner@example.com').shouldShowInterstitial,
    true,
    'Verified task completion outside cooldown must be eligible'
  );

  // Recording interstitial enforces 90s cooldown
  adMobManager.recordInterstitialShown();
  const blockedByCooldown = adMobManager.onTaskCompletedMonetization('task_2', 'learner@example.com');
  assert.equal(blockedByCooldown.shouldShowInterstitial, false, 'Cooldown must prevent back-to-back interstitials');

  // 7. Honest Web Preview Rewarded Execution (zero fake rewards when native SDK missing)
  const webOutcome = await adMobManager.showNativeRewarded('quiz_hint_unlock', `web_${Date.now()}`, {
    format: 'rewarded',
  });
  assert.equal(
    webOutcome.status,
    'unavailable',
    'Browser preview without native AdMob SDK must not fabricate rewards'
  );

  // 8. Native Android WebView Bridge Integration across Games & Rewarded Interstitial
  const w = (globalThis as any).window;
  let bridgeInterstitialCalls = 0;
  let bridgeRewardedCalls = 0;
  w.AndroidAdMob = {
    showInterstitial: (cbName: string) => {
      bridgeInterstitialCalls++;
      w[cbName]({ shown: true, dismissed: true });
      return true;
    },
    showRewardedAd: (_unitId: string, _placement: string, cbName: string) => {
      bridgeRewardedCalls++;
      w[cbName]({ earned: true, perkType: 'in_app_hint', amount: 1 });
    },
    showRewardedInterstitialAd: (_placement: string, cbName: string) => {
      w[cbName]({ earned: true, perkType: 'in_app_perk', amount: 1 });
    },
  };

  // Clear cooldown for bridge test by resetting config cooldown temporarily
  saveDynamicAdsConfig({ adsEnabled: true, adAfterFeature: true, interstitialCooldownSeconds: 0, maxFullscreenAdsPerDay: 20 });
  saveBlockBlastAdSettings({ interstitialEnabled: true, interstitialEveryNGames: 2 });

  const bbInter = await maybeShowGameInterstitial(2, 'player@example.com');
  assert.equal(bbInter.shown, true, 'Block Blast interstitial must route through AndroidAdMob bridge');
  const cannonInter = await maybeShowCannonInterstitial(2, 'player@example.com');
  assert.equal(cannonInter.shown, true, 'Cannon Blast interstitial must route through AndroidAdMob bridge');
  const mrInter = await maybeShowMessyLevelInterstitial(2, 'player@example.com');
  assert.equal(mrInter.shown, true, 'Messy Room interstitial must route through AndroidAdMob bridge');
  assert.equal(bridgeInterstitialCalls, 3);

  const bbNonce = `bb_nonce_${Date.now()}`;
  const bbRew = await showRealRewardedAd({ placement: 'extra_space_rescue', adNonce: bbNonce });
  assert.equal(bbRew.status, 'reward_earned', 'Block Blast rewarded ad must succeed with verified bridge');
  const bbDup = await showRealRewardedAd({ placement: 'extra_space_rescue', adNonce: bbNonce });
  assert.equal(bbDup.status, 'duplicate_blocked', 'Block Blast duplicate nonce must be rejected');

  const cannonRew = await showCannonRewardedAd({
    placement: 'extra_balls',
    adNonce: `can_${Date.now()}`,
    saveSnapshot: {} as any,
  });
  assert.equal(cannonRew.status, 'reward_earned', 'Cannon Blast rewarded ad must succeed with bridge');

  const mrRew = await showMessyRewardedAd({
    placement: 'free_hint',
    adNonce: `mr_${Date.now()}`,
    profileSnapshot: {} as any,
  });
  assert.equal(mrRew.status, 'reward_earned', 'Messy Room rewarded ad must succeed with bridge');
  assert.equal(bridgeRewardedCalls, 3);

  const riRew = await adMobManager.showNativeRewarded('learn_page_bonus_hint', `ri_${Date.now()}`, {
    format: 'rewarded_interstitial',
    perkType: 'in_app_hint',
  });
  assert.equal(riRew.status, 'reward_earned', 'Rewarded Interstitial must succeed with bridge');

  delete w.AndroidAdMob;
  saveDynamicAdsConfig({ interstitialCooldownSeconds: 90 });

  // 9. Loaded, Clicks & Honest Zero-Fake Analytics Report
  adMobManager.recordAdClick('banner');
  const report = adMobManager.getAnalyticsReport();
  assert.equal(report.monthlyReportedRevenueUsd, 0, 'Revenue must remain $0.00 when Reporting API is unconnected');
  assert.ok(report.formats.interstitial.loaded >= 3, 'Loaded counter must increment on bridge match');
  assert.ok(report.formats.banner.clicks >= 1, 'Click counter must record actual banner clicks');
  for (const fmt of ALL_AD_FORMATS) {
    assert.ok(report.formats[fmt], `Analytics missing format ${fmt}`);
    assert.ok(report.slotHealth[fmt], `SlotHealth missing format ${fmt}`);
  }

  // 10. Verify LearnPage & LearnModal enforce 0 cash-for-ads
  const root = process.cwd();
  const learnPageSrc = fs.readFileSync(path.join(root, 'src/components/LearnPage.tsx'), 'utf8');
  const learnModalSrc = fs.readFileSync(path.join(root, 'src/components/LearnModal.tsx'), 'utf8');
  assert.ok(!learnPageSrc.includes('bonus || 50'), 'LearnPage must not award cash wallet points for watching ads');
  assert.ok(!learnPageSrc.includes('Double Points (2x)'), 'LearnPage must not promise 2x cash points for ads');
  assert.ok(!learnModalSrc.includes('Double Points (2x)'), 'LearnModal must not promise 2x cash points for ads');

  // 11. Android Native Project & Firestore Rules Structural Checks
  const mustExist = [
    'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnAdsController.java',
    'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnApplication.java',
    'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/AndroidAdMobBridge.java',
    'android-studio-project/app/src/main/res/layout/admob_native_card.xml',
  ];
  for (const rel of mustExist) {
    assert.ok(fs.existsSync(path.join(root, rel)), `Expected file missing: ${rel}`);
  }

  const gradleSrc = fs.readFileSync(path.join(root, 'android-studio-project/app/build.gradle'), 'utf8');
  assert.ok(gradleSrc.includes('ADMOB_APP_OPEN_UNIT_ID'), 'build.gradle must guard ADMOB_APP_OPEN_UNIT_ID in release');
  assert.ok(
    gradleSrc.includes('ADMOB_REWARDED_INTERSTITIAL_UNIT_ID'),
    'build.gradle must guard ADMOB_REWARDED_INTERSTITIAL_UNIT_ID in release'
  );

  const controllerSrc = fs.readFileSync(
    path.join(root, 'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnAdsController.java'),
    'utf8'
  );
  assert.ok(controllerSrc.includes('AppOpenAd.load'), 'JoyEarnAdsController must load AppOpenAd');
  assert.ok(controllerSrc.includes('RewardedInterstitialAd.load'), 'JoyEarnAdsController must load RewardedInterstitialAd');
  assert.ok(controllerSrc.includes('getCurrentOrientationAnchoredAdaptiveBannerAdSize'), 'Banner must use Adaptive size');
  assert.ok(controllerSrc.includes('consumedRewardNonces'), 'Native controller must enforce reward nonce deduplication');
  assert.ok(controllerSrc.includes('onAdClicked()'), 'Native controller must track onAdClicked telemetry');
  assert.ok(controllerSrc.includes('RETRY_TOKEN'), 'Native controller must cancel queued retries on network recovery');

  const manifestSrc = fs.readFileSync(
    path.join(root, 'android-studio-project/app/src/main/AndroidManifest.xml'),
    'utf8'
  );
  assert.ok(manifestSrc.includes('com.google.android.gms.permission.AD_ID'), 'AD_ID permission required for Android 13+');
  assert.ok(manifestSrc.includes('.JoyEarnApplication'), 'JoyEarnApplication must be registered in AndroidManifest');
  assert.ok(manifestSrc.includes('DELAY_APP_MEASUREMENT_INIT'), 'Consent delay meta-data must be declared');

  const rulesSrc = fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8');
  assert.ok(rulesSrc.includes('ad_reward_verifications/{txId}'), 'Firestore rules must lock ad_reward_verifications');
  assert.ok(
    rulesSrc.includes('request.resource.data.walletPointsDelta == 0') &&
      rulesSrc.includes('request.resource.data.cashValueUsd == 0') &&
      rulesSrc.includes('request.resource.data.sdkVerified == true') &&
      rulesSrc.includes("request.resource.data.perkType != 'eligible_reward_point'"),
    'Firestore rules must enforce 0 walletPointsDelta, $0 cash, sdkVerified == true, and forbid eligible_reward_point'
  );

  const mainActivitySrc = fs.readFileSync(
    path.join(root, 'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/MainActivity.java'),
    'utf8'
  );
  assert.ok(mainActivitySrc.includes('onNewIntent'), 'MainActivity must handle onNewIntent deep links');
  assert.ok(mainActivitySrc.includes('destroyAll()'), 'MainActivity must clean up AdMob controller onDestroy');
  assert.ok(gradleSrc.includes('VITE_${key}'), 'build.gradle must support VITE_ADMOB_* fallback alongside ADMOB_*');

  // 12. TWA referrer detection in getDeviceDiagnostics()
  (globalThis as any).document = { referrer: 'android-app://com.joyearn.rewards.learning' };
  const twaDiag = adMobManager.getDeviceDiagnostics();
  assert.equal(twaDiag.deviceBucket, 'android_twa', 'TWA launch referrer must be classified as android_twa');
  delete (globalThis as any).document;

  // 13. Exhausted Retry Cooldown Recovery (prevents permanent multi-day ad lockout)
  adMobManager.resetAllBackoffs();
  const t0 = Date.now();
  for (let i = 0; i < MAX_RETRY_ATTEMPTS; i++) {
    adMobManager.scheduleSlotRetry('interstitial', 'NO_FILL', `Cycle fail ${i + 1}`, t0);
  }
  const exhausted = adMobManager.scheduleSlotRetry('interstitial', 'NO_FILL', 'Lockout window', t0);
  assert.equal(exhausted, null);
  assert.equal(adMobManager.canAttemptLoad('interstitial', t0 + 10_000), false, 'Should wait during 5m cooldown');
  const recovered = adMobManager.recoverExhaustedSlots(t0 + RETRY_COOLDOWN_RESET_MS + 1000);
  assert.ok(recovered.includes('interstitial'), 'Exhausted slot must recover automatically after 5-minute cooldown');
  assert.equal(adMobManager.canAttemptLoad('interstitial', t0 + RETRY_COOLDOWN_RESET_MS + 1000), true);

  // 14. Explicit AdSlotState Transition Guard + Invalid Transition Prevention
  assert.equal(adMobManager.transitionSlotState('native', 'uninitialized'), true);
  assert.equal(
    adMobManager.transitionSlotState('native', 'showing', 'test-invalid'),
    false,
    'Must block invalid transition from uninitialized -> showing'
  );
  adMobManager.markSlotLoaded('native', t0);
  assert.equal(adMobManager.transitionSlotState('native', 'showing'), true);
  assert.equal(adMobManager.transitionSlotState('native', 'loading'), false, 'Single-flight: cannot load while showing');
  assert.equal(adMobManager.transitionSlotState('native', 'dismissed'), true);

  // 15. Web Preview Does NOT Poison Rewarded Slot into Exhausted Backoff
  adMobManager.resetAllBackoffs();
  for (let i = 0; i < 6; i++) {
    const res = await adMobManager.showNativeRewarded('wallet_card', `web_preview_${i}_${Date.now()}`);
    assert.equal(res.status, 'unavailable');
  }
  assert.notEqual(
    adMobManager.getSlotHealth().rewarded.state,
    'unavailable',
    'Browser preview clicks must not permanently exhaust rewarded retry slots'
  );

  // 16. Workflow Busy Suppression (camera, upload, wallet, checkout block App Open & Interstitial)
  adMobManager.clearAllWorkflowBusy();
  (adMobManager as any).lastFullscreenTimestamp = 0;
  (adMobManager as any).lastAppOpenTimestamp = 0;
  (adMobManager as any).lastInterstitialTimestamp = 0;
  saveDynamicAdsConfig({ adsEnabled: true, adAfterFeature: true, interstitialCooldownSeconds: 0, maxFullscreenAdsPerDay: 20 });
  for (const reason of ['camera', 'upload', 'wallet', 'checkout'] as const) {
    adMobManager.setWorkflowBusy(reason, true);
    assert.equal(adMobManager.canShowAppOpenAd('learner@example.com'), false, `App Open blocked during ${reason}`);
    assert.equal(adMobManager.canShowInterstitial('learner@example.com'), false, `Interstitial blocked during ${reason}`);
    adMobManager.setWorkflowBusy(reason, false);
  }
  assert.equal(adMobManager.canShowAppOpenAd('learner@example.com'), true);

  // 17. Consecutive Interstitial Reload, Show Error Propagation, & Rewarded + Wallet Security Matrix
  let preloadCalls = 0;
  let simInterstitialStep = 0;
  let simRewardMode: 'earn' | 'dismiss_early' | 'show_error' = 'earn';
  w.AndroidAdMob = {
    preloadAll: () => {
      preloadCalls++;
    },
    getDiagnosticsJson: () => JSON.stringify({ sdkInitialized: true, interstitialReady: true, rewardedReady: true }),
    showInterstitial: (cbName: string) => {
      simInterstitialStep++;
      if (simInterstitialStep === 1) {
        w[cbName]({ shown: true, dismissed: true });
      } else if (simInterstitialStep === 2) {
        w[cbName]({ shown: false, showError: true, errorCode: '3', errorDomain: 'com.google.android.gms.ads', error: 'Ad display failed' });
      } else {
        w[cbName]({ shown: true, dismissed: true });
      }
    },
    showRewardedAd: (_unitId: string, placement: string, cbName: string) => {
      if (simRewardMode === 'earn') {
        w[cbName]({ earned: true, perkType: 'in_app_perk', amount: 1, txId: `sim_tx_${placement}` });
      } else if (simRewardMode === 'show_error') {
        w[cbName]({ earned: false, showError: true, errorCode: '0', errorDomain: 'com.google.android.gms.ads', error: 'Internal show failure' });
      } else {
        w[cbName]({ earned: false });
      }
    },
  };

  // Interstitial 1st show -> preload triggered -> show error -> 2nd consecutive show succeeds
  const preCountBefore = preloadCalls;
  const inter1 = await adMobManager.showNativeInterstitial('learner@example.com');
  assert.equal(inter1.shown, true);
  assert.ok(preloadCalls > preCountBefore, 'Must trigger post-dismissal preloadAll');

  const interErr = await adMobManager.showNativeInterstitial('learner@example.com');
  assert.equal(interErr.shown, false);
  adMobManager.resetAllBackoffs();

  const inter2 = await adMobManager.showNativeInterstitial('learner@example.com');
  assert.equal(inter2.shown, true, 'Second consecutive interstitial must load & show cleanly after recovery');

  // Rewarded + Wallet Ledger Matrix
  const uid = 'local';
  const beforeVault = readLocalPointsVault(uid);
  const startEligible = beforeVault.eligiblePoints;

  // (a) Early dismissal => 0 points
  simRewardMode = 'dismiss_early';
  const earlyRes = await adMobManager.showNativeRewarded('wallet_early', `nonce_early_${Date.now()}`, { userUid: uid });
  assert.equal(earlyRes.status, 'dismissed_no_reward');
  const rejectedEarly = await commitAtomicPointsTransaction({
    uid,
    txId: `tx_early_${Date.now()}`,
    pointsDelta: 1,
    reason: 'Early dismiss test',
    activityRef: 'admob_rewarded_ad',
    category: 'verified_rewarded_ad',
    sdkVerified: false,
    adStatus: 'dismissed_no_reward',
    adFormat: 'rewarded',
  });
  assert.equal(rejectedEarly.status, 'rejected', 'Early dismissal must award 0 wallet points');

  // (b) Show error => 0 points
  simRewardMode = 'show_error';
  const errRew = await adMobManager.showNativeRewarded('wallet_err', `nonce_err_${Date.now()}`, { userUid: uid });
  assert.equal(errRew.status, 'unavailable');

  // (c) Valid completed Rewarded Ad => non-cash perk audit ONLY (0 wallet/eligible points added)
  simRewardMode = 'earn';
  const validNonce = `nonce_ok_${Date.now()}`;
  const okRew = await adMobManager.showNativeRewarded('wallet_ok', validNonce, {
    userUid: uid,
    perkType: 'in_app_perk',
  });
  assert.equal(okRew.status, 'reward_earned');
  assert.equal(okRew.perkType, 'in_app_perk');

  const commit1 = await commitAtomicPointsTransaction({
    uid,
    txId: okRew.txId!,
    pointsDelta: 1,
    reason: 'Attempted Ad Wallet Point Mint',
    activityRef: 'admob_rewarded_ad',
    category: 'verified_rewarded_ad',
    sdkVerified: true,
    adStatus: 'reward_earned',
    adFormat: 'rewarded',
  });
  assert.equal(commit1.status, 'rejected', 'Direct wallet point minting from rewarded ads must be rejected');
  assert.equal(readLocalPointsVault(uid).eligiblePoints, startEligible, 'Rewarded ads must grant 0 eligible points');

  // (e) Tampered delta (100) => rejected
  const tamperedDelta = await commitAtomicPointsTransaction({
    uid,
    txId: `tx_tamper_${Date.now()}`,
    pointsDelta: 100,
    reason: 'Tampered bonus',
    activityRef: 'admob_rewarded_ad',
    category: 'verified_rewarded_ad',
    sdkVerified: true,
    adStatus: 'reward_earned',
    adFormat: 'rewarded',
  });
  assert.equal(tamperedDelta.status, 'rejected', 'Ad delta > 0 must be rejected');

  delete w.AndroidAdMob;

  // 18. Structured Redacted Diagnostic Logs (zero PII/tokens/secrets)
  const diagReport = adMobManager.getAnalyticsReport();
  assert.equal(diagReport.appVersion, '1.2.1');
  assert.ok(diagReport.recentErrors.length > 0, 'Recent errors must retain structured failure telemetry');
  assert.ok(diagReport.recentErrors[0].errorDomain, 'Error entries must record errorDomain');
  assert.ok(diagReport.recentErrors[0].timestamp, 'Error entries must record timestamp');
  const redactedSample = redactSensitiveText(
    'Failed for user@example.com with Bearer secret_abc_123 on ca-app-pub-1234567890123456/9876543210'
  );
  assert.ok(!redactedSample.includes('user@example.com'));
  assert.ok(!redactedSample.includes('secret_abc_123'));
  assert.ok(!redactedSample.includes('9876543210'));

  // 19. Additional Android Native Lifecycle & State Machine Integrity Checks
  assert.ok(controllerSrc.includes('enum AdLifecycleState'), 'JoyEarnAdsController must define AdLifecycleState');
  assert.ok(controllerSrc.includes('RETRY_COOLDOWN_RESET_MS'), 'JoyEarnAdsController must reset exhausted retries after cooldown');
  assert.ok(controllerSrc.includes('pauseBanners()') && controllerSrc.includes('resumeBanners()') && controllerSrc.includes('destroyBanner()'), 'JoyEarnAdsController must manage Banner lifecycle');
  assert.ok(controllerSrc.includes('isSdkInitialized.get()'), 'JoyEarnAdsController must gate preloads on SDK initialization');
  assert.ok(controllerSrc.includes('lastAdErrorDomain') && controllerSrc.includes('lastAdErrorTimestamp'), 'JoyEarnAdsController diagnostics must include errorDomain and errorTimestamp');

  const bridgeSrc = fs.readFileSync(
    path.join(root, 'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/AndroidAdMobBridge.java'),
    'utf8'
  );
  assert.ok(bridgeSrc.includes('onAdFailedToShow'), 'AndroidAdMobBridge must propagate show errors cleanly');
  assert.ok(bridgeSrc.includes('settled'), 'AndroidAdMobBridge must settle rewarded callbacks after full-screen close');
  assert.ok(mainActivitySrc.includes('onPause()') && mainActivitySrc.includes('pauseBanners()'), 'MainActivity must pause banners onPause');

  // 20. Per-Format Cap Isolation (35 Rewarded Ads NEVER block Interstitial or App Open)
  memoryStorage.clear();
  adMobManager.resetAllBackoffs();
  adMobManager.clearAllWorkflowBusy();
  saveDynamicAdsConfig({
    adsEnabled: true,
    adAfterFeature: true,
    interstitialCooldownSeconds: 45,
    maxFullscreenAdsPerDay: 30,
    maxRewardedAdsPerDay: 50,
    appOpenCooldownSeconds: 300,
  });
  (adMobManager as any).lastInterstitialTimestamp = 0;
  (adMobManager as any).lastAppOpenTimestamp = 0;
  (adMobManager as any).lastFullscreenTimestamp = 0;
  for (let i = 0; i < 35; i++) {
    adMobManager.recordRewardedShown();
  }
  assert.equal(adMobManager.getTodayRewardedCount(), 35);
  assert.equal(adMobManager.getTodayInterstitialCount(), 0, 'Rewarded Ads must NOT consume Interstitial daily count');
  assert.equal(adMobManager.canShowRewardedAd(), true, 'Rewarded daily cap of 50 must still allow ads at 35');
  // Simulate 11s elapsed beyond ANTI_STACK_GAP_MS
  (adMobManager as any).lastFullscreenTimestamp = Date.now() - 11_000;
  assert.equal(
    adMobManager.canShowInterstitial('learner@example.com'),
    true,
    '35 Rewarded Ads must NOT block eligible Interstitial once 10s anti-stack gap clears'
  );
  assert.equal(
    adMobManager.canShowAppOpenAd('learner@example.com'),
    true,
    '35 Rewarded Ads must NOT block App Open Ad once 10s anti-stack gap clears'
  );

  // 21. Bridge Coverage for App Open, Banner Sync, and Native Ad Assets + UI Placements
  let appOpenCalls = 0;
  let bannerShowCalls = 0;
  let bannerHideCalls = 0;
  let nativeAssetCalls = 0;
  w.AndroidAdMob = {
    showAppOpenAd: (cbName: string) => {
      appOpenCalls++;
      w[cbName]({ shown: true });
      return true;
    },
    showBanner: (_placement: string) => {
      bannerShowCalls++;
    },
    hideBanner: () => {
      bannerHideCalls++;
    },
    requestNativeAd: (cbName: string) => {
      nativeAssetCalls++;
      w[cbName]({
        loaded: true,
        headline: 'Verified Study Partner',
        body: 'Free family learning resources.',
        advertiser: 'JoyEarn Partner',
        callToAction: 'Learn More',
      });
    },
  };

  const aoOutcome = await adMobManager.showNativeAppOpen('learner@example.com');
  assert.equal(aoOutcome.shown, true, 'App Open bridge helper must deliver and settle cleanly');
  assert.equal(appOpenCalls, 1);
  assert.equal(adMobManager.syncNativeBannerSlot(true, 'wallet'), true);
  assert.equal(adMobManager.syncNativeBannerSlot(false, 'wallet'), true);
  assert.equal(bannerShowCalls, 1);
  assert.equal(bannerHideCalls, 1);
  const nativeRes = await adMobManager.requestNativeAdAsset();
  assert.equal(nativeRes.loaded, true);
  assert.equal(nativeRes.headline, 'Verified Study Partner');
  assert.equal(nativeAssetCalls, 1);
  delete w.AndroidAdMob;

  // Verify UI component ad placements & Rewarded Interstitial disclosure & 5s Wallet debounce
  const adBannerSrc = fs.readFileSync(path.join(root, 'src/components/AdBannerSlot.tsx'), 'utf8');
  const rewModalSrc = fs.readFileSync(path.join(root, 'src/components/AdMobRewardedModal.tsx'), 'utf8');
  const walletPageSrc = fs.readFileSync(path.join(root, 'src/components/WalletPage.tsx'), 'utf8');
  const walletModalSrc = fs.readFileSync(path.join(root, 'src/components/WalletModal.tsx'), 'utf8');
  const watchPageSrc = fs.readFileSync(path.join(root, 'src/components/WatchPage.tsx'), 'utf8');
  const tasksPageSrc = fs.readFileSync(path.join(root, 'src/components/TasksPage.tsx'), 'utf8');
  const appTsxSrc = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');

  assert.ok(adBannerSrc.includes('registerBannerMount') && adBannerSrc.includes('requestNativeAdAsset'));
  assert.ok(rewModalSrc.includes('Accept & Watch Ad') && rewModalSrc.includes('Decline'));
  assert.ok(!rewModalSrc.includes('1 verified AdMob Rewarded Ad = 1 point'));
  assert.ok(!walletPageSrc.includes('1 verified ad = 1 point') && !walletPageSrc.includes('Ad-funded rewards'));
  assert.ok(!walletModalSrc.includes('1 verified ad = 1 point') && !walletModalSrc.includes('Ad-funded rewards'));
  assert.ok(watchPageSrc.includes('placement="vlogs"') && watchPageSrc.includes('native_card'));
  assert.ok(learnPageSrc.includes('placement="learn"') && learnPageSrc.includes('native_card'));
  assert.ok(!tasksPageSrc.includes('onOpenRewardedAd') && !tasksPageSrc.includes('Watch Ad (+1 Pt)'));
  assert.ok(appTsxSrc.includes('placement="home"') && !appTsxSrc.includes('showTasksRewardedModal'));

  // 22. Android Native Pending-Show Wait Queues, Cold-Start App Open, Banner/Native Recovery & Embedded WebView Host
  assert.ok(controllerSrc.includes('PendingInterstitialRequest') && controllerSrc.includes('PendingPerkRequest'));
  assert.ok(controllerSrc.includes('INITIAL_APP_OPEN_WINDOW_MS') && controllerSrc.includes('onLaunchActivityCreated'));
  assert.ok(controllerSrc.includes('reloadActiveBannerIfNeeded') && controllerSrc.includes('reloadActiveNativeIfNeeded'));
  const appJavaSrc = fs.readFileSync(
    path.join(root, 'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnApplication.java'),
    'utf8'
  );
  assert.ok(!appJavaSrc.includes('hasCompletedInitialLaunch'), 'JoyEarnApplication must not double-skip initial App Open');
  assert.ok(bridgeSrc.includes('showAppOpenAd') && bridgeSrc.includes('showBanner') && bridgeSrc.includes('requestNativeAd'));
  assert.ok(
    fs.existsSync(
      path.join(root, 'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnWebViewActivity.java')
    ),
    'JoyEarnWebViewActivity must exist'
  );
  assert.ok(
    fs.existsSync(
      path.join(root, 'android-studio-project/app/src/main/res/layout/activity_joyearn_webview.xml')
    ),
    'activity_joyearn_webview.xml layout must exist'
  );
  assert.ok(manifestSrc.includes('.JoyEarnWebViewActivity'), 'AndroidManifest must register JoyEarnWebViewActivity');

  // 23. Zero-Ads / Low-Ads Root-Cause Repairs Verification
  assert.ok(
    mainActivitySrc.includes('extends JoyEarnWebViewActivity') && !mainActivitySrc.includes('LauncherActivity'),
    'MainActivity must extend JoyEarnWebViewActivity instead of Chrome TWA LauncherActivity'
  );
  assert.ok(
    controllerSrc.includes('retryConsentIfNeeded') &&
      controllerSrc.includes('openAdInspector') &&
      controllerSrc.includes('recordResponseInfo') &&
      controllerSrc.includes('nativeLoadedAtMs') &&
      controllerSrc.includes('settlePendingNativeCallbacks'),
    'JoyEarnAdsController must include UMP retry recovery, Ad Inspector, Mediation ResponseInfo telemetry, and Native TTL/callback settling'
  );
  assert.ok(
    bridgeSrc.includes('openAdInspector') && bridgeSrc.includes('retryConsentAndPreload'),
    'AndroidAdMobBridge must expose openAdInspector and retryConsentAndPreload'
  );
  const webViewActivitySrc = fs.readFileSync(
    path.join(root, 'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnWebViewActivity.java'),
    'utf8'
  );
  assert.ok(
    webViewActivitySrc.includes('CookieManager') &&
      webViewActivitySrc.includes('https://appassets.androidplatform.net/index.html') &&
      webViewActivitySrc.includes('attachBannerWhenContainerReady'),
    'JoyEarnWebViewActivity must configure CookieManager, offline asset fallback, and post-layout banner sizing'
  );

  // Reference-counted banner mount lifecycle
  let refShowCount = 0;
  let refHideCount = 0;
  let inspectorOpened = false;
  let consentRetryCalled = false;
  w.AndroidAdMob = {
    showBanner: () => {
      refShowCount++;
    },
    hideBanner: () => {
      refHideCount++;
    },
    retryConsentAndPreload: () => {
      consentRetryCalled = true;
    },
    openAdInspector: (cbName: string) => {
      inspectorOpened = true;
      w[cbName]({ opened: true });
    },
  };
  adMobManager.registerBannerMount('home_slot', 'home');
  adMobManager.registerBannerMount('ludo_slot', 'games');
  assert.equal(adMobManager.getActiveBannerMountCount(), 2);
  adMobManager.unregisterBannerMount('ludo_slot', 'games');
  assert.equal(adMobManager.getActiveBannerMountCount(), 1);
  assert.equal(refHideCount, 0, 'Unmounting child modal banner must NOT hide active home banner');
  adMobManager.unregisterBannerMount('home_slot', 'home');
  assert.equal(adMobManager.getActiveBannerMountCount(), 0);
  assert.equal(refHideCount, 1, 'Unmounting last banner slot must hide native banner');
  assert.ok(refShowCount >= 2);
  assert.equal(adMobManager.retryNativeConsentAndPreload(), true);
  assert.equal(consentRetryCalled, true);
  const inspectorRes = await adMobManager.openNativeAdInspector();
  assert.equal(inspectorRes.opened, true);
  assert.equal(inspectorOpened, true);
  delete w.AndroidAdMob;

  // Component placements & error/auth fixes
  const interModalSrc = fs.readFileSync(path.join(root, 'src/components/AdMobInterstitialModal.tsx'), 'utf8');
  const miniGamesSrc = fs.readFileSync(path.join(root, 'src/components/MiniGames.tsx'), 'utf8');
  const ludoSrc = fs.readFileSync(path.join(root, 'src/components/LudoGame.tsx'), 'utf8');
  const missionsSrc = fs.readFileSync(path.join(root, 'src/components/DailyMissionsModal.tsx'), 'utf8');
  const googleAuthSrc = fs.readFileSync(path.join(root, 'src/services/googleAuth.ts'), 'utf8');

  assert.ok(interModalSrc.includes('nativeHandled'), 'AdMobInterstitialModal must respect nativeHandled without double-logging fake preview error');
  assert.ok(miniGamesSrc.includes('placement="games"') && miniGamesSrc.includes('showNativeInterstitial'));
  assert.ok(ludoSrc.includes('placement="games"') && ludoSrc.includes('showNativeInterstitial'));
  assert.ok(learnPageSrc.includes('onQuizCompleted') && learnPageSrc.includes('showNativeInterstitial'));
  assert.ok(watchPageSrc.includes("shouldTriggerAdAfterFeature('watch'") && watchPageSrc.includes('showNativeInterstitial'));
  assert.ok(missionsSrc.includes('onTaskCompletedMonetization') && missionsSrc.includes('placement="tasks"'));
  assert.ok(googleAuthSrc.includes('auth/operation-not-supported-in-this-environment'));
  assert.ok(fs.existsSync(path.join(root, 'public/app-ads.txt')), 'public/app-ads.txt template must exist');

  // 24. Emergency Ads Restoration & Unwanted Popup Removal Invariants
  assert.ok(
    bridgeSrc.includes('appassets.androidplatform.net') &&
      bridgeSrc.includes('.pages.dev') &&
      bridgeSrc.includes('.web.app') &&
      bridgeSrc.includes('.firebaseapp.com') &&
      bridgeSrc.includes('preloadAllAds') &&
      bridgeSrc.includes('showBannerAd') &&
      bridgeSrc.includes('hideBannerAd'),
    'AndroidAdMobBridge must trust offline assets + Pages/Firebase hosts and provide legacy bridge aliases'
  );
  assert.ok(
    webViewActivitySrc.includes('registerBannerHost') &&
      webViewActivitySrc.includes('.pages.dev') &&
      webViewActivitySrc.includes('onReceivedHttpError') &&
      controllerSrc.includes('consentFlowActive') &&
      controllerSrc.includes('public void onNetworkAvailable(@NonNull Context appContext) {\n        final Context safeAppContext = appContext.getApplicationContext();\n        mainHandler.post(() -> {'),
    'JoyEarnWebViewActivity and JoyEarnAdsController must register banner host early, handle HTTP fallbacks, deduplicate UMP consent, and run network recovery on mainHandler'
  );
  const tutorialSrc = fs.readFileSync(path.join(root, 'src/components/FirstTimeTutorialOverlay.tsx'), 'utf8');
  const adMobSvcSrc = fs.readFileSync(path.join(root, 'src/services/adMobService.ts'), 'utf8');
  assert.ok(!tutorialSrc.includes('setTimeout'), 'FirstTimeTutorialOverlay must not auto-open on timer');
  assert.ok(
    appTsxSrc.includes('evaluation.shouldPromptModal && evaluation.isMandatory'),
    'App.tsx must not auto-open optional app-update modals on launch or resume'
  );
  assert.ok(!adMobSvcSrc.includes('(${errCode}: ${errMsg})'), 'adMobService must not expose raw errorCode/errorMsg strings to players');

  adMobManager.resetAllBackoffs();
  saveDynamicAdsConfig({ interstitialCooldownSeconds: 45 });
  console.log('ALL JOYEARN FINAL ADMOB AUDIT & ANDROID INTEGRITY TESTS PASSED');
}

void runTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });

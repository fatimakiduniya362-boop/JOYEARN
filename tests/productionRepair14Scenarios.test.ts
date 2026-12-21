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
  adMobManager,
  computeJitteredBackoffMs,
  RETRY_BACKOFF_DELAYS_MS,
  MAX_RETRY_ATTEMPTS,
  FULLSCREEN_AD_EXPIRATION_MS,
  APP_OPEN_EXPIRATION_MS,
} from '../src/services/adMobService';
import { saveDynamicAdsConfig } from '../src/config/adsConfig';
import {
  ELIGIBLE_POINTS_PER_REWARDED_AD,
  MIN_POINTS_PER_DOLLAR,
  WELCOME_BONUS_POINTS,
  eligiblePointsToUsd,
} from '../src/config/paymentConfig';
import {
  evaluateDollarConversion,
  commitVerifiedRewardedAdPoint,
  commitActivityXp,
  recordEligibleActivityPoint,
  commitAtomicPointsTransaction,
  readLocalPointsVault,
  saveLocalPointsVault,
} from '../src/services/pointsLedgerService';
import { validateSelectedMediaFile } from '../src/services/cameraPermissionService';
import { redactSensitiveText, sanitizeLogMeta, safeLog } from '../src/utils/safeLogger';

async function run14Scenarios() {
  console.log('Running JoyEarn 14-Scenario Production Repair Verification Suite...');
  const root = process.cwd();
  memoryStorage.clear();
  adMobManager.clearAllWorkflowBusy();
  adMobManager.resetAllBackoffs();

  // Scenario 1: Adaptive Anchored Banner Layout & Bridge Support
  const bannerSlotSrc = fs.readFileSync(path.join(root, 'src/components/AdBannerSlot.tsx'), 'utf8');
  const adsControllerSrc = fs.readFileSync(
    path.join(root, 'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnAdsController.java'),
    'utf8'
  );
  assert.ok(bannerSlotSrc.includes('min-h-['), 'AdBannerSlot must reserve fixed banner container height to prevent layout jump');
  assert.ok(
    adsControllerSrc.includes('getCurrentOrientationAnchoredAdaptiveBannerAdSize'),
    'JoyEarnAdsController must size banners dynamically using anchored adaptive banner size'
  );

  // Scenario 2: App Open Ad Gating (Owner Exemption, Workflow Busy, 4h Expiration)
  saveDynamicAdsConfig({ adsEnabled: true, adAfterFeature: true, interstitialCooldownSeconds: 0 });
  assert.equal(adMobManager.canShowAppOpenAd('learner@example.com'), true, 'App Open Ad allowed when idle and online');
  assert.equal(adMobManager.canShowAppOpenAd('joyearnlearner@gmail.com'), false, 'New owner email must be exempt from App Open Ad');
  assert.equal(adMobManager.canShowAppOpenAd('romeelajutt23@gmail.com'), true, 'Old owner email must no longer have App Open Ad exemption');
  adMobManager.setWorkflowBusy('camera', true);
  assert.equal(adMobManager.canShowAppOpenAd('learner@example.com'), false, 'App Open Ad must be suppressed while camera is busy');
  adMobManager.clearAllWorkflowBusy();

  const t0 = Date.now();
  adMobManager.markSlotLoaded('app_open', t0);
  assert.deepEqual(adMobManager.invalidateExpiredSlots(t0 + FULLSCREEN_AD_EXPIRATION_MS + 1000).includes('app_open'), false);
  assert.equal(adMobManager.invalidateExpiredSlots(t0 + APP_OPEN_EXPIRATION_MS + 1000).includes('app_open'), true);

  // Scenario 3: Interstitial Cooldown, Workflow Busy Gating & 55m Expiration
  adMobManager.markSlotLoaded('interstitial', t0);
  assert.equal(adMobManager.invalidateExpiredSlots(t0 + FULLSCREEN_AD_EXPIRATION_MS + 1000).includes('interstitial'), true);
  assert.equal(adMobManager.canShowInterstitial('learner@example.com'), true);
  adMobManager.recordInterstitialShown();
  saveDynamicAdsConfig({ adsEnabled: true, adAfterFeature: true, interstitialCooldownSeconds: 90 });
  assert.equal(adMobManager.canShowInterstitial('learner@example.com'), false, 'Cooldown must block immediate repeat interstitial');

  // Scenario 4: Completed SDK-Verified Rewarded Ad Unlocks Non-Cash Perk ONLY (0 Wallet Points, $0 Cash)
  const w = (globalThis as any).window;
  w.AndroidAdMob = {
    showRewardedAd: (_unitId: string, _placement: string, cbName: string) => {
      w[cbName]({ earned: true, perkType: 'in_app_perk', amount: 1 });
    },
  };
  const adNonce1 = `rew_verify_${Date.now()}`;
  const sdkRes = await adMobManager.showNativeRewarded('block_blast_extra_space_rescue', adNonce1, {
    format: 'rewarded',
    perkType: 'in_app_perk',
  });
  assert.equal(sdkRes.status, 'reward_earned');
  assert.equal(sdkRes.sdkVerified, true);
  assert.equal(adMobManager.isRewardPolicyCompliant('withdrawable_points'), false);
  assert.equal(adMobManager.isRewardPolicyCompliant('cash'), false);

  const localUid = 'local';
  const commit1 = await commitVerifiedRewardedAdPoint({
    uid: localUid,
    txId: adNonce1,
    adFormat: 'rewarded',
    placement: 'block_blast_extra_space_rescue',
    sdkVerified: true,
    adStatus: 'reward_earned',
  });
  assert.equal(commit1.status, 'committed');
  assert.equal(commit1.eligiblePoints, 0);
  assert.equal(commit1.balance, 0);
  assert.equal(commit1.convertedDollarBalance, 0);
  assert.equal(ELIGIBLE_POINTS_PER_REWARDED_AD, 0);

  // Scenario 5: Dismissed / Unavailable / Unverified Rewarded Ad Grants 0 Points & Rejects Audit
  w.AndroidAdMob = {
    showRewardedAd: (_unitId: string, _placement: string, cbName: string) => {
      w[cbName]({ earned: false });
    },
  };
  const dismissedOutcome = await adMobManager.showNativeRewarded('block_blast_extra_space_rescue', `dismiss_${Date.now()}`);
  assert.equal(dismissedOutcome.status, 'dismissed_no_reward');
  delete w.AndroidAdMob;

  const rejectedDismiss = await commitVerifiedRewardedAdPoint({
    uid: localUid,
    txId: `rej_dis_${Date.now()}`,
    adFormat: 'rewarded',
    placement: 'block_blast_extra_space_rescue',
    sdkVerified: false,
    adStatus: 'dismissed_no_reward',
  });
  const rejectedUnverified = await commitVerifiedRewardedAdPoint({
    uid: localUid,
    txId: `rej_unv_${Date.now()}`,
    adFormat: 'rewarded',
    placement: 'block_blast_extra_space_rescue',
    sdkVerified: false,
    adStatus: 'reward_earned',
  });
  assert.equal(rejectedDismiss.status, 'rejected');
  assert.equal(rejectedUnverified.status, 'rejected');
  assert.equal(readLocalPointsVault(localUid).eligiblePoints, 0, 'Rejected claims must never change eligiblePoints');

  // Scenario 6: Duplicate Rewarded Ad Transaction / Replay Blocked
  const dupCommit = await commitVerifiedRewardedAdPoint({
    uid: localUid,
    txId: adNonce1,
    adFormat: 'rewarded',
    placement: 'block_blast_extra_space_rescue',
    sdkVerified: true,
    adStatus: 'reward_earned',
  });
  assert.equal(dupCommit.status, 'duplicate');
  const dupAdOutcome = await adMobManager.showNativeRewarded('block_blast_extra_space_rescue', adNonce1);
  assert.equal(dupAdOutcome.status, 'duplicate_blocked');
  assert.equal(readLocalPointsVault(localUid).eligiblePoints, 0, 'Duplicate txId must never double-credit');

  // Scenario 7: Exact Conversion Thresholds (9,999=$0; 10k=$1; 20k=$2; 50k=$5; 100k=$10)
  assert.equal(MIN_POINTS_PER_DOLLAR, 10000);
  assert.equal(eligiblePointsToUsd(9999), 0);
  assert.equal(eligiblePointsToUsd(10000), 1);
  assert.equal(eligiblePointsToUsd(20000), 2);
  assert.equal(eligiblePointsToUsd(50000), 5);
  assert.equal(eligiblePointsToUsd(100000), 10);
  assert.deepEqual(evaluateDollarConversion(9999), {
    dollarsEarned: 0,
    remainingPoints: 9999,
    pointsConverted: 0,
    thresholdUsed: 10000,
  });
  assert.deepEqual(evaluateDollarConversion(10000), {
    dollarsEarned: 1,
    remainingPoints: 0,
    pointsConverted: 10000,
    thresholdUsed: 10000,
  });

  // Preserve pre-existing saved eligible points & converted dollar balance (9,999 stays 9,999; 10,000=$1 preserved; ads add 0 pts / $0)
  const vault9999 = readLocalPointsVault(localUid);
  vault9999.eligiblePoints = 9999;
  vault9999.totalEligiblePointsEarned = 9999;
  vault9999.points = 9999;
  vault9999.totalEarned = 9999;
  vault9999.convertedDollarBalance = 0;
  vault9999.approvedBalanceUSD = 0;
  saveLocalPointsVault(localUid, vault9999);

  const commitAdAt9999 = await commitVerifiedRewardedAdPoint({
    uid: localUid,
    txId: `rew_10000_${Date.now()}`,
    adFormat: 'rewarded',
    placement: 'cannon_extra_balls',
    sdkVerified: true,
    adStatus: 'reward_earned',
  });
  assert.equal(commitAdAt9999.status, 'committed');
  assert.equal(commitAdAt9999.eligiblePoints, 9999);
  assert.equal(commitAdAt9999.convertedDollarBalance, 0);
  assert.equal(commitAdAt9999.dollarsConvertedNow, 0);

  // Scenario 8: Dollar Balance Never Increases Without Valid Saved Eligible Points
  const vaultExistingDollar = readLocalPointsVault(localUid);
  vaultExistingDollar.totalEligiblePointsEarned = 10000;
  vaultExistingDollar.eligiblePoints = 0;
  vaultExistingDollar.convertedDollarBalance = 1;
  vaultExistingDollar.approvedBalanceUSD = 1;
  saveLocalPointsVault(localUid, vaultExistingDollar);
  const preXpVault = readLocalPointsVault(localUid);
  assert.equal(preXpVault.convertedDollarBalance, 1);

  const quizXp = await commitActivityXp({
    uid: localUid,
    txId: `xp_quiz_${Date.now()}`,
    xpDelta: 500,
    reason: 'Completed Quiz',
    activityRef: 'quiz_unit_1',
  });
  const gameXp = await commitActivityXp({
    uid: localUid,
    txId: `xp_game_${Date.now()}`,
    xpDelta: 1200,
    reason: 'Block Blast Score',
    activityRef: 'block_blast_game',
  });
  const wheelXp = await commitActivityXp({
    uid: localUid,
    txId: `xp_wheel_${Date.now()}`,
    xpDelta: 250,
    reason: 'Lucky Wheel XP',
    activityRef: 'lucky_wheel_xp',
  });
  assert.equal(quizXp.status, 'committed');
  assert.equal(gameXp.status, 'committed');
  assert.equal(wheelXp.status, 'committed');

  const postXpVault = readLocalPointsVault(localUid);
  assert.equal(postXpVault.activityXp, 1950);
  assert.equal(postXpVault.eligiblePoints, 0, 'Non-ad Activity XP must never add eligiblePoints');
  assert.equal(postXpVault.totalEligiblePointsEarned, 10000);
  assert.equal(postXpVault.convertedDollarBalance, 1, 'Non-ad Activity XP must never raise dollar balance');

  // Tamper guard: forged convertedDollarBalance > floor(totalEligiblePointsEarned / 10000) gets clamped while preserving $1.00
  saveLocalPointsVault(localUid, {
    ...postXpVault,
    convertedDollarBalance: 999,
    approvedBalanceUSD: 999,
  });
  const clampedVault = readLocalPointsVault(localUid);
  assert.equal(clampedVault.convertedDollarBalance, 1, 'Forged USD balance must be clamped to valid converted total');

  // Scenario 9: Unverified / Auto-Bonus / Legacy Eligible Activity Grants Rejected
  assert.equal(WELCOME_BONUS_POINTS, 0);
  const nonAdEligible = await recordEligibleActivityPoint({
    uid: localUid,
    txId: `legacy_elig_${Date.now()}`,
    reason: 'Quiz Attempt',
    activityRef: 'quiz_complete',
  });
  const autoWelcome = await commitAtomicPointsTransaction({
    uid: localUid,
    txId: `welcome_${Date.now()}`,
    pointsDelta: 50,
    reason: 'Welcome Bonus',
    activityRef: 'welcome_bonus',
  });
  const rateBonus = await commitAtomicPointsTransaction({
    uid: localUid,
    txId: `rate_${Date.now()}`,
    pointsDelta: 100,
    reason: 'Rate Bonus',
    activityRef: 'rate_bonus',
  });
  assert.equal(nonAdEligible.status, 'rejected');
  assert.equal(autoWelcome.status, 'rejected');
  assert.equal(rateBonus.status, 'rejected');

  // Scenario 10: Workflow Busy Flags Suppress Interruptive Ads Across Camera, Upload, Wallet & Checkout
  saveDynamicAdsConfig({ adsEnabled: true, adAfterFeature: true, interstitialCooldownSeconds: 0 });
  for (const reason of ['camera', 'upload', 'wallet', 'checkout'] as const) {
    adMobManager.setWorkflowBusy(reason, true);
    assert.equal(adMobManager.isWorkflowBusy(), true);
    assert.equal(adMobManager.canShowAppOpenAd('learner@example.com'), false, `${reason} must suppress App Open Ad`);
    assert.equal(adMobManager.canShowInterstitial('learner@example.com'), false, `${reason} must suppress Interstitial Ad`);
    assert.equal(
      adMobManager.shouldTriggerAdAfterFeature('quiz_complete', 'learner@example.com'),
      false,
      `${reason} must suppress post-feature ad triggers`
    );
    adMobManager.setWorkflowBusy(reason, false);
  }
  assert.equal(adMobManager.isWorkflowBusy(), false);
  assert.equal(adMobManager.shouldTriggerAdAfterFeature('quiz_complete', 'learner@example.com'), true);

  // Scenario 11: Strict Media File Validation (Empty, Wrong Type, Oversized Rejected; Valid Accepted)
  const emptyVideo = { name: 'empty.mp4', size: 0, type: 'video/mp4' } as unknown as File;
  const wrongKind = { name: 'notes.txt', size: 1024, type: 'text/plain' } as unknown as File;
  const photoAsVideo = { name: 'pic.jpg', size: 2048, type: 'image/jpeg' } as unknown as File;
  const oversizedVideo = { name: 'huge.mp4', size: 150 * 1024 * 1024, type: 'video/mp4' } as unknown as File;
  const validMp4 = { name: 'clip.mp4', size: 4 * 1024 * 1024, type: 'video/mp4' } as unknown as File;
  assert.equal(validateSelectedMediaFile(emptyVideo, 'video').valid, false);
  assert.equal(validateSelectedMediaFile(wrongKind, 'video').valid, false);
  assert.equal(validateSelectedMediaFile(photoAsVideo, 'video').valid, false);
  assert.equal(validateSelectedMediaFile(oversizedVideo, 'video', 100).valid, false);
  assert.equal(validateSelectedMediaFile(validMp4, 'video', 100).valid, true);

  // Scenario 12: Safe Diagnostic Logger Redacts Secrets, API Keys, AdMob IDs & PII
  const rawLeak =
    'Bearer eyJabc.def.ghi AIzaSyDummySecretKey1234567890 ca-app-pub-1234567890123456/9876543210 user@example.com 03001234567';
  const redacted = redactSensitiveText(rawLeak);
  assert.ok(!redacted.includes('eyJabc'), 'Bearer token must be redacted');
  assert.ok(!redacted.includes('AIzaSy'), 'API key must be redacted');
  assert.ok(!redacted.includes('9876543210'), 'AdMob unit ID must be redacted');
  assert.ok(!redacted.includes('user@example.com'), 'Email address must be redacted');
  assert.ok(!redacted.includes('03001234567'), 'Phone number must be redacted');
  const cleanMeta = sanitizeLogMeta({
    token: 'secret-token',
    userEmail: 'test@example.com',
    convertedDollarBalance: 12,
    vlogId: 'vlog_123',
  });
  assert.equal(cleanMeta?.token, '[REDACTED]');
  assert.equal(cleanMeta?.userEmail, '[REDACTED]');
  assert.equal(cleanMeta?.convertedDollarBalance, '[REDACTED]');
  assert.equal(cleanMeta?.vlogId, 'vlog_123');
  safeLog('Security', 'info', 'Safe logger smoke check', { vlogId: 'vlog_smoke' });

  // Scenario 13: Exponential Jittered Backoff & Max Retry Cap
  for (let i = 0; i < MAX_RETRY_ATTEMPTS; i++) {
    const base = RETRY_BACKOFF_DELAYS_MS[i];
    assert.equal(computeJitteredBackoffMs(i, () => 0), Math.round(base * 0.8));
    assert.equal(computeJitteredBackoffMs(i, () => 0.5), base);
    assert.equal(computeJitteredBackoffMs(i, () => 1), Math.round(base * 1.2));
  }
  adMobManager.resetAllBackoffs();
  for (let i = 0; i < MAX_RETRY_ATTEMPTS; i++) {
    const d = adMobManager.scheduleSlotRetry('interstitial', 'NO_FILL', `Retry ${i + 1}`);
    assert.ok(d !== null && d >= Math.round(RETRY_BACKOFF_DELAYS_MS[i] * 0.8));
  }
  assert.equal(adMobManager.scheduleSlotRetry('interstitial', 'NO_FILL', 'Over cap'), null);
  assert.equal(adMobManager.getSlotHealth().interstitial.state, 'unavailable');

  // Scenario 14: End-to-End Static Integrity Audit Across Camera, Upload, Playback, Android & Rules
  const cameraStudioSrc = fs.readFileSync(path.join(root, 'src/components/CameraStudioModal.tsx'), 'utf8');
  const vlogShortsSrc = fs.readFileSync(path.join(root, 'src/components/VlogShortsModal.tsx'), 'utf8');
  const vlogServiceSrc = fs.readFileSync(path.join(root, 'src/services/vlogService.ts'), 'utf8');
  const watchModalSrc = fs.readFileSync(path.join(root, 'src/components/WatchModal.tsx'), 'utf8');
  const nativeCameraSrc = fs.readFileSync(
    path.join(root, 'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/NativeCameraActivity.java'),
    'utf8'
  );
  const nativeCameraXml = fs.readFileSync(
    path.join(root, 'android-studio-project/app/src/main/res/layout/activity_native_camera.xml'),
    'utf8'
  );
  const rulesSrc = fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8');

  assert.ok(!cameraStudioSrc.includes('fileInputRef'), 'CameraStudioModal must only use real camera capture triggers');
  assert.ok(!cameraStudioSrc.includes('+50 Pts'), 'CameraStudioModal must not claim fake +50 capture rewards');
  assert.ok(!cameraStudioSrc.includes('+100 Pts'), 'CameraStudioModal must not claim fake +100 video capture rewards');
  assert.ok(!watchModalSrc.includes('Claim Points'), 'WatchModal must not allow claiming points when an ad fails');
  assert.ok(vlogShortsSrc.includes('submitVlog('), 'VlogShortsModal must publish through real Cloudflare R2 + D1 submitVlog');
  assert.ok(
    vlogServiceSrc.includes('rollbackUploadedR2Media') && vlogServiceSrc.includes('/api/v1/media/'),
    'vlogService must rollback orphaned Cloudflare R2 uploads via DELETE /api/v1/media/:mediaId on failure'
  );
  assert.ok(!vlogServiceSrc.includes('firebase/storage'), 'vlogService must not depend on legacy firebase/storage');
  assert.ok(nativeCameraSrc.includes('setWorkflowBusy("camera"'), 'NativeCameraActivity must set AdMob camera workflowBusy flag');
  assert.ok(nativeCameraXml.includes('reviewOverlay'), 'activity_native_camera.xml must include post-capture preview/retake/accept overlay');
  assert.ok(
    rulesSrc.includes("request.resource.data.convertedDollarBalance <= resource.data.get('convertedDollarBalance', 0)") &&
      rulesSrc.includes("request.resource.data.totalEligiblePointsEarned == resource.data.get('totalEligiblePointsEarned', 0)"),
    'firestore.rules must block client-side inflation of convertedDollarBalance or totalEligiblePointsEarned'
  );

  // Scenario 15: Wallet Reward Alignment, Camera vs Gallery Separation, Simplified Vlog Upload & Task Ad Wiring
  const walletModalSrc = fs.readFileSync(path.join(root, 'src/components/WalletModal.tsx'), 'utf8');
  const watchPageSrc = fs.readFileSync(path.join(root, 'src/components/WatchPage.tsx'), 'utf8');
  const galleryModalSrc = fs.readFileSync(path.join(root, 'src/components/GalleryUploadModal.tsx'), 'utf8');
  const vlogsSectionSrc = fs.readFileSync(path.join(root, 'src/components/VlogsSection.tsx'), 'utf8');
  const tasksPageSrc = fs.readFileSync(path.join(root, 'src/components/TasksPage.tsx'), 'utf8');
  const appSrc = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');

  assert.ok(!walletModalSrc.includes('+1 Eligible'), 'WalletModal must not advertise +1 Eligible Point for ads');
  assert.ok(!walletModalSrc.includes('1 verified ad = 1 point'), 'WalletModal must not advertise 1 verified ad = 1 point');
  assert.ok(!walletModalSrc.includes('Watched Rewarded Family Partner Ad'), 'WalletModal must preserve security assertion');
  assert.ok(!walletModalSrc.includes('Ad-funded rewards'), 'WalletModal must not advertise ad-funded cash rewards');

  assert.ok(watchPageSrc.includes('createChoiceOpen'), 'WatchPage must include clean Create Vlog choice sheet');
  assert.ok(watchPageSrc.includes('Your vlog has been uploaded successfully.'), 'WatchPage must show exact upload success text');
  assert.ok(galleryModalSrc.includes('Publish Video') && galleryModalSrc.includes('Published to JoyEarn feed!'), 'GalleryUploadModal must use multi-format Publish Video flow');
  assert.ok(cameraStudioSrc.includes('Upload Video') && cameraStudioSrc.includes('Your vlog has been uploaded successfully.'), 'CameraStudioModal must use Upload Video flow');
  assert.ok(vlogsSectionSrc.includes('Upload Video') && vlogsSectionSrc.includes('Choose from Gallery'), 'VlogsSection must separate Record Video & Choose from Gallery');
  assert.ok(vlogShortsSrc.includes('Your vlog has been uploaded successfully.'), 'VlogShortsModal must show exact upload success text');
  assert.ok(appSrc.includes('triggerPostTaskAd') && tasksPageSrc.includes('onTaskMonetization'), 'Task completions across tasks & daily quests must wire AdMob monetization safely');

  adMobManager.resetAllBackoffs();
  adMobManager.clearAllWorkflowBusy();
  console.log('ALL 15 JOYEARN PRODUCTION REPAIR VERIFICATION SCENARIOS PASSED');
}

void run14Scenarios();

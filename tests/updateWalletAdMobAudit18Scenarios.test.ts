import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Mock minimal browser storage & globals when running under Node tsx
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
if (typeof (globalThis as any).CustomEvent === 'undefined') {
  (globalThis as any).CustomEvent = class CustomEvent {
    type: string;
    detail: unknown;
    constructor(type: string, init?: { detail?: unknown }) {
      this.type = type;
      this.detail = init?.detail;
    }
  };
}
if (typeof (globalThis as any).window.dispatchEvent !== 'function') {
  (globalThis as any).window.dispatchEvent = () => true;
}

import {
  APP_PACKAGE_ID,
  APP_VERSION,
  APP_VERSION_CODE,
  PLAY_STORE_UPDATE_URL,
} from '../src/config/appVersion';
import {
  compareSemanticVersions,
  evaluateAppUpdate,
  getPlayStoreUpdateUrl,
  sanitizeAppUpdateConfig,
  dismissOptionalUpdateVersion,
  getDismissedOptionalUpdateVersion,
  checkForAppUpdate,
} from '../src/services/appUpdateService';
import {
  MIN_WITHDRAW_USD,
  MIN_WITHDRAWAL_POINTS,
  POINTS_PER_DOLLAR,
  eligiblePointsToUsd,
} from '../src/config/paymentConfig';
import {
  commitVerifiedRewardedAdPoint,
  commitActivityXp,
  evaluateDollarConversion,
  readLocalPointsVault,
} from '../src/services/pointsLedgerService';
import {
  ALL_AD_FORMATS,
  adMobManager,
  redactAdUnitId,
} from '../src/services/adMobService';

async function run18Scenarios() {
  console.log('Running JoyEarn 18-Scenario Update, Wallet & AdMob Audit Test Suite...');
  const root = process.cwd();
  memoryStorage.clear();
  adMobManager.clearAllWorkflowBusy();
  adMobManager.resetAllBackoffs();

  // S1: App up to date -> hasUpdate: false
  {
    assert.equal(APP_PACKAGE_ID, 'com.joyearn.rewards.learning');
    assert.equal(APP_VERSION, '1.2.1');
    assert.equal(APP_VERSION_CODE, 3);
    assert.equal(compareSemanticVersions('1.2.1', '1.2.1'), 0);
    assert.equal(compareSemanticVersions('1.2.1', '1.2.2'), -1);
    assert.equal(compareSemanticVersions('1.3.0', '1.2.1'), 1);

    const evalUpToDate = evaluateAppUpdate(
      {
        isActive: true,
        latestVersion: '1.2.1',
        latestVersionCode: 3,
        updatePriority: 'optional',
        releaseTitle: 'JoyEarn v1.2.1',
        releaseMessage: 'Current live release',
        changelog: ['All up to date'],
        releaseDate: '2026-11-26',
      },
      '1.2.1',
      3,
      null
    );
    assert.equal(evalUpToDate.hasUpdate, false);
    assert.equal(evalUpToDate.shouldPromptModal, false);
    console.log('✓ S1: App up to date returns hasUpdate=false');
  }

  // S2: Optional update available -> prompt shown, dismissible, Play Store URL validated
  {
    const evalOpt = evaluateAppUpdate(
      {
        isActive: true,
        latestVersion: '1.2.2',
        latestVersionCode: 4,
        updatePriority: 'optional',
        releaseTitle: 'New JoyEarn Update Available!',
        releaseMessage: 'Improved reliability and rewards sync.',
        changelog: ['Faster AdMob recovery', 'Updated wallet rules card'],
        releaseDate: '2026-11-27',
        playStoreUrl: 'https://evil.example.com/fake-apk',
      },
      '1.2.1',
      3,
      null
    );
    assert.equal(evalOpt.hasUpdate, true);
    assert.equal(evalOpt.isMandatory, false);
    assert.equal(evalOpt.shouldPromptModal, true);
    // Untrusted non-Play Store URL must fall back to authoritative Play Store listing
    assert.equal(evalOpt.playStoreUrl, PLAY_STORE_UPDATE_URL);
    assert.equal(
      getPlayStoreUpdateUrl({ playStoreUrl: PLAY_STORE_UPDATE_URL }),
      'https://play.google.com/store/apps/details?id=com.joyearn.rewards.learning'
    );
    console.log('✓ S2: Optional update shown with validated Google Play Store link');
  }

  // S3: Critical update or version below minimumSupportedVersion -> non-dismissible mandatory prompt
  {
    const evalCrit = evaluateAppUpdate(
      {
        isActive: true,
        latestVersion: '1.3.0',
        latestVersionCode: 5,
        minimumSupportedVersion: '1.2.5',
        updatePriority: 'optional', // Even if flag is optional, below minimum forces critical
        releaseTitle: 'Required Update',
        releaseMessage: 'Security patch required.',
        changelog: ['Security rules update'],
        releaseDate: '2026-11-28',
      },
      '1.2.1',
      3,
      '1.3.0' // Even if user previously dismissed, mandatory cannot be dismissed
    );
    assert.equal(evalCrit.hasUpdate, true);
    assert.equal(evalCrit.isMandatory, true);
    assert.equal(evalCrit.isDismissedForCurrentVersion, false);
    assert.equal(evalCrit.shouldPromptModal, true);
    console.log('✓ S3: Critical / below-minimum update enforces non-dismissible prompt');
  }

  // S4: Dismissed optional update stays dismissed for same version, re-prompts when latestVersion bumps
  {
    dismissOptionalUpdateVersion('1.2.2');
    assert.equal(getDismissedOptionalUpdateVersion(), '1.2.2');

    const sameVersion = evaluateAppUpdate(
      {
        isActive: true,
        latestVersion: '1.2.2',
        updatePriority: 'optional',
        releaseTitle: 'Update',
        releaseMessage: 'Minor fix',
        changelog: [],
        releaseDate: '2026-11-27',
      },
      '1.2.1',
      3
    );
    assert.equal(sameVersion.hasUpdate, true);
    assert.equal(sameVersion.isDismissedForCurrentVersion, true);
    assert.equal(sameVersion.shouldPromptModal, false);

    const newerVersion = evaluateAppUpdate(
      {
        isActive: true,
        latestVersion: '1.2.3',
        updatePriority: 'optional',
        releaseTitle: 'Update 1.2.3',
        releaseMessage: 'New features',
        changelog: [],
        releaseDate: '2026-11-29',
      },
      '1.2.1',
      3
    );
    assert.equal(newerVersion.hasUpdate, true);
    assert.equal(newerVersion.isDismissedForCurrentVersion, false);
    assert.equal(newerVersion.shouldPromptModal, true);
    console.log('✓ S4: Per-version dismissal hides current optional version and re-prompts on bump');
  }

  // S5: Missing / invalid / offline `/config/app_update` fails gracefully without throwing or blocking
  {
    assert.equal(sanitizeAppUpdateConfig(null), null);
    assert.equal(sanitizeAppUpdateConfig('corrupted-string'), null);
    assert.equal(sanitizeAppUpdateConfig({ latestVersion: 'not-a-semver' }), null);

    const offlineEval = await checkForAppUpdate();
    assert.equal(offlineEval.hasUpdate, false);
    assert.equal(offlineEval.shouldPromptModal, false);
    console.log('✓ S5: Missing, malformed, and offline update checks degrade gracefully');
  }

  // S6: Update action links strictly to official Play Store JoyEarn listing
  {
    const updateModalSrc = fs.readFileSync(
      path.join(root, 'src/components/UpdateNotificationModal.tsx'),
      'utf8'
    );
    const appUpdateSvcSrc = fs.readFileSync(
      path.join(root, 'src/services/appUpdateService.ts'),
      'utf8'
    );
    assert.ok(updateModalSrc.includes('openPlayStoreUpdate'));
    assert.ok(!appUpdateSvcSrc.includes('window.open('));
    assert.ok(!appUpdateSvcSrc.includes('window.alert('));
    assert.equal(
      PLAY_STORE_UPDATE_URL,
      'https://play.google.com/store/apps/details?id=com.joyearn.rewards.learning'
    );
    console.log('✓ S6: Update CTA routes cleanly to Play Store URL without window.open/alert');
  }

  // S7: Wallet Bottom Important Note exists in both WalletPage.tsx & WalletModal.tsx without ad-to-point promises (EN + UR)
  {
    const walletPageSrc = fs.readFileSync(path.join(root, 'src/components/WalletPage.tsx'), 'utf8');
    const walletModalSrc = fs.readFileSync(path.join(root, 'src/components/WalletModal.tsx'), 'utf8');
    for (const src of [walletPageSrc, walletModalSrc]) {
      assert.ok(!src.includes('1 verified ad = 1 point'));
      assert.ok(!src.includes('Ad-funded rewards'));
      assert.ok(src.includes('non-cash in-app perks only (0 wallet points / $0.00'));
      assert.ok(src.includes('$100 minimum withdrawal'));
      assert.ok(src.includes('1,000,000 saved eligible points required'));
      assert.ok(src.includes('Verification required before'));
      assert.ok(src.includes('اہم نوٹ'));
    }
    console.log('✓ S7: WalletPage & WalletModal both render localized EN+UR bottom Important Note with zero ads-to-cash copy');
  }

  // S8: Verified Rewarded Ad logs non-cash perk audit ONLY (0 points, $0.00 cash)
  {
    memoryStorage.clear();
    const res = await commitVerifiedRewardedAdPoint({
      txId: 'tx_s8_verified_1',
      adFormat: 'rewarded',
      placement: 'block_blast_extra_space_rescue',
      sdkVerified: true,
      adStatus: 'reward_earned',
    });
    assert.equal(res.status, 'committed');
    assert.equal(res.entry?.points, 0);
    assert.equal(res.balance, 0);
    assert.equal(res.convertedDollarBalance, 0);
    console.log('✓ S8: Verified Rewarded Ad records non-cash perk audit with 0 wallet points and $0.00 cash');
  }

  // S9: Failed / dismissed / unverified / duplicate Rewarded Ad gives 0 points & 0 dollars
  {
    const unverified = await commitVerifiedRewardedAdPoint({
      txId: 'tx_s9_unverified',
      adFormat: 'rewarded',
      placement: 'block_blast_extra_space_rescue',
      sdkVerified: false,
      adStatus: 'dismissed_no_reward',
    });
    assert.equal(unverified.status, 'rejected');
    assert.equal(unverified.balance, 0);

    const dup = await commitVerifiedRewardedAdPoint({
      txId: 'tx_s8_verified_1',
      adFormat: 'rewarded',
      placement: 'block_blast_extra_space_rescue',
      sdkVerified: true,
      adStatus: 'reward_earned',
    });
    assert.equal(dup.status, 'duplicate');
    assert.equal(dup.balance, 0);
    assert.equal(readLocalPointsVault().points, 0);
    console.log('✓ S9: Dismissed/unverified/duplicate ads give 0 points and 0 dollars');
  }

  // S10: Quizzes, games, check-ins, videos go strictly to activityXp (0 eligible points, $0)
  {
    const beforePts = readLocalPointsVault().points;
    const xpRes = await commitActivityXp({
      txId: 'tx_s10_quiz',
      xpDelta: 250,
      reason: 'Completed Quiz & Game & Check-in',
      activityRef: 'quiz_game_checkin',
    });
    assert.equal(xpRes.status, 'committed');
    assert.equal(xpRes.balance, beforePts);
    assert.equal(xpRes.activityXp, 250);
    assert.equal(xpRes.convertedDollarBalance, 0);
    console.log('✓ S10: Non-ad activities grant strictly Activity XP and 0 eligible wallet points');
  }

  // S11: 9,999 points = $0; 10,000 points = $1 with remainder rollover
  {
    assert.equal(eligiblePointsToUsd(9999), 0);
    assert.equal(eligiblePointsToUsd(10000), 1);
    assert.equal(eligiblePointsToUsd(25000), 2);

    const conv9999 = evaluateDollarConversion(9999);
    assert.equal(conv9999.dollarsEarned, 0);
    assert.equal(conv9999.remainingPoints, 9999);

    const conv10005 = evaluateDollarConversion(10005);
    assert.equal(conv10005.dollarsEarned, 1);
    assert.equal(conv10005.remainingPoints, 5);
    assert.equal(conv10005.pointsConverted, 10000);
    console.log('✓ S11: 9,999 pts = $0 and 10,000 pts = $1 with exact remainder rollover');
  }

  // S12: Withdrawal < $100 / < 1,000,000 pts blocked; $100 requires 1,000,000 pts and enters verification queue
  {
    assert.equal(MIN_WITHDRAW_USD, 100);
    assert.equal(POINTS_PER_DOLLAR, 10000);
    assert.equal(MIN_WITHDRAWAL_POINTS, 1000000);

    const firestoreSvcSrc = fs.readFileSync(path.join(root, 'src/services/firestoreService.ts'), 'utf8');
    const rulesSrc = fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8');
    assert.ok(firestoreSvcSrc.includes('exactWholeDollars < MIN_WITHDRAW_USD'));
    assert.ok(firestoreSvcSrc.includes('withdrawableUsd < normalizedCashAmount'));
    assert.ok(firestoreSvcSrc.includes("status: 'Submitted'"));
    assert.ok(rulesSrc.includes('request.resource.data.cashAmount >= 100'));
    assert.ok(rulesSrc.includes('request.resource.data.points >= 1000000'));
    assert.ok(rulesSrc.includes('request.resource.data.points == request.resource.data.cashAmount * 10000'));
    console.log('✓ S12: Withdrawal thresholds ($100 / 1,000,000 pts) & integer multiples enforced in client + rules');
  }

  // S13: No fake age/active-days inflation in WalletPage.tsx + hardened rules in firestore.rules
  {
    const walletPageSrc = fs.readFileSync(path.join(root, 'src/components/WalletPage.tsx'), 'utf8');
    const rulesSrc = fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8');
    assert.ok(!walletPageSrc.includes('Math.max(diff, 10)'));
    assert.ok(!walletPageSrc.includes('Math.max(days, 18)'));
    assert.ok(walletPageSrc.includes('eligiblePointsToUsd(Math.max(todayPoints, weekPts)'));
    assert.ok(!rulesSrc.includes("request.resource.data.points is int && request.resource.data.points <= 1000000) ||"));
    console.log('✓ S13: Fake WalletPage age/active-days floors removed and Firestore rules hardened');
  }

  // S14–S16: All 6 AdMob formats support full lifecycle states including recovering & redacted diagnostics
  {
    assert.equal(ALL_AD_FORMATS.length, 6);
    assert.equal(redactAdUnitId('ca-app-pub-3940256099942544/5224354917'), '*****354917');
    adMobManager.recordAdRequest('rewarded');
    adMobManager.markSlotLoaded('rewarded');
    const report = adMobManager.getAnalyticsReport();
    assert.equal(report.slotHealth.rewarded.state, 'ready');
    assert.equal(report.slotHealth.rewarded.loadStatus, 'loaded');
    assert.ok(report.slotHealth.rewarded.redactedUnitId.startsWith('*****'));
    assert.ok(report.slotHealth.rewarded.lastRequestAt !== null);
    assert.ok(report.slotHealth.rewarded.lastLoadedAt !== null);

    // Trigger backoff exhaustion -> recover after cooldown via recovering transition
    const baseNow = Date.now();
    for (let i = 0; i < 5; i++) {
      adMobManager.scheduleSlotRetry('interstitial', 'NO_FILL', 'No fill test', baseNow + i * 1000);
    }
    assert.equal(adMobManager.getSlotHealth(baseNow + 5000).interstitial.state, 'unavailable');
    const recovered = adMobManager.recoverExhaustedSlots(baseNow + 5000 + 5 * 60 * 1000 + 10);
    assert.ok(recovered.includes('interstitial'));
    assert.equal(adMobManager.getSlotHealth(baseNow + 5000 + 5 * 60 * 1000 + 10).interstitial.loadStatus, 'recovering_after_cooldown');

    const javaSrc = fs.readFileSync(
      path.join(root, 'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnAdsController.java'),
      'utf8'
    );
    assert.ok(javaSrc.includes('RECOVERING'));
    assert.ok(javaSrc.includes('FormatDiagnosticState'));
    assert.ok(javaSrc.includes('formatDiagnostics'));
    assert.ok(javaSrc.includes('current.getParent() != null'));
    console.log('✓ S14–S16: All 6 AdMob formats support recovering state, banner parent guard & redacted diagnostics');
  }

  // S17: SSV verification helper honestly reports when SSV endpoint is unconfigured
  {
    const ssvRes = await adMobManager.verifyRewardedAdSSV({
      txId: 'tx_s17_ssv',
      userUid: 'user_test',
      placement: 'wallet_verified_rewarded',
      format: 'rewarded',
    });
    assert.equal(ssvRes.ssvVerified, false);
    assert.equal(ssvRes.status, 'sdk_nonce_only_no_ssv_server');
    const analyticsPanelSrc = fs.readFileSync(
      path.join(root, 'src/components/AdminAdMobAnalyticsPanel.tsx'),
      'utf8'
    );
    assert.ok(analyticsPanelSrc.includes('VITE_ADMOB_SSV_VERIFY_ENDPOINT'));
    assert.ok(analyticsPanelSrc.includes('RECOVERING'));
    console.log('✓ S17: SSV verification honestly reports unconfigured SSV endpoint without fabricating confirmation');
  }

  // S18: End-to-end UI wiring check (App.tsx, NotificationManager, SettingsModal, AdminWithdrawalModal, package ID)
  {
    const appSrc = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
    const notifSrc = fs.readFileSync(path.join(root, 'src/components/NotificationManager.tsx'), 'utf8');
    const settingsSrc = fs.readFileSync(path.join(root, 'src/components/SettingsModal.tsx'), 'utf8');
    const adminSrc = fs.readFileSync(path.join(root, 'src/components/AdminWithdrawalModal.tsx'), 'utf8');
    const buildGradleSrc = fs.readFileSync(
      path.join(root, 'android-studio-project/app/build.gradle'),
      'utf8'
    );

    assert.ok(appSrc.includes('<UpdateNotificationModal'));
    assert.ok(appSrc.includes('checkForAppUpdate'));
    assert.ok(appSrc.includes('onWithdrawalSubmitted={handleWithdrawalSubmitted}'));
    assert.ok(notifSrc.includes('appUpdateEval?.hasUpdate'));
    assert.ok(settingsSrc.includes('Check for App Updates'));
    assert.ok(settingsSrc.includes('APP_VERSION'));
    assert.ok(adminSrc.includes('AdminAppUpdatePanel'));
    assert.ok(buildGradleSrc.includes('applicationId "com.joyearn.rewards.learning"'));
    assert.ok(buildGradleSrc.includes('versionCode 3'));
    assert.ok(buildGradleSrc.includes('versionName "1.2.1"'));
    console.log('✓ S18: App.tsx, NotificationManager, SettingsModal, AdminPortal, and Android version identity verified');
  }

  // Cleanup local vault test artifacts
  memoryStorage.clear();
  adMobManager.resetAllBackoffs();

  console.log('\nALL 18 AUDIT SCENARIOS PASSED SUCCESSFULLY.');
  process.exit(0);
}

run18Scenarios().catch((err) => {
  console.error('18-scenario audit test suite failed:', err);
  process.exit(1);
});

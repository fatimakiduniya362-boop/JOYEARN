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
  DEFAULT_ADS_CONFIG,
  ADS_CONFIG_VERSION,
  AD_AFTER_FEATURE,
  INTERSTITIAL_COOLDOWN_SECONDS,
  MAX_FULLSCREEN_ADS_PER_DAY,
  MAX_REWARDED_ADS_PER_DAY,
  APP_OPEN_COOLDOWN_SECONDS,
  getDynamicAdsConfig,
} from '../src/config/adsConfig';
import { adMobManager } from '../src/services/adMobService';
import {
  readLocalPointsVault,
  saveLocalPointsVault,
  commitTaskRewardPoints,
  commitVerifiedRewardedAdPoint,
  PointsLedgerEntry,
} from '../src/services/pointsLedgerService';
import { appSettingsService } from '../src/services/appSettingsService';
import {
  buildJoyEarnActivityTasks,
  computeDailyStats,
  computeWeeklyStats,
  computeLifetimeStats,
  getPrivacySafeWeeklyLeaderboard,
  getTimeUntilWeeklyReset,
  claimWeeklyRewardBonus,
} from '../src/services/smartTasksAndStatsService';
import { APP_PACKAGE_ID, APP_VERSION, APP_VERSION_CODE } from '../src/config/appVersion';
import { getLocalDateKey } from '../src/services/learningStreakService';

async function run16Scenarios() {
  console.log('Running JoyEarn 16-Scenario Live Protection, Smart Tasks & Reduced Ads Test Suite...');
  const root = process.cwd();
  memoryStorage.clear();
  adMobManager.clearAllWorkflowBusy();
  adMobManager.resetAllBackoffs();

  // S1: Existing user point balances (500, 5,000, 50,000), totalEarned, approvedBalanceUSD, withdrawals, streaks survive readLocalPointsVault without zeroing
  {
    const sampleBalances = [500, 5000, 50000];
    const todayKey = getLocalDateKey();
    for (const pts of sampleBalances) {
      const uid = `existing_user_${pts}`;
      const existingVault = {
        uid,
        points: pts,
        todayPoints: 75,
        todayDateKey: todayKey,
        totalEarned: pts + 20250,
        streakDays: 9,
        approvedBalanceUSD: 2.0,
        eligiblePoints: 250,
        totalEligiblePointsEarned: 20250,
        convertedDollarBalance: 2.0,
        conversionCount: 2,
        conversionTxs: [],
        taskPoints: pts,
        taskRewardTxs: [],
        activityXp: 150,
        activityXpTxs: [],
        dailyRewardPoints: 50,
        dailyRewardTxs: [],
        referralPoints: 100,
        referralTxs: [],
        lastVerifiedAt: new Date().toISOString(),
        pendingTxs: [],
        verifiedTxs: [],
      };
      saveLocalPointsVault(uid, existingVault);
      const reloaded = readLocalPointsVault(uid);
      assert.equal(reloaded.points, pts);
      assert.equal(reloaded.totalEarned, pts + 20250);
      assert.equal(reloaded.streakDays, 9);
      assert.equal(reloaded.approvedBalanceUSD, 2.0);
      assert.equal(reloaded.todayPoints, 75);
      assert.equal(reloaded.eligiblePoints, 250);
    }
    console.log('✓ S1: Existing user balances (500, 5000, 50000), streaks & USD records preserved intact');
  }

  // S2: Ad-free task_reward credits JoyPoints cleanly while keeping eligiblePoints & convertedDollarBalance untouched
  {
    memoryStorage.clear();
    const initial = readLocalPointsVault();
    saveLocalPointsVault(undefined, {
      ...initial,
      points: 500,
      totalEarned: 500,
      eligiblePoints: 12,
      totalEligiblePointsEarned: 12,
      convertedDollarBalance: 0,
    });

    const res = await commitTaskRewardPoints({
      txId: `task_quiz_${Date.now()}`,
      pointsDelta: 50,
      reason: 'Daily Learning Quiz Completed',
      activityRef: 'daily_quiz_master',
    });

    assert.equal(res.status, 'committed');
    assert.equal(res.balance, 550);
    assert.equal(res.totalEarned, 550);
    assert.equal(res.eligiblePoints, 12);
    assert.equal(res.convertedDollarBalance, 0);
    assert.equal(res.taskPoints, 50);
    console.log('✓ S2: Task reward credits JoyPoints without touching eligiblePoints or USD');
  }

  // S3: Strict ad-to-cash separation: neither task rewards nor Rewarded Ads mint eligiblePoints or $1 USD
  {
    memoryStorage.clear();
    const initial = readLocalPointsVault();
    saveLocalPointsVault(undefined, {
      ...initial,
      points: 9999,
      totalEarned: 9999,
      eligiblePoints: 9999,
      totalEligiblePointsEarned: 9999,
      convertedDollarBalance: 0,
    });

    // Adding a task reward preserves existing 9999 eligiblePoints without minting $1
    const taskRes = await commitTaskRewardPoints({
      txId: `task_checkin_${Date.now()}`,
      pointsDelta: 50,
      reason: 'Daily Check-In',
      activityRef: 'daily_checkin',
    });
    assert.equal(taskRes.status, 'committed');
    assert.equal(taskRes.balance, 10049);
    assert.equal(taskRes.eligiblePoints, 9999);
    assert.equal(taskRes.convertedDollarBalance, 0);

    // Completing 1 SDK-verified Rewarded Ad grants ONLY non-cash perk audit: 0 wallet points, 0 eligible points, $0 USD
    const adRes = await commitVerifiedRewardedAdPoint({
      txId: `ad_rew_milestone_${Date.now()}`,
      placement: 'block_blast_extra_space_rescue',
      sdkVerified: true,
      adStatus: 'reward_earned',
      adFormat: 'rewarded',
    });
    assert.equal(adRes.status, 'committed');
    assert.equal(adRes.balance, 10049);
    assert.equal(adRes.eligiblePoints, 9999);
    assert.equal(adRes.totalEligiblePointsEarned, 9999);
    assert.equal(adRes.convertedDollarBalance, 0);
    assert.equal(adRes.dollarsConvertedNow, 0);
    console.log('✓ S3: Strict ad-to-cash separation verified (ads mint 0 points / $0 cash & keep existing balances intact)');
  }

  // S4: Future admin points config change does NOT alter previously earned ledger points
  {
    memoryStorage.clear();
    const r1 = await commitTaskRewardPoints({
      txId: 'task_before_config_change',
      pointsDelta: 50,
      reason: 'Quiz before config change',
      activityRef: 'daily_quiz',
    });
    assert.equal(r1.balance, 50);

    // Simulate future config change
    await appSettingsService.saveSettings({
      ...appSettingsService.getSettings(),
      points: {
        ...appSettingsService.getSettings().points,
        dailyQuizPoints: 80,
      },
    });

    const vaultAfter = readLocalPointsVault();
    assert.equal(vaultAfter.points, 50);
    assert.equal(vaultAfter.verifiedTxs[0].points, 50);

    const r2 = await commitTaskRewardPoints({
      txId: 'task_after_config_change',
      pointsDelta: appSettingsService.getSettings().points.dailyQuizPoints,
      reason: 'Quiz after config change',
      activityRef: 'daily_quiz',
    });
    assert.equal(r2.balance, 130);
    console.log('✓ S4: Future config changes apply forward-only and preserve earlier ledger history');
  }

  // S5: Duplicate txId and rapid replay blocked atomically (idempotent duplicate)
  {
    memoryStorage.clear();
    const txId = `dup_tx_${Date.now()}`;
    const first = await commitTaskRewardPoints({
      txId,
      pointsDelta: 40,
      reason: 'Block Blast Stage Clear',
      activityRef: 'block_blast_clear',
    });
    const second = await commitTaskRewardPoints({
      txId,
      pointsDelta: 40,
      reason: 'Block Blast Stage Clear',
      activityRef: 'block_blast_clear',
    });
    assert.equal(first.status, 'committed');
    assert.equal(second.status, 'duplicate');
    assert.equal(readLocalPointsVault().points, 40);
    console.log('✓ S5: Duplicate txId & replay blocked atomically');
  }

  // S6: Invalid task_reward tampering (>500, <=0, prohibited sources) rejected
  {
    memoryStorage.clear();
    const overMax = await commitTaskRewardPoints({
      txId: 'tamper_501',
      pointsDelta: 501,
      reason: 'Fake oversized task',
      activityRef: 'daily_quiz',
    });
    const zeroOrNeg = await commitTaskRewardPoints({
      txId: 'tamper_zero',
      pointsDelta: 0,
      reason: 'Zero points',
      activityRef: 'daily_quiz',
    });
    const fakeWelcome = await commitTaskRewardPoints({
      txId: 'tamper_welcome',
      pointsDelta: 50,
      reason: 'Welcome Bonus mint',
      activityRef: 'welcome_bonus',
    });
    const fakeAdClick = await commitTaskRewardPoints({
      txId: 'tamper_adclick',
      pointsDelta: 50,
      reason: 'Ad Click Bonus',
      activityRef: 'ad_click',
    });
    const fakeSpamLike = await commitTaskRewardPoints({
      txId: 'tamper_spam',
      pointsDelta: 50,
      reason: 'Spam Like Bonus',
      activityRef: 'spam_like',
    });

    assert.equal(overMax.status, 'rejected');
    assert.equal(zeroOrNeg.status, 'rejected');
    assert.equal(fakeWelcome.status, 'rejected');
    assert.equal(fakeAdClick.status, 'rejected');
    assert.equal(fakeSpamLike.status, 'rejected');
    assert.equal(readLocalPointsVault().points, 0);
    console.log('✓ S6: Tampered / prohibited task_reward payloads rejected');
  }

  // S7: JOY EARN ACTIVITY TASKS builder tracks limits and pending vs claimed status
  {
    const nowIso = new Date().toISOString();
    const txs: PointsLedgerEntry[] = [
      {
        txId: 'task_checkin_1',
        uid: 'u1',
        points: 50,
        reason: 'Daily Check-In',
        activityRef: 'daily_checkin',
        category: 'task_reward',
        status: 'verified',
        createdAt: nowIso,
      },
      {
        txId: 'task_vlog_pending',
        uid: 'u1',
        points: 50,
        reason: 'Vlog Upload',
        activityRef: 'vlog_publish',
        category: 'task_reward',
        status: 'pending_sync',
        createdAt: nowIso,
      },
    ];
    const tasks = buildJoyEarnActivityTasks({
      transactions: txs,
      todayCompletedIds: ['daily_checkin'],
      checkedInToday: true,
    });
    assert.equal(tasks.length, 14);
    assert.ok(tasks.filter((t) => t.category === 'JOY EARN ACTIVITY TASKS').length >= 6);
    assert.ok(tasks.every((t) => ['JOY EARN ACTIVITY TASKS', 'Learning', 'Community', 'Games'].includes(t.category)));
    const checkin = tasks.find((t) => t.id === 'activity_daily_checkin');
    const vlog = tasks.find((t) => t.id === 'activity_community_vlog');
    assert.equal(checkin?.claimStatus, 'claimed');
    assert.equal(checkin?.rewardTxId, 'task_checkin_1');
    assert.equal(checkin?.dailyLimit, 1);
    assert.equal(vlog?.claimStatus, 'pending_verification');
    console.log('✓ S7: JOY EARN ACTIVITY TASKS tracks daily/weekly limits and claim status accurately');
  }

  // S8: Daily / Weekly / Lifetime analytics exclude pending_sync from verified totals and separate Gross/Available/Pending/Withdrawn
  {
    const now = new Date();
    const nowIso = now.toISOString();
    const txs: PointsLedgerEntry[] = [
      {
        txId: 'v1',
        uid: 'u_stats',
        points: 50,
        reason: 'Daily Quiz',
        activityRef: 'daily_quiz',
        category: 'task_reward',
        status: 'verified',
        createdAt: nowIso,
      },
      {
        txId: 'v2',
        uid: 'u_stats',
        points: 50,
        reason: 'Ludo Win',
        activityRef: 'ludo_win',
        category: 'task_reward',
        status: 'verified',
        createdAt: nowIso,
      },
      {
        txId: 'p1',
        uid: 'u_stats',
        points: 75,
        reason: 'Offline Queued Quiz',
        activityRef: 'daily_quiz',
        category: 'task_reward',
        status: 'pending_sync',
        createdAt: nowIso,
      },
      {
        txId: 'ad1',
        uid: 'u_stats',
        points: 1,
        reason: 'Rewarded Ad',
        activityRef: 'verified_rewarded_ad',
        category: 'verified_rewarded_ad',
        status: 'verified',
        createdAt: nowIso,
      },
    ];

    const daily = computeDailyStats({ transactions: txs, todayPointsState: 0, now });
    assert.equal(daily.earnedToday, 101);
    assert.equal(daily.pendingToday, 75);
    assert.equal(daily.rewardedAdsToday, 1);
    assert.equal(daily.gameRewardsToday, 1);

    const weekly = computeWeeklyStats({ uid: 'u_stats', transactions: txs, now });
    assert.equal(weekly.earnedThisWeek, 101);
    assert.equal(weekly.pendingThisWeek, 75);
    assert.equal(weekly.tasksCompletedThisWeek, 2);

    const lifetime = computeLifetimeStats({
      availablePoints: 1200,
      totalEarnedFromVault: 2500,
      eligiblePoints: 140,
      streakDays: 6,
      transactions: txs,
      withdrawals: [
        { status: 'Paid', cashAmount: 100 },
        { status: 'Submitted', cashAmount: 50 },
      ],
      publishedVlogsTotal: 3,
    });
    assert.equal(lifetime.grossLifetimeEarned, 2500);
    assert.equal(lifetime.availableBalance, 1200);
    assert.equal(lifetime.pendingRewardsPoints, 75);
    assert.equal(lifetime.withdrawnUsdTotal, 100);
    assert.equal(lifetime.pendingWithdrawalsUsd, 50);
    console.log('✓ S8: Daily/Weekly/Lifetime analytics separate verified, pending & withdrawn totals cleanly');
  }

  // S9: Weekly reset countdown & deterministic weekly bonus claim NEVER reset wallet or lifetime points
  {
    memoryStorage.clear();
    const initial = readLocalPointsVault();
    saveLocalPointsVault(undefined, {
      ...initial,
      points: 1500,
      totalEarned: 2400,
    });

    const countdown = getTimeUntilWeeklyReset();
    assert.ok(countdown.days >= 0 && countdown.days <= 7);
    assert.ok(countdown.weekKey.includes('-W'));

    const blocked = await claimWeeklyRewardBonus({
      weekKey: countdown.weekKey,
      verifiedTasksThisWeek: 4,
    });
    assert.equal(blocked.status, 'rejected');

    const claimed = await claimWeeklyRewardBonus({
      weekKey: countdown.weekKey,
      verifiedTasksThisWeek: 5,
    });
    assert.equal(claimed.status, 'committed');
    assert.equal(claimed.balance, 1600);

    const after = readLocalPointsVault();
    assert.equal(after.points, 1600);
    assert.equal(after.totalEarned, 2500);

    // Second claim same week is idempotent duplicate
    const dupClaim = await claimWeeklyRewardBonus({
      weekKey: countdown.weekKey,
      verifiedTasksThisWeek: 6,
    });
    assert.equal(dupClaim.status, 'duplicate');
    assert.equal(readLocalPointsVault().points, 1600);
    console.log('✓ S9: Weekly target claim is idempotent and never resets wallet or totalEarned');
  }

  // S10: Privacy-safe leaderboard exposes strictly first name + weekly pts (no email/UID/USD)
  {
    const rows = getPrivacySafeWeeklyLeaderboard({
      currentUserDisplayName: 'Romeela Jutt',
      currentUserWeeklyPoints: 420,
      currentUserStreak: 5,
      rawRows: [
        { displayName: 'Amina Khan', points: 510, streakDays: 8 },
        { displayName: 'Bilal Ahmed', points: 300, streakDays: 3 },
      ],
    });
    assert.equal(rows.length, 3);
    assert.equal(rows[0].firstName, 'Amina');
    assert.equal(rows[1].firstName, 'Romeela');
    assert.equal(rows[1].isCurrentUser, true);
    for (const r of rows) {
      assert.equal((r as any).email, undefined);
      assert.equal((r as any).uid, undefined);
      assert.equal((r as any).approvedBalanceUSD, undefined);
      assert.ok(!r.firstName.includes(' '));
    }
    console.log('✓ S10: Leaderboard strictly privacy-safe (first name + weekly pts only)');
  }

  // S11: AdMob maximum legitimate delivery defaults (AD_AFTER_FEATURE=true, 45s cooldown, 300s app open, 30/day interstitial, 50/day rewarded)
  {
    assert.equal(ADS_CONFIG_VERSION, 'v3_max_legitimate');
    assert.equal(DEFAULT_ADS_CONFIG.ADS_ENABLED, true);
    assert.equal(AD_AFTER_FEATURE, true);
    assert.equal(INTERSTITIAL_COOLDOWN_SECONDS, 45);
    assert.equal(MAX_FULLSCREEN_ADS_PER_DAY, 30);
    assert.equal(MAX_REWARDED_ADS_PER_DAY, 50);
    assert.equal(APP_OPEN_COOLDOWN_SECONDS, 300);

    // Verify legacy v2_smart_reduced localStorage config automatically migrates to v3_max_legitimate
    localStorage.setItem(
      'joyearn_dynamic_ads_config',
      JSON.stringify({
        adsEnabled: true,
        adAfterFeature: false,
        interstitialCooldownSeconds: 300,
        maxFullscreenAdsPerDay: 4,
        configVersion: 'v2_smart_reduced',
      })
    );
    const migrated = getDynamicAdsConfig();
    assert.equal(migrated.adAfterFeature, true);
    assert.equal(migrated.interstitialCooldownSeconds, 45);
    assert.equal(migrated.maxFullscreenAdsPerDay, 30);
    assert.equal(migrated.maxRewardedAdsPerDay, 50);
    assert.equal(migrated.appOpenCooldownSeconds, 300);
    assert.equal(migrated.nativeAdEveryNItems, 4);
    assert.equal(migrated.configVersion, 'v3_max_legitimate');
    console.log('✓ S11: AdMob v3_max_legitimate defaults & legacy v2 migration verified');
  }

  // S12: Persisted App Open Ad 5-minute (300s) cooldown across restarts
  {
    adMobManager.recordAppOpenShown();
    const persistedTs = Number(localStorage.getItem('joyearn_last_app_open_ad_time') || '0');
    assert.ok(persistedTs > 0, 'App Open timestamp must persist to localStorage');
    assert.equal(adMobManager.canShowAppOpenAd('learner@example.com'), false, '300s cooldown must block immediate repeat App Open Ad');
    const restartedInstance = new (adMobManager.constructor as any)();
    assert.equal(restartedInstance.canShowAppOpenAd('learner@example.com'), false, 'Persisted localStorage cooldown must survive app restart');
    console.log('✓ S12: App Open Ad 5-minute cooldown persists across restarts');
  }

  // S13: Native Android JoyEarnAdsController enforces 45s interstitial cooldown, 5m app open cooldown, and independent 30/50/24 caps
  {
    const javaPath = path.join(
      root,
      'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnAdsController.java'
    );
    const javaSrc = fs.readFileSync(javaPath, 'utf8');
    assert.ok(javaSrc.includes('45_000L'));
    assert.ok(javaSrc.includes('300_000L'));
    assert.ok(javaSrc.includes('MAX_INTERSTITIAL_ADS_PER_DAY = 30'));
    assert.ok(javaSrc.includes('MAX_REWARDED_ADS_PER_DAY = 50'));
    assert.ok(javaSrc.includes('MAX_APP_OPEN_ADS_PER_DAY = 24'));
    assert.ok(javaSrc.includes('last_app_open_shown_ms'));
    console.log('✓ S13: Native Android JoyEarnAdsController independent caps & SharedPreferences cooldowns verified');
  }

  // S14: App.tsx safety & bug fixes (no v4.0.0_real_zero_earnings, no hardcoded v2.4.0, joyearn_server_busy normalized, MotionConfig)
  {
    const appSrc = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
    const settingsSrc = fs.readFileSync(path.join(root, 'src/components/SettingsModal.tsx'), 'utf8');
    assert.ok(!appSrc.includes('v4.0.0_real_zero_earnings'));
    assert.ok(!appSrc.includes('Running v2.4.0'));
    assert.ok(
      appSrc.includes('v{APP_VERSION}') ||
      appSrc.includes('v${APP_VERSION}') ||
      settingsSrc.includes('v{APP_VERSION}') ||
      settingsSrc.includes('v${APP_VERSION}')
    );
    assert.ok(appSrc.includes("typeof rawDetail === 'string'") || appSrc.includes("typeof detail === 'string'"));
    assert.ok(appSrc.includes('<MotionConfig'));
    assert.ok(appSrc.includes('EarningDashboardsSection'));
    assert.ok(appSrc.includes('RewardCelebrationOverlay'));
    assert.ok(appSrc.includes("res.status === 'committed'"));
    assert.equal(APP_PACKAGE_ID, 'com.joyearn.rewards.learning');
    assert.equal(APP_VERSION, '1.2.1');
    assert.equal(APP_VERSION_CODE, 3);
    console.log('✓ S14: App.tsx zero-loss migration, bug fixes, MotionConfig & commit-gated celebration verified');
  }

  // S15: RewardCelebrationOverlay, AnimatedNumber, SettingsModal Reduce Motion & VlogsSection real progress bar
  {
    const overlaySrc = fs.readFileSync(path.join(root, 'src/components/RewardCelebrationOverlay.tsx'), 'utf8');
    const settingsSrc = fs.readFileSync(path.join(root, 'src/components/SettingsModal.tsx'), 'utf8');
    const vlogsSrc = fs.readFileSync(path.join(root, 'src/components/VlogsSection.tsx'), 'utf8');
    const animSrc = fs.readFileSync(path.join(root, 'src/components/AnimatedNumber.tsx'), 'utf8');

    assert.ok(overlaySrc.includes('reducedMotion'));
    assert.ok(overlaySrc.includes('Reward Earned!'));
    assert.ok(settingsSrc.includes('useMotionPreferences'));
    assert.ok(settingsSrc.includes('Reduce Motion'));
    assert.ok(vlogsSrc.includes('uploadProgress'));
    assert.ok(animSrc.includes('requestAnimationFrame'));
    console.log('✓ S15: Animations, Reduce Motion toggle & Vlog upload progress components verified');
  }

  // S16: Firestore security rules validate bounded task_reward writes while preserving 10,000 eligible pts = $1 invariants
  {
    const rulesSrc = fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8');
    assert.ok(rulesSrc.includes("request.resource.data.category == 'task_reward'"));
    assert.ok(rulesSrc.includes('request.resource.data.points <= 500'));
    assert.ok(rulesSrc.includes('!exists(/databases/$(database)/documents/users/$(userId)/reward_ledger/$(txId))'));
    assert.ok(rulesSrc.includes("request.resource.data.convertedDollarBalance <= resource.data.get('convertedDollarBalance', 0)"));
    assert.ok(rulesSrc.includes("request.resource.data.totalEligiblePointsEarned == resource.data.get('totalEligiblePointsEarned', 0)"));
    assert.ok(rulesSrc.includes("request.auth.token.email.lower() == 'joyearnlearner@gmail.com'"));
    assert.ok(!rulesSrc.includes('romeelajutt23@gmail.com'));
    console.log('✓ S16: Firestore rules verify bounded task_reward + idempotency + $1/10k + joyearnlearner owner invariant');
  }

  // S17: React Rules-of-Hooks invariant, Vite React dedupe, Owner Email Transfer & Admin Backdoor Removal
  {
    const appSrc = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
    const adminModalSrc = fs.readFileSync(path.join(root, 'src/components/AdminWithdrawalModal.tsx'), 'utf8');
    const walletModalSrc = fs.readFileSync(path.join(root, 'src/components/WalletModal.tsx'), 'utf8');
    const viteCfgSrc = fs.readFileSync(path.join(root, 'vite.config.ts'), 'utf8');

    // Verify all useMemo hooks in App.tsx occur BEFORE the early `if (!authReady)` return
    const authSplashReturnIdx = appSrc.indexOf('if (!authReady) {');
    assert.ok(authSplashReturnIdx > 0, 'App.tsx must contain authReady splash guard');
    const appAfterAuthGuard = appSrc.slice(authSplashReturnIdx);
    assert.equal(/\buseMemo\s*\(/.test(appAfterAuthGuard), false, 'App.tsx must not call useMemo after early !authReady return');
    assert.equal(/\buseEffect\s*\(/.test(appAfterAuthGuard), false, 'App.tsx must not call useEffect after early !authReady return');
    assert.equal(/\buseState\s*\(/.test(appAfterAuthGuard), false, 'App.tsx must not call useState after early !authReady return');

    // Verify AdminWithdrawalModal does not call useMemo after `if (!isOpen` return
    const modalGuardIdx = adminModalSrc.indexOf('if (!isOpen || !isAdmin) return null;');
    assert.ok(modalGuardIdx > 0, 'AdminWithdrawalModal must guard !isOpen || !isAdmin');
    assert.equal(/\buseMemo\s*\(/.test(adminModalSrc.slice(modalGuardIdx)), false, 'AdminWithdrawalModal must not call hooks after early return');

    // Verify Vite React dedupe & optimizeDeps
    assert.ok(viteCfgSrc.includes("dedupe: ['react', 'react-dom'"), 'vite.config.ts must deduplicate react and react-dom');

    // Verify owner transfer & backdoor removal
    assert.ok(adminModalSrc.includes("export const ADMIN_EMAIL = 'joyearnlearner@gmail.com'"));
    assert.equal(/romeelajutt23|joyearn2026|owner2026|fatima362|joyearn_owner_unlocked|joyearn_admin_override/.test(adminModalSrc), false);
    assert.equal(/joyearn_admin_override/.test(walletModalSrc), false);
    localStorage.removeItem('joyearn_last_app_open_ad_time');
    localStorage.removeItem('joyearn_last_fullscreen_ad_time');
    (adMobManager as any).lastAppOpenTimestamp = 0;
    (adMobManager as any).lastFullscreenTimestamp = 0;
    assert.equal(adMobManager.canShowAppOpenAd('joyearnlearner@gmail.com'), false);
    assert.equal(adMobManager.canShowAppOpenAd('romeelajutt23@gmail.com'), true);

    // Verify legacy localStorage ownerEmail auto-migrates to joyearnlearner@gmail.com
    localStorage.setItem(
      'joyearn_live_app_settings',
      JSON.stringify({ general: { ownerEmail: 'romeelajutt23@gmail.com' } })
    );
    (appSettingsService as any).loadFromLocalStorage();
    assert.equal(appSettingsService.getSettings().general.ownerEmail, 'joyearnlearner@gmail.com');
    console.log('✓ S17: Hooks order invariant, React dedupe, owner transfer & admin backdoor removal verified');
  }

  console.log('\nALL 17 LIVE PROTECTION, HOOKS INVARIANT, OWNER TRANSFER & REWARDS SCENARIOS PASSED.');
  process.exit(0);
}

run16Scenarios().catch((err) => {
  console.error('17-scenario suite failed:', err);
  process.exit(1);
});

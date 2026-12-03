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
  commitTaskRewardPoints,
  commitVerifiedRewardedAdPoint,
  readLocalPointsVault,
  saveLocalPointsVault,
} from '../src/services/pointsLedgerService';
import { loadAdminUserLiabilitySummary } from '../src/services/firestoreService';

async function runBugFixesAndLaunchAuditTests() {
  console.log('Running Bug Fixes & Launch Audit Verification Tests...');
  const root = process.cwd();
  memoryStorage.clear();

  // 1. Bug 1: Points ledger transaction uses server baseline & prevents queued_offline vs committed contradictions
  {
    const ledgerSrc = fs.readFileSync(path.join(root, 'src/services/pointsLedgerService.ts'), 'utf8');
    assert.ok(ledgerSrc.includes("export type PointsCommitStatus = 'committed' | 'duplicate' | 'queued_offline' | 'rejected'"));
    assert.ok(ledgerSrc.includes('const serverBaselineVault'), 'runTransaction must compute balances from serverBaselineVault');
    assert.ok(ledgerSrc.includes('const serverCatUpdate = applyCategoryBalances('), 'runTransaction must apply category balances against server data');
    assert.ok(ledgerSrc.includes('serverCat: serverCatUpdate'), 'txOutcome must return authoritative serverCat');

    // Verify Firestore rules handle missing resource.data.points safely via .get('points', 0)
    const rulesSrc = fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8');
    assert.ok(
      rulesSrc.includes("request.resource.data.points - resource.data.get('points', 0) == request.resource.data.taskPoints - resource.data.get('taskPoints', 0)"),
      'firestore.rules must safely default missing resource.data.points via .get("points", 0)'
    );

    // Verify WatchPage awaits outcome and separates rewardPendingIds from rewardClaimedIds
    const watchSrc = fs.readFileSync(path.join(root, 'src/components/WatchPage.tsx'), 'utf8');
    assert.ok(watchSrc.includes('rewardPendingIds'), 'WatchPage must track rewardPendingIds separately from rewardClaimedIds');
    assert.ok(watchSrc.includes("status === 'queued_offline'"), 'WatchPage must check queued_offline outcome');
    assert.ok(watchSrc.includes('Reward Pending Verification'), 'WatchPage must display pending verification state instead of false claimed state');

    // Verify TasksPage awaits outcome and handles rejected / queued_offline cleanly
    const tasksSrc = fs.readFileSync(path.join(root, 'src/components/TasksPage.tsx'), 'utf8');
    assert.ok(tasksSrc.includes('await Promise.resolve('), 'TasksPage must await onEarnPoints outcome');
    assert.ok(tasksSrc.includes('Pending Verification'), 'TasksPage must handle queued_offline status');

    // Verify App.tsx returns PointsCommitStatus from handleAwardTaskPoints & keeps rewarded ad handler non-cash
    const appSrc = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
    assert.ok(appSrc.includes('Promise<PointsCommitStatus | undefined>'), 'handleAwardTaskPoints must return commit status');
    const rewardedFnStart = appSrc.indexOf('const handleEarnVerifiedRewardedPoint');
    const rewardedFnEnd = appSrc.indexOf('const handleSpendPoints');
    const rewardedFnBody = appSrc.slice(rewardedFnStart, rewardedFnEnd);
    assert.ok(
      rewardedFnBody.includes('recordAdRewardVerificationInFirestore') &&
        !rewardedFnBody.includes('commitVerifiedRewardedAdPoint') &&
        !rewardedFnBody.includes('applyAtomicResult'),
      'handleEarnVerifiedRewardedPoint must log non-cash perk audit without mutating wallet points or cash'
    );

    // Functional check: duplicate & rejected do not mutate vault
    const initial = readLocalPointsVault('audit_u1');
    saveLocalPointsVault('audit_u1', { ...initial, points: 100, totalEarned: 100 });
    const badTask = await commitTaskRewardPoints({
      uid: 'audit_u1',
      txId: 'bad_501',
      pointsDelta: 501,
      reason: 'Tampered',
      activityRef: 'daily_quiz',
    });
    assert.equal(badTask.status, 'rejected');
    const badAd = await commitVerifiedRewardedAdPoint({
      uid: 'audit_u1',
      txId: 'unverified_ad',
      adFormat: 'rewarded',
      placement: 'wallet',
      sdkVerified: false,
      adStatus: 'reward_earned',
    });
    assert.equal(badAd.status, 'rejected');
    assert.equal(readLocalPointsVault('audit_u1').points, 100);
    console.log('✓ 1: Bug 1 server-baseline ledger, rules null-guard, and WatchPage/TasksPage/App status sync verified');
  }

  // 2. Bug 2: Notification stability, ref callbacks, cooldown guard & security alert dedupe
  {
    const notifMgrSrc = fs.readFileSync(path.join(root, 'src/components/NotificationManager.tsx'), 'utf8');
    assert.ok(notifMgrSrc.includes('lastReminderCheckAtRef'), 'NotificationManager must enforce reminder cooldown guard');
    assert.ok(notifMgrSrc.includes('onOpenChestRef'), 'NotificationManager must hold callbacks in refs to avoid effect re-runs');
    assert.ok(notifMgrSrc.includes('triggerNotificationRef'), 'NotificationManager must hold triggerNotification in a ref');

    const quizNotifSrc = fs.readFileSync(path.join(root, 'src/components/DailyQuizNotification.tsx'), 'utf8');
    assert.ok(quizNotifSrc.includes('onTriggerNotificationRef'), 'DailyQuizNotification must store onTriggerNotification in a ref');
    assert.ok(quizNotifSrc.includes('onOpenQuizRef'), 'DailyQuizNotification must store onOpenQuiz in a ref');

    const appSrc = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
    assert.ok(appSrc.includes('shownSecurityKeysRef'), 'App.tsx must deduplicate security alerts by dedupeKey');
    assert.ok(appSrc.includes('detail?.body'), 'App.tsx security alert listener must read detail.body emitted by accountSecurityService');
    assert.ok(appSrc.includes('handleNotifOpenChest = useCallback'), 'App.tsx must memoize NotificationManager callbacks above authReady');
    assert.ok(appSrc.includes('const showToast = useCallback'), 'App.tsx must memoize showToast so WatchPage timer is stable');
    assert.ok(appSrc.includes('const handleEarnPoints = useCallback'), 'App.tsx must memoize handleEarnPoints');
    console.log('✓ 2: Bug 2 NotificationManager ref/cooldown stability & security alert dedupe verified');
  }

  // 3. Real Users, Liabilities & Net P&L Dashboard + Hooks Invariant
  {
    const adminSrc = fs.readFileSync(path.join(root, 'src/components/AdminWithdrawalModal.tsx'), 'utf8');
    assert.ok(!adminSrc.includes('useState<number>(250)'), 'AdminWithdrawalModal must not default realDau to fake 250');
    assert.ok(adminSrc.includes('useState<number>(0)'), 'AdminWithdrawalModal must default realDau to honest 0');
    assert.ok(adminSrc.includes('loadAdminUserLiabilitySummary'), 'AdminWithdrawalModal must load real Firestore user liability summary');
    assert.ok(adminSrc.includes('financialOverview = useMemo'), 'AdminWithdrawalModal must compute financialOverview via useMemo');
    assert.ok(adminSrc.includes('joyearn_admin_operating_costs_usd'), 'AdminWithdrawalModal must persist monthly operating cost input');
    assert.ok(adminSrc.includes('Net Available Business Position'), 'AdminWithdrawalModal must render Net Available Business Position');

    const earlyReturnIdx = adminSrc.indexOf('if (!isOpen || !isAdmin) return null;');
    assert.ok(earlyReturnIdx > 0);
    assert.equal(/\buseMemo\s*\(/.test(adminSrc.slice(earlyReturnIdx)), false, 'No hooks allowed after early return in AdminWithdrawalModal');

    // Graceful fallback check for loadAdminUserLiabilitySummary when offline/unconfigured
    const fallbackSummary = await loadAdminUserLiabilitySummary();
    assert.equal(typeof fallbackSummary.totalUsers, 'number');
    assert.equal(typeof fallbackSummary.activeTodayUsers, 'number');
    assert.equal(typeof fallbackSummary.totalEligiblePoints, 'number');
    assert.equal(typeof fallbackSummary.totalConvertedUsd, 'number');
    console.log('✓ 3: Admin Real Business P&L, User Liabilities & Rules-of-Hooks invariant verified');
  }

  // 4. Android WebView Back Callback, Origin Check & Manifest Deep Links
  {
    const webViewSrc = fs.readFileSync(
      path.join(root, 'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnWebViewActivity.java'),
      'utf8'
    );
    assert.ok(webViewSrc.includes('OnBackPressedCallback'), 'JoyEarnWebViewActivity must register OnBackPressedCallback');
    assert.ok(webViewSrc.includes('webView.canGoBack()'), 'OnBackPressedCallback must handle WebView history back navigation');

    const bridgeSrc = fs.readFileSync(
      path.join(root, 'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/AndroidAdMobBridge.java'),
      'utf8'
    );
    assert.ok(bridgeSrc.includes('isTrustedWebViewOrigin()'), 'AndroidAdMobBridge must verify trusted WebView origins');
    assert.ok(bridgeSrc.includes('sanitizeIdentifier('), 'AndroidAdMobBridge must sanitize placement/reason strings');

    const manifestSrc = fs.readFileSync(path.join(root, 'android-studio-project/app/src/main/AndroidManifest.xml'), 'utf8');
    assert.ok(manifestSrc.includes('android:scheme="joyearn" android:host="camera"'), 'AndroidManifest must declare joyearn://camera intent-filter');
    assert.ok(manifestSrc.includes('android:scheme="joyearn" android:host="privacy-options"'), 'AndroidManifest must declare joyearn://privacy-options intent-filter');
    assert.ok(manifestSrc.includes('android:scheme="joyearn" android:host="ad-inspector"'), 'AndroidManifest must declare joyearn://ad-inspector intent-filter');
    console.log('✓ 4: Android WebView back handling, JS bridge origin validation & manifest deep links verified');
  }

  console.log('\nALL BUG FIXES & LAUNCH AUDIT VERIFICATION TESTS PASSED.');
}

runBugFixesAndLaunchAuditTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Bug fixes & launch audit test failed:', err);
    process.exit(1);
  });

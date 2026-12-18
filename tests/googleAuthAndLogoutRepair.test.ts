import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AndroidOAuthBridgePage } from '../src/components/AndroidOAuthBridgePage';

function createStorageMock() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => (map.has(k) ? map.get(k)! : null),
    setItem: (k: string, v: string) => map.set(k, String(v)),
    removeItem: (k: string) => map.delete(k),
    clear: () => map.clear(),
    _raw: map,
  };
}

async function runGoogleAuthAndLogoutRepairTests() {
  const root = process.cwd();
  const read = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');

  const storage = createStorageMock();
  const winObj: any = {
    location: {
      origin: 'https://joyearn.fatimakiduniya362.workers.dev',
      hostname: 'joyearn.fatimakiduniya362.workers.dev',
      protocol: 'https:',
      search: '',
    },
    localStorage: storage,
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => true,
  };
  (globalThis as any).window = winObj;
  (globalThis as any).localStorage = storage;
  (globalThis as any).document = { visibilityState: 'visible', addEventListener: () => {} };

  // 1. Firebase project & OAuth configuration alignment (no stale joyearn-d9ccb references)
  {
    const fbCfg = JSON.parse(read('firebase-applet-config.json'));
    assert.equal(fbCfg.projectId, 'gen-lang-client-0919717194');
    assert.equal(fbCfg.authDomain, 'gen-lang-client-0919717194.firebaseapp.com');
    assert.ok(fbCfg.oAuthClientId && fbCfg.oAuthClientId.includes('487984960453'));
    assert.equal(read('src/services/googleAuth.ts').includes('joyearn-d9ccb'), false);
    console.log('PASS: 1 Firebase gen-lang-client-0919717194 & Google OAuth config alignment verified');
  }

  // 2. Auth error sanitization, diagnostic ref codes & native bridge detection
  {
    const {
      formatAuthErrorMessage,
      getShortAuthErrorRef,
      hasNativeGoogleAuthBridge,
      clearSessionKeepEmailHint,
      saveLastProfile,
      getLastSavedProfile,
    } = await import('../src/services/googleAuth.js');

    const testCodes = [
      'auth/unauthorized-domain',
      'auth/operation-not-allowed',
      'auth/invalid-oauth-client-id',
      'auth/missing-initial-state',
      'auth/internal-error',
      'auth/popup-closed-by-user',
      'auth/user-token-expired',
    ];
    for (const code of testCodes) {
      const msg = formatAuthErrorMessage({ code, message: `Firebase: Error (${code}).` });
      assert.ok(msg.length > 10, `Error message for ${code} must be non-empty`);
      assert.equal(msg.includes('auth/'), false, `Formatted message for ${code} must not expose raw auth/ code`);
      assert.equal(msg.includes('Firebase:'), false, `Formatted message for ${code} must not expose Firebase: prefix`);
      assert.equal(getShortAuthErrorRef({ code }), code.replace('auth/', ''));
    }

    const emailDisabledMsg = formatAuthErrorMessage(
      { code: 'auth/operation-not-allowed', message: 'Firebase: Error (auth/operation-not-allowed).' },
      false,
      'email'
    );
    assert.ok(emailDisabledMsg.includes('Email/password sign-in is not enabled'));
    const googleDisabledMsg = formatAuthErrorMessage(
      { code: 'auth/operation-not-allowed', message: 'Firebase: Error (auth/operation-not-allowed).' },
      false,
      'google'
    );
    assert.ok(googleDisabledMsg.includes('Google sign-in provider is not enabled'));

    assert.equal(hasNativeGoogleAuthBridge(), false);
    winObj.AndroidGoogleAuth = {
      isSupported: () => true,
      startGoogleSignIn: () => true,
    };
    assert.equal(hasNativeGoogleAuthBridge(), true);
    delete winObj.AndroidGoogleAuth;

    // Session clearing on expired token keeps email hint and per-UID points/USD data
    const uid = 'existing_user_uid_555';
    saveLastProfile({ uid, displayName: 'Fatima Khan', email: 'fatima@example.com' });
    storage.setItem(`joyearn_points_${uid}`, '4250');
    storage.setItem(`joyearn_approved_balance_usd_${uid}`, '0.85');

    clearSessionKeepEmailHint();
    assert.equal(getLastSavedProfile(), null, 'Expired session profile must clear');
    assert.equal(storage.getItem('joyearn_user_email'), 'fatima@example.com', 'Saved email hint must survive session expiry');
    assert.equal(storage.getItem('joyearn_userName'), 'Fatima', 'Saved name hint must survive session expiry');
    assert.equal(storage.getItem(`joyearn_points_${uid}`), '4250', 'User points must NEVER reset on session expiry');
    assert.equal(storage.getItem(`joyearn_approved_balance_usd_${uid}`), '0.85', 'User USD balance must NEVER reset');

    console.log('PASS: 2 Diagnostic formatting, native bridge detection & zero-loss session clear verified');
  }

  // 3. Google Sign-In popup-closed-by-user fix & authStateReady startup guard
  {
    const authSrc = read('src/services/googleAuth.ts');
    assert.ok(
      authSrc.includes("if (code === 'auth/popup-closed-by-user' || lowerMsg.includes('popup-closed-by-user')) {\n          throw popupError;\n        }"),
      'googleSignIn must throw directly on popup-closed-by-user instead of triggering signInWithRedirect'
    );
    assert.ok(
      authSrc.includes('await waitForAuthReady(4500);'),
      'initAuth must await Firebase persistence restoration before emitting initial null auth state'
    );
    assert.ok(
      authSrc.includes('signInWithCredential(auth, credential)'),
      'Native Chrome Custom Tabs OAuth callback must exchange credential via signInWithCredential'
    );

    const ledgerSrc = read('src/services/pointsLedgerService.ts');
    assert.ok(
      ledgerSrc.includes('getDocFromServer') && ledgerSrc.includes('!userSnap.exists() && userSnap.metadata?.fromCache'),
      'loadVerifiedUserBalance must check server before classifying a cache miss as new_account'
    );

    const { readLocalPointsVault, saveLocalPointsVault } = await import('../src/services/pointsLedgerService.js');
    const existingUid = 'returning_creator_uid_99';
    saveLocalPointsVault(existingUid, {
      ...readLocalPointsVault(existingUid),
      uid: existingUid,
      points: 9850,
      todayPoints: 120,
      totalEarned: 15400,
      streakDays: 14,
      approvedBalanceUSD: 1.42,
      eligiblePoints: 9850,
      totalEligiblePointsEarned: 15400,
      convertedDollarBalance: 0.42,
      taskPoints: 500,
      dailyRewardPoints: 200,
      referralPoints: 100,
      activityXp: 400,
      lastVerifiedAt: new Date().toISOString(),
    });
    const restored = readLocalPointsVault(existingUid);
    assert.equal(restored.points, 9850);
    assert.equal(restored.approvedBalanceUSD, 1.42);
    assert.equal(restored.convertedDollarBalance, 0.42);
    console.log('PASS: 3 Popup-closed fix, authStateReady guard & balance preservation verified');
  }

  // 4. Android Manifest + WebView Custom Tabs bridge + Bridge UI component
  {
    const authSrc2 = read('src/services/googleAuth.ts');
    assert.ok(
      authSrc2.includes('nativeCredentialExchangeInFlight'),
      'googleAuth.ts must deduplicate concurrent native credential exchanges'
    );

    const manifest = read('android-studio-project/app/src/main/AndroidManifest.xml');
    assert.ok(manifest.includes('android:launchMode="singleTask"'), 'MainActivity must use singleTask launchMode for OAuth deep-link return');
    assert.ok(manifest.includes('android:scheme="joyearn" android:host="auth"'), 'AndroidManifest must register joyearn://auth deep-link filter');
    assert.ok(manifest.includes('android.support.customtabs.action.CustomTabsService'), 'AndroidManifest must declare Custom Tabs <queries> visibility for Android 11+');

    const webView = read('android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnWebViewActivity.java');
    assert.ok(webView.includes('STARTUP_WATCHDOG_TIMEOUT_MS = 15000L'), 'WebView startup watchdog must allow 15s before switching origin');
    assert.ok(webView.includes('addJavascriptInterface(new AndroidGoogleAuthBridge(), "AndroidGoogleAuth")'), 'WebView must expose AndroidGoogleAuth bridge');
    assert.ok(webView.includes('handleNativeGoogleAuthCallback(data)'), 'WebView must parse joyearn://auth fragment tokens');
    assert.ok(webView.includes('consumePendingAuthResult()'), 'AndroidGoogleAuth bridge must expose consumePendingAuthResult');
    assert.ok(webView.includes('deliveringNativeGoogleAuth'), 'WebView must prevent duplicate concurrent native Google auth deliveries');
    assert.ok(webView.includes('data.getQueryParameter("joyearn_oauth")'), 'WebView must strip joyearn_oauth links so App Links never trap WebView on the bridge page');

    const workerSrc = read('worker.ts');
    assert.ok(
      workerSrc.includes("url.pathname.startsWith('/__/auth/')"),
      'worker.ts must proxy Firebase /__/auth/* requests for Chrome Custom Tabs compatibility'
    );

    const appSrc = read('src/App.tsx');
    assert.ok(appSrc.includes("get('joyearn_oauth') === 'android'"), 'App.tsx must route Android Chrome Custom Tab OAuth bridge URL');
    assert.ok(appSrc.includes('setupNativeGoogleAuthBridge()'), 'App.tsx must initialize native Google Auth bridge listener');
    assert.ok(appSrc.includes('clearSessionKeepEmailHint()'), 'App.tsx must preserve user email hint & per-UID balances on session expiry');
    const homeRedirects = (appSrc.match(/setActiveTab\('home'\);/g) || []).length;
    assert.ok(homeRedirects >= 3, 'App.tsx must route native auth, redirect auth, and login success directly to Home');

    const bridgeHtml = renderToStaticMarkup(React.createElement(AndroidOAuthBridgePage));
    assert.ok(bridgeHtml.includes('Continue with Google'));
    assert.ok(bridgeHtml.includes('joyearn://auth#cancelled=1'));
    console.log('PASS: 4 Android Chrome Custom Tabs OAuth bridge & UI verified');
  }

  // 5. Strict Two-Button Premium Login Screen verification
  {
    const { FirstOpenAuthScreen } = await import('../src/components/FirstOpenAuthScreen.js');
    const loginHtml = renderToStaticMarkup(
      React.createElement(FirstOpenAuthScreen, {
        onSuccessAuth: () => {},
        seniorMode: false,
      })
    );

    const buttonMatches = [...loginHtml.matchAll(/<button[^>]*>([\s\S]*?)<\/button>/g)];
    assert.equal(buttonMatches.length, 2, 'Initial login screen MUST render strictly two buttons');

    const stripTags = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    assert.equal(stripTags(buttonMatches[0][1]), 'Sign In', 'Button 1 label must be exact Sign In');
    assert.equal(
      stripTags(buttonMatches[1][1]),
      'Continue with Google',
      'Button 2 label must be exact Continue with Google'
    );

    assert.equal(loginHtml.includes('<a '), false, 'Login screen must not include extra clickable links');
    for (const forbidden of ['Sign Up', 'Register', 'Create Account', 'Forgot Password', 'Facebook', 'Guest']) {
      assert.equal(loginHtml.includes(forbidden), false, `Login screen must not render "${forbidden}"`);
    }

    const authSrc3 = read('src/services/googleAuth.ts');
    assert.ok(
      authSrc3.includes('nativeAuthAttemptSeq'),
      'googleAuth.ts must guard Chrome Custom Tabs resume timers against attempt-sequence races'
    );
    const appSrc2 = read('src/App.tsx');
    assert.ok(
      appSrc2.includes('isFirestoreServiceUnavailableBlocked()'),
      'App.tsx must guard background startup Firestore calls when Firestore service is unavailable'
    );

    console.log('PASS: 5 Exact two-button login UI & race-free OAuth guards verified');
  }

  // 6. Account Linking security, unverified-email rejection & log redaction
  {
    const { GoogleAuthProvider } = await import('firebase/auth');
    const {
      capturePendingLinkCredential,
      getPendingLinkEmail,
      clearPendingLinkCredential,
      resolvePendingCredentialLink,
      recordAuthDiagnostic,
    } = await import('../src/services/googleAuth.js');
    const { crashlytics } = await import('../src/services/crashlytics.js');

    const fakeGoogleCred = GoogleAuthProvider.credential('fake.id.token', 'fake_access_token');

    // Never auto-merge unverified email accounts
    const captured = capturePendingLinkCredential(
      { code: 'auth/account-exists-with-different-credential', customData: { email: 'alice@example.com' } },
      fakeGoogleCred
    );
    assert.deepEqual(captured, { email: 'alice@example.com' });
    assert.equal(getPendingLinkEmail(), 'alice@example.com');
    assert.equal(storage.getItem('pendingGoogleLink'), null, 'Pending credential must never be written to localStorage');

    let linkedCalled = 0;
    const unverifiedRes = await resolvePendingCredentialLink(
      { uid: 'uid_alice_1', email: 'alice@example.com', emailVerified: false },
      async () => {
        linkedCalled += 1;
      }
    );
    assert.equal(unverifiedRes, 'skipped_unverified', 'Unverified email account must NEVER be auto-merged');
    assert.equal(linkedCalled, 0);

    // Never merge mismatched email (even if displayName would match)
    capturePendingLinkCredential(
      { code: 'auth/account-exists-with-different-credential', customData: { email: 'alice@example.com' } },
      fakeGoogleCred
    );
    const mismatchRes = await resolvePendingCredentialLink(
      { uid: 'uid_bob_2', email: 'bob@example.com', emailVerified: true },
      async () => {
        linkedCalled += 1;
      }
    );
    assert.equal(mismatchRes, 'skipped_mismatch', 'Different email must NEVER be auto-linked');
    assert.equal(linkedCalled, 0);

    // Verified matching email links strictly to existing UID
    const linkedRes = await resolvePendingCredentialLink(
      { uid: 'uid_alice_1', email: 'Alice@Example.com', emailVerified: true },
      async (u: any) => {
        assert.equal(u.uid, 'uid_alice_1');
        linkedCalled += 1;
      }
    );
    assert.equal(linkedRes, 'linked', 'Verified owner signing in with matching email must link on original UID');
    assert.equal(linkedCalled, 1);
    assert.equal(getPendingLinkEmail(), null, 'Pending link credential must clear after linking');

    clearPendingLinkCredential();

    // Crashlytics / auth diagnostic logs must redact Bearer tokens, API keys, and emails
    recordAuthDiagnostic(
      'audit_probe',
      new Error('Bearer secret_tok_999 failed for alice@example.com with AIzaSyDummySecret123456789012345')
    );
    const savedLogs = storage.getItem('joyearn_crash_logs') || '';
    assert.equal(savedLogs.includes('secret_tok_999'), false, 'Logs must redact Bearer tokens');
    assert.equal(savedLogs.includes('alice@example.com'), false, 'Logs must redact email PII');
    assert.equal(savedLogs.includes('AIzaSyDummySecret'), false, 'Logs must redact API keys');
    crashlytics.clearCrashLogs();

    console.log('PASS: 6 Account linking safety, unverified rejection & log redaction verified');
  }

  console.log('ALL GOOGLE AUTH & LOGOUT REPAIR TESTS PASSED!');
}

runGoogleAuthAndLogoutRepairTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Google Auth repair test suite failed:', err);
    process.exit(1);
  });

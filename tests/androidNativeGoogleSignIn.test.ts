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

function flushMicrotasks() {
  return new Promise((resolve) => setTimeout(resolve, 25));
}

async function runAndroidNativeGoogleSignInTests() {
  const root = process.cwd();
  const read = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');

  const storage = createStorageMock();
  const dispatchedEvents: Array<{ type: string; detail: any }> = [];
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
    dispatchEvent: (ev: any) => {
      dispatchedEvents.push({ type: ev?.type, detail: ev?.detail });
      return true;
    },
  };
  (globalThis as any).window = winObj;
  (globalThis as any).localStorage = storage;
  (globalThis as any).document = { visibilityState: 'visible', addEventListener: () => {} };
  (globalThis as any).CustomEvent = class MockCustomEvent {
    type: string;
    detail: any;
    constructor(type: string, init?: { detail?: any }) {
      this.type = type;
      this.detail = init?.detail;
    }
  };

  const {
    getNativeGoogleAuthBridgeMode,
    hasNativeCredentialManagerBridge,
    hasNativeGoogleAuthBridge,
    googleSignIn,
    setupNativeGoogleAuthBridge,
    completeNativeGoogleAuthPayload,
    formatAuthErrorMessage,
    logout,
  } = await import('../src/services/googleAuth.js');

  // 1. Bridge mode detection
  {
    delete winObj.AndroidGoogleAuth;
    assert.equal(getNativeGoogleAuthBridgeMode(), 'none');
    assert.equal(hasNativeCredentialManagerBridge(), false);
    assert.equal(hasNativeGoogleAuthBridge(), false);

    winObj.AndroidGoogleAuth = {
      isSupported: () => false,
      getBridgeMode: () => 'credential_manager',
      startNativeGoogleSignIn: () => true,
      startGoogleSignIn: () => true,
    };
    assert.equal(getNativeGoogleAuthBridgeMode(), 'none');
    assert.equal(hasNativeCredentialManagerBridge(), false);
    assert.equal(hasNativeGoogleAuthBridge(), false);

    winObj.AndroidGoogleAuth = {
      isSupported: () => true,
      getBridgeMode: () => 'custom_tabs',
      startGoogleSignIn: () => true,
    };
    assert.equal(getNativeGoogleAuthBridgeMode(), 'custom_tabs');
    assert.equal(hasNativeCredentialManagerBridge(), false);
    assert.equal(hasNativeGoogleAuthBridge(), true);

    winObj.AndroidGoogleAuth = {
      isSupported: () => true,
      getBridgeMode: () => 'credential_manager',
      startNativeGoogleSignIn: () => true,
      startGoogleSignIn: () => true,
    };
    assert.equal(getNativeGoogleAuthBridgeMode(), 'credential_manager');
    assert.equal(hasNativeCredentialManagerBridge(), true);
    assert.equal(hasNativeGoogleAuthBridge(), true);
    console.log('PASS: 1 Bridge mode detection (credential_manager, custom_tabs, none, unsupported) verified');
  }

  // 2. googleSignIn prefers native Credential Manager bridge & handles cancel/errors cleanly
  {
    let nativeCalls = 0;
    let customTabCalls = 0;
    let signOutCalls = 0;
    let triggerPayload: any = null;

    winObj.AndroidGoogleAuth = {
      isSupported: () => true,
      getBridgeMode: () => 'credential_manager',
      startNativeGoogleSignIn: () => {
        nativeCalls += 1;
        setTimeout(() => {
          winObj.__joyearnOnNativeGoogleAuth(JSON.stringify(triggerPayload));
        }, 10);
        return true;
      },
      startGoogleSignIn: () => {
        customTabCalls += 1;
        return true;
      },
      signOutNative: () => {
        signOutCalls += 1;
      },
      consumePendingAuthResult: () => null,
    };

    setupNativeGoogleAuthBridge();

    // 2a. Cancellation rejects with auth/popup-closed-by-user and never launches Custom Tabs
    triggerPayload = { cancelled: true, provider: 'credential_manager' };
    let caught: any = null;
    try {
      await googleSignIn();
    } catch (err) {
      caught = err;
    }
    assert.equal(caught?.code, 'auth/popup-closed-by-user');
    assert.equal(nativeCalls, 1);
    assert.equal(customTabCalls, 0);

    // 2b. Distinct error mapping for native errors
    const errorCases = [
      { errorCode: 'no-google-account', expectedCode: 'auth/no-google-account' },
      { errorCode: 'credential-manager-unavailable', expectedCode: 'auth/credential-manager-unavailable' },
      { errorCode: 'invalid-oauth-client-id', expectedCode: 'auth/invalid-oauth-client-id' },
      { errorCode: 'network-request-failed', expectedCode: 'auth/network-request-failed' },
      { errorCode: 'invalid-credential', expectedCode: 'auth/invalid-credential' },
    ];
    for (const ec of errorCases) {
      triggerPayload = { errorCode: ec.errorCode, error: `Simulated ${ec.errorCode}`, provider: 'credential_manager' };
      caught = null;
      try {
        await googleSignIn();
      } catch (err) {
        caught = err;
      }
      assert.equal(caught?.code, ec.expectedCode, `Expected ${ec.expectedCode} for ${ec.errorCode}`);
      const enMsg = formatAuthErrorMessage(caught, false);
      const urMsg = formatAuthErrorMessage(caught, true);
      assert.ok(enMsg.length > 10 && !enMsg.includes('auth/') && !enMsg.includes('Firebase:'));
      assert.ok(urMsg.length > 10 && !urMsg.includes('auth/') && !urMsg.includes('Firebase:'));
    }

    // 2c. __joyearnOnNativeAuthResumed must NOT falsely cancel while credential_manager is active
    let resumeCheckResult = 'pending';
    winObj.AndroidGoogleAuth.startNativeGoogleSignIn = () => {
      nativeCalls += 1;
      setTimeout(() => {
        winObj.__joyearnOnNativeAuthResumed();
      }, 5);
      setTimeout(() => {
        winObj.__joyearnOnNativeGoogleAuth({
          errorCode: 'no-google-account',
          error: 'No account',
          provider: 'credential_manager',
        });
      }, 45);
      return true;
    };
    try {
      await googleSignIn();
    } catch (err: any) {
      resumeCheckResult = err?.code;
    }
    assert.equal(resumeCheckResult, 'auth/no-google-account', 'onResume must not synthesize cancel during Credential Manager flow');

    // 2d. Missing credential payload rejects honestly with auth/invalid-credential
    caught = null;
    try {
      await completeNativeGoogleAuthPayload({ provider: 'credential_manager' });
    } catch (err) {
      caught = err;
    }
    assert.equal(caught?.code, 'auth/invalid-credential');

    // 2e. Explicit logout invokes native credential state clearing
    await logout();
    assert.equal(signOutCalls, 1, 'logout() must invoke AndroidGoogleAuth.signOutNative()');
    await flushMicrotasks();
    console.log('PASS: 2 Native Credential Manager invocation, error mapping, resume guard & signOutNative verified');
  }

  // 3. Embedded WebView without native bridge throws honest operation-not-supported-in-this-environment
  {
    delete winObj.AndroidGoogleAuth;
    const prevHost = winObj.location.hostname;
    winObj.location.hostname = 'appassets.androidplatform.net';
    let caught: any = null;
    try {
      await googleSignIn();
    } catch (err) {
      caught = err;
    } finally {
      winObj.location.hostname = prevHost;
    }
    assert.equal(caught?.code, 'auth/operation-not-supported-in-this-environment');
    assert.equal(caught?.isUnsupportedWebView, true);
    console.log('PASS: 3 Embedded WebView without bridge reports honest unsupported error');
  }

  // 4. Native Android source & security checks
  {
    const helper = read('android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnCredentialAuthHelper.java');
    assert.ok(helper.includes('CredentialManager.create(activity)'), 'Helper must use Jetpack CredentialManager');
    assert.ok(helper.includes('GetGoogleIdOption.Builder()'), 'Helper must use GetGoogleIdOption');
    assert.equal(helper.includes('setNonce'), false, 'Helper MUST omit setNonce because Firebase JS GoogleAuthProvider.credential has no rawNonce arg');
    assert.ok(helper.includes('endsWith(".apps.googleusercontent.com")'), 'Helper must validate Google Web OAuth Client ID format');
    assert.ok(helper.includes('AtomicBoolean inFlight'), 'Helper must enforce single-flight guard');
    assert.ok(helper.includes('clearCredentialStateAsync'), 'Helper must clear Credential Manager state on explicit logout');
    assert.ok(helper.includes('GetCredentialCancellationException'));
    assert.ok(helper.includes('NoCredentialException'));
    assert.ok(helper.includes('GetCredentialUnsupportedException'));
    assert.ok(helper.includes('GetCredentialProviderConfigurationException'));
    assert.ok(helper.includes('GetCredentialInterruptedException'));
    assert.equal(/Log\.(d|i|v|w|e)\(/.test(helper), false, 'Helper must never log ID tokens, emails, or credentials');

    const webView = read('android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnWebViewActivity.java');
    assert.ok(webView.includes('private boolean isTrustedAuthOrigin('), 'WebView must enforce origin validation');
    assert.ok(webView.includes('public String getBridgeMode()'));
    assert.ok(webView.includes('public boolean startNativeGoogleSignIn()'));
    assert.ok(webView.includes('public void signOutNative()'));
    assert.ok(webView.includes('BuildConfig.GOOGLE_WEB_CLIENT_ID'));
    assert.ok(webView.includes('!credentialManagerAuthInFlight'), 'onResume must skip resume cancel while Credential Manager is in flight');
    assert.ok(webView.includes('credentialAuthHelper.shutdown()'));
    assert.ok(webView.includes('credentialAuthHelper.cancelActiveRequest()'));
    // Every bridge entry point & credential delivery must check isTrustedAuthOrigin
    const originGuardCalls = (webView.match(/isTrustedAuthOrigin\(/g) || []).length;
    assert.ok(originGuardCalls >= 7, `Expected >= 7 isTrustedAuthOrigin guards, found ${originGuardCalls}`);

    const gradle = read('android-studio-project/app/build.gradle');
    assert.ok(gradle.includes('androidx.credentials:credentials:1.3.0'));
    assert.ok(gradle.includes('androidx.credentials:credentials-play-services-auth:1.3.0'));
    assert.ok(gradle.includes('com.google.android.libraries.identity.googleid:googleid:1.1.1'));
    assert.ok(gradle.includes('GOOGLE_WEB_CLIENT_ID'));
    assert.ok(gradle.includes('firebase-applet-config.json'));

    const proguard = read('android-studio-project/app/proguard-rules.pro');
    assert.ok(proguard.includes('JoyEarnCredentialAuthHelper'));
    assert.ok(proguard.includes('androidx.credentials.**'));
    assert.ok(proguard.includes('com.google.android.libraries.identity.googleid.**'));
    console.log('PASS: 4 Native Android helper, origin-scoped bridge, Gradle deps & ProGuard verified');
  }

  // 5. Upload retry & media preservation across all 5 upload surfaces + App modal routing
  {
    const appSrc = read('src/App.tsx');
    assert.ok(appSrc.includes("if (activeModalRef.current !== 'auth')"), 'App.tsx must not navigate away to home during in-app auth modal sign-in');
    assert.ok(appSrc.includes("onOpenAuth={() => setActiveModal('auth')}"), 'ProfilePage must receive onOpenAuth');
    assert.ok(appSrc.includes('onAuthSuccess={() => setActiveModal(null)}'), 'GoogleAuthModal must close cleanly via onAuthSuccess');
    assert.ok(appSrc.includes("onRequireAuth={() => setActiveModal('auth')}"), 'CameraStudioModal & GalleryUploadModal must receive onRequireAuth');

    const modalSrc = read('src/components/GoogleAuthModal.tsx');
    assert.ok(modalSrc.includes('onAuthSuccess?: (user: AppUser) => void'));
    assert.ok(modalSrc.includes('Continue with Google'));
    for (const forbidden of ['emailPasswordSignIn', 'emailPasswordRegister', 'sendPasswordReset', 'type="password"', 'Create Account', 'Forgot Password']) {
      assert.equal(modalSrc.includes(forbidden), false, `GoogleAuthModal must not contain "${forbidden}"`);
    }

    const firstOpenSrc = read('src/components/FirstOpenAuthScreen.tsx');
    assert.ok(firstOpenSrc.includes('Continue with Google'));
    for (const forbidden of ['emailPasswordSignIn', 'type="password"', 'type="email"', 'Create Account', 'Forgot Password', 'Guest', 'showSignInForm', '>Sign In<']) {
      assert.equal(firstOpenSrc.includes(forbidden), false, `FirstOpenAuthScreen must not contain "${forbidden}"`);
    }

    const onboardSrc = read('src/components/OnboardingGoogleModal.tsx');
    assert.ok(onboardSrc.includes('Continue with Google'));
    assert.equal(onboardSrc.includes('Explore as Guest'), false, 'OnboardingGoogleModal must not contain Guest Login');

    const settingsSrc = read('src/components/SettingsModal.tsx');
    assert.equal(settingsSrc.includes('type="password"'), false, 'SettingsModal must not render password inputs');
    assert.equal(settingsSrc.includes('Sign In with Google or Email'), false, 'SettingsModal must not reference Email login');
    assert.ok(settingsSrc.includes('Continue with Google'));

    const helperSrc = read('android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnCredentialAuthHelper.java');
    assert.equal(/email sign-in|sign in with email/i.test(helperSrc), false, 'Native helper messages must not mention Email Sign-In');

    const uploadFiles = [
      'src/components/VlogsSection.tsx',
      'src/components/VlogShortsModal.tsx',
      'src/components/ProfilePage.tsx',
      'src/components/CameraStudioModal.tsx',
      'src/components/GalleryUploadModal.tsx',
    ];
    for (const rel of uploadFiles) {
      const src = read(rel);
      assert.ok(
        src.includes('pendingAuthRetryRef') || src.includes('pendingQuickRetryRef'),
        `${rel} must track pending upload retry across authentication`
      );
    }
    console.log('PASS: 5 Post-auth upload retry & non-destructive modal flow verified');
  }

  console.log('ALL ANDROID NATIVE GOOGLE SIGN-IN TESTS PASSED!');
}

runAndroidNativeGoogleSignInTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Android native Google Sign-In test suite failed:', err);
    process.exit(1);
  });

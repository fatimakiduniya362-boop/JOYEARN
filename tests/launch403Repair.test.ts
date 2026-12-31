import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { handleAdMobWorkerRequest } from '../worker';
import { FirstOpenAuthScreen } from '../src/components/FirstOpenAuthScreen';
import { AndroidBottomNav } from '../src/components/AndroidBottomNav';

async function runLaunch403RepairTests() {
  const root = process.cwd();
  const read = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');

  // 1. Android launch, WebView redirect, timeout, HTTPS & asset integrity guards
  const mainActivity = read('android-studio-project/app/src/main/java/com/joyearn/rewards/learning/MainActivity.java');
  const webViewActivity = read('android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnWebViewActivity.java');
  const chromeClient = read('android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnWebChromeClient.java');
  const adMobBridge = read('android-studio-project/app/src/main/java/com/joyearn/rewards/learning/AndroidAdMobBridge.java');
  const manifestXml = read('android-studio-project/app/src/main/AndroidManifest.xml');
  const stringsXml = read('android-studio-project/app/src/main/res/values/strings.xml');

  const allowedHostFn = webViewActivity.slice(
    webViewActivity.indexOf('isAllowedInAppWebViewHost'),
    webViewActivity.indexOf('isBlockedOrRestrictedLaunchHost')
  );
  assert.equal(allowedHostFn.includes('.run.app'), false, 'isAllowedInAppWebViewHost must NOT trust .run.app');

  for (const [label, src] of [
    ['MainActivity.java', mainActivity],
    ['JoyEarnWebChromeClient.java', chromeClient],
    ['AndroidAdMobBridge.java', adMobBridge],
    ['AndroidManifest.xml', manifestXml],
    ['strings.xml', stringsXml],
  ]) {
    assert.equal(src.includes('.run.app'), false, `${label} must NOT trust or launch any .run.app preview origin`);
    assert.equal(src.includes('ais-pre-'), false, `${label} must NOT reference retired ais-pre URL`);
  }
  assert.equal(webViewActivity.includes('ais-pre-'), false, 'JoyEarnWebViewActivity must NOT reference retired ais-pre URL');

  assert.ok(mainActivity.includes('extends JoyEarnWebViewActivity'), 'MainActivity must launch JoyEarnWebViewActivity');
  assert.ok(mainActivity.includes('sanitizeLaunchUrlForApp(data)'), 'MainActivity.onNewIntent must sanitize intent URLs');
  assert.ok(
    webViewActivity.includes('APP_ORIGIN =\n        "https://joyearn.fatimakiduniya362.workers.dev"'),
    'JoyEarnWebViewActivity APP_ORIGIN must point to live Workers domain'
  );
  assert.ok(
    webViewActivity.includes('BUNDLED_FALLBACK_URL =\n        "https://appassets.androidplatform.net/index.html"'),
    'JoyEarnWebViewActivity must keep local bundled fallback URL'
  );
  assert.ok(webViewActivity.includes('STARTUP_WATCHDOG_TIMEOUT_MS'), 'Startup watchdog must guard against slow/hanging networks');
  assert.ok(webViewActivity.includes('isBlockedOrRestrictedLaunchHost'), 'Must prevent restricted Google Docs/Drive/Accounts redirects during launch');
  assert.ok(webViewActivity.includes('MIXED_CONTENT_NEVER_ALLOW'), 'WebView must enforce HTTPS / disallow mixed content');
  assert.ok(webViewActivity.includes('cleanRel.contains("..")'), 'Local asset interceptor must block path traversal');
  assert.ok(manifestXml.includes('android:usesCleartextTraffic="false"'), 'AndroidManifest must enforce HTTPS');
  assert.ok(manifestXml.includes('android:host="joyearn.fatimakiduniya362.workers.dev"'), 'App Links host must be Workers domain');

  // 2. No dead .run.app portal URLs in React modals or release guide
  const settingsModal = read('src/components/SettingsModal.tsx');
  const privacyModal = read('src/components/PrivacyPolicyModal.tsx');
  const playGuide = read('android-release/PLAY_STORE_AAB_GUIDE.md');
  const appSrc = read('src/App.tsx');

  assert.equal(settingsModal.includes('.run.app'), false, 'SettingsModal must not point to .run.app');
  assert.equal(privacyModal.includes('.run.app'), false, 'PrivacyPolicyModal must not point to .run.app');
  assert.equal(playGuide.includes('.run.app'), false, 'PLAY_STORE_AAB_GUIDE.md must not point to .run.app');
  assert.ok(settingsModal.includes('https://joyearn.fatimakiduniya362.workers.dev/delete-account'));
  assert.ok(privacyModal.includes('https://joyearn.fatimakiduniya362.workers.dev/delete-account'));
  assert.ok(appSrc.includes("window.location.pathname === '/delete-account'"), 'App.tsx must handle /delete-account route cleanly');

  // 3. Worker API vs SPA separation and missing asset guard
  {
    const mockAssets = {
      fetch: async (req: Request) => {
        const pathname = new URL(req.url).pathname;
        if (pathname === '/' || pathname.startsWith('/assets/missing')) {
          return new Response('<!doctype html><div id="root"></div>', {
            status: 200,
            headers: { 'Content-Type': 'text/html; charset=utf-8' },
          });
        }
        return new Response('ok', { status: 200 });
      },
    };

    const api404 = await handleAdMobWorkerRequest(
      new Request('https://joyearn.fatimakiduniya362.workers.dev/api/v1/unknown-endpoint'),
      { ASSETS: mockAssets }
    );
    assert.equal(api404.status, 404, 'Unmatched /api/* routes must return HTTP 404 JSON, not SPA index.html');
    assert.ok((api404.headers.get('content-type') || '').includes('application/json'));

    const missingChunk = await handleAdMobWorkerRequest(
      new Request('https://joyearn.fatimakiduniya362.workers.dev/assets/missing-old-chunk.js'),
      { ASSETS: mockAssets }
    );
    assert.equal(missingChunk.status, 404, 'Missing /assets/* must return 404 instead of SPA text/html MIME poisoning');

    const rootPage = await handleAdMobWorkerRequest(
      new Request('https://joyearn.fatimakiduniya362.workers.dev/'),
      { ASSETS: mockAssets }
    );
    assert.equal(rootPage.status, 200);
    assert.ok((await rootPage.text()).includes('id="root"'));

    const appAds = await handleAdMobWorkerRequest(
      new Request('https://joyearn.fatimakiduniya362.workers.dev/app-ads.txt'),
      {}
    );
    assert.equal(appAds.status, 200);
    assert.ok((await appAds.text()).includes('pub-9417570083314502'));

    const wranglerCfg = JSON.parse(read('wrangler.jsonc'));
    assert.deepEqual(
      wranglerCfg.assets?.run_worker_first,
      ['/api/*', '/assets/*', '/__/*'],
      'wrangler.jsonc must route /api/*, /assets/*, and /__/* through worker.ts before SPA fallback'
    );

    const firebaseJson = JSON.parse(read('firebase.json'));
    assert.equal(firebaseJson.storage?.rules, 'storage.rules', 'firebase.json must wire storage.rules');
    assert.equal(firebaseJson.firestore?.rules, 'firestore.rules', 'firebase.json must wire firestore.rules');

    const firebaserc = JSON.parse(read('.firebaserc'));
    assert.equal(firebaserc.projects?.default, 'gen-lang-client-0919717194');

    const gradleSrc = read('android-studio-project/app/build.gradle');
    assert.ok(
      gradleSrc.includes('ANDROID_VERSION_CODE') && gradleSrc.includes('ANDROID_VERSION_NAME'),
      'build.gradle must support optional versionCode/versionName bump for Play Store updates'
    );

    const releaseScript = read('android-release/generate-aab.sh');
    assert.equal(releaseScript.includes('-genkeypair'), false, 'generate-aab.sh must NEVER generate a replacement keystore');
    assert.equal(releaseScript.includes('joyearn2026!'), false, 'generate-aab.sh must NEVER contain hardcoded keystore passwords');
  }

  // 4. Service Worker & dev preview host hygiene in vite.config.ts, server.ts, and src/main.tsx
  const viteCfg = read('vite.config.ts');
  const serverTs = read('server.ts');
  const mainTsx = read('src/main.tsx');
  assert.ok(viteCfg.includes('navigateFallbackDenylist'), 'VitePWA workbox must exclude /api/ and verification files');
  assert.ok(viteCfg.includes('cleanupOutdatedCaches: true'), 'VitePWA must purge outdated SW caches');
  assert.ok(viteCfg.includes('allowedHosts: true'), 'vite.config.ts must allow proxied dev preview Host headers');
  assert.ok(serverTs.includes('allowedHosts: true'), 'server.ts Vite middleware must allow proxied dev preview Host headers');
  assert.ok(serverTs.includes("reqPath === '/sw.js'"), 'server.ts must serve self-unregistering SW cleanup script in dev mode');
  assert.ok(serverTs.includes("app.use('/api'"), 'server.ts must separate unmatched /api/* routes from SPA HTML fallback');
  assert.ok(mainTsx.includes('import.meta.env.DEV'), 'main.tsx must unregister stale SWs during dev preview');
  assert.ok(mainTsx.includes("window.location.hostname === 'appassets.androidplatform.net'"), 'main.tsx must skip/unregister SW on local APK WebView origin');

  // 5. Launch without Google login + all 5 bottom navigation tabs render cleanly
  const authHtml = renderToStaticMarkup(
    React.createElement(FirstOpenAuthScreen, {
      onSuccessAuth: () => {},
      seniorMode: false,
    })
  );
  assert.equal(authHtml.includes('Sign In'), false, 'Login screen must not render separate email Sign In button');
  assert.ok(authHtml.includes('Continue with Google'), 'App must render Continue with Google button');

  const navHtml = renderToStaticMarkup(
    React.createElement(AndroidBottomNav, {
      activeTab: 'home',
      onSelectTab: () => {},
      seniorMode: false,
      reducedMotion: true,
    })
  );
  for (const label of ['PAST PAPERS', 'GAMES', 'TASKS', 'VIOLET', 'SAVE']) {
    assert.ok(navHtml.includes(`aria-label="${label}"`), `Bottom tab ${label} must render`);
  }

  console.log('✅ HTTP 403 Launch Repair, Redirect Guard & Worker Separation Suite PASSED');
}

runLaunch403RepairTests().catch((err) => {
  console.error('❌ HTTP 403 Launch Repair Suite FAILED:', err);
  process.exit(1);
});

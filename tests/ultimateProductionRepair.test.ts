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

async function runUltimateProductionRepairTests() {
  const root = process.cwd();
  const read = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');

  // Ensure global browser stubs for runtime checks
  const storage = createStorageMock();
  const winObj: any = {
    location: { origin: 'https://joyearn.fatimakiduniya362.workers.dev', hostname: 'joyearn.fatimakiduniya362.workers.dev', protocol: 'https:' },
    localStorage: storage,
    addEventListener: () => {},
    removeEventListener: () => {},
  };
  (globalThis as any).window = winObj;
  (globalThis as any).localStorage = storage;
  (globalThis as any).document = { visibilityState: 'visible', addEventListener: () => {} };

  // 1. Global Auth & WebView Safety
  {
    const { isEmbeddedAndroidWebView, isLegacyLocalProfileUid } = await import('../src/services/googleAuth.js');
    assert.equal(isLegacyLocalProfileUid(null), true);
    assert.equal(isLegacyLocalProfileUid('guest'), true);
    assert.equal(isLegacyLocalProfileUid('local'), true);
    assert.equal(isLegacyLocalProfileUid('joy_12345'), true);
    assert.equal(isLegacyLocalProfileUid('firebaseUidAbc123'), false);

    assert.equal(isEmbeddedAndroidWebView(), false);
    winObj.AndroidAdMob = {};
    assert.equal(isEmbeddedAndroidWebView(), true);
    delete winObj.AndroidAdMob;

    winObj.location.hostname = 'appassets.androidplatform.net';
    assert.equal(isEmbeddedAndroidWebView(), true);
    winObj.location.hostname = 'joyearn.fatimakiduniya362.workers.dev';

    const authSource = read('src/services/googleAuth.ts');
    assert.ok(authSource.includes('isEmbeddedAndroidWebView()'), 'googleSignIn must guard against Chrome Custom Tabs OAuth loop in WebView');
    assert.ok(authSource.includes('auth/operation-not-supported-in-this-environment'));

    const webViewSource = read('android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnWebViewActivity.java');
    assert.ok(webViewSource.includes('setSupportMultipleWindows(false)'));
    assert.ok(webViewSource.includes('CookieManager.getInstance().flush()'));

    const firestoreSource = read('src/services/firestoreService.ts');
    assert.ok(firestoreSource.includes('ensureAuthenticatedFirestoreUser'));
    assert.ok(firestoreSource.includes('waitForAuthReady'));

    const checkedComponents = [
      'src/components/VlogsSection.tsx',
      'src/components/EntertainmentHomeFeed.tsx',
      'src/components/ReelsViewer.tsx',
      'src/components/VlogShortsModal.tsx',
      'src/components/WatchPage.tsx',
      'src/components/LiveStreamModal.tsx',
      'src/components/SafetyModerationModal.tsx',
    ];
    for (const file of checkedComponents) {
      const src = read(file);
      assert.ok(
        src.includes('ensureAuthenticatedFirebaseUser'),
        `${file} must use centralized ensureAuthenticatedFirebaseUser`
      );
      assert.equal(
        src.includes('Sign in with Google to'),
        false,
        `${file} must not lock social actions to Google-only wording`
      );
      assert.equal(
        src.includes('Please sign in with Google'),
        false,
        `${file} must allow Email/Password & Google users via unified JoyEarn auth copy`
      );
    }
    console.log('PASS: 1 Global authentication centralization & Android WebView session checks');
  }

  // 2. Live Rooms Firestore Fallback & Security Rules
  {
    const liveService = read('src/services/liveStreamService.ts');
    assert.ok(liveService.includes("collection(db, 'live_rooms')"));
    assert.ok(liveService.includes('isStaticOrWorkerOrigin()'));
    assert.ok(liveService.includes('onSnapshot'));
    assert.ok(liveService.includes('limit(50)'));
    assert.ok(liveService.includes('disconnect'));

    const rules = read('firestore.rules');
    assert.ok(rules.includes('match /live_rooms/{roomId}'));
    assert.ok(rules.includes('match /messages/{messageId}'));
    assert.ok(rules.includes('match /viewers/{viewerUid}'));
    assert.ok(rules.includes('match /users/{userId}'));
    assert.ok(rules.includes('match /withdrawals/{withdrawalId}'));
    assert.ok(rules.includes('match /ad_reward_verifications/{txId}'));

    const blueprint = JSON.parse(read('firebase-blueprint.json'));
    assert.ok(blueprint.entities.LiveRoom, 'firebase-blueprint.json must include LiveRoom entity');
    assert.ok(blueprint.entities.LiveRoomMessage, 'firebase-blueprint.json must include LiveRoomMessage entity');
    assert.ok(blueprint.firestore['/live_rooms/{roomId}']);
    console.log('PASS: 2 Live Rooms Worker/Android Firestore sync & security rules checks');
  }

  // 3. AdMob SSV Nonce Bridge Passthrough + UID Normalization
  {
    const bridgeJava = read('android-studio-project/app/src/main/java/com/joyearn/rewards/learning/AndroidAdMobBridge.java');
    assert.ok(bridgeJava.includes('public void showRewardedAd(final String adUnitId, final String placement, final String callbackName)'));
    assert.ok(bridgeJava.includes('public void showRewardedAdWithNonce('));
    assert.ok(bridgeJava.includes('public void showRewardedInterstitialAd(final String placement, final String callbackName)'));
    assert.ok(bridgeJava.includes('public void showRewardedInterstitialAdWithNonce('));

    const { adMobManager } = await import('../src/services/adMobService.js');
    adMobManager.setActiveUserUid('firebase_real_uid_789');
    assert.equal(adMobManager.getActiveUserUid(), 'firebase_real_uid_789');

    adMobManager.setActiveUserUid('local');
    assert.equal(adMobManager.getActiveUserUid(), null, 'Legacy local UID must never leak to activeUserUid');

    adMobManager.setActiveUserUid('firebase_real_uid_789');

    let capturedNonce = '';
    let capturedSyncedUid = '';
    const persistedCalls: any[] = [];
    adMobManager.registerVerificationPersistence(async (record) => {
      persistedCalls.push(record);
    });

    winObj.AndroidAdMob = {
      showRewardedAd: () => {
        throw new Error('Should prefer showRewardedAdWithNonce when available');
      },
      showRewardedAdWithNonce: (_unit: string, _placement: string, cbName: string, nonce: string) => {
        capturedNonce = nonce;
        setTimeout(() => {
          winObj[cbName]?.({ earned: true, perkType: 'in_app_hint', amount: 1, txId: nonce });
        }, 5);
      },
      setActiveUserUid: (uidArg: string) => {
        capturedSyncedUid = uidArg;
      },
      preloadAllAds: () => {},
      getDiagnosticsJson: () => JSON.stringify({ umpStatus: 'obtained', canRequestAds: true }),
    };

    const nonceTest = `test_nonce_ssv_${Date.now()}`;
    const outcome = await adMobManager.showNativeRewarded('test_repair_perk', nonceTest, {
      userUid: 'local', // Should fall back cleanly to activeUserUid!
    });

    assert.equal(outcome.status, 'reward_earned');
    assert.equal(outcome.sdkVerified, true);
    assert.equal(capturedNonce, nonceTest);
    assert.equal(capturedSyncedUid, 'firebase_real_uid_789');
    assert.equal(persistedCalls.length > 0, true);
    assert.equal(persistedCalls[persistedCalls.length - 1].userId, 'firebase_real_uid_789');
    assert.equal(persistedCalls[persistedCalls.length - 1].txId, nonceTest);

    const dupOutcome = await adMobManager.showNativeRewarded('test_repair_perk', nonceTest, {
      userUid: 'firebase_real_uid_789',
    });
    assert.equal(dupOutcome.status, 'duplicate_blocked');

    delete winObj.AndroidAdMob;
    adMobManager.setActiveUserUid(null);
    console.log('PASS: 3 AdMob JS-to-Native SSV nonce passthrough & UID sanitization');
  }

  // 4. Profile Banner + UMP Privacy Controls + Production IDs & app-ads.txt
  {
    const settingsSrc = read('src/components/SettingsModal.tsx');
    assert.ok(settingsSrc.includes('<AdBannerSlot'), 'Profile SettingsModal must mount Banner ad slot');
    assert.ok(settingsSrc.includes('placement="profile"'));
    assert.ok(settingsSrc.includes('openNativePrivacyOptions'));
    assert.ok(settingsSrc.includes('retryNativeConsentAndPreload'));
    assert.ok(settingsSrc.includes('openNativeAdInspector'));

    const buildGradle = read('android-studio-project/app/build.gradle');
    const oldProdTokens = [
      'ca-app-pub-6394573678638730~2311915982',
      'ca-app-pub-6394573678638730/2583378727',
      'ca-app-pub-6394573678638730/2994442261',
      'ca-app-pub-6394573678638730/7406340892',
      'ca-app-pub-6394573678638730/6751734774',
      'ca-app-pub-6394573678638730/5474759236',
      'ca-app-pub-6394573678638730/6348857202',
    ];
    for (const oldToken of oldProdTokens) {
      assert.equal(buildGradle.includes(oldToken), false, `Old AdMob ID ${oldToken} must not be hardcoded in build.gradle`);
    }
    const releaseSection = buildGradle.slice(buildGradle.indexOf('release {'), buildGradle.indexOf('debug {'));
    assert.ok(releaseSection.includes('prodAdmobAppId'));
    assert.ok(releaseSection.includes('prodBannerUnitId'));
    assert.ok(releaseSection.includes('prodNativeUnitId'));
    assert.ok(releaseSection.includes('prodInterstitialUnitId'));
    assert.ok(releaseSection.includes('prodRewardedUnitId'));
    assert.ok(releaseSection.includes('prodRewardedInterstitialUnitId'));
    assert.ok(releaseSection.includes('prodAppOpenUnitId'));
    assert.ok(releaseSection.includes('"IS_ADMOB_TEST_MODE", "false"'));
    assert.equal(releaseSection.includes('3940256099942544'), false);
    assert.equal(releaseSection.includes('testAdmobAppId'), false);

    const appAdsTxt = read('public/app-ads.txt');
    assert.ok(appAdsTxt.includes('google.com, pub-9417570083314502, DIRECT, f08c47fec0942fa0'));

    const learnModalSrc = read('src/components/LearnModal.tsx');
    assert.ok(learnModalSrc.includes('userUid || adMobManager.getActiveUserUid()'));
    console.log('PASS: 4 Profile banner, UMP controls, release AdMob IDs & app-ads.txt checks');
  }

  // 5. Reels Bottom Nav Upgrade, Blank Video Filtering & Audio Overhaul (Volume Icon Removal)
  {
    const {
      isValidPlayableMediaUrl,
      isValidYouTubeVideoId,
      filterValidFeedVideos,
    } = await import('../src/services/vlogService.js');

    assert.equal(isValidPlayableMediaUrl(''), false);
    assert.equal(isValidPlayableMediaUrl('   '), false);
    assert.equal(isValidPlayableMediaUrl('about:blank'), false);
    assert.equal(isValidPlayableMediaUrl('javascript:alert(1)'), false);
    assert.equal(isValidPlayableMediaUrl('https://youtu.be/abc123456'), false);
    assert.equal(
      isValidPlayableMediaUrl('https://upload.wikimedia.org/wikipedia/commons/2/26/Bees_on_flowers.webm'),
      true
    );
    assert.equal(isValidPlayableMediaUrl('/api/v1/media/clip_123.mp4'), true);
    assert.equal(isValidYouTubeVideoId('4aZy3u0aTVE'), true);
    assert.equal(isValidYouTubeVideoId('undefined'), false);

    const mixedFeed: any[] = [
      { id: 'ok_direct', title: 'Funny Bees', status: 'approved', videoUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/26/Bees_on_flowers.webm' },
      { id: 'ok_yt_only', title: 'YT Vlog', status: 'approved', videoId: '4aZy3u0aTVE' },
      { id: 'blank_url', title: 'Empty Clip', status: 'approved', videoUrl: '' },
      { id: 'broken_url', title: 'Broken', status: 'approved', videoUrl: 'about:blank' },
      { id: 'failed_proc', title: 'Failed Encode', status: 'approved', processingStatus: 'failed', videoUrl: 'https://example.com/a.mp4' },
      { id: 'private_clip', title: 'Private', status: 'approved', visibility: 'private', videoUrl: 'https://example.com/p.mp4' },
      { id: 'runtime_errored', title: 'Dead CDN', status: 'approved', videoUrl: 'https://cdn.example.com/dead.mp4' },
    ];

    const directFiltered = filterValidFeedVideos(mixedFeed, {
      requireDirectStream: true,
      failedIds: { runtime_errored: true },
    });
    assert.deepEqual(
      directFiltered.map((v) => v.id),
      ['ok_direct'],
      'Direct Reels feed must keep only valid direct stream entries and exclude blank/YT-only/errored/private items'
    );

    const hybridFiltered = filterValidFeedVideos(mixedFeed, {
      requireDirectStream: false,
      failedIds: { runtime_errored: true },
    });
    assert.deepEqual(
      hybridFiltered.map((v) => v.id),
      ['ok_direct', 'ok_yt_only'],
      'Hybrid Vlogs/ReelsViewer feed must accept valid direct streams & YouTube IDs while excluding blank/broken/errored entries'
    );

    const navSrc = read('src/components/AndroidBottomNav.tsx');
    assert.ok(navSrc.includes("label: 'PAST PAPERS'") && navSrc.includes("urduLabel: 'ماضی کے پرچے'"));
    assert.equal(navSrc.includes("label: 'Home'"), false);

    const homeFeedSrc = read('src/components/EntertainmentHomeFeed.tsx');
    assert.equal(homeFeedSrc.includes('Volume2'), false, 'EntertainmentHomeFeed must not import or render Volume2 icon');
    assert.equal(homeFeedSrc.includes('VolumeX'), false, 'EntertainmentHomeFeed must not import or render VolumeX icon');
    assert.equal(homeFeedSrc.includes('>Muted<'), false, 'EntertainmentHomeFeed must not render Muted button label');
    assert.equal(homeFeedSrc.includes('Unmute Audio'), false, 'EntertainmentHomeFeed must not render Unmute Audio toggle button');
    assert.ok(homeFeedSrc.includes('detectVideoHasAudio'), 'EntertainmentHomeFeed must inspect real video audio tracks');
    assert.ok(homeFeedSrc.includes('autoplayFallbackMuted'), 'EntertainmentHomeFeed must use non-sticky autoplay fallback');
    assert.ok(
      homeFeedSrc.includes('Refresh') || homeFeedSrc.includes('Reload Feed'),
      'EntertainmentHomeFeed must provide empty/filtered feed recovery button'
    );

    const reelsViewerSrc = read('src/components/ReelsViewer.tsx');
    assert.equal(reelsViewerSrc.includes('Volume2'), false, 'ReelsViewer must not import or render Volume2 icon');
    assert.equal(reelsViewerSrc.includes('VolumeX'), false, 'ReelsViewer must not import or render VolumeX icon');
    assert.ok(reelsViewerSrc.includes('filterValidFeedVideos'), 'ReelsViewer must filter blank/broken reels');
    assert.ok(reelsViewerSrc.includes('detectVideoHasAudio'), 'ReelsViewer must inspect audio tracks');

    const appSrc = read('src/App.tsx');
    assert.ok(appSrc.includes('userUid={currentUser?.uid}'), 'App.tsx must wire userUid cleanly to LuckyWheelModal');
    console.log('PASS: 5 Reels Bottom Nav, blank-video filtering, real audio lifecycle & volume icon removal checks');
  }

  // 6. Session Audio Preference Sync, LearnPage UID Normalization & TreasureMaze SSV Callback Wiring
  {
    const {
      hasAudioGestureUnlocked,
      markAudioGestureUnlocked,
    } = await import('../src/services/vlogService.js');

    assert.equal(hasAudioGestureUnlocked(), false);
    markAudioGestureUnlocked();
    assert.equal(hasAudioGestureUnlocked(), true);

    const homeFeedSrc = read('src/components/EntertainmentHomeFeed.tsx');
    const reelsViewerSrc = read('src/components/ReelsViewer.tsx');
    assert.ok(homeFeedSrc.includes('hasAudioGestureUnlocked') && homeFeedSrc.includes('markAudioGestureUnlocked'));
    assert.ok(reelsViewerSrc.includes('hasAudioGestureUnlocked') && reelsViewerSrc.includes('markAudioGestureUnlocked'));

    const learnPageSrc = read('src/components/LearnPage.tsx');
    assert.ok(learnPageSrc.includes("adMobManager.getActiveUserUid() || undefined"), 'LearnPage must normalize local/guest UID fallback');

    const mazeSrc = read('src/components/TreasureMazeGameModal.tsx');
    assert.ok(mazeSrc.includes('onVerifiedRewardedAd?:'), 'TreasureMazeGameModal must accept onVerifiedRewardedAd callback');
    assert.ok(mazeSrc.includes("placement: 'treasure_maze_extra_moves_rescue'"));
    assert.ok(mazeSrc.includes("placement: 'treasure_maze_hint_reveal'"));
    assert.ok(mazeSrc.includes("placement: 'treasure_maze_skip_level'"));
    console.log('PASS: 6 Audio session unlock sync, LearnPage UID normalization & TreasureMaze SSV wiring');
  }

  // 7. LiveStreamModal hardware stream ref cleanup, async race guards & Firestore compatibility
  {
    const { stopMediaStreamSafely } = await import('../src/services/liveStreamService.js');

    let stoppedCount = 0;
    const mockStream = {
      getTracks: () => [
        { stop: () => { stoppedCount += 1; } },
        { stop: () => { stoppedCount += 1; } },
      ],
    };
    assert.equal(stopMediaStreamSafely(mockStream), 2);
    assert.equal(stoppedCount, 2, 'Both video and audio tracks must be stopped');

    let secondTrackStopped = false;
    const flakyStream = {
      getTracks: () => [
        { stop: () => { throw new Error('already stopped'); } },
        { stop: () => { secondTrackStopped = true; } },
      ],
    };
    assert.equal(stopMediaStreamSafely(flakyStream), 1);
    assert.equal(secondTrackStopped, true, 'Failure on one track must not skip stopping remaining tracks');
    assert.equal(stopMediaStreamSafely(null), 0);
    assert.equal(stopMediaStreamSafely(undefined), 0);

    const liveModalSrc = read('src/components/LiveStreamModal.tsx');
    assert.ok(
      liveModalSrc.includes('hostStreamRef = useRef<MediaStream | null>(null)'),
      'LiveStreamModal must track host camera/mic stream via ref for guaranteed unmount cleanup'
    );
    assert.ok(
      liveModalSrc.includes('isMountedRef = useRef(true)') && liveModalSrc.includes('isOpenRef = useRef(isOpen)'),
      'LiveStreamModal must guard async getUserMedia/room creation against close or unmount races'
    );
    assert.ok(
      liveModalSrc.includes('const activeStream = hostStreamRef.current || hostStream;'),
      'stopHostMedia must release tracks via hostStreamRef on unmount'
    );
    assert.ok(
      liveModalSrc.includes('stopMediaStreamSafely(media)'),
      'LiveStreamModal must stop media tracks immediately if modal closes during getUserMedia prompt'
    );
    const leaveStart = liveModalSrc.indexOf('const leaveActiveRoom');
    const leaveEnd = liveModalSrc.indexOf('const loadRooms');
    const leaveSlice = liveModalSrc.slice(leaveStart, leaveEnd);
    assert.ok(
      leaveSlice.indexOf('stopHostMedia()') < leaveSlice.indexOf('await endLiveStreamRoom'),
      'leaveActiveRoom must stop camera/mic hardware immediately before awaiting network endLiveStreamRoom'
    );
    assert.ok(
      liveModalSrc.includes('void endLiveStreamRoom(roomIdToEnd)'),
      'LiveStreamModal unmount cleanup must terminate active host broadcast session'
    );

    const fsSrc = read('src/services/firestoreService.ts');
    assert.equal(
      fsSrc.includes('function isAuthenticatedFirestoreUser'),
      false,
      'Unused synchronous isAuthenticatedFirestoreUser helper must remain removed in favor of async ensureAuthenticatedFirestoreUser'
    );

    // Verify Firebase + Firestore modules load cleanly after @grpc/grpc-js security override
    const [fbAppMod, fbAuthMod, fbStoreMod] = await Promise.all([
      import('firebase/app'),
      import('firebase/auth'),
      import('firebase/firestore'),
    ]);
    assert.equal(typeof fbAppMod.initializeApp, 'function');
    assert.equal(typeof fbAuthMod.getAuth, 'function');
    assert.equal(typeof fbStoreMod.getFirestore, 'function');

    console.log('PASS: 7 LiveStreamModal cleanup, async race guards & patched Firebase/Firestore imports');
  }

  // 8. Production AdMob default IDs, native UID sync, Storage rules, Gradle signing & zero fake AAB scripts
  {
    const { resolveDefaultAdMobIds, getAdUnitAuditRows } = await import('../src/services/adMobService.js');
    const prodDefaults = resolveDefaultAdMobIds(true);
    const prodAuditRows = getAdUnitAuditRows(prodDefaults);
    assert.equal(prodAuditRows.length, 7);
    const appIdRow = prodAuditRows.find((r) => r.key === 'ADMOB_APP_ID');
    assert.ok(appIdRow && appIdRow.isProductionConfigured && !appIdRow.isTestId);
    assert.equal(appIdRow.fullUnitId, 'ca-app-pub-9417570083314502~5466787236');
    const unitRows = prodAuditRows.filter((r) => r.key !== 'ADMOB_APP_ID');
    assert.equal(unitRows.length, 6);
    const configuredUnitRows = unitRows.filter((r) => r.isProductionConfigured);
    const unsetUnitRows = unitRows.filter((r) => !r.isProductionConfigured);
    assert.equal(configuredUnitRows.length, 5);
    assert.equal(unsetUnitRows.length, 1);
    assert.equal(unsetUnitRows[0].key, 'REWARDED_INTERSTITIAL_UNIT_ID');
    assert.ok(
      unitRows.every((r) => !r.isTestId && r.duplicateWithKeys.length === 0),
      'Production ad unit defaults must never fall back to Google test IDs or duplicate IDs'
    );

    const testDefaults = resolveDefaultAdMobIds(false);
    assert.ok(testDefaults.ADMOB_APP_ID.includes('3940256099942544'));

    const adMobServiceSrc = read('src/services/adMobService.ts');
    assert.ok(
      adMobServiceSrc.includes('const effectiveUid = this.sanitizeUid(options?.userUid) || this.activeUserUid;'),
      'showNativeRewarded must sanitize & sync activeUserUid to AndroidAdMob bridge before invoking rewarded ads'
    );

    const storageRules = read('storage.rules');
    assert.ok(
      storageRules.includes('match /public_vlogs/{userId}/{fileName}') &&
        storageRules.includes('match /thumbnails/{userId}/{fileName}') &&
        storageRules.includes('request.auth.uid == userId') &&
        storageRules.includes('150 * 1024 * 1024') &&
        storageRules.includes('allow read, write: if false;'),
      'storage.rules must lock vlog/thumbnail writes to owner UID with size checks and deny other paths'
    );

    const gradleSrc = read('android-studio-project/app/build.gradle');
    assert.ok(
      gradleSrc.includes('applicationId "com.joyearn.rewards.learning"') &&
        gradleSrc.includes('versionCode 3') &&
        gradleSrc.includes('versionName "1.2.1"') &&
        gradleSrc.includes('signingConfigs') &&
        gradleSrc.includes('hasReleaseSigningConfig'),
      'Android app/build.gradle must preserve identity/versioning and support conditional release signing'
    );

    assert.equal(fs.existsSync(path.join(root, 'build-aab-package.py')), false, 'Fake AAB script must remain deleted');
    assert.equal(
      fs.existsSync(path.join(root, 'android-release/app-release-bundle.aab')),
      false,
      'Fake AAB archive must remain deleted'
    );

    console.log('PASS: 8 Production AdMob resolution, UID sync, Storage rules, Gradle signing & zero fake AABs');
  }

  console.log('ALL ULTIMATE PRODUCTION REPAIR CHECKS PASSED!');
}

runUltimateProductionRepairTests().catch((err) => {
  console.error('Ultimate production repair test suite failed:', err);
  process.exit(1);
});


import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Mock minimal browser globals BEFORE importing services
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
  isLegacyLocalProfileUid,
  ensureAuthenticatedFirebaseUser,
} from '../src/services/googleAuth';
import {
  ChunkedUploadController,
  isStaticOrWorkerOrigin,
} from '../src/services/platformApiService';
import {
  formatUploadFailureMessage,
  submitVlog,
} from '../src/services/vlogService';
import {
  saveStudioDraft,
  listLocalDrafts,
  listStudioDrafts,
  deleteStudioDraft,
} from '../src/services/vlogStudioService';

async function runRepairVerificationSuite() {
  console.log('Running JoyEarn Vlog Auth, Cloud Storage Upload & Draft Repair Suite...');
  const root = process.cwd();
  memoryStorage.clear();

  // -------------------------------------------------------------------------
  // TEST 1: Legacy local-only UID detection & auth rejection
  // -------------------------------------------------------------------------
  {
    assert.equal(isLegacyLocalProfileUid(undefined), true);
    assert.equal(isLegacyLocalProfileUid(null), true);
    assert.equal(isLegacyLocalProfileUid(''), true);
    assert.equal(isLegacyLocalProfileUid('guest'), true);
    assert.equal(isLegacyLocalProfileUid('local'), true);
    assert.equal(isLegacyLocalProfileUid('joy_1760000000_abc'), true);
    assert.equal(isLegacyLocalProfileUid('firebaseRealUid928174abc'), false);

    const unauthCheck = await ensureAuthenticatedFirebaseUser('joy_legacy_999');
    assert.equal(unauthCheck.ok, false);
    assert.ok(
      unauthCheck.reason === 'legacy_local_only' || unauthCheck.reason === 'anonymous_auth_disabled',
      `Unexpected reason: ${unauthCheck.reason}`
    );
    assert.ok(Boolean(unauthCheck.error && unauthCheck.error.length > 10));
    console.log('PASS: Test 1 Legacy/guest/local UID rejection & auth check verified');
  }

  // -------------------------------------------------------------------------
  // TEST 2: Static / Cloudflare Worker / Android WebView origin detection
  // -------------------------------------------------------------------------
  {
    const win = globalThis.window as any;
    const prevLocation = win.location;

    try {
      win.location = {
        hostname: 'joyearn.fatimakiduniya362.workers.dev',
        protocol: 'https:',
        origin: 'https://joyearn.fatimakiduniya362.workers.dev',
      };
      assert.equal(isStaticOrWorkerOrigin(), true, 'workers.dev host must be treated as static/worker');

      win.location = {
        hostname: 'appassets.androidplatform.net',
        protocol: 'https:',
        origin: 'https://appassets.androidplatform.net',
      };
      assert.equal(isStaticOrWorkerOrigin(), true, 'Android WebViewAssetLoader host must be static/worker');

      win.location = {
        hostname: 'localhost',
        protocol: 'capacitor:',
        origin: 'capacitor://localhost',
      };
      assert.equal(isStaticOrWorkerOrigin(), true, 'Capacitor protocol must be static/worker');

      win.location = {
        hostname: 'localhost',
        protocol: 'http:',
        origin: 'http://localhost:3000',
      };
      assert.equal(isStaticOrWorkerOrigin(), false, 'Local Express dev server allows /api/v1 fallback');
    } finally {
      win.location = prevLocation;
    }
    console.log('PASS: Test 2 Origin detection routes Worker/Android directly to Firebase');
  }

  // -------------------------------------------------------------------------
  // TEST 3: ChunkedUploadController Pause/Resume/Cancel with Firebase UploadTask
  // -------------------------------------------------------------------------
  {
    const events: string[] = [];
    const statuses: string[] = [];
    const mockTask = {
      pause: () => events.push('task:pause'),
      resume: () => events.push('task:resume'),
      cancel: () => events.push('task:cancel'),
    } as any;

    const controller = new ChunkedUploadController();
    controller.attachFirebaseTask(mockTask, (s) => statuses.push(s));
    controller.pause();
    assert.equal(controller.isPaused(), true);
    controller.resume();
    assert.equal(controller.isPaused(), false);
    await controller.cancel();
    assert.equal(controller.isCancelled(), true);

    assert.deepEqual(events, ['task:pause', 'task:resume', 'task:cancel']);
    assert.deepEqual(statuses, ['paused', 'uploading', 'cancelled']);
    console.log('PASS: Test 3 Upload pause/resume/cancel delegates to Firebase UploadTask');
  }

  // -------------------------------------------------------------------------
  // TEST 4: Honest upload error mapping (no misleading "Please sign in" on quota/network)
  // -------------------------------------------------------------------------
  {
    const networkMsg = formatUploadFailureMessage({ message: 'Network request failed' });
    assert.ok(networkMsg.toLowerCase().includes('network'));
    assert.equal(networkMsg.includes('Please sign in to perform this action'), false);

    const unconfiguredMsg = formatUploadFailureMessage({ message: '503 R2 bucket not configured' });
    assert.ok(unconfiguredMsg.toLowerCase().includes('r2') || unconfiguredMsg.toLowerCase().includes('cloudflare'));
    assert.equal(unconfiguredMsg.includes('Please sign in'), false);

    const cancelMsg = formatUploadFailureMessage({ code: 'canceled' });
    assert.equal(cancelMsg, 'Upload cancelled.');

    const authMsg = formatUploadFailureMessage({ message: '401 Unauthorized' });
    assert.ok(authMsg.toLowerCase().includes('session'));
    console.log('PASS: Test 4 Upload error classification avoids misleading sign-in errors');
  }

  // -------------------------------------------------------------------------
  // TEST 5: Persistent Drafts save/list/delete & submitVlog legacy-UID gate
  // -------------------------------------------------------------------------
  {
    const win = globalThis.window as any;
    const prevLocation = win.location;
    win.location = {
      hostname: 'joyearn.fatimakiduniya362.workers.dev',
      protocol: 'https:',
      origin: 'https://joyearn.fatimakiduniya362.workers.dev',
    };

    try {
      const fakeBlob = new Blob([new Uint8Array([1, 2, 3, 4])], { type: 'video/mp4' });
      const saved = await saveStudioDraft({
        uid: 'firebaseRealUid928174abc',
        title: 'My Morning Routine',
        description: 'Testing persistent draft storage',
        hashtags: ['#morning', '#joyearn'],
        captionsText: 'Hello world',
        category: 'other',
        entertainmentCategory: 'Daily Vlogs',
        visibility: 'public',
        commentPrivacy: 'public',
        videoBlob: fakeBlob,
        pendingUploadVlogId: 'vlog_retry_123',
      });

      assert.ok(saved.id);
      assert.equal(saved.videoBlobKey, `draft_media_${saved.id}`);
      assert.equal(saved.pendingUploadVlogId, 'vlog_retry_123');
      assert.equal(listLocalDrafts('firebaseRealUid928174abc').length, 1);

      const listed = await listStudioDrafts('firebaseRealUid928174abc');
      assert.equal(listed.length, 1);
      assert.equal(listed[0].videoBlobKey, `draft_media_${saved.id}`);

      await deleteStudioDraft('firebaseRealUid928174abc', saved.id);
      assert.equal(listLocalDrafts('firebaseRealUid928174abc').length, 0);

      // submitVlog MUST block legacy joy_ local profile UIDs immediately
      const legacySubmit = await submitVlog({
        uid: 'joy_1700000000_fake',
        creatorName: 'Legacy Local',
        title: 'Blocked Local Profile',
        description: 'Should trigger auth required',
        category: 'other',
        videoBlob: fakeBlob,
      });
      assert.equal(legacySubmit.success, false);
      assert.equal(legacySubmit.authRequired, true);
    } finally {
      win.location = prevLocation;
    }
    console.log('PASS: Test 5 Persistent drafts & legacy-UID upload protection verified');
  }

  // -------------------------------------------------------------------------
  // TEST 6: Structural & Security Audit across Auth, Studio, Rules & App
  // -------------------------------------------------------------------------
  {
    const firstOpenSrc = fs.readFileSync(path.join(root, 'src/components/FirstOpenAuthScreen.tsx'), 'utf8');
    assert.equal(firstOpenSrc.includes('joy_${Date.now()}'), false, 'Fake joy_ UID generator must be removed');
    assert.ok(firstOpenSrc.includes('googleSignIn'), 'FirstOpenAuthScreen must use Google Sign-In');
    assert.equal(firstOpenSrc.includes('emailPasswordSignIn'), false, 'FirstOpenAuthScreen must not use email/password login');
    assert.equal(firstOpenSrc.includes('Create Account'), false, 'FirstOpenAuthScreen must strictly stay Google-only with no Create Account button');

    const authModalSrc = fs.readFileSync(path.join(root, 'src/components/GoogleAuthModal.tsx'), 'utf8');
    assert.ok(authModalSrc.includes('hasVerifiedFirebaseSession'), 'GoogleAuthModal must verify real Firebase session');

    const gallerySrc = fs.readFileSync(path.join(root, 'src/components/GalleryUploadModal.tsx'), 'utf8');
    assert.ok(gallerySrc.includes('ensureGuestOrAuthenticatedSession'), 'GalleryUploadModal must await Cloudflare guest session readiness');
    assert.ok(gallerySrc.includes('loadDraftVideoBlob'), 'GalleryUploadModal must restore draft video blob');
    assert.ok(gallerySrc.includes('retryVlogIdRef'), 'GalleryUploadModal must reuse vlogId for idempotent retry');

    const cameraSrc = fs.readFileSync(path.join(root, 'src/components/CameraStudioModal.tsx'), 'utf8');
    assert.ok(cameraSrc.includes('ensureAuthenticatedFirebaseUser'), 'CameraStudioModal must await auth readiness');
    assert.ok(cameraSrc.includes('deleteStudioDraft'), 'CameraStudioModal must clean draft after publish');
    assert.ok(cameraSrc.includes('retryVlogIdRef'), 'CameraStudioModal must reuse vlogId for idempotent retry');

    const appSrc = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
    assert.ok(appSrc.includes('isLegacyLocalProfileUid'), 'App.tsx must reject legacy local profiles');
    assert.ok(appSrc.includes('if (!authReady) {'), 'App.tsx authReady gate must remain intact');

    const storageRules = fs.readFileSync(path.join(root, 'storage.rules'), 'utf8');
    assert.ok(storageRules.includes('match /public_vlogs/{userId}/{fileName}'));
    assert.ok(storageRules.includes('match /thumbnails/{userId}/{fileName}'));
    assert.ok(storageRules.includes('request.auth != null'));
    assert.ok(storageRules.includes('request.auth.uid == userId'));
    assert.ok(storageRules.includes('150 * 1024 * 1024'));

    const firestoreRules = fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8');
    assert.ok(firestoreRules.includes("match /users/{userId}"), 'Wallet rules preserved');
    assert.ok(firestoreRules.includes("match /withdrawals/{withdrawalId}"), 'Withdrawals rules preserved');
    assert.ok(firestoreRules.includes('storagePath'), 'Firestore /vlogs rule validates storagePath');

    const googleAuthSrc = fs.readFileSync(path.join(root, 'src/services/googleAuth.ts'), 'utf8');
    assert.ok(googleAuthSrc.includes('authStateReady'), 'googleAuth awaits Firebase authStateReady');
    assert.ok(googleAuthSrc.includes('getFreshFirebaseIdToken'), 'googleAuth supports token refresh');
    assert.ok(googleAuthSrc.includes('ensureGuestOrAuthenticatedSession'), 'googleAuth supports server-verified guest session flow');
    assert.ok(googleAuthSrc.includes('/api/v1/auth/guest'), 'googleAuth uses Cloudflare HMAC guest sessions for login-free UIDs');
    assert.equal(googleAuthSrc.includes('signInAnonymously('), false, 'Firebase signInAnonymously must not be called');

    console.log('PASS: Test 6 Auth UI, Studio upload flows, storage.rules & firestore.rules verified');
  }

  // -------------------------------------------------------------------------
  // TEST 7: Zero Fake Engagement, View Deduplication, Friendly Auth Errors & Compression
  // -------------------------------------------------------------------------
  {
    const { formatAuthErrorMessage } = await import('../src/services/googleAuth');
    const authErr = formatAuthErrorMessage({ code: 'auth/invalid-credential', message: 'Firebase: Error (auth/invalid-credential).' });
    assert.ok(!authErr.includes('auth/'), 'User-facing auth errors must hide raw Firebase codes');
    assert.ok(authErr.toLowerCase().includes('continue with google'));
    assert.equal(authErr.toLowerCase().includes('password'), false);

    const unknownFirebaseErr = formatAuthErrorMessage({ message: 'Firebase: Error (auth/internal-error).' });
    assert.ok(!unknownFirebaseErr.includes('Firebase:'), 'Unknown Firebase wrappers must be sanitized');

    const { optimizeVideoForUpload } = await import('../src/services/videoCompressionService');
    const smallBlob = new Blob([new Uint8Array([1, 2, 3, 4])], { type: 'video/mp4' });
    const compRes = await optimizeVideoForUpload(smallBlob);
    assert.equal(compRes.compressed, false);
    assert.equal(compRes.finalBytes, 4);

    const { CURATED_FUNNY_CLIPS } = await import('../src/data/entertainmentCategories');
    for (const clip of CURATED_FUNNY_CLIPS) {
      assert.equal(clip.likeCount, 0, `Curated clip ${clip.id} must start with 0 likes`);
      assert.equal(clip.commentCount, 0, `Curated clip ${clip.id} must start with 0 comments`);
      assert.equal(clip.viewCount, 0, `Curated clip ${clip.id} must start with 0 views`);
      assert.equal(clip.shareCount, 0, `Curated clip ${clip.id} must start with 0 shares`);
    }

    const { SEED_APPROVED_VLOGS } = await import('../src/services/vlogService');
    for (const seed of SEED_APPROVED_VLOGS) {
      assert.equal(seed.likeCount, 0, `Seed vlog ${seed.id} must start with 0 likes`);
      assert.equal(seed.commentCount, 0, `Seed vlog ${seed.id} must start with 0 comments`);
    }

    const { trackVideoViewStart, getTrackedVideoViewCount } = await import('../src/services/videoAnalyticsService');
    const testVidId = `test_dedupe_${Date.now()}`;
    await trackVideoViewStart(testVidId, 'viewer_uid_alpha');
    await trackVideoViewStart(testVidId, 'viewer_uid_alpha');
    assert.equal(getTrackedVideoViewCount(testVidId), 0, 'Offline view calls must not fabricate localStorage counts');
    await trackVideoViewStart(testVidId, 'viewer_uid_beta');
    assert.equal(getTrackedVideoViewCount(testVidId), 0, 'Unconfirmed view calls must not fabricate localStorage counts');

    const firestoreRules = fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8');
    assert.ok(firestoreRules.includes('match /views/{viewerId}'), 'firestore.rules must include unique viewer view tracking subcollection');
    assert.ok(firestoreRules.includes("request.resource.data.viewCount == 0"), 'New vlogs must initialize viewCount at 0');

    const viteCfg = fs.readFileSync(path.join(root, 'vite.config.ts'), 'utf8');
    assert.ok(viteCfg.includes('connectivity_ping'), 'PWA SW navigateFallbackDenylist must exclude connectivity_ping probes');

    console.log('PASS: Test 7 Zero fake engagement, view dedupe, auth formatting, compression & rules verified');
  }

  console.log('\nALL VLOG AUTH & CLOUD UPLOAD REPAIR TESTS PASSED!');
}

runRepairVerificationSuite()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });

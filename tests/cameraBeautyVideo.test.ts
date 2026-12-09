import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Mock minimal browser localStorage / window when running inside Node tsx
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

import {
  validateSelectedMediaFile,
  getSafeMediaFilename,
  formatFileSize,
  MAX_VIDEO_FILE_BYTES,
  extractHardwareCapabilities,
  findMatchingCameraDevice,
  openNativeAndroidCameraBridge,
  hasLiveVideoTrack,
  stopMediaStreamTracks,
  getOptimalCameraCanvasDimensions,
  classifyCameraError,
} from '../src/services/cameraPermissionService';
import {
  BEAUTY_PRESETS,
  MAKEUP_PRESETS,
  HIJAB_STYLES,
  CREATIVE_FILTERS,
  DEFAULT_BEAUTY_STATE,
  computeFaceAnchors,
  buildCssFilterString,
} from '../src/services/aiBeautyEngine';
import { clampTrimRange, buildEditorFilterCss } from '../src/components/VideoEditorModal';
import {
  checkVlogContentSafety,
  toggleFollowCreator,
  isFollowingCreator,
  getFollowedCreators,
  addReelComment,
  getReelComments,
} from '../src/services/vlogService';
import { EDITOR_MUSIC_TRACKS } from '../src/services/editorMusicService';

function makeMockFile(name: string, type: string, sizeBytes: number): File {
  return {
    name,
    type,
    size: sizeBytes,
  } as unknown as File;
}

function makeSyntheticLandmarks(count = 478) {
  const pts = Array.from({ length: count }, (_, idx) => {
    const t = (idx % 36) / 36;
    const angle = t * Math.PI * 2;
    return {
      x: 0.5 + Math.cos(angle) * 0.16,
      y: 0.5 + Math.sin(angle) * 0.24,
      z: 0,
      visibility: 1,
    };
  });
  pts[10] = { x: 0.5, y: 0.25, z: 0, visibility: 1 }; // forehead
  pts[152] = { x: 0.5, y: 0.78, z: 0, visibility: 1 }; // chin
  pts[234] = { x: 0.32, y: 0.5, z: 0, visibility: 1 }; // left temple
  pts[454] = { x: 0.68, y: 0.5, z: 0, visibility: 1 }; // right temple
  pts[33] = { x: 0.4, y: 0.44, z: 0, visibility: 1 }; // left eye outer
  pts[263] = { x: 0.6, y: 0.44, z: 0, visibility: 1 }; // right eye outer
  pts[205] = { x: 0.39, y: 0.57, z: 0, visibility: 1 }; // left cheek
  pts[425] = { x: 0.61, y: 0.57, z: 0, visibility: 1 }; // right cheek
  return pts;
}

async function runTests() {
  let passed = 0;
  const test = (name: string, fn: () => void) => {
    fn();
    passed += 1;
    console.log(`PASS: ${name}`);
  };

  // 1. Media file validation & Camera vs Gallery strict separation
  test('validateSelectedMediaFile accepts MP4, MOV, WebM, 3GP videos and handles missing MIME', () => {
    assert.equal(validateSelectedMediaFile(makeMockFile('clip.mp4', 'video/mp4', 1024 * 500), 'video').valid, true);
    assert.equal(validateSelectedMediaFile(makeMockFile('clip.mov', 'video/quicktime', 1024 * 500), 'video').valid, true);
    assert.equal(validateSelectedMediaFile(makeMockFile('clip.webm', 'video/webm', 1024 * 500), 'video').valid, true);
    assert.equal(validateSelectedMediaFile(makeMockFile('clip.3gp', '', 1024 * 500), 'video').valid, true);
  });

  test('validateSelectedMediaFile rejects 0-byte, oversized >100MB, and wrong kind files', () => {
    assert.equal(validateSelectedMediaFile(makeMockFile('empty.mp4', 'video/mp4', 0), 'video').valid, false);
    assert.equal(
      validateSelectedMediaFile(makeMockFile('huge.mp4', 'video/mp4', MAX_VIDEO_FILE_BYTES + 1), 'video').valid,
      false
    );
    assert.equal(validateSelectedMediaFile(makeMockFile('photo.jpg', 'image/jpeg', 2048), 'video').valid, false);
    assert.equal(validateSelectedMediaFile(makeMockFile('doc.pdf', 'application/pdf', 2048), 'video').valid, false);
  });

  test('getSafeMediaFilename and formatFileSize produce valid values', () => {
    assert.match(getSafeMediaFilename('video', 'video/mp4'), /^joyearn_video_\d+\.mp4$/);
    assert.match(getSafeMediaFilename('photo', 'image/png'), /^joyearn_photo_\d+\.png$/);
    assert.equal(formatFileSize(1536), '1.5 KB');
  });

  // 2. AI Beauty Engine presets, makeup, hijab & creative filters
  test('AI Beauty Engine exposes >=8 beauty presets, >=8 makeup presets, 7 hijab styles, 10 filters', () => {
    const activeBeauty = BEAUTY_PRESETS.filter((p) => p.id !== 'off');
    const activeMakeup = Object.keys(MAKEUP_PRESETS).filter((k) => k !== 'none');
    const activeHijabs = HIJAB_STYLES.filter((h) => h.id !== 'none');
    const activeFilters = CREATIVE_FILTERS.filter((f) => f.id !== 'normal');

    assert.equal(activeBeauty.length >= 8, true);
    assert.equal(activeMakeup.length >= 8, true);
    assert.equal(activeHijabs.length >= 7, true);
    assert.equal(activeFilters.length >= 10, true);
  });

  test('computeFaceAnchors accurately maps forehead, chin, temples, roll, and mirroring', () => {
    const landmarks = makeSyntheticLandmarks();
    const unmirrored = computeFaceAnchors(landmarks, { dx: 0, dy: 0, dw: 540, dh: 960 }, false);
    const mirrored = computeFaceAnchors(landmarks, { dx: 0, dy: 0, dw: 540, dh: 960 }, true);

    assert.ok(unmirrored && mirrored);
    assert.ok(unmirrored.forehead.y < unmirrored.chin.y);
    assert.ok(unmirrored.leftTemple.x < unmirrored.rightTemple.x);
    assert.ok(mirrored.leftTemple.x < mirrored.rightTemple.x);
    assert.ok(unmirrored.faceWidth > 100);
    assert.ok(unmirrored.faceHeight > 200);
    assert.equal(unmirrored.lipOuter.length, 20);
    assert.equal(unmirrored.faceOval.length, 36);
  });

  test('buildCssFilterString combines creative filter, beauty intensity, and exposure bias', () => {
    const css = buildCssFilterString({
      ...DEFAULT_BEAUTY_STATE,
      creativeFilter: 'golden_hour',
      beautyPreset: 'hd_glow',
      beautyIntensity: 80,
      exposureBias: 15,
    });
    assert.match(css, /brightness\(/);
    assert.match(css, /contrast\(/);
    assert.match(css, /saturate\(/);
  });

  // 3. Video Editor helpers & Royalty-Free Music Tracks
  test('clampTrimRange enforces bounds and minimum 0.5s window', () => {
    assert.deepEqual(clampTrimRange(-2, 4, 20), { start: 0, end: 4 });
    assert.deepEqual(clampTrimRange(10, 10.1, 20), { start: 10, end: 10.5 });
    assert.deepEqual(clampTrimRange(19.9, 25, 20), { start: 19.5, end: 20 });
  });

  test('buildEditorFilterCss and music tracks list are well-formed', () => {
    const css = buildEditorFilterCss({ brightness: 110, contrast: 105, saturation: 120, warmth: 10 });
    assert.equal(css, 'brightness(1.10) contrast(1.05) saturate(1.20) sepia(0.10)');
    assert.ok(EDITOR_MUSIC_TRACKS.length >= 5);
  });

  // 4. Community safety, Follow creator, and Safe comments
  test('checkVlogContentSafety blocks unsafe content and allows family-friendly titles', () => {
    assert.equal(checkVlogContentSafety('Morning Study Routine Vlog', 'Fresh chai & books').isSafe, true);
    assert.equal(checkVlogContentSafety('Watch this nsfw clip', '').isSafe, false);
  });

  test('Follow creator and Comment helpers persist & filter safely', () => {
    const f1 = toggleFollowCreator('creator_123', 'user_abc');
    assert.equal(f1.following, true);
    assert.equal(isFollowingCreator('creator_123', 'user_abc'), true);
    assert.deepEqual(getFollowedCreators('user_abc'), ['creator_123']);
    const f2 = toggleFollowCreator('creator_123', 'user_abc');
    assert.equal(f2.following, false);

    const cBad = addReelComment('reel_test', 'user_abc', 'Tester', 'kill bad');
    assert.equal(cBad.success, false);
    const cOk = addReelComment('reel_test', 'user_abc', 'Amina', 'Beautiful hijab filter!');
    assert.equal(cOk.success, true);
    assert.equal(getReelComments('reel_test')[0]?.text, 'Beautiful hijab filter!');
  });

  // 5. Required local MediaPipe WASM & Android Native Camera integration files exist
  test('Local MediaPipe WASM files and Android CameraX/FileProvider files exist', () => {
    const root = process.cwd();
    const requiredPaths = [
      'public/mediapipe/wasm/vision_wasm_internal.js',
      'public/mediapipe/wasm/vision_wasm_internal.wasm',
      'android-studio-project/app/src/main/res/xml/file_paths.xml',
      'android-studio-project/app/src/main/res/layout/activity_native_camera.xml',
      'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/NativeCameraActivity.java',
      'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnWebChromeClient.java',
    ];
    for (const rel of requiredPaths) {
      assert.equal(fs.existsSync(path.join(root, rel)), true, `Missing required asset/file: ${rel}`);
    }
  });

  // 6. Live camera hardware capabilities, multi-lens selection & native bridge
  test('extractHardwareCapabilities extracts torch, zoom, exposure, focusMode, and resolution safely', () => {
    const fakeTrack = {
      label: 'Back Triple Camera',
      getSettings: () => ({ deviceId: 'cam-back-1', width: 1920, height: 1080, frameRate: 29.97 }),
      getCapabilities: () => ({
        torch: true,
        zoom: { min: 1, max: 5, step: 0.1 },
        exposureCompensation: { min: -2, max: 2, step: 0.5 },
        focusMode: ['continuous', 'single-shot'],
      }),
    } as unknown as MediaStreamTrack;
    const caps = extractHardwareCapabilities(fakeTrack, []);
    assert.equal(caps.label, 'Back Triple Camera');
    assert.equal(caps.width, 1920);
    assert.equal(caps.height, 1080);
    assert.equal(caps.frameRate, 30);
    assert.equal(caps.hasTorch, true);
    assert.equal(caps.hasZoom, true);
    assert.equal(caps.zoomMax, 5);
    assert.equal(caps.hasExposure, true);
    assert.equal(caps.hasFocusMode, true);
    assert.deepEqual(caps.focusModes, ['continuous', 'single-shot']);
  });

  test('findMatchingCameraDevice picks distinct front or rear lens across multi-camera arrays', () => {
    const devices = [
      { deviceId: 'front-1', kind: 'videoinput', label: 'Front Selfie Camera' },
      { deviceId: 'back-wide', kind: 'videoinput', label: 'Back Wide Camera' },
      { deviceId: 'back-ultra', kind: 'videoinput', label: 'Rear Ultrawide Camera' },
    ] as MediaDeviceInfo[];

    assert.equal(findMatchingCameraDevice(devices, 'user')?.deviceId, 'front-1');
    assert.equal(findMatchingCameraDevice(devices, 'environment', 'back-wide')?.deviceId, 'back-ultra');
  });

  test('openNativeAndroidCameraBridge invokes AndroidCameraBridge safely when present', () => {
    let called: [string, string] | null = null;
    (globalThis as any).window.AndroidCameraBridge = {
      openNativeCamera: (mode: string, facing: string) => {
        called = [mode, facing];
      },
    };
    assert.equal(openNativeAndroidCameraBridge('video', 'environment'), true);
    assert.deepEqual(called, ['video', 'environment']);
    delete (globalThis as any).window.AndroidCameraBridge;
    assert.equal(openNativeAndroidCameraBridge('photo', 'user'), false);
  });

  // 7. Phase 1 Camera Repair: Stream teardown, 720p dimensions, error classification, Android native fixes
  test('hasLiveVideoTrack and stopMediaStreamTracks cleanly stop all live tracks', () => {
    let vidStopped = false;
    let audStopped = false;
    const fakeStream = {
      getVideoTracks: () => [{ readyState: vidStopped ? 'ended' : 'live', stop: () => { vidStopped = true; } }],
      getTracks: () => [
        { readyState: vidStopped ? 'ended' : 'live', stop: () => { vidStopped = true; } },
        { readyState: audStopped ? 'ended' : 'live', stop: () => { audStopped = true; } },
      ],
    } as unknown as MediaStream;
    assert.equal(hasLiveVideoTrack(fakeStream), true);
    assert.equal(stopMediaStreamTracks(fakeStream), true);
    assert.equal(vidStopped, true);
    assert.equal(audStopped, true);
    assert.equal(hasLiveVideoTrack(fakeStream), false);
    assert.equal(stopMediaStreamTracks(null), false);
  });

  test('getOptimalCameraCanvasDimensions preserves portrait vs landscape 720p ratios', () => {
    assert.deepEqual(getOptimalCameraCanvasDimensions(720, 1280, '720p'), { width: 720, height: 1280 });
    assert.deepEqual(getOptimalCameraCanvasDimensions(1280, 720, '720p'), { width: 1280, height: 720 });
    assert.deepEqual(getOptimalCameraCanvasDimensions(640, 480, '480p'), { width: 854, height: 480 });
    assert.deepEqual(getOptimalCameraCanvasDimensions(480, 640, '480p'), { width: 480, height: 854 });
  });

  test('classifyCameraError maps permission, security policy, busy, missing, and timeout errors accurately', () => {
    const baseEnv = {
      isSecureContext: true,
      hasGetUserMedia: true,
      hasMediaRecorder: true,
      isEmbeddedIframe: true,
      isAndroid: true,
      isIOS: false,
      supportedVideoMimeTypes: [],
      preferredVideoMimeType: '',
      supportsPauseResume: true,
      hasNativeAndroidBridge: true,
    };
    assert.equal(
      classifyCameraError({ name: 'NotAllowedError' }, { env: baseEnv, browserPermState: 'denied' }).state,
      'permanently_blocked'
    );
    assert.equal(
      classifyCameraError({ name: 'NotAllowedError' }, { env: baseEnv, browserPermState: 'prompt' }).state,
      'denied'
    );
    assert.equal(
      classifyCameraError({ name: 'NotFoundError' }, { env: baseEnv, browserPermState: 'unknown' }).state,
      'camera_unavailable'
    );
    assert.equal(
      classifyCameraError({ name: 'CameraTimeoutError' }, { env: baseEnv, browserPermState: 'unknown' }).state,
      'init_failed'
    );
  });

  test('Android WebView camera bridge, FileProvider paths, photo intent & permission grants are properly wired', () => {
    const root = process.cwd();
    const filePathsXml = fs.readFileSync(
      path.join(root, 'android-studio-project/app/src/main/res/xml/file_paths.xml'),
      'utf8'
    );
    const webViewJava = fs.readFileSync(
      path.join(root, 'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnWebViewActivity.java'),
      'utf8'
    );
    const chromeJava = fs.readFileSync(
      path.join(root, 'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnWebChromeClient.java'),
      'utf8'
    );
    const nativeCamJava = fs.readFileSync(
      path.join(root, 'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/NativeCameraActivity.java'),
      'utf8'
    );

    assert.ok(filePathsXml.includes('path="camera_uploads/"'), 'file_paths.xml must expose camera_uploads/');
    assert.ok(webViewJava.includes('AndroidCameraBridge'), 'WebView must register AndroidCameraBridge');
    assert.ok(webViewJava.includes('buildSystemPhotoCameraIntent'), 'Photo capture must use photo intent');
    assert.ok(webViewJava.includes('resolveGrantedWebResources'), 'WebView must grant selective permissions');
    assert.ok(chromeJava.includes('ACTION_IMAGE_CAPTURE'), 'WebChromeClient must provide ACTION_IMAGE_CAPTURE');
    assert.ok(chromeJava.includes('"file".equalsIgnoreCase(originScheme)'), 'WebChromeClient must allow bundled file:// origin');
    assert.ok(nativeCamJava.includes('EXTRA_LENS_FACING'), 'NativeCameraActivity must accept EXTRA_LENS_FACING');
    assert.ok(nativeCamJava.includes('EXTRA_MIME_TYPE'), 'NativeCameraActivity must return EXTRA_MIME_TYPE');
    assert.ok(webViewJava.includes('PREFS_CAMERA_PERM') && webViewJava.includes('openAppSettings'), 'JoyEarnWebViewActivity must track permanent block state and expose openAppSettings');
    assert.ok(nativeCamJava.includes('ACTION_APPLICATION_DETAILS_SETTINGS') && nativeCamJava.includes('permissionBlockedOverlay'), 'NativeCameraActivity must show settings overlay instead of looping or closing blindly');
    const cameraStudioSrc = fs.readFileSync(
      path.join(root, 'src/components/CameraStudioModal.tsx'),
      'utf8'
    );
    assert.ok(cameraStudioSrc.includes('__joyearnOnNativePermissionChange') && cameraStudioSrc.includes('Open App Settings'), 'CameraStudioModal must auto-recover on native grant and expose Open App Settings when blocked');
  });

  // 8. Complete Vlog Camera & Permission Repair Verification
  test('Camera button and CameraStudioModal NEVER redirect to Gallery or hidden <input type="file">', () => {
    const root = process.cwd();
    const cameraStudioSrc = fs.readFileSync(
      path.join(root, 'src/components/CameraStudioModal.tsx'),
      'utf8'
    );
    const webViewJava = fs.readFileSync(
      path.join(root, 'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnWebViewActivity.java'),
      'utf8'
    );

    assert.equal(cameraStudioSrc.includes('nativeCaptureInputRef'), false, 'CameraStudioModal must not contain <input capture> file picker ref');
    assert.equal(cameraStudioSrc.includes('type="file"'), false, 'CameraStudioModal must never render <input type="file">');
    assert.ok(webViewJava.includes('new Intent(this, NativeCameraActivity.class)'), 'Android WebView launchCameraCapture must launch CameraX NativeCameraActivity');
  });

  test('Camera and Microphone permissions are separated, persisted with unified keys, and loop-free', () => {
    const root = process.cwd();
    const webViewJava = fs.readFileSync(
      path.join(root, 'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnWebViewActivity.java'),
      'utf8'
    );
    const nativeCamJava = fs.readFileSync(
      path.join(root, 'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/NativeCameraActivity.java'),
      'utf8'
    );
    const nativeCamXml = fs.readFileSync(
      path.join(root, 'android-studio-project/app/src/main/res/layout/activity_native_camera.xml'),
      'utf8'
    );
    const cameraStudioSrc = fs.readFileSync(
      path.join(root, 'src/components/CameraStudioModal.tsx'),
      'utf8'
    );

    for (const key of ['camera_perm_requested', 'camera_perm_blocked', 'mic_perm_requested', 'mic_perm_blocked']) {
      assert.ok(webViewJava.includes(key), `JoyEarnWebViewActivity missing unified pref key: ${key}`);
      assert.ok(nativeCamJava.includes(key), `NativeCameraActivity missing unified pref key: ${key}`);
    }
    assert.ok(nativeCamJava.includes('cameraPermissionLauncher.launch(Manifest.permission.CAMERA)'), 'NativeCameraActivity must request ONLY CAMERA on launch');
    assert.ok(nativeCamJava.includes('micPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO)'), 'NativeCameraActivity must request RECORD_AUDIO only on record start');
    assert.ok(nativeCamJava.includes('LENS_FACING_FRONT'), 'NativeCameraActivity must default to front camera');
    assert.ok(nativeCamXml.includes('recordingProgressBar') && nativeCamXml.includes('btnFilterNaturalBeauty'), 'activity_native_camera.xml must include recordingProgressBar & real-time filter bar');
    assert.equal(cameraStudioSrc.includes("window.addEventListener('focus'"), false, 'CameraStudioModal must not attach redundant focus permission loop listener');
    assert.ok(cameraStudioSrc.includes('readPersistedMicPermissionFlag') && cameraStudioSrc.includes('writePersistedMicPermissionFlag'), 'CameraStudioModal must persist microphone permission state separately');
  });

  test('Real-time Beauty/Makeup/Hijab/Color Filters and 2-field Upload Vlog flow are present', () => {
    const beautyLabels = BEAUTY_PRESETS.map((p) => p.label);
    const filterLabels = CREATIVE_FILTERS.map((f) => f.label);

    assert.ok(beautyLabels.includes('Natural Beauty'), 'Must include Natural Beauty preset');
    assert.ok(beautyLabels.includes('Smooth Skin'), 'Must include Smooth Skin preset');
    assert.ok(beautyLabels.includes('Soft Glow'), 'Must include Soft Glow preset');
    assert.ok(filterLabels.includes('Vintage'), 'Must include Vintage filter');
    assert.ok(filterLabels.includes('Warm Tone'), 'Must include Warm Tone filter');
    assert.ok(filterLabels.includes('Cool Tone'), 'Must include Cool Tone filter');

    const root = process.cwd();
    const cameraStudioSrc = fs.readFileSync(
      path.join(root, 'src/components/CameraStudioModal.tsx'),
      'utf8'
    );
    assert.ok(cameraStudioSrc.includes('Hijab Beauty') && cameraStudioSrc.includes('Lipstick & Eye Makeup'));
    assert.ok(cameraStudioSrc.includes('showUploadForm') && cameraStudioSrc.includes('Continue') && cameraStudioSrc.includes('Retake'));
    assert.ok(cameraStudioSrc.includes('Video Title') && cameraStudioSrc.includes('Description'));
    assert.equal(cameraStudioSrc.includes('#hashtags (optional)'), false, 'Upload Vlog form must only present Video Title & Description inputs');
  });

  console.log(`\nALL ${passed} TESTS PASSED`);
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { sniffMediaMimeFromFile } from '../src/services/cameraPermissionService';

function read(relPath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
}

function makeExtensionlessFile(bytes: number[], name = '1000012345', type = ''): File {
  const buf = new Uint8Array(bytes);
  return new File([buf], name, { type });
}

async function run() {
  // 1. Magic-byte MIME sniffing for Android Photo Picker extensionless/empty-MIME files
  const jpeg = makeExtensionlessFile([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]);
  assert.equal(await sniffMediaMimeFromFile(jpeg), 'image/jpeg', 'JPEG magic bytes detected');

  const png = makeExtensionlessFile([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(await sniffMediaMimeFromFile(png), 'image/png', 'PNG magic bytes detected');

  const gif = makeExtensionlessFile([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]);
  assert.equal(await sniffMediaMimeFromFile(gif), 'image/gif', 'GIF magic bytes detected');

  const webp = makeExtensionlessFile([
    0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
  ]);
  assert.equal(await sniffMediaMimeFromFile(webp), 'image/webp', 'WebP magic bytes detected');

  const webm = makeExtensionlessFile([0x1a, 0x45, 0xdf, 0xa3, 0x9f, 0x42]);
  assert.equal(await sniffMediaMimeFromFile(webm), 'video/webm', 'WebM magic bytes detected');

  const mp4 = makeExtensionlessFile([
    0x00, 0x00, 0x00, 0x20, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d,
  ]);
  assert.equal(await sniffMediaMimeFromFile(mp4), 'video/mp4', 'MP4 ftyp isom detected');

  const mov = makeExtensionlessFile([
    0x00, 0x00, 0x00, 0x14, 0x66, 0x74, 0x79, 0x70, 0x71, 0x74, 0x20, 0x20,
  ]);
  assert.equal(await sniffMediaMimeFromFile(mov), 'video/quicktime', 'MOV ftyp qt detected');

  const heic = makeExtensionlessFile([
    0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x68, 0x65, 0x69, 0x63,
  ]);
  assert.equal(await sniffMediaMimeFromFile(heic), 'image/heic', 'HEIC ftyp heic detected');

  const unknown = makeExtensionlessFile([0x01, 0x02, 0x03, 0x04, 0x05, 0x06]);
  assert.equal(await sniffMediaMimeFromFile(unknown), null, 'Unknown binary rejected');

  // 2. ProfilePage.tsx lifecycle & duplicate-button invariants
  const profileSrc = read('src/components/ProfilePage.tsx');
  const copyIdx = profileSrc.indexOf('const incoming = inputEl.files ? Array.from(inputEl.files) : []');
  const clearIdx = profileSrc.indexOf("inputEl.value = '';", copyIdx > -1 ? copyIdx : 0);
  assert.ok(copyIdx > -1, 'ProfilePage copies live FileList into array');
  assert.ok(clearIdx > copyIdx, 'ProfilePage clears input value AFTER copying FileList');
  assert.ok(profileSrc.includes('sniffMediaMimeFromFile'), 'ProfilePage sniffs MIME for extensionless gallery files');
  assert.ok(profileSrc.includes('Retry Publish'), 'ProfilePage offers explicit Retry Publish on failure');
  assert.ok(profileSrc.includes('setFailedPreviewIds'), 'ProfilePage handles video/image preview decode failure');
  assert.ok(!profileSrc.includes('<span>Upload Media</span>'), 'ProfilePage has no duplicate Upload Media button');
  assert.ok(!profileSrc.includes('<span>Record</span>'), 'ProfilePage has no Record camera button');
  assert.ok(profileSrc.includes('aria-label="Upload from Gallery"'), 'ProfilePage keeps ONE floating pink + button');
  assert.equal(
    (profileSrc.match(/onClick=\{\(\) => onOpenGalleryUpload\(\)\}/g) || []).length,
    0,
    'ProfilePage no longer triggers legacy duplicate onOpenGalleryUpload buttons'
  );
  // Backdrop click must not silently wipe selection
  const quickOverlayMatch = profileSrc.match(/\{quickStep !== 'closed' && \(\s*<div[^>]*>/);
  assert.ok(quickOverlayMatch, 'Quick upload overlay exists');
  assert.ok(
    !quickOverlayMatch[0].includes('closeQuickFlow'),
    'Quick upload backdrop tap does not destroy selected media'
  );

  // 3. Duplicate upload launcher buttons removed from other screens
  const feedSrc = read('src/components/EntertainmentHomeFeed.tsx');
  assert.ok(!feedSrc.includes('<Plus className="w-4 h-4" /> Upload Video'), 'EntertainmentHomeFeed removed empty-state Upload Video button');
  assert.ok(!feedSrc.includes('>Upload from Gallery<'), 'EntertainmentHomeFeed removed duplicate Upload from Gallery button');

  const creatorSrc = read('src/components/CreatorDashboardModal.tsx');
  assert.ok(!creatorSrc.includes('<span>Upload from Gallery</span>'), 'CreatorDashboardModal removed duplicate Upload from Gallery button');

  const watchSrc = read('src/components/WatchPage.tsx');
  assert.ok(!watchSrc.includes('<span>Upload from Gallery</span>'), 'WatchPage menu removed duplicate Upload from Gallery item');

  // 4. Android native WebView gallery picker & URI persistence checks
  const chromeClient = read('android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnWebChromeClient.java');
  assert.ok(chromeClient.includes('raw.split(",")'), 'JoyEarnWebChromeClient splits comma-joined acceptTypes');
  assert.ok(chromeClient.includes('FLAG_GRANT_READ_URI_PERMISSION'), 'JoyEarnWebChromeClient sets read URI grant flag');

  const webViewActivity = read('android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnWebViewActivity.java');
  assert.ok(webViewActivity.includes('settings.setAllowContentAccess(true)'), 'WebView explicitly allows content:// access');
  assert.ok(webViewActivity.includes('resolvePendingFileCallback'), 'Single-shot ValueCallback resolver implemented');
  assert.ok(webViewActivity.includes('persistSingleGalleryUri'), 'Gallery URIs are persisted to cache FileProvider');
  assert.ok(webViewActivity.includes('galleryPickerExecutor'), 'Gallery URI copying runs off the main thread');
  assert.ok(webViewActivity.includes('pickerIntent.resolveActivity(getPackageManager()) != null'), 'ACTION_PICK_IMAGES checks resolveActivity before launch');
  assert.ok(webViewActivity.includes('else if (pendingFileCallback == null)'), 'Consent dialog suppressed while gallery return is in flight');

  const mainActivity = read('android-studio-project/app/src/main/java/com/joyearn/rewards/learning/MainActivity.java');
  assert.ok(mainActivity.includes('Intent.ACTION_VIEW.equals(intent.getAction())'), 'MainActivity.onNewIntent avoids reloading on non-VIEW intents');

  const manifest = read('android-studio-project/app/src/main/AndroidManifest.xml');
  assert.ok(manifest.includes('android.provider.action.PICK_IMAGES'), 'Manifest queries Photo Picker action');
  assert.ok(manifest.includes('android.intent.action.GET_CONTENT'), 'Manifest queries GET_CONTENT action');

  const filePaths = read('android-studio-project/app/src/main/res/xml/file_paths.xml');
  assert.ok(filePaths.includes('path="gallery_picks/"'), 'FileProvider exposes gallery_picks cache path');

  console.log('androidGalleryUploadFix.test.ts: ALL CHECKS PASSED');
}

void run();

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AndroidBottomNav } from '../src/components/AndroidBottomNav';
import { ProfilePage } from '../src/components/ProfilePage';
import { SEED_APPROVED_VLOGS, isConfirmedDemoVlog } from '../src/services/vlogService';
import { CURATED_FUNNY_CLIPS } from '../src/data/entertainmentCategories';

async function runMasterRedesignTests() {
  const root = process.cwd();

  // 1. Exact 5 bottom navigation items in order with custom Violet diamond SVG icon
  {
    const html = renderToStaticMarkup(
      React.createElement(AndroidBottomNav, {
        activeTab: 'wallet',
        onSelectTab: () => {},
        seniorMode: false,
      })
    );
    const orderedLabels = ['PAST PAPERS', 'GAMES', 'TASKS', 'VIOLET', 'SAVE'];
    let lastIdx = -1;
    for (const label of orderedLabels) {
      const idx = html.indexOf(`>${label}<`);
      assert.ok(idx > lastIdx, `Expected bottom nav tab "${label}" after index ${lastIdx}, got ${idx}`);
      lastIdx = idx;
    }
    assert.ok(!html.includes('>Vlogs<'), 'Vlogs must be removed from bottom navigation');
    assert.ok(html.includes('violetGemStroke'), 'Violet tab must render custom SVG diamond gradient icon');
    assert.ok(html.includes('violetGemGlow'), 'Violet tab must render subtle neon glow filter');
    console.log('PASS: 1 AndroidBottomNav exact 5-tab order and custom Violet diamond SVG verified');
  }

  // 2. Confirmed demo/seed video feeds are emptied and legacy demo filter works safely
  {
    assert.equal(SEED_APPROVED_VLOGS.length, 0, 'SEED_APPROVED_VLOGS must be empty');
    assert.equal(CURATED_FUNNY_CLIPS.length, 0, 'CURATED_FUNNY_CLIPS must be empty');
    assert.equal(isConfirmedDemoVlog({ id: 'vlog_seed_1', uid: 'system_curated' }), true);
    assert.equal(isConfirmedDemoVlog({ id: 'ent_pk_funny_1', uid: 'creator_joyearn_comedy' }), true);
    assert.equal(isConfirmedDemoVlog({ id: 'reel_seed_bunny', uid: 'system_curated' }), true);
    assert.equal(isConfirmedDemoVlog({ id: 'vlog_1799999_real', uid: 'firebase_real_uid_123' }), false);
    console.log('PASS: 2 Demo feeds emptied and safe demo filter preserves genuine records');
  }

  // 3. Dedicated ProfilePage renders cleanly with Guest default and zero fake stats
  {
    const html = renderToStaticMarkup(
      React.createElement(ProfilePage, {
        currentUser: null,
        guestSessionUid: null,
        onOpenSettings: () => {},
        onOpenGalleryUpload: () => {},
      })
    );
    assert.ok(html.includes('Guest'), 'ProfilePage must default display name to Guest');
    assert.ok(html.includes('Reels'), 'ProfilePage must include Reels tab');
    assert.ok(html.includes('Videos'), 'ProfilePage must include Videos tab');
    assert.ok(html.includes('Photos'), 'ProfilePage must include Photos tab');
    assert.ok(html.includes('Edit Profile'), 'ProfilePage must include Edit Profile control');
    assert.ok(html.includes('pink + button'), 'ProfilePage must guide users to the single pink + upload CTA without duplicate Upload Media buttons');
    assert.ok(!html.includes('Followers'), 'ProfilePage must not display fabricated follower counts');
    console.log('PASS: 3 ProfilePage Guest SSR rendering and genuine stats verified');
  }

  // 4. Android native system Photo Picker (API 33+ ACTION_PICK_IMAGES + fallback)
  {
    const chromeClientPath = path.join(
      root,
      'android-studio-project',
      'app',
      'src',
      'main',
      'java',
      'com',
      'joyearn',
      'rewards',
      'learning',
      'JoyEarnWebChromeClient.java'
    );
    const chromeSrc = fs.readFileSync(chromeClientPath, 'utf8');
    assert.ok(chromeSrc.includes('ACTION_PICK_IMAGES'), 'Must use Android 13+ system Photo Picker');
    assert.ok(chromeSrc.includes('ACTION_GET_CONTENT'), 'Must keep ACTION_GET_CONTENT fallback');
    assert.ok(chromeSrc.includes('buildSystemGalleryPickerIntent'), 'Must expose MIME-aware gallery picker helper');

    const storageRules = fs.readFileSync(path.join(root, 'storage.rules'), 'utf8');
    assert.ok(
      storageRules.includes('match /profile_photos/{userId}/{fileName}'),
      'storage.rules must allow owner-only profile photo uploads'
    );
    assert.ok(
      !storageRules.includes('allow write: if true'),
      'storage.rules must never allow unauthenticated public writes'
    );

    const serverSrc = fs.readFileSync(path.join(root, 'server.ts'), 'utf8');
    assert.ok(
      serverSrc.includes('/api/v1/auth/guest'),
      'server.ts must expose server-verified guest session endpoint'
    );
    console.log('PASS: 4 Android Photo Picker, storage rules, and server guest auth endpoint verified');
  }

  console.log('ALL MASTER REDESIGN VERIFICATION TESTS PASSED!');
}

runMasterRedesignTests().catch((err) => {
  console.error('Master redesign test failed:', err);
  process.exit(1);
});

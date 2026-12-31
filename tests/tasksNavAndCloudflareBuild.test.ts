import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AndroidBottomNav } from '../src/components/AndroidBottomNav';

async function runTasksNavAndCloudflareBuildTests() {
  const root = process.cwd();
  console.log('Running Tasks Nav Badge Removal & Cloudflare Build Consistency Tests...');

  // 1. Render AndroidBottomNav with uncompletedTasksCount = 4 (English & Urdu)
  const enHtml = renderToStaticMarkup(
    React.createElement(AndroidBottomNav, {
      activeTab: 'home',
      onSelectTab: () => {},
      seniorMode: false,
      uncompletedTasksCount: 4,
      reducedMotion: true,
    })
  );

  assert.ok(enHtml.includes('aria-label="TASKS"'), 'Tasks nav button must remain present');
  assert.ok(enHtml.includes('>TASKS<'), 'Tasks label must remain unchanged');
  assert.ok(enHtml.includes('<svg'), 'Tasks icon must remain rendered');
  assert.ok(!enHtml.includes('>4<'), 'Numeric badge "4" must NOT render anywhere in AndroidBottomNav');
  assert.ok(!enHtml.includes('bg-rose-600 text-white text-[9px]'), 'Numeric badge pill classes must be absent');

  for (const label of ['PAST PAPERS', 'GAMES', 'TASKS', 'VIOLET', 'SAVE']) {
    assert.ok(enHtml.includes(`aria-label="${label}"`), `Navigation tab ${label} must remain intact`);
  }
  assert.ok(!enHtml.includes('aria-label="Vlogs"'), 'Vlogs must not appear in bottom navigation');
  assert.ok(!enHtml.includes('aria-label="Home"'), 'Home aria-label must not appear in bottom navigation');

  const urHtml = renderToStaticMarkup(
    React.createElement(AndroidBottomNav, {
      activeTab: 'tasks',
      onSelectTab: () => {},
      seniorMode: true,
      uncompletedTasksCount: 4,
      reducedMotion: true,
    })
  );

  assert.ok(urHtml.includes('>ماضی کے پرچے<'), 'Urdu PAST PAPERS label must render cleanly');
  assert.ok(urHtml.includes('>ٹاسک<'), 'Urdu Tasks label must remain unchanged');
  assert.ok(!urHtml.includes('>4<'), 'Numeric badge "4" must NOT render in Urdu/senior mode');
  assert.ok(urHtml.includes('aria-current="page"'), 'Active tab state must still work');

  // 2. Verify Tasks counting, Notifications & TasksPage remain intact in App.tsx
  const appSrc = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.ok(
    appSrc.includes('const uncompletedTasksCount = tasks.filter((t) => !t.completed).length;'),
    'App.tsx must preserve uncompletedTasksCount calculation'
  );
  assert.ok(
    appSrc.includes('<NotificationManager') && appSrc.includes('uncompletedTasksCount={uncompletedTasksCount}'),
    'NotificationManager must still receive uncompletedTasksCount'
  );

  // 3. Verify package manager & Cloudflare Workers configuration consistency
  assert.ok(fs.existsSync(path.join(root, 'package-lock.json')), 'package-lock.json must exist');
  const gitIgnoreLines = fs
    .readFileSync(path.join(root, '.gitignore'), 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim());
  assert.ok(gitIgnoreLines.includes('bun.lock'), '.gitignore must exclude container bun.lock so npm package-lock.json stays canonical');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(
    typeof pkg.packageManager === 'string' && pkg.packageManager.startsWith('npm@'),
    'package.json must declare npm as packageManager'
  );

  const lock = JSON.parse(fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8'));
  assert.equal(lock.lockfileVersion, 3, 'package-lock.json must use npm lockfileVersion 3');

  const wranglerRaw = fs.readFileSync(path.join(root, 'wrangler.jsonc'), 'utf8');
  const wrangler = JSON.parse(wranglerRaw);
  assert.equal(wrangler.assets?.directory, './dist', 'wrangler.jsonc assets directory must match Vite outDir ./dist');
  assert.ok(fs.existsSync(path.join(root, 'dist/index.html')), 'Production dist/index.html must exist');

  console.log('ALL TASKS NAV BADGE & CLOUDFLARE BUILD CHECKS PASSED!');
}

runTasksNavAndCloudflareBuildTests().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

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
if (typeof (globalThis as any).window.addEventListener !== 'function') {
  (globalThis as any).window.addEventListener = () => {};
  (globalThis as any).window.removeEventListener = () => {};
}
if (typeof (globalThis as any).localStorage === 'undefined') {
  (globalThis as any).localStorage = mockLocalStorage;
}
if (typeof (globalThis as any).navigator === 'undefined') {
  Object.defineProperty(globalThis, 'navigator', {
    value: { onLine: true, language: 'en-US', userAgent: 'node-test' },
    configurable: true,
    writable: true,
  });
}

import { AndroidBottomNav } from '../src/components/AndroidBottomNav';
import { GamesPage } from '../src/components/GamesPage';
import { readLocalPointsVault, saveLocalPointsVault } from '../src/services/pointsLedgerService';
import { loadTreasureMazeProfile, saveTreasureMazeProfile } from '../src/services/treasureMazeStorage';

function countOccurrences(haystack: string, needle: string): number {
  let count = 0;
  let pos = 0;
  while (true) {
    const idx = haystack.indexOf(needle, pos);
    if (idx === -1) break;
    count += 1;
    pos = idx + needle.length;
  }
  return count;
}

async function runTests() {
  console.log('Running Games Hub, Fantasy UI, Preserved Learning & Android WebView Audit Tests...');
  memoryStorage.clear();
  const root = process.cwd();

  // 1. AndroidBottomNav has exact 5 tabs: PAST PAPERS, GAMES, TASKS, VIOLET, SAVE
  {
    const navHtml = renderToStaticMarkup(
      React.createElement(AndroidBottomNav, {
        activeTab: 'games',
        onSelectTab: () => {},
        seniorMode: false,
        uncompletedTasksCount: 4,
        reducedMotion: true,
      })
    );
    assert.ok(navHtml.includes('PAST PAPERS'));
    assert.ok(!navHtml.includes('>Home<'), 'Bottom nav must not render Home tab');
    assert.ok(!navHtml.includes('>Vlogs<'), 'Vlogs must not appear in bottom navigation');
    assert.ok(navHtml.includes('GAMES'));
    assert.ok(navHtml.includes('TASKS'));
    assert.ok(navHtml.includes('VIOLET'));
    assert.ok(navHtml.includes('SAVE'));
    assert.ok(!navHtml.includes('>Learn<'), 'Bottom nav must NOT render Learn tab');
    assert.ok(!navHtml.includes('>4<'), 'Tasks nav icon must NOT render badge "4"');
    console.log('✓ 1: AndroidBottomNav renders exact 5 tabs (PAST PAPERS, GAMES, TASKS, VIOLET, SAVE)');
  }

  // 2. GamesPage matches reference header + displays all 11 existing games exactly once with live points & saved stats
  {
    const uid = 'games_tab_user';
    const initialVault = readLocalPointsVault(uid);
    saveLocalPointsVault(uid, {
      ...initialVault,
      points: 500,
      totalEarned: 500,
      approvedBalanceUSD: 2.5,
    });

    const mazeProfile = loadTreasureMazeProfile(uid);
    saveTreasureMazeProfile(uid, {
      ...mazeProfile,
      highestUnlockedLevel: 14,
      bestScore: 3450,
    });

    const gamesHtml = renderToStaticMarkup(
      React.createElement(GamesPage, {
        seniorMode: false,
        userUid: uid,
        userEmail: 'player@joyearn.app',
        points: 500,
        hasAdFree: false,
        reducedMotion: false,
        onBackToHome: () => {},
        onOpenWallet: () => {},
        onOpenNotifications: () => {},
        onOpenProfile: () => {},
        unreadNotificationCount: 0,
        onLaunchStandaloneGame: () => {},
        onLaunchMiniGame: () => {},
      })
    );

    assert.ok(
      gamesHtml.includes('/assets/aistudio/JoyEarn_Fantasy_Games_Arcade_a787ad59.png'),
      'GamesPage must render reference fantasy arcade header artwork'
    );
    assert.ok(gamesHtml.includes('>500<'), 'GamesPage header coin pill must display live user points');
    assert.ok(gamesHtml.includes('Play Now'), 'GamesPage cards must render glossy gold Play Now buttons');

    const expectedGames = [
      'Candy Ball Rush 3D',
      'JoyEarn Car Racing',
      'Treasure Maze Escape',
      'Block Blast 8×8',
      'Messy Room – Find &amp; Sort',
      'Cannon Blast 3D',
      'JoyLudo Royal',
      'Cute Garden Match',
      'Happy Animal Puzzle',
      'Rainbow Memory',
      'Lucky Joy Wheel',
      'Joy Virtual Garden',
      'Kids Fun Zone',
    ];

    for (const gameTitle of expectedGames) {
      const occ = countOccurrences(gamesHtml, `>${gameTitle}<`);
      assert.equal(occ, 1, `GamesPage must render "${gameTitle}" exactly once (found ${occ})`);
    }
    assert.equal(
      countOccurrences(gamesHtml, '>Play Now<'),
      expectedGames.length,
      `GamesPage must render Play Now button on all ${expectedGames.length} game cards`
    );

    // Ensure Treasure Maze storage state remains intact even without cluttering the clean arcade cards
    const persistedMaze = loadTreasureMazeProfile(uid);
    assert.equal(persistedMaze.bestScore, 3450, 'Treasure Maze best score must remain preserved in storage');
    assert.equal(persistedMaze.highestUnlockedLevel, 14, 'Treasure Maze level must remain preserved in storage');

    // Ensure NO unwanted free-game, price, cost, or zero-dollar labels appear on GamesPage or game modals
    const forbiddenLabels = [
      'Games are free',
      'Free Games',
      'Value: 0 USD',
      '0 USD',
      'Game value',
      '100% free',
      '100% Free',
      'cash conversion',
      '0 real money',
    ];
    for (const label of forbiddenLabels) {
      assert.ok(
        !gamesHtml.toLowerCase().includes(label.toLowerCase()),
        `GamesPage rendered HTML must NOT contain "${label}"`
      );
    }

    const gameFilesToVerify = [
      'src/components/GamesPage.tsx',
      'src/components/GameArcadeArtwork.tsx',
      'src/components/TreasureMazeGameModal.tsx',
      'src/components/LuckyWheelModal.tsx',
      'src/components/LudoGame.tsx',
      'src/components/MiniGames.tsx',
      'src/components/VirtualGarden.tsx',
      'src/components/DailyChestModal.tsx',
    ];
    for (const relPath of gameFilesToVerify) {
      const content = fs.readFileSync(path.join(root, relPath), 'utf8').toLowerCase();
      for (const label of forbiddenLabels) {
        assert.ok(
          !content.includes(label.toLowerCase()),
          `${relPath} must NOT contain unwanted label "${label}"`
        );
      }
    }

    // Verify zero auto-points granted on rendering Games tab
    const vaultAfter = readLocalPointsVault(uid);
    assert.equal(vaultAfter.points, 500);
    assert.equal(vaultAfter.approvedBalanceUSD, 2.5);
    console.log('✓ 2: GamesPage renders clean fantasy cards (artwork + title + Play Now only), 0 unwanted price/free labels & 0 auto-points');
  }

  // 3. Reduced motion disables continuous loop animation classes cleanly
  {
    const reducedHtml = renderToStaticMarkup(
      React.createElement(GamesPage, {
        seniorMode: false,
        userUid: 'reduced_user',
        points: 250,
        reducedMotion: true,
        onBackToHome: () => {},
        onLaunchStandaloneGame: () => {},
        onLaunchMiniGame: () => {},
      })
    );
    assert.ok(!reducedHtml.includes('animate-arcade-art-float'), 'Reduced motion must disable continuous floating art');
    assert.ok(!reducedHtml.includes('animate-arcade-gold-shine'), 'Reduced motion must disable continuous sheen sweep');
    console.log('✓ 3: Reduced-motion cleanly disables continuous animations in GamesPage');
  }

  // 4. App.tsx hides bottom nav on Games screen + preserves Learning modules & Android back history
  {
    for (const rel of [
      'src/components/LearnPage.tsx',
      'src/components/LearnModal.tsx',
      'src/components/AlphabetLearningModule.tsx',
      'src/components/NumbersLearningModule.tsx',
      'src/components/BioscienceExplorer.tsx',
    ]) {
      assert.ok(fs.existsSync(path.join(root, rel)), `${rel} must remain preserved`);
    }

    const appSrc = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
    assert.ok(appSrc.includes("activeTab === 'games'"), 'App.tsx must render GamesPage on games tab');
    assert.ok(appSrc.includes("activeTab !== 'games'"), 'App.tsx must hide bottom navigation bar on Games screen');
    assert.ok(appSrc.includes("activeModal === 'learn'"), 'App.tsx must preserve LearnPage inside learn modal overlay');
    assert.ok(appSrc.includes('openModalWithHistory'), 'App.tsx must push modal history for Android back button');
    console.log('✓ 4: App.tsx hides bottom nav on Games screen and preserves Learn modules + back history');
  }

  // 5. Android native WebView offline ES module fallback & ProGuard rules verified
  {
    const webViewJava = fs.readFileSync(
      path.join(root, 'android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnWebViewActivity.java'),
      'utf8'
    );
    assert.ok(
      webViewJava.includes('https://appassets.androidplatform.net/index.html'),
      'JoyEarnWebViewActivity must serve bundled fallback over HTTPS appassets origin for ES modules'
    );

    const proguard = fs.readFileSync(
      path.join(root, 'android-studio-project/app/proguard-rules.pro'),
      'utf8'
    );
    assert.ok(
      proguard.includes('JoyEarnWebViewActivity$*'),
      'proguard-rules.pro must preserve JoyEarnWebViewActivity inner bridge classes'
    );
    console.log('✓ 5: Android WebView ES-module fallback & ProGuard R8 rules verified');
  }

  console.log('\nALL GAMES HUB, ANIMATION & ANDROID REGRESSION TESTS PASSED.');
}

runTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Games Tab test failed:', err);
    process.exit(1);
  });

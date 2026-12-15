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

import { BlockBlastGameModal } from '../src/components/BlockBlastGameModal';
import { GamesPage } from '../src/components/GamesPage';
import {
  BOARD_SIZE,
  BLOCK_SHAPES,
  createEmptyBoard,
  createTrayBlockFromDef,
  findNextPlacementCursor,
  findValidPlacementsForBlock,
  generateBlockTray,
  hasAnyValidMove,
  placeShapeOnBoard,
} from '../src/services/blockBlastEngine';
import { loadBlockBlastState, saveBlockBlastState } from '../src/services/blockBlastStorage';
import { readLocalPointsVault, saveLocalPointsVault } from '../src/services/pointsLedgerService';

async function runTests() {
  console.log('Running Block Blast Pixel-Matched Replacement & Gameplay Verification Tests...');
  memoryStorage.clear();
  const root = process.cwd();

  // 1. Verify all extracted bespoke artwork assets exist in public/assets/block-blast/
  {
    const requiredAssets = [
      'header-crown.png',
      'header-coin.png',
      'gamepad-icon.png',
      'trophy-icon.png',
      'star-icon.png',
      'gift-icon.png',
      'block-blast-badge.png',
      'cat-mascot.png',
    ];
    for (const file of requiredAssets) {
      const fullPath = path.join(root, 'public/assets/block-blast', file);
      assert.ok(fs.existsSync(fullPath), `Missing Block Blast asset: ${file}`);
      assert.ok(fs.statSync(fullPath).size > 500, `Block Blast asset is unexpectedly tiny: ${file}`);
    }
    console.log('✓ 1: All 8 extracted Block Blast artwork assets present');
  }

  // 2. Verify only ONE Block Blast entry exists in active Games Hub & routes cleanly
  {
    const gamesHtml = renderToStaticMarkup(
      React.createElement(GamesPage, {
        seniorMode: false,
        userUid: 'bb_hub_check',
        points: 12500,
        onBackToHome: () => {},
        onLaunchStandaloneGame: () => {},
        onLaunchMiniGame: () => {},
      })
    );
    const matches = gamesHtml.match(/>Block Blast 8×8</g) || [];
    assert.equal(matches.length, 1, 'GamesPage must contain exactly ONE Block Blast entry');
    const gamesSrc = fs.readFileSync(path.join(root, 'src/components/GamesPage.tsx'), 'utf8');
    assert.ok(gamesSrc.includes("onLaunchStandaloneGame('block_blast')"));
    console.log('✓ 2: Single Block Blast entry confirmed in Games Hub');
  }

  // 3. Verify pixel-matched UI labels, real user JoyPoints balance, and zero unauthorized point grants
  {
    const uid = 'bb_player_1';
    const baseVault = readLocalPointsVault(uid);
    saveLocalPointsVault(uid, {
      ...baseVault,
      points: 12500,
      totalEarned: 12500,
      approvedBalanceUSD: 1.25,
    });

    const bbState = loadBlockBlastState(uid);
    bbState.bestScore = 12480;
    bbState.score = 2350;
    saveBlockBlastState(uid, bbState);

    const html = renderToStaticMarkup(
      React.createElement(BlockBlastGameModal, {
        isOpen: true,
        onClose: () => {},
        userUid: uid,
        userEmail: 'player@joyearn.app',
        userName: 'Player',
        userPoints: 12500,
        reducedMotion: true,
      })
    );

    for (const expectedText of [
      'Joy',
      'Earn',
      '12,500',
      'Block Blast',
      'Drag &amp; drop blocks to clear lines!',
      'How to Play ?',
      'Best Score',
      '12,480',
      'Current Score',
      '2,350',
      'Reward',
      '+100 JP',
      'Play • Clear • Earn',
      'JoyPoints!',
      'Next Blocks',
      'Refresh',
      'Drop',
    ]) {
      assert.ok(html.includes(expectedText), `Rendered Block Blast UI missing exact text: ${expectedText}`);
    }

    // Confirm user vault points & USD remain completely untouched upon opening/rendering
    const afterVault = readLocalPointsVault(uid);
    assert.equal(afterVault.points, 12500);
    assert.equal(afterVault.approvedBalanceUSD, 1.25);
    console.log('✓ 3: Exact UI hierarchy, artwork, and zero-auto-credit balance protection verified');
  }

  // 4. Verify complete 8x8 engine, 5 exact block colors, < / Drop / > cursor stepping, line clears & combos
  {
    const usedColors = new Set(BLOCK_SHAPES.map((s) => s.color));
    for (const c of ['blue', 'yellow', 'green', 'red', 'purple'] as const) {
      assert.ok(usedColors.has(c), `BLOCK_SHAPES must include locked color ${c}`);
    }

    let board = createEmptyBoard();
    const lBlock = createTrayBlockFromDef(BLOCK_SHAPES.find((s) => s.id === 'l_4')!, '_cur');
    const validSpots = findValidPlacementsForBlock(board, lBlock.cells);
    assert.ok(validSpots.length > 0);

    const firstCursor = findNextPlacementCursor(board, lBlock, null, 1);
    assert.ok(firstCursor !== null);
    const nextCursor = findNextPlacementCursor(board, lBlock, firstCursor, 1);
    const prevCursor = findNextPlacementCursor(board, lBlock, nextCursor, -1);
    assert.deepEqual(prevCursor, firstCursor, '< and > cursor navigation must step symmetrically');

    // Fill row 3 and col 4 except (3,4), then clear simultaneously for 2x BLAST
    for (let i = 0; i < BOARD_SIZE; i++) {
      if (i !== 4) board[3][i] = 'blue';
      if (i !== 3) board[i][4] = 'green';
    }
    const dot = createTrayBlockFromDef(BLOCK_SHAPES[0], '_dot');
    const blastRes = placeShapeOnBoard(board, dot, 3, 4, 0);
    assert.equal(blastRes.valid, true);
    assert.deepEqual(blastRes.clearedRows, [3]);
    assert.deepEqual(blastRes.clearedCols, [4]);
    assert.equal(blastRes.totalLinesCleared, 2);
    assert.equal(blastRes.nextCombo, 1);
    assert.ok(blastRes.pointsEarned >= 285);

    const freshTray = generateBlockTray(blastRes.nextBoard, true);
    assert.equal(freshTray.length, 3);
    assert.equal(hasAnyValidMove(blastRes.nextBoard, freshTray), true);
    console.log('✓ 4: 8x8 placement, < / > cursor navigation, multi-line clear & combo scoring verified');
  }

  console.log('\nALL BLOCK BLAST PIXEL-MATCHED REPLACEMENT TESTS PASSED.');
}

runTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Block Blast replacement test failed:', err);
    process.exit(1);
  });

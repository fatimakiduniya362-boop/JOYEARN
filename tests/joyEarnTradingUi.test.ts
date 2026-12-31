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

import {
  clearTradingMarketCacheForTests,
  getTradingMarketSnapshot,
} from '../shared/tradingMarketApi';
import {
  DEMO_QUICK_AMOUNTS_PKR,
  MIN_DEMO_STAKE_PKR,
  calculatePotentialPayout,
  computeDemoNetPnlSummary,
  createInitialDemoTradingState,
  placeDemoTrade,
  reloadDemoFunds,
  settleExpiredDemoTrades,
} from '../src/services/demoTradingService';
import { JoyEarnTradingView } from '../src/components/JoyEarnTradingView';
import { AndroidBottomNav } from '../src/components/AndroidBottomNav';

async function runTests() {
  console.log('Running JoyEarn Animated Trading UI & Market Integrity Tests...');
  memoryStorage.clear();
  clearTradingMarketCacheForTests();
  const root = process.cwd();

  // 1. Legitimate market data aggregation (Binance OHLC * live USD/PKR)
  {
    const mockFetch = async (input: string | URL | Request): Promise<Response> => {
      const url = String(input);
      if (url.includes('open.er-api.com')) {
        return new Response(JSON.stringify({ rates: { PKR: 278.5 } }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (url.includes('klines')) {
        return new Response(
          JSON.stringify([
            [1734000000000, '90000', '90500', '89800', '90200'],
            [1734000060000, '90200', '90900', '90100', '90800'],
          ]),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response('{}', { status: 404 });
    };

    const snap = await getTradingMarketSnapshot({
      symbol: 'BTC/PKR',
      interval: '1m',
      fetchFn: mockFetch,
      bypassCache: true,
    });
    assert.equal(snap.source, 'live');
    assert.equal(snap.symbol, 'BTC/PKR');
    assert.equal(snap.usdToPkr, 278.5);
    assert.equal(snap.candles.length, 2);
    assert.equal(snap.currentPrice, 90800 * 278.5);
  }

  // 2. Honest offline degradation without fabricated candles
  {
    clearTradingMarketCacheForTests();
    const failingFetch = async (): Promise<Response> => {
      throw new Error('Network offline');
    };
    const snap = await getTradingMarketSnapshot({
      symbol: 'ETH/PKR',
      interval: '5m',
      fetchFn: failingFetch,
      bypassCache: true,
    });
    assert.equal(snap.source, 'unavailable');
    assert.equal(snap.currentPrice, null);
    assert.equal(snap.candles.length, 0);
  }

  // 3. Server & Cloudflare Worker expose /api/v1/trading/market
  {
    const serverSrc = fs.readFileSync(path.join(root, 'server.ts'), 'utf8');
    const workerSrc = fs.readFileSync(path.join(root, 'worker.ts'), 'utf8');
    assert.ok(serverSrc.includes("'/api/v1/trading/market'"), 'server.ts must expose trading market route');
    assert.ok(workerSrc.includes("'/api/v1/trading/market'"), 'worker.ts must expose trading market route');
  }

  // 4. Demo Trading Engine enforces Rs 50 min, blocks unquoted trades, settles accurately, and isolates JoyPoints
  {
    assert.equal(MIN_DEMO_STAKE_PKR, 50);
    assert.deepEqual([...DEMO_QUICK_AMOUNTS_PKR], [50, 100, 250, 500]);

    const initial = createInitialDemoTradingState(1000);
    assert.equal(initial.tradeHistory.length, 0, 'Must never seed fake trade history');

    const unquoted = placeDemoTrade(initial, {
      symbol: 'BTC/PKR',
      direction: 'up',
      stakePkr: 50,
      payoutPercent: 89,
      entryPrice: null,
      durationSeconds: 60,
      nowMs: 2000,
    });
    assert.equal(unquoted.ok, false);

    const belowMin = placeDemoTrade(initial, {
      symbol: 'BTC/PKR',
      direction: 'up',
      stakePkr: 25,
      payoutPercent: 89,
      entryPrice: 25000000,
      durationSeconds: 60,
      nowMs: 2000,
    });
    assert.equal(belowMin.ok, false);

    const placed = placeDemoTrade(initial, {
      symbol: 'BTC/PKR',
      direction: 'up',
      stakePkr: 50,
      payoutPercent: 89,
      entryPrice: 25000000,
      durationSeconds: 60,
      nowMs: 2000,
    });
    assert.equal(placed.ok, true);
    if (!placed.ok) throw new Error('Expected valid demo trade');
    assert.equal(placed.state.demoBalancePkr, 200);

    const settled = settleExpiredDemoTrades(
      placed.state,
      { 'BTC/PKR': 25015000 },
      70_000
    );
    assert.equal(settled.newlySettled.length, 1);
    assert.equal(settled.newlySettled[0].outcome, 'win');
    const payout = calculatePotentialPayout(50, 89);
    assert.equal(payout.totalReturnPkr, 94.5);
    assert.equal(settled.state.demoBalancePkr, 294.5);

    const summary = computeDemoNetPnlSummary(settled.state);
    assert.equal(summary.netPnlPkr, 44.5);

    const reloaded = reloadDemoFunds(settled.state, 'top_up_1000', 80_000);
    assert.equal(reloaded.demoBalancePkr, 1294.5);
    assert.equal(memoryStorage.get('joyearn_points') ?? null, null, 'JoyPoints ledger must stay untouched');
  }

  // 5. All 14 Visual Sections + Smooth Animations + Nav Preservation
  {
    const html = renderToStaticMarkup(
      React.createElement(JoyEarnTradingView, {
        currentUser: {
          uid: 'u_test_1',
          email: 'user@example.com',
          displayName: 'Test Trader',
          photoURL: null,
        } as any,
        unreadNotificationCount: 3,
        walletDotActive: true,
        reducedMotion: false,
        onCloseToHome: () => {},
        onOpenRewards: () => {},
        onOpenWallet: () => {},
        onOpenSettings: () => {},
        onOpenNotifications: () => {},
      })
    );

    const requiredTexts = [
      'Joy',
      'Earn',
      'Trade • Earn • Grow',
      'Demo Balance',
      'Deposit',
      'BTC/PKR',
      'ETH/PKR',
      'XAU/PKR',
      'USD/PKR',
      'More',
      'Investment Amount',
      'Rs 50',
      'Rs 100',
      'Rs 250',
      'Rs 500',
      'Time',
      '1 min',
      'Potential Payout',
      'UP',
      'Will the price go up?',
      'VS',
      'DOWN',
      'Will the price go down?',
      'Recent Trades',
      'View All',
      'Home',
      'Trade',
      'Rewards',
      'Wallet',
      'Settings',
    ];

    for (const label of requiredTexts) {
      assert.ok(html.includes(label), `Trading UI missing required label: ${label}`);
    }

    const expectedAnimClasses = [
      'animate-trade-aura',
      'animate-trade-sheen',
      'animate-trade-sheen-delayed',
      'animate-trade-vs-ember',
      'animate-trade-float-icon',
    ];
    const indexCss = fs.readFileSync(path.join(root, 'src', 'index.css'), 'utf8');
    for (const cls of expectedAnimClasses) {
      assert.ok(html.includes(cls), `Trading UI must apply animation class: ${cls}`);
      assert.ok(indexCss.includes(`.${cls}`), `src/index.css must define .${cls}`);
    }

    // Reduced motion disables continuous trading loops
    const reducedHtml = renderToStaticMarkup(
      React.createElement(JoyEarnTradingView, {
        currentUser: null,
        reducedMotion: true,
        onCloseToHome: () => {},
        onOpenRewards: () => {},
        onOpenWallet: () => {},
        onOpenSettings: () => {},
        onOpenNotifications: () => {},
      })
    );
    assert.ok(!reducedHtml.includes('animate-trade-aura'));

    // Ensure global AndroidBottomNav matches exact 5-tab spec (PAST PAPERS, GAMES, TASKS, VIOLET, SAVE)
    const navHtml = renderToStaticMarkup(
      React.createElement(AndroidBottomNav, {
        activeTab: 'home',
        onSelectTab: () => {},
        seniorMode: false,
      })
    );
    for (const t of ['PAST PAPERS', 'GAMES', 'TASKS', 'VIOLET', 'SAVE']) {
      assert.ok(navHtml.includes(t), `AndroidBottomNav missing required tab: ${t}`);
    }
    assert.ok(!navHtml.includes('>Vlogs<'), 'Vlogs must not appear in bottom navigation');
  }

  console.log('✅ All JoyEarn Animated Trading UI & Market Integrity Tests passed!');
}

runTests().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});

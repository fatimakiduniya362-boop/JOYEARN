import {
  TradingInterval,
  TradingMarketResponse,
  TradingSymbolId,
} from '../../shared/tradingMarketApi';
import { buildPlatformApiUrl } from './platformApiService';

export const MIN_DEMO_STAKE_PKR = 50;
export const MAX_DEMO_STAKE_PKR = 50_000;
export const DEMO_STARTING_BALANCE_PKR = 250;
export const DEMO_DEFAULT_RELOAD_PKR = 1000;
export const DEMO_QUICK_AMOUNTS_PKR = [50, 100, 250, 500] as const;

export interface DemoDurationOption {
  seconds: 30 | 60 | 120 | 300;
  label: string;
}

export const DEMO_DURATION_OPTIONS: DemoDurationOption[] = [
  { seconds: 30, label: '30 sec' },
  { seconds: 60, label: '1 min' },
  { seconds: 120, label: '2 min' },
  { seconds: 300, label: '5 min' },
];

export type TradeDirection = 'up' | 'down';

export interface OpenDemoTrade {
  id: string;
  symbol: TradingSymbolId;
  direction: TradeDirection;
  stakePkr: number;
  payoutPercent: number;
  potentialReturnPkr: number;
  entryPrice: number;
  durationSeconds: number;
  placedAt: number;
  expiresAt: number;
}

export interface SettledDemoTrade extends OpenDemoTrade {
  exitPrice: number;
  outcome: 'win' | 'loss' | 'tie';
  returnedPkr: number;
  netPnlPkr: number;
  settledAt: number;
}

export interface DemoTradingState {
  demoBalancePkr: number;
  hideBalance: boolean;
  openTrades: OpenDemoTrade[];
  tradeHistory: SettledDemoTrade[];
  lastUpdatedAt: number;
}

const STORAGE_PREFIX = 'joyearn_demo_trading_v1_';

function getStorageKey(uid?: string | null): string {
  const normalized = (uid || 'guest').replace(/[^a-zA-Z0-9_-]/g, '_');
  return `${STORAGE_PREFIX}${normalized}`;
}

export function createInitialDemoTradingState(nowMs = Date.now()): DemoTradingState {
  return {
    demoBalancePkr: DEMO_STARTING_BALANCE_PKR,
    hideBalance: false,
    openTrades: [],
    tradeHistory: [],
    lastUpdatedAt: nowMs,
  };
}

export function loadDemoTradingState(uid?: string | null): DemoTradingState {
  const fallback = createInitialDemoTradingState();
  if (typeof localStorage === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(getStorageKey(uid));
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<DemoTradingState>;
    const demoBalancePkr =
      typeof parsed.demoBalancePkr === 'number' &&
      Number.isFinite(parsed.demoBalancePkr) &&
      parsed.demoBalancePkr >= 0
        ? Number(parsed.demoBalancePkr.toFixed(2))
        : DEMO_STARTING_BALANCE_PKR;
    return {
      demoBalancePkr,
      hideBalance: Boolean(parsed.hideBalance),
      openTrades: Array.isArray(parsed.openTrades) ? parsed.openTrades : [],
      tradeHistory: Array.isArray(parsed.tradeHistory) ? parsed.tradeHistory.slice(0, 60) : [],
      lastUpdatedAt: typeof parsed.lastUpdatedAt === 'number' ? parsed.lastUpdatedAt : Date.now(),
    };
  } catch {
    return fallback;
  }
}

export function saveDemoTradingState(uid: string | null | undefined, state: DemoTradingState): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(getStorageKey(uid), JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function clampDemoStakePkr(rawAmount: number): number {
  if (!Number.isFinite(rawAmount)) return MIN_DEMO_STAKE_PKR;
  const rounded = Math.round(rawAmount);
  return Math.min(MAX_DEMO_STAKE_PKR, Math.max(MIN_DEMO_STAKE_PKR, rounded));
}

export function calculatePotentialPayout(
  stakePkr: number,
  payoutPercent: number
): {
  stakePkr: number;
  payoutPercent: number;
  profitPkr: number;
  totalReturnPkr: number;
} {
  const safeStake = clampDemoStakePkr(stakePkr);
  const safePercent = Math.max(1, Math.min(200, Number(payoutPercent) || 85));
  const profitPkr = Number(((safeStake * safePercent) / 100).toFixed(2));
  const totalReturnPkr = Number((safeStake + profitPkr).toFixed(2));
  return {
    stakePkr: safeStake,
    payoutPercent: safePercent,
    profitPkr,
    totalReturnPkr,
  };
}

export function placeDemoTrade(
  state: DemoTradingState,
  params: {
    symbol: TradingSymbolId;
    direction: TradeDirection;
    stakePkr: number;
    payoutPercent: number;
    entryPrice: number | null;
    durationSeconds: number;
    nowMs?: number;
  }
): { ok: true; state: DemoTradingState; trade: OpenDemoTrade } | { ok: false; error: string } {
  const nowMs = params.nowMs ?? Date.now();
  if (typeof params.entryPrice !== 'number' || !Number.isFinite(params.entryPrice) || params.entryPrice <= 0) {
    return {
      ok: false,
      error: 'Waiting for verified live market quote before placing a demo trade.',
    };
  }

  const stake = clampDemoStakePkr(params.stakePkr);
  if (params.stakePkr < MIN_DEMO_STAKE_PKR) {
    return {
      ok: false,
      error: `Minimum demo trade amount is Rs ${MIN_DEMO_STAKE_PKR}.`,
    };
  }
  if (stake > state.demoBalancePkr) {
    return {
      ok: false,
      error: 'Insufficient Demo Balance. Tap + Deposit to reload free virtual practice funds.',
    };
  }

  const { totalReturnPkr, payoutPercent } = calculatePotentialPayout(stake, params.payoutPercent);
  const durationSeconds = Math.max(30, Math.min(300, Math.round(params.durationSeconds || 60)));

  const trade: OpenDemoTrade = {
    id: `demo_${nowMs}_${Math.random().toString(36).slice(2, 7)}`,
    symbol: params.symbol,
    direction: params.direction,
    stakePkr: stake,
    payoutPercent,
    potentialReturnPkr: totalReturnPkr,
    entryPrice: params.entryPrice,
    durationSeconds,
    placedAt: nowMs,
    expiresAt: nowMs + durationSeconds * 1000,
  };

  return {
    ok: true,
    trade,
    state: {
      ...state,
      demoBalancePkr: Number((state.demoBalancePkr - stake).toFixed(2)),
      openTrades: [trade, ...state.openTrades],
      lastUpdatedAt: nowMs,
    },
  };
}

export function settleExpiredDemoTrades(
  state: DemoTradingState,
  latestPriceBySymbol: Partial<Record<TradingSymbolId, number | null>>,
  nowMs = Date.now()
): { state: DemoTradingState; newlySettled: SettledDemoTrade[] } {
  if (state.openTrades.length === 0) {
    return { state, newlySettled: [] };
  }

  const remainingOpen: OpenDemoTrade[] = [];
  const newlySettled: SettledDemoTrade[] = [];
  let balanceDelta = 0;

  for (const trade of state.openTrades) {
    if (nowMs < trade.expiresAt) {
      remainingOpen.push(trade);
      continue;
    }

    const exitPrice = latestPriceBySymbol[trade.symbol];
    if (typeof exitPrice !== 'number' || !Number.isFinite(exitPrice) || exitPrice <= 0) {
      // Wait for real market quote rather than fabricating an exit price
      remainingOpen.push(trade);
      continue;
    }

    let outcome: 'win' | 'loss' | 'tie' = 'loss';
    let returnedPkr = 0;
    if (exitPrice === trade.entryPrice) {
      outcome = 'tie';
      returnedPkr = trade.stakePkr;
    } else if (
      (trade.direction === 'up' && exitPrice > trade.entryPrice) ||
      (trade.direction === 'down' && exitPrice < trade.entryPrice)
    ) {
      outcome = 'win';
      returnedPkr = trade.potentialReturnPkr;
    }

    balanceDelta += returnedPkr;
    const netPnlPkr = Number((returnedPkr - trade.stakePkr).toFixed(2));
    newlySettled.push({
      ...trade,
      exitPrice,
      outcome,
      returnedPkr: Number(returnedPkr.toFixed(2)),
      netPnlPkr,
      settledAt: nowMs,
    });
  }

  if (newlySettled.length === 0) {
    return { state, newlySettled: [] };
  }

  return {
    newlySettled,
    state: {
      ...state,
      demoBalancePkr: Number((state.demoBalancePkr + balanceDelta).toFixed(2)),
      openTrades: remainingOpen,
      tradeHistory: [...newlySettled, ...state.tradeHistory].slice(0, 60),
      lastUpdatedAt: nowMs,
    },
  };
}

export function reloadDemoFunds(
  state: DemoTradingState,
  mode: 'top_up_1000' | 'reset_1000' = 'top_up_1000',
  nowMs = Date.now()
): DemoTradingState {
  const nextBalance =
    mode === 'reset_1000'
      ? DEMO_DEFAULT_RELOAD_PKR
      : Number(Math.min(100_000, state.demoBalancePkr + DEMO_DEFAULT_RELOAD_PKR).toFixed(2));
  return {
    ...state,
    demoBalancePkr: nextBalance,
    lastUpdatedAt: nowMs,
  };
}

export function computeDemoNetPnlSummary(state: DemoTradingState): {
  netPnlPkr: number;
  netPnlPercent: number;
  settledCount: number;
  winsCount: number;
} {
  let netPnlPkr = 0;
  let totalStaked = 0;
  let winsCount = 0;

  for (const t of state.tradeHistory) {
    netPnlPkr += t.netPnlPkr;
    totalStaked += t.stakePkr;
    if (t.outcome === 'win') winsCount += 1;
  }

  const roundedPnl = Number(netPnlPkr.toFixed(2));
  const netPnlPercent =
    totalStaked > 0 ? Number(((roundedPnl / totalStaked) * 100).toFixed(2)) : 0;

  return {
    netPnlPkr: roundedPnl,
    netPnlPercent,
    settledCount: state.tradeHistory.length,
    winsCount,
  };
}

export async function fetchTradingMarketSnapshot(
  symbol: TradingSymbolId,
  interval: TradingInterval
): Promise<TradingMarketResponse> {
  const url = buildPlatformApiUrl(
    `/api/v1/trading/market?symbol=${encodeURIComponent(symbol)}&interval=${encodeURIComponent(interval)}`
  );
  const resp = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });
  if (!resp.ok) {
    throw new Error(`Market quote request failed (${resp.status})`);
  }
  return (await resp.json()) as TradingMarketResponse;
}

export function formatPkrAmount(amount: number | null | undefined, compactDecimals = 2): string {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) return '--';
  return amount.toLocaleString('en-US', {
    minimumFractionDigits: compactDecimals,
    maximumFractionDigits: compactDecimals,
  });
}

export function formatChartAxisPrice(price: number): string {
  if (!Number.isFinite(price)) return '--';
  if (price >= 1_000_000) {
    return `${(price / 1_000_000).toFixed(2)}M`;
  }
  if (price >= 10_000) {
    return Math.round(price).toLocaleString('en-US');
  }
  return price.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatRelativeTimeShort(timestampMs: number, nowMs = Date.now()): string {
  const diffSec = Math.max(0, Math.floor((nowMs - timestampMs) / 1000));
  if (diffSec < 15) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

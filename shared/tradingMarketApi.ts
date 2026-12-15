export type TradingSymbolId =
  | 'BTC/PKR'
  | 'ETH/PKR'
  | 'XAU/PKR'
  | 'USD/PKR'
  | 'SOL/PKR'
  | 'BNB/PKR'
  | 'EUR/PKR'
  | 'GBP/PKR';

export type TradingInterval = '1m' | '5m' | '15m' | '1h';

export interface TradingMarketAssetMeta {
  symbol: TradingSymbolId;
  name: string;
  baseCode: string;
  payoutPercent: number;
  isPrimaryStrip: boolean;
  sourceKind: 'binance_usdt' | 'fx_usd_pkr';
  binanceSymbol?: string;
}

export interface TradingCandlePoint {
  time: number; // unix epoch ms
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface TradingMarketResponse {
  symbol: TradingSymbolId;
  interval: TradingInterval;
  payoutPercent: number;
  usdToPkr: number | null;
  currentPrice: number | null;
  previousClose: number | null;
  changePercent: number | null;
  candles: TradingCandlePoint[];
  source: 'live' | 'cached' | 'unavailable';
  provider: string;
  asOf: string;
  notice?: string;
}

export const TRADING_MARKET_ASSETS: TradingMarketAssetMeta[] = [
  {
    symbol: 'BTC/PKR',
    name: 'Bitcoin / PKR',
    baseCode: 'BTC',
    payoutPercent: 89,
    isPrimaryStrip: true,
    sourceKind: 'binance_usdt',
    binanceSymbol: 'BTCUSDT',
  },
  {
    symbol: 'ETH/PKR',
    name: 'Ethereum / PKR',
    baseCode: 'ETH',
    payoutPercent: 87,
    isPrimaryStrip: true,
    sourceKind: 'binance_usdt',
    binanceSymbol: 'ETHUSDT',
  },
  {
    symbol: 'XAU/PKR',
    name: 'Gold (PAXG/oz) / PKR',
    baseCode: 'XAU',
    payoutPercent: 88,
    isPrimaryStrip: true,
    sourceKind: 'binance_usdt',
    binanceSymbol: 'PAXGUSDT',
  },
  {
    symbol: 'USD/PKR',
    name: 'US Dollar / PKR',
    baseCode: 'USD',
    payoutPercent: 90,
    isPrimaryStrip: true,
    sourceKind: 'fx_usd_pkr',
  },
  {
    symbol: 'SOL/PKR',
    name: 'Solana / PKR',
    baseCode: 'SOL',
    payoutPercent: 85,
    isPrimaryStrip: false,
    sourceKind: 'binance_usdt',
    binanceSymbol: 'SOLUSDT',
  },
  {
    symbol: 'BNB/PKR',
    name: 'BNB / PKR',
    baseCode: 'BNB',
    payoutPercent: 86,
    isPrimaryStrip: false,
    sourceKind: 'binance_usdt',
    binanceSymbol: 'BNBUSDT',
  },
  {
    symbol: 'EUR/PKR',
    name: 'Euro / PKR',
    baseCode: 'EUR',
    payoutPercent: 88,
    isPrimaryStrip: false,
    sourceKind: 'binance_usdt',
    binanceSymbol: 'EURUSDT',
  },
  {
    symbol: 'GBP/PKR',
    name: 'British Pound / PKR',
    baseCode: 'GBP',
    payoutPercent: 87,
    isPrimaryStrip: false,
    sourceKind: 'binance_usdt',
    binanceSymbol: 'GBPUSDT',
  },
];

const ASSET_BY_SYMBOL = new Map<string, TradingMarketAssetMeta>(
  TRADING_MARKET_ASSETS.map((a) => [a.symbol, a])
);

const VALID_INTERVALS = new Set<TradingInterval>(['1m', '5m', '15m', '1h']);

const MARKET_CACHE = new Map<string, { payload: TradingMarketResponse; expiresAt: number }>();
let fxCache: { usdToPkr: number; expiresAt: number; provider: string } | null = null;

export type FetchLike = (input: string | URL | Request, init?: RequestInit) => Promise<Response>;

export function clearTradingMarketCacheForTests(): void {
  MARKET_CACHE.clear();
  fxCache = null;
}

export function normalizeTradingSymbol(raw: unknown): TradingSymbolId {
  const upper = String(raw || 'BTC/PKR').trim().toUpperCase();
  if (ASSET_BY_SYMBOL.has(upper)) return upper as TradingSymbolId;
  return 'BTC/PKR';
}

export function normalizeTradingInterval(raw: unknown): TradingInterval {
  const val = String(raw || '1m').trim().toLowerCase() as TradingInterval;
  if (VALID_INTERVALS.has(val)) return val;
  return '1m';
}

async function fetchJsonWithTimeout<T>(
  url: string,
  fetchFn: FetchLike,
  timeoutMs = 4500
): Promise<T> {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const resp = await fetchFn(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller?.signal,
    });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status} from ${url}`);
    }
    return (await resp.json()) as T;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function fetchLiveUsdToPkrRate(
  fetchFn: FetchLike = fetch,
  nowMs = Date.now()
): Promise<{ rate: number; provider: string }> {
  if (fxCache && nowMs < fxCache.expiresAt) {
    return { rate: fxCache.usdToPkr, provider: fxCache.provider };
  }

  try {
    const data = await fetchJsonWithTimeout<{ rates?: Record<string, number> }>(
      'https://open.er-api.com/v6/latest/USD',
      fetchFn,
      4000
    );
    const pkr = Number(data?.rates?.PKR);
    if (Number.isFinite(pkr) && pkr > 10 && pkr < 10000) {
      fxCache = { usdToPkr: pkr, expiresAt: nowMs + 5 * 60_000, provider: 'open.er-api.com' };
      return { rate: pkr, provider: 'open.er-api.com' };
    }
  } catch {
    // Try secondary FX endpoint below
  }

  try {
    const data = await fetchJsonWithTimeout<{ usd?: Record<string, number> }>(
      'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json',
      fetchFn,
      4000
    );
    const pkr = Number(data?.usd?.pkr);
    if (Number.isFinite(pkr) && pkr > 10 && pkr < 10000) {
      fxCache = { usdToPkr: pkr, expiresAt: nowMs + 5 * 60_000, provider: 'fawazahmed0/currency-api' };
      return { rate: pkr, provider: 'fawazahmed0/currency-api' };
    }
  } catch {
    // Return cached if stale exists, otherwise throw
  }

  if (fxCache) {
    return { rate: fxCache.usdToPkr, provider: `${fxCache.provider} (cached)` };
  }
  throw new Error('Live USD/PKR exchange rate feed is currently unavailable.');
}

async function fetchBinanceKlines(
  binanceSymbol: string,
  interval: TradingInterval,
  limit: number,
  fetchFn: FetchLike
): Promise<{ rows: unknown[][]; provider: string }> {
  const endpoints = [
    {
      provider: 'binance.vision',
      url: `https://data-api.binance.vision/api/v3/klines?symbol=${encodeURIComponent(
        binanceSymbol
      )}&interval=${encodeURIComponent(interval)}&limit=${limit}`,
    },
    {
      provider: 'binance.com',
      url: `https://api.binance.com/api/v3/klines?symbol=${encodeURIComponent(
        binanceSymbol
      )}&interval=${encodeURIComponent(interval)}&limit=${limit}`,
    },
  ];

  let lastErr: unknown = null;
  for (const ep of endpoints) {
    try {
      const data = await fetchJsonWithTimeout<unknown[][]>(ep.url, fetchFn, 4500);
      if (Array.isArray(data) && data.length > 0) {
        return { rows: data, provider: ep.provider };
      }
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error('Market candle provider unavailable.');
}

async function fetchYahooUsdPkrCandles(
  interval: TradingInterval,
  fetchFn: FetchLike
): Promise<{ candles: TradingCandlePoint[]; currentPrice: number; provider: string } | null> {
  const yahooInterval = interval === '1m' ? '5m' : interval;
  const yahooRange = interval === '1h' ? '5d' : '1d';
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/PKR=X?interval=${yahooInterval}&range=${yahooRange}`;
  try {
    const data = await fetchJsonWithTimeout<{
      chart?: {
        result?: Array<{
          meta?: { regularMarketPrice?: number };
          timestamp?: number[];
          indicators?: {
            quote?: Array<{
              open?: Array<number | null>;
              high?: Array<number | null>;
              low?: Array<number | null>;
              close?: Array<number | null>;
            }>;
          };
        }>;
      };
    }>(url, fetchFn, 4500);

    const res0 = data?.chart?.result?.[0];
    const timestamps = res0?.timestamp || [];
    const quote = res0?.indicators?.quote?.[0];
    if (!quote || !Array.isArray(timestamps) || timestamps.length === 0) return null;

    const candles: TradingCandlePoint[] = [];
    for (let i = 0; i < timestamps.length; i += 1) {
      const t = Number(timestamps[i]) * 1000;
      const o = quote.open?.[i];
      const h = quote.high?.[i];
      const l = quote.low?.[i];
      const c = quote.close?.[i];
      if (
        Number.isFinite(t) &&
        typeof o === 'number' &&
        typeof h === 'number' &&
        typeof l === 'number' &&
        typeof c === 'number' &&
        o > 10 &&
        c > 10
      ) {
        candles.push({ time: t, open: o, high: h, low: l, close: c });
      }
    }
    if (candles.length === 0) return null;
    const sliced = candles.slice(-36);
    const metaPrice = Number(res0?.meta?.regularMarketPrice);
    const currentPrice =
      Number.isFinite(metaPrice) && metaPrice > 10
        ? metaPrice
        : sliced[sliced.length - 1].close;
    return { candles: sliced, currentPrice, provider: 'finance.yahoo.com' };
  } catch {
    return null;
  }
}

export async function getTradingMarketSnapshot(options: {
  symbol?: unknown;
  interval?: unknown;
  fetchFn?: FetchLike;
  bypassCache?: boolean;
  nowMs?: number;
}): Promise<TradingMarketResponse> {
  const symbol = normalizeTradingSymbol(options.symbol);
  const interval = normalizeTradingInterval(options.interval);
  const meta = ASSET_BY_SYMBOL.get(symbol)!;
  const fetchFn = options.fetchFn || fetch;
  const nowMs = options.nowMs ?? Date.now();
  const cacheKey = `${symbol}:${interval}`;

  if (!options.bypassCache) {
    const cached = MARKET_CACHE.get(cacheKey);
    if (cached && nowMs < cached.expiresAt) {
      return {
        ...cached.payload,
        source: 'cached',
      };
    }
  }

  try {
    const fx = await fetchLiveUsdToPkrRate(fetchFn, nowMs);
    const usdToPkr = fx.rate;

    if (meta.sourceKind === 'fx_usd_pkr') {
      const yahoo = await fetchYahooUsdPkrCandles(interval, fetchFn);
      if (yahoo && yahoo.candles.length >= 2) {
        const first = yahoo.candles[0].open;
        const last = yahoo.currentPrice;
        const changePercent = first > 0 ? Number((((last - first) / first) * 100).toFixed(2)) : 0;
        const payload: TradingMarketResponse = {
          symbol,
          interval,
          payoutPercent: meta.payoutPercent,
          usdToPkr,
          currentPrice: Number(last.toFixed(2)),
          previousClose: Number(first.toFixed(2)),
          changePercent,
          candles: yahoo.candles,
          source: 'live',
          provider: `${yahoo.provider} + ${fx.provider}`,
          asOf: new Date(nowMs).toISOString(),
        };
        MARKET_CACHE.set(cacheKey, { payload, expiresAt: nowMs + 15_000 });
        return payload;
      }

      // Honest single-point live FX rate without fabricated candle jitter
      const payload: TradingMarketResponse = {
        symbol,
        interval,
        payoutPercent: meta.payoutPercent,
        usdToPkr,
        currentPrice: Number(usdToPkr.toFixed(2)),
        previousClose: Number(usdToPkr.toFixed(2)),
        changePercent: 0,
        candles: [
          {
            time: nowMs,
            open: Number(usdToPkr.toFixed(2)),
            high: Number(usdToPkr.toFixed(2)),
            low: Number(usdToPkr.toFixed(2)),
            close: Number(usdToPkr.toFixed(2)),
          },
        ],
        source: 'live',
        provider: fx.provider,
        asOf: new Date(nowMs).toISOString(),
        notice: 'Live FX spot quote active (intraday FX candle history temporarily limited).',
      };
      MARKET_CACHE.set(cacheKey, { payload, expiresAt: nowMs + 15_000 });
      return payload;
    }

    const binanceSymbol = meta.binanceSymbol || 'BTCUSDT';
    const { rows, provider } = await fetchBinanceKlines(binanceSymbol, interval, 36, fetchFn);

    const candles: TradingCandlePoint[] = [];
    for (const row of rows) {
      if (!Array.isArray(row) || row.length < 5) continue;
      const time = Number(row[0]);
      const openUsd = Number(row[1]);
      const highUsd = Number(row[2]);
      const lowUsd = Number(row[3]);
      const closeUsd = Number(row[4]);
      if (
        Number.isFinite(time) &&
        Number.isFinite(openUsd) &&
        Number.isFinite(highUsd) &&
        Number.isFinite(lowUsd) &&
        Number.isFinite(closeUsd)
      ) {
        candles.push({
          time,
          open: openUsd * usdToPkr,
          high: highUsd * usdToPkr,
          low: lowUsd * usdToPkr,
          close: closeUsd * usdToPkr,
        });
      }
    }

    if (candles.length === 0) {
      throw new Error(`No valid market candles returned for ${symbol}`);
    }

    const firstOpen = candles[0].open;
    const latestClose = candles[candles.length - 1].close;
    const changePercent =
      firstOpen > 0 ? Number((((latestClose - firstOpen) / firstOpen) * 100).toFixed(2)) : 0;

    const payload: TradingMarketResponse = {
      symbol,
      interval,
      payoutPercent: meta.payoutPercent,
      usdToPkr,
      currentPrice: latestClose,
      previousClose: candles.length > 1 ? candles[candles.length - 2].close : firstOpen,
      changePercent,
      candles,
      source: 'live',
      provider: `${provider} + ${fx.provider}`,
      asOf: new Date(nowMs).toISOString(),
    };
    MARKET_CACHE.set(cacheKey, { payload, expiresAt: nowMs + 12_000 });
    return payload;
  } catch (err: any) {
    // Return stale cached data if available, flagged clearly; otherwise honest unavailable state
    const stale = MARKET_CACHE.get(cacheKey);
    if (stale) {
      return {
        ...stale.payload,
        source: 'cached',
        notice: 'Live feed reconnecting — showing most recent verified snapshot.',
      };
    }
    return {
      symbol,
      interval,
      payoutPercent: meta.payoutPercent,
      usdToPkr: null,
      currentPrice: null,
      previousClose: null,
      changePercent: null,
      candles: [],
      source: 'unavailable',
      provider: 'offline',
      asOf: new Date(nowMs).toISOString(),
      notice:
        err?.message ||
        'Live market feed unavailable right now. Check connection and refresh.',
    };
  }
}

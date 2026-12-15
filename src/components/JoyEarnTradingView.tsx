import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bell,
  ChevronDown,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  History,
  Home,
  Info,
  Menu,
  Minus,
  Plus,
  RefreshCw,
  Settings,
  ShieldCheck,
  TrendingUp,
  Trophy,
  Wallet,
  X,
  ArrowRight,
  WifiOff,
  CandlestickChart,
} from 'lucide-react';
import { AppUser } from '../types';
import {
  TRADING_MARKET_ASSETS,
  TradingCandlePoint,
  TradingInterval,
  TradingMarketAssetMeta,
  TradingMarketResponse,
  TradingSymbolId,
} from '../../shared/tradingMarketApi';
import {
  DEMO_DURATION_OPTIONS,
  DEMO_QUICK_AMOUNTS_PKR,
  DemoTradingState,
  MIN_DEMO_STAKE_PKR,
  TradeDirection,
  calculatePotentialPayout,
  clampDemoStakePkr,
  computeDemoNetPnlSummary,
  fetchTradingMarketSnapshot,
  formatChartAxisPrice,
  formatPkrAmount,
  formatRelativeTimeShort,
  loadDemoTradingState,
  placeDemoTrade,
  reloadDemoFunds,
  saveDemoTradingState,
  settleExpiredDemoTrades,
} from '../services/demoTradingService';
import { AnimatedNumber } from './AnimatedNumber';
import { soundService } from '../services/soundService';
import { useHaptics } from '../hooks/useHaptics';

interface JoyEarnTradingViewProps {
  currentUser: AppUser | null;
  unreadNotificationCount?: number;
  walletDotActive?: boolean;
  reducedMotion?: boolean;
  onCloseToHome: () => void;
  onOpenRewards: () => void;
  onOpenWallet: () => void;
  onOpenSettings: () => void;
  onOpenNotifications: () => void;
}

const INTERVAL_OPTIONS: TradingInterval[] = ['1m', '5m', '15m', '1h'];

// Crisp SVG Crown Emblem (matches header & avatar corner crown)
const GoldCrownIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-5' }) => (
  <svg viewBox="0 0 36 28" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="je-crown-gold" x1="0" y1="0" x2="36" y2="28" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFF08A" />
        <stop offset="45%" stopColor="#FBBF24" />
        <stop offset="100%" stopColor="#D97706" />
      </linearGradient>
    </defs>
    <path
      d="M4 22L2.5 8.5L10.5 14L18 4.5L25.5 14L33.5 8.5L32 22H4Z"
      fill="url(#je-crown-gold)"
      stroke="#FEF08A"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <rect x="4" y="23" width="28" height="3.2" rx="1.6" fill="#F59E0B" />
    <circle cx="18" cy="4.2" r="2" fill="#FEF08A" />
    <circle cx="2.6" cy="8.2" r="1.6" fill="#FEF08A" />
    <circle cx="33.4" cy="8.2" r="1.6" fill="#FEF08A" />
    <circle cx="18" cy="17.2" r="2.1" fill="#EF4444" />
    <circle cx="11" cy="17.8" r="1.5" fill="#3B82F6" />
    <circle cx="25" cy="17.8" r="1.5" fill="#3B82F6" />
  </svg>
);

// Custom 3D Purple Wallet & Gold Coins Icon
const PurpleWalletCoinsSvg: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="je-wallet-body" x1="10" y1="22" x2="54" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#E879F9" />
        <stop offset="55%" stopColor="#A855F7" />
        <stop offset="100%" stopColor="#6D28D9" />
      </linearGradient>
      <linearGradient id="je-coin-gold" x1="16" y1="6" x2="48" y2="34" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="55%" stopColor="#FBBF24" />
        <stop offset="100%" stopColor="#D97706" />
      </linearGradient>
    </defs>
    {/* Overflowing gold coins */}
    <circle cx="23" cy="19" r="7.5" fill="url(#je-coin-gold)" stroke="#FFFBEB" strokeWidth="1.2" />
    <circle cx="33" cy="15" r="8.2" fill="url(#je-coin-gold)" stroke="#FFFBEB" strokeWidth="1.2" />
    <circle cx="42" cy="21" r="7" fill="url(#je-coin-gold)" stroke="#FFFBEB" strokeWidth="1.2" />
    {/* Right peeking gold coins */}
    <circle cx="51" cy="43" r="6.2" fill="url(#je-coin-gold)" stroke="#FFFBEB" strokeWidth="1" />
    <circle cx="54" cy="48" r="5" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1" />
    {/* Wallet leather body */}
    <rect x="9" y="23" width="42" height="31" rx="9" fill="url(#je-wallet-body)" stroke="#F5D0FE" strokeWidth="1.4" />
    <path d="M9 28C9 25 12 23 16 23H45C48 23 51 25 51 28V31H9V28Z" fill="#7E22CE" opacity="0.55" />
    {/* Clasp strap */}
    <rect x="35" y="34" width="18" height="10" rx="5" fill="#C084FC" stroke="#F5D0FE" strokeWidth="1.2" />
    <circle cx="41" cy="39" r="2.6" fill="#FDE047" />
  </svg>
);

// Custom 3D Gift Box Icon for Potential Payout card
const PayoutGiftSvg: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 56 56" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="je-gift-box" x1="8" y1="20" x2="48" y2="50" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FB7185" />
        <stop offset="55%" stopColor="#E11D48" />
        <stop offset="100%" stopColor="#9F1239" />
      </linearGradient>
      <linearGradient id="je-gift-ribbon" x1="20" y1="8" x2="36" y2="50" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="100%" stopColor="#F59E0B" />
      </linearGradient>
    </defs>
    {/* Ribbon bow */}
    <path d="M28 16C22 10 14 11 16 17C17.5 19.5 23 19 28 17.5Z" fill="#FACC15" stroke="#FEF08A" strokeWidth="1" />
    <path d="M28 16C34 10 42 11 40 17C38.5 19.5 33 19 28 17.5Z" fill="#FACC15" stroke="#FEF08A" strokeWidth="1" />
    {/* Box base */}
    <rect x="11" y="23" width="34" height="24" rx="4" fill="url(#je-gift-box)" />
    {/* Lid */}
    <rect x="8.5" y="17" width="39" height="8" rx="3" fill="#F43F5E" stroke="#FDA4AF" strokeWidth="1" />
    {/* Vertical & horizontal gold ribbon */}
    <rect x="24.5" y="17" width="7" height="30" fill="url(#je-gift-ribbon)" />
    <rect x="11" y="29" width="34" height="4.5" fill="url(#je-gift-ribbon)" opacity="0.92" />
  </svg>
);

// Gold Bullion Bars Icon for XAU/PKR
const GoldBarsSvg: React.FC<{ className?: string }> = ({ className = 'w-6 h-5' }) => (
  <svg viewBox="0 0 36 28" fill="none" className={className} aria-hidden="true">
    <path d="M12 5H24L27 12H9L12 5Z" fill="#FDE047" stroke="#FEF9C3" strokeWidth="0.9" />
    <path d="M5 14H17L20 22H2L5 14Z" fill="#FACC15" stroke="#FEF08A" strokeWidth="0.9" />
    <path d="M19 14H31L34 22H16L19 14Z" fill="#F59E0B" stroke="#FEF08A" strokeWidth="0.9" />
  </svg>
);

// Dot-matrix world map background coordinates (crisp indigo dots)
const WORLD_MAP_DOTS: Array<[number, number]> = [
  // North America
  [26, 26], [32, 24], [38, 24], [44, 26], [50, 28], [56, 28], [62, 30],
  [30, 32], [36, 32], [42, 32], [48, 34], [54, 34], [60, 36], [66, 34],
  [36, 38], [42, 40], [48, 40], [54, 42], [44, 46], [50, 48], [54, 52],
  // Greenland
  [76, 18], [82, 18], [80, 24],
  // South America
  [66, 62], [72, 62], [78, 64], [70, 68], [76, 68], [82, 70],
  [72, 74], [78, 76], [74, 82], [72, 88],
  // Europe
  [124, 24], [130, 22], [136, 22], [142, 24], [148, 24],
  [126, 30], [132, 30], [138, 30], [144, 30], [150, 32],
  [128, 36], [134, 36], [140, 38], [146, 38],
  // Africa
  [128, 46], [134, 46], [140, 46], [146, 48], [152, 48],
  [130, 52], [136, 52], [142, 52], [148, 54], [154, 54],
  [136, 58], [142, 58], [148, 60], [154, 60],
  [140, 66], [146, 66], [152, 68], [144, 74], [148, 78],
  // Asia
  [162, 24], [168, 22], [176, 22], [184, 22], [192, 24], [200, 24], [208, 26], [216, 28],
  [160, 30], [168, 30], [176, 30], [184, 30], [192, 30], [200, 32], [208, 32], [216, 34], [224, 34],
  [164, 36], [172, 36], [180, 38], [188, 38], [196, 38], [204, 40], [212, 40], [220, 40],
  [170, 44], [178, 44], [186, 46], [194, 46], [202, 46], [210, 48],
  [188, 52], [196, 54], [204, 56], [212, 56],
  // Australia
  [214, 72], [220, 72], [226, 74], [218, 78], [224, 78], [230, 80], [226, 84],
];

const AssetMiniBadge: React.FC<{ symbol: TradingSymbolId; size?: 'sm' | 'md' }> = ({
  symbol,
  size = 'md',
}) => {
  const dim = size === 'sm' ? 'w-5 h-5 text-[10px]' : 'w-6 h-6 text-[11px]';
  if (symbol === 'BTC/PKR') {
    return (
      <span
        className={`${dim} rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white font-black inline-flex items-center justify-center shadow-[0_0_8px_rgba(245,158,11,0.6)] shrink-0`}
      >
        ₿
      </span>
    );
  }
  if (symbol === 'ETH/PKR') {
    return (
      <span
        className={`${dim} rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 text-white font-black inline-flex items-center justify-center shadow-[0_0_8px_rgba(99,102,241,0.5)] shrink-0`}
      >
        ♦
      </span>
    );
  }
  if (symbol === 'XAU/PKR') {
    return <GoldBarsSvg className={size === 'sm' ? 'w-5 h-4 shrink-0' : 'w-6 h-5 shrink-0'} />;
  }
  if (symbol === 'USD/PKR') {
    return (
      <span
        className={`${dim} rounded-full bg-gradient-to-br from-emerald-400 to-green-600 text-white font-black inline-flex items-center justify-center shadow-[0_0_8px_rgba(16,185,129,0.55)] shrink-0`}
      >
        $
      </span>
    );
  }
  return (
    <span
      className={`${dim} rounded-full bg-gradient-to-br from-fuchsia-500 to-purple-600 text-white font-black inline-flex items-center justify-center shrink-0`}
    >
      {symbol.slice(0, 1)}
    </span>
  );
};

export const JoyEarnTradingView: React.FC<JoyEarnTradingViewProps> = ({
  currentUser,
  unreadNotificationCount = 0,
  walletDotActive = false,
  reducedMotion = false,
  onCloseToHome,
  onOpenRewards,
  onOpenWallet,
  onOpenSettings,
  onOpenNotifications,
}) => {
  const { light, success, warning } = useHaptics();
  const uid = currentUser?.uid || 'guest';

  const [tradingState, setTradingState] = useState<DemoTradingState>(() =>
    loadDemoTradingState(uid)
  );
  const [selectedSymbol, setSelectedSymbol] = useState<TradingSymbolId>('BTC/PKR');
  const [interval, setIntervalValue] = useState<TradingInterval>('1m');
  const [stakePkr, setStakePkr] = useState<number>(MIN_DEMO_STAKE_PKR);
  const [durationSeconds, setDurationSeconds] = useState<30 | 60 | 120 | 300>(60);
  const [showMaLine, setShowMaLine] = useState<boolean>(true);

  const [market, setMarket] = useState<TradingMarketResponse | null>(null);
  const [loadingMarket, setLoadingMarket] = useState<boolean>(true);
  const [priceMap, setPriceMap] = useState<Partial<Record<TradingSymbolId, number>>>({});
  const [nowTickMs, setNowTickMs] = useState<number>(() => Date.now());

  // Popovers & Sheets
  const [showMenuSheet, setShowMenuSheet] = useState(false);
  const [showDepositSheet, setShowDepositSheet] = useState(false);
  const [showMoreMarkets, setShowMoreMarkets] = useState(false);
  const [showIntervalPicker, setShowIntervalPicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showPayoutInfo, setShowPayoutInfo] = useState(false);
  const [showAllTradesModal, setShowAllTradesModal] = useState(false);
  const [tradeFeedback, setTradeFeedback] = useState<{
    message: string;
    tone: 'info' | 'win' | 'loss';
  } | null>(null);

  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showInlineFeedback = useCallback(
    (message: string, tone: 'info' | 'win' | 'loss' = 'info') => {
      setTradeFeedback({ message, tone });
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = setTimeout(() => setTradeFeedback(null), 3800);
    },
    []
  );

  // Sync user store when uid changes
  useEffect(() => {
    setTradingState(loadDemoTradingState(uid));
  }, [uid]);

  useEffect(() => {
    saveDemoTradingState(uid, tradingState);
  }, [uid, tradingState]);

  const activeAssetMeta: TradingMarketAssetMeta = useMemo(
    () =>
      TRADING_MARKET_ASSETS.find((a) => a.symbol === selectedSymbol) ||
      TRADING_MARKET_ASSETS[0],
    [selectedSymbol]
  );

  // Fetch genuine market snapshot for active symbol/interval
  const refreshMarket = useCallback(
    async (silent = false) => {
      if (!silent) setLoadingMarket(true);
      try {
        const snapshot = await fetchTradingMarketSnapshot(selectedSymbol, interval);
        setMarket(snapshot);
        if (typeof snapshot.currentPrice === 'number' && Number.isFinite(snapshot.currentPrice)) {
          setPriceMap((prev) => ({
            ...prev,
            [selectedSymbol]: snapshot.currentPrice!,
          }));
        }
      } catch (err: any) {
        setMarket((prev) =>
          prev && prev.symbol === selectedSymbol
            ? {
                ...prev,
                source: 'cached',
                notice: 'Reconnecting to live quote feed...',
              }
            : {
                symbol: selectedSymbol,
                interval,
                payoutPercent: activeAssetMeta.payoutPercent,
                usdToPkr: null,
                currentPrice: null,
                previousClose: null,
                changePercent: null,
                candles: [],
                source: 'unavailable',
                provider: 'offline',
                asOf: new Date().toISOString(),
                notice: err?.message || 'Unable to load market data right now.',
              }
        );
      } finally {
        setLoadingMarket(false);
      }
    },
    [selectedSymbol, interval, activeAssetMeta.payoutPercent]
  );

  useEffect(() => {
    void refreshMarket(false);
    const poll = setInterval(() => {
      void refreshMarket(true);
    }, 10_000);
    return () => clearInterval(poll);
  }, [refreshMarket]);

  // 1-second timer for candle countdown and settling open demo trades on genuine exit quotes
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      setNowTickMs(now);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Settle any expired open demo trades whenever clock ticks or priceMap updates
  useEffect(() => {
    if (tradingState.openTrades.length === 0) return;
    const { state: nextState, newlySettled } = settleExpiredDemoTrades(
      tradingState,
      priceMap,
      nowTickMs
    );
    if (newlySettled.length > 0) {
      setTradingState(nextState);
      const latest = newlySettled[0];
      if (latest.outcome === 'win') {
        success();
        soundService.playSuccess();
        showInlineFeedback(
          `Demo Trade Won! ${latest.symbol} +Rs ${formatPkrAmount(latest.returnedPkr)}`,
          'win'
        );
      } else if (latest.outcome === 'tie') {
        showInlineFeedback(`Demo Trade Tied — Rs ${latest.stakePkr} refunded`, 'info');
      } else {
        warning();
        showInlineFeedback(
          `Demo Trade Settled: -Rs ${formatPkrAmount(latest.stakePkr)} (${latest.symbol})`,
          'loss'
        );
      }
    }
  }, [nowTickMs, priceMap, tradingState, success, warning, showInlineFeedback]);

  // Real countdown timer: tracks earliest open trade OR seconds left in active candle period
  const countdownText = useMemo(() => {
    const activeTradeForSymbol = tradingState.openTrades.find((t) => t.symbol === selectedSymbol)
      || tradingState.openTrades[0];
    let remainingSec = 0;
    if (activeTradeForSymbol) {
      remainingSec = Math.max(0, Math.ceil((activeTradeForSymbol.expiresAt - nowTickMs) / 1000));
    } else {
      const intervalSec =
        interval === '1m' ? 60 : interval === '5m' ? 300 : interval === '15m' ? 900 : 3600;
      const nowSec = Math.floor(nowTickMs / 1000);
      remainingSec = intervalSec - (nowSec % intervalSec);
    }
    const hrs = Math.floor(remainingSec / 3600);
    const mins = Math.floor((remainingSec % 3600) / 60);
    const secs = remainingSec % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(
      secs
    ).padStart(2, '0')}`;
  }, [tradingState.openTrades, selectedSymbol, nowTickMs, interval]);

  const pnlStats = useMemo(() => computeDemoNetPnlSummary(tradingState), [tradingState]);
  const payoutBreakdown = useMemo(
    () => calculatePotentialPayout(stakePkr, activeAssetMeta.payoutPercent),
    [stakePkr, activeAssetMeta.payoutPercent]
  );
  const activeDurationLabel = useMemo(
    () =>
      DEMO_DURATION_OPTIONS.find((d) => d.seconds === durationSeconds)?.label || '1 min',
    [durationSeconds]
  );

  const primaryStripAssets = useMemo(
    () => TRADING_MARKET_ASSETS.filter((a) => a.isPrimaryStrip),
    []
  );

  // SVG Candlestick & Moving Average Geometry
  const chartGeometry = useMemo(() => {
    const candles: TradingCandlePoint[] = market?.candles || [];
    if (candles.length === 0) {
      return null;
    }

    const svgW = 284;
    const svgH = 196;
    const padTop = 18;
    const padBottom = 14;
    const padLeft = 8;
    const padRight = 10;
    const plotW = svgW - padLeft - padRight;
    const plotH = svgH - padTop - padBottom;

    let minPrice = Infinity;
    let maxPrice = -Infinity;
    for (const c of candles) {
      if (c.low < minPrice) minPrice = c.low;
      if (c.high > maxPrice) maxPrice = c.high;
    }
    if (!Number.isFinite(minPrice) || !Number.isFinite(maxPrice)) return null;

    if (maxPrice === minPrice) {
      const pad = Math.max(minPrice * 0.002, 0.5);
      minPrice -= pad;
      maxPrice += pad;
    } else {
      const rangePad = (maxPrice - minPrice) * 0.12;
      minPrice -= rangePad;
      maxPrice += rangePad;
    }
    const priceSpan = maxPrice - minPrice || 1;

    const priceToY = (p: number) =>
      padTop + ((maxPrice - p) / priceSpan) * plotH;

    const count = candles.length;
    const stepX = plotW / Math.max(count, 1);
    const bodyWidth = Math.max(3, Math.min(8, stepX * 0.62));

    const candleShapes = candles.map((c, idx) => {
      const xCenter = padLeft + idx * stepX + stepX / 2;
      const yHigh = priceToY(c.high);
      const yLow = priceToY(c.low);
      const yOpen = priceToY(c.open);
      const yClose = priceToY(c.close);
      const isUp = c.close >= c.open;
      const bodyTop = Math.min(yOpen, yClose);
      const bodyHeight = Math.max(2.2, Math.abs(yClose - yOpen));
      return {
        xCenter,
        bodyX: xCenter - bodyWidth / 2,
        bodyWidth,
        yHigh,
        yLow,
        bodyTop,
        bodyHeight,
        yClose,
        isUp,
      };
    });

    // 5-period Simple Moving Average smooth curve
    const maPoints: Array<{ x: number; y: number }> = [];
    const windowSize = Math.min(5, candles.length);
    for (let i = 0; i < candles.length; i += 1) {
      const start = Math.max(0, i - windowSize + 1);
      let sum = 0;
      for (let j = start; j <= i; j += 1) {
        sum += candles[j].close;
      }
      const avg = sum / (i - start + 1);
      maPoints.push({
        x: candleShapes[i].xCenter,
        y: priceToY(avg),
      });
    }

    let maPath = '';
    if (maPoints.length > 1) {
      maPath = `M ${maPoints[0].x.toFixed(1)} ${maPoints[0].y.toFixed(1)}`;
      for (let i = 1; i < maPoints.length; i += 1) {
        const prev = maPoints[i - 1];
        const curr = maPoints[i];
        const midX = ((prev.x + curr.x) / 2).toFixed(1);
        const midY = ((prev.y + curr.y) / 2).toFixed(1);
        maPath += ` Q ${prev.x.toFixed(1)} ${prev.y.toFixed(1)}, ${midX} ${midY}`;
      }
      const lastPt = maPoints[maPoints.length - 1];
      maPath += ` L ${lastPt.x.toFixed(1)} ${lastPt.y.toFixed(1)}`;
    }

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
      const priceVal = maxPrice - ratio * priceSpan;
      return {
        price: priceVal,
        label: formatChartAxisPrice(priceVal),
        yPercent: ((padTop + ratio * plotH) / svgH) * 100,
      };
    });

    const latestShape = candleShapes[candleShapes.length - 1];
    const currentPrice =
      typeof market?.currentPrice === 'number'
        ? market.currentPrice
        : candles[candles.length - 1].close;
    const currentPriceYPercent = Math.max(
      7,
      Math.min(91, (priceToY(currentPrice) / svgH) * 100)
    );

    return {
      svgW,
      svgH,
      candleShapes,
      maPath,
      yTicks,
      latestShape,
      currentPrice,
      currentPriceYPercent,
      priceToY,
    };
  }, [market]);

  const activeOpenTrade = useMemo(
    () => tradingState.openTrades.find((t) => t.symbol === selectedSymbol) || null,
    [tradingState.openTrades, selectedSymbol]
  );

  const handlePlaceTrade = (direction: TradeDirection) => {
    light();
    const res = placeDemoTrade(tradingState, {
      symbol: selectedSymbol,
      direction,
      stakePkr,
      payoutPercent: activeAssetMeta.payoutPercent,
      entryPrice: market?.currentPrice ?? null,
      durationSeconds,
    });
    if (!res.ok) {
      warning();
      showInlineFeedback(res.error, 'loss');
      return;
    }
    setTradingState(res.state);
    soundService.playClick();
    showInlineFeedback(
      `${direction === 'up' ? 'UP ▲' : 'DOWN ▼'} Demo Trade Placed · Rs ${res.trade.stakePkr} (${selectedSymbol})`,
      'info'
    );
  };

  const handleAdjustStake = (delta: number) => {
    light();
    soundService.playClick();
    setStakePkr((prev) => clampDemoStakePkr(prev + delta));
  };

  const avatarPhoto = currentUser?.photoURL;
  const userInitial = (currentUser?.displayName || 'J').slice(0, 1).toUpperCase();

  return (
    <div
      data-testid="joyearn-trading-view"
      className="fixed inset-0 z-50 flex flex-col bg-[#050317] text-white overflow-hidden select-none"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 0%, rgba(109, 40, 217, 0.28), transparent 45%), radial-gradient(circle at 85% 32%, rgba(236, 72, 153, 0.16), transparent 40%), radial-gradient(circle at 15% 75%, rgba(37, 99, 235, 0.18), transparent 45%)',
      }}
    >
      {/* Main Scrollable Content Area (fits neatly on phone viewports) */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden pb-20">
        <div className="max-w-md mx-auto px-3 pt-2.5 space-y-2.5">
          {/* 1. HEADER: Menu + Crown JoyEarn + Bell + Profile Avatar with Crown */}
          <header className="flex items-center justify-between gap-2">
            <motion.button
              type="button"
              whileTap={reducedMotion ? undefined : { scale: 0.92 }}
              onClick={() => {
                light();
                soundService.playClick();
                setShowMenuSheet(true);
              }}
              aria-label="Open trading menu"
              className="w-10 h-9 rounded-xl bg-[#120e31]/90 border border-indigo-400/30 shadow-[0_0_12px_rgba(99,102,241,0.28)] flex items-center justify-center text-slate-100 hover:border-fuchsia-400/60 transition-colors"
            >
              <Menu className="w-5 h-5" />
            </motion.button>

            <div className="flex flex-col items-center leading-none">
              <div className="flex items-center gap-1.5">
                <GoldCrownIcon className="w-7 h-5 drop-shadow-[0_0_8px_rgba(251,191,36,0.55)]" />
                <span className="text-[22px] font-black tracking-tight">
                  <span className="text-white">Joy</span>
                  <span className="text-[#ff3399] drop-shadow-[0_0_10px_rgba(255,51,153,0.45)]">
                    Earn
                  </span>
                </span>
              </div>
              <span className="text-[10.5px] font-medium tracking-wider text-slate-300/90 mt-0.5">
                Trade • Earn • Grow
              </span>
            </div>

            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                whileTap={reducedMotion ? undefined : { scale: 0.92 }}
                onClick={() => {
                  light();
                  onOpenNotifications();
                }}
                aria-label="Notifications"
                className="relative w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-white/10 transition-colors"
              >
                <Bell className="w-[22px] h-[22px]" />
                {unreadNotificationCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-600 border border-[#050317] text-[10px] font-black flex items-center justify-center shadow-[0_0_8px_rgba(244,63,94,0.85)]">
                    {unreadNotificationCount > 99 ? '99' : unreadNotificationCount}
                  </span>
                )}
              </motion.button>

              <motion.button
                type="button"
                whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                onClick={() => {
                  light();
                  onOpenSettings();
                }}
                aria-label="Profile and Settings"
                className="relative shrink-0"
              >
                <div className="w-10 h-10 rounded-full p-[2px] bg-gradient-to-tr from-fuchsia-500 via-purple-400 to-cyan-400 shadow-[0_0_14px_rgba(217,70,239,0.55)]">
                  {avatarPhoto ? (
                    <img
                      src={avatarPhoto}
                      alt={currentUser?.displayName || 'User'}
                      className="w-full h-full rounded-full object-cover bg-[#130f34]"
                    />
                  ) : (
                    <div className="w-full h-full rounded-full bg-[#1a1447] flex items-center justify-center font-black text-sm text-amber-300">
                      {userInitial}
                    </div>
                  )}
                </div>
                <GoldCrownIcon className="w-4 h-3.5 absolute -top-1.5 -right-0.5 rotate-12 drop-shadow-[0_0_6px_rgba(251,191,36,0.9)]" />
              </motion.button>
            </div>
          </header>

          {/* 2. BALANCE CARD: 3D Purple Wallet + Demo Balance + Delta + Gold Deposit Button */}
          <section
            aria-label="Demo Balance Card"
            className="relative rounded-2xl p-[1.5px] bg-gradient-to-r from-indigo-500/70 via-fuchsia-500/80 to-indigo-500/70 shadow-[0_0_24px_rgba(168,85,247,0.28)]"
          >
            {!reducedMotion && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-[1px] rounded-2xl bg-gradient-to-r from-cyan-400/20 via-fuchsia-500/35 to-purple-500/20 blur-sm animate-trade-aura"
              />
            )}
            <div className="relative rounded-[15px] bg-gradient-to-r from-[#130c38]/95 via-[#1c104c]/95 to-[#120b34]/95 px-3 py-2.5 flex items-center justify-between gap-2 overflow-hidden">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-fuchsia-600/35 via-purple-700/40 to-indigo-900/60 border border-fuchsia-400/45 shadow-[0_0_16px_rgba(217,70,239,0.35)] flex items-center justify-center shrink-0">
                  <PurpleWalletCoinsSvg
                    className={`w-10 h-10 ${reducedMotion ? '' : 'animate-trade-float-icon'}`}
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-slate-200/95">
                      Demo Balance
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        light();
                        setTradingState((prev) => ({
                          ...prev,
                          hideBalance: !prev.hideBalance,
                        }));
                      }}
                      aria-label={tradingState.hideBalance ? 'Show balance' : 'Hide balance'}
                      className="text-slate-300 hover:text-white transition-colors"
                    >
                      {tradingState.hideBalance ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="text-[22px] leading-tight font-black tracking-tight text-amber-300 drop-shadow-[0_2px_10px_rgba(251,191,36,0.35)]">
                    {tradingState.hideBalance ? (
                      'Rs ••••••'
                    ) : (
                      <>
                        Rs{' '}
                        <AnimatedNumber
                          value={tradingState.demoBalancePkr}
                          decimals={2}
                          reducedMotion={reducedMotion}
                        />
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-1 text-[11px] font-bold">
                    <span
                      className={
                        pnlStats.netPnlPkr > 0
                          ? 'text-emerald-400'
                          : pnlStats.netPnlPkr < 0
                          ? 'text-rose-400'
                          : 'text-emerald-400/90'
                      }
                    >
                      {pnlStats.netPnlPkr < 0 ? '▼' : '▲'}{' '}
                      {pnlStats.netPnlPkr > 0 ? '+' : pnlStats.netPnlPkr < 0 ? '-' : '+'}
                      Rs {formatPkrAmount(Math.abs(pnlStats.netPnlPkr))} (
                      {pnlStats.netPnlPkr >= 0 ? '+' : ''}
                      {pnlStats.netPnlPercent.toFixed(2)}%)
                    </span>
                  </div>
                </div>
              </div>

              <motion.button
                type="button"
                whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                onClick={() => {
                  light();
                  soundService.playClick();
                  setShowDepositSheet(true);
                }}
                className="relative overflow-hidden shrink-0 px-3.5 py-2 rounded-full bg-gradient-to-b from-[#fde047] via-[#f59e0b] to-[#d97706] border border-[#fef08a]/80 shadow-[0_0_16px_rgba(245,158,11,0.55),inset_0_1px_1px_rgba(255,255,255,0.65)] text-[#2a1700] font-black text-[13px] flex items-center gap-1.5"
              >
                {!reducedMotion && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 w-10 bg-white/50 blur-[1px] animate-trade-sheen"
                  />
                )}
                <span className="relative w-4 h-4 rounded-full bg-[#2a1700] text-[#fde047] flex items-center justify-center font-black text-xs leading-none">
                  +
                </span>
                <span className="relative">Deposit</span>
              </motion.button>
            </div>
          </section>

          {/* 3. ASSET MARKET CARDS ROW: BTC/PKR, ETH/PKR, XAU/PKR, USD/PKR, More > */}
          <section aria-label="Market Pairs" className="grid grid-cols-5 gap-1.5">
            {primaryStripAssets.map((asset) => {
              const isSelected = selectedSymbol === asset.symbol;
              return (
                <motion.button
                  key={asset.symbol}
                  type="button"
                  whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                  onClick={() => {
                    light();
                    soundService.playClick();
                    setSelectedSymbol(asset.symbol);
                  }}
                  className={`relative rounded-xl px-1 py-2 flex flex-col items-center justify-between gap-1 transition-all duration-200 ${
                    isSelected
                      ? 'bg-gradient-to-b from-[#3d1766]/95 to-[#1f0d42]/95 border-[1.5px] border-[#f43f97] shadow-[0_0_14px_rgba(244,63,151,0.55)]'
                      : 'bg-[#0e0b2e]/90 border border-indigo-400/25 hover:border-indigo-300/45'
                  }`}
                >
                  <AssetMiniBadge symbol={asset.symbol} />
                  <span className="text-[10.5px] font-bold text-white tracking-tight truncate w-full text-center">
                    {asset.symbol}
                  </span>
                  <span className="text-[11px] font-black text-[#00e676]">
                    {asset.payoutPercent}%
                  </span>
                </motion.button>
              );
            })}

            <motion.button
              type="button"
              whileTap={reducedMotion ? undefined : { scale: 0.95 }}
              onClick={() => {
                light();
                soundService.playClick();
                setShowMoreMarkets(true);
              }}
              className={`relative rounded-xl px-1 py-2 flex flex-col items-center justify-center gap-1.5 transition-all duration-200 ${
                !activeAssetMeta.isPrimaryStrip
                  ? 'bg-gradient-to-b from-[#3d1766]/95 to-[#1f0d42]/95 border-[1.5px] border-[#f43f97] shadow-[0_0_14px_rgba(244,63,151,0.55)]'
                  : 'bg-[#0e0b2e]/90 border border-indigo-400/25 hover:border-indigo-300/45'
              }`}
            >
              <div className="grid grid-cols-2 gap-1 py-0.5">
                <span className="w-2 h-2 rounded-full bg-indigo-300/80" />
                <span className="w-2 h-2 rounded-full bg-indigo-300/80" />
                <span className="w-2 h-2 rounded-full bg-indigo-300/80" />
                <span className="w-2 h-2 rounded-full bg-indigo-300/80" />
              </div>
              <span className="text-[11px] font-bold text-white flex items-center gap-0.5">
                More <ChevronRight className="w-3 h-3" />
              </span>
            </motion.button>
          </section>

          {/* 4. LIVE MARKET INDICATOR, COUNTDOWN & TIMEFRAME BAR */}
          <section className="flex items-center justify-between gap-2 px-0.5 relative">
            <div className="flex items-center gap-2 text-xs">
              <div className="flex items-center gap-1.5 font-bold">
                <span className="relative flex w-2.5 h-2.5 items-center justify-center">
                  {market?.source !== 'unavailable' && !reducedMotion && (
                    <span className="absolute inset-0 rounded-full bg-emerald-400 animate-trade-live-sonar" />
                  )}
                  <span
                    className={`relative w-2 h-2 rounded-full ${
                      market?.source === 'unavailable'
                        ? 'bg-rose-500'
                        : market?.source === 'cached'
                        ? 'bg-amber-400'
                        : 'bg-[#00e676]'
                    }`}
                  />
                </span>
                <span className="text-white">
                  {market?.source === 'unavailable'
                    ? 'Offline'
                    : market?.source === 'cached'
                    ? 'Snapshot'
                    : 'Live'}
                </span>
              </div>

              <span className="text-indigo-400/40">|</span>

              <div className="flex items-center gap-1 text-slate-200 font-semibold tabular-nums">
                <Clock className="w-3.5 h-3.5 text-indigo-300" />
                <span>{countdownText}</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 relative">
              <motion.button
                type="button"
                whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                onClick={() => {
                  light();
                  setShowIntervalPicker((v) => !v);
                }}
                aria-label="Chart candle timeframe"
                className="h-7 px-3 rounded-lg bg-[#16123d] border border-indigo-400/35 text-xs font-bold text-white flex items-center gap-1.5"
              >
                <span>{interval}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
              </motion.button>

              <motion.button
                type="button"
                whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                onClick={() => {
                  light();
                  setShowMaLine((v) => !v);
                }}
                aria-label="Toggle moving average indicator"
                title={showMaLine ? 'Hide Moving Average Curve' : 'Show Moving Average Curve'}
                className={`h-7 w-8 rounded-lg border flex items-center justify-center transition-colors ${
                  showMaLine
                    ? 'bg-[#1f1654] border-fuchsia-400/55 text-fuchsia-300'
                    : 'bg-[#16123d] border-indigo-400/30 text-slate-300'
                }`}
              >
                <CandlestickChart className="w-4 h-4" />
              </motion.button>

              {showIntervalPicker && (
                <div className="absolute right-0 top-8 z-30 w-24 rounded-xl bg-[#140f3b] border border-fuchsia-400/40 shadow-2xl p-1 space-y-0.5">
                  {INTERVAL_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setIntervalValue(opt);
                        setShowIntervalPicker(false);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-bold ${
                        interval === opt
                          ? 'bg-fuchsia-600/35 text-white'
                          : 'text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* 5. CANDLESTICK TRADING CHART */}
          <section
            aria-label="Candlestick Chart"
            className="relative rounded-2xl p-[1px] bg-gradient-to-b from-indigo-400/45 via-purple-500/35 to-indigo-500/45 shadow-[0_0_24px_rgba(37,99,235,0.22)]"
          >
            <div className="relative h-[202px] rounded-[15px] bg-[#060623] overflow-hidden flex">
              {/* Plot Canvas */}
              <div className="relative flex-1 h-full overflow-hidden">
                {/* Fine Indigo Grid + Dot-Matrix World Map */}
                <svg
                  viewBox="0 0 284 196"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  aria-hidden="true"
                >
                  {/* Grid vertical & horizontal lines */}
                  {[40, 82, 124, 166, 208, 250].map((gx) => (
                    <line
                      key={`vx-${gx}`}
                      x1={gx}
                      y1="0"
                      x2={gx}
                      y2="196"
                      stroke="#1e295e"
                      strokeWidth="0.6"
                      opacity="0.48"
                    />
                  ))}
                  {[36, 72, 108, 144, 180].map((gy) => (
                    <line
                      key={`hz-${gy}`}
                      x1="0"
                      y1={gy}
                      x2="284"
                      y2={gy}
                      stroke="#1e295e"
                      strokeWidth="0.6"
                      opacity="0.48"
                    />
                  ))}
                  {/* Dot-matrix world map silhouette */}
                  <g fill="#2d4fa8" opacity="0.42" transform="translate(22, 46) scale(0.95)">
                    {WORLD_MAP_DOTS.map(([dx, dy], idx) => (
                      <circle key={idx} cx={dx} cy={dy} r="1.45" />
                    ))}
                  </g>
                </svg>

                {/* Top-Left Pair Switcher Pill */}
                <button
                  type="button"
                  onClick={() => {
                    light();
                    setShowMoreMarkets(true);
                  }}
                  className="absolute top-2 left-2 z-10 h-7 px-2.5 rounded-full bg-[#121036]/90 border border-indigo-400/35 backdrop-blur-xs flex items-center gap-1.5 text-xs font-bold text-white hover:border-fuchsia-400/60 transition-colors"
                >
                  <AssetMiniBadge symbol={selectedSymbol} size="sm" />
                  <span>{selectedSymbol}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
                </button>

                {/* Live Candlesticks & MA Spline SVG */}
                {chartGeometry ? (
                  <svg
                    viewBox={`0 0 ${chartGeometry.svgW} ${chartGeometry.svgH}`}
                    preserveAspectRatio="none"
                    className="relative z-[2] w-full h-full"
                  >
                    <defs>
                      <filter id="je-ma-glow" x="-10%" y="-10%" width="120%" height="120%">
                        <feGaussianBlur stdDeviation="2.2" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>

                    {/* Active Open Demo Trade Entry Line */}
                    {activeOpenTrade && (
                      <line
                        x1="0"
                        y1={chartGeometry.priceToY(activeOpenTrade.entryPrice)}
                        x2={chartGeometry.svgW}
                        y2={chartGeometry.priceToY(activeOpenTrade.entryPrice)}
                        stroke={activeOpenTrade.direction === 'up' ? '#00e676' : '#ff2e55'}
                        strokeWidth="1.2"
                        strokeDasharray="4 3"
                        opacity="0.88"
                      />
                    )}

                    {/* Smooth Magenta Moving Average Line */}
                    {showMaLine && chartGeometry.maPath && (
                      <path
                        d={chartGeometry.maPath}
                        fill="none"
                        stroke="#d946ef"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        filter="url(#je-ma-glow)"
                        opacity="0.92"
                      />
                    )}

                    {/* OHLC Candlesticks */}
                    {chartGeometry.candleShapes.map((c, idx) => (
                      <g key={idx}>
                        <line
                          x1={c.xCenter}
                          y1={c.yHigh}
                          x2={c.xCenter}
                          y2={c.yLow}
                          stroke={c.isUp ? '#00e676' : '#ff2e55'}
                          strokeWidth="1.2"
                        />
                        <rect
                          x={c.bodyX}
                          y={c.bodyTop}
                          width={c.bodyWidth}
                          height={c.bodyHeight}
                          rx="0.9"
                          fill={c.isUp ? '#00e676' : '#ff2e55'}
                        />
                      </g>
                    ))}
                  </svg>
                ) : (
                  <div className="relative z-[2] w-full h-full flex flex-col items-center justify-center px-4 text-center gap-2">
                    {loadingMarket ? (
                      <RefreshCw className="w-6 h-6 text-fuchsia-400 animate-spin" />
                    ) : (
                      <WifiOff className="w-6 h-6 text-rose-400" />
                    )}
                    <p className="text-[11px] font-semibold text-slate-300 max-w-[210px]">
                      {loadingMarket
                        ? `Loading live ${selectedSymbol} market candles...`
                        : market?.notice || 'Live market feed unavailable right now.'}
                    </p>
                    {!loadingMarket && (
                      <button
                        type="button"
                        onClick={() => void refreshMarket(false)}
                        className="px-3 py-1 rounded-lg bg-fuchsia-600/35 border border-fuchsia-400/50 text-[11px] font-bold text-white"
                      >
                        Retry Live Quote
                      </button>
                    )}
                  </div>
                )}

                {/* Animated Pulsing Dot on Latest Close Point */}
                {chartGeometry && (
                  <div
                    className="pointer-events-none absolute z-[3]"
                    style={{
                      left: `${(chartGeometry.latestShape.xCenter / chartGeometry.svgW) * 100}%`,
                      top: `${(chartGeometry.latestShape.yClose / chartGeometry.svgH) * 100}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                  >
                    {!reducedMotion && (
                      <span
                        className={`absolute -inset-2 rounded-full animate-trade-live-sonar ${
                          chartGeometry.latestShape.isUp ? 'bg-[#00e676]/55' : 'bg-[#ff2e55]/55'
                        }`}
                      />
                    )}
                    <span
                      className={`relative block w-2.5 h-2.5 rounded-full border border-white ${
                        chartGeometry.latestShape.isUp
                          ? 'bg-[#00e676] shadow-[0_0_10px_#00e676]'
                          : 'bg-[#ff2e55] shadow-[0_0_10px_#ff2e55]'
                      }`}
                    />
                  </div>
                )}

                {/* Active Open Trade Floating Badge */}
                <AnimatePresence>
                  {activeOpenTrade && (
                    <motion.div
                      initial={reducedMotion ? false : { opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                      className={`absolute bottom-2 left-2 z-10 px-2.5 py-1 rounded-lg text-[10px] font-black border backdrop-blur-md flex items-center gap-1.5 ${
                        activeOpenTrade.direction === 'up'
                          ? 'bg-emerald-950/85 border-emerald-400/60 text-emerald-200'
                          : 'bg-rose-950/85 border-rose-400/60 text-rose-200'
                      }`}
                    >
                      <span>{activeOpenTrade.direction === 'up' ? '▲ UP' : '▼ DOWN'}</span>
                      <span>Rs {activeOpenTrade.stakePkr}</span>
                      <span className="tabular-nums text-white">{countdownText.slice(-5)}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Right Y-Axis Price Column */}
              <div className="relative w-[62px] shrink-0 border-l border-indigo-400/20 bg-[#070728]/80 text-[10.5px] font-semibold text-slate-300 tabular-nums">
                {chartGeometry ? (
                  <>
                    {chartGeometry.yTicks.map((tick, i) => (
                      <span
                        key={i}
                        className="absolute right-1.5 -translate-y-1/2"
                        style={{ top: `${tick.yPercent}%` }}
                      >
                        {tick.label}
                      </span>
                    ))}
                    <div
                      className="absolute left-0.5 right-0.5 -translate-y-1/2 px-1 py-0.5 rounded bg-[#00d959] text-white font-black text-[10.5px] text-center shadow-[0_0_10px_rgba(0,217,89,0.75)] transition-all duration-300"
                      style={{ top: `${chartGeometry.currentPriceYPercent}%` }}
                    >
                      {formatChartAxisPrice(chartGeometry.currentPrice)}
                    </div>
                  </>
                ) : (
                  <div className="h-full flex items-center justify-center text-slate-500">--</div>
                )}
              </div>
            </div>
          </section>

          {/* Optional honest non-intrusive notice if USD/PKR is FX spot or offline */}
          {market?.notice && (
            <div className="px-2.5 py-1 rounded-lg bg-[#14103a]/90 border border-indigo-400/30 text-[10.5px] text-indigo-200 flex items-center justify-between gap-2">
              <span className="truncate">{market.notice}</span>
              <button
                type="button"
                onClick={() => void refreshMarket(false)}
                className="text-fuchsia-300 font-bold shrink-0"
              >
                Refresh
              </button>
            </div>
          )}

          {/* 6. INVESTMENT AMOUNT & TIME / POTENTIAL PAYOUT PANEL */}
          <section
            aria-label="Trade Controls"
            className="rounded-2xl p-[1px] bg-gradient-to-r from-indigo-500/45 via-fuchsia-500/45 to-indigo-500/45"
          >
            <div className="rounded-[15px] bg-gradient-to-b from-[#130e3b]/95 to-[#0c0829]/95 p-2.5 grid grid-cols-12 gap-2.5 items-stretch">
              {/* Left 7 Cols: Investment Amount & Quick Pills */}
              <div className="col-span-7 flex flex-col justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-slate-200">
                  <span className="w-4 h-4 rounded-full bg-fuchsia-500/25 border border-fuchsia-400/50 text-[10px] flex items-center justify-center text-fuchsia-300">
                    ₨
                  </span>
                  <span>Investment Amount</span>
                </div>

                {/* Minus / Value / Plus Stepper */}
                <div className="flex items-center rounded-xl bg-[#07051c] border border-indigo-400/35 p-0.5 gap-1">
                  <motion.button
                    type="button"
                    whileTap={reducedMotion ? undefined : { scale: 0.9 }}
                    onClick={() => handleAdjustStake(-50)}
                    disabled={stakePkr <= MIN_DEMO_STAKE_PKR}
                    aria-label="Decrease amount"
                    className="w-8 h-8 rounded-lg bg-[#271b5e] hover:bg-[#34247a] disabled:opacity-45 border border-indigo-400/35 flex items-center justify-center text-white transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </motion.button>

                  <div className="flex-1 text-center font-black text-[15px] text-white tabular-nums">
                    Rs {stakePkr}
                  </div>

                  <motion.button
                    type="button"
                    whileTap={reducedMotion ? undefined : { scale: 0.9 }}
                    onClick={() => handleAdjustStake(50)}
                    aria-label="Increase amount"
                    className="w-8 h-8 rounded-lg bg-gradient-to-b from-[#7c3aed] to-[#5b21b6] border border-fuchsia-400/55 shadow-[0_0_10px_rgba(168,85,247,0.45)] flex items-center justify-center text-white"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </motion.button>
                </div>

                {/* Quick Amount Buttons: Rs 50, Rs 100, Rs 250, Rs 500 */}
                <div className="grid grid-cols-4 gap-1">
                  {DEMO_QUICK_AMOUNTS_PKR.map((amt) => {
                    const active = stakePkr === amt;
                    return (
                      <motion.button
                        key={amt}
                        type="button"
                        whileTap={reducedMotion ? undefined : { scale: 0.93 }}
                        onClick={() => {
                          light();
                          soundService.playClick();
                          setStakePkr(amt);
                        }}
                        className={`py-1 rounded-lg text-[10px] font-bold transition-all ${
                          active
                            ? 'bg-[#351666] border border-fuchsia-400 text-white shadow-[0_0_10px_rgba(217,70,239,0.55)]'
                            : 'bg-[#120e36] border border-indigo-400/25 text-slate-300 hover:text-white'
                        }`}
                      >
                        Rs {amt}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Right 5 Cols: Time Selector & Potential Payout */}
              <div className="col-span-5 border-l border-indigo-400/20 pl-2.5 flex flex-col justify-between gap-1.5 relative">
                <div className="relative">
                  <div className="flex items-center gap-1 text-[11.5px] font-bold text-slate-200 mb-1">
                    <Clock className="w-3.5 h-3.5 text-indigo-300" />
                    <span>Time</span>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                    onClick={() => {
                      light();
                      setShowTimePicker((v) => !v);
                    }}
                    aria-label="Select trade duration"
                    className="w-full h-8 px-2.5 rounded-xl bg-[#0b0726] border border-fuchsia-400/45 text-xs font-bold text-white flex items-center justify-between"
                  >
                    <span>{activeDurationLabel}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
                  </motion.button>

                  {showTimePicker && (
                    <div className="absolute right-0 top-14 z-30 w-full rounded-xl bg-[#140f3b] border border-fuchsia-400/50 shadow-2xl p-1 space-y-0.5">
                      {DEMO_DURATION_OPTIONS.map((opt) => (
                        <button
                          key={opt.seconds}
                          type="button"
                          onClick={() => {
                            setDurationSeconds(opt.seconds);
                            setShowTimePicker(false);
                          }}
                          className={`w-full text-left px-2 py-1.5 rounded-lg text-[11px] font-bold ${
                            durationSeconds === opt.seconds
                              ? 'bg-fuchsia-600/40 text-white'
                              : 'text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Potential Payout + Animated 3D Gift */}
                <div className="relative pr-7">
                  <div className="flex items-center gap-1 text-[10.5px] font-semibold text-slate-300">
                    <span>Potential Payout</span>
                    <button
                      type="button"
                      onClick={() => {
                        light();
                        setShowPayoutInfo(true);
                      }}
                      aria-label="Explain payout calculation and demo risk"
                      className="text-indigo-300 hover:text-white"
                    >
                      <Info className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="flex items-baseline gap-1 flex-wrap mt-0.5">
                    <span className="text-[15px] font-black text-[#00e676] tabular-nums">
                      Rs {formatPkrAmount(payoutBreakdown.totalReturnPkr)}
                    </span>
                    <span className="text-[10.5px] font-bold text-emerald-300">
                      (+{payoutBreakdown.payoutPercent}%)
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      light();
                      setShowPayoutInfo(true);
                    }}
                    aria-label="Payout details"
                    className={`absolute -right-1 -bottom-1 ${
                      reducedMotion ? '' : 'animate-trade-float-icon'
                    }`}
                  >
                    <PayoutGiftSvg className="w-9 h-9 drop-shadow-[0_4px_10px_rgba(244,63,94,0.45)]" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 7. LARGE GREEN UP / FIERY VS / LARGE RED DOWN BUTTONS */}
          <section aria-label="Trade Direction Actions" className="relative grid grid-cols-2 gap-3 pt-0.5">
            {/* UP Button */}
            <motion.button
              type="button"
              whileTap={reducedMotion ? undefined : { scale: 0.96 }}
              onClick={() => handlePlaceTrade('up')}
              className="relative overflow-hidden rounded-2xl py-2.5 px-3 bg-gradient-to-b from-[#22e57b] via-[#00c853] to-[#057a3c] border border-[#6ee7b7]/80 shadow-[0_6px_22px_rgba(0,200,83,0.48),inset_0_1px_1px_rgba(255,255,255,0.55)] flex flex-col items-center justify-center text-white"
            >
              {!reducedMotion && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 w-12 bg-white/35 blur-[2px] animate-trade-sheen"
                />
              )}
              <div className="relative flex items-center gap-1.5">
                <TrendingUp className="w-6 h-6 stroke-[2.8]" />
                <span className="text-[22px] font-black tracking-wide leading-none">UP</span>
              </div>
              <span className="relative text-[10px] font-bold text-emerald-50/95 mt-1">
                Will the price go up?
              </span>
            </motion.button>

            {/* Center Fiery VS Emblem */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex items-center justify-center"
            >
              <div className="w-12 h-12 rounded-full bg-amber-500/30 blur-md" />
              <span
                className={`absolute text-[24px] font-black italic tracking-tighter bg-gradient-to-b from-[#fffbeb] via-[#fbbf24] to-[#ea580c] bg-clip-text text-transparent drop-shadow-[0_0_10px_rgba(249,115,22,0.95)] ${
                  reducedMotion ? '' : 'animate-trade-vs-ember'
                }`}
              >
                VS
              </span>
            </div>

            {/* DOWN Button */}
            <motion.button
              type="button"
              whileTap={reducedMotion ? undefined : { scale: 0.96 }}
              onClick={() => handlePlaceTrade('down')}
              className="relative overflow-hidden rounded-2xl py-2.5 px-3 bg-gradient-to-b from-[#fb4d6a] via-[#ef1638] to-[#9b0d24] border border-[#fda4af]/80 shadow-[0_6px_22px_rgba(239,22,56,0.48),inset_0_1px_1px_rgba(255,255,255,0.5)] flex flex-col items-center justify-center text-white"
            >
              {!reducedMotion && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 w-12 bg-white/30 blur-[2px] animate-trade-sheen-delayed"
                />
              )}
              <div className="relative flex items-center gap-1.5">
                <TrendingUp className="w-6 h-6 stroke-[2.8] rotate-90 scale-x-[-1]" />
                <span className="text-[22px] font-black tracking-wide leading-none">DOWN</span>
              </div>
              <span className="relative text-[10px] font-bold text-rose-50/95 mt-1">
                Will the price go down?
              </span>
            </motion.button>
          </section>

          {/* Trade Placement / Settlement Toast Banner */}
          <AnimatePresence>
            {tradeFeedback && (
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 ${
                  tradeFeedback.tone === 'win'
                    ? 'bg-emerald-950/90 border-emerald-400/70 text-emerald-100'
                    : tradeFeedback.tone === 'loss'
                    ? 'bg-rose-950/90 border-rose-400/70 text-rose-100'
                    : 'bg-[#1a1347]/95 border-fuchsia-400/60 text-white'
                }`}
              >
                <span>{tradeFeedback.message}</span>
                <button
                  type="button"
                  onClick={() => setTradeFeedback(null)}
                  className="text-white/70 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 8. RECENT TRADES CARD */}
          <section
            aria-label="Recent Trades"
            className="rounded-2xl p-[1px] bg-gradient-to-r from-indigo-500/40 via-purple-500/35 to-indigo-500/40"
          >
            <div className="rounded-[15px] bg-[#100b33]/95 px-3 py-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-fuchsia-500/20 border border-fuchsia-400/45 flex items-center justify-center text-fuchsia-300">
                    <History className="w-3 h-3" />
                  </span>
                  <span className="text-[13px] font-bold text-white">Recent Trades</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    light();
                    setShowAllTradesModal(true);
                  }}
                  className="text-[11.5px] font-bold text-slate-200 hover:text-fuchsia-300 flex items-center gap-1 transition-colors"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              {tradingState.openTrades.length === 0 && tradingState.tradeHistory.length === 0 ? (
                <p className="text-[11px] text-slate-300/85 py-1 text-center">
                  No demo trades placed yet — choose UP or DOWN above with virtual funds.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {tradingState.openTrades.slice(0, 1).map((trade) => {
                    const secsLeft = Math.max(0, Math.ceil((trade.expiresAt - nowTickMs) / 1000));
                    return (
                      <div
                        key={trade.id}
                        className={`flex items-center justify-between text-xs py-1 border-t border-indigo-400/15 ${
                          reducedMotion ? '' : 'animate-trade-row-slide'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <AssetMiniBadge symbol={trade.symbol} size="sm" />
                          <span className="font-bold text-white truncate">{trade.symbol}</span>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-black text-white ${
                            trade.direction === 'up' ? 'bg-[#00c853]' : 'bg-[#ef1638]'
                          }`}
                        >
                          {trade.direction === 'up' ? 'Up' : 'Down'}
                        </span>
                        <span className="font-bold text-slate-200 tabular-nums">
                          Rs {trade.stakePkr}
                        </span>
                        <span className="font-black text-amber-300 tabular-nums">
                          Live ({secsLeft}s)
                        </span>
                      </div>
                    );
                  })}

                  {tradingState.tradeHistory.slice(0, 1).map((trade) => (
                    <div
                      key={trade.id}
                      className={`flex items-center justify-between text-xs py-1 border-t border-indigo-400/15 ${
                        reducedMotion ? '' : 'animate-trade-row-slide'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <AssetMiniBadge symbol={trade.symbol} size="sm" />
                        <span className="font-bold text-white truncate">{trade.symbol}</span>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-black text-white ${
                          trade.direction === 'up' ? 'bg-[#00c853]' : 'bg-[#ef1638]'
                        }`}
                      >
                        {trade.direction === 'up' ? 'Up' : 'Down'}
                      </span>
                      <span className="font-bold text-slate-200 tabular-nums">
                        Rs {trade.stakePkr}
                      </span>
                      <span
                        className={`font-black tabular-nums ${
                          trade.outcome === 'win'
                            ? 'text-[#00e676]'
                            : trade.outcome === 'tie'
                            ? 'text-slate-300'
                            : 'text-rose-400'
                        }`}
                      >
                        {trade.outcome === 'win'
                          ? `+Rs ${formatPkrAmount(trade.returnedPkr)}`
                          : trade.outcome === 'tie'
                          ? `Rs ${formatPkrAmount(trade.stakePkr)}`
                          : `-Rs ${formatPkrAmount(trade.stakePkr)}`}
                      </span>
                      <span className="text-[10.5px] text-slate-400">
                        {formatRelativeTimeShort(trade.settledAt, nowTickMs)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* 9. FIXED BOTTOM NAVIGATION BAR: Home, Trade, Rewards, Wallet, Settings */}
      <nav
        aria-label="Trading Bottom Navigation"
        className="fixed bottom-0 left-0 right-0 z-30 bg-[#090624]/95 backdrop-blur-lg border-t border-indigo-400/25 shadow-[0_-8px_24px_rgba(4,2,18,0.85)]"
      >
        <div className="max-w-md mx-auto grid grid-cols-5 h-[62px]">
          <button
            type="button"
            onClick={() => {
              light();
              onCloseToHome();
            }}
            className="relative flex flex-col items-center justify-center gap-1 text-slate-300 hover:text-white transition-colors"
          >
            <Home className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Home</span>
          </button>

          <button
            type="button"
            aria-current="page"
            className="relative flex flex-col items-center justify-center gap-1 text-fuchsia-300"
          >
            <span className="absolute top-0 left-3 right-3 h-[3px] rounded-b-full bg-gradient-to-r from-fuchsia-500 via-pink-400 to-purple-500 shadow-[0_0_12px_#ec4899]" />
            <div className="absolute inset-x-2 inset-y-1 rounded-xl bg-fuchsia-500/12 pointer-events-none" />
            <TrendingUp className="w-5 h-5 drop-shadow-[0_0_8px_rgba(232,121,249,0.8)]" />
            <span className="text-[11px] font-black text-white">Trade</span>
          </button>

          <button
            type="button"
            onClick={() => {
              light();
              onOpenRewards();
            }}
            className="relative flex flex-col items-center justify-center gap-1 text-slate-300 hover:text-white transition-colors"
          >
            <Trophy className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Rewards</span>
          </button>

          <button
            type="button"
            onClick={() => {
              light();
              onOpenWallet();
            }}
            className="relative flex flex-col items-center justify-center gap-1 text-slate-300 hover:text-white transition-colors"
          >
            <div className="relative">
              <Wallet className="w-5 h-5" />
              {walletDotActive && (
                <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-rose-500" />
              )}
            </div>
            <span className="text-[11px] font-semibold">Wallet</span>
          </button>

          <button
            type="button"
            onClick={() => {
              light();
              onOpenSettings();
            }}
            className="relative flex flex-col items-center justify-center gap-1 text-slate-300 hover:text-white transition-colors"
          >
            <Settings className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Settings</span>
          </button>
        </div>
      </nav>

      {/* MODAL: Trading Menu Sheet */}
      <AnimatePresence>
        {showMenuSheet && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            onClick={() => setShowMenuSheet(false)}
            className="fixed inset-0 z-40 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-3"
          >
            <motion.div
              initial={reducedMotion ? false : { y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reducedMotion ? undefined : { y: 24, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-[#110c36] border border-fuchsia-400/40 p-4 space-y-3 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <GoldCrownIcon className="w-6 h-5" />
                  <h3 className="text-sm font-black text-white">JoyEarn Demo Market Menu</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowMenuSheet(false)}
                  className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Practice market prediction using real public cryptocurrency &amp; FX spot feeds.
                Demo trades use virtual Rs credits only — completely separate from JoyPoints and
                never involve real-money deposits.
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowMenuSheet(false);
                    setShowDepositSheet(true);
                  }}
                  className="py-2.5 px-3 rounded-xl bg-amber-500/20 border border-amber-400/45 text-xs font-bold text-amber-200"
                >
                  Reload Demo Balance
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowMenuSheet(false);
                    setShowPayoutInfo(true);
                  }}
                  className="py-2.5 px-3 rounded-xl bg-fuchsia-500/20 border border-fuchsia-400/45 text-xs font-bold text-fuchsia-200"
                >
                  Payout &amp; Loss Rules
                </button>
              </div>
              <button
                type="button"
                onClick={onCloseToHome}
                className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-black text-white"
              >
                Back to JoyEarn Reels Home
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL: Free Demo Practice Funds (+ Deposit) */}
      <AnimatePresence>
        {showDepositSheet && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            onClick={() => setShowDepositSheet(false)}
            className="fixed inset-0 z-40 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-3"
          >
            <motion.div
              initial={reducedMotion ? false : { y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reducedMotion ? undefined : { y: 24, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-[#110c36] border border-amber-400/45 p-4 space-y-3 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-sm font-black text-white">Free Demo Practice Funds</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDepositSheet(false)}
                  className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Per Google Play policy, JoyEarn does not accept real-money trading deposits or sell
                investment contracts. You can add virtual practice credits below at zero cost to test
                market timing risk-free.
              </p>
              <div className="p-3 rounded-xl bg-[#090624] border border-indigo-400/30 flex items-center justify-between">
                <span className="text-xs text-slate-300">Current Demo Balance</span>
                <span className="text-base font-black text-amber-300 tabular-nums">
                  Rs {formatPkrAmount(tradingState.demoBalancePkr)}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    success();
                    setTradingState((prev) => reloadDemoFunds(prev, 'top_up_1000'));
                    setShowDepositSheet(false);
                    showInlineFeedback('Added +Rs 1,000 free virtual demo funds.', 'win');
                  }}
                  className="py-2.5 rounded-xl bg-gradient-to-b from-amber-400 to-amber-600 text-slate-950 font-black text-xs"
                >
                  + Add Rs 1,000 Demo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    light();
                    setTradingState((prev) => reloadDemoFunds(prev, 'reset_1000'));
                    setShowDepositSheet(false);
                    showInlineFeedback('Demo Balance reset to Rs 1,000.', 'info');
                  }}
                  className="py-2.5 rounded-xl bg-white/10 border border-white/15 text-white font-bold text-xs"
                >
                  Reset to Rs 1,000
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL: More Markets Picker */}
      <AnimatePresence>
        {showMoreMarkets && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            onClick={() => setShowMoreMarkets(false)}
            className="fixed inset-0 z-40 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-3"
          >
            <motion.div
              initial={reducedMotion ? false : { y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reducedMotion ? undefined : { y: 24, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-[#110c36] border border-fuchsia-400/45 p-4 space-y-2.5 shadow-2xl max-h-[75vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-white">Select Live Market Pair</h3>
                <button
                  type="button"
                  onClick={() => setShowMoreMarkets(false)}
                  className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {TRADING_MARKET_ASSETS.map((asset) => (
                  <button
                    key={asset.symbol}
                    type="button"
                    onClick={() => {
                      light();
                      setSelectedSymbol(asset.symbol);
                      setShowMoreMarkets(false);
                    }}
                    className={`p-2.5 rounded-xl border flex items-center justify-between text-left transition-colors ${
                      selectedSymbol === asset.symbol
                        ? 'bg-fuchsia-600/30 border-fuchsia-400'
                        : 'bg-[#090624] border-indigo-400/25 hover:border-indigo-400/50'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <AssetMiniBadge symbol={asset.symbol} size="sm" />
                      <div className="min-w-0">
                        <div className="text-xs font-black text-white truncate">
                          {asset.symbol}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">{asset.name}</div>
                      </div>
                    </div>
                    <span className="text-xs font-black text-[#00e676] shrink-0">
                      {asset.payoutPercent}%
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL: Payout Math & Loss Risk Explanation */}
      <AnimatePresence>
        {showPayoutInfo && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            onClick={() => setShowPayoutInfo(false)}
            className="fixed inset-0 z-40 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-3"
          >
            <motion.div
              initial={reducedMotion ? false : { y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reducedMotion ? undefined : { y: 24, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-[#110c36] border border-emerald-400/40 p-4 space-y-3 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-white">Payout Calculation &amp; Risk Rules</h3>
                <button
                  type="button"
                  onClick={() => setShowPayoutInfo(false)}
                  className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2 text-xs text-slate-200 leading-relaxed">
                <p>
                  <strong className="text-emerald-300">Correct Direction (Win):</strong> Your
                  virtual Rs {payoutBreakdown.stakePkr} stake is returned plus{' '}
                  {payoutBreakdown.payoutPercent}% (Rs {formatPkrAmount(payoutBreakdown.profitPkr)})
                  = <strong>Rs {formatPkrAmount(payoutBreakdown.totalReturnPkr)}</strong>.
                </p>
                <p>
                  <strong className="text-rose-300">Wrong Direction (Loss Risk):</strong> If the
                  live market closes opposite your prediction when the timer expires, 100% of the Rs{' '}
                  {payoutBreakdown.stakePkr} virtual demo stake is forfeited.
                </p>
                <p>
                  <strong className="text-slate-300">Exact Tie:</strong> Original Rs{' '}
                  {payoutBreakdown.stakePkr} virtual stake is refunded. Virtual Demo Balance cannot
                  be cashed out and never alters JoyPoints.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL: All Recent & Open Trades */}
      <AnimatePresence>
        {showAllTradesModal && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            onClick={() => setShowAllTradesModal(false)}
            className="fixed inset-0 z-40 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-3"
          >
            <motion.div
              initial={reducedMotion ? false : { y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reducedMotion ? undefined : { y: 24, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-[#110c36] border border-indigo-400/45 p-4 space-y-3 shadow-2xl max-h-[75vh] flex flex-col"
            >
              <div className="flex items-center justify-between shrink-0">
                <h3 className="text-sm font-black text-white">Demo Trade History</h3>
                <button
                  type="button"
                  onClick={() => setShowAllTradesModal(false)}
                  className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-2">
                {tradingState.openTrades.length === 0 && tradingState.tradeHistory.length === 0 ? (
                  <p className="text-xs text-slate-300 text-center py-6">
                    No demo trades recorded yet.
                  </p>
                ) : (
                  <>
                    {tradingState.openTrades.map((t) => (
                      <div
                        key={t.id}
                        className="p-2.5 rounded-xl bg-[#090624] border border-amber-400/35 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <AssetMiniBadge symbol={t.symbol} size="sm" />
                          <div>
                            <div className="font-bold text-white">
                              {t.symbol} · {t.direction.toUpperCase()}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              Entry {formatChartAxisPrice(t.entryPrice)}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-black text-amber-300">Rs {t.stakePkr}</div>
                          <div className="text-[10px] text-amber-200">
                            {Math.max(0, Math.ceil((t.expiresAt - nowTickMs) / 1000))}s left
                          </div>
                        </div>
                      </div>
                    ))}
                    {tradingState.tradeHistory.map((t) => (
                      <div
                        key={t.id}
                        className="p-2.5 rounded-xl bg-[#090624] border border-indigo-400/20 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <AssetMiniBadge symbol={t.symbol} size="sm" />
                          <div>
                            <div className="font-bold text-white">
                              {t.symbol} · {t.direction === 'up' ? 'Up' : 'Down'} (Rs {t.stakePkr})
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {formatChartAxisPrice(t.entryPrice)} →{' '}
                              {formatChartAxisPrice(t.exitPrice)} ·{' '}
                              {formatRelativeTimeShort(t.settledAt, nowTickMs)}
                            </div>
                          </div>
                        </div>
                        <div
                          className={`font-black tabular-nums ${
                            t.outcome === 'win'
                              ? 'text-[#00e676]'
                              : t.outcome === 'tie'
                              ? 'text-slate-300'
                              : 'text-rose-400'
                          }`}
                        >
                          {t.outcome === 'win'
                            ? `+Rs ${formatPkrAmount(t.returnedPkr)}`
                            : t.outcome === 'tie'
                            ? `Rs ${formatPkrAmount(t.stakePkr)}`
                            : `-Rs ${formatPkrAmount(t.stakePkr)}`}
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

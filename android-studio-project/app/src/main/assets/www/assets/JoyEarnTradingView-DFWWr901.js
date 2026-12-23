import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { Bn as ChevronDown, Ct as Menu, En as Clock, G as ShieldCheck, J as Settings, Kn as ChartCandlestick, Rn as ChevronRight, Rt as Info, S as Trophy, Ut as House, Wt as History, _r as motion, a as WifiOff, dr as ArrowRight, ht as Minus, it as Plus, on as Eye, r as X, rr as Bell, s as Wallet, sn as EyeOff, tt as RefreshCw, w as TrendingUp } from "./vendor-ui-JvhZ-o4O.js";
import { r as buildPlatformApiUrl } from "./platformApiService-Ch56ZnAC.js";
import { ii as AnimatePresence, nn as soundService, ri as AnimatedNumber, tn as useHaptics } from "./index-jklvJBEf.js";
// shared/tradingMarketApi.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var TRADING_MARKET_ASSETS = [
	{
		symbol: "BTC/PKR",
		name: "Bitcoin / PKR",
		baseCode: "BTC",
		payoutPercent: 89,
		isPrimaryStrip: true,
		sourceKind: "binance_usdt",
		binanceSymbol: "BTCUSDT"
	},
	{
		symbol: "ETH/PKR",
		name: "Ethereum / PKR",
		baseCode: "ETH",
		payoutPercent: 87,
		isPrimaryStrip: true,
		sourceKind: "binance_usdt",
		binanceSymbol: "ETHUSDT"
	},
	{
		symbol: "XAU/PKR",
		name: "Gold (PAXG/oz) / PKR",
		baseCode: "XAU",
		payoutPercent: 88,
		isPrimaryStrip: true,
		sourceKind: "binance_usdt",
		binanceSymbol: "PAXGUSDT"
	},
	{
		symbol: "USD/PKR",
		name: "US Dollar / PKR",
		baseCode: "USD",
		payoutPercent: 90,
		isPrimaryStrip: true,
		sourceKind: "fx_usd_pkr"
	},
	{
		symbol: "SOL/PKR",
		name: "Solana / PKR",
		baseCode: "SOL",
		payoutPercent: 85,
		isPrimaryStrip: false,
		sourceKind: "binance_usdt",
		binanceSymbol: "SOLUSDT"
	},
	{
		symbol: "BNB/PKR",
		name: "BNB / PKR",
		baseCode: "BNB",
		payoutPercent: 86,
		isPrimaryStrip: false,
		sourceKind: "binance_usdt",
		binanceSymbol: "BNBUSDT"
	},
	{
		symbol: "EUR/PKR",
		name: "Euro / PKR",
		baseCode: "EUR",
		payoutPercent: 88,
		isPrimaryStrip: false,
		sourceKind: "binance_usdt",
		binanceSymbol: "EURUSDT"
	},
	{
		symbol: "GBP/PKR",
		name: "British Pound / PKR",
		baseCode: "GBP",
		payoutPercent: 87,
		isPrimaryStrip: false,
		sourceKind: "binance_usdt",
		binanceSymbol: "GBPUSDT"
	}
];
new Map(TRADING_MARKET_ASSETS.map((a) => [a.symbol, a]));
var MAX_DEMO_STAKE_PKR = 5e4;
var DEMO_DEFAULT_RELOAD_PKR = 1e3;
var DEMO_QUICK_AMOUNTS_PKR = [
	50,
	100,
	250,
	500
];
var DEMO_DURATION_OPTIONS = [
	{
		seconds: 30,
		label: "30 sec"
	},
	{
		seconds: 60,
		label: "1 min"
	},
	{
		seconds: 120,
		label: "2 min"
	},
	{
		seconds: 300,
		label: "5 min"
	}
];
var STORAGE_PREFIX = "joyearn_demo_trading_v1_";
function getStorageKey(uid) {
	return `${STORAGE_PREFIX}${(uid || "guest").replace(/[^a-zA-Z0-9_-]/g, "_")}`;
}
function createInitialDemoTradingState(nowMs = Date.now()) {
	return {
		demoBalancePkr: 250,
		hideBalance: false,
		openTrades: [],
		tradeHistory: [],
		lastUpdatedAt: nowMs
	};
}
function loadDemoTradingState(uid) {
	const fallback = createInitialDemoTradingState();
	if (typeof localStorage === "undefined") return fallback;
	try {
		const raw = localStorage.getItem(getStorageKey(uid));
		if (!raw) return fallback;
		const parsed = JSON.parse(raw);
		return {
			demoBalancePkr: typeof parsed.demoBalancePkr === "number" && Number.isFinite(parsed.demoBalancePkr) && parsed.demoBalancePkr >= 0 ? Number(parsed.demoBalancePkr.toFixed(2)) : 250,
			hideBalance: Boolean(parsed.hideBalance),
			openTrades: Array.isArray(parsed.openTrades) ? parsed.openTrades : [],
			tradeHistory: Array.isArray(parsed.tradeHistory) ? parsed.tradeHistory.slice(0, 60) : [],
			lastUpdatedAt: typeof parsed.lastUpdatedAt === "number" ? parsed.lastUpdatedAt : Date.now()
		};
	} catch {
		return fallback;
	}
}
function saveDemoTradingState(uid, state) {
	if (typeof localStorage === "undefined") return;
	try {
		localStorage.setItem(getStorageKey(uid), JSON.stringify(state));
	} catch {}
}
function clampDemoStakePkr(rawAmount) {
	if (!Number.isFinite(rawAmount)) return 50;
	return Math.min(MAX_DEMO_STAKE_PKR, Math.max(50, Math.round(rawAmount)));
}
function calculatePotentialPayout(stakePkr, payoutPercent) {
	const safeStake = clampDemoStakePkr(stakePkr);
	const safePercent = Math.max(1, Math.min(200, Number(payoutPercent) || 85));
	const profitPkr = Number((safeStake * safePercent / 100).toFixed(2));
	return {
		stakePkr: safeStake,
		payoutPercent: safePercent,
		profitPkr,
		totalReturnPkr: Number((safeStake + profitPkr).toFixed(2))
	};
}
function placeDemoTrade(state, params) {
	const nowMs = params.nowMs ?? Date.now();
	if (typeof params.entryPrice !== "number" || !Number.isFinite(params.entryPrice) || params.entryPrice <= 0) return {
		ok: false,
		error: "Waiting for verified live market quote before placing a demo trade."
	};
	const stake = clampDemoStakePkr(params.stakePkr);
	if (params.stakePkr < 50) return {
		ok: false,
		error: `Minimum demo trade amount is Rs 50.`
	};
	if (stake > state.demoBalancePkr) return {
		ok: false,
		error: "Insufficient Demo Balance. Tap + Deposit to reload free virtual practice funds."
	};
	const { totalReturnPkr, payoutPercent } = calculatePotentialPayout(stake, params.payoutPercent);
	const durationSeconds = Math.max(30, Math.min(300, Math.round(params.durationSeconds || 60)));
	const trade = {
		id: `demo_${nowMs}_${Math.random().toString(36).slice(2, 7)}`,
		symbol: params.symbol,
		direction: params.direction,
		stakePkr: stake,
		payoutPercent,
		potentialReturnPkr: totalReturnPkr,
		entryPrice: params.entryPrice,
		durationSeconds,
		placedAt: nowMs,
		expiresAt: nowMs + durationSeconds * 1e3
	};
	return {
		ok: true,
		trade,
		state: {
			...state,
			demoBalancePkr: Number((state.demoBalancePkr - stake).toFixed(2)),
			openTrades: [trade, ...state.openTrades],
			lastUpdatedAt: nowMs
		}
	};
}
function settleExpiredDemoTrades(state, latestPriceBySymbol, nowMs = Date.now()) {
	if (state.openTrades.length === 0) return {
		state,
		newlySettled: []
	};
	const remainingOpen = [];
	const newlySettled = [];
	let balanceDelta = 0;
	for (const trade of state.openTrades) {
		if (nowMs < trade.expiresAt) {
			remainingOpen.push(trade);
			continue;
		}
		const exitPrice = latestPriceBySymbol[trade.symbol];
		if (typeof exitPrice !== "number" || !Number.isFinite(exitPrice) || exitPrice <= 0) {
			remainingOpen.push(trade);
			continue;
		}
		let outcome = "loss";
		let returnedPkr = 0;
		if (exitPrice === trade.entryPrice) {
			outcome = "tie";
			returnedPkr = trade.stakePkr;
		} else if (trade.direction === "up" && exitPrice > trade.entryPrice || trade.direction === "down" && exitPrice < trade.entryPrice) {
			outcome = "win";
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
			settledAt: nowMs
		});
	}
	if (newlySettled.length === 0) return {
		state,
		newlySettled: []
	};
	return {
		newlySettled,
		state: {
			...state,
			demoBalancePkr: Number((state.demoBalancePkr + balanceDelta).toFixed(2)),
			openTrades: remainingOpen,
			tradeHistory: [...newlySettled, ...state.tradeHistory].slice(0, 60),
			lastUpdatedAt: nowMs
		}
	};
}
function reloadDemoFunds(state, mode = "top_up_1000", nowMs = Date.now()) {
	const nextBalance = mode === "reset_1000" ? DEMO_DEFAULT_RELOAD_PKR : Number(Math.min(1e5, state.demoBalancePkr + DEMO_DEFAULT_RELOAD_PKR).toFixed(2));
	return {
		...state,
		demoBalancePkr: nextBalance,
		lastUpdatedAt: nowMs
	};
}
function computeDemoNetPnlSummary(state) {
	let netPnlPkr = 0;
	let totalStaked = 0;
	let winsCount = 0;
	for (const t of state.tradeHistory) {
		netPnlPkr += t.netPnlPkr;
		totalStaked += t.stakePkr;
		if (t.outcome === "win") winsCount += 1;
	}
	const roundedPnl = Number(netPnlPkr.toFixed(2));
	return {
		netPnlPkr: roundedPnl,
		netPnlPercent: totalStaked > 0 ? Number((roundedPnl / totalStaked * 100).toFixed(2)) : 0,
		settledCount: state.tradeHistory.length,
		winsCount
	};
}
async function fetchTradingMarketSnapshot(symbol, interval) {
	const url = buildPlatformApiUrl(`/api/v1/trading/market?symbol=${encodeURIComponent(symbol)}&interval=${encodeURIComponent(interval)}`);
	const resp = await fetch(url, {
		method: "GET",
		headers: { Accept: "application/json" },
		cache: "no-store"
	});
	if (!resp.ok) throw new Error(`Market quote request failed (${resp.status})`);
	return await resp.json();
}
function formatPkrAmount(amount, compactDecimals = 2) {
	if (typeof amount !== "number" || !Number.isFinite(amount)) return "--";
	return amount.toLocaleString("en-US", {
		minimumFractionDigits: compactDecimals,
		maximumFractionDigits: compactDecimals
	});
}
function formatChartAxisPrice(price) {
	if (!Number.isFinite(price)) return "--";
	if (price >= 1e6) return `${(price / 1e6).toFixed(2)}M`;
	if (price >= 1e4) return Math.round(price).toLocaleString("en-US");
	return price.toLocaleString("en-US", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	});
}
function formatRelativeTimeShort(timestampMs, nowMs = Date.now()) {
	const diffSec = Math.max(0, Math.floor((nowMs - timestampMs) / 1e3));
	if (diffSec < 15) return "Just now";
	if (diffSec < 60) return `${diffSec}s ago`;
	const mins = Math.floor(diffSec / 60);
	if (mins < 60) return `${mins} min ago`;
	const hrs = Math.floor(mins / 60);
	if (hrs < 24) return `${hrs}h ago`;
	return `${Math.floor(hrs / 24)}d ago`;
}
// src/components/JoyEarnTradingView.tsx
var import_jsx_runtime = require_jsx_runtime();
var INTERVAL_OPTIONS = [
	"1m",
	"5m",
	"15m",
	"1h"
];
var GoldCrownIcon = ({ className = "w-6 h-5" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
	viewBox: "0 0 36 28",
	fill: "none",
	className,
	"aria-hidden": "true",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
			id: "je-crown-gold",
			x1: "0",
			y1: "0",
			x2: "36",
			y2: "28",
			gradientUnits: "userSpaceOnUse",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "0%",
					stopColor: "#FFF08A"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "45%",
					stopColor: "#FBBF24"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "100%",
					stopColor: "#D97706"
				})
			]
		}) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M4 22L2.5 8.5L10.5 14L18 4.5L25.5 14L33.5 8.5L32 22H4Z",
			fill: "url(#je-crown-gold)",
			stroke: "#FEF08A",
			strokeWidth: "1.2",
			strokeLinejoin: "round"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "4",
			y: "23",
			width: "28",
			height: "3.2",
			rx: "1.6",
			fill: "#F59E0B"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "18",
			cy: "4.2",
			r: "2",
			fill: "#FEF08A"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "2.6",
			cy: "8.2",
			r: "1.6",
			fill: "#FEF08A"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "33.4",
			cy: "8.2",
			r: "1.6",
			fill: "#FEF08A"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "18",
			cy: "17.2",
			r: "2.1",
			fill: "#EF4444"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "11",
			cy: "17.8",
			r: "1.5",
			fill: "#3B82F6"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "25",
			cy: "17.8",
			r: "1.5",
			fill: "#3B82F6"
		})
	]
});
var PurpleWalletCoinsSvg = ({ className = "w-11 h-11" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
	viewBox: "0 0 64 64",
	fill: "none",
	className,
	"aria-hidden": "true",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
			id: "je-wallet-body",
			x1: "10",
			y1: "22",
			x2: "54",
			y2: "56",
			gradientUnits: "userSpaceOnUse",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "0%",
					stopColor: "#E879F9"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "55%",
					stopColor: "#A855F7"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "100%",
					stopColor: "#6D28D9"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
			id: "je-coin-gold",
			x1: "16",
			y1: "6",
			x2: "48",
			y2: "34",
			gradientUnits: "userSpaceOnUse",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "0%",
					stopColor: "#FEF08A"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "55%",
					stopColor: "#FBBF24"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "100%",
					stopColor: "#D97706"
				})
			]
		})] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "23",
			cy: "19",
			r: "7.5",
			fill: "url(#je-coin-gold)",
			stroke: "#FFFBEB",
			strokeWidth: "1.2"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "33",
			cy: "15",
			r: "8.2",
			fill: "url(#je-coin-gold)",
			stroke: "#FFFBEB",
			strokeWidth: "1.2"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "42",
			cy: "21",
			r: "7",
			fill: "url(#je-coin-gold)",
			stroke: "#FFFBEB",
			strokeWidth: "1.2"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "51",
			cy: "43",
			r: "6.2",
			fill: "url(#je-coin-gold)",
			stroke: "#FFFBEB",
			strokeWidth: "1"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "54",
			cy: "48",
			r: "5",
			fill: "#F59E0B",
			stroke: "#FEF08A",
			strokeWidth: "1"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "9",
			y: "23",
			width: "42",
			height: "31",
			rx: "9",
			fill: "url(#je-wallet-body)",
			stroke: "#F5D0FE",
			strokeWidth: "1.4"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M9 28C9 25 12 23 16 23H45C48 23 51 25 51 28V31H9V28Z",
			fill: "#7E22CE",
			opacity: "0.55"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "35",
			y: "34",
			width: "18",
			height: "10",
			rx: "5",
			fill: "#C084FC",
			stroke: "#F5D0FE",
			strokeWidth: "1.2"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "41",
			cy: "39",
			r: "2.6",
			fill: "#FDE047"
		})
	]
});
var PayoutGiftSvg = ({ className = "w-10 h-10" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
	viewBox: "0 0 56 56",
	fill: "none",
	className,
	"aria-hidden": "true",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
			id: "je-gift-box",
			x1: "8",
			y1: "20",
			x2: "48",
			y2: "50",
			gradientUnits: "userSpaceOnUse",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "0%",
					stopColor: "#FB7185"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "55%",
					stopColor: "#E11D48"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "100%",
					stopColor: "#9F1239"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
			id: "je-gift-ribbon",
			x1: "20",
			y1: "8",
			x2: "36",
			y2: "50",
			gradientUnits: "userSpaceOnUse",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
				offset: "0%",
				stopColor: "#FEF08A"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
				offset: "100%",
				stopColor: "#F59E0B"
			})]
		})] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M28 16C22 10 14 11 16 17C17.5 19.5 23 19 28 17.5Z",
			fill: "#FACC15",
			stroke: "#FEF08A",
			strokeWidth: "1"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M28 16C34 10 42 11 40 17C38.5 19.5 33 19 28 17.5Z",
			fill: "#FACC15",
			stroke: "#FEF08A",
			strokeWidth: "1"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "11",
			y: "23",
			width: "34",
			height: "24",
			rx: "4",
			fill: "url(#je-gift-box)"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "8.5",
			y: "17",
			width: "39",
			height: "8",
			rx: "3",
			fill: "#F43F5E",
			stroke: "#FDA4AF",
			strokeWidth: "1"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "24.5",
			y: "17",
			width: "7",
			height: "30",
			fill: "url(#je-gift-ribbon)"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "11",
			y: "29",
			width: "34",
			height: "4.5",
			fill: "url(#je-gift-ribbon)",
			opacity: "0.92"
		})
	]
});
var GoldBarsSvg = ({ className = "w-6 h-5" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
	viewBox: "0 0 36 28",
	fill: "none",
	className,
	"aria-hidden": "true",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M12 5H24L27 12H9L12 5Z",
			fill: "#FDE047",
			stroke: "#FEF9C3",
			strokeWidth: "0.9"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M5 14H17L20 22H2L5 14Z",
			fill: "#FACC15",
			stroke: "#FEF08A",
			strokeWidth: "0.9"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M19 14H31L34 22H16L19 14Z",
			fill: "#F59E0B",
			stroke: "#FEF08A",
			strokeWidth: "0.9"
		})
	]
});
var WORLD_MAP_DOTS = [
	[26, 26],
	[32, 24],
	[38, 24],
	[44, 26],
	[50, 28],
	[56, 28],
	[62, 30],
	[30, 32],
	[36, 32],
	[42, 32],
	[48, 34],
	[54, 34],
	[60, 36],
	[66, 34],
	[36, 38],
	[42, 40],
	[48, 40],
	[54, 42],
	[44, 46],
	[50, 48],
	[54, 52],
	[76, 18],
	[82, 18],
	[80, 24],
	[66, 62],
	[72, 62],
	[78, 64],
	[70, 68],
	[76, 68],
	[82, 70],
	[72, 74],
	[78, 76],
	[74, 82],
	[72, 88],
	[124, 24],
	[130, 22],
	[136, 22],
	[142, 24],
	[148, 24],
	[126, 30],
	[132, 30],
	[138, 30],
	[144, 30],
	[150, 32],
	[128, 36],
	[134, 36],
	[140, 38],
	[146, 38],
	[128, 46],
	[134, 46],
	[140, 46],
	[146, 48],
	[152, 48],
	[130, 52],
	[136, 52],
	[142, 52],
	[148, 54],
	[154, 54],
	[136, 58],
	[142, 58],
	[148, 60],
	[154, 60],
	[140, 66],
	[146, 66],
	[152, 68],
	[144, 74],
	[148, 78],
	[162, 24],
	[168, 22],
	[176, 22],
	[184, 22],
	[192, 24],
	[200, 24],
	[208, 26],
	[216, 28],
	[160, 30],
	[168, 30],
	[176, 30],
	[184, 30],
	[192, 30],
	[200, 32],
	[208, 32],
	[216, 34],
	[224, 34],
	[164, 36],
	[172, 36],
	[180, 38],
	[188, 38],
	[196, 38],
	[204, 40],
	[212, 40],
	[220, 40],
	[170, 44],
	[178, 44],
	[186, 46],
	[194, 46],
	[202, 46],
	[210, 48],
	[188, 52],
	[196, 54],
	[204, 56],
	[212, 56],
	[214, 72],
	[220, 72],
	[226, 74],
	[218, 78],
	[224, 78],
	[230, 80],
	[226, 84]
];
var AssetMiniBadge = ({ symbol, size = "md" }) => {
	const dim = size === "sm" ? "w-5 h-5 text-[10px]" : "w-6 h-6 text-[11px]";
	if (symbol === "BTC/PKR") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `${dim} rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white font-black inline-flex items-center justify-center shadow-[0_0_8px_rgba(245,158,11,0.6)] shrink-0`,
		children: "₿"
	});
	if (symbol === "ETH/PKR") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `${dim} rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 text-white font-black inline-flex items-center justify-center shadow-[0_0_8px_rgba(99,102,241,0.5)] shrink-0`,
		children: "♦"
	});
	if (symbol === "XAU/PKR") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoldBarsSvg, { className: size === "sm" ? "w-5 h-4 shrink-0" : "w-6 h-5 shrink-0" });
	if (symbol === "USD/PKR") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `${dim} rounded-full bg-gradient-to-br from-emerald-400 to-green-600 text-white font-black inline-flex items-center justify-center shadow-[0_0_8px_rgba(16,185,129,0.55)] shrink-0`,
		children: "$"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `${dim} rounded-full bg-gradient-to-br from-fuchsia-500 to-purple-600 text-white font-black inline-flex items-center justify-center shrink-0`,
		children: symbol.slice(0, 1)
	});
};
var JoyEarnTradingView = ({ currentUser, unreadNotificationCount = 0, walletDotActive = false, reducedMotion = false, onCloseToHome, onOpenRewards, onOpenWallet, onOpenSettings, onOpenNotifications }) => {
	const { light, success, warning } = useHaptics();
	const uid = currentUser?.uid || "guest";
	const [tradingState, setTradingState] = (0, import_react.useState)(() => loadDemoTradingState(uid));
	const [selectedSymbol, setSelectedSymbol] = (0, import_react.useState)("BTC/PKR");
	const [interval, setIntervalValue] = (0, import_react.useState)("1m");
	const [stakePkr, setStakePkr] = (0, import_react.useState)(50);
	const [durationSeconds, setDurationSeconds] = (0, import_react.useState)(60);
	const [showMaLine, setShowMaLine] = (0, import_react.useState)(true);
	const [market, setMarket] = (0, import_react.useState)(null);
	const [loadingMarket, setLoadingMarket] = (0, import_react.useState)(true);
	const [priceMap, setPriceMap] = (0, import_react.useState)({});
	const [nowTickMs, setNowTickMs] = (0, import_react.useState)(() => Date.now());
	const [showMenuSheet, setShowMenuSheet] = (0, import_react.useState)(false);
	const [showDepositSheet, setShowDepositSheet] = (0, import_react.useState)(false);
	const [showMoreMarkets, setShowMoreMarkets] = (0, import_react.useState)(false);
	const [showIntervalPicker, setShowIntervalPicker] = (0, import_react.useState)(false);
	const [showTimePicker, setShowTimePicker] = (0, import_react.useState)(false);
	const [showPayoutInfo, setShowPayoutInfo] = (0, import_react.useState)(false);
	const [showAllTradesModal, setShowAllTradesModal] = (0, import_react.useState)(false);
	const [tradeFeedback, setTradeFeedback] = (0, import_react.useState)(null);
	const feedbackTimerRef = (0, import_react.useRef)(null);
	const showInlineFeedback = (0, import_react.useCallback)((message, tone = "info") => {
		setTradeFeedback({
			message,
			tone
		});
		if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
		feedbackTimerRef.current = setTimeout(() => setTradeFeedback(null), 3800);
	}, []);
	(0, import_react.useEffect)(() => {
		setTradingState(loadDemoTradingState(uid));
	}, [uid]);
	(0, import_react.useEffect)(() => {
		saveDemoTradingState(uid, tradingState);
	}, [uid, tradingState]);
	const activeAssetMeta = (0, import_react.useMemo)(() => TRADING_MARKET_ASSETS.find((a) => a.symbol === selectedSymbol) || TRADING_MARKET_ASSETS[0], [selectedSymbol]);
	const refreshMarket = (0, import_react.useCallback)(async (silent = false) => {
		if (!silent) setLoadingMarket(true);
		try {
			const snapshot = await fetchTradingMarketSnapshot(selectedSymbol, interval);
			setMarket(snapshot);
			if (typeof snapshot.currentPrice === "number" && Number.isFinite(snapshot.currentPrice)) setPriceMap((prev) => ({
				...prev,
				[selectedSymbol]: snapshot.currentPrice
			}));
		} catch (err) {
			setMarket((prev) => prev && prev.symbol === selectedSymbol ? {
				...prev,
				source: "cached",
				notice: "Reconnecting to live quote feed..."
			} : {
				symbol: selectedSymbol,
				interval,
				payoutPercent: activeAssetMeta.payoutPercent,
				usdToPkr: null,
				currentPrice: null,
				previousClose: null,
				changePercent: null,
				candles: [],
				source: "unavailable",
				provider: "offline",
				asOf: (/* @__PURE__ */ new Date()).toISOString(),
				notice: err?.message || "Unable to load market data right now."
			});
		} finally {
			setLoadingMarket(false);
		}
	}, [
		selectedSymbol,
		interval,
		activeAssetMeta.payoutPercent
	]);
	(0, import_react.useEffect)(() => {
		refreshMarket(false);
		const poll = setInterval(() => {
			refreshMarket(true);
		}, 1e4);
		return () => clearInterval(poll);
	}, [refreshMarket]);
	(0, import_react.useEffect)(() => {
		const timer = setInterval(() => {
			setNowTickMs(Date.now());
		}, 1e3);
		return () => clearInterval(timer);
	}, []);
	(0, import_react.useEffect)(() => {
		if (tradingState.openTrades.length === 0) return;
		const { state: nextState, newlySettled } = settleExpiredDemoTrades(tradingState, priceMap, nowTickMs);
		if (newlySettled.length > 0) {
			setTradingState(nextState);
			const latest = newlySettled[0];
			if (latest.outcome === "win") {
				success();
				soundService.playSuccess();
				showInlineFeedback(`Demo Trade Won! ${latest.symbol} +Rs ${formatPkrAmount(latest.returnedPkr)}`, "win");
			} else if (latest.outcome === "tie") showInlineFeedback(`Demo Trade Tied — Rs ${latest.stakePkr} refunded`, "info");
			else {
				warning();
				showInlineFeedback(`Demo Trade Settled: -Rs ${formatPkrAmount(latest.stakePkr)} (${latest.symbol})`, "loss");
			}
		}
	}, [
		nowTickMs,
		priceMap,
		tradingState,
		success,
		warning,
		showInlineFeedback
	]);
	const countdownText = (0, import_react.useMemo)(() => {
		const activeTradeForSymbol = tradingState.openTrades.find((t) => t.symbol === selectedSymbol) || tradingState.openTrades[0];
		let remainingSec = 0;
		if (activeTradeForSymbol) remainingSec = Math.max(0, Math.ceil((activeTradeForSymbol.expiresAt - nowTickMs) / 1e3));
		else {
			const intervalSec = interval === "1m" ? 60 : interval === "5m" ? 300 : interval === "15m" ? 900 : 3600;
			remainingSec = intervalSec - Math.floor(nowTickMs / 1e3) % intervalSec;
		}
		const hrs = Math.floor(remainingSec / 3600);
		const mins = Math.floor(remainingSec % 3600 / 60);
		const secs = remainingSec % 60;
		return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
	}, [
		tradingState.openTrades,
		selectedSymbol,
		nowTickMs,
		interval
	]);
	const pnlStats = (0, import_react.useMemo)(() => computeDemoNetPnlSummary(tradingState), [tradingState]);
	const payoutBreakdown = (0, import_react.useMemo)(() => calculatePotentialPayout(stakePkr, activeAssetMeta.payoutPercent), [stakePkr, activeAssetMeta.payoutPercent]);
	const activeDurationLabel = (0, import_react.useMemo)(() => DEMO_DURATION_OPTIONS.find((d) => d.seconds === durationSeconds)?.label || "1 min", [durationSeconds]);
	const primaryStripAssets = (0, import_react.useMemo)(() => TRADING_MARKET_ASSETS.filter((a) => a.isPrimaryStrip), []);
	const chartGeometry = (0, import_react.useMemo)(() => {
		const candles = market?.candles || [];
		if (candles.length === 0) return null;
		const svgW = 284;
		const svgH = 196;
		const padTop = 18;
		const padLeft = 8;
		const plotW = 266;
		const plotH = 164;
		let minPrice = Infinity;
		let maxPrice = -Infinity;
		for (const c of candles) {
			if (c.low < minPrice) minPrice = c.low;
			if (c.high > maxPrice) maxPrice = c.high;
		}
		if (!Number.isFinite(minPrice) || !Number.isFinite(maxPrice)) return null;
		if (maxPrice === minPrice) {
			const pad = Math.max(minPrice * .002, .5);
			minPrice -= pad;
			maxPrice += pad;
		} else {
			const rangePad = (maxPrice - minPrice) * .12;
			minPrice -= rangePad;
			maxPrice += rangePad;
		}
		const priceSpan = maxPrice - minPrice || 1;
		const priceToY = (p) => padTop + (maxPrice - p) / priceSpan * plotH;
		const count = candles.length;
		const stepX = plotW / Math.max(count, 1);
		const bodyWidth = Math.max(3, Math.min(8, stepX * .62));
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
				isUp
			};
		});
		const maPoints = [];
		const windowSize = Math.min(5, candles.length);
		for (let i = 0; i < candles.length; i += 1) {
			const start = Math.max(0, i - windowSize + 1);
			let sum = 0;
			for (let j = start; j <= i; j += 1) sum += candles[j].close;
			const avg = sum / (i - start + 1);
			maPoints.push({
				x: candleShapes[i].xCenter,
				y: priceToY(avg)
			});
		}
		let maPath = "";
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
		const yTicks = [
			0,
			.25,
			.5,
			.75,
			1
		].map((ratio) => {
			const priceVal = maxPrice - ratio * priceSpan;
			return {
				price: priceVal,
				label: formatChartAxisPrice(priceVal),
				yPercent: (padTop + ratio * plotH) / svgH * 100
			};
		});
		const latestShape = candleShapes[candleShapes.length - 1];
		const currentPrice = typeof market?.currentPrice === "number" ? market.currentPrice : candles[candles.length - 1].close;
		const currentPriceYPercent = Math.max(7, Math.min(91, priceToY(currentPrice) / svgH * 100));
		return {
			svgW,
			svgH,
			candleShapes,
			maPath,
			yTicks,
			latestShape,
			currentPrice,
			currentPriceYPercent,
			priceToY
		};
	}, [market]);
	const activeOpenTrade = (0, import_react.useMemo)(() => tradingState.openTrades.find((t) => t.symbol === selectedSymbol) || null, [tradingState.openTrades, selectedSymbol]);
	const handlePlaceTrade = (direction) => {
		light();
		const res = placeDemoTrade(tradingState, {
			symbol: selectedSymbol,
			direction,
			stakePkr,
			payoutPercent: activeAssetMeta.payoutPercent,
			entryPrice: market?.currentPrice ?? null,
			durationSeconds
		});
		if (!res.ok) {
			warning();
			showInlineFeedback(res.error, "loss");
			return;
		}
		setTradingState(res.state);
		soundService.playClick();
		showInlineFeedback(`${direction === "up" ? "UP ▲" : "DOWN ▼"} Demo Trade Placed · Rs ${res.trade.stakePkr} (${selectedSymbol})`, "info");
	};
	const handleAdjustStake = (delta) => {
		light();
		soundService.playClick();
		setStakePkr((prev) => clampDemoStakePkr(prev + delta));
	};
	const avatarPhoto = currentUser?.photoURL;
	const userInitial = (currentUser?.displayName || "J").slice(0, 1).toUpperCase();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "joyearn-trading-view",
		className: "fixed inset-0 z-50 flex flex-col bg-[#050317] text-white overflow-hidden select-none",
		style: { backgroundImage: "radial-gradient(circle at 50% 0%, rgba(109, 40, 217, 0.28), transparent 45%), radial-gradient(circle at 85% 32%, rgba(236, 72, 153, 0.16), transparent 40%), radial-gradient(circle at 15% 75%, rgba(37, 99, 235, 0.18), transparent 45%)" },
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex-1 overflow-y-auto overflow-x-hidden pb-20",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-md mx-auto px-3 pt-2.5 space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
							className: "flex items-center justify-between gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.button, {
									type: "button",
									whileTap: reducedMotion ? void 0 : { scale: .92 },
									onClick: () => {
										light();
										soundService.playClick();
										setShowMenuSheet(true);
									},
									"aria-label": "Open trading menu",
									className: "w-10 h-9 rounded-xl bg-[#120e31]/90 border border-indigo-400/30 shadow-[0_0_12px_rgba(99,102,241,0.28)] flex items-center justify-center text-slate-100 hover:border-fuchsia-400/60 transition-colors",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "w-5 h-5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col items-center leading-none",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoldCrownIcon, { className: "w-7 h-5 drop-shadow-[0_0_8px_rgba(251,191,36,0.55)]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[22px] font-black tracking-tight",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-white",
												children: "Joy"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[#ff3399] drop-shadow-[0_0_10px_rgba(255,51,153,0.45)]",
												children: "Earn"
											})]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10.5px] font-medium tracking-wider text-slate-300/90 mt-0.5",
										children: "Trade • Earn • Grow"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.button, {
										type: "button",
										whileTap: reducedMotion ? void 0 : { scale: .92 },
										onClick: () => {
											light();
											onOpenNotifications();
										},
										"aria-label": "Notifications",
										className: "relative w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-white/10 transition-colors",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "w-[22px] h-[22px]" }), unreadNotificationCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-600 border border-[#050317] text-[10px] font-black flex items-center justify-center shadow-[0_0_8px_rgba(244,63,94,0.85)]",
											children: unreadNotificationCount > 99 ? "99" : unreadNotificationCount
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.button, {
										type: "button",
										whileTap: reducedMotion ? void 0 : { scale: .94 },
										onClick: () => {
											light();
											onOpenSettings();
										},
										"aria-label": "Profile and Settings",
										className: "relative shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-10 h-10 rounded-full p-[2px] bg-gradient-to-tr from-fuchsia-500 via-purple-400 to-cyan-400 shadow-[0_0_14px_rgba(217,70,239,0.55)]",
											children: avatarPhoto ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: avatarPhoto,
												alt: currentUser?.displayName || "User",
												className: "w-full h-full rounded-full object-cover bg-[#130f34]"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "w-full h-full rounded-full bg-[#1a1447] flex items-center justify-center font-black text-sm text-amber-300",
												children: userInitial
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoldCrownIcon, { className: "w-4 h-3.5 absolute -top-1.5 -right-0.5 rotate-12 drop-shadow-[0_0_6px_rgba(251,191,36,0.9)]" })]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							"aria-label": "Demo Balance Card",
							className: "relative rounded-2xl p-[1.5px] bg-gradient-to-r from-indigo-500/70 via-fuchsia-500/80 to-indigo-500/70 shadow-[0_0_24px_rgba(168,85,247,0.28)]",
							children: [!reducedMotion && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								"aria-hidden": "true",
								className: "pointer-events-none absolute -inset-[1px] rounded-2xl bg-gradient-to-r from-cyan-400/20 via-fuchsia-500/35 to-purple-500/20 blur-sm animate-trade-aura"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative rounded-[15px] bg-gradient-to-r from-[#130c38]/95 via-[#1c104c]/95 to-[#120b34]/95 px-3 py-2.5 flex items-center justify-between gap-2 overflow-hidden",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2.5 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-12 h-12 rounded-full bg-gradient-to-br from-fuchsia-600/35 via-purple-700/40 to-indigo-900/60 border border-fuchsia-400/45 shadow-[0_0_16px_rgba(217,70,239,0.35)] flex items-center justify-center shrink-0",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PurpleWalletCoinsSvg, { className: `w-10 h-10 ${reducedMotion ? "" : "animate-trade-float-icon"}` })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[11px] font-semibold text-slate-200/95",
													children: "Demo Balance"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														light();
														setTradingState((prev) => ({
															...prev,
															hideBalance: !prev.hideBalance
														}));
													},
													"aria-label": tradingState.hideBalance ? "Show balance" : "Hide balance",
													className: "text-slate-300 hover:text-white transition-colors",
													children: tradingState.hideBalance ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5" })
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[22px] leading-tight font-black tracking-tight text-amber-300 drop-shadow-[0_2px_10px_rgba(251,191,36,0.35)]",
												children: tradingState.hideBalance ? "Rs ••••••" : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
													"Rs",
													" ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatedNumber, {
														value: tradingState.demoBalancePkr,
														decimals: 2,
														reducedMotion
													})
												] })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex items-center gap-1 text-[11px] font-bold",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: pnlStats.netPnlPkr > 0 ? "text-emerald-400" : pnlStats.netPnlPkr < 0 ? "text-rose-400" : "text-emerald-400/90",
													children: [
														pnlStats.netPnlPkr < 0 ? "▼" : "▲",
														" ",
														pnlStats.netPnlPkr > 0 ? "+" : pnlStats.netPnlPkr < 0 ? "-" : "+",
														"Rs ",
														formatPkrAmount(Math.abs(pnlStats.netPnlPkr)),
														" (",
														pnlStats.netPnlPkr >= 0 ? "+" : "",
														pnlStats.netPnlPercent.toFixed(2),
														"%)"
													]
												})
											})
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.button, {
									type: "button",
									whileTap: reducedMotion ? void 0 : { scale: .94 },
									onClick: () => {
										light();
										soundService.playClick();
										setShowDepositSheet(true);
									},
									className: "relative overflow-hidden shrink-0 px-3.5 py-2 rounded-full bg-gradient-to-b from-[#fde047] via-[#f59e0b] to-[#d97706] border border-[#fef08a]/80 shadow-[0_0_16px_rgba(245,158,11,0.55),inset_0_1px_1px_rgba(255,255,255,0.65)] text-[#2a1700] font-black text-[13px] flex items-center gap-1.5",
									children: [
										!reducedMotion && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											className: "pointer-events-none absolute inset-y-0 w-10 bg-white/50 blur-[1px] animate-trade-sheen"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "relative w-4 h-4 rounded-full bg-[#2a1700] text-[#fde047] flex items-center justify-center font-black text-xs leading-none",
											children: "+"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "relative",
											children: "Deposit"
										})
									]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							"aria-label": "Market Pairs",
							className: "grid grid-cols-5 gap-1.5",
							children: [primaryStripAssets.map((asset) => {
								const isSelected = selectedSymbol === asset.symbol;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.button, {
									type: "button",
									whileTap: reducedMotion ? void 0 : { scale: .95 },
									onClick: () => {
										light();
										soundService.playClick();
										setSelectedSymbol(asset.symbol);
									},
									className: `relative rounded-xl px-1 py-2 flex flex-col items-center justify-between gap-1 transition-all duration-200 ${isSelected ? "bg-gradient-to-b from-[#3d1766]/95 to-[#1f0d42]/95 border-[1.5px] border-[#f43f97] shadow-[0_0_14px_rgba(244,63,151,0.55)]" : "bg-[#0e0b2e]/90 border border-indigo-400/25 hover:border-indigo-300/45"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AssetMiniBadge, { symbol: asset.symbol }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10.5px] font-bold text-white tracking-tight truncate w-full text-center",
											children: asset.symbol
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[11px] font-black text-[#00e676]",
											children: [asset.payoutPercent, "%"]
										})
									]
								}, asset.symbol);
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.button, {
								type: "button",
								whileTap: reducedMotion ? void 0 : { scale: .95 },
								onClick: () => {
									light();
									soundService.playClick();
									setShowMoreMarkets(true);
								},
								className: `relative rounded-xl px-1 py-2 flex flex-col items-center justify-center gap-1.5 transition-all duration-200 ${!activeAssetMeta.isPrimaryStrip ? "bg-gradient-to-b from-[#3d1766]/95 to-[#1f0d42]/95 border-[1.5px] border-[#f43f97] shadow-[0_0_14px_rgba(244,63,151,0.55)]" : "bg-[#0e0b2e]/90 border border-indigo-400/25 hover:border-indigo-300/45"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-1 py-0.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-indigo-300/80" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-indigo-300/80" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-indigo-300/80" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-indigo-300/80" })
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[11px] font-bold text-white flex items-center gap-0.5",
									children: ["More ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-3 h-3" })]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "flex items-center justify-between gap-2 px-0.5 relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 font-bold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "relative flex w-2.5 h-2.5 items-center justify-center",
											children: [market?.source !== "unavailable" && !reducedMotion && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-0 rounded-full bg-emerald-400 animate-trade-live-sonar" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `relative w-2 h-2 rounded-full ${market?.source === "unavailable" ? "bg-rose-500" : market?.source === "cached" ? "bg-amber-400" : "bg-[#00e676]"}` })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-white",
											children: market?.source === "unavailable" ? "Offline" : market?.source === "cached" ? "Snapshot" : "Live"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-indigo-400/40",
										children: "|"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1 text-slate-200 font-semibold tabular-nums",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3.5 h-3.5 text-indigo-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: countdownText })]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5 relative",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.button, {
										type: "button",
										whileTap: reducedMotion ? void 0 : { scale: .95 },
										onClick: () => {
											light();
											setShowIntervalPicker((v) => !v);
										},
										"aria-label": "Chart candle timeframe",
										className: "h-7 px-3 rounded-lg bg-[#16123d] border border-indigo-400/35 text-xs font-bold text-white flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: interval }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "w-3.5 h-3.5 text-slate-300" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.button, {
										type: "button",
										whileTap: reducedMotion ? void 0 : { scale: .95 },
										onClick: () => {
											light();
											setShowMaLine((v) => !v);
										},
										"aria-label": "Toggle moving average indicator",
										title: showMaLine ? "Hide Moving Average Curve" : "Show Moving Average Curve",
										className: `h-7 w-8 rounded-lg border flex items-center justify-center transition-colors ${showMaLine ? "bg-[#1f1654] border-fuchsia-400/55 text-fuchsia-300" : "bg-[#16123d] border-indigo-400/30 text-slate-300"}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartCandlestick, { className: "w-4 h-4" })
									}),
									showIntervalPicker && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "absolute right-0 top-8 z-30 w-24 rounded-xl bg-[#140f3b] border border-fuchsia-400/40 shadow-2xl p-1 space-y-0.5",
										children: INTERVAL_OPTIONS.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setIntervalValue(opt);
												setShowIntervalPicker(false);
											},
											className: `w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-bold ${interval === opt ? "bg-fuchsia-600/35 text-white" : "text-slate-300 hover:bg-white/10"}`,
											children: opt
										}, opt))
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
							"aria-label": "Candlestick Chart",
							className: "relative rounded-2xl p-[1px] bg-gradient-to-b from-indigo-400/45 via-purple-500/35 to-indigo-500/45 shadow-[0_0_24px_rgba(37,99,235,0.22)]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative h-[202px] rounded-[15px] bg-[#060623] overflow-hidden flex",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative flex-1 h-full overflow-hidden",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
											viewBox: "0 0 284 196",
											preserveAspectRatio: "none",
											className: "absolute inset-0 w-full h-full pointer-events-none",
											"aria-hidden": "true",
											children: [
												[
													40,
													82,
													124,
													166,
													208,
													250
												].map((gx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
													x1: gx,
													y1: "0",
													x2: gx,
													y2: "196",
													stroke: "#1e295e",
													strokeWidth: "0.6",
													opacity: "0.48"
												}, `vx-${gx}`)),
												[
													36,
													72,
													108,
													144,
													180
												].map((gy) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
													x1: "0",
													y1: gy,
													x2: "284",
													y2: gy,
													stroke: "#1e295e",
													strokeWidth: "0.6",
													opacity: "0.48"
												}, `hz-${gy}`)),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
													fill: "#2d4fa8",
													opacity: "0.42",
													transform: "translate(22, 46) scale(0.95)",
													children: WORLD_MAP_DOTS.map(([dx, dy], idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
														cx: dx,
														cy: dy,
														r: "1.45"
													}, idx))
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												light();
												setShowMoreMarkets(true);
											},
											className: "absolute top-2 left-2 z-10 h-7 px-2.5 rounded-full bg-[#121036]/90 border border-indigo-400/35 backdrop-blur-xs flex items-center gap-1.5 text-xs font-bold text-white hover:border-fuchsia-400/60 transition-colors",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AssetMiniBadge, {
													symbol: selectedSymbol,
													size: "sm"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: selectedSymbol }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "w-3.5 h-3.5 text-slate-300" })
											]
										}),
										chartGeometry ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
											viewBox: `0 0 ${chartGeometry.svgW} ${chartGeometry.svgH}`,
											preserveAspectRatio: "none",
											className: "relative z-[2] w-full h-full",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("filter", {
													id: "je-ma-glow",
													x: "-10%",
													y: "-10%",
													width: "120%",
													height: "120%",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("feGaussianBlur", {
														stdDeviation: "2.2",
														result: "blur"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("feMerge", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("feMergeNode", { in: "blur" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("feMergeNode", { in: "SourceGraphic" })] })]
												}) }),
												activeOpenTrade && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
													x1: "0",
													y1: chartGeometry.priceToY(activeOpenTrade.entryPrice),
													x2: chartGeometry.svgW,
													y2: chartGeometry.priceToY(activeOpenTrade.entryPrice),
													stroke: activeOpenTrade.direction === "up" ? "#00e676" : "#ff2e55",
													strokeWidth: "1.2",
													strokeDasharray: "4 3",
													opacity: "0.88"
												}),
												showMaLine && chartGeometry.maPath && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
													d: chartGeometry.maPath,
													fill: "none",
													stroke: "#d946ef",
													strokeWidth: "1.8",
													strokeLinecap: "round",
													filter: "url(#je-ma-glow)",
													opacity: "0.92"
												}),
												chartGeometry.candleShapes.map((c, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
													x1: c.xCenter,
													y1: c.yHigh,
													x2: c.xCenter,
													y2: c.yLow,
													stroke: c.isUp ? "#00e676" : "#ff2e55",
													strokeWidth: "1.2"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
													x: c.bodyX,
													y: c.bodyTop,
													width: c.bodyWidth,
													height: c.bodyHeight,
													rx: "0.9",
													fill: c.isUp ? "#00e676" : "#ff2e55"
												})] }, idx))
											]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative z-[2] w-full h-full flex flex-col items-center justify-center px-4 text-center gap-2",
											children: [
												loadingMarket ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-6 h-6 text-fuchsia-400 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, { className: "w-6 h-6 text-rose-400" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] font-semibold text-slate-300 max-w-[210px]",
													children: loadingMarket ? `Loading live ${selectedSymbol} market candles...` : market?.notice || "Live market feed unavailable right now."
												}),
												!loadingMarket && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => void refreshMarket(false),
													className: "px-3 py-1 rounded-lg bg-fuchsia-600/35 border border-fuchsia-400/50 text-[11px] font-bold text-white",
													children: "Retry Live Quote"
												})
											]
										}),
										chartGeometry && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "pointer-events-none absolute z-[3]",
											style: {
												left: `${chartGeometry.latestShape.xCenter / chartGeometry.svgW * 100}%`,
												top: `${chartGeometry.latestShape.yClose / chartGeometry.svgH * 100}%`,
												transform: "translate(-50%, -50%)"
											},
											children: [!reducedMotion && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `absolute -inset-2 rounded-full animate-trade-live-sonar ${chartGeometry.latestShape.isUp ? "bg-[#00e676]/55" : "bg-[#ff2e55]/55"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `relative block w-2.5 h-2.5 rounded-full border border-white ${chartGeometry.latestShape.isUp ? "bg-[#00e676] shadow-[0_0_10px_#00e676]" : "bg-[#ff2e55] shadow-[0_0_10px_#ff2e55]"}` })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: activeOpenTrade && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
											initial: reducedMotion ? false : {
												opacity: 0,
												y: -6
											},
											animate: {
												opacity: 1,
												y: 0
											},
											exit: reducedMotion ? void 0 : {
												opacity: 0,
												y: -6
											},
											className: `absolute bottom-2 left-2 z-10 px-2.5 py-1 rounded-lg text-[10px] font-black border backdrop-blur-md flex items-center gap-1.5 ${activeOpenTrade.direction === "up" ? "bg-emerald-950/85 border-emerald-400/60 text-emerald-200" : "bg-rose-950/85 border-rose-400/60 text-rose-200"}`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: activeOpenTrade.direction === "up" ? "▲ UP" : "▼ DOWN" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Rs ", activeOpenTrade.stakePkr] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "tabular-nums text-white",
													children: countdownText.slice(-5)
												})
											]
										}) })
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "relative w-[62px] shrink-0 border-l border-indigo-400/20 bg-[#070728]/80 text-[10.5px] font-semibold text-slate-300 tabular-nums",
									children: chartGeometry ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [chartGeometry.yTicks.map((tick, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "absolute right-1.5 -translate-y-1/2",
										style: { top: `${tick.yPercent}%` },
										children: tick.label
									}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "absolute left-0.5 right-0.5 -translate-y-1/2 px-1 py-0.5 rounded bg-[#00d959] text-white font-black text-[10.5px] text-center shadow-[0_0_10px_rgba(0,217,89,0.75)] transition-all duration-300",
										style: { top: `${chartGeometry.currentPriceYPercent}%` },
										children: formatChartAxisPrice(chartGeometry.currentPrice)
									})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-full flex items-center justify-center text-slate-500",
										children: "--"
									})
								})]
							})
						}),
						market?.notice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "px-2.5 py-1 rounded-lg bg-[#14103a]/90 border border-indigo-400/30 text-[10.5px] text-indigo-200 flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: market.notice
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => void refreshMarket(false),
								className: "text-fuchsia-300 font-bold shrink-0",
								children: "Refresh"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
							"aria-label": "Trade Controls",
							className: "rounded-2xl p-[1px] bg-gradient-to-r from-indigo-500/45 via-fuchsia-500/45 to-indigo-500/45",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-[15px] bg-gradient-to-b from-[#130e3b]/95 to-[#0c0829]/95 p-2.5 grid grid-cols-12 gap-2.5 items-stretch",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "col-span-7 flex flex-col justify-between gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 text-[11.5px] font-bold text-slate-200",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-4 h-4 rounded-full bg-fuchsia-500/25 border border-fuchsia-400/50 text-[10px] flex items-center justify-center text-fuchsia-300",
												children: "₨"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Investment Amount" })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center rounded-xl bg-[#07051c] border border-indigo-400/35 p-0.5 gap-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.button, {
													type: "button",
													whileTap: reducedMotion ? void 0 : { scale: .9 },
													onClick: () => handleAdjustStake(-50),
													disabled: stakePkr <= 50,
													"aria-label": "Decrease amount",
													className: "w-8 h-8 rounded-lg bg-[#271b5e] hover:bg-[#34247a] disabled:opacity-45 border border-indigo-400/35 flex items-center justify-center text-white transition-colors",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "w-3.5 h-3.5" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex-1 text-center font-black text-[15px] text-white tabular-nums",
													children: ["Rs ", stakePkr]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.button, {
													type: "button",
													whileTap: reducedMotion ? void 0 : { scale: .9 },
													onClick: () => handleAdjustStake(50),
													"aria-label": "Increase amount",
													className: "w-8 h-8 rounded-lg bg-gradient-to-b from-[#7c3aed] to-[#5b21b6] border border-fuchsia-400/55 shadow-[0_0_10px_rgba(168,85,247,0.45)] flex items-center justify-center text-white",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" })
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-4 gap-1",
											children: DEMO_QUICK_AMOUNTS_PKR.map((amt) => {
												const active = stakePkr === amt;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.button, {
													type: "button",
													whileTap: reducedMotion ? void 0 : { scale: .93 },
													onClick: () => {
														light();
														soundService.playClick();
														setStakePkr(amt);
													},
													className: `py-1 rounded-lg text-[10px] font-bold transition-all ${active ? "bg-[#351666] border border-fuchsia-400 text-white shadow-[0_0_10px_rgba(217,70,239,0.55)]" : "bg-[#120e36] border border-indigo-400/25 text-slate-300 hover:text-white"}`,
													children: ["Rs ", amt]
												}, amt);
											})
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "col-span-5 border-l border-indigo-400/20 pl-2.5 flex flex-col justify-between gap-1.5 relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1 text-[11.5px] font-bold text-slate-200 mb-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3.5 h-3.5 text-indigo-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Time" })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.button, {
												type: "button",
												whileTap: reducedMotion ? void 0 : { scale: .96 },
												onClick: () => {
													light();
													setShowTimePicker((v) => !v);
												},
												"aria-label": "Select trade duration",
												className: "w-full h-8 px-2.5 rounded-xl bg-[#0b0726] border border-fuchsia-400/45 text-xs font-bold text-white flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: activeDurationLabel }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "w-3.5 h-3.5 text-slate-300" })]
											}),
											showTimePicker && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "absolute right-0 top-14 z-30 w-full rounded-xl bg-[#140f3b] border border-fuchsia-400/50 shadow-2xl p-1 space-y-0.5",
												children: DEMO_DURATION_OPTIONS.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														setDurationSeconds(opt.seconds);
														setShowTimePicker(false);
													},
													className: `w-full text-left px-2 py-1.5 rounded-lg text-[11px] font-bold ${durationSeconds === opt.seconds ? "bg-fuchsia-600/40 text-white" : "text-slate-300 hover:bg-white/10"}`,
													children: opt.label
												}, opt.seconds))
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative pr-7",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1 text-[10.5px] font-semibold text-slate-300",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Potential Payout" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														light();
														setShowPayoutInfo(true);
													},
													"aria-label": "Explain payout calculation and demo risk",
													className: "text-indigo-300 hover:text-white",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { className: "w-3 h-3" })
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-baseline gap-1 flex-wrap mt-0.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[15px] font-black text-[#00e676] tabular-nums",
													children: ["Rs ", formatPkrAmount(payoutBreakdown.totalReturnPkr)]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[10.5px] font-bold text-emerald-300",
													children: [
														"(+",
														payoutBreakdown.payoutPercent,
														"%)"
													]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													light();
													setShowPayoutInfo(true);
												},
												"aria-label": "Payout details",
												className: `absolute -right-1 -bottom-1 ${reducedMotion ? "" : "animate-trade-float-icon"}`,
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayoutGiftSvg, { className: "w-9 h-9 drop-shadow-[0_4px_10px_rgba(244,63,94,0.45)]" })
											})
										]
									})]
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							"aria-label": "Trade Direction Actions",
							className: "relative grid grid-cols-2 gap-3 pt-0.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.button, {
									type: "button",
									whileTap: reducedMotion ? void 0 : { scale: .96 },
									onClick: () => handlePlaceTrade("up"),
									className: "relative overflow-hidden rounded-2xl py-2.5 px-3 bg-gradient-to-b from-[#22e57b] via-[#00c853] to-[#057a3c] border border-[#6ee7b7]/80 shadow-[0_6px_22px_rgba(0,200,83,0.48),inset_0_1px_1px_rgba(255,255,255,0.55)] flex flex-col items-center justify-center text-white",
									children: [
										!reducedMotion && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											className: "pointer-events-none absolute inset-y-0 w-12 bg-white/35 blur-[2px] animate-trade-sheen"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "w-6 h-6 stroke-[2.8]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[22px] font-black tracking-wide leading-none",
												children: "UP"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "relative text-[10px] font-bold text-emerald-50/95 mt-1",
											children: "Will the price go up?"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									"aria-hidden": "true",
									className: "pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex items-center justify-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-12 h-12 rounded-full bg-amber-500/30 blur-md" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `absolute text-[24px] font-black italic tracking-tighter bg-gradient-to-b from-[#fffbeb] via-[#fbbf24] to-[#ea580c] bg-clip-text text-transparent drop-shadow-[0_0_10px_rgba(249,115,22,0.95)] ${reducedMotion ? "" : "animate-trade-vs-ember"}`,
										children: "VS"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.button, {
									type: "button",
									whileTap: reducedMotion ? void 0 : { scale: .96 },
									onClick: () => handlePlaceTrade("down"),
									className: "relative overflow-hidden rounded-2xl py-2.5 px-3 bg-gradient-to-b from-[#fb4d6a] via-[#ef1638] to-[#9b0d24] border border-[#fda4af]/80 shadow-[0_6px_22px_rgba(239,22,56,0.48),inset_0_1px_1px_rgba(255,255,255,0.5)] flex flex-col items-center justify-center text-white",
									children: [
										!reducedMotion && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											className: "pointer-events-none absolute inset-y-0 w-12 bg-white/30 blur-[2px] animate-trade-sheen-delayed"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "w-6 h-6 stroke-[2.8] rotate-90 scale-x-[-1]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[22px] font-black tracking-wide leading-none",
												children: "DOWN"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "relative text-[10px] font-bold text-rose-50/95 mt-1",
											children: "Will the price go down?"
										})
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: tradeFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
							initial: reducedMotion ? false : {
								opacity: 0,
								y: 6
							},
							animate: {
								opacity: 1,
								y: 0
							},
							exit: reducedMotion ? void 0 : {
								opacity: 0,
								y: -4
							},
							className: `px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 ${tradeFeedback.tone === "win" ? "bg-emerald-950/90 border-emerald-400/70 text-emerald-100" : tradeFeedback.tone === "loss" ? "bg-rose-950/90 border-rose-400/70 text-rose-100" : "bg-[#1a1347]/95 border-fuchsia-400/60 text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: tradeFeedback.message }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setTradeFeedback(null),
								className: "text-white/70 hover:text-white",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
							})]
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
							"aria-label": "Recent Trades",
							className: "rounded-2xl p-[1px] bg-gradient-to-r from-indigo-500/40 via-purple-500/35 to-indigo-500/40",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-[15px] bg-[#100b33]/95 px-3 py-2.5 space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-5 h-5 rounded-full bg-fuchsia-500/20 border border-fuchsia-400/45 flex items-center justify-center text-fuchsia-300",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "w-3 h-3" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[13px] font-bold text-white",
											children: "Recent Trades"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											light();
											setShowAllTradesModal(true);
										},
										className: "text-[11.5px] font-bold text-slate-200 hover:text-fuchsia-300 flex items-center gap-1 transition-colors",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "View All" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3 h-3" })]
									})]
								}), tradingState.openTrades.length === 0 && tradingState.tradeHistory.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-slate-300/85 py-1 text-center",
									children: "No demo trades placed yet — choose UP or DOWN above with virtual funds."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [tradingState.openTrades.slice(0, 1).map((trade) => {
										const secsLeft = Math.max(0, Math.ceil((trade.expiresAt - nowTickMs) / 1e3));
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: `flex items-center justify-between text-xs py-1 border-t border-indigo-400/15 ${reducedMotion ? "" : "animate-trade-row-slide"}`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5 min-w-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AssetMiniBadge, {
														symbol: trade.symbol,
														size: "sm"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-bold text-white truncate",
														children: trade.symbol
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `px-2.5 py-0.5 rounded-full text-[10.5px] font-black text-white ${trade.direction === "up" ? "bg-[#00c853]" : "bg-[#ef1638]"}`,
													children: trade.direction === "up" ? "Up" : "Down"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-bold text-slate-200 tabular-nums",
													children: ["Rs ", trade.stakePkr]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-black text-amber-300 tabular-nums",
													children: [
														"Live (",
														secsLeft,
														"s)"
													]
												})
											]
										}, trade.id);
									}), tradingState.tradeHistory.slice(0, 1).map((trade) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `flex items-center justify-between text-xs py-1 border-t border-indigo-400/15 ${reducedMotion ? "" : "animate-trade-row-slide"}`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5 min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AssetMiniBadge, {
													symbol: trade.symbol,
													size: "sm"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-bold text-white truncate",
													children: trade.symbol
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `px-2.5 py-0.5 rounded-full text-[10.5px] font-black text-white ${trade.direction === "up" ? "bg-[#00c853]" : "bg-[#ef1638]"}`,
												children: trade.direction === "up" ? "Up" : "Down"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-bold text-slate-200 tabular-nums",
												children: ["Rs ", trade.stakePkr]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `font-black tabular-nums ${trade.outcome === "win" ? "text-[#00e676]" : trade.outcome === "tie" ? "text-slate-300" : "text-rose-400"}`,
												children: trade.outcome === "win" ? `+Rs ${formatPkrAmount(trade.returnedPkr)}` : trade.outcome === "tie" ? `Rs ${formatPkrAmount(trade.stakePkr)}` : `-Rs ${formatPkrAmount(trade.stakePkr)}`
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10.5px] text-slate-400",
												children: formatRelativeTimeShort(trade.settledAt, nowTickMs)
											})
										]
									}, trade.id))]
								})]
							})
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				"aria-label": "Trading Bottom Navigation",
				className: "fixed bottom-0 left-0 right-0 z-30 bg-[#090624]/95 backdrop-blur-lg border-t border-indigo-400/25 shadow-[0_-8px_24px_rgba(4,2,18,0.85)]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-md mx-auto grid grid-cols-5 h-[62px]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								light();
								onCloseToHome();
							},
							className: "relative flex flex-col items-center justify-center gap-1 text-slate-300 hover:text-white transition-colors",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, { className: "w-5 h-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-semibold",
								children: "Home"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"aria-current": "page",
							className: "relative flex flex-col items-center justify-center gap-1 text-fuchsia-300",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute top-0 left-3 right-3 h-[3px] rounded-b-full bg-gradient-to-r from-fuchsia-500 via-pink-400 to-purple-500 shadow-[0_0_12px_#ec4899]" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-x-2 inset-y-1 rounded-xl bg-fuchsia-500/12 pointer-events-none" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "w-5 h-5 drop-shadow-[0_0_8px_rgba(232,121,249,0.8)]" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-black text-white",
									children: "Trade"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								light();
								onOpenRewards();
							},
							className: "relative flex flex-col items-center justify-center gap-1 text-slate-300 hover:text-white transition-colors",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-5 h-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-semibold",
								children: "Rewards"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								light();
								onOpenWallet();
							},
							className: "relative flex flex-col items-center justify-center gap-1 text-slate-300 hover:text-white transition-colors",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "w-5 h-5" }), walletDotActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-rose-500" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-semibold",
								children: "Wallet"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								light();
								onOpenSettings();
							},
							className: "relative flex flex-col items-center justify-center gap-1 text-slate-300 hover:text-white transition-colors",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "w-5 h-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-semibold",
								children: "Settings"
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: showMenuSheet && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
				initial: reducedMotion ? false : { opacity: 0 },
				animate: { opacity: 1 },
				exit: reducedMotion ? void 0 : { opacity: 0 },
				onClick: () => setShowMenuSheet(false),
				className: "fixed inset-0 z-40 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
					initial: reducedMotion ? false : {
						y: 24,
						opacity: 0
					},
					animate: {
						y: 0,
						opacity: 1
					},
					exit: reducedMotion ? void 0 : {
						y: 24,
						opacity: 0
					},
					onClick: (e) => e.stopPropagation(),
					className: "w-full max-w-md rounded-2xl bg-[#110c36] border border-fuchsia-400/40 p-4 space-y-3 shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoldCrownIcon, { className: "w-6 h-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-black text-white",
									children: "JoyEarn Demo Market Menu"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowMenuSheet(false),
								className: "w-7 h-7 rounded-full bg-white/10 flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-300 leading-relaxed",
							children: "Practice market prediction using real public cryptocurrency & FX spot feeds. Demo trades use virtual Rs credits only — completely separate from JoyPoints and never involve real-money deposits."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setShowMenuSheet(false);
									setShowDepositSheet(true);
								},
								className: "py-2.5 px-3 rounded-xl bg-amber-500/20 border border-amber-400/45 text-xs font-bold text-amber-200",
								children: "Reload Demo Balance"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setShowMenuSheet(false);
									setShowPayoutInfo(true);
								},
								className: "py-2.5 px-3 rounded-xl bg-fuchsia-500/20 border border-fuchsia-400/45 text-xs font-bold text-fuchsia-200",
								children: "Payout & Loss Rules"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onCloseToHome,
							className: "w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-black text-white",
							children: "Back to JoyEarn Reels Home"
						})
					]
				})
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: showDepositSheet && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
				initial: reducedMotion ? false : { opacity: 0 },
				animate: { opacity: 1 },
				exit: reducedMotion ? void 0 : { opacity: 0 },
				onClick: () => setShowDepositSheet(false),
				className: "fixed inset-0 z-40 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
					initial: reducedMotion ? false : {
						y: 24,
						opacity: 0
					},
					animate: {
						y: 0,
						opacity: 1
					},
					exit: reducedMotion ? void 0 : {
						y: 24,
						opacity: 0
					},
					onClick: (e) => e.stopPropagation(),
					className: "w-full max-w-md rounded-2xl bg-[#110c36] border border-amber-400/45 p-4 space-y-3 shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-5 h-5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-black text-white",
									children: "Free Demo Practice Funds"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowDepositSheet(false),
								className: "w-7 h-7 rounded-full bg-white/10 flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-300 leading-relaxed",
							children: "Per Google Play policy, JoyEarn does not accept real-money trading deposits or sell investment contracts. You can add virtual practice credits below at zero cost to test market timing risk-free."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 rounded-xl bg-[#090624] border border-indigo-400/30 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-slate-300",
								children: "Current Demo Balance"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-base font-black text-amber-300 tabular-nums",
								children: ["Rs ", formatPkrAmount(tradingState.demoBalancePkr)]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									success();
									setTradingState((prev) => reloadDemoFunds(prev, "top_up_1000"));
									setShowDepositSheet(false);
									showInlineFeedback("Added +Rs 1,000 free virtual demo funds.", "win");
								},
								className: "py-2.5 rounded-xl bg-gradient-to-b from-amber-400 to-amber-600 text-slate-950 font-black text-xs",
								children: "+ Add Rs 1,000 Demo"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									light();
									setTradingState((prev) => reloadDemoFunds(prev, "reset_1000"));
									setShowDepositSheet(false);
									showInlineFeedback("Demo Balance reset to Rs 1,000.", "info");
								},
								className: "py-2.5 rounded-xl bg-white/10 border border-white/15 text-white font-bold text-xs",
								children: "Reset to Rs 1,000"
							})]
						})
					]
				})
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: showMoreMarkets && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
				initial: reducedMotion ? false : { opacity: 0 },
				animate: { opacity: 1 },
				exit: reducedMotion ? void 0 : { opacity: 0 },
				onClick: () => setShowMoreMarkets(false),
				className: "fixed inset-0 z-40 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
					initial: reducedMotion ? false : {
						y: 24,
						opacity: 0
					},
					animate: {
						y: 0,
						opacity: 1
					},
					exit: reducedMotion ? void 0 : {
						y: 24,
						opacity: 0
					},
					onClick: (e) => e.stopPropagation(),
					className: "w-full max-w-md rounded-2xl bg-[#110c36] border border-fuchsia-400/45 p-4 space-y-2.5 shadow-2xl max-h-[75vh] overflow-y-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-black text-white",
							children: "Select Live Market Pair"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setShowMoreMarkets(false),
							className: "w-7 h-7 rounded-full bg-white/10 flex items-center justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 gap-2",
						children: TRADING_MARKET_ASSETS.map((asset) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								light();
								setSelectedSymbol(asset.symbol);
								setShowMoreMarkets(false);
							},
							className: `p-2.5 rounded-xl border flex items-center justify-between text-left transition-colors ${selectedSymbol === asset.symbol ? "bg-fuchsia-600/30 border-fuchsia-400" : "bg-[#090624] border-indigo-400/25 hover:border-indigo-400/50"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AssetMiniBadge, {
									symbol: asset.symbol,
									size: "sm"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-black text-white truncate",
										children: asset.symbol
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-slate-400 truncate",
										children: asset.name
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs font-black text-[#00e676] shrink-0",
								children: [asset.payoutPercent, "%"]
							})]
						}, asset.symbol))
					})]
				})
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: showPayoutInfo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
				initial: reducedMotion ? false : { opacity: 0 },
				animate: { opacity: 1 },
				exit: reducedMotion ? void 0 : { opacity: 0 },
				onClick: () => setShowPayoutInfo(false),
				className: "fixed inset-0 z-40 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
					initial: reducedMotion ? false : {
						y: 24,
						opacity: 0
					},
					animate: {
						y: 0,
						opacity: 1
					},
					exit: reducedMotion ? void 0 : {
						y: 24,
						opacity: 0
					},
					onClick: (e) => e.stopPropagation(),
					className: "w-full max-w-md rounded-2xl bg-[#110c36] border border-emerald-400/40 p-4 space-y-3 shadow-2xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-black text-white",
							children: "Payout Calculation & Risk Rules"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setShowPayoutInfo(false),
							className: "w-7 h-7 rounded-full bg-white/10 flex items-center justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 text-xs text-slate-200 leading-relaxed",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-emerald-300",
									children: "Correct Direction (Win):"
								}),
								" Your virtual Rs ",
								payoutBreakdown.stakePkr,
								" stake is returned plus",
								" ",
								payoutBreakdown.payoutPercent,
								"% (Rs ",
								formatPkrAmount(payoutBreakdown.profitPkr),
								") = ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["Rs ", formatPkrAmount(payoutBreakdown.totalReturnPkr)] }),
								"."
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-rose-300",
									children: "Wrong Direction (Loss Risk):"
								}),
								" If the live market closes opposite your prediction when the timer expires, 100% of the Rs",
								" ",
								payoutBreakdown.stakePkr,
								" virtual demo stake is forfeited."
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-slate-300",
									children: "Exact Tie:"
								}),
								" Original Rs",
								" ",
								payoutBreakdown.stakePkr,
								" virtual stake is refunded. Virtual Demo Balance cannot be cashed out and never alters JoyPoints."
							] })
						]
					})]
				})
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: showAllTradesModal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
				initial: reducedMotion ? false : { opacity: 0 },
				animate: { opacity: 1 },
				exit: reducedMotion ? void 0 : { opacity: 0 },
				onClick: () => setShowAllTradesModal(false),
				className: "fixed inset-0 z-40 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
					initial: reducedMotion ? false : {
						y: 24,
						opacity: 0
					},
					animate: {
						y: 0,
						opacity: 1
					},
					exit: reducedMotion ? void 0 : {
						y: 24,
						opacity: 0
					},
					onClick: (e) => e.stopPropagation(),
					className: "w-full max-w-md rounded-2xl bg-[#110c36] border border-indigo-400/45 p-4 space-y-3 shadow-2xl max-h-[75vh] flex flex-col",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-black text-white",
							children: "Demo Trade History"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setShowAllTradesModal(false),
							className: "w-7 h-7 rounded-full bg-white/10 flex items-center justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 overflow-y-auto space-y-2",
						children: tradingState.openTrades.length === 0 && tradingState.tradeHistory.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-300 text-center py-6",
							children: "No demo trades recorded yet."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [tradingState.openTrades.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-2.5 rounded-xl bg-[#090624] border border-amber-400/35 flex items-center justify-between text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AssetMiniBadge, {
									symbol: t.symbol,
									size: "sm"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-bold text-white",
									children: [
										t.symbol,
										" · ",
										t.direction.toUpperCase()
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-slate-400",
									children: ["Entry ", formatChartAxisPrice(t.entryPrice)]
								})] })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-right",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-black text-amber-300",
									children: ["Rs ", t.stakePkr]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-amber-200",
									children: [Math.max(0, Math.ceil((t.expiresAt - nowTickMs) / 1e3)), "s left"]
								})]
							})]
						}, t.id)), tradingState.tradeHistory.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-2.5 rounded-xl bg-[#090624] border border-indigo-400/20 flex items-center justify-between text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AssetMiniBadge, {
									symbol: t.symbol,
									size: "sm"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-bold text-white",
									children: [
										t.symbol,
										" · ",
										t.direction === "up" ? "Up" : "Down",
										" (Rs ",
										t.stakePkr,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-slate-400",
									children: [
										formatChartAxisPrice(t.entryPrice),
										" →",
										" ",
										formatChartAxisPrice(t.exitPrice),
										" ·",
										" ",
										formatRelativeTimeShort(t.settledAt, nowTickMs)
									]
								})] })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `font-black tabular-nums ${t.outcome === "win" ? "text-[#00e676]" : t.outcome === "tie" ? "text-slate-300" : "text-rose-400"}`,
								children: t.outcome === "win" ? `+Rs ${formatPkrAmount(t.returnedPkr)}` : t.outcome === "tie" ? `Rs ${formatPkrAmount(t.stakePkr)}` : `-Rs ${formatPkrAmount(t.stakePkr)}`
							})]
						}, t.id))] })
					})]
				})
			}) })
		]
	});
};
export { JoyEarnTradingView };

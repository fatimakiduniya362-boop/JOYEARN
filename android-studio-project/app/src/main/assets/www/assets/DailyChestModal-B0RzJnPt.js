import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { C as TriangleAlert, I as Sparkles, Mn as CirclePlay, et as RotateCcw } from "./vendor-ui-JvhZ-o4O.js";
import { t as hapticService } from "./haptics-CkedR46p.js";
import { en as adMobManager } from "./index-BC1qT_OT.js";
import { t as VirtualCurrencyDisclaimer } from "./VirtualCurrencyDisclaimer-CHUgQ37F.js";
import { n as getTodayDailyBonusReward } from "./data-videos-D0VzAOkh.js";
// src/components/DailyChestModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var DailyChestModal = ({ streak, onClaimDaily, claimedToday, onClose, userUid }) => {
	const [opened, setOpened] = (0, import_react.useState)(claimedToday);
	const [rewardWon, setRewardWon] = (0, import_react.useState)(null);
	const [adLoading, setAdLoading] = (0, import_react.useState)(false);
	const [adError, setAdError] = (0, import_react.useState)(null);
	const todayBonus = getTodayDailyBonusReward();
	const weeklyBonus = streak > 0 && streak % 7 === 0 ? 100 : 0;
	const previewPoints = todayBonus.basePoints + todayBonus.bonusPoints + streak * 5 + weeklyBonus;
	const seeds = [
		"Rose",
		"Sunflower",
		"Tulip",
		"Lavender",
		"Apple Tree"
	];
	const previewSeed = seeds[(streak + todayBonus.dayNumber) % seeds.length];
	const handleOpenChest = async () => {
		if (opened || claimedToday || adLoading) return;
		setAdError(null);
		setAdLoading(true);
		try {
			const adNonce = `daily_chest_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
			const outcome = await adMobManager.showNativeRewarded("daily_chest_reward", adNonce, {
				format: "rewarded",
				userUid: userUid || null,
				perkType: "daily_chest_unlock"
			});
			if (outcome.status !== "reward_earned" || !outcome.sdkVerified) {
				setAdError(outcome.message || "Rewarded ad was not completed. No points were awarded — tap Retry to try again.");
				return;
			}
			hapticService.heavy();
			setRewardWon({
				points: previewPoints,
				seed: previewSeed
			});
			setOpened(true);
			onClaimDaily(previewPoints, previewSeed);
		} finally {
			setAdLoading(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white rounded-3xl w-full max-w-sm p-5 text-center shadow-2xl border-4 border-amber-300 relative space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: onClose,
					disabled: adLoading,
					className: "absolute top-3 right-3 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 font-bold disabled:opacity-50",
					children: "✕"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 rounded-full text-amber-800 text-xs font-bold",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }),
								" Day ",
								streak,
								" Daily Streak"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-extrabold text-xl text-gray-900",
							children: "Daily Reward Chest"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-gray-500",
							children: [
								"Watch 1 short Rewarded Video Ad to unlock today’s non-cash gift (+",
								previewPoints,
								" XP & ",
								previewSeed,
								" Seed)."
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "py-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						onClick: () => {
							handleOpenChest();
						},
						className: `cursor-pointer transition-all duration-300 transform select-none ${!opened && !claimedToday ? "hover:scale-110 animate-bounce-subtle" : "scale-105"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-7xl block drop-shadow-md",
							children: opened || claimedToday ? "🎁✨" : "📦"
						})
					})
				}),
				adError && !opened && !claimedToday && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-rose-50 border border-rose-200 rounded-2xl p-3 text-left text-xs text-rose-800 flex items-start gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 text-rose-600 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: adError })]
				}),
				opened || claimedToday ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-300 rounded-2xl p-3.5 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-black text-emerald-800 uppercase tracking-wider block",
							children: "Today's Gift Unlocked!"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-lg font-black text-gray-900",
							children: [
								"+",
								rewardWon ? rewardWon.points : previewPoints,
								" Activity XP ⭐"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-emerald-700",
							children: [
								"+ 1x Fresh ",
								rewardWon ? rewardWon.seed : previewSeed,
								" Seed for your Virtual Garden 🌸"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[10px] text-gray-400 pt-1",
							children: [
								"Come back tomorrow for Day ",
								streak + 1,
								" rewards!"
							]
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						handleOpenChest();
					},
					disabled: adLoading,
					className: "w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold rounded-2xl shadow-lg tap-bounce text-sm flex items-center justify-center gap-2 disabled:opacity-60",
					children: adLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Waiting for AdMob Reward..." }) : adError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Retry Watch Ad & Open Chest" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CirclePlay, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Watch Ad & Open Chest!" })] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VirtualCurrencyDisclaimer, {
					variant: "badge",
					className: "rounded-2xl py-2 px-3 bg-slate-950 border border-amber-400/80 shadow-md"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-[10px] text-gray-400",
					children: "Non-gambling guarantee • Reward unlocks only after ad completes"
				})
			]
		})
	});
};
export { DailyChestModal };

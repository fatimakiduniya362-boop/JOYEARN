import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { Vn as Check, r as X } from "./vendor-ui-JvhZ-o4O.js";
import { nn as soundService, r as AdBannerSlot, tn as useHaptics } from "./index-B0yvYM2v.js";
// src/components/ShopMarketModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var ShopMarketModal = ({ isOpen, onClose, userPoints = 0, onPurchaseItem, seniorMode = false, userEmail = null, hasAdFree = false }) => {
	const [activeCategory, setActiveCategory] = (0, import_react.useState)("boosts");
	const [purchasedIds, setPurchasedIds] = (0, import_react.useState)([]);
	const [shopNotice, setShopNotice] = (0, import_react.useState)(null);
	const { success } = useHaptics();
	if (!isOpen) return null;
	const catalog = [
		{
			id: "shield_1",
			name: "Streak Freeze Shield",
			category: "boosts",
			cost: 150,
			icon: "🛡️",
			desc: "Protects your streak if you miss a 5-activity day"
		},
		{
			id: "boost_2x",
			name: "2x JoyPoints Booster (24h)",
			category: "boosts",
			cost: 300,
			icon: "⚡",
			desc: "Double points earned on all quizzes for 24 hours"
		},
		{
			id: "avatar_gold",
			name: "Golden Scholar Frame",
			category: "avatars",
			cost: 200,
			icon: "👑",
			desc: "Exclusive glowing gold border for your dashboard profile"
		},
		{
			id: "avatar_flame",
			name: "Streak Blaster Frame",
			category: "avatars",
			cost: 250,
			icon: "🔥",
			desc: "Fiery animated avatar ring celebrating long streaks"
		},
		{
			id: "badge_mentor",
			name: "Honorary Mentor Badge",
			category: "badges",
			cost: 180,
			icon: "🎓",
			desc: "Displays verified mentor badge in chat lounges"
		}
	];
	const handleBuy = (item) => {
		if (purchasedIds.includes(item.id)) return;
		if (userPoints < item.cost) {
			soundService.playWrong();
			setShopNotice(`You need ${item.cost} JoyPoints to purchase ${item.name}!`);
			setTimeout(() => setShopNotice(null), 3500);
			return;
		}
		soundService.playCoin();
		success();
		setPurchasedIds((prev) => [...prev, item.id]);
		setShopNotice(null);
		if (onPurchaseItem) onPurchaseItem(item.cost, item.name);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md bg-white rounded-3xl shadow-2xl border-2 border-amber-300 overflow-hidden flex flex-col max-h-[90vh]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 p-4 text-white flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-xl shadow-inner",
							children: "🛍️"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-black text-sm sm:text-base leading-tight",
							children: seniorMode ? "جوائے مارکیٹ اور شاپ" : "JoyMarket & Reward Shop"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[11px] text-amber-100 font-bold flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Balance:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-extrabold text-white",
								children: [userPoints.toLocaleString(), " JoyPoints"]
							})]
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: onClose,
						className: "w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center bg-slate-100 p-1.5 border-b border-slate-200 text-xs font-black",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setActiveCategory("boosts"),
							className: `flex-1 py-1.5 rounded-xl transition-all ${activeCategory === "boosts" ? "bg-white text-amber-900 shadow-xs" : "text-slate-500"}`,
							children: "Streak Boosters"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setActiveCategory("avatars"),
							className: `flex-1 py-1.5 rounded-xl transition-all ${activeCategory === "avatars" ? "bg-white text-amber-900 shadow-xs" : "text-slate-500"}`,
							children: "Avatar Frames"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setActiveCategory("badges"),
							className: `flex-1 py-1.5 rounded-xl transition-all ${activeCategory === "badges" ? "bg-white text-amber-900 shadow-xs" : "text-slate-500"}`,
							children: "Badges"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 overflow-y-auto space-y-3 flex-1",
					children: [
						shopNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-2.5 bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl text-xs font-bold flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: shopNotice }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShopNotice(null),
								className: "font-black text-amber-700",
								children: "✕"
							})]
						}),
						catalog.filter((item) => item.category === activeCategory).map((item) => {
							const isOwned = purchasedIds.includes(item.id);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3 hover:border-amber-300 transition-colors",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-2xl shadow-xs",
										children: item.icon
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "font-extrabold text-xs text-slate-900",
											children: item.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-slate-500 leading-snug",
											children: item.desc
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[11px] font-black text-amber-700 mt-0.5",
											children: [
												"⭐ ",
												item.cost,
												" JoyPoints"
											]
										})
									] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => handleBuy(item),
									disabled: isOwned,
									className: `px-3 py-2 rounded-xl text-xs font-black transition-all shrink-0 ${isOwned ? "bg-emerald-100 text-emerald-800" : userPoints >= item.cost ? "bg-amber-500 hover:bg-amber-600 text-white shadow-xs tap-bounce" : "bg-slate-200 text-slate-500 cursor-not-allowed"}`,
									children: isOwned ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Owned" })]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Redeem" })
								})]
							}, item.id);
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "pt-1",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdBannerSlot, {
								placement: "rewards",
								variant: "native_card",
								userEmail,
								hasAdFree,
								seniorMode
							})
						})
					]
				})
			]
		})
	});
};
export { ShopMarketModal };

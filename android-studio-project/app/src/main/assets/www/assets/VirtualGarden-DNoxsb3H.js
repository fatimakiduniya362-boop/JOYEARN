import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { dn as Droplet, it as Plus, j as Sun } from "./vendor-ui-JvhZ-o4O.js";
import { t as recordDailyFeatureActivity } from "./index-BC1qT_OT.js";
// src/components/VirtualGarden.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var AVAILABLE_SEEDS = [
	{
		type: "Rose",
		emoji: "🌹"
	},
	{
		type: "Sunflower",
		emoji: "🌻"
	},
	{
		type: "Tulip",
		emoji: "🌷"
	},
	{
		type: "Lavender",
		emoji: "🪻"
	},
	{
		type: "Apple Tree",
		emoji: "🌳"
	}
];
var VirtualGarden = ({ onClose, seniorMode, uid = "local" }) => {
	const [plots, setPlots] = (0, import_react.useState)([
		{
			id: 1,
			seedType: "Sunflower",
			emoji: "🌻",
			growthStage: 2,
			waterCount: 3,
			unlockedAt: "2 days ago"
		},
		{
			id: 2,
			seedType: "Rose",
			emoji: "🌹",
			growthStage: 2,
			waterCount: 4,
			unlockedAt: "Yesterday"
		},
		{
			id: 3,
			seedType: "Tulip",
			emoji: "🌷",
			growthStage: 1,
			waterCount: 1,
			unlockedAt: "Today"
		},
		{
			id: 4,
			seedType: "Lavender",
			emoji: "🪻",
			growthStage: 0,
			waterCount: 0,
			unlockedAt: "Just now"
		}
	]);
	const [waterCan, setWaterCan] = (0, import_react.useState)(5);
	const [showSeedPicker, setShowSeedPicker] = (0, import_react.useState)(false);
	const waterPlant = (id) => {
		if (waterCan <= 0) return;
		setPlots((prev) => prev.map((plant) => {
			if (plant.id === id) {
				const nextStage = Math.min(2, plant.growthStage + (plant.waterCount >= 1 ? 1 : 0));
				return {
					...plant,
					waterCount: plant.waterCount + 1,
					growthStage: nextStage
				};
			}
			return plant;
		}));
		setWaterCan((w) => Math.max(0, w - 1));
		recordDailyFeatureActivity(uid, "feature_garden_care");
	};
	const plantNewSeed = (seedType) => {
		if (plots.length >= 8) return;
		const newPlant = {
			id: Date.now(),
			seedType,
			emoji: {
				Rose: "🌹",
				Sunflower: "🌻",
				Tulip: "🌷",
				Lavender: "🪻",
				"Apple Tree": "🌳"
			}[seedType] || "🌱",
			growthStage: 0,
			waterCount: 0,
			unlockedAt: "Just now"
		};
		setPlots([...plots, newPlant]);
		setShowSeedPicker(false);
		recordDailyFeatureActivity(uid, "feature_garden_care");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white rounded-3xl w-full max-w-md max-h-[92vh] flex flex-col shadow-2xl overflow-hidden border-4 border-emerald-300 animate-arcade-screen-in",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-gradient-to-r from-emerald-500 via-teal-500 to-green-600 p-4 text-white flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-3xl",
							children: "🌸"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: `font-bold flex items-center gap-1.5 ${seniorMode ? "text-2xl" : "text-lg"}`,
							children: "Joy Virtual Garden"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-emerald-100",
							children: "Cosmetic haven • Relax & grow flowers"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: onClose,
						className: "w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white font-bold",
						children: "✕"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative bg-gradient-to-b from-sky-200 via-emerald-100 to-emerald-300 p-4 min-h-[170px] border-b-2 border-emerald-300 overflow-hidden flex flex-col justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between items-start",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-2xl animate-float",
								children: "🌈 ☁️"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs bg-white/80 backdrop-blur-sm px-2.5 py-1 rounded-full text-emerald-800 font-bold shadow-sm flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sun, { className: "w-3.5 h-3.5 text-amber-500 animate-spin" }), " Sunny Bloom"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-2xl animate-float delay-1000",
								children: "☁️ 🎈 🐥"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-around items-end text-3xl",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "animate-bounce",
								children: "🦋"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-4xl",
								children: "🏡"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "animate-pulse",
								children: "🐝"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-3xl",
								children: "🌉"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-3xl",
								children: "🌳"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-2xl",
								children: "🚗"
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-emerald-50 px-4 py-2.5 border-b border-emerald-200 flex items-center justify-between text-xs text-emerald-900",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 font-bold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Droplet, { className: "w-4 h-4 text-cyan-600 fill-cyan-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Water Can: ",
							waterCan,
							" drops"
						] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setWaterCan(5),
						className: "px-2 py-0.5 bg-cyan-100 hover:bg-cyan-200 text-cyan-800 rounded-md font-semibold text-[11px]",
						children: "Refill Stream 🌊"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-4 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "font-bold text-gray-800 text-sm",
								children: [
									"Your Flower Bed (",
									plots.length,
									"/8 Plots)"
								]
							}), plots.length < 8 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setShowSeedPicker(true),
								className: "px-2.5 py-1 bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center gap-1 tap-bounce",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }), " Plant Seed"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 gap-3",
							children: plots.map((plant) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-gradient-to-b from-white to-emerald-50/50 border-2 border-emerald-200 rounded-2xl p-3 shadow-sm flex flex-col items-center justify-between relative",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-gray-400 self-start",
										children: plant.unlockedAt
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "my-2 text-center",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-4xl animate-game-tile-pop",
												children: plant.growthStage === 0 ? "🌱" : plant.growthStage === 1 ? "🌿" : plant.emoji
											}, `${plant.id}_${plant.waterCount}`),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-bold text-gray-800 mt-1",
												children: plant.seedType
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[10px] text-emerald-600 font-medium",
												children: plant.growthStage === 0 ? "Just Sprouting" : plant.growthStage === 1 ? "Budding Strong" : "Full Bloom! 🌸"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => waterPlant(plant.id),
										disabled: plant.growthStage >= 2 || waterCan <= 0,
										className: `w-full py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all ${plant.growthStage >= 2 ? "bg-emerald-100 text-emerald-800" : waterCan > 0 ? "bg-cyan-500 hover:bg-cyan-600 text-white tap-bounce" : "bg-gray-200 text-gray-400"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Droplet, { className: "w-3.5 h-3.5" }), plant.growthStage >= 2 ? "Blooming" : "Water Plot"]
									})
								]
							}, plant.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 bg-amber-50 border border-amber-200 rounded-2xl text-[11px] text-amber-900 space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-bold flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🏡" }), " Safe Cosmetic Decor"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Your virtual garden is a peaceful hobby area that unlocks with daily check-ins and brings smiles to all ages." })]
						})
					]
				}),
				showSeedPicker && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute inset-0 bg-black/70 z-50 flex items-center justify-center p-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white rounded-3xl p-4 w-full max-w-xs space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "font-bold text-gray-900 text-sm",
								children: "Select a Seed to Plant"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setShowSeedPicker(false),
								className: "text-gray-400 hover:text-gray-600 text-lg",
								children: "✕"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 gap-2",
							children: AVAILABLE_SEEDS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => plantNewSeed(s.type),
								className: "p-3 border border-emerald-200 rounded-2xl hover:bg-emerald-50 text-center tap-bounce",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-3xl",
									children: s.emoji
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs font-bold text-gray-800 mt-1",
									children: s.type
								})]
							}, s.type))
						})]
					})
				})
			]
		})
	});
};
export { VirtualGarden };

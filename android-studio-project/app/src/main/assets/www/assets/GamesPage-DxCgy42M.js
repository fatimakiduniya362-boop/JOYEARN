import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { I as Sparkles, M as Star, Nn as CircleCheck, Nt as LoaderCircle, S as Trophy, at as Play, it as Plus, r as X } from "./vendor-ui-JvhZ-o4O.js";
import { nn as soundService, r as AdBannerSlot } from "./index-BRvrukrX.js";
// src/components/GameArcadeArtwork.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var GameArcadeArtwork = ({ gameId, reducedMotion = false }) => {
	const floatCls = !reducedMotion ? "animate-arcade-art-float" : "";
	switch (gameId) {
		case "treasure_maze": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full h-full overflow-hidden bg-[#1e0b4e]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: "/assets/aistudio/Treasure_Maze_Escape_Game_Menu_1bf18499.png",
					alt: "Treasure Maze Escape",
					className: `w-full h-full object-cover object-[28%_18%] scale-[1.12] ${floatCls}`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-[#1b0848]/35 to-[#16063d]/90" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#120434]/95 to-transparent" })
			]
		});
		case "car_racing": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full h-full overflow-hidden bg-[#1e0b4e]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: "/assets/aistudio/JoyEarn_Coastal_Nitro_Race_dc42beef.png",
					alt: "JoyEarn Car Racing",
					className: `w-full h-full object-cover object-center scale-[1.08] ${floatCls}`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-[#1b0848]/30 to-[#16063d]/88" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#120434]/95 to-transparent" })
			]
		});
		case "candy_ball_rush": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full h-full overflow-hidden bg-[#2b0f6e]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: "/assets/aistudio/Joy_Earn__Candy_Ball_Rush_14523846.png",
					alt: "Candy Ball Rush 3D",
					className: `w-full h-full object-cover object-center scale-[1.06] ${floatCls}`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-[#1b0848]/25 to-[#16063d]/82" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#120434]/92 to-transparent" })
			]
		});
		case "block_blast": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full h-full overflow-hidden bg-gradient-to-br from-[#2a0c8e] via-[#1c1178] to-[#0a1e6c]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 240 160",
				className: "w-full h-full",
				preserveAspectRatio: "xMidYMid slice",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", {
							id: "bbGlow",
							cx: "35%",
							cy: "45%",
							r: "60%",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "0%",
								stopColor: "#818cf8",
								stopOpacity: "0.65"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "100%",
								stopColor: "#0b1548",
								stopOpacity: "0"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
							id: "blkRed",
							x1: "0",
							y1: "0",
							x2: "0",
							y2: "1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "0%",
								stopColor: "#ff6b6b"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "100%",
								stopColor: "#c81e1e"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
							id: "blkCyan",
							x1: "0",
							y1: "0",
							x2: "0",
							y2: "1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "0%",
								stopColor: "#38bdf8"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "100%",
								stopColor: "#0284c7"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
							id: "blkGold",
							x1: "0",
							y1: "0",
							x2: "0",
							y2: "1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "0%",
								stopColor: "#fde047"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "100%",
								stopColor: "#ea580c"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
							id: "blkGreen",
							x1: "0",
							y1: "0",
							x2: "0",
							y2: "1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "0%",
								stopColor: "#4ade80"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "100%",
								stopColor: "#16a34a"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
							id: "blkPurple",
							x1: "0",
							y1: "0",
							x2: "0",
							y2: "1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "0%",
								stopColor: "#e879f9"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "100%",
								stopColor: "#7e22ce"
							})]
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						width: "240",
						height: "160",
						fill: "url(#bbGlow)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "24",
						cy: "22",
						r: "2",
						fill: "#fef08a",
						opacity: "0.85"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "110",
						cy: "18",
						r: "1.6",
						fill: "#93c5fd",
						opacity: "0.8"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "188",
						cy: "24",
						r: "2.2",
						fill: "#f9a8d4",
						opacity: "0.7"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M0 140 Q32 120 55 160 L0 160 Z",
						fill: "#15803d",
						opacity: "0.85"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M240 132 Q205 112 182 160 L240 160 Z",
						fill: "#166534",
						opacity: "0.85"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						className: floatCls,
						transform: "translate(14, 24)",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "28",
								y: "4",
								width: "26",
								height: "26",
								rx: "5",
								fill: "url(#blkRed)",
								stroke: "#fecaca",
								strokeWidth: "1.4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "31",
								y: "7",
								width: "20",
								height: "7",
								rx: "3",
								fill: "#ffffff",
								opacity: "0.35"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "57",
								y: "4",
								width: "26",
								height: "26",
								rx: "5",
								fill: "url(#blkCyan)",
								stroke: "#bae6fd",
								strokeWidth: "1.4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "60",
								y: "7",
								width: "20",
								height: "7",
								rx: "3",
								fill: "#ffffff",
								opacity: "0.35"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "0",
								y: "33",
								width: "26",
								height: "26",
								rx: "5",
								fill: "url(#blkPurple)",
								stroke: "#f5d0fe",
								strokeWidth: "1.4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "3",
								y: "36",
								width: "20",
								height: "7",
								rx: "3",
								fill: "#ffffff",
								opacity: "0.35"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "28",
								y: "33",
								width: "26",
								height: "26",
								rx: "5",
								fill: "url(#blkRed)",
								stroke: "#fecaca",
								strokeWidth: "1.4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "31",
								y: "36",
								width: "20",
								height: "7",
								rx: "3",
								fill: "#ffffff",
								opacity: "0.35"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "57",
								y: "33",
								width: "26",
								height: "26",
								rx: "5",
								fill: "url(#blkGold)",
								stroke: "#fef08a",
								strokeWidth: "1.4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "60",
								y: "36",
								width: "20",
								height: "7",
								rx: "3",
								fill: "#ffffff",
								opacity: "0.35"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "86",
								y: "33",
								width: "26",
								height: "26",
								rx: "5",
								fill: "url(#blkGreen)",
								stroke: "#bbf7d0",
								strokeWidth: "1.4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "89",
								y: "36",
								width: "20",
								height: "7",
								rx: "3",
								fill: "#ffffff",
								opacity: "0.35"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "0",
								y: "62",
								width: "26",
								height: "26",
								rx: "5",
								fill: "url(#blkCyan)",
								stroke: "#bae6fd",
								strokeWidth: "1.4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "28",
								y: "62",
								width: "26",
								height: "26",
								rx: "5",
								fill: "url(#blkCyan)",
								stroke: "#bae6fd",
								strokeWidth: "1.4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "57",
								y: "62",
								width: "26",
								height: "26",
								rx: "5",
								fill: "url(#blkGold)",
								stroke: "#fef08a",
								strokeWidth: "1.4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "86",
								y: "62",
								width: "26",
								height: "26",
								rx: "5",
								fill: "url(#blkPurple)",
								stroke: "#f5d0fe",
								strokeWidth: "1.4"
							})
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#0d104b]/80" })]
		});
		case "messy_room": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full h-full overflow-hidden bg-gradient-to-br from-[#6d28d9] via-[#9333ea] to-[#db2777]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 240 160",
				className: "w-full h-full",
				preserveAspectRatio: "xMidYMid slice",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", {
						id: "roomSun",
						cx: "30%",
						cy: "25%",
						r: "70%",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
							offset: "0%",
							stopColor: "#fde68a",
							stopOpacity: "0.65"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
							offset: "100%",
							stopColor: "#4c1d95",
							stopOpacity: "0"
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						width: "240",
						height: "160",
						fill: "url(#roomSun)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "8",
						y: "88",
						width: "114",
						height: "12",
						rx: "4",
						fill: "#92400e",
						stroke: "#f59e0b",
						strokeWidth: "1.2"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						className: floatCls,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "18",
								y: "52",
								width: "32",
								height: "34",
								rx: "5",
								fill: "#f43f5e",
								stroke: "#fecdd3",
								strokeWidth: "1.4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "31",
								y: "52",
								width: "6",
								height: "34",
								fill: "#fde047"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "18",
								y: "65",
								width: "32",
								height: "6",
								fill: "#fde047"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M62 66 h24 v14 a10 10 0 0 1 -24 0 z",
								fill: "#38bdf8",
								stroke: "#e0f2fe",
								strokeWidth: "1.5"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "90",
								cy: "73",
								r: "5",
								fill: "none",
								stroke: "#e0f2fe",
								strokeWidth: "2.2"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "52",
								cy: "120",
								r: "21",
								fill: "#fbbf24",
								stroke: "#fef3c7",
								strokeWidth: "1.6"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "38",
								cy: "103",
								r: "7",
								fill: "#f59e0b",
								stroke: "#fef3c7",
								strokeWidth: "1.2"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "66",
								cy: "103",
								r: "7",
								fill: "#f59e0b",
								stroke: "#fef3c7",
								strokeWidth: "1.2"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "46",
								cy: "117",
								r: "2.2",
								fill: "#451a03"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "58",
								cy: "117",
								r: "2.2",
								fill: "#451a03"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
								cx: "52",
								cy: "124",
								rx: "5",
								ry: "3.5",
								fill: "#fef3c7"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
								transform: "translate(80, 22) rotate(22)",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										cx: "20",
										cy: "20",
										r: "17",
										fill: "#bae6fd",
										fillOpacity: "0.4",
										stroke: "#fde047",
										strokeWidth: "4"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										d: "M13 13 Q20 8 27 14",
										stroke: "#ffffff",
										strokeWidth: "2.2",
										fill: "none",
										strokeLinecap: "round"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: "17",
										y: "37",
										width: "6",
										height: "22",
										rx: "3",
										fill: "#b45309",
										stroke: "#fde68a",
										strokeWidth: "1.2"
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "106",
						cy: "30",
						r: "3",
						fill: "#fef08a"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "22",
						cy: "34",
						r: "2.2",
						fill: "#fde68a"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-[#2e1065]/85" })]
		});
		case "cannon_blast": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full h-full overflow-hidden bg-gradient-to-br from-[#0284c7] via-[#1d4ed8] to-[#0f172a]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 240 160",
				className: "w-full h-full",
				preserveAspectRatio: "xMidYMid slice",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", {
						id: "blastFire",
						cx: "62%",
						cy: "40%",
						r: "45%",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "0%",
								stopColor: "#fef08a",
								stopOpacity: "0.95"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "45%",
								stopColor: "#f97316",
								stopOpacity: "0.7"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "100%",
								stopColor: "#1d4ed8",
								stopOpacity: "0"
							})
						]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						width: "240",
						height: "160",
						fill: "url(#blastFire)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						className: floatCls,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "78",
								y: "34",
								width: "22",
								height: "22",
								rx: "4",
								transform: "rotate(-14 89 45)",
								fill: "#ef4444",
								stroke: "#fecaca",
								strokeWidth: "1.4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "96",
								y: "64",
								width: "22",
								height: "22",
								rx: "4",
								transform: "rotate(10 107 75)",
								fill: "#38bdf8",
								stroke: "#bae6fd",
								strokeWidth: "1.4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "66",
								y: "70",
								width: "20",
								height: "20",
								rx: "4",
								transform: "rotate(-8 76 80)",
								fill: "#facc15",
								stroke: "#fef08a",
								strokeWidth: "1.4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M40 104 Q72 64 114 42",
								stroke: "#fef08a",
								strokeWidth: "5",
								strokeLinecap: "round",
								fill: "none",
								opacity: "0.85"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
								transform: "translate(14, 72) rotate(-24)",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: "0",
										y: "8",
										width: "44",
										height: "22",
										rx: "9",
										fill: "#334155",
										stroke: "#fde047",
										strokeWidth: "2"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: "34",
										y: "6",
										width: "12",
										height: "26",
										rx: "4",
										fill: "#fbbf24",
										stroke: "#fffbeb",
										strokeWidth: "1.5"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										cx: "14",
										cy: "30",
										r: "12",
										fill: "#92400e",
										stroke: "#fde68a",
										strokeWidth: "2.5"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										cx: "14",
										cy: "30",
										r: "4",
										fill: "#fde047"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "88",
								cy: "54",
								r: "9.5",
								fill: "#1e293b",
								stroke: "#fbbf24",
								strokeWidth: "2"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "85",
								cy: "50",
								r: "3",
								fill: "#ffffff",
								opacity: "0.65"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M0 138 Q35 120 62 160 L0 160 Z",
						fill: "#15803d",
						opacity: "0.88"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-[#0b1544]/85" })]
		});
		case "ludo": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full h-full overflow-hidden bg-gradient-to-br from-[#059669] via-[#047857] to-[#0f172a]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 240 160",
				className: "w-full h-full",
				preserveAspectRatio: "xMidYMid slice",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
					transform: "translate(14, 24) rotate(-8)",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "0",
							y: "0",
							width: "96",
							height: "96",
							rx: "12",
							fill: "#fffbeb",
							stroke: "#fde047",
							strokeWidth: "3"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "6",
							y: "6",
							width: "38",
							height: "38",
							rx: "6",
							fill: "#ef4444"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "52",
							y: "6",
							width: "38",
							height: "38",
							rx: "6",
							fill: "#22c55e"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "6",
							y: "52",
							width: "38",
							height: "38",
							rx: "6",
							fill: "#3b82f6"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "52",
							y: "52",
							width: "38",
							height: "38",
							rx: "6",
							fill: "#eab308"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
							points: "48,36 60,48 48,60 36,48",
							fill: "#a855f7",
							stroke: "#fef08a",
							strokeWidth: "1.5"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
					className: floatCls,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
							transform: "translate(76, 62) rotate(14)",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: "0",
									y: "0",
									width: "34",
									height: "34",
									rx: "8",
									fill: "#ffffff",
									stroke: "#fde047",
									strokeWidth: "2"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "10",
									cy: "10",
									r: "3",
									fill: "#be123c"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "24",
									cy: "10",
									r: "3",
									fill: "#be123c"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "17",
									cy: "17",
									r: "3",
									fill: "#be123c"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "10",
									cy: "24",
									r: "3",
									fill: "#be123c"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "24",
									cy: "24",
									r: "3",
									fill: "#be123c"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M52 94 c-8 0-12 20-12 26 h24 c0-6-4-26-12-26z",
							fill: "#f43f5e",
							stroke: "#fff1f2",
							strokeWidth: "1.8"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "52",
							cy: "86",
							r: "8",
							fill: "#fb7185",
							stroke: "#fff1f2",
							strokeWidth: "1.8"
						})
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-[#052e2b]/85" })]
		});
		case "garden_match": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full h-full overflow-hidden bg-gradient-to-br from-[#ec4899] via-[#db2777] to-[#7c3aed]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 240 160",
				className: "w-full h-full",
				preserveAspectRatio: "xMidYMid slice",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "58",
						cy: "68",
						r: "50",
						fill: "#fbcfe8",
						opacity: "0.22"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						className: floatCls,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
								transform: "translate(46, 64)",
								children: [[
									0,
									72,
									144,
									216,
									288
								].map((deg) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
									cx: "0",
									cy: "-16",
									rx: "10",
									ry: "15",
									transform: `rotate(${deg})`,
									fill: "#fdf2f8",
									stroke: "#f9a8d4",
									strokeWidth: "1.4"
								}, deg)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "0",
									cy: "0",
									r: "10",
									fill: "#fde047",
									stroke: "#f59e0b",
									strokeWidth: "1.6"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
								transform: "translate(94, 42) scale(0.76)",
								children: [[
									0,
									60,
									120,
									180,
									240,
									300
								].map((deg) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
									cx: "0",
									cy: "-15",
									rx: "8",
									ry: "13",
									transform: `rotate(${deg})`,
									fill: "#fde047",
									stroke: "#fef9c3",
									strokeWidth: "1.2"
								}, deg)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "0",
									cy: "0",
									r: "9",
									fill: "#ea580c"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
								transform: "translate(86, 98) rotate(-15)",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
										cx: "-8",
										cy: "-4",
										rx: "10",
										ry: "7",
										fill: "#38bdf8",
										stroke: "#e0f2fe",
										strokeWidth: "1.4"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
										cx: "8",
										cy: "-4",
										rx: "10",
										ry: "7",
										fill: "#38bdf8",
										stroke: "#e0f2fe",
										strokeWidth: "1.4"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: "-2",
										y: "-10",
										width: "4",
										height: "16",
										rx: "2",
										fill: "#1e293b"
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M0 135 Q40 115 78 160 L0 160 Z",
						fill: "#16a34a",
						opacity: "0.88"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-[#4a044e]/82" })]
		});
		case "animal_puzzle": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full h-full overflow-hidden bg-gradient-to-br from-[#0ea5e9] via-[#2563eb] to-[#4338ca]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 240 160",
				className: "w-full h-full",
				preserveAspectRatio: "xMidYMid slice",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M0 130 Q55 104 110 160 L0 160 Z",
					fill: "#15803d",
					opacity: "0.9"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
					className: floatCls,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "18",
							y: "28",
							width: "84",
							height: "84",
							rx: "14",
							fill: "#ecfdf5",
							stroke: "#fde047",
							strokeWidth: "3"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "44",
							cy: "52",
							r: "8",
							fill: "#1e293b"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "76",
							cy: "52",
							r: "8",
							fill: "#1e293b"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "60",
							cy: "70",
							r: "22",
							fill: "#ffffff",
							stroke: "#cbd5e1",
							strokeWidth: "1.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
							cx: "51",
							cy: "67",
							rx: "5.5",
							ry: "6.5",
							transform: "rotate(-15 51 67)",
							fill: "#1e293b"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
							cx: "69",
							cy: "67",
							rx: "5.5",
							ry: "6.5",
							transform: "rotate(15 69 67)",
							fill: "#1e293b"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "51",
							cy: "66",
							r: "2",
							fill: "#ffffff"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "69",
							cy: "66",
							r: "2",
							fill: "#ffffff"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
							cx: "60",
							cy: "75",
							rx: "4",
							ry: "2.6",
							fill: "#1e293b"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M56 79 Q60 83 64 79",
							stroke: "#1e293b",
							strokeWidth: "1.8",
							fill: "none",
							strokeLinecap: "round"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "86",
							y: "76",
							width: "26",
							height: "26",
							rx: "6",
							fill: "#fbbf24",
							stroke: "#fffbeb",
							strokeWidth: "1.6"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "99",
							cy: "76",
							r: "5",
							fill: "#fbbf24"
						})
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-[#1e1b4b]/85" })]
		});
		case "rainbow_memory": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full h-full overflow-hidden bg-gradient-to-br from-[#6366f1] via-[#7c3aed] to-[#4338ca]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 240 160",
				className: "w-full h-full",
				preserveAspectRatio: "xMidYMid slice",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M8 128 A 72 72 0 0 1 136 80",
						stroke: "#f472b6",
						strokeWidth: "6",
						fill: "none",
						opacity: "0.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M12 132 A 68 68 0 0 1 134 86",
						stroke: "#fde047",
						strokeWidth: "5",
						fill: "none",
						opacity: "0.55"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M16 136 A 64 64 0 0 1 132 92",
						stroke: "#38bdf8",
						strokeWidth: "5",
						fill: "none",
						opacity: "0.55"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						className: floatCls,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
							transform: "translate(16, 30) rotate(-10)",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "0",
								y: "0",
								width: "48",
								height: "68",
								rx: "8",
								fill: "#38bdf8",
								stroke: "#e0f2fe",
								strokeWidth: "2.5"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M24 18 L28.5 28 L39 29.5 L31.2 37 L33 47.5 L24 42.5 L15 47.5 L16.8 37 L9 29.5 L19.5 28 Z",
								fill: "#fde047",
								stroke: "#f59e0b",
								strokeWidth: "1.4"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
							transform: "translate(58, 28) rotate(8)",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "0",
								y: "0",
								width: "48",
								height: "68",
								rx: "8",
								fill: "#f3e8ff",
								stroke: "#d8b4fe",
								strokeWidth: "2.5"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M24 45 C14 38 11 31 11 25 C11 20 15 17 19.5 17 C22 17 24 19 24 20.5 C24 19 26 17 28.5 17 C33 17 37 20 37 25 C37 31 34 38 24 45 Z",
								fill: "#ec4899",
								stroke: "#fbcfe8",
								strokeWidth: "1.2"
							})]
						})]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-[#2e1065]/85" })]
		});
		case "lucky_wheel": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full h-full overflow-hidden bg-gradient-to-br from-[#be185d] via-[#9333ea] to-[#312e81]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 240 160",
				className: "w-full h-full",
				preserveAspectRatio: "xMidYMid slice",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						className: floatCls,
						transform: "translate(56, 72)",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "0",
								cy: "0",
								r: "46",
								fill: "#fde047",
								stroke: "#fffbeb",
								strokeWidth: "3"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M0 0 L0 -42 A42 42 0 0 1 36 -21 Z",
								fill: "#f43f5e"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M0 0 L36 -21 A42 42 0 0 1 36 21 Z",
								fill: "#38bdf8"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M0 0 L36 21 A42 42 0 0 1 0 42 Z",
								fill: "#22c55e"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M0 0 L0 42 A42 42 0 0 1 -36 21 Z",
								fill: "#f97316"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M0 0 L-36 21 A42 42 0 0 1 -36 -21 Z",
								fill: "#a855f7"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M0 0 L-36 -21 A42 42 0 0 1 0 -42 Z",
								fill: "#eab308"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "0",
								cy: "0",
								r: "11",
								fill: "#fde047",
								stroke: "#ffffff",
								strokeWidth: "2.5"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
								points: "0,-36 -7,-50 7,-50",
								fill: "#fde047",
								stroke: "#b45309",
								strokeWidth: "1.5"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "105",
						cy: "24",
						r: "3",
						fill: "#fef08a"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "16",
						cy: "24",
						r: "2.5",
						fill: "#fbcfe8"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-[#2e1065]/85" })]
		});
		case "virtual_garden": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full h-full overflow-hidden bg-gradient-to-br from-[#0284c7] via-[#059669] to-[#064e3b]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 240 160",
				className: "w-full h-full",
				preserveAspectRatio: "xMidYMid slice",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "34",
						cy: "30",
						r: "16",
						fill: "#fde047",
						opacity: "0.9"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M0 112 Q65 92 140 118 L240 106 L240 160 L0 160 Z",
						fill: "#16a34a"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						className: floatCls,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "42",
								y: "76",
								width: "5",
								height: "38",
								rx: "2",
								fill: "#15803d"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "44.5",
								cy: "70",
								r: "14",
								fill: "#fb7185",
								stroke: "#ffe4e6",
								strokeWidth: "1.6"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "78",
								y: "82",
								width: "5",
								height: "34",
								rx: "2",
								fill: "#15803d"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "80.5",
								cy: "78",
								r: "12",
								fill: "#facc15",
								stroke: "#fef9c3",
								strokeWidth: "1.6"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M104 42 C104 42 114 55 114 62 A 10 10 0 1 1 94 62 C94 55 104 42 104 42 Z",
								fill: "#38bdf8",
								stroke: "#e0f2fe",
								strokeWidth: "1.6"
							})
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-[#052e16]/85" })]
		});
		case "kids": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full h-full overflow-hidden bg-gradient-to-br from-[#f59e0b] via-[#ec4899] to-[#7c3aed]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
				viewBox: "0 0 240 160",
				className: "w-full h-full",
				preserveAspectRatio: "xMidYMid slice",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
					className: floatCls,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "18",
							y: "64",
							width: "30",
							height: "30",
							rx: "6",
							fill: "#38bdf8",
							stroke: "#e0f2fe",
							strokeWidth: "2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "33",
							y: "85",
							textAnchor: "middle",
							fill: "#ffffff",
							fontSize: "16",
							fontWeight: "900",
							children: "A"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "52",
							y: "70",
							width: "30",
							height: "30",
							rx: "6",
							fill: "#4ade80",
							stroke: "#dcfce7",
							strokeWidth: "2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "67",
							y: "91",
							textAnchor: "middle",
							fill: "#064e3b",
							fontSize: "16",
							fontWeight: "900",
							children: "B"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
							cx: "66",
							cy: "40",
							rx: "26",
							ry: "17",
							fill: "#fef3c7",
							stroke: "#f59e0b",
							strokeWidth: "2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "52",
							cy: "36",
							r: "4.5",
							fill: "#ef4444"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "64",
							cy: "32",
							r: "4.5",
							fill: "#3b82f6"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "77",
							cy: "37",
							r: "4.5",
							fill: "#22c55e"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "71",
							cy: "48",
							r: "4.5",
							fill: "#a855f7"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M96 48 V26 L112 22 V44",
							stroke: "#fde047",
							strokeWidth: "3.5",
							fill: "none",
							strokeLinecap: "round"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "92",
							cy: "49",
							r: "5",
							fill: "#fde047"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "108",
							cy: "45",
							r: "5",
							fill: "#fde047"
						})
					]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-[#4c1d95]/85" })]
		});
	}
};
// src/components/GamesPage.tsx
var HEADER_ARTWORK_SRC = "/assets/aistudio/JoyEarn_Fantasy_Games_Arcade_a787ad59.png";
var GamesPage = ({ seniorMode, userEmail = null, points = 0, hasAdFree = false, reducedMotion = false, onBackToHome, onOpenWallet, gameTasks = [], onClaimGameTask, claimingGameTaskId = null, onLaunchStandaloneGame, onLaunchMiniGame }) => {
	const [showQuestsModal, setShowQuestsModal] = (0, import_react.useState)(false);
	const readyQuestsCount = (0, import_react.useMemo)(() => gameTasks.filter((t) => t.status === "ready_to_claim").length, [gameTasks]);
	const launchGameById = (gameId) => {
		setShowQuestsModal(false);
		soundService.playClick();
		if (gameId === "garden_match") onLaunchMiniGame("match");
		else if (gameId === "animal_puzzle") onLaunchMiniGame("puzzle");
		else if (gameId === "rainbow_memory") onLaunchMiniGame("memory");
		else if (gameId === "lucky_wheel") onLaunchStandaloneGame("wheel");
		else onLaunchStandaloneGame(gameId);
	};
	const games = (0, import_react.useMemo)(() => [
		{
			id: "candy_ball_rush",
			title: "Candy Ball Rush 3D",
			urduTitle: "کینڈی بال رش 3D",
			isTreasureHighlight: true,
			action: () => onLaunchStandaloneGame("candy_ball_rush")
		},
		{
			id: "car_racing",
			title: "JoyEarn Car Racing",
			urduTitle: "جوائے ارن کار ریسنگ",
			isTreasureHighlight: true,
			action: () => onLaunchStandaloneGame("car_racing")
		},
		{
			id: "treasure_maze",
			title: "Treasure Maze Escape",
			urduTitle: "خزانہ بھول بھلیاں",
			isTreasureHighlight: true,
			action: () => onLaunchStandaloneGame("treasure_maze")
		},
		{
			id: "block_blast",
			title: "Block Blast 8×8",
			urduTitle: "بلاک بلاسٹ",
			action: () => onLaunchStandaloneGame("block_blast")
		},
		{
			id: "messy_room",
			title: "Messy Room – Find & Sort",
			urduTitle: "میسی روم سورٹ",
			action: () => onLaunchStandaloneGame("messy_room")
		},
		{
			id: "cannon_blast",
			title: "Cannon Blast 3D",
			urduTitle: "کینن بلاسٹ",
			isTreasureHighlight: true,
			action: () => onLaunchStandaloneGame("cannon_blast")
		},
		{
			id: "ludo",
			title: "JoyLudo Royal",
			urduTitle: "جوائے لڈو",
			action: () => onLaunchStandaloneGame("ludo")
		},
		{
			id: "garden_match",
			title: "Cute Garden Match",
			urduTitle: "گارڈن میچ",
			action: () => onLaunchMiniGame("match")
		},
		{
			id: "animal_puzzle",
			title: "Happy Animal Puzzle",
			urduTitle: "اینیمل پزل",
			action: () => onLaunchMiniGame("puzzle")
		},
		{
			id: "rainbow_memory",
			title: "Rainbow Memory",
			urduTitle: "رینبو میموری",
			action: () => onLaunchMiniGame("memory")
		},
		{
			id: "lucky_wheel",
			title: "Lucky Joy Wheel",
			urduTitle: "لکی وہیل",
			isTreasureHighlight: true,
			action: () => onLaunchStandaloneGame("wheel")
		},
		{
			id: "virtual_garden",
			title: "Joy Virtual Garden",
			urduTitle: "ورچوئل گارڈن",
			action: () => onLaunchStandaloneGame("garden")
		},
		{
			id: "kids",
			title: "Kids Fun Zone",
			urduTitle: "بچوں کا فن زون",
			action: () => onLaunchStandaloneGame("kids")
		}
	], [onLaunchMiniGame, onLaunchStandaloneGame]);
	const handleOpenGame = (launch) => {
		soundService.playClick();
		launch();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `min-h-screen w-full bg-gradient-to-b from-[#081b76] via-[#0a1352] to-[#060934] text-white pb-8 relative overflow-x-hidden ${!reducedMotion ? "animate-arcade-screen-in" : ""}`,
		children: [
			!reducedMotion && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pointer-events-none fixed inset-0 z-0 overflow-hidden",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute top-[28%] left-[12%] w-1.5 h-1.5 rounded-full bg-amber-200/70 animate-pulse" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute top-[42%] right-[14%] w-2 h-2 rounded-full bg-cyan-300/60 animate-pulse",
						style: { animationDelay: "0.8s" }
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute bottom-[25%] left-[22%] w-1.5 h-1.5 rounded-full bg-fuchsia-300/60 animate-pulse",
						style: { animationDelay: "1.4s" }
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative z-10 max-w-md mx-auto",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "relative w-full aspect-[1024/428] overflow-hidden select-none",
					style: {
						backgroundImage: `url('${HEADER_ARTWORK_SRC}')`,
						backgroundSize: "100% auto",
						backgroundPosition: "top center",
						backgroundRepeat: "no-repeat"
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[#081b76] to-transparent" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								onBackToHome();
							},
							"aria-label": "Back to Home",
							className: "absolute top-[5%] left-[3.5%] w-[12%] h-[28%] rounded-full active:scale-90 transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
						}),
						gameTasks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								setShowQuestsModal(true);
							},
							"aria-label": seniorMode ? "گیم کویسٹس دیکھیں" : "Open Game Quests",
							className: "absolute top-[6.8%] left-[17%] h-[21%] px-2.5 rounded-full bg-gradient-to-b from-[#3f168f] via-[#2b0d6a] to-[#1a0548] border-[1.5px] border-[#ffd85c] shadow-[0_3px_12px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.3)] flex items-center gap-1.5 active:scale-95 transition-transform duration-150",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-3.5 h-3.5 text-[#ffd85c] shrink-0" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-black text-white tracking-tight",
									children: seniorMode ? "کویسٹس" : "Quests"
								}),
								readyQuestsCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "px-1.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-black leading-none",
									children: readyQuestsCount
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								onOpenWallet?.();
							},
							"aria-label": `Wallet Balance ${points.toLocaleString()} Points`,
							className: "absolute top-[6.8%] right-[3%] min-w-[28.5%] h-[21%] rounded-full bg-gradient-to-b from-[#3f168f] via-[#2b0d6a] to-[#1a0548] border-[1.5px] border-[#ffd85c] shadow-[0_3px_12px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.3)] px-1 flex items-center justify-between gap-1.5 active:scale-95 transition-transform duration-150",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-6 h-6 rounded-full bg-gradient-to-b from-[#fff08a] to-[#e08900] border border-[#fff7c2] flex items-center justify-center shrink-0 shadow-xs",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "w-3.5 h-3.5 text-[#8a3e00] fill-[#fff7c2]" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[13px] font-black text-white tabular-nums tracking-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]",
									children: points.toLocaleString()
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-6 h-6 rounded-full bg-gradient-to-b from-[#6ef57d] to-[#16a34a] border border-[#bbf7d0] flex items-center justify-center shrink-0 shadow-xs",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5 text-white stroke-[3]" })
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
					className: "px-3 pt-1 space-y-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 gap-3",
						children: games.map((game, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							style: !reducedMotion ? { animationDelay: `${Math.min(idx, 10) * 45}ms` } : void 0,
							className: `relative rounded-[18px] p-[2.5px] bg-gradient-to-br from-[#fff296] via-[#ffb124] to-[#b548f8] shadow-[0_8px_20px_rgba(3,5,32,0.82),0_0_16px_rgba(255,186,42,0.24)] ${!reducedMotion ? "animate-arcade-card-enter" : ""}`,
							children: [
								!reducedMotion && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "pointer-events-none absolute -inset-[1px] rounded-[19px] border border-amber-200/50 animate-arcade-border-glow",
									"aria-hidden": "true"
								}),
								game.isTreasureHighlight && !reducedMotion && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "pointer-events-none absolute -top-1.5 -right-1.5 z-20 w-4 h-4 flex items-center justify-center animate-pulse",
									"aria-hidden": "true",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
										viewBox: "0 0 16 16",
										className: "w-4 h-4 drop-shadow-[0_0_5px_rgba(253,224,71,0.9)]",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
											d: "M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z",
											fill: "#fef08a"
										})
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative h-[146px] sm:h-[156px] w-full rounded-[15.5px] overflow-hidden bg-[#13083d] flex flex-col justify-end",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "absolute inset-0 z-0",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GameArcadeArtwork, {
												gameId: game.id,
												reducedMotion
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "relative z-10 px-2.5 pt-3 flex justify-end items-center flex-1",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
												className: "text-right font-black uppercase tracking-tight leading-[1.06] text-[14.5px] sm:text-[15.5px] max-w-[66%] text-white",
												style: { textShadow: "0 2px 0 #1f084d, 1px 0 0 #1f084d, -1px 0 0 #1f084d, 0 -1px 0 #1f084d, 0 3px 8px rgba(0,0,0,0.9)" },
												children: seniorMode ? game.urduTitle : game.title
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "relative z-10 pb-2 px-2 flex justify-center",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => handleOpenGame(game.action),
												"aria-label": `Play ${game.title}`,
												className: "relative overflow-hidden h-[32px] min-w-[116px] px-4 rounded-full bg-gradient-to-b from-[#fff07a] via-[#ffb91e] to-[#df6f00] border-[1.5px] border-[#fff7bf] shadow-[0_4px_10px_rgba(0,0,0,0.65),inset_0_1px_1px_rgba(255,255,255,0.85)] flex items-center justify-center gap-1.5 active:scale-95 transition-transform duration-150 cursor-pointer",
												children: [
													!reducedMotion && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "pointer-events-none absolute inset-y-0 w-7 bg-white/45 blur-[2px] animate-arcade-gold-shine",
														style: { animationDelay: `${idx % 4 * .45}s` },
														"aria-hidden": "true"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3.5 h-3.5 text-white fill-white drop-shadow-[0_1px_1px_rgba(88,28,0,0.9)] shrink-0 relative z-10" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[13px] font-black text-white tracking-tight relative z-10",
														style: { textShadow: "0 1px 2px rgba(78,24,0,0.95), 0 0 1px rgba(78,24,0,0.95)" },
														children: seniorMode ? "کھیلیں" : "Play Now"
													})
												]
											})
										})
									]
								})
							]
						}, game.id))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 pt-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdBannerSlot, {
							placement: "games",
							variant: "native_card",
							userEmail,
							hasAdFree,
							seniorMode
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdBannerSlot, {
							placement: "games",
							variant: "adaptive_banner",
							userEmail,
							hasAdFree,
							seniorMode
						})]
					})]
				})]
			}),
			showQuestsModal && gameTasks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-100 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4",
				role: "dialog",
				"aria-modal": "true",
				"aria-label": seniorMode ? "روزانہ اور ہفتہ وار گیم کویسٹس" : "Daily & Weekly Game Quests",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md max-h-[85vh] bg-gradient-to-b from-[#17124e] via-[#110c3c] to-[#0b0729] border-2 border-[#ffd85c]/70 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 py-4 border-b border-white/10 flex items-center justify-between bg-[#221968]/80",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-9 h-9 rounded-2xl bg-amber-400/20 border border-amber-300/50 flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-5 h-5 text-amber-300" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-black text-base tracking-tight",
								children: seniorMode ? "روزانہ اور ہفتہ وار گیم کویسٹس" : "Daily & Weekly Game Quests"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-indigo-200 font-medium",
								children: seniorMode ? "گیمز کھیلیں اور تصدیق شدہ پوائنٹس حاصل کریں" : "Complete goals inside any JoyEarn game to claim points"
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setShowQuestsModal(false),
							"aria-label": "Close Quests",
							className: "w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-4 space-y-3 overflow-y-auto",
						children: gameTasks.map((task) => {
							const pct = Math.min(100, Math.round(task.currentProgress / Math.max(1, task.targetProgress) * 100));
							const isClaiming = claimingGameTaskId === task.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl p-3.5 bg-white/5 border border-white/15 space-y-2.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start gap-2.5 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-2xl leading-none shrink-0 mt-0.5",
												children: task.gameEmoji
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center gap-1.5 flex-wrap",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/30 text-indigo-200 border border-indigo-400/30",
															children: [
																task.gameName,
																" • ",
																task.cadence
															]
														}), task.isNew && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[10px] font-black uppercase px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950",
															children: "NEW"
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
														className: "font-bold text-sm text-white mt-1 leading-snug",
														children: task.title
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[11px] text-slate-300 mt-0.5 leading-snug",
														children: task.instructions
													})
												]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/50 text-amber-200 font-black text-xs",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3 h-3" }),
												"+",
												task.rewardPoints
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between text-[11px] font-bold text-indigo-200",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Progress" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "tabular-nums",
												children: [
													Math.min(task.currentProgress, task.targetProgress),
													" / ",
													task.targetProgress
												]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-2 w-full rounded-full bg-white/10 overflow-hidden",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: `h-full rounded-full transition-all duration-300 ${task.status === "claimed" ? "bg-emerald-400" : task.status === "ready_to_claim" ? "bg-amber-400" : "bg-indigo-400"}`,
												style: { width: `${pct}%` }
											})
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex justify-end",
										children: task.status === "claimed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-black",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), seniorMode ? "حاصل شدہ" : "Claimed"]
										}) : task.status === "ready_to_claim" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: isClaiming,
											onClick: () => onClaimGameTask?.(task.id),
											className: "inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-black shadow-md active:scale-95 transition-transform disabled:opacity-60",
											children: [isClaiming ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), seniorMode ? "پوائنٹس حاصل کریں" : `Claim +${task.rewardPoints} Pts`]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => launchGameById(task.gameId),
											className: "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 text-xs font-black shadow-md active:scale-95 transition-transform",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3 h-3 fill-current" }), seniorMode ? "ابھی کھیلیں" : "Play to Complete"]
										})
									})
								]
							}, task.id);
						})
					})]
				})
			})
		]
	});
};
export { GamesPage };

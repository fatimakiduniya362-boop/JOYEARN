import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { Nn as CircleCheck, et as RotateCcw, fr as ArrowLeft } from "./vendor-ui-JvhZ-o4O.js";
import { LudoGame } from "./LudoGame-BOpcvFmt.js";
import { en as adMobManager, r as AdBannerSlot } from "./index-BC1qT_OT.js";
// src/components/MiniGames.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var GARDEN_ITEMS = [
	"🌸",
	"🍎",
	"🦋",
	"⭐",
	"🌈",
	"🌻"
];
var MiniGames = ({ onEarnPoints, onClose, seniorMode, userEmail = null, hasAdFree = false, initialTab = "menu", onGameProgressEvent }) => {
	const [activeTab, setActiveTab] = (0, import_react.useState)(initialTab);
	const adBreakTimeoutRef = (0, import_react.useRef)(null);
	const initialLaunchDoneRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		return () => {
			if (adBreakTimeoutRef.current) {
				clearTimeout(adBreakTimeoutRef.current);
				adBreakTimeoutRef.current = null;
			}
		};
	}, []);
	const scheduleMiniGameAdBreak = (delayMs = 900) => {
		if (hasAdFree) return;
		if (adBreakTimeoutRef.current) clearTimeout(adBreakTimeoutRef.current);
		adBreakTimeoutRef.current = setTimeout(() => {
			adBreakTimeoutRef.current = null;
			if (!adMobManager.isWorkflowBusy()) adMobManager.showNativeInterstitial(userEmail);
		}, delayMs);
	};
	const [grid, setGrid] = (0, import_react.useState)([]);
	const [selectedIndex, setSelectedIndex] = (0, import_react.useState)(null);
	const [matchScore, setMatchScore] = (0, import_react.useState)(0);
	const [movesLeft, setMovesLeft] = (0, import_react.useState)(12);
	const [matchGameOver, setMatchGameOver] = (0, import_react.useState)(false);
	const initMatchGame = () => {
		const newGrid = [];
		for (let i = 0; i < 16; i++) newGrid.push(GARDEN_ITEMS[Math.floor(Math.random() * GARDEN_ITEMS.length)]);
		setGrid(newGrid);
		setSelectedIndex(null);
		setMatchScore(0);
		setMovesLeft(12);
		setMatchGameOver(false);
	};
	const handleTileClick = (index) => {
		if (matchGameOver || movesLeft <= 0) return;
		if (selectedIndex === null) setSelectedIndex(index);
		else {
			if (selectedIndex === index) {
				setSelectedIndex(null);
				return;
			}
			const isMatch = grid[selectedIndex] === grid[index];
			const newGrid = [...grid];
			if (isMatch) {
				const pointsGained = 15;
				setMatchScore((prev) => prev + pointsGained);
				newGrid[selectedIndex] = GARDEN_ITEMS[Math.floor(Math.random() * GARDEN_ITEMS.length)];
				newGrid[index] = GARDEN_ITEMS[Math.floor(Math.random() * GARDEN_ITEMS.length)];
				setGrid(newGrid);
			}
			const nextMoves = movesLeft - 1;
			setMovesLeft(nextMoves);
			setSelectedIndex(null);
			const finalScore = isMatch ? matchScore + 15 : matchScore;
			if (nextMoves <= 0) {
				setMatchGameOver(true);
				onEarnPoints(25, "Completed Cute Garden Match Level");
				onGameProgressEvent?.({
					gameId: "garden_match",
					type: "round_complete",
					score: finalScore
				});
				scheduleMiniGameAdBreak(900);
			}
		}
	};
	const ANIMALS = [
		{
			id: "panda",
			name: "Panda 🐼",
			emoji: "🐼",
			habitat: "Bamboo Grove"
		},
		{
			id: "rabbit",
			name: "Rabbit 🐰",
			emoji: "🐰",
			habitat: "Green Meadow"
		},
		{
			id: "puppy",
			name: "Puppy 🐶",
			emoji: "🐶",
			habitat: "Cozy House"
		},
		{
			id: "kitten",
			name: "Kitten 🐱",
			emoji: "🐱",
			habitat: "Warm Garden"
		},
		{
			id: "bird",
			name: "Bird 🐥",
			emoji: "🐥",
			habitat: "Sunny Tree"
		},
		{
			id: "elephant",
			name: "Elephant 🐘",
			emoji: "🐘",
			habitat: "Forest Stream"
		}
	];
	const [unplacedAnimals, setUnplacedAnimals] = (0, import_react.useState)(ANIMALS);
	const [placedAnimals, setPlacedAnimals] = (0, import_react.useState)([]);
	const [puzzleCompleted, setPuzzleCompleted] = (0, import_react.useState)(false);
	const initPuzzleGame = () => {
		setUnplacedAnimals([...ANIMALS].sort(() => Math.random() - .5));
		setPlacedAnimals([]);
		setPuzzleCompleted(false);
	};
	const handlePlaceAnimal = (animalId) => {
		if (placedAnimals.includes(animalId)) return;
		const next = [...placedAnimals, animalId];
		setPlacedAnimals(next);
		setUnplacedAnimals((prev) => prev.filter((a) => a.id !== animalId));
		if (next.length === ANIMALS.length) {
			setPuzzleCompleted(true);
			onEarnPoints(30, "Completed Happy Animal Puzzle");
			onGameProgressEvent?.({
				gameId: "animal_puzzle",
				type: "puzzle_complete"
			});
			scheduleMiniGameAdBreak(900);
		}
	};
	const MEMORY_SYMBOLS = [
		"⭐",
		"🌸",
		"🍓",
		"🐼",
		"🌈"
	];
	const [memorySequence, setMemorySequence] = (0, import_react.useState)([]);
	const [playerInput, setPlayerInput] = (0, import_react.useState)([]);
	const [isShowingSequence, setIsShowingSequence] = (0, import_react.useState)(false);
	const [memoryRound, setMemoryRound] = (0, import_react.useState)(1);
	const [memoryStatus, setMemoryStatus] = (0, import_react.useState)("idle");
	const startMemoryRound = (round = 1) => {
		setMemoryRound(round);
		setPlayerInput([]);
		setMemoryStatus("watching");
		setIsShowingSequence(true);
		const seqLength = round + 2;
		const newSeq = [];
		for (let i = 0; i < seqLength; i++) newSeq.push(MEMORY_SYMBOLS[Math.floor(Math.random() * MEMORY_SYMBOLS.length)]);
		setMemorySequence(newSeq);
		setTimeout(() => {
			setIsShowingSequence(false);
			setMemoryStatus("playing");
		}, seqLength * 900);
	};
	const handleMemorySelect = (symbol) => {
		if (memoryStatus !== "playing") return;
		const nextInput = [...playerInput, symbol];
		setPlayerInput(nextInput);
		const currentIndex = nextInput.length - 1;
		if (memorySequence[currentIndex] !== symbol) {
			setMemoryStatus("failed");
			return;
		}
		if (nextInput.length === memorySequence.length) {
			setMemoryStatus("success");
			onEarnPoints(20, `Rainbow Memory Round ${memoryRound} Clear`);
			onGameProgressEvent?.({
				gameId: "rainbow_memory",
				type: "round_complete",
				round: memoryRound
			});
			if (memoryRound % 2 === 0) scheduleMiniGameAdBreak(900);
		}
	};
	(0, import_react.useEffect)(() => {
		if (initialLaunchDoneRef.current) return;
		initialLaunchDoneRef.current = true;
		if (initialTab === "match") initMatchGame();
		else if (initialTab === "puzzle") initPuzzleGame();
		else if (initialTab === "memory") startMemoryRound(1);
	}, [initialTab]);
	if (activeTab === "ludo") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LudoGame, {
		onEarnPoints,
		onClose: () => setActiveTab("menu"),
		seniorMode,
		userEmail,
		hasAdFree,
		onGameProgressEvent
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white rounded-3xl w-full max-w-md max-h-[92vh] flex flex-col shadow-2xl overflow-hidden border-4 border-pink-200 animate-arcade-screen-in",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 p-4 text-white flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [activeTab !== "menu" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setActiveTab("menu"),
						className: "p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white tap-bounce",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-5 h-5" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: `font-bold flex items-center gap-1.5 ${seniorMode ? "text-2xl" : "text-lg"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🎮" }), " Family Mini-Games"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-white/90",
						children: "Family-friendly puzzle & memory games"
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: onClose,
					className: "w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white font-bold",
					children: "✕"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 overflow-y-auto p-4 space-y-4",
				children: [
					activeTab === "menu" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-amber-50 border border-amber-200 rounded-2xl p-3 text-xs text-amber-800 flex items-start gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-base",
									children: "🛡️"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-bold",
									children: "Family Play Guarantee"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No gambling, no real cash betting, no paid loot boxes. Play for fun & eligible reward points!" })] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								onClick: () => {
									initMatchGame();
									setActiveTab("match");
								},
								className: "bg-gradient-to-r from-pink-50 to-rose-50 border-2 border-pink-200 rounded-2xl p-4 cursor-pointer hover:border-pink-400 transition-all shadow-sm tap-bounce flex items-center gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-16 h-16 rounded-2xl bg-pink-100 flex items-center justify-center text-3xl shadow-inner",
									children: "🌸"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "font-bold text-gray-900 text-base",
												children: "Cute Garden Match"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs bg-pink-500 text-white px-2 py-0.5 rounded-full font-medium",
												children: "+25 Pts"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-gray-600 mt-1",
											children: "Match flowers, fruits, butterflies, stars and rainbows!"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "inline-block mt-2 text-xs font-semibold text-pink-600",
											children: "Tap to Play →"
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								onClick: () => {
									initPuzzleGame();
									setActiveTab("puzzle");
								},
								className: "bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-200 rounded-2xl p-4 cursor-pointer hover:border-emerald-400 transition-all shadow-sm tap-bounce flex items-center gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-16 h-16 rounded-2xl bg-emerald-100 flex items-center justify-center text-3xl shadow-inner",
									children: "🐼"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "font-bold text-gray-900 text-base",
												children: "Happy Animal Puzzle"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs bg-emerald-600 text-white px-2 py-0.5 rounded-full font-medium",
												children: "+30 Pts"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-gray-600 mt-1",
											children: "Place Panda, Rabbit, Puppy, Kitten and Elephant in their homes!"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "inline-block mt-2 text-xs font-semibold text-emerald-700",
											children: "Tap to Play →"
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								onClick: () => {
									setActiveTab("memory");
									startMemoryRound(1);
								},
								className: "bg-gradient-to-r from-sky-50 to-indigo-50 border-2 border-sky-200 rounded-2xl p-4 cursor-pointer hover:border-sky-400 transition-all shadow-sm tap-bounce flex items-center gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-16 h-16 rounded-2xl bg-sky-100 flex items-center justify-center text-3xl shadow-inner",
									children: "🌈"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "font-bold text-gray-900 text-base",
												children: "Rainbow Memory"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs bg-sky-600 text-white px-2 py-0.5 rounded-full font-medium",
												children: "+20 Pts"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-gray-600 mt-1",
											children: "Watch and repeat cheerful patterns of stars and rainbows!"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "inline-block mt-2 text-xs font-semibold text-sky-700",
											children: "Tap to Play →"
										})
									]
								})]
							})
						]
					}),
					activeTab === "match" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between items-center bg-pink-50 p-2.5 rounded-xl border border-pink-200",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs text-pink-900 font-bold",
										children: ["Score: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-pink-600 text-sm",
											children: matchScore
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs text-pink-900 font-bold",
										children: ["Moves Left: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-pink-600 text-sm",
											children: movesLeft
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: initMatchGame,
										className: "p-1 rounded-lg bg-pink-100 text-pink-700 hover:bg-pink-200",
										title: "Reset",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-4 h-4" })
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-gray-500",
								children: "Tap two identical items anywhere on the board to clear them!"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-4 gap-2.5 max-w-[280px] mx-auto p-2 bg-pink-100/50 rounded-2xl border-2 border-pink-200",
								children: grid.map((item, index) => {
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => handleTileClick(index),
										className: `h-14 rounded-xl flex items-center justify-center text-2xl transition-all shadow-sm animate-game-tile-pop ${selectedIndex === index ? "bg-pink-300 ring-4 ring-pink-500 scale-105" : "bg-white hover:bg-pink-50 border border-pink-200"}`,
										children: item
									}, `${index}-${item}`);
								})
							}),
							matchGameOver && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-4 space-y-2 animate-badge-pop",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-3xl",
										children: "🎉"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "font-bold text-emerald-800",
										children: "Garden Match Complete!"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-emerald-700",
										children: "You earned +25 reward points for completing the round."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: initMatchGame,
										className: "w-full py-2.5 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 tap-bounce text-sm",
										children: "Play Again"
									})
								]
							})
						]
					}),
					activeTab === "puzzle" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-bold text-gray-800 text-sm",
									children: "Place Friends in Safe Habitats"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-gray-500",
									children: "Tap an available animal below to place it into the sanctuary."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-2 gap-2.5",
								children: ANIMALS.map((animal) => {
									const isPlaced = placedAnimals.includes(animal.id);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `p-3 rounded-2xl border-2 text-center transition-all ${isPlaced ? "bg-emerald-50 border-emerald-300 shadow-sm" : "bg-gray-50 border-dashed border-gray-300"}`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: `text-3xl min-h-[36px] ${isPlaced ? "animate-game-tile-pop" : ""}`,
												children: isPlaced ? animal.emoji : "❓"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs font-bold text-gray-800 mt-1",
												children: animal.name
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[10px] text-gray-500",
												children: animal.habitat
											})
										]
									}, animal.id);
								})
							}),
							!puzzleCompleted && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-emerald-50 p-3 rounded-2xl border border-emerald-200 space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs font-bold text-emerald-900",
									children: "Tap an animal to place:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-2 justify-center",
									children: unplacedAnimals.map((animal) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => handlePlaceAnimal(animal.id),
										className: "p-2.5 bg-white border border-emerald-300 rounded-xl flex items-center gap-1.5 shadow-sm tap-bounce hover:bg-emerald-100",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xl",
											children: animal.emoji
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-medium text-gray-700",
											children: animal.name.split(" ")[0]
										})]
									}, animal.id))
								})]
							}),
							puzzleCompleted && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-emerald-100 border-2 border-emerald-400 rounded-2xl p-4 text-center space-y-2 animate-badge-pop",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-4xl",
										children: "🐼🌸🐰"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "font-bold text-emerald-900",
										children: "All Animals Happy in Nature!"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-emerald-800",
										children: "You earned +30 reward points for solving the animal puzzle!"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: initPuzzleGame,
										className: "w-full py-2.5 bg-emerald-700 text-white rounded-xl font-bold hover:bg-emerald-800 tap-bounce text-sm",
										children: "Play Again"
									})
								]
							})
						]
					}),
					activeTab === "memory" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-sky-50 border border-sky-200 p-2.5 rounded-xl flex justify-between items-center text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-bold text-sky-900",
									children: ["Round: ", memoryRound]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sky-700",
									children: "Remember the order!"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-24 bg-gradient-to-r from-sky-100 via-indigo-50 to-purple-100 rounded-2xl border-2 border-sky-200 flex items-center justify-center gap-2 p-2",
								children: isShowingSequence ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex gap-2",
									children: memorySequence.map((symbol, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-11 h-11 rounded-xl bg-white shadow-md flex items-center justify-center text-2xl animate-pulse",
										children: symbol
									}, idx))
								}) : memoryStatus === "playing" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-bold text-indigo-900",
										children: "Your Turn! Recreate the sequence:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-1.5 justify-center mt-2",
										children: [playerInput.map((sym, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-8 h-8 rounded-lg bg-white shadow flex items-center justify-center text-lg animate-game-tile-pop",
											children: sym
										}, idx)), Array.from({ length: memorySequence.length - playerInput.length }).map((_, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-8 h-8 rounded-lg border-2 border-dashed border-sky-300 flex items-center justify-center text-xs text-sky-400",
											children: "?"
										}, idx))]
									})]
								}) : memoryStatus === "success" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-emerald-700 font-bold text-sm flex items-center gap-1.5 animate-badge-pop",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-5 h-5" }), " Super Memory! +20 Points"]
								}) : memoryStatus === "failed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-rose-600 font-bold text-sm",
									children: "Oops! Try again next time."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-gray-500",
									children: "Ready to play..."
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex justify-center gap-2 pt-2",
								children: MEMORY_SYMBOLS.map((symbol) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => handleMemorySelect(symbol),
									disabled: memoryStatus !== "playing",
									className: "w-14 h-14 rounded-2xl bg-white border-2 border-sky-200 hover:border-sky-400 shadow-md text-2xl flex items-center justify-center disabled:opacity-50 tap-bounce",
									children: symbol
								}, symbol))
							}),
							memoryStatus === "success" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => startMemoryRound(memoryRound + 1),
								className: "w-full py-2.5 bg-sky-600 text-white rounded-xl font-bold hover:bg-sky-700 tap-bounce text-sm mt-3",
								children: [
									"Next Round (",
									memoryRound + 1,
									") →"
								]
							}),
							memoryStatus === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => startMemoryRound(1),
								className: "w-full py-2.5 bg-rose-500 text-white rounded-xl font-bold hover:bg-rose-600 tap-bounce text-sm mt-3",
								children: "Retry Round 1"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdBannerSlot, {
						placement: "games",
						userEmail,
						hasAdFree,
						seniorMode
					})
				]
			})]
		})
	});
};
export { MiniGames };

import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { $n as Brain, I as Sparkles, Nn as CircleCheck, S as Trophy, et as RotateCcw, r as X } from "./vendor-ui-JvhZ-o4O.js";
import { a as getDailyQuizBattleQuestions, d as recordQuizBattleScore, i as getDailyPicturePuzzle, l as loadUserMissionsProgress, n as completeDailyMission, o as getDailyWordPuzzle, r as getDailyLogicChallenge, u as recordBrainChallengeResult } from "./dailyMissionsService-CeOjcCho.js";
import { en as adMobManager, nn as soundService, r as AdBannerSlot, t as recordDailyFeatureActivity } from "./index-C-t0lOK-.js";
// src/components/DailyMissionsModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var MEMORY_SYMBOLS = [
	"🌸",
	"🦋",
	"🍎",
	"🌍",
	"⭐",
	"🎵"
];
function buildMemoryDeck(difficulty) {
	const pairCount = difficulty === "easy" ? 3 : difficulty === "medium" ? 4 : 6;
	const chosen = MEMORY_SYMBOLS.slice(0, pairCount);
	const deck = [...chosen, ...chosen].map((symbol, idx) => ({
		id: idx,
		symbol
	}));
	const seed = (/* @__PURE__ */ new Date()).getDate() + pairCount * 7;
	for (let i = deck.length - 1; i > 0; i--) {
		const j = (seed * (i + 3) + i) % (i + 1);
		[deck[i], deck[j]] = [deck[j], deck[i]];
	}
	return deck;
}
var DailyMissionsModal = ({ isOpen, missionId, onClose, uid, displayName, onEarnPoints, onMissionUpdated, userEmail = null, hasAdFree = false }) => {
	const [difficulty, setDifficulty] = (0, import_react.useState)("easy");
	const [brainTab, setBrainTab] = (0, import_react.useState)("memory");
	const [rewardBanner, setRewardBanner] = (0, import_react.useState)(null);
	const quizQuestions = (0, import_react.useMemo)(() => getDailyQuizBattleQuestions(), []);
	const [qIndex, setQIndex] = (0, import_react.useState)(0);
	const [qScore, setQScore] = (0, import_react.useState)(0);
	const [qSelected, setQSelected] = (0, import_react.useState)(null);
	const [qFinished, setQFinished] = (0, import_react.useState)(false);
	const pictureItem = (0, import_react.useMemo)(() => getDailyPicturePuzzle(void 0, difficulty), [difficulty]);
	const [picSelected, setPicSelected] = (0, import_react.useState)(null);
	const wordItem = (0, import_react.useMemo)(() => getDailyWordPuzzle(void 0, difficulty), [difficulty]);
	const [wordGuess, setWordGuess] = (0, import_react.useState)("");
	const [wordStatus, setWordStatus] = (0, import_react.useState)("idle");
	const logicItem = (0, import_react.useMemo)(() => getDailyLogicChallenge(void 0, difficulty), [difficulty]);
	const [logicSelected, setLogicSelected] = (0, import_react.useState)(null);
	const [memoryDeck, setMemoryDeck] = (0, import_react.useState)(() => buildMemoryDeck("easy"));
	const [flippedIndices, setFlippedIndices] = (0, import_react.useState)([]);
	const [matchedSymbols, setMatchedSymbols] = (0, import_react.useState)([]);
	const [memoryMoves, setMemoryMoves] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		setRewardBanner(null);
		setQIndex(0);
		setQScore(0);
		setQSelected(null);
		setQFinished(false);
		setPicSelected(null);
		setWordGuess("");
		setWordStatus("idle");
		setLogicSelected(null);
		setMemoryDeck(buildMemoryDeck(difficulty));
		setFlippedIndices([]);
		setMatchedSymbols([]);
		setMemoryMoves(0);
		if (missionId === "picture_puzzle") setBrainTab("picture");
		else if (missionId === "brain_challenge") setBrainTab("memory");
	}, [
		isOpen,
		missionId,
		difficulty
	]);
	if (!isOpen || !missionId) return null;
	const progress = loadUserMissionsProgress(uid);
	const claimMissionReward = async (id) => {
		recordDailyFeatureActivity(uid, "feature_daily_mission");
		const res = await completeDailyMission(uid, id, displayName);
		if (!res.alreadyCompleted && res.rewardPoints > 0) {
			onEarnPoints(res.rewardPoints, `Daily Mission completed (${id.replace("_", " ")})`);
			setRewardBanner(`+${res.rewardPoints} JoyPoints permanently saved!`);
			if (!hasAdFree && adMobManager.onTaskCompletedMonetization(id, userEmail).shouldShowInterstitial) adMobManager.showNativeInterstitial(userEmail);
		} else setRewardBanner("Completed! Today’s mission reward was already claimed.");
		onMissionUpdated?.();
	};
	const handleQuizAnswer = (optIdx) => {
		if (qSelected !== null) return;
		setQSelected(optIdx);
		const isCorrect = optIdx === quizQuestions[qIndex].correctIndex;
		const nextScore = isCorrect ? qScore + 1 : qScore;
		if (isCorrect) {
			soundService.playCorrect();
			setQScore(nextScore);
		} else soundService.playWrong();
		setTimeout(async () => {
			if (qIndex + 1 < quizQuestions.length) {
				setQIndex(qIndex + 1);
				setQSelected(null);
			} else {
				setQFinished(true);
				recordQuizBattleScore(uid, nextScore);
				await claimMissionReward("quick_quiz");
			}
		}, 650);
	};
	const handlePictureAnswer = async (optIdx) => {
		if (picSelected !== null) return;
		setPicSelected(optIdx);
		if (optIdx === pictureItem.correctIndex) {
			soundService.playCorrect();
			recordBrainChallengeResult(uid, "picture", 100);
			await claimMissionReward(missionId === "picture_puzzle" ? "picture_puzzle" : "brain_challenge");
		} else soundService.playWrong();
	};
	const handleCheckWord = async () => {
		if (wordGuess.trim().toUpperCase() === wordItem.answer) {
			soundService.playCorrect();
			setWordStatus("correct");
			recordBrainChallengeResult(uid, "word", 100);
			await claimMissionReward("brain_challenge");
		} else {
			soundService.playWrong();
			setWordStatus("wrong");
		}
	};
	const handleLogicAnswer = async (optIdx) => {
		if (logicSelected !== null) return;
		setLogicSelected(optIdx);
		if (optIdx === logicItem.correctIndex) {
			soundService.playCorrect();
			recordBrainChallengeResult(uid, "logic", 100);
			await claimMissionReward("brain_challenge");
		} else soundService.playWrong();
	};
	const handleFlipCard = (idx) => {
		if (flippedIndices.length >= 2) return;
		if (flippedIndices.includes(idx)) return;
		if (matchedSymbols.includes(memoryDeck[idx].symbol)) return;
		soundService.playClick();
		const nextFlipped = [...flippedIndices, idx];
		setFlippedIndices(nextFlipped);
		if (nextFlipped.length === 2) {
			setMemoryMoves((m) => m + 1);
			const [first, second] = nextFlipped;
			if (memoryDeck[first].symbol === memoryDeck[second].symbol) {
				soundService.playCorrect();
				const nextMatched = [...matchedSymbols, memoryDeck[first].symbol];
				setMatchedSymbols(nextMatched);
				setFlippedIndices([]);
				const totalPairs = memoryDeck.length / 2;
				if (nextMatched.length === totalPairs) {
					const score = Math.max(40, 120 - memoryMoves * 5);
					recordBrainChallengeResult(uid, "memory", score);
					claimMissionReward("brain_challenge");
				}
			} else setTimeout(() => setFlippedIndices([]), 650);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-pink-100 dark:border-slate-800 overflow-hidden max-h-[90vh] flex flex-col",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-5 py-4 bg-gradient-to-r from-rose-500 to-pink-500 text-white flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brain, { className: "w-5 h-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-black",
						children: missionId === "quick_quiz" ? "Quiz Battle (5 Questions)" : missionId === "picture_puzzle" ? "Daily Picture Puzzle" : "Brain Challenge"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] text-pink-100",
						children: [
							"Personal Best Quiz: ",
							progress.quizBattleBestScore,
							"/5 • Challenges: ",
							progress.brainChallengesCompleted
						]
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					"aria-label": "Close",
					className: "w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-5 overflow-y-auto space-y-4",
				children: [
					rewardBanner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl p-3 flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0 text-emerald-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: rewardBanner })]
					}),
					missionId === "quick_quiz" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-4",
						children: !qFinished ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs font-bold text-gray-500 dark:text-gray-400",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "px-2 py-0.5 rounded-full bg-pink-50 dark:bg-slate-800 text-rose-600 dark:text-rose-400",
									children: quizQuestions[qIndex].topic
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"Question ",
									qIndex + 1,
									" / ",
									quizQuestions.length,
									" • Score: ",
									qScore
								] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-black text-gray-900 dark:text-white leading-snug",
								children: quizQuestions[qIndex].question
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-2",
								children: quizQuestions[qIndex].options.map((opt, idx) => {
									const isCorrect = idx === quizQuestions[qIndex].correctIndex;
									const isPicked = qSelected === idx;
									let cls = "border-pink-100 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-gray-100 hover:border-rose-400";
									if (qSelected !== null) {
										if (isCorrect) cls = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200";
										else if (isPicked) cls = "border-red-400 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300";
									}
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: qSelected !== null,
										onClick: () => handleQuizAnswer(idx),
										className: `w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-all ${cls}`,
										children: opt
									}, opt);
								})
							})
						] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-center py-4 space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-14 h-14 rounded-2xl bg-rose-100 dark:bg-rose-950 text-rose-600 flex items-center justify-center mx-auto",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-7 h-7" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
									className: "text-base font-black text-gray-900 dark:text-white",
									children: [
										"Round Complete: ",
										qScore,
										" / ",
										quizQuestions.length
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-gray-500 dark:text-gray-400",
									children: "Your personal best and weekly leaderboard progress have been updated."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: onClose,
									className: "px-5 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-black tap-bounce",
									children: "Done"
								})
							]
						})
					}),
					(missionId === "picture_puzzle" || missionId === "brain_challenge") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							missionId === "brain_challenge" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-4 gap-1.5 bg-pink-50 dark:bg-slate-800 p-1 rounded-xl text-[11px] font-bold",
								children: [
									"memory",
									"word",
									"picture",
									"logic"
								].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										setBrainTab(t);
									},
									className: `py-1.5 rounded-lg capitalize transition-all ${brainTab === t ? "bg-rose-600 text-white shadow-xs" : "text-gray-600 dark:text-gray-300"}`,
									children: t
								}, t))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold text-gray-600 dark:text-gray-400",
									children: "Difficulty:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex gap-1.5",
									children: [
										"easy",
										"medium",
										"hard"
									].map((lvl) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											soundService.playClick();
											setDifficulty(lvl);
										},
										className: `px-2.5 py-1 rounded-lg text-[11px] font-bold capitalize ${difficulty === lvl ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300" : "bg-gray-100 dark:bg-slate-800 text-gray-500"}`,
										children: lvl
									}, lvl))
								})]
							}),
							brainTab === "memory" && missionId === "brain_challenge" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-xs text-gray-500",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Moves: ", memoryMoves] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"Matched: ",
										matchedSymbols.length,
										"/",
										memoryDeck.length / 2
									] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-4 gap-2",
									children: memoryDeck.map((card, idx) => {
										const isFaceUp = flippedIndices.includes(idx) || matchedSymbols.includes(card.symbol);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => handleFlipCard(idx),
											className: `aspect-square rounded-xl border text-xl font-bold flex items-center justify-center transition-all tap-bounce ${isFaceUp ? "bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-700" : "bg-pink-100/70 dark:bg-slate-800 border-pink-200 dark:border-slate-700 text-rose-400"}`,
											children: isFaceUp ? card.symbol : "?"
										}, card.id);
									})
								})]
							}),
							brainTab === "word" && missionId === "brain_challenge" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-pink-50 dark:bg-slate-800 rounded-2xl p-4 text-center space-y-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] font-bold text-rose-500 uppercase",
												children: "Unscramble the Word"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-2xl font-black tracking-widest text-gray-900 dark:text-white",
												children: wordItem.scrambled
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-gray-500 dark:text-gray-400",
												children: ["Hint: ", wordItem.hint]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: wordGuess,
											onChange: (e) => {
												setWordGuess(e.target.value);
												setWordStatus("idle");
											},
											placeholder: "Type the unscrambled word...",
											className: "flex-1 rounded-xl border border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-bold text-gray-900 dark:text-white uppercase"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: handleCheckWord,
											className: "px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-black tap-bounce",
											children: "Check"
										})]
									}),
									wordStatus === "wrong" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-red-500 font-bold",
										children: "Not quite — try again!"
									})
								]
							}),
							(brainTab === "picture" || missionId === "picture_puzzle") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-pink-50 dark:bg-slate-800 rounded-2xl p-5 text-center space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-4xl tracking-widest",
											children: pictureItem.emojis
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold text-gray-600 dark:text-gray-300",
											children: pictureItem.clue
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid grid-cols-2 gap-2",
										children: pictureItem.options.map((opt, idx) => {
											const isCorrect = idx === pictureItem.correctIndex;
											const isPicked = picSelected === idx;
											let cls = "border-pink-100 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-gray-100";
											if (picSelected !== null) {
												if (isCorrect) cls = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-200";
												else if (isPicked) cls = "border-red-400 bg-red-50 dark:bg-red-950/50 text-red-600";
											}
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => handlePictureAnswer(idx),
												className: `px-3 py-2.5 rounded-xl border text-xs font-bold transition-all tap-bounce ${cls}`,
												children: opt
											}, opt);
										})
									}),
									picSelected !== null && picSelected !== pictureItem.correctIndex && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setPicSelected(null),
										className: "inline-flex items-center gap-1 text-xs font-bold text-rose-600",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), " Try Again"]
									})
								]
							}),
							brainTab === "logic" && missionId === "brain_challenge" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-pink-50 dark:bg-slate-800 rounded-2xl p-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs font-bold text-rose-500 uppercase mb-1 flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), " Logic Challenge"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-black text-gray-900 dark:text-white leading-snug",
										children: logicItem.prompt
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-2 gap-2",
									children: logicItem.options.map((opt, idx) => {
										const isCorrect = idx === logicItem.correctIndex;
										const isPicked = logicSelected === idx;
										let cls = "border-pink-100 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-gray-100";
										if (logicSelected !== null) {
											if (isCorrect) cls = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-200";
											else if (isPicked) cls = "border-red-400 bg-red-50 dark:bg-red-950/50 text-red-600";
										}
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => handleLogicAnswer(idx),
											className: `px-3 py-2.5 rounded-xl border text-xs font-bold transition-all tap-bounce ${cls}`,
											children: opt
										}, opt);
									})
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdBannerSlot, {
						placement: "tasks",
						userEmail,
						hasAdFree
					})
				]
			})]
		})
	});
};
export { DailyMissionsModal };

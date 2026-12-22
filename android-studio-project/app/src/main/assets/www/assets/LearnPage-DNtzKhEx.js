import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { $n as Brain, En as Clock, Ft as Lightbulb, I as Sparkles, In as CircleAlert, Jt as HardDrive, Nn as CircleCheck, Pn as CircleCheckBig, Rn as ChevronRight, S as Trophy, T as Trash2, Tn as CloudUpload, X as Search, Yn as Calendar, a as WifiOff, at as Play, c as VolumeX, dr as ArrowRight, en as Flame, fn as Download, fr as ArrowLeft, l as Volume2, lt as Pause, m as User, nr as BookOpen, q as Share2, r as X, rr as Bell, tt as RefreshCw, zn as ChevronLeft } from "./vendor-ui-JvhZ-o4O.js";
import { J as getLevelForPoints, ct as unlockKnowledgeCardForCategory, en as adMobManager, it as recordWeeklyChallengeActivity, nn as soundService, ot as shareQuizResultCard, r as AdBannerSlot, t as recordDailyFeatureActivity, tn as useHaptics, yt as isDailyQuizCompletedToday } from "./index-B0yvYM2v.js";
import { a as markDailyQuizCompletedToday, i as getTodayDailyQuizScore, n as getDailyQuizForToday, o as normalizeQuizDifficulty, r as getTimeUntilMidnight, t as getCorrectOptionIndex } from "./dailyQuizService-RuKmf5_M.js";
import { a as NUMBERS_1_TO_100, i as translateRnaToPeptide, n as BIOSCIENCE_MOLECULES, o as ALPHABET_DATA, r as transcribeDnaToRna } from "./data-content-Bg0Fh9HE.js";
import { t as AdMobRewardedModal } from "./AdMobRewardedModal-DAz4Uxje.js";
import { F as getLocalDateKey, I as getLocalLearningStreak, L as getNextStreakMilestone, P as LEARNING_STREAK_MILESTONES, R as loadLearningStreak, o as getFirestoreDB, z as recordDailyLearningActivity } from "./firestoreService-C_gwAfar.js";
import { C as serverTimestamp, a as getDocs, p as setDoc, r as getDoc, v as collection, y as doc } from "./vendor-firebase-CxKHQKxM.js";
import { t as auth } from "./googleAuth-CR0FcRAG.js";
// src/components/AlphabetLearningModule.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var AlphabetLearningModule = ({ seniorMode = false, onEarnPoints }) => {
	const { light, success } = useHaptics();
	const [selectedLetter, setSelectedLetter] = (0, import_react.useState)(ALPHABET_DATA[0]);
	const [isMuted, setIsMuted] = (0, import_react.useState)(() => soundService.getMuted());
	(0, import_react.useEffect)(() => {
		return soundService.subscribeMute((muted) => setIsMuted(muted));
	}, []);
	const toggleSound = () => {
		const next = !isMuted;
		soundService.setMuted(next);
		setIsMuted(next);
		if (!next) soundService.playSuccess();
	};
	const [practicedLetters, setPracticedLetters] = (0, import_react.useState)(() => {
		try {
			const saved = localStorage.getItem("joyearn_practiced_letters");
			return saved ? new Set(JSON.parse(saved)) : /* @__PURE__ */ new Set(["A"]);
		} catch {
			return /* @__PURE__ */ new Set(["A"]);
		}
	});
	const [quizMode, setQuizMode] = (0, import_react.useState)(false);
	const [quizIndex, setQuizIndex] = (0, import_react.useState)(0);
	const [quizScore, setQuizScore] = (0, import_react.useState)(0);
	const [quizAnswered, setQuizAnswered] = (0, import_react.useState)(false);
	const [quizSelectedOption, setQuizSelectedOption] = (0, import_react.useState)(null);
	const speakText = (text) => {
		light();
		soundService.speakPhonics(text);
	};
	const handleSelectLetter = (item) => {
		light();
		setSelectedLetter(item);
		speakText(`${item.letter}. ${item.word}. Phonics: ${item.phonics}.`);
		setPracticedLetters((prev) => {
			const next = new Set(prev);
			next.add(item.letter);
			try {
				localStorage.setItem("joyearn_practiced_letters", JSON.stringify(Array.from(next)));
			} catch {}
			return next;
		});
	};
	const currentQuizLetter = ALPHABET_DATA[quizIndex % ALPHABET_DATA.length];
	const quizOptions = import_react.useMemo(() => {
		const shuffled = [...ALPHABET_DATA.filter((l) => l.letter !== currentQuizLetter.letter)].sort(() => .5 - Math.random()).slice(0, 2);
		return [currentQuizLetter, ...shuffled].sort(() => .5 - Math.random());
	}, [quizIndex]);
	const handleAnswerQuiz = (chosen) => {
		if (quizAnswered) return;
		setQuizSelectedOption(chosen.letter);
		setQuizAnswered(true);
		if (chosen.letter === currentQuizLetter.letter) {
			soundService.playSuccess();
			success();
			setQuizScore((s) => s + 1);
			onEarnPoints?.(10, `Mastered Letter ${currentQuizLetter.letter} 🔤`);
		} else soundService.playWrong();
	};
	const handleNextQuiz = () => {
		setQuizAnswered(false);
		setQuizSelectedOption(null);
		setQuizIndex((i) => (i + 1) % ALPHABET_DATA.length);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "w-full space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white rounded-3xl p-4 border border-rose-100 shadow-xs flex items-center justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center font-black text-xl",
					children: "🔤"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-black text-slate-800",
					children: seniorMode ? "انگریزی حروف تہجی (A to Z)" : "English Alphabet (A to Z)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-slate-500 font-medium",
					children: "All 26 letters with pronunciation, illustrations, and phonics"
				})] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: toggleSound,
					className: `px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all tap-bounce ${isMuted ? "bg-slate-100 text-slate-500 hover:bg-slate-200" : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 shadow-2xs"}`,
					title: isMuted ? "Sound is muted. Tap to turn sound ON" : "Sound is ON. Tap to mute",
					children: [isMuted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "w-3.5 h-3.5 text-slate-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-3.5 h-3.5 text-emerald-600 animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isMuted ? "Sound OFF" : "Sound ON" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => {
						soundService.playClick();
						setQuizMode(!quizMode);
					},
					className: `px-3 py-1.5 rounded-xl text-xs font-black transition-all tap-bounce ${quizMode ? "bg-rose-500 text-white shadow-xs" : "bg-rose-50 text-rose-700 hover:bg-rose-100"}`,
					children: quizMode ? "Exit Practice" : "Letter Quiz"
				})]
			})]
		}), quizMode ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white rounded-3xl p-5 border border-rose-100 shadow-sm space-y-4 animate-fadeIn",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between text-xs text-slate-500 font-bold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						"Question ",
						quizIndex + 1,
						" of 26"
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-rose-600 font-black",
						children: ["Score: ", quizScore]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center py-4 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-6xl block",
						children: currentQuizLetter.illustration
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-base font-black text-slate-800",
						children: [
							"Which letter does \"",
							currentQuizLetter.word,
							"\" start with?"
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-3 gap-2.5",
					children: quizOptions.map((opt) => {
						const isSelected = quizSelectedOption === opt.letter;
						const isCorrect = opt.letter === currentQuizLetter.letter;
						let btnStyle = "bg-slate-50 border-slate-200 text-slate-800 hover:bg-rose-50 hover:border-rose-300";
						if (quizAnswered) {
							if (isCorrect) btnStyle = "bg-emerald-500 text-white border-emerald-600 shadow-md";
							else if (isSelected) btnStyle = "bg-rose-500 text-white border-rose-600";
							else btnStyle = "bg-slate-50 text-slate-400 border-slate-200 opacity-60";
						}
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => handleAnswerQuiz(opt),
							disabled: quizAnswered,
							className: `py-3.5 rounded-2xl border-2 font-black text-xl transition-all tap-bounce ${btnStyle}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								opt.letter,
								" ",
								opt.lower
							] })
						}, opt.letter);
					})
				}),
				quizAnswered && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-2 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs font-bold text-slate-600",
						children: quizSelectedOption === currentQuizLetter.letter ? "✓ Great job!" : `Correct answer: ${currentQuizLetter.letter} for ${currentQuizLetter.word}`
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: handleNextQuiz,
						className: "px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white text-xs font-black rounded-xl shadow-xs tap-bounce flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Next Letter" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
					})]
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-gradient-to-br from-white via-rose-50/50 to-white rounded-3xl p-4 sm:p-5 border border-rose-200/90 shadow-xs space-y-3.5 overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-500 text-white flex flex-col items-center justify-center shadow-md shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-2xl font-black leading-none",
								children: selectedLetter.letter
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-base font-bold leading-none opacity-90 mt-0.5",
								children: selectedLetter.lower
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 flex-wrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-base sm:text-lg font-black text-slate-900 truncate",
										children: selectedLetter.word
									}), selectedLetter.urduWord && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] text-rose-700 font-extrabold bg-rose-100/80 px-2 py-0.5 rounded-lg border border-rose-200 shrink-0",
										children: selectedLetter.urduWord
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-rose-600 font-bold mt-0.5",
									children: selectedLetter.phonics
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-slate-600 italic mt-1 line-clamp-2",
									children: [
										"\"",
										selectedLetter.sentence,
										"\""
									]
								})
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col items-end gap-1.5 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-3xl sm:text-4xl select-none",
							children: selectedLetter.illustration
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => speakText(`${selectedLetter.letter}. ${selectedLetter.word}. ${selectedLetter.sentence}`),
							className: "p-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-700 tap-bounce border border-rose-200",
							title: "Listen to pronunciation",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-4 h-4" })
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white/90 p-3.5 rounded-2xl border border-rose-200/80 shadow-2xs space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5 text-xs font-black text-rose-700",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-rose-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "AI Learning Hub Explanation" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] font-bold bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full",
								children: "Phonics & Mnemonic"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-700 leading-relaxed font-medium",
							children: selectedLetter.funFact
						}),
						selectedLetter.practiceTips && selectedLetter.practiceTips.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-2 border-t border-rose-100 space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] font-black uppercase tracking-wider text-slate-500 block",
								children: "Handwriting & Pronunciation Steps:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-1.5",
								children: selectedLetter.practiceTips.map((tip, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[11px] bg-slate-50 text-slate-700 px-2 py-0.5 rounded-lg border border-slate-200",
									children: [
										idx + 1,
										". ",
										tip
									]
								}, idx))
							})]
						})
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-white rounded-3xl p-3.5 sm:p-4 border border-rose-100 shadow-xs space-y-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between text-xs text-slate-500 font-bold px-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "All 26 Letters (Tap to Learn & Hear)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-rose-600 font-black",
						children: [practicedLetters.size, "/26 Practiced"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-6 sm:grid-cols-9 gap-1 sm:gap-1.5",
					children: ALPHABET_DATA.map((item) => {
						const isSelected = selectedLetter.letter === item.letter;
						const isPracticed = practicedLetters.has(item.letter);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => handleSelectLetter(item),
							className: `p-1.5 py-2 rounded-xl flex flex-col items-center justify-center transition-all tap-bounce relative select-none ${isSelected ? "bg-rose-500 text-white shadow-md ring-2 ring-rose-400" : isPracticed ? "bg-rose-50/80 hover:bg-rose-100 text-slate-800 border border-rose-200" : "bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/70"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-black leading-tight",
									children: item.letter
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] opacity-80 leading-tight",
									children: item.lower
								}),
								isPracticed && !isSelected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500" })
							]
						}, item.letter);
					})
				})]
			})]
		})]
	});
};
// src/components/NumbersLearningModule.tsx
var NumbersLearningModule = ({ seniorMode = false, onEarnPoints }) => {
	const { light, success } = useHaptics();
	const [selectedNum, setSelectedNum] = (0, import_react.useState)(NUMBERS_1_TO_100[0]);
	const [filterMode, setFilterMode] = (0, import_react.useState)("all");
	const [practiceMode, setPracticeMode] = (0, import_react.useState)(false);
	const [practiceIndex, setPracticeIndex] = (0, import_react.useState)(0);
	const [practiceAnswered, setPracticeAnswered] = (0, import_react.useState)(false);
	const [chosenOption, setChosenOption] = (0, import_react.useState)(null);
	const [score, setScore] = (0, import_react.useState)(0);
	const speakText = (text) => {
		light();
		soundService.speakPhonics(text);
	};
	const handleSelectNumber = (item) => {
		soundService.playClick();
		light();
		setSelectedNum(item);
		speakText(`${item.number}. ${item.word}.`);
	};
	const displayedNumbers = (0, import_react.useMemo)(() => {
		if (filterMode === "even") return NUMBERS_1_TO_100.filter((n) => n.isEven);
		if (filterMode === "odd") return NUMBERS_1_TO_100.filter((n) => !n.isEven);
		if (filterMode === "prime") return NUMBERS_1_TO_100.filter((n) => n.isPrime);
		if (filterMode === "tens") return NUMBERS_1_TO_100.filter((n) => n.number % 10 === 0);
		return NUMBERS_1_TO_100;
	}, [filterMode]);
	const currentChallenge = (0, import_react.useMemo)(() => {
		const start = Math.max(1, practiceIndex * 7 % 94);
		const missingValue = start + (practiceIndex % 3 + 1);
		const sequence = [
			start,
			start + 1,
			start + 2,
			start + 3
		];
		const distractor1 = Math.max(1, missingValue - 2);
		const distractor2 = Math.min(100, missingValue + 2);
		return {
			sequence,
			missingValue,
			options: Array.from(/* @__PURE__ */ new Set([
				missingValue,
				distractor1,
				distractor2
			])).sort(() => .5 - Math.random())
		};
	}, [practiceIndex]);
	const handleAnswerPractice = (val) => {
		if (practiceAnswered) return;
		setChosenOption(val);
		setPracticeAnswered(true);
		if (val === currentChallenge.missingValue) {
			soundService.playSuccess();
			success();
			setScore((s) => s + 1);
			onEarnPoints?.(10, `Completed Math Count Challenge #${practiceIndex + 1} 🔢`);
		} else soundService.playWrong();
	};
	const handleNextPractice = () => {
		setPracticeAnswered(false);
		setChosenOption(null);
		setPracticeIndex((i) => i + 1);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "w-full space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white rounded-3xl p-4 border border-rose-100 shadow-xs flex items-center justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-black text-xl",
					children: "🔢"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-black text-slate-800",
					children: seniorMode ? "گنتی اور اعداد (1 تا 100)" : "Numbers & Counting (1 to 100)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-slate-500 font-medium",
					children: "Complete sequence with words, Roman numerals, and skip-counting"
				})] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: () => {
					soundService.playClick();
					setPracticeMode(!practiceMode);
				},
				className: `px-3 py-1.5 rounded-xl text-xs font-black transition-all tap-bounce ${practiceMode ? "bg-amber-500 text-white shadow-xs" : "bg-amber-50 text-amber-700 hover:bg-amber-100"}`,
				children: practiceMode ? "View Grid" : "Math Practice"
			})]
		}), practiceMode ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white rounded-3xl p-5 border border-rose-100 shadow-sm space-y-4 animate-fadeIn",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between text-xs text-slate-500 font-bold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Counting Challenge #", practiceIndex + 1] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-amber-600 font-black",
						children: ["Score: ", score]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center py-4 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-black text-slate-800",
						children: "Find the missing number in the sequence:"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center justify-center gap-2 flex-wrap",
						children: currentChallenge.sequence.map((n) => {
							const isTarget = n === currentChallenge.missingValue;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `w-14 h-14 rounded-2xl flex items-center justify-center font-black text-lg border-2 ${isTarget ? "bg-amber-100 border-amber-400 text-amber-900 border-dashed animate-pulse" : "bg-slate-50 border-slate-200 text-slate-700"}`,
								children: isTarget ? practiceAnswered ? currentChallenge.missingValue : "?" : n
							}, n);
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-3 gap-2.5",
					children: currentChallenge.options.map((opt) => {
						const isSelected = chosenOption === opt;
						const isCorrect = opt === currentChallenge.missingValue;
						let btnStyle = "bg-slate-50 border-slate-200 text-slate-800 hover:bg-amber-50 hover:border-amber-300";
						if (practiceAnswered) {
							if (isCorrect) btnStyle = "bg-emerald-500 text-white border-emerald-600 shadow-md";
							else if (isSelected) btnStyle = "bg-rose-500 text-white border-rose-600";
							else btnStyle = "bg-slate-50 text-slate-400 border-slate-200 opacity-60";
						}
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => handleAnswerPractice(opt),
							disabled: practiceAnswered,
							className: `py-3.5 rounded-2xl border-2 font-black text-xl transition-all tap-bounce ${btnStyle}`,
							children: opt
						}, opt);
					})
				}),
				practiceAnswered && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-2 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs font-bold text-slate-600",
						children: chosenOption === currentChallenge.missingValue ? "✓ Spot on!" : `The missing number is ${currentChallenge.missingValue}`
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: handleNextPractice,
						className: "px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-black rounded-xl shadow-xs tap-bounce flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Next Question" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
					})]
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-gradient-to-br from-white via-amber-50/40 to-white rounded-3xl p-5 border border-rose-100 shadow-sm space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center font-black text-2xl shadow-md",
								children: selectedNum.number
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-lg font-black text-slate-900",
									children: selectedNum.word
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs text-amber-700 font-bold bg-amber-100 px-2 py-0.5 rounded-lg border border-amber-200",
									children: ["Roman: ", selectedNum.roman]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 mt-1 text-xs text-slate-500",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: selectedNum.isEven ? "Even Number" : "Odd Number" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "•" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: selectedNum.isPrime ? "Prime Number" : "Composite" })
								]
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => speakText(`${selectedNum.number}. ${selectedNum.word}.`),
							className: "p-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-800 tap-bounce",
							title: "Pronounce number",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-4 h-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white/80 p-3 rounded-2xl border border-amber-100 text-xs text-slate-600 flex items-start gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-base shrink-0",
							children: "💡"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "leading-relaxed",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-slate-800",
								children: "Math Fact: "
							}), selectedNum.fact]
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar",
					children: [
						"all",
						"even",
						"odd",
						"prime",
						"tens"
					].map((filter) => {
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => {
								soundService.playClick();
								setFilterMode(filter);
							},
							className: `px-3 py-1.5 rounded-full text-xs font-bold transition-all capitalize tap-bounce shrink-0 ${filterMode === filter ? "bg-rose-500 text-white shadow-xs" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"}`,
							children: [
								filter === "tens" ? "Multiples of 10" : filter,
								" (",
								filter === "all" ? 100 : filter === "even" || filter === "odd" ? 50 : filter === "prime" ? 25 : 10,
								")"
							]
						}, filter);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-3xl p-4 border border-rose-100 shadow-xs space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-xs text-slate-500 font-bold px-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sequence Grid (1 through 100)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-rose-600",
							children: [
								"Showing ",
								displayedNumbers.length,
								" numbers"
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-5 sm:grid-cols-10 gap-1.5 max-h-80 overflow-y-auto p-1 rounded-2xl bg-slate-50/50",
						children: displayedNumbers.map((item) => {
							const isSelected = selectedNum.number === item.number;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => handleSelectNumber(item),
								className: `h-11 rounded-xl flex flex-col items-center justify-center transition-all tap-bounce ${isSelected ? "bg-amber-500 text-white font-black shadow-md scale-105" : "bg-white hover:bg-amber-50 text-slate-800 border border-slate-200/80 font-bold text-xs"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.number }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[8px] opacity-70 leading-none",
									children: item.roman
								})]
							}, item.number);
						})
					})]
				})
			]
		})]
	});
};
// src/components/BioscienceExplorer.tsx
var BioscienceExplorer = ({ seniorMode = false, onEarnPoints }) => {
	const { light, success } = useHaptics();
	const [selectedMolecule, setSelectedMolecule] = (0, import_react.useState)(BIOSCIENCE_MOLECULES[0]);
	const [activeTab, setActiveTab] = (0, import_react.useState)("molecules");
	const [dnaInput, setDnaInput] = (0, import_react.useState)("ATGCGATCGTAA");
	const [transcribedRna, setTranscribedRna] = (0, import_react.useState)(() => transcribeDnaToRna("ATGCGATCGTAA"));
	const [translatedPeptide, setTranslatedPeptide] = (0, import_react.useState)(() => translateRnaToPeptide(transcribeDnaToRna("ATGCGATCGTAA")));
	const [hasCompletedTranslation, setHasCompletedTranslation] = (0, import_react.useState)(false);
	const sampleDnaSequences = [
		{
			label: "Start Coding Sequence",
			seq: "ATGCGATCGTAA"
		},
		{
			label: "Insulin Signal Segment",
			seq: "ATGGCCCTGTGGATGCGC"
		},
		{
			label: "GFP Chromophore Motif",
			seq: "ATGAGCAAAGGAGAAGAA"
		}
	];
	const handleTranscribeAndTranslate = (input) => {
		soundService.playClick();
		light();
		setDnaInput(input);
		const rna = transcribeDnaToRna(input);
		setTranscribedRna(rna);
		const peptide = translateRnaToPeptide(rna);
		setTranslatedPeptide(peptide);
		if (!hasCompletedTranslation && peptide.length > 0) {
			setHasCompletedTranslation(true);
			soundService.playSuccess();
			success();
			onEarnPoints?.(15, "Completed DNA to Protein Translation Experiment 🧬");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "w-full space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white rounded-3xl p-4 border border-rose-100 shadow-xs flex items-center justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-10 h-10 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center font-black text-xl",
					children: "🧬"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-black text-slate-800",
					children: seniorMode ? "حیاتیاتی سائنس اور مالیکیولز" : "Bioscience & Molecular Explorer"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-slate-500 font-medium",
					children: "Proteins (AlphaFold/PDB), DNA Central Dogma, and Molecules of Life"
				})] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-1 bg-slate-100 p-1 rounded-2xl",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => {
						soundService.playClick();
						setActiveTab("molecules");
					},
					className: `px-3 py-1 rounded-xl text-xs font-bold transition-all ${activeTab === "molecules" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"}`,
					children: "Molecules"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => {
						soundService.playClick();
						setActiveTab("dna_transcription");
					},
					className: `px-3 py-1 rounded-xl text-xs font-bold transition-all ${activeTab === "dna_transcription" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"}`,
					children: "DNA Lab"
				})]
			})]
		}), activeTab === "molecules" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-gradient-to-br from-white via-slate-50/50 to-white rounded-3xl p-5 border border-rose-100 shadow-sm space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[10px] font-black uppercase tracking-wider text-cyan-600",
								children: [
									selectedMolecule.category,
									" • ",
									selectedMolecule.organism
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-lg font-black text-slate-900 mt-0.5",
								children: selectedMolecule.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 font-medium",
								children: selectedMolecule.structureType
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-800 text-[11px] font-black",
							children: selectedMolecule.molecularWeight
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-50/80 p-3.5 rounded-2xl border border-slate-200/80 text-xs text-slate-700 leading-relaxed",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "text-slate-900 block mb-1",
							children: "Biological Function:"
						}), selectedMolecule.biologicalRole]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1.5",
						children: "Key Molecular Elements & Active Sites"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-1.5",
						children: selectedMolecule.keyResiduesOrAtoms.map((res) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-white border border-slate-200 text-slate-700 shadow-2xs",
							children: res
						}, res))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [
								selectedMolecule.uniprotId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono text-[10.5px] bg-slate-100 px-2 py-0.5 rounded-md",
									children: ["UniProt: ", selectedMolecule.uniprotId]
								}),
								selectedMolecule.pdbId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono text-[10.5px] bg-slate-100 px-2 py-0.5 rounded-md",
									children: ["PDB: ", selectedMolecule.pdbId]
								}),
								selectedMolecule.pubchemCid && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono text-[10.5px] bg-slate-100 px-2 py-0.5 rounded-md",
									children: ["PubChem CID: ", selectedMolecule.pubchemCid]
								})
							]
						})
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-white rounded-3xl p-4 border border-rose-100 shadow-xs space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-slate-500 font-bold px-1 block",
					children: "Explore Life's Essential Macromolecules"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 sm:grid-cols-3 gap-2",
					children: BIOSCIENCE_MOLECULES.map((mol) => {
						const isSelected = selectedMolecule.id === mol.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => {
								soundService.playClick();
								light();
								setSelectedMolecule(mol);
							},
							className: `p-3 rounded-2xl border text-left transition-all tap-bounce ${isSelected ? "border-cyan-500 bg-cyan-50/70 shadow-sm ring-2 ring-cyan-200" : "border-slate-200/80 bg-white hover:bg-slate-50"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-black text-slate-900 block truncate",
								children: mol.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[10px] text-slate-500 font-medium block truncate mt-0.5",
								children: [
									mol.category,
									" • ",
									mol.structureType.slice(0, 24),
									"..."
								]
							})]
						}, mol.id);
					})
				})]
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white rounded-3xl p-5 border border-rose-100 shadow-sm space-y-4 animate-fadeIn",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-sm font-black text-slate-900",
					children: "DNA to Protein Central Dogma Lab"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-500 mt-0.5",
					children: "Type or select a DNA coding strand to transcribe mRNA and translate into functional amino acids."
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-1.5 flex-wrap",
					children: sampleDnaSequences.map((sample) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => handleTranscribeAndTranslate(sample.seq),
						className: "px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold tap-bounce",
						children: sample.label
					}, sample.seq))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-[11px] font-bold text-slate-600 uppercase tracking-wider block",
						children: "Template DNA Strand (A, T, C, G)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						value: dnaInput,
						onChange: (e) => handleTranscribeAndTranslate(e.target.value.toUpperCase().replace(/[^ATCG]/g, "")),
						placeholder: "e.g. ATGCGATCGTAA",
						className: "w-full px-3.5 py-2.5 font-mono text-sm uppercase rounded-2xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200 font-bold tracking-widest text-slate-800"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3.5 bg-blue-50/70 rounded-2xl border border-blue-200/80 space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-[11px] font-bold text-blue-900",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Transcribed Messenger RNA (mRNA)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] text-blue-600 font-normal",
							children: "Replaces T with U"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-mono text-sm tracking-widest text-blue-950 font-black break-all",
						children: transcribedRna || "(Enter DNA bases above)"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3.5 bg-emerald-50/70 rounded-2xl border border-emerald-200/80 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-[11px] font-bold text-emerald-900",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Translated Polypeptide Chain" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[10px] text-emerald-700",
							children: [translatedPeptide.length, " Amino Acids"]
						})]
					}), translatedPeptide.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-emerald-700 italic",
						children: "Enter at least 3 nucleotides (1 codon) to translate."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-1.5 pt-1",
						children: translatedPeptide.map((aa, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-2 bg-white rounded-xl border border-emerald-300 shadow-2xs text-center min-w-14",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] font-mono text-slate-400 block",
									children: aa.codon
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-black text-emerald-800 block",
									children: aa.aminoAcid
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] text-slate-500 block truncate max-w-16",
									children: aa.name.split(" ")[0]
								})
							]
						}, idx))
					})]
				})
			]
		})]
	});
};
// src/components/LearningStreakCard.tsx
var WEEKDAY_LABELS = [
	"S",
	"M",
	"T",
	"W",
	"T",
	"F",
	"S"
];
var LearningStreakCard = ({ streak, seniorMode = false, recentMilestoneNotice = null }) => {
	const today = (0, import_react.useMemo)(() => /* @__PURE__ */ new Date(), []);
	const todayKey = (0, import_react.useMemo)(() => getLocalDateKey(today), [today]);
	const [viewYear, setViewYear] = (0, import_react.useState)(today.getFullYear());
	const [viewMonth, setViewMonth] = (0, import_react.useState)(today.getMonth());
	const [showCalendar, setShowCalendar] = (0, import_react.useState)(true);
	const completedSet = (0, import_react.useMemo)(() => new Set(streak.completedDates), [streak.completedDates]);
	const monthMeta = (0, import_react.useMemo)(() => {
		const firstDay = new Date(viewYear, viewMonth, 1);
		const startWeekday = firstDay.getDay();
		const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
		const label = firstDay.toLocaleDateString(void 0, {
			month: "long",
			year: "numeric"
		});
		const cells = [];
		for (let i = 0; i < startWeekday; i++) cells.push({
			day: null,
			dateKey: null
		});
		for (let day = 1; day <= daysInMonth; day++) {
			const mStr = String(viewMonth + 1).padStart(2, "0");
			const dStr = String(day).padStart(2, "0");
			cells.push({
				day,
				dateKey: `${viewYear}-${mStr}-${dStr}`
			});
		}
		return {
			label,
			cells
		};
	}, [viewYear, viewMonth]);
	const isCurrentMonth = viewYear === today.getFullYear() && viewMonth === today.getMonth();
	const handlePrevMonth = () => {
		if (viewMonth === 0) {
			setViewMonth(11);
			setViewYear((y) => y - 1);
		} else setViewMonth((m) => m - 1);
	};
	const handleNextMonth = () => {
		if (isCurrentMonth) return;
		if (viewMonth === 11) {
			setViewMonth(0);
			setViewYear((y) => y + 1);
		} else setViewMonth((m) => m + 1);
	};
	const nextMilestone = getNextStreakMilestone(streak.currentStreak, streak.claimedMilestones);
	const progressPct = nextMilestone ? Math.min(100, Math.round(streak.currentStreak / nextMilestone.days * 100)) : 100;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Daily Learning Streak",
		className: "bg-white rounded-3xl p-4 border border-rose-200/80 shadow-xs space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-9 h-9 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "w-5 h-5 text-rose-500 fill-rose-500/20" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: `font-black text-slate-900 leading-tight truncate ${seniorMode ? "text-base" : "text-sm"}`,
							children: seniorMode ? "روزانہ سیکھنے کا سلسلہ" : "Daily Learning Streak"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-medium text-slate-500 truncate",
							children: streak.completedToday ? seniorMode ? "آج کا سبق مکمل ہو گیا ✓" : "Completed today ✓ Come back tomorrow" : seniorMode ? "آج کوئی بھی سبق یا کوئز مکمل کریں" : "Complete any lesson or quiz today"
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setShowCalendar((v) => !v),
					className: "px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-bold flex items-center gap-1 shrink-0 transition-colors",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: showCalendar ? "Hide" : "Calendar" })]
				})]
			}),
			recentMilestoneNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-3 py-2 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 text-rose-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: recentMilestoneNotice })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-rose-50/70 border border-rose-100 px-3 py-2.5 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] font-bold uppercase tracking-wider text-rose-700 block",
						children: seniorMode ? "موجودہ سلسلہ" : "Current Streak"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-lg font-black text-slate-900 leading-none",
						children: [
							streak.currentStreak,
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-bold text-slate-500",
								children: streak.currentStreak === 1 ? "day" : "days"
							})
						]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: `w-5 h-5 ${streak.completedToday ? "text-rose-500 fill-rose-500" : "text-rose-300"}` })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-slate-50 border border-slate-200/80 px-3 py-2.5 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] font-bold uppercase tracking-wider text-slate-500 block",
						children: seniorMode ? "بہترین سلسلہ" : "Best Streak"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-lg font-black text-slate-900 leading-none",
						children: [
							streak.bestStreak,
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-bold text-slate-500",
								children: streak.bestStreak === 1 ? "day" : "days"
							})
						]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-5 h-5 text-amber-500" })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-[11px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-bold text-slate-700",
							children: nextMilestone ? `Next milestone: ${nextMilestone.days} days (+${nextMilestone.points} in-app pts)` : "All 30-day learning milestones unlocked!"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-extrabold text-rose-600",
							children: nextMilestone ? `${Math.min(streak.currentStreak, nextMilestone.days)}/${nextMilestone.days}` : "100%"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-full h-1.5 bg-rose-100 rounded-full overflow-hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-full bg-rose-500 rounded-full transition-all duration-300",
							style: { width: `${progressPct}%` }
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-[10px] text-slate-400 font-medium",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Free learning milestones: ", LEARNING_STREAK_MILESTONES.map((m) => `${m.days}d`).join(" · ")] }), streak.completedToday && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-0.5 text-emerald-600 font-bold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3 h-3" }), "Today saved"]
						})]
					})
				]
			}),
			showCalendar && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pt-2.5 border-t border-rose-100/80 space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handlePrevMonth,
							"aria-label": "Previous month",
							className: "p-1 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-extrabold text-slate-800",
							children: monthMeta.label
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleNextMonth,
							disabled: isCurrentMonth,
							"aria-label": "Next month",
							className: `p-1 rounded-lg transition-colors ${isCurrentMonth ? "text-slate-300 cursor-not-allowed" : "text-slate-500 hover:bg-rose-50 hover:text-rose-600"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4" })
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-7 gap-1 text-center",
					children: [WEEKDAY_LABELS.map((wd, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] font-bold text-slate-400 py-0.5",
						children: wd
					}, idx)), monthMeta.cells.map((cell, idx) => {
						if (!cell.day || !cell.dateKey) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-7" }, `empty-${idx}`);
						const isDone = completedSet.has(cell.dateKey);
						const isToday = cell.dateKey === todayKey;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							title: isDone ? `${cell.dateKey}: Learning completed` : cell.dateKey,
							className: `h-7 rounded-lg flex items-center justify-center text-[11px] font-bold transition-colors ${isDone ? "bg-rose-500 text-white shadow-2xs" : isToday ? "bg-rose-50 text-rose-700 ring-1 ring-rose-400" : "text-slate-600"}`,
							children: cell.day
						}, cell.dateKey);
					})]
				})]
			})
		]
	});
};
// src/services/offlineLearningService.ts
var DB_NAME = "joyearn_offline_learning_db";
var DB_VERSION = 1;
var STORE_PACKS = "lesson_packs";
var STORE_CHECKPOINTS = "download_checkpoints";
var FALLBACK_PACKS_KEY = "joyearn_offline_packs_fallback_v1";
var FALLBACK_CHECKPOINTS_KEY = "joyearn_offline_checkpoints_fallback_v1";
var PROGRESS_QUEUE_KEY = "joyearn_offline_progress_queue_v1";
var COMPLETED_LESSONS_KEY = "joyearn_offline_completed_lessons_v1";
var MIN_FREE_STORAGE_BYTES = 5242880;
var MAX_ITEMS_PER_PACK = 25;
var activeDownloads = /* @__PURE__ */ new Set();
function isAuthenticatedUid(uid) {
	return Boolean(uid && uid !== "guest" && uid !== "local");
}
function computeItemsChecksum(items) {
	let hash = 2166136261;
	for (const item of items) {
		const str = `${item.id}|${item.question}|${item.correctIndex}|${item.options.length}`;
		for (let i = 0; i < str.length; i++) {
			hash ^= str.charCodeAt(i);
			hash = Math.imul(hash, 16777619);
		}
	}
	return `chk_${(hash >>> 0).toString(16)}`;
}
function formatStorageBytes(bytes) {
	if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
	if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(2)} MB`;
	return `${(bytes / 1073741824).toFixed(2)} GB`;
}
/**
* Builds authorized offline lesson packs directly from existing JoyEarn curriculum quizzes.
* Never duplicates lessons or auto-downloads external videos.
*/
function buildAuthorizedOfflineCatalog(quizzes) {
	const byCategory = /* @__PURE__ */ new Map();
	for (const q of quizzes) {
		if (!q || !q.id || !q.question || !Array.isArray(q.options) || q.options.length < 2) continue;
		const category = (q.category || "General").trim();
		const list = byCategory.get(category) || [];
		if (list.length >= MAX_ITEMS_PER_PACK) continue;
		const correctIndex = typeof q.correctAnswer === "number" ? q.correctAnswer : typeof q.correctIndex === "number" ? q.correctIndex : 0;
		list.push({
			id: q.id,
			category,
			difficulty: String(q.difficulty || "Beginner"),
			question: q.question,
			urduQuestion: q.urduQuestion,
			options: q.options,
			correctIndex,
			fact: q.fact,
			explanation: q.explanation,
			points: typeof q.points === "number" && q.points > 0 ? q.points : 10
		});
		byCategory.set(category, list);
	}
	const catalog = [];
	byCategory.forEach((items, category) => {
		if (items.length === 0) return;
		const packId = `pack_${category.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") || "general"}`;
		const serialized = JSON.stringify(items);
		const estimatedBytes = new Blob([serialized]).size;
		catalog.push({
			packId,
			category,
			title: `${category} Study Pack`,
			itemCount: items.length,
			estimatedBytes,
			checksum: computeItemsChecksum(items),
			authorizedForOffline: true,
			items
		});
	});
	return catalog.sort((a, b) => a.category.localeCompare(b.category));
}
/**
* Verifies that a downloaded pack is complete and uncorrupted.
*/
function verifyDownloadedPackIntegrity(pack) {
	if (!pack || !pack.packId || !Array.isArray(pack.items)) return false;
	if (pack.items.length === 0 || pack.items.length !== pack.itemCount) return false;
	return computeItemsChecksum(pack.items) === pack.checksum;
}
function openOfflineDb() {
	if (typeof indexedDB === "undefined") return Promise.resolve(null);
	return new Promise((resolve) => {
		try {
			const req = indexedDB.open(DB_NAME, DB_VERSION);
			req.onupgradeneeded = () => {
				const dbInst = req.result;
				if (!dbInst.objectStoreNames.contains(STORE_PACKS)) dbInst.createObjectStore(STORE_PACKS, { keyPath: "packId" });
				if (!dbInst.objectStoreNames.contains(STORE_CHECKPOINTS)) dbInst.createObjectStore(STORE_CHECKPOINTS, { keyPath: "packId" });
			};
			req.onsuccess = () => resolve(req.result);
			req.onerror = () => resolve(null);
		} catch {
			resolve(null);
		}
	});
}
function readFallbackMap(key) {
	if (typeof localStorage === "undefined") return {};
	try {
		const raw = localStorage.getItem(key);
		return raw ? JSON.parse(raw) : {};
	} catch {
		return {};
	}
}
function writeFallbackMap(key, map) {
	if (typeof localStorage === "undefined") return false;
	try {
		localStorage.setItem(key, JSON.stringify(map));
		return true;
	} catch {
		return false;
	}
}
async function listDownloadedPacks() {
	const idb = await openOfflineDb();
	if (idb) return new Promise((resolve) => {
		try {
			const req = idb.transaction(STORE_PACKS, "readonly").objectStore(STORE_PACKS).getAll();
			req.onsuccess = () => resolve(req.result || []);
			req.onerror = () => resolve([]);
		} catch {
			resolve([]);
		}
	});
	return Object.values(readFallbackMap(FALLBACK_PACKS_KEY));
}
async function getDownloadedPack(packId) {
	const idb = await openOfflineDb();
	if (idb) return new Promise((resolve) => {
		try {
			const req = idb.transaction(STORE_PACKS, "readonly").objectStore(STORE_PACKS).get(packId);
			req.onsuccess = () => resolve(req.result || null);
			req.onerror = () => resolve(null);
		} catch {
			resolve(null);
		}
	});
	return readFallbackMap(FALLBACK_PACKS_KEY)[packId] || null;
}
async function saveDownloadedPackRecord(pack) {
	const idb = await openOfflineDb();
	if (idb) {
		await new Promise((resolve, reject) => {
			try {
				const tx = idb.transaction(STORE_PACKS, "readwrite");
				tx.objectStore(STORE_PACKS).put(pack);
				tx.oncomplete = () => resolve();
				tx.onerror = () => reject(tx.error || /* @__PURE__ */ new Error("IndexedDB write failed"));
			} catch (err) {
				reject(err);
			}
		});
		return;
	}
	const map = readFallbackMap(FALLBACK_PACKS_KEY);
	map[pack.packId] = pack;
	if (!writeFallbackMap(FALLBACK_PACKS_KEY, map)) {
		const err = /* @__PURE__ */ new Error("Device storage quota exceeded.");
		err.name = "QuotaExceededError";
		throw err;
	}
}
async function removeDownloadedPack(packId) {
	const idb = await openOfflineDb();
	if (idb) {
		await new Promise((resolve) => {
			try {
				const tx = idb.transaction([STORE_PACKS, STORE_CHECKPOINTS], "readwrite");
				tx.objectStore(STORE_PACKS).delete(packId);
				tx.objectStore(STORE_CHECKPOINTS).delete(packId);
				tx.oncomplete = () => resolve();
				tx.onerror = () => resolve();
			} catch {
				resolve();
			}
		});
		return;
	}
	const packs = readFallbackMap(FALLBACK_PACKS_KEY);
	delete packs[packId];
	writeFallbackMap(FALLBACK_PACKS_KEY, packs);
	const cps = readFallbackMap(FALLBACK_CHECKPOINTS_KEY);
	delete cps[packId];
	writeFallbackMap(FALLBACK_CHECKPOINTS_KEY, cps);
}
async function listDownloadCheckpoints() {
	const idb = await openOfflineDb();
	if (idb) return new Promise((resolve) => {
		try {
			const req = idb.transaction(STORE_CHECKPOINTS, "readonly").objectStore(STORE_CHECKPOINTS).getAll();
			req.onsuccess = () => resolve(req.result || []);
			req.onerror = () => resolve([]);
		} catch {
			resolve([]);
		}
	});
	return Object.values(readFallbackMap(FALLBACK_CHECKPOINTS_KEY));
}
async function saveCheckpoint(cp) {
	const idb = await openOfflineDb();
	if (idb) {
		await new Promise((resolve, reject) => {
			try {
				const tx = idb.transaction(STORE_CHECKPOINTS, "readwrite");
				tx.objectStore(STORE_CHECKPOINTS).put(cp);
				tx.oncomplete = () => resolve();
				tx.onerror = () => reject(tx.error || /* @__PURE__ */ new Error("Checkpoint save failed"));
			} catch (err) {
				reject(err);
			}
		});
		return;
	}
	const cps = readFallbackMap(FALLBACK_CHECKPOINTS_KEY);
	cps[cp.packId] = cp;
	if (!writeFallbackMap(FALLBACK_CHECKPOINTS_KEY, cps)) {
		const err = /* @__PURE__ */ new Error("Device storage quota exceeded.");
		err.name = "QuotaExceededError";
		throw err;
	}
}
async function deleteCheckpoint(packId) {
	const idb = await openOfflineDb();
	if (idb) {
		await new Promise((resolve) => {
			try {
				const tx = idb.transaction(STORE_CHECKPOINTS, "readwrite");
				tx.objectStore(STORE_CHECKPOINTS).delete(packId);
				tx.oncomplete = () => resolve();
				tx.onerror = () => resolve();
			} catch {
				resolve();
			}
		});
		return;
	}
	const cps = readFallbackMap(FALLBACK_CHECKPOINTS_KEY);
	delete cps[packId];
	writeFallbackMap(FALLBACK_CHECKPOINTS_KEY, cps);
}
/**
* Queries real device storage quota via StorageManager API and computes offline packs footprint.
*/
async function getOfflineStorageQuotaInfo() {
	const offlinePacksBytes = (await listDownloadedPacks()).reduce((sum, p) => sum + (p.sizeBytes || 0), 0);
	if (typeof navigator !== "undefined" && navigator.storage && typeof navigator.storage.estimate === "function") try {
		const est = await navigator.storage.estimate();
		const quotaBytes = est.quota || 0;
		const usedBytes = est.usage || 0;
		const remainingBytes = Math.max(0, quotaBytes - usedBytes);
		return {
			supported: quotaBytes > 0,
			usedBytes,
			quotaBytes,
			remainingBytes,
			offlinePacksBytes,
			lowStorage: quotaBytes > 0 && remainingBytes < 5242880
		};
	} catch {}
	return {
		supported: false,
		usedBytes: offlinePacksBytes,
		quotaBytes: 0,
		remainingBytes: 0,
		offlinePacksBytes,
		lowStorage: false
	};
}
/**
* Checks whether a storage quota check permits downloading a pack of `requiredBytes`.
*/
function hasEnoughStorageForPack(quota, requiredBytes) {
	if (!quota.supported) return true;
	return quota.remainingBytes >= requiredBytes + MIN_FREE_STORAGE_BYTES;
}
/**
* Downloads (or safely resumes an interrupted download of) an authorized offline lesson pack.
* - Prevents duplicate concurrent or already-complete downloads.
* - Checks storage quota before persisting.
* - Supports AbortSignal so interrupted downloads save a checkpoint and resume cleanly.
*/
async function downloadOrResumeOfflinePack(entry, opts) {
	if (!entry.authorizedForOffline) return {
		success: false,
		error: "This content is not authorized for offline storage."
	};
	if (activeDownloads.has(entry.packId)) return {
		success: false,
		error: "This lesson pack is already downloading."
	};
	const existing = await getDownloadedPack(entry.packId);
	if (existing && verifyDownloadedPackIntegrity(existing) && existing.checksum === entry.checksum) {
		opts?.onProgress?.(100, existing.itemCount, existing.itemCount);
		return {
			success: true,
			alreadyDownloaded: true,
			pack: existing
		};
	}
	const quota = opts?.quotaOverride || await getOfflineStorageQuotaInfo();
	if (!hasEnoughStorageForPack(quota, entry.estimatedBytes)) return {
		success: false,
		error: `Not enough device storage available (${formatStorageBytes(quota.remainingBytes)} remaining). Remove old packs to free space.`
	};
	activeDownloads.add(entry.packId);
	try {
		const existingCp = (await listDownloadCheckpoints()).find((c) => c.packId === entry.packId && c.expectedChecksum === entry.checksum);
		const savedItems = existingCp ? [...existingCp.savedItems] : [];
		const total = entry.items.length;
		const chunkSize = Math.max(1, Math.ceil(total / 5));
		opts?.onProgress?.(Math.round(savedItems.length / total * 100), savedItems.length, total);
		for (let i = savedItems.length; i < total; i += chunkSize) {
			if (opts?.signal?.aborted) {
				await saveCheckpoint({
					packId: entry.packId,
					category: entry.category,
					title: entry.title,
					totalItems: total,
					savedItems,
					expectedChecksum: entry.checksum,
					updatedAt: Date.now()
				});
				return {
					success: false,
					interrupted: true,
					error: `Download paused at ${Math.round(savedItems.length / total * 100)}%. Tap Resume to continue.`
				};
			}
			const slice = entry.items.slice(i, i + chunkSize);
			savedItems.push(...slice);
			await saveCheckpoint({
				packId: entry.packId,
				category: entry.category,
				title: entry.title,
				totalItems: total,
				savedItems,
				expectedChecksum: entry.checksum,
				updatedAt: Date.now()
			});
			const pct = Math.min(99, Math.round(savedItems.length / total * 100));
			opts?.onProgress?.(pct, savedItems.length, total);
			await new Promise((r) => setTimeout(r, 45));
		}
		const finalPack = {
			packId: entry.packId,
			category: entry.category,
			title: entry.title,
			itemCount: savedItems.length,
			sizeBytes: new Blob([JSON.stringify(savedItems)]).size,
			checksum: computeItemsChecksum(savedItems),
			downloadedAt: (/* @__PURE__ */ new Date()).toISOString(),
			items: savedItems
		};
		if (!verifyDownloadedPackIntegrity(finalPack) || finalPack.checksum !== entry.checksum) {
			await deleteCheckpoint(entry.packId);
			return {
				success: false,
				error: "Downloaded lesson pack failed integrity verification. Please retry."
			};
		}
		await saveDownloadedPackRecord(finalPack);
		await deleteCheckpoint(entry.packId);
		opts?.onProgress?.(100, finalPack.itemCount, finalPack.itemCount);
		return {
			success: true,
			pack: finalPack
		};
	} catch (err) {
		const errObj = err;
		if (errObj?.name === "QuotaExceededError") return {
			success: false,
			error: "Device storage is full. Remove downloaded lessons to free space and retry."
		};
		return {
			success: false,
			error: errObj?.message || "Download failed. Please retry."
		};
	} finally {
		activeDownloads.delete(entry.packId);
	}
}
function getOfflineCompletedLessonIds(uid) {
	if (typeof localStorage === "undefined") return [];
	try {
		const raw = localStorage.getItem(`${COMPLETED_LESSONS_KEY}_${uid || "local"}`);
		const parsed = raw ? JSON.parse(raw) : [];
		return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
	} catch {
		return [];
	}
}
function saveOfflineCompletedLessonIds(uid, ids) {
	if (typeof localStorage === "undefined") return;
	try {
		const unique = Array.from(new Set(ids));
		localStorage.setItem(`${COMPLETED_LESSONS_KEY}_${uid || "local"}`, JSON.stringify(unique));
	} catch {}
}
function getOfflineProgressQueue(uid) {
	if (typeof localStorage === "undefined") return [];
	try {
		const raw = localStorage.getItem(PROGRESS_QUEUE_KEY);
		const all = raw ? JSON.parse(raw) : [];
		if (!Array.isArray(all)) return [];
		return uid ? all.filter((item) => item.uid === uid) : all;
	} catch {
		return [];
	}
}
function writeOfflineProgressQueue(items) {
	if (typeof localStorage === "undefined") return;
	try {
		localStorage.setItem(PROGRESS_QUEUE_KEY, JSON.stringify(items));
	} catch {}
}
/**
* Conflict-free set-union merge so syncing never overwrites newer valid progress from another device.
*/
function mergeOfflineProgressSets(remoteIds, localIds) {
	return Array.from(/* @__PURE__ */ new Set([...remoteIds, ...localIds]));
}
/**
* Records a completed offline lesson idempotently.
* - Returns `isDuplicate: true` if already completed so no duplicate progress or points are awarded.
* - Queues for account sync (`status: 'pending_sync'`) without faking sync success while offline.
*/
function recordOfflineLessonCompletion(uid, packId, lessonId) {
	const effectiveUid = uid || "local";
	const existingCompleted = getOfflineCompletedLessonIds(effectiveUid);
	if (existingCompleted.includes(lessonId)) return {
		recorded: false,
		isDuplicate: true,
		pendingCount: getOfflineProgressQueue(effectiveUid).filter((i) => i.status === "pending_sync").length
	};
	saveOfflineCompletedLessonIds(effectiveUid, [...existingCompleted, lessonId]);
	const entryKey = `${effectiveUid}::${packId}::${lessonId}`;
	const allQueue = getOfflineProgressQueue();
	if (!allQueue.some((i) => i.entryKey === entryKey)) {
		allQueue.push({
			entryKey,
			uid: effectiveUid,
			packId,
			lessonId,
			completedAt: (/* @__PURE__ */ new Date()).toISOString(),
			status: "pending_sync"
		});
		writeOfflineProgressQueue(allQueue);
	}
	return {
		recorded: true,
		isDuplicate: false,
		pendingCount: allQueue.filter((i) => i.uid === effectiveUid && i.status === "pending_sync").length
	};
}
/**
* Synchronizes queued offline lesson completions to Firestore `/users/{uid}/offline_learning_progress/{packId}`
* using conflict-free union merge. Never fakes sync success if offline or unauthenticated.
*/
async function syncOfflineLearningProgress(uid) {
	const effectiveUid = uid || "local";
	const allQueue = getOfflineProgressQueue();
	const pendingForUser = allQueue.filter((i) => i.uid === effectiveUid && i.status === "pending_sync");
	if (pendingForUser.length === 0) return {
		success: true,
		syncedCount: 0,
		pendingCount: 0
	};
	if (typeof navigator !== "undefined" && navigator.onLine === false) return {
		success: false,
		syncedCount: 0,
		pendingCount: pendingForUser.length,
		error: "Offline — progress is safely queued and will sync when internet returns."
	};
	const db = getFirestoreDB();
	if (!isAuthenticatedUid(uid) || !db || !auth?.currentUser || auth.currentUser.uid !== uid) return {
		success: false,
		syncedCount: 0,
		pendingCount: pendingForUser.length,
		error: "Sign in with your Google account to sync offline progress to the cloud."
	};
	const byPack = /* @__PURE__ */ new Map();
	for (const item of pendingForUser) {
		const list = byPack.get(item.packId) || [];
		list.push(item);
		byPack.set(item.packId, list);
	}
	let syncedCount = 0;
	const syncedKeys = /* @__PURE__ */ new Set();
	try {
		for (const [packId, items] of byPack.entries()) {
			const ref = doc(db, "users", uid, "offline_learning_progress", packId);
			const snap = await getDoc(ref);
			const merged = mergeOfflineProgressSets(snap.exists() && Array.isArray(snap.data().completedLessonIds) ? snap.data().completedLessonIds : [], items.map((i) => i.lessonId));
			await setDoc(ref, {
				uid,
				packId,
				completedLessonIds: merged,
				completedCount: merged.length,
				lastSyncedAt: serverTimestamp(),
				updatedAtIso: (/* @__PURE__ */ new Date()).toISOString()
			}, { merge: true });
			saveOfflineCompletedLessonIds(uid, mergeOfflineProgressSets(getOfflineCompletedLessonIds(uid), merged));
			items.forEach((i) => syncedKeys.add(i.entryKey));
			syncedCount += items.length;
		}
		const updatedQueue = allQueue.map((item) => syncedKeys.has(item.entryKey) ? {
			...item,
			status: "synced"
		} : item);
		writeOfflineProgressQueue(updatedQueue);
		const remainingPending = updatedQueue.filter((i) => i.uid === uid && i.status === "pending_sync").length;
		return {
			success: true,
			syncedCount,
			pendingCount: remainingPending
		};
	} catch (err) {
		const msg = err?.message || "Cloud sync failed. Will retry when online.";
		return {
			success: false,
			syncedCount,
			pendingCount: pendingForUser.length - syncedCount,
			error: msg
		};
	}
}
/**
* Loads synced offline learning completions from Firestore on login/device switch
* and merges them into local state without overwriting newer local progress.
*/
async function loadSyncedOfflineProgress(uid) {
	const localIds = getOfflineCompletedLessonIds(uid);
	const db = getFirestoreDB();
	if (!isAuthenticatedUid(uid) || !db || !auth?.currentUser || auth.currentUser.uid !== uid || typeof navigator !== "undefined" && navigator.onLine === false) return localIds;
	try {
		const colRef = collection(db, "users", uid, "offline_learning_progress");
		const snap = await getDocs(colRef);
		const remoteIds = [];
		snap.forEach((docSnap) => {
			const data = docSnap.data();
			if (Array.isArray(data.completedLessonIds)) {
				for (const id of data.completedLessonIds) if (typeof id === "string") remoteIds.push(id);
			}
		});
		const merged = mergeOfflineProgressSets(remoteIds, localIds);
		saveOfflineCompletedLessonIds(uid, merged);
		return merged;
	} catch {
		return localIds;
	}
}
// src/components/OfflineLearningPanel.tsx
var OfflineLearningPanel = ({ quizzes, userUid, seniorMode, onCompleteLesson, onRecordStreakActivity }) => {
	const catalog = (0, import_react.useMemo)(() => buildAuthorizedOfflineCatalog(quizzes), [quizzes]);
	const [isExpanded, setIsExpanded] = (0, import_react.useState)(false);
	const [downloadedMap, setDownloadedMap] = (0, import_react.useState)({});
	const [checkpointMap, setCheckpointMap] = (0, import_react.useState)({});
	const [corruptedIds, setCorruptedIds] = (0, import_react.useState)({});
	const [progressMap, setProgressMap] = (0, import_react.useState)({});
	const [downloadingId, setDownloadingId] = (0, import_react.useState)(null);
	const [packErrorMap, setPackErrorMap] = (0, import_react.useState)({});
	const [quotaInfo, setQuotaInfo] = (0, import_react.useState)(null);
	const [completedIds, setCompletedIds] = (0, import_react.useState)(() => getOfflineCompletedLessonIds(userUid));
	const [pendingSyncCount, setPendingSyncCount] = (0, import_react.useState)(() => getOfflineProgressQueue(userUid).filter((i) => i.status === "pending_sync").length);
	const [isOffline, setIsOffline] = (0, import_react.useState)(() => typeof navigator !== "undefined" ? navigator.onLine === false : false);
	const [isSyncing, setIsSyncing] = (0, import_react.useState)(false);
	const [syncNotice, setSyncNotice] = (0, import_react.useState)(null);
	const [activePack, setActivePack] = (0, import_react.useState)(null);
	const [lessonIdx, setLessonIdx] = (0, import_react.useState)(0);
	const [selectedOption, setSelectedOption] = (0, import_react.useState)(null);
	const [answered, setAnswered] = (0, import_react.useState)(false);
	const abortControllerRef = (0, import_react.useRef)(null);
	const refreshStorageState = (0, import_react.useCallback)(async () => {
		const [packs, cps, quota] = await Promise.all([
			listDownloadedPacks(),
			listDownloadCheckpoints(),
			getOfflineStorageQuotaInfo()
		]);
		const nextPacks = {};
		const nextCorrupted = {};
		for (const p of packs) {
			nextPacks[p.packId] = p;
			if (!verifyDownloadedPackIntegrity(p)) nextCorrupted[p.packId] = true;
		}
		const nextCps = {};
		for (const c of cps) nextCps[c.packId] = c;
		setDownloadedMap(nextPacks);
		setCorruptedIds(nextCorrupted);
		setCheckpointMap(nextCps);
		setQuotaInfo(quota);
	}, []);
	const refreshProgressCounts = (0, import_react.useCallback)(() => {
		setCompletedIds(getOfflineCompletedLessonIds(userUid));
		setPendingSyncCount(getOfflineProgressQueue(userUid).filter((i) => i.status === "pending_sync").length);
	}, [userUid]);
	const handleSyncNow = (0, import_react.useCallback)(async (silent = false) => {
		if (isSyncing) return;
		setIsSyncing(true);
		if (!silent) setSyncNotice(null);
		const res = await syncOfflineLearningProgress(userUid);
		setIsSyncing(false);
		refreshProgressCounts();
		if (res.success) {
			if (res.syncedCount > 0) setSyncNotice({
				type: "ok",
				text: `Synced ${res.syncedCount} offline lesson${res.syncedCount === 1 ? "" : "s"} to your account.`
			});
			else if (!silent) setSyncNotice({
				type: "ok",
				text: "All offline learning progress is up to date."
			});
		} else if (!silent && res.error) setSyncNotice({
			type: "warn",
			text: res.error
		});
	}, [
		isSyncing,
		refreshProgressCounts,
		userUid
	]);
	(0, import_react.useEffect)(() => {
		refreshStorageState();
		refreshProgressCounts();
		loadSyncedOfflineProgress(userUid).then((merged) => {
			setCompletedIds(merged);
		});
		if (typeof navigator === "undefined" || navigator.onLine !== false) handleSyncNow(true);
	}, [userUid]);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		const onOffline = () => {
			setIsOffline(true);
			setSyncNotice({
				type: "warn",
				text: "Offline mode active — downloaded lessons work without internet."
			});
		};
		const onOnline = () => {
			setIsOffline(false);
			handleSyncNow(false);
		};
		window.addEventListener("offline", onOffline);
		window.addEventListener("online", onOnline);
		return () => {
			window.removeEventListener("offline", onOffline);
			window.removeEventListener("online", onOnline);
		};
	}, [handleSyncNow]);
	(0, import_react.useEffect)(() => {
		return () => {
			abortControllerRef.current?.abort();
		};
	}, []);
	const handleDownloadOrResume = async (entry) => {
		if (downloadingId) return;
		soundService.playClick();
		setDownloadingId(entry.packId);
		setPackErrorMap((prev) => {
			const next = { ...prev };
			delete next[entry.packId];
			return next;
		});
		const controller = new AbortController();
		abortControllerRef.current = controller;
		const result = await downloadOrResumeOfflinePack(entry, {
			signal: controller.signal,
			onProgress: (pct) => {
				setProgressMap((prev) => ({
					...prev,
					[entry.packId]: pct
				}));
			}
		});
		abortControllerRef.current = null;
		setDownloadingId(null);
		if (!result.success && result.error) setPackErrorMap((prev) => ({
			...prev,
			[entry.packId]: result.error
		}));
		else if (result.success) soundService.playCoin();
		await refreshStorageState();
	};
	const handlePauseDownload = () => {
		soundService.playClick();
		abortControllerRef.current?.abort();
	};
	const handleRemovePack = async (packId) => {
		soundService.playClick();
		await removeDownloadedPack(packId);
		if (activePack?.packId === packId) setActivePack(null);
		setProgressMap((prev) => {
			const next = { ...prev };
			delete next[packId];
			return next;
		});
		setPackErrorMap((prev) => {
			const next = { ...prev };
			delete next[packId];
			return next;
		});
		await refreshStorageState();
	};
	const handleOpenOfflinePack = async (packId) => {
		soundService.playClick();
		const stored = await getDownloadedPack(packId);
		if (!stored || !verifyDownloadedPackIntegrity(stored)) {
			setCorruptedIds((prev) => ({
				...prev,
				[packId]: true
			}));
			setPackErrorMap((prev) => ({
				...prev,
				[packId]: "Downloaded pack appears incomplete or corrupted. Tap Retry to re-download."
			}));
			return;
		}
		setActivePack(stored);
		setLessonIdx(0);
		setSelectedOption(null);
		setAnswered(false);
	};
	const handleAnswerOfflineLesson = (optionIdx) => {
		if (answered || !activePack) return;
		const currentItem = activePack.items[lessonIdx];
		if (!currentItem) return;
		setSelectedOption(optionIdx);
		setAnswered(true);
		if (optionIdx === currentItem.correctIndex) {
			soundService.playCorrect();
			const rec = recordOfflineLessonCompletion(userUid, activePack.packId, currentItem.id);
			refreshProgressCounts();
			if (!rec.isDuplicate) {
				onCompleteLesson?.(currentItem.id);
				onRecordStreakActivity?.(`Offline Study: ${activePack.category}`);
				if (!isOffline) handleSyncNow(true);
			}
		} else soundService.playWrong();
	};
	const handleNextOfflineLesson = () => {
		if (!activePack) return;
		soundService.playClick();
		if (lessonIdx < activePack.items.length - 1) {
			setLessonIdx((i) => i + 1);
			setSelectedOption(null);
			setAnswered(false);
		} else setActivePack(null);
	};
	const downloadedCount = Object.keys(downloadedMap).filter((id) => !corruptedIds[id]).length;
	if (activePack) {
		const item = activePack.items[lessonIdx];
		const alreadyDone = item ? completedIds.includes(item.id) : false;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white rounded-3xl border-2 border-rose-200 p-4 shadow-sm space-y-3.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						soundService.playClick();
						setActivePack(null);
					},
					className: "flex items-center gap-1 px-2.5 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs tap-bounce",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Packs" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 text-[11px] font-black text-rose-700",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200",
						children: isOffline ? "Offline Ready" : "Downloaded"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						lessonIdx + 1,
						"/",
						activePack.items.length
					] })]
				})]
			}), item && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2 text-[11px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-black uppercase text-rose-600",
							children: activePack.title
						}), alreadyDone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1 text-emerald-700 font-bold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), " Completed"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-extrabold text-slate-900 leading-snug",
						children: seniorMode && item.urduQuestion ? item.urduQuestion : item.question
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2",
						children: item.options.map((opt, idx) => {
							const isSelected = selectedOption === idx;
							const isCorrect = idx === item.correctIndex;
							let style = "bg-slate-50 hover:bg-rose-50/50 border-slate-200 text-slate-800";
							if (answered) {
								if (isCorrect) style = "bg-emerald-50 border-emerald-400 text-emerald-900 font-black";
								else if (isSelected) style = "bg-rose-50 border-rose-400 text-rose-900 font-bold";
							}
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: answered,
								onClick: () => handleAnswerOfflineLesson(idx),
								className: `w-full p-3 rounded-2xl border text-left text-xs font-bold flex items-center justify-between transition-all tap-bounce ${style}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: opt }),
									answered && isCorrect && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "w-4 h-4 text-emerald-600 shrink-0" }),
									answered && isSelected && !isCorrect && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4 text-rose-600 shrink-0" })
								]
							}, idx);
						})
					}),
					answered && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2.5 pt-2 border-t border-slate-100",
						children: [
							(item.fact || item.explanation) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-2.5 rounded-2xl bg-rose-50/70 border border-rose-100 text-xs text-slate-700 leading-relaxed",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-black text-rose-800 block mb-0.5",
									children: "Lesson Note:"
								}), item.fact || item.explanation]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-center justify-between text-[11px] text-slate-500 px-1",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: selectedOption === item.correctIndex ? isOffline ? "Saved locally — queued for sync when online." : "Progress saved." : "Review the note above and continue." })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handleNextOfflineLesson,
								className: "w-full py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs tap-bounce shadow-xs",
								children: lessonIdx < activePack.items.length - 1 ? "Next Offline Lesson →" : "Finish Study Pack"
							})
						]
					})
				]
			})]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-white rounded-3xl border border-rose-200/90 shadow-xs overflow-hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => {
				soundService.playClick();
				setIsExpanded((v) => !v);
			},
			className: "w-full p-3.5 flex items-center justify-between gap-2 text-left hover:bg-rose-50/40 transition-colors",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2.5 min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-9 h-9 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0",
					children: isOffline ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-4 h-4" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5 flex-wrap",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-black text-xs text-slate-900",
								children: seniorMode ? "آف لائن لرننگ موڈ" : "Offline Learning Mode"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200",
								children: [downloadedCount, " Saved"]
							}),
							pendingSyncCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200",
								children: [pendingSyncCount, " Pending Sync"]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-slate-500 truncate mt-0.5",
						children: isOffline ? "Offline — open any downloaded study pack below" : "Download study packs to learn without internet"
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-xs font-black text-rose-600 shrink-0",
				children: isExpanded ? "Hide" : "Manage"
			})]
		}), isExpanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "px-3.5 pb-3.5 pt-1 border-t border-rose-100 space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-rose-50/60 border border-rose-100 rounded-2xl p-2.5 flex items-center justify-between gap-2 flex-wrap text-[11px]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5 text-slate-700 font-bold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HardDrive, { className: "w-3.5 h-3.5 text-rose-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Used: ",
							formatStorageBytes(quotaInfo?.offlinePacksBytes || 0),
							quotaInfo?.supported ? ` • Free: ${formatStorageBytes(quotaInfo.remainingBytes)}` : ""
						] })]
					}), pendingSyncCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: isSyncing || isOffline,
						onClick: () => handleSyncNow(false),
						className: "px-2.5 py-1 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:bg-slate-300 text-white font-black text-[10.5px] flex items-center gap-1 tap-bounce",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudUpload, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSyncing ? "Syncing..." : isOffline ? "Queued (Offline)" : "Sync Now" })]
					})]
				}),
				quotaInfo?.lowStorage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-2 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 font-semibold flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-3.5 h-3.5 text-amber-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Low device storage detected. Remove old packs before downloading more." })]
				}),
				syncNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `p-2 rounded-xl text-[11px] font-semibold flex items-center justify-between gap-2 border ${syncNotice.type === "ok" ? "bg-emerald-50 border-emerald-200 text-emerald-800" : syncNotice.type === "warn" ? "bg-amber-50 border-amber-200 text-amber-900" : "bg-rose-50 border-rose-200 text-rose-800"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: syncNotice.text }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setSyncNotice(null),
						className: "font-bold opacity-70 hover:opacity-100",
						children: "✕"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2 max-h-72 overflow-y-auto pr-0.5",
					children: catalog.map((entry) => {
						const savedPack = downloadedMap[entry.packId];
						const isCorrupted = Boolean(corruptedIds[entry.packId]);
						const isAvailableOffline = Boolean(savedPack && !isCorrupted);
						const checkpoint = checkpointMap[entry.packId];
						const isThisDownloading = downloadingId === entry.packId;
						const pct = isThisDownloading ? progressMap[entry.packId] ?? 0 : checkpoint ? Math.round(checkpoint.savedItems.length / checkpoint.totalItems * 100) : 0;
						const packError = packErrorMap[entry.packId];
						const packCompletedCount = entry.items.filter((i) => completedIds.includes(i.id)).length;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-2.5 rounded-2xl border border-slate-200/90 bg-white space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 flex-wrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-extrabold text-xs text-slate-900 truncate",
												children: entry.title
											}), isAvailableOffline && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[9.5px] font-black px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200",
												children: "Offline ✓"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[10.5px] text-slate-500 mt-0.5",
											children: [
												entry.itemCount,
												" lessons • ",
												formatStorageBytes(entry.estimatedBytes),
												" •",
												" ",
												packCompletedCount,
												"/",
												entry.itemCount,
												" done"
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex items-center gap-1.5 shrink-0",
										children: isThisDownloading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: handlePauseDownload,
											className: "px-2.5 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-black text-[11px] flex items-center gap-1 tap-bounce",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [pct, "%"] })]
										}) : isAvailableOffline ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => handleOpenOfflinePack(entry.packId),
											className: "px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-[11px] flex items-center gap-1 tap-bounce",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Study" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => handleRemovePack(entry.packId),
											className: "p-1.5 rounded-xl bg-slate-100 hover:bg-rose-100 text-slate-500 hover:text-rose-600 tap-bounce",
											title: "Remove downloaded pack",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
										})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: Boolean(downloadingId) || isOffline,
											onClick: () => handleDownloadOrResume(entry),
											className: "px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-rose-700 border border-rose-200 font-black text-[11px] flex items-center gap-1 tap-bounce",
											children: isCorrupted ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Retry" })] }) : checkpoint ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3 h-3 fill-rose-700" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"Resume ",
												pct,
												"%"
											] })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Download" })] })
										})
									})]
								}),
								(isThisDownloading || checkpoint) && !isAvailableOffline && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-full h-1.5 bg-slate-100 rounded-full overflow-hidden",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-full bg-rose-500 transition-all duration-150",
										style: { width: `${Math.max(5, pct)}%` }
									})
								}),
								packError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[10.5px] text-rose-700 font-semibold flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-3 h-3 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: packError })]
								})
							]
						}, entry.packId);
					})
				})
			]
		})]
	});
};
// src/components/LearnPage.tsx
var LearnPage = ({ quizzes, onEarnPoints, onVerifiedRewardedAd, seniorMode, completedQuizIds = [], onCompleteQuiz, onDailyQuizCompleted, streakDays = 0, initialSection, initialView, navigationTrigger = 0, userName = "Learner", userUid = "local", totalPoints = 0, onTriggerConfetti, currentUser = null, onOpenNotifications, onOpenProfile, unreadNotificationCount = 0, hasAdFree = false }) => {
	const { success, warning, selection } = useHaptics();
	const [shareStatus, setShareStatus] = (0, import_react.useState)(null);
	const [isSharingResult, setIsSharingResult] = (0, import_react.useState)(false);
	const [headerSearchOpen, setHeaderSearchOpen] = (0, import_react.useState)(false);
	const activeModuleRef = import_react.useRef(null);
	const progressSectionRef = import_react.useRef(null);
	const [learningStreak, setLearningStreak] = (0, import_react.useState)(() => getLocalLearningStreak(userUid));
	const [recentMilestoneNotice, setRecentMilestoneNotice] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		setLearningStreak(getLocalLearningStreak(userUid));
		loadLearningStreak(userUid).then((synced) => {
			if (!cancelled) setLearningStreak(synced);
		});
		return () => {
			cancelled = true;
		};
	}, [userUid]);
	const recordLearningStreakProgress = async (activityLabel) => {
		const res = await recordDailyLearningActivity(userUid, activityLabel);
		setLearningStreak(res.state);
		if (res.unlockedMilestone) {
			const m = res.unlockedMilestone;
			onEarnPoints(m.points, `Learning Streak Milestone: ${m.days} Days (${m.label})`);
			setRecentMilestoneNotice(`${m.days}-day learning streak reached! +${m.points} in-app learning points added.`);
			onTriggerConfetti?.();
			setTimeout(() => setRecentMilestoneNotice(null), 6e3);
		}
	};
	const handleModuleEarnPoints = (points, reason) => {
		onEarnPoints(points, reason);
		recordLearningStreakProgress(reason);
		const lower = reason.toLowerCase();
		if (lower.includes("alphabet") || lower.includes("phonics") || lower.includes("letter")) recordDailyFeatureActivity(userUid, "feature_alphabet");
		else if (lower.includes("number") || lower.includes("math") || lower.includes("count")) recordDailyFeatureActivity(userUid, "feature_numbers");
		else if (lower.includes("dna") || lower.includes("protein") || lower.includes("bio") || lower.includes("science")) recordDailyFeatureActivity(userUid, "feature_bioscience");
	};
	const [activeView, setActiveView] = (0, import_react.useState)(initialView || (initialSection === "daily_quiz" ? "daily_quiz" : "browse"));
	const [curriculumSection, setCurriculumSection] = (0, import_react.useState)(initialSection && initialSection !== "offline" ? initialSection : "alphabet");
	(0, import_react.useEffect)(() => {
		if (initialSection === "offline") {
			setActiveView("browse");
			requestAnimationFrame(() => {
				progressSectionRef.current?.scrollIntoView({
					behavior: "smooth",
					block: "start"
				});
			});
			return;
		}
		if (initialSection) setCurriculumSection(initialSection);
		if (initialView) {
			setActiveView(initialView);
			if (initialView === "daily_quiz") {
				const done = isDailyQuizCompletedToday();
				setDailyCompleted(done);
				if (!done) {
					setDailyIndex(0);
					setDailyScore(0);
					setDailyOptionSelected(null);
					setDailyAnswered(false);
					setEliminatedOptionIndex(null);
				}
			}
		} else if (initialSection === "daily_quiz") setActiveView("daily_quiz");
		else if (initialSection) setActiveView("browse");
	}, [
		initialView,
		initialSection,
		navigationTrigger
	]);
	const [currentQuiz, setCurrentQuiz] = (0, import_react.useState)(null);
	const [selectedOption, setSelectedOption] = (0, import_react.useState)(null);
	const [isAnswered, setIsAnswered] = (0, import_react.useState)(false);
	const [timeLeft, setTimeLeft] = (0, import_react.useState)(15);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [selectedCategory, setSelectedCategory] = (0, import_react.useState)("All");
	const [selectedDifficulty, setSelectedDifficulty] = (0, import_react.useState)("Beginner");
	const todayQuizzes = (0, import_react.useMemo)(() => getDailyQuizForToday(quizzes), [quizzes]);
	const [dailyIndex, setDailyIndex] = (0, import_react.useState)(0);
	const [dailyScore, setDailyScore] = (0, import_react.useState)(() => getTodayDailyQuizScore() ?? 0);
	const [dailyCompleted, setDailyCompleted] = (0, import_react.useState)(() => isDailyQuizCompletedToday());
	const [dailyOptionSelected, setDailyOptionSelected] = (0, import_react.useState)(null);
	const [dailyAnswered, setDailyAnswered] = (0, import_react.useState)(false);
	const [timeUntilMidnight, setTimeUntilMidnight] = (0, import_react.useState)(() => getTimeUntilMidnight().formatted);
	(0, import_react.useEffect)(() => {
		if (!dailyCompleted) return;
		const timer = setInterval(() => {
			setTimeUntilMidnight(getTimeUntilMidnight().formatted);
		}, 1e3);
		return () => clearInterval(timer);
	}, [dailyCompleted]);
	const todayDateStr = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const [hintCountToday, setHintCountToday] = (0, import_react.useState)(() => {
		try {
			const saved = localStorage.getItem("joyearn_quiz_hints_today");
			if (saved) {
				const parsed = JSON.parse(saved);
				if (parsed.date === todayDateStr) return parsed.count;
			}
		} catch {}
		return 0;
	});
	const [eliminatedOptionIndex, setEliminatedOptionIndex] = (0, import_react.useState)(null);
	const [showHintRewarded, setShowHintRewarded] = (0, import_react.useState)(false);
	const [showRewardedDouble, setShowRewardedDouble] = (0, import_react.useState)(false);
	const [hasDoubledDailyPoints, setHasDoubledDailyPoints] = (0, import_react.useState)(false);
	const categories = (0, import_react.useMemo)(() => {
		const set = /* @__PURE__ */ new Set();
		quizzes.forEach((q) => {
			if (q.category) set.add(q.category);
		});
		return ["All", ...Array.from(set)];
	}, [quizzes]);
	const filteredQuizzes = (0, import_react.useMemo)(() => {
		return quizzes.filter((q) => {
			if (selectedCategory !== "All" && q.category !== selectedCategory) return false;
			if (selectedDifficulty) {
				if (normalizeQuizDifficulty(q.difficulty) !== selectedDifficulty) return false;
			}
			if (searchQuery.trim()) {
				const query = searchQuery.toLowerCase().trim();
				return q.question.toLowerCase().includes(query) || q.category && q.category.toLowerCase().includes(query) || q.urduQuestion && q.urduQuestion.includes(query);
			}
			return true;
		});
	}, [
		quizzes,
		selectedCategory,
		selectedDifficulty,
		searchQuery
	]);
	(0, import_react.useEffect)(() => {
		if (activeView !== "lesson_quiz" || isAnswered || !currentQuiz) return;
		const timer = setInterval(() => {
			setTimeLeft((prev) => {
				if (prev <= 1) {
					clearInterval(timer);
					setIsAnswered(true);
					warning();
					soundService.playWrong();
					return 0;
				}
				return prev - 1;
			});
		}, 1e3);
		return () => clearInterval(timer);
	}, [
		activeView,
		isAnswered,
		currentQuiz,
		warning
	]);
	const handleStartQuiz = (quiz) => {
		soundService.playClick();
		selection();
		setCurrentQuiz(quiz);
		setSelectedOption(null);
		setIsAnswered(false);
		setTimeLeft(15);
		setActiveView("lesson_quiz");
		window.scrollTo({
			top: 0,
			behavior: "instant"
		});
	};
	const handleStartDailyQuiz = () => {
		soundService.playClick();
		selection();
		const alreadyDone = isDailyQuizCompletedToday();
		setDailyCompleted(alreadyDone);
		if (!alreadyDone) {
			setDailyIndex(0);
			setDailyScore(0);
			setDailyOptionSelected(null);
			setDailyAnswered(false);
			setEliminatedOptionIndex(null);
		}
		setActiveView("daily_quiz");
		window.scrollTo({
			top: 0,
			behavior: "instant"
		});
	};
	const handleBackToLearn = () => {
		soundService.playClick();
		const shouldShowQuizBreak = !hasAdFree && isAnswered && activeView === "lesson_quiz" && adMobManager.onQuizCompleted(currentUser?.email);
		setActiveView("browse");
		setCurrentQuiz(null);
		setSelectedOption(null);
		setIsAnswered(false);
		window.scrollTo({
			top: 0,
			behavior: "instant"
		});
		if (shouldShowQuizBreak) adMobManager.showNativeInterstitial(currentUser?.email);
	};
	const lessonMultiplier = selectedDifficulty === "Advanced" ? 2 : selectedDifficulty === "Intermediate" ? 1.5 : 1;
	const handleSelectOption = (index) => {
		if (isAnswered || !currentQuiz) return;
		setSelectedOption(index);
		setIsAnswered(true);
		if (index === getCorrectOptionIndex(currentQuiz)) {
			soundService.playCorrect();
			success();
			const pts = Math.round(currentQuiz.points * lessonMultiplier);
			onCompleteQuiz?.(currentQuiz.id);
			onEarnPoints(pts, `Completed Lesson Quiz: ${currentQuiz.category}`);
			recordWeeklyChallengeActivity(userUid, userName, Math.min(20, pts), `lesson_${currentQuiz.id}`);
			if (unlockKnowledgeCardForCategory(userUid, currentQuiz.category || "general").completedSet) onTriggerConfetti?.();
			recordLearningStreakProgress(`Lesson Quiz: ${currentQuiz.category}`);
		} else {
			soundService.playWrong();
			warning();
		}
	};
	const handleDailyOptionSelect = (index) => {
		if (dailyAnswered || dailyCompleted) return;
		const currentQ = todayQuizzes[dailyIndex];
		if (!currentQ) return;
		setDailyOptionSelected(index);
		setDailyAnswered(true);
		if (index === getCorrectOptionIndex(currentQ)) {
			soundService.playCorrect();
			success();
			setDailyScore((s) => s + 1);
			onEarnPoints(20, `Daily Quiz Q${dailyIndex + 1} Correct`);
		} else {
			soundService.playWrong();
			warning();
		}
	};
	const handleNextDailyQuestion = () => {
		soundService.playClick();
		setEliminatedOptionIndex(null);
		if (dailyIndex < todayQuizzes.length - 1) {
			setDailyIndex((i) => i + 1);
			setDailyOptionSelected(null);
			setDailyAnswered(false);
		} else {
			setDailyCompleted(true);
			markDailyQuizCompletedToday(dailyScore);
			onDailyQuizCompleted?.();
			soundService.playFanfare();
			if (dailyScore === todayQuizzes.length) onEarnPoints(50, "Perfect 5/5 Daily Educational Quiz Bonus 🎉");
			const dailyPts = Math.min(25, dailyScore * 5);
			if (dailyPts > 0) recordWeeklyChallengeActivity(userUid, userName, dailyPts, `daily_quiz_${todayDateStr}`);
			if (unlockKnowledgeCardForCategory(userUid, todayQuizzes[0]?.category || "science").completedSet) onTriggerConfetti?.();
			recordLearningStreakProgress("Daily Educational Quiz");
			if (!hasAdFree && adMobManager.onQuizCompleted(currentUser?.email)) adMobManager.showNativeInterstitial(currentUser?.email);
		}
	};
	const handleShareQuizResult = async (title, score, total) => {
		soundService.playClick();
		setIsSharingResult(true);
		setShareStatus(null);
		const lvl = getLevelForPoints(totalPoints).current.name;
		const res = await shareQuizResultCard({
			quizTitle: title,
			score,
			total,
			userName,
			streakDays,
			levelName: lvl
		});
		setIsSharingResult(false);
		setShareStatus(res.message);
		setTimeout(() => setShareStatus(null), 3500);
	};
	const practicedLettersCount = (0, import_react.useMemo)(() => {
		try {
			const saved = localStorage.getItem("joyearn_practiced_letters");
			if (saved) {
				const parsed = JSON.parse(saved);
				if (Array.isArray(parsed)) return Math.min(26, parsed.length);
			}
		} catch {}
		return 0;
	}, [curriculumSection, completedQuizIds.length]);
	const actualLearningProgressPct = (0, import_react.useMemo)(() => {
		const alphabetRatio = Math.min(1, practicedLettersCount / 26);
		const totalQuizzes = Math.max(1, quizzes.length);
		const quizRatio = Math.min(1, completedQuizIds.length / Math.min(totalQuizzes, 20));
		const dailyBonus = dailyCompleted ? .15 : 0;
		const streakRatio = Math.min(1, (learningStreak.currentStreak || 0) / 7) * .2;
		const combined = Math.min(1, alphabetRatio * .35 + quizRatio * .3 + dailyBonus + streakRatio);
		return Math.round(combined * 100);
	}, [
		practicedLettersCount,
		quizzes.length,
		completedQuizIds.length,
		dailyCompleted,
		learningStreak.currentStreak
	]);
	const scrollToActiveModule = () => {
		requestAnimationFrame(() => {
			activeModuleRef.current?.scrollIntoView({
				behavior: "smooth",
				block: "start"
			});
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "w-full flex flex-col bg-white min-h-screen pb-28 max-w-lg mx-auto",
		children: [
			activeView === "lesson_quiz" && currentQuiz ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col w-full p-4 space-y-4 animate-fadeIn",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: handleBackToLearn,
						className: "flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-xs shadow-2xs hover:bg-slate-100 tap-bounce",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "تعلیمی اسباق پر واپس" : "Back to Learn" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[11px] font-black px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200",
						children: [
							"+",
							Math.round(currentQuiz.points * lessonMultiplier),
							" Pts Reward"
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-black text-emerald-600 uppercase tracking-wider",
								children: [
									currentQuiz.category,
									" • ",
									normalizeQuizDifficulty(currentQuiz.difficulty)
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1 font-black text-slate-500",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3.5 h-3.5 text-amber-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: timeLeft <= 5 ? "text-rose-600 font-extrabold" : "",
									children: [timeLeft, "s"]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base font-extrabold text-slate-900 leading-snug",
							children: seniorMode && currentQuiz.urduQuestion ? currentQuiz.urduQuestion : currentQuiz.question
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2.5 pt-2",
							children: currentQuiz.options.map((option, idx) => {
								const isSelected = selectedOption === idx;
								const isCorrect = idx === getCorrectOptionIndex(currentQuiz);
								let btnStyle = "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800";
								if (isAnswered) {
									if (isCorrect) btnStyle = "bg-emerald-100 border-emerald-400 text-emerald-900 font-black shadow-xs";
									else if (isSelected) btnStyle = "bg-rose-100 border-rose-400 text-rose-900 font-bold";
								}
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									disabled: isAnswered,
									onClick: () => handleSelectOption(idx),
									className: `w-full p-3.5 rounded-2xl border text-left text-xs font-bold transition-all tap-bounce flex items-center justify-between ${btnStyle}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: option }),
										isAnswered && isCorrect && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "w-4 h-4 text-emerald-600 shrink-0" }),
										isAnswered && isSelected && !isCorrect && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4 text-rose-600 shrink-0" })
									]
								}, idx);
							})
						}),
						isAnswered && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-3 border-t border-slate-100 space-y-3 animate-fadeIn",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `p-3 rounded-2xl text-xs font-bold flex items-center gap-2 ${selectedOption === getCorrectOptionIndex(currentQuiz) ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-rose-50 text-rose-800 border border-rose-200"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-base",
										children: selectedOption === getCorrectOptionIndex(currentQuiz) ? "🎉" : "💡"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: selectedOption === getCorrectOptionIndex(currentQuiz) ? `Correct! You earned +${Math.round(currentQuiz.points * lessonMultiplier)} JoyPoints.` : "Good try! Keep learning to boost your score." })]
								}),
								(currentQuiz.fact || currentQuiz.explanation) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-xs text-slate-700 leading-relaxed",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-black text-indigo-900 block mb-0.5",
										children: "Knowledge Fact:"
									}), currentQuiz.fact || currentQuiz.explanation]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: isSharingResult,
									onClick: () => handleShareQuizResult(`${currentQuiz.category} Quiz`, selectedOption === getCorrectOptionIndex(currentQuiz) ? 1 : 0, 1),
									className: "w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black text-xs tap-bounce shadow-sm flex items-center justify-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSharingResult ? "Creating Result Card..." : "Share My Result" })]
								}),
								shareStatus && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] font-bold text-center text-emerald-700",
									children: shareStatus
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: handleBackToLearn,
									className: "w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-xs tap-bounce shadow-md",
									children: "Continue Learning More Topics"
								})
							]
						})
					]
				})]
			}) : activeView === "daily_quiz" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col w-full p-4 space-y-4 animate-fadeIn",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: handleBackToLearn,
						className: "flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-xs shadow-2xs hover:bg-slate-100 tap-bounce",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "واپس" : "Back to Learn" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs font-black text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full",
						children: dailyCompleted ? "5 of 5 Complete ✓" : `Question ${dailyIndex + 1} of ${todayQuizzes.length}`
					})]
				}), dailyCompleted ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-3xl p-6 border border-slate-200 text-center space-y-4 shadow-sm animate-fadeIn",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-3xl mx-auto shadow-inner",
							children: "🏆"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-black text-slate-900",
							children: seniorMode ? "آج کا روزانہ کوئز مکمل ہو چکا ہے!" : "Daily Quiz Complete!"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-slate-600 max-w-xs mx-auto",
							children: [
								"You scored ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
									className: "text-emerald-600 font-black",
									children: [
										getTodayDailyQuizScore() ?? dailyScore,
										"/",
										todayQuizzes.length
									]
								}),
								" today. Next daily quiz unlocks automatically at midnight!"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-slate-900 text-white p-3 rounded-2xl space-y-1 max-w-xs mx-auto shadow-inner border border-slate-700",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[10px] text-slate-400 uppercase tracking-widest font-black flex items-center justify-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3 h-3 text-amber-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Next Quiz Unlocks In:" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-lg font-mono font-black text-amber-400 tracking-wider",
								children: timeUntilMidnight
							})]
						}),
						adMobManager.getConfig().adsEnabled && !hasDoubledDailyPoints && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setShowRewardedDouble(true),
							className: "w-full py-3 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-slate-950 rounded-2xl font-black text-xs tap-bounce shadow-md flex items-center justify-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 fill-slate-950" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "اشتہار دیکھیں اور +1 اضافی کوئز ہنٹ حاصل کریں" : "Watch Ad for +1 Bonus Quiz Hint 💡" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: isSharingResult,
							onClick: () => handleShareQuizResult("Daily Educational Quiz", getTodayDailyQuizScore() ?? dailyScore, todayQuizzes.length),
							className: "w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-2xl font-black text-xs tap-bounce shadow-md flex items-center justify-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSharingResult ? "Creating Result Card..." : "Share My Result" })]
						}),
						shareStatus && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-bold text-center text-emerald-700",
							children: shareStatus
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: handleBackToLearn,
							className: "w-full py-3.5 bg-emerald-600 text-white rounded-2xl font-black text-xs tap-bounce shadow-md",
							children: "Return to Learning Hub"
						})
					]
				}) : todayQuizzes[dailyIndex] && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-black text-amber-600 uppercase tracking-wider",
								children: todayQuizzes[dailyIndex].category
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-extrabold text-slate-500",
								children: [
									"Score: ",
									dailyScore,
									"/",
									dailyIndex + (dailyAnswered ? 1 : 0)
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-start justify-between gap-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-base font-extrabold text-slate-900 leading-snug",
								children: seniorMode && todayQuizzes[dailyIndex].urduQuestion ? todayQuizzes[dailyIndex].urduQuestion : todayQuizzes[dailyIndex].question
							})
						}),
						adMobManager.getConfig().adsEnabled && hintCountToday < 2 && !dailyAnswered && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex justify-end",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setShowHintRewarded(true),
								className: "inline-flex items-center gap-1 px-2.5 py-1 bg-amber-100 text-amber-900 border border-amber-300 rounded-full text-[10.5px] font-bold tap-bounce hover:bg-amber-200",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3 h-3 text-amber-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? `اشارہ حاصل کریں (${2 - hintCountToday} باقی)` : `Watch Video for Hint (${2 - hintCountToday} left) 💡` })]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2.5 pt-2",
							children: todayQuizzes[dailyIndex].options.map((option, idx) => {
								const isSelected = dailyOptionSelected === idx;
								const isCorrect = idx === getCorrectOptionIndex(todayQuizzes[dailyIndex]);
								const isEliminated = eliminatedOptionIndex === idx;
								let btnStyle = "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800";
								if (isEliminated) btnStyle = "opacity-35 line-through bg-slate-100 border-dashed border-slate-300 text-slate-400 cursor-not-allowed";
								else if (dailyAnswered) {
									if (isCorrect) btnStyle = "bg-emerald-100 border-emerald-400 text-emerald-900 font-black shadow-xs";
									else if (isSelected) btnStyle = "bg-rose-100 border-rose-400 text-rose-900 font-bold";
								}
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									disabled: dailyAnswered || isEliminated,
									onClick: () => handleDailyOptionSelect(idx),
									className: `w-full p-3.5 rounded-2xl border text-left text-xs font-bold transition-all tap-bounce flex items-center justify-between ${btnStyle}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: option }),
										dailyAnswered && isCorrect && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "w-4 h-4 text-emerald-600 shrink-0" }),
										dailyAnswered && isSelected && !isCorrect && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4 text-rose-600 shrink-0" })
									]
								}, idx);
							})
						}),
						dailyAnswered && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-3 border-t border-slate-100 space-y-3",
							children: [(todayQuizzes[dailyIndex].fact || todayQuizzes[dailyIndex].explanation) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-slate-700 leading-relaxed",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-black text-amber-900 text-[10px] uppercase block mb-0.5",
									children: "Did you know?"
								}), todayQuizzes[dailyIndex].fact || todayQuizzes[dailyIndex].explanation]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: handleNextDailyQuestion,
								className: "w-full py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl font-black text-xs tap-bounce shadow-md flex items-center justify-center gap-1.5",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: dailyIndex < todayQuizzes.length - 1 ? "Next Question →" : "Finish Daily Quiz 🏁" })
							})]
						})
					]
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col w-full bg-white",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "sticky top-0 z-30 bg-white/95 backdrop-blur-md",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "px-4 pt-3.5 pb-2.5 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-9 h-9 rounded-[11px] bg-gradient-to-br from-[#ff1b8d] to-[#d9006c] flex items-center justify-center shadow-sm",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-[18px] h-[18px] text-white fill-white ml-0.5" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[22px] font-extrabold tracking-tight text-[#ec0078] leading-none",
									children: "JoyEarn"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											soundService.playClick();
											setHeaderSearchOpen((prev) => {
												const next = !prev;
												if (next) setCurriculumSection("quizzes");
												else setSearchQuery("");
												return next;
											});
										},
										"aria-label": "Search lessons and quizzes",
										className: `p-1.5 rounded-full transition-colors tap-bounce ${headerSearchOpen ? "bg-pink-100 text-[#ec0078]" : "text-slate-900 hover:bg-pink-50"}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
											className: "w-[22px] h-[22px]",
											strokeWidth: 2.2
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											soundService.playClick();
											onOpenNotifications?.();
										},
										"aria-label": "Notifications",
										className: "relative p-1.5 rounded-full text-slate-900 hover:bg-pink-50 transition-colors tap-bounce",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {
											className: "w-[22px] h-[22px]",
											strokeWidth: 2.2
										}), unreadNotificationCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "absolute top-0 right-0 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-black leading-none flex items-center justify-center border-2 border-white tabular-nums",
											children: unreadNotificationCount > 9 ? "9+" : unreadNotificationCount
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											soundService.playClick();
											onOpenProfile?.();
										},
										"aria-label": "User profile and settings",
										className: "w-9 h-9 rounded-full overflow-hidden ring-2 ring-pink-200 bg-gradient-to-br from-pink-100 to-rose-200 flex items-center justify-center shrink-0 tap-bounce",
										children: currentUser?.photoURL ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: currentUser.photoURL,
											alt: currentUser.displayName || "Profile",
											className: "w-full h-full object-cover"
										}) : currentUser?.displayName ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-extrabold text-[#ec0078]",
											children: currentUser.displayName.charAt(0).toUpperCase()
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-5 h-5 text-[#ec0078]" })
									})
								]
							})]
						}),
						headerSearchOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "px-4 pb-2.5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 bg-pink-50/90 border border-pink-200 rounded-full px-3.5 py-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-[#ec0078] shrink-0" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										autoFocus: true,
										value: searchQuery,
										onChange: (e) => {
											setSearchQuery(e.target.value);
											if (curriculumSection !== "quizzes" && curriculumSection !== "daily_quiz") setCurriculumSection("quizzes");
										},
										placeholder: seniorMode ? "اسباق یا کوئز تلاش کریں..." : "Search quizzes, science, math, lessons...",
										className: "flex-1 bg-transparent text-sm text-slate-900 placeholder:text-rose-400 focus:outline-none"
									}),
									searchQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setSearchQuery(""),
										"aria-label": "Clear search",
										className: "p-0.5 rounded-full text-rose-500 hover:bg-pink-100",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "px-4 pb-3 pt-0.5 flex items-center gap-2 overflow-x-auto no-scrollbar",
							children: [
								{
									id: "alphabet",
									label: "A-Z"
								},
								{
									id: "numbers",
									label: "1-100"
								},
								{
									id: "quizzes",
									label: "Quiz"
								},
								{
									id: "daily_quiz",
									label: "Brain"
								},
								{
									id: "bioscience",
									label: "Stories"
								}
							].map((tab) => {
								const isActive = curriculumSection === tab.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										selection();
										setCurriculumSection(tab.id);
										scrollToActiveModule();
									},
									className: `flex-1 min-w-[68px] px-4 py-2 rounded-full text-[13.5px] whitespace-nowrap transition-all tap-bounce text-center ${isActive ? "bg-[#ec0078] text-white font-bold shadow-xs" : "bg-[#fce7f3] text-[#831843] font-semibold hover:bg-[#fbcfe8]"}`,
									children: tab.label
								}, tab.id);
							})
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 space-y-4 pt-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative overflow-hidden rounded-[24px] bg-gradient-to-r from-[#d9006c] via-[#ec0078] to-[#f472b6] px-5 py-4 text-white shadow-md shadow-pink-200/70 flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative z-10 space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
									className: "text-[22px] sm:text-[24px] font-black leading-[1.1] tracking-tight italic drop-shadow-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-white",
										children: seniorMode ? "سیکھیں اور آگے بڑھیں" : "Learn & Grow"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "block",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-white",
											children: seniorMode ? "" : "with "
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[#fde047]",
											children: "JoyEarn"
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[12.5px] font-bold text-white/95 tracking-wide pt-1",
									children: seniorMode ? "پڑھیں • کھیلیں • کمائیں" : "Study • Play • Earn"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative z-10 shrink-0 w-24 h-20 flex items-center justify-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "absolute -top-1 right-0 w-8 h-8 rounded-full bg-yellow-300/95 border-2 border-white shadow-sm flex items-center justify-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lightbulb, { className: "w-4 h-4 text-amber-800" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-xs border border-white/30 flex items-center justify-center shadow-inner",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-9 h-9 text-white" })
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								onClick: () => {
									soundService.playClick();
									selection();
									setCurriculumSection("alphabet");
									scrollToActiveModule();
								},
								className: "bg-[#fdf2f8] hover:bg-[#fce7f3] rounded-[24px] p-4 border border-pink-100 shadow-2xs transition-all cursor-pointer tap-bounce flex flex-col items-center text-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-center gap-0.5 text-[30px] font-black leading-none tracking-tight select-none pt-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[#ef4444] drop-shadow-xs",
												children: "A"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[#f59e0b] drop-shadow-xs",
												children: "B"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[#2563eb] drop-shadow-xs",
												children: "C"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "text-[15px] font-extrabold text-slate-900 leading-tight",
										children: seniorMode ? "حروف A-Z" : "Learn A-Z"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11.5px] text-slate-600 mt-0.5",
										children: seniorMode ? "مکمل ۲۶ حروف" : "Complete 26 letters"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "mt-1 inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-[#ec0078] text-white text-[11.5px] font-bold shadow-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "شروع کریں" : "Start Learning" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3 h-3 fill-white" })]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								onClick: () => {
									soundService.playClick();
									selection();
									setCurriculumSection("numbers");
									scrollToActiveModule();
								},
								className: "bg-[#fdf2f8] hover:bg-[#fce7f3] rounded-[24px] p-4 border border-pink-100 shadow-2xs transition-all cursor-pointer tap-bounce flex flex-col items-center text-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-center gap-0.5 text-[30px] font-black leading-none tracking-tight select-none pt-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[#ec0078] drop-shadow-xs",
												children: "1"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[#2563eb] drop-shadow-xs",
												children: "2"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[#f59e0b] drop-shadow-xs",
												children: "3"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "text-[15px] font-extrabold text-slate-900 leading-tight",
										children: seniorMode ? "گنتی 1-100" : "Learn 1-100"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11.5px] text-slate-600 mt-0.5",
										children: seniorMode ? "۱ سے ۱۰۰ تک گنتی" : "Count from 1 to 100"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "mt-1 inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-[#ec0078] text-white text-[11.5px] font-bold shadow-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "گنتی شروع" : "Start Counting" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3 h-3 fill-white" })]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between px-0.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-4 rounded-full bg-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-extrabold text-slate-900 text-sm",
										children: seniorMode ? "سیکھنے کی پیشرفت" : "Learning Progress"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										progressSectionRef.current?.scrollIntoView({
											behavior: "smooth",
											block: "start"
										});
									},
									className: "text-xs font-extrabold text-[#ec0078] hover:text-[#be0060] flex items-center gap-0.5 tap-bounce",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "سب دیکھیں" : "View All" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-3.5 h-3.5" })]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-[#fdf2f8] border border-pink-100 rounded-[24px] p-4 flex items-center gap-3.5 shadow-2xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-14 h-14 rounded-2xl bg-gradient-to-br from-yellow-300 to-amber-500 flex items-center justify-center shadow-sm shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-8 h-8 text-white drop-shadow-xs" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 min-w-0 space-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11.5px] font-bold text-slate-700 leading-none",
												children: seniorMode ? "آپ کی پیشرفت" : "Your Progress"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-2xl font-black text-[#ec0078] leading-tight tabular-nums mt-0.5",
												children: [actualLearningProgressPct, "%"]
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[11.5px] font-extrabold text-slate-700 flex items-center gap-1 shrink-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "⭐" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: actualLearningProgressPct >= 50 ? seniorMode ? "شاندار!" : "Great Work!" : seniorMode ? "جاری رکھیں!" : "Keep Going!" })]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-full h-2.5 bg-pink-200/70 rounded-full overflow-hidden",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-full bg-gradient-to-r from-[#ff2a8d] to-[#ec0078] rounded-full transition-all duration-500",
												style: { width: `${Math.max(actualLearningProgressPct, actualLearningProgressPct > 0 ? 6 : 0)}%` }
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] font-semibold text-slate-500 truncate",
											children: [
												practicedLettersCount,
												"/26 Letters • ",
												completedQuizIds.length,
												" Quizzes • ",
												learningStreak.currentStreak,
												"d Streak"
											]
										})
									]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							onClick: handleStartDailyQuiz,
							className: "rounded-[24px] bg-gradient-to-r from-[#d9006c] via-[#ec0078] to-[#f472b6] px-4 py-3.5 text-white shadow-md shadow-pink-200/70 cursor-pointer tap-bounce flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-12 h-12 rounded-2xl bg-white/20 border border-white/25 flex items-center justify-center shrink-0 shadow-inner",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brain, { className: "w-7 h-7 text-pink-100" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-[16px] font-black leading-tight truncate",
										children: seniorMode ? "دماغی سرگرمی" : "Brain Activity"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[12px] font-extrabold italic text-[#fde047] truncate",
										children: seniorMode ? "اپنی ذہنی طاقت بڑھائیں!" : "Boost Your Brain Power!"
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "px-4 py-2 rounded-full bg-white text-[#9d174d] font-black text-xs inline-flex items-center gap-1 shrink-0 shadow-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: dailyCompleted ? "Done ✓" : seniorMode ? "کھیلیں" : "Play Now" }), !dailyCompleted && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3 h-3 fill-[#ec0078] text-[#ec0078]" })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							ref: activeModuleRef,
							className: "pt-1 space-y-4",
							children: [
								curriculumSection === "alphabet" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlphabetLearningModule, {
									seniorMode,
									onEarnPoints: handleModuleEarnPoints
								}),
								curriculumSection === "numbers" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumbersLearningModule, {
									seniorMode,
									onEarnPoints: handleModuleEarnPoints
								}),
								curriculumSection === "bioscience" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BioscienceExplorer, {
									seniorMode,
									onEarnPoints: handleModuleEarnPoints
								}),
								(curriculumSection === "daily_quiz" || curriculumSection === "quizzes") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-white rounded-3xl p-4 border border-rose-200/80 shadow-xs flex items-center justify-between gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[10px] font-black uppercase tracking-wider text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100",
														children: "Daily Challenge"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-xs font-extrabold text-slate-900",
														children: "Today's 5-Question Quiz"
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] text-slate-500 mt-1 truncate",
													children: dailyCompleted ? "✓ Completed today! Next quiz arrives at local midnight." : "Answer 5 questions to earn up to +150 JoyPoints and advance daily goal."
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: handleStartDailyQuiz,
												disabled: dailyCompleted,
												className: `px-4 py-2 rounded-xl text-xs font-black shrink-0 tap-bounce shadow ${dailyCompleted ? "bg-slate-100 text-slate-400 cursor-not-allowed" : "bg-rose-500 hover:bg-rose-600 text-white"}`,
												children: dailyCompleted ? "Done ✓" : "Play Quiz →"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "text",
													value: searchQuery,
													onChange: (e) => setSearchQuery(e.target.value),
													placeholder: seniorMode ? "کوئز تلاش کریں..." : "Search science, biology, math, arts questions...",
													className: "w-full pl-10 pr-8 py-2.5 rounded-2xl bg-white placeholder-slate-400 text-slate-800 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-rose-200 border border-slate-200 shadow-2xs"
												}),
												searchQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													onClick: () => setSearchQuery(""),
													className: "absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold",
													children: "✕"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "px-4",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none -mx-4 px-4",
												children: categories.map((cat) => {
													return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														onClick: () => {
															soundService.playClick();
															selection();
															setSelectedCategory(cat);
														},
														className: `shrink-0 px-3.5 py-2 rounded-full text-xs font-extrabold transition-all tap-bounce ${selectedCategory === cat ? "bg-[#ec0078] text-white shadow-sm" : "bg-[#fce7f3] text-[#831843] hover:bg-[#fbcfe8]"}`,
														children: cat
													}, cat);
												})
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "px-4 flex items-center gap-2 text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-bold text-slate-500 text-[11px]",
												children: "Level:"
											}), [
												"Beginner",
												"Intermediate",
												"Advanced"
											].map((diff) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => {
													soundService.playClick();
													setSelectedDifficulty(diff);
												},
												className: `px-2.5 py-1 rounded-xl font-bold text-[11px] transition-all tap-bounce ${selectedDifficulty === diff ? "bg-slate-800 text-white" : "bg-slate-200/80 text-slate-600 hover:bg-slate-300"}`,
												children: diff
											}, diff))]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "px-4 space-y-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between text-xs text-slate-500 font-bold px-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"Lessons & Quizzes (",
													filteredQuizzes.length,
													")"
												] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[11px] text-emerald-600 font-black",
													children: "Tap to Start"
												})]
											}), filteredQuizzes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "p-8 text-center bg-white rounded-3xl border-2 border-dashed border-slate-200 space-y-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-3xl",
														children: "🔍"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
														className: "font-bold text-slate-700 text-sm",
														children: "No quizzes found"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs text-slate-500",
														children: "Try selecting \"All\" categories or clearing your search."
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														onClick: () => {
															setSearchQuery("");
															setSelectedCategory("All");
														},
														className: "px-4 py-1.5 bg-emerald-600 text-white rounded-xl text-xs font-bold tap-bounce",
														children: "Reset Filter"
													})
												]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "space-y-2.5",
												children: filteredQuizzes.map((quiz) => {
													const completed = completedQuizIds.includes(quiz.id);
													return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														onClick: () => handleStartQuiz(quiz),
														className: "p-3.5 bg-white rounded-3xl border border-slate-200/90 hover:border-emerald-300 transition-all cursor-pointer tap-bounce shadow-2xs hover:shadow flex items-center justify-between gap-3 group",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "min-w-0",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex items-center gap-2",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "text-[10px] font-black uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100",
																	children: quiz.category
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "text-[10px] text-slate-400 font-bold",
																	children: normalizeQuizDifficulty(quiz.difficulty)
																})]
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
																className: "font-extrabold text-xs sm:text-sm text-slate-900 mt-1 line-clamp-2",
																children: seniorMode && quiz.urduQuestion ? quiz.urduQuestion : quiz.question
															})]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex items-center gap-2 shrink-0",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "text-[11px] font-black text-amber-700 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200",
																children: [
																	"+",
																	Math.round(quiz.points * lessonMultiplier),
																	" Pts"
																]
															}), completed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4" })
															}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "w-8 h-8 rounded-full bg-slate-100 group-hover:bg-emerald-600 group-hover:text-white transition-colors flex items-center justify-center text-slate-500",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4" })
															})]
														})]
													}, quiz.id);
												})
											})]
										})
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdBannerSlot, {
							placement: "learn",
							variant: "native_card",
							userEmail: currentUser?.email,
							hasAdFree,
							seniorMode
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							ref: progressSectionRef,
							className: "space-y-4 pt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LearningStreakCard, {
								streak: learningStreak,
								seniorMode,
								recentMilestoneNotice
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OfflineLearningPanel, {
								quizzes,
								userUid,
								seniorMode,
								onCompleteLesson: (quizId) => {
									recordDailyFeatureActivity(userUid, "feature_offline_study");
									onCompleteQuiz?.(quizId);
								},
								onRecordStreakActivity: (label) => {
									recordDailyFeatureActivity(userUid, "feature_offline_study");
									recordLearningStreakProgress(label);
								}
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdBannerSlot, {
							placement: "learn",
							variant: "adaptive_banner",
							userEmail: currentUser?.email,
							hasAdFree,
							seniorMode
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdMobRewardedModal, {
				isOpen: showRewardedDouble,
				onClose: () => setShowRewardedDouble(false),
				onRewardEarned: (_pts, verified) => {
					if (verified?.sdkVerified && verified.adStatus === "reward_earned") onVerifiedRewardedAd?.(verified);
					setHasDoubledDailyPoints(true);
					const nextCount = hintCountToday + 1;
					setHintCountToday(nextCount);
					try {
						localStorage.setItem("joyearn_quiz_hints_today", JSON.stringify({
							date: todayDateStr,
							count: nextCount
						}));
					} catch {}
					setShowRewardedDouble(false);
				},
				baseRewardPoints: 0,
				perkLabel: seniorMode ? "1 اسٹڈی کوئز ہنٹ (غیر نقدی)" : "1 Study Quiz Hint (Non-Cash)",
				format: "rewarded_interstitial",
				placement: "learn_page_bonus_hint",
				userUid: currentUser?.uid && currentUser.uid !== "local" && currentUser.uid !== "guest" && !currentUser.uid.startsWith("joy_") ? currentUser.uid : userUid && userUid !== "local" && userUid !== "guest" && !userUid.startsWith("joy_") ? userUid : adMobManager.getActiveUserUid() || void 0,
				seniorMode
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdMobRewardedModal, {
				isOpen: showHintRewarded,
				onClose: () => setShowHintRewarded(false),
				onRewardEarned: (_pts, verified) => {
					if (verified?.sdkVerified && verified.adStatus === "reward_earned") onVerifiedRewardedAd?.(verified);
					const nextCount = hintCountToday + 1;
					setHintCountToday(nextCount);
					try {
						localStorage.setItem("joyearn_quiz_hints_today", JSON.stringify({
							date: todayDateStr,
							count: nextCount
						}));
					} catch {}
					const currentQ = todayQuizzes[dailyIndex];
					if (currentQ) {
						const correct = getCorrectOptionIndex(currentQ);
						const wrongIndices = currentQ.options.map((_, idx) => idx).filter((idx) => idx !== correct);
						if (wrongIndices.length > 0) setEliminatedOptionIndex(wrongIndices[0]);
					}
					setShowHintRewarded(false);
				},
				baseRewardPoints: 0,
				perkLabel: seniorMode ? "1 سوال ہنٹ پرک (غیر نقدی)" : "1 Quiz Answer Hint (Non-Cash)",
				format: "rewarded",
				placement: "learn_page_question_hint",
				userUid: currentUser?.uid && currentUser.uid !== "local" && currentUser.uid !== "guest" && !currentUser.uid.startsWith("joy_") ? currentUser.uid : userUid && userUid !== "local" && userUid !== "guest" && !userUid.startsWith("joy_") ? userUid : adMobManager.getActiveUserUid() || void 0,
				seniorMode
			})
		]
	});
};
export { LearnPage };

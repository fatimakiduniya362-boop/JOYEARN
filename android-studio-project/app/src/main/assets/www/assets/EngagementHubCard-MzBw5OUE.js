import "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { I as Sparkles, It as Layers, Rn as ChevronRight, S as Trophy, W as Shield, Yn as Calendar, cr as Award, nr as BookOpen } from "./vendor-ui-JvhZ-o4O.js";
import { $ as loadStreakShieldState, B as KNOWLEDGE_CARDS, J as getLevelForPoints, K as getCosmeticBadges, Q as loadFinishedCategories, X as getTodayTheme, Y as getLocalWeeklyPoints, et as loadUnlockedCardIds, nn as soundService } from "./index-B0yvYM2v.js";
require_react();
var import_jsx_runtime = require_jsx_runtime();
var EngagementHubCard = ({ uid, totalPoints, streakDays, quizzesCompletedCount, seniorMode, onOpenModal, onOpenLearn }) => {
	const todayTheme = getTodayTheme();
	const levelInfo = getLevelForPoints(totalPoints);
	const finishedCats = loadFinishedCategories(uid);
	const badges = getCosmeticBadges({
		streakDays,
		finishedCategoriesCount: finishedCats.length,
		quizzesCompletedCount
	});
	const unlockedBadgesCount = badges.filter((b) => b.unlocked).length;
	const shieldState = loadStreakShieldState(uid);
	const unlockedCardsCount = loadUnlockedCardIds(uid).length;
	const weeklyPts = getLocalWeeklyPoints(uid);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "px-4 py-2 max-w-lg mx-auto w-full space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `bg-gradient-to-r ${todayTheme.gradient} rounded-3xl p-4 text-white shadow-md relative overflow-hidden`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-start justify-between gap-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-2xl shrink-0 shadow-inner",
						children: todayTheme.emoji
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-center gap-1.5 flex-wrap",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[10px] font-black uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full",
									children: [
										seniorMode ? "آج کا موضوع" : "Today's Theme",
										" • ",
										todayTheme.dayName
									]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-black text-sm sm:text-base mt-1 leading-tight",
								children: seniorMode ? todayTheme.urduTitle : todayTheme.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-white/90 mt-1 leading-relaxed",
								children: seniorMode ? todayTheme.urduTip : todayTheme.tip
							})
						]
					})]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 pt-2.5 border-t border-white/20 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[11px] font-bold text-white/85",
					children: seniorMode ? "آج کا مشورہ • سیکھنا جاری رکھیں" : "Daily Tip • Explore matching quizzes"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						soundService.playClick();
						onOpenLearn();
					},
					className: "px-3 py-1 bg-white text-slate-900 hover:bg-slate-100 rounded-xl text-[11px] font-black tap-bounce flex items-center gap-1 shadow-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "کوئز کھولیں" : "Explore" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-3 h-3" })]
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white dark:bg-slate-900 rounded-3xl p-4 border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							soundService.playClick();
							onOpenModal("levels");
						},
						className: "flex items-center gap-2.5 text-left tap-bounce min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `w-10 h-10 rounded-2xl bg-gradient-to-tr ${levelInfo.current.colorClass} text-white flex items-center justify-center text-xl shadow-sm shrink-0`,
							children: levelInfo.current.emoji
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-black text-sm text-slate-900 dark:text-white truncate",
									children: levelInfo.current.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-800",
									children: [
										unlockedBadgesCount,
										"/",
										badges.length,
										" Badges"
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10.5px] text-slate-500 dark:text-slate-400 font-medium",
								children: levelInfo.next ? `${levelInfo.pointsToNext.toLocaleString()} pts to ${levelInfo.next.name} (cosmetic)` : "Top Master Rank reached (cosmetic)"
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							soundService.playClick();
							onOpenModal("levels");
						},
						className: "px-2.5 py-1.5 rounded-2xl bg-sky-50 dark:bg-sky-950/70 border border-sky-200 dark:border-sky-800 text-sky-800 dark:text-sky-200 text-[11px] font-black flex items-center gap-1 tap-bounce shrink-0",
						title: "Streak Shield (Earned at 7-day streak, max 2 stored)",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "w-3.5 h-3.5 text-sky-600 dark:text-sky-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [shieldState.shields, "/2"] })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `h-full bg-gradient-to-r ${levelInfo.current.colorClass} rounded-full transition-all duration-500`,
						style: { width: `${Math.max(4, levelInfo.progressPercent)}%` }
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-2 pt-0.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								onOpenModal("album");
							},
							className: "p-2.5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 hover:bg-emerald-100/70 border border-emerald-200/80 dark:border-emerald-800/60 text-left tap-bounce flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "w-4 h-4" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-black text-xs text-slate-900 dark:text-white truncate",
									children: "Knowledge Album"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-emerald-700 dark:text-emerald-300 font-bold",
									children: [
										unlockedCardsCount,
										"/",
										KNOWLEDGE_CARDS.length,
										" Cards"
									]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								onOpenModal("courses");
							},
							className: "p-2.5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/40 hover:bg-amber-100/70 border border-amber-200/80 dark:border-amber-800/60 text-left tap-bounce flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-8 h-8 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-4 h-4" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-black text-xs text-slate-900 dark:text-white truncate",
									children: "30-Day Courses"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] text-amber-700 dark:text-amber-300 font-bold",
									children: "3 Courses • Cert"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								onOpenModal("weekly");
							},
							className: "p-2.5 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 hover:bg-indigo-100/70 border border-indigo-200/80 dark:border-indigo-800/60 text-left tap-bounce flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-8 h-8 rounded-xl bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 flex items-center justify-center shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-4 h-4" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-black text-xs text-slate-900 dark:text-white truncate",
									children: "Weekly Challenge"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-indigo-700 dark:text-indigo-300 font-bold",
									children: [weeklyPts, " Pts This Week"]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								onOpenModal("events");
							},
							className: "p-2.5 rounded-2xl bg-rose-50/80 dark:bg-rose-950/40 hover:bg-rose-100/70 border border-rose-200/80 dark:border-rose-800/60 text-left tap-bounce flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-8 h-8 rounded-xl bg-rose-500/15 text-rose-700 dark:text-rose-300 flex items-center justify-center shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-4 h-4" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-black text-xs text-slate-900 dark:text-white truncate",
									children: "Event Quizzes"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] text-rose-700 dark:text-rose-300 font-bold",
									children: "Ramadan, Eid & More"
								})]
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						soundService.playClick();
						onOpenModal("levels");
					},
					className: "w-full py-2 px-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-extrabold text-slate-700 dark:text-slate-200 flex items-center justify-between tap-bounce",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Award, { className: "w-3.5 h-3.5 text-amber-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Levels, Cosmetic Badges & Streak Shield" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-indigo-500" })]
				})
			]
		})]
	});
};
export { EngagementHubCard };

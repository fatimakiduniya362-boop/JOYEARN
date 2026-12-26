import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { I as Sparkles, It as Layers, Nn as CircleCheck, S as Trophy, W as Shield, Yn as Calendar, cr as Award, fr as ArrowLeft, jt as Lock, nr as BookOpen, q as Share2, r as X, tt as RefreshCw } from "./vendor-ui-JvhZ-o4O.js";
import { $ as loadStreakShieldState, B as KNOWLEDGE_CARDS, G as getCompletedEventQuizIds, H as LEVELS, J as getLevelForPoints, K as getCosmeticBadges, Q as loadFinishedCategories, U as MINI_COURSES, V as KNOWLEDGE_SETS, W as fetchWeeklyLeaderboard, Y as getLocalWeeklyPoints, Z as loadAllCourseProgress, at as shareCourseCertificate, ct as unlockKnowledgeCardForCategory, et as loadUnlockedCardIds, it as recordWeeklyChallengeActivity, lt as useStreakShield, nn as soundService, nt as markCourseLessonComplete, ot as shareQuizResultCard, q as getCurrentISOWeekKey, rt as markEventQuizCompleted, st as syncStreakShieldEarnings, tt as markCourseFinalQuizPassed, z as EVENT_QUIZZES } from "./index-C-t0lOK-.js";
// src/components/EngagementModals.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var EngagementModals = ({ activeModal, onClose, uid, userName, totalPoints, streakDays, quizzesCompletedCount, onEarnPoints, onTriggerConfetti }) => {
	const [notice, setNotice] = (0, import_react.useState)(null);
	const [shieldState, setShieldState] = (0, import_react.useState)(() => loadStreakShieldState(uid));
	const [unlockedCardIds, setUnlockedCardIds] = (0, import_react.useState)(() => loadUnlockedCardIds(uid));
	const [selectedAlbumSet, setSelectedAlbumSet] = (0, import_react.useState)("animals");
	const [courseProgress, setCourseProgress] = (0, import_react.useState)(() => loadAllCourseProgress(uid));
	const [activeCourse, setActiveCourse] = (0, import_react.useState)(null);
	const [courseQuizActive, setCourseQuizActive] = (0, import_react.useState)(false);
	const [courseQuizIdx, setCourseQuizIdx] = (0, import_react.useState)(0);
	const [courseQuizScore, setCourseQuizScore] = (0, import_react.useState)(0);
	const [courseQuizDone, setCourseQuizDone] = (0, import_react.useState)(false);
	const [weeklyEntries, setWeeklyEntries] = (0, import_react.useState)([]);
	const [weeklyLoading, setWeeklyLoading] = (0, import_react.useState)(false);
	const [weeklyFromCache, setWeeklyFromCache] = (0, import_react.useState)(true);
	const [completedEvents, setCompletedEvents] = (0, import_react.useState)(() => getCompletedEventQuizIds(uid));
	const [activeEvent, setActiveEvent] = (0, import_react.useState)(null);
	const [eventIdx, setEventIdx] = (0, import_react.useState)(0);
	const [eventScore, setEventScore] = (0, import_react.useState)(0);
	const [eventDone, setEventDone] = (0, import_react.useState)(false);
	const [sharing, setSharing] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!activeModal) return;
		setNotice(null);
		const { state } = syncStreakShieldEarnings(uid, streakDays);
		setShieldState(state);
		setUnlockedCardIds(loadUnlockedCardIds(uid));
		setCourseProgress(loadAllCourseProgress(uid));
		setCompletedEvents(getCompletedEventQuizIds(uid));
		if (activeModal === "weekly") {
			setWeeklyLoading(true);
			fetchWeeklyLeaderboard(false).then((res) => {
				setWeeklyEntries(res.entries);
				setWeeklyFromCache(res.fromCache);
			}).finally(() => setWeeklyLoading(false));
		}
	}, [
		activeModal,
		uid,
		streakDays
	]);
	if (!activeModal) return null;
	const showTempNotice = (msg) => {
		setNotice(msg);
		setTimeout(() => setNotice(null), 4e3);
	};
	const levelInfo = getLevelForPoints(totalPoints);
	const finishedCats = loadFinishedCategories(uid);
	const badges = getCosmeticBadges({
		streakDays,
		finishedCategoriesCount: finishedCats.length,
		quizzesCompletedCount
	});
	const handleUseShield = () => {
		soundService.playClick();
		const res = useStreakShield(uid);
		setShieldState(res.state);
		if (res.success) {
			soundService.playFanfare();
			onTriggerConfetti?.();
		}
		showTempNotice(res.message);
	};
	const handleCompleteLesson = (course, day) => {
		soundService.playClick();
		const res = markCourseLessonComplete(uid, course.id, day);
		setCourseProgress(loadAllCourseProgress(uid));
		if (res.newlyCompleted) {
			soundService.playSuccess();
			onEarnPoints(10, `${course.title} Lesson Day ${day}`);
			recordWeeklyChallengeActivity(uid, userName, 10, `course_${course.id}_${day}`);
			showTempNotice(`Completed Day ${day}! (+10 Pts within daily cap)`);
		}
	};
	const handleCourseQuizAnswer = (optIdx) => {
		if (!activeCourse) return;
		const isCorrect = optIdx === activeCourse.finalQuiz[courseQuizIdx].correctIndex;
		const nextScore = isCorrect ? courseQuizScore + 1 : courseQuizScore;
		if (isCorrect) soundService.playCorrect();
		else soundService.playWrong();
		if (courseQuizIdx < activeCourse.finalQuiz.length - 1) {
			setCourseQuizScore(nextScore);
			setCourseQuizIdx((i) => i + 1);
		} else {
			setCourseQuizScore(nextScore);
			setCourseQuizDone(true);
			if (nextScore >= 3) {
				markCourseFinalQuizPassed(uid, activeCourse.id);
				setCourseProgress(loadAllCourseProgress(uid));
				onEarnPoints(25, `Completed ${activeCourse.title} Final Quiz`);
				recordWeeklyChallengeActivity(uid, userName, 25, `course_final_${activeCourse.id}`);
				soundService.playFanfare();
				onTriggerConfetti?.();
			}
		}
	};
	const handleShareCertificate = async (course) => {
		soundService.playClick();
		setSharing(true);
		const prog = courseProgress[course.id];
		const res = await shareCourseCertificate({
			courseTitle: course.title,
			courseEmoji: course.emoji,
			userName,
			completedDate: prog?.certificateIssuedAt || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)
		});
		setSharing(false);
		showTempNotice(res.message);
	};
	const handleEventAnswer = (optIdx) => {
		if (!activeEvent) return;
		const isCorrect = optIdx === activeEvent.questions[eventIdx].correctIndex;
		const nextScore = isCorrect ? eventScore + 1 : eventScore;
		if (isCorrect) soundService.playCorrect();
		else soundService.playWrong();
		if (eventIdx < activeEvent.questions.length - 1) {
			setEventScore(nextScore);
			setEventIdx((i) => i + 1);
		} else {
			setEventScore(nextScore);
			setEventDone(true);
			const firstTime = markEventQuizCompleted(uid, activeEvent.id, nextScore);
			setCompletedEvents(getCompletedEventQuizIds(uid));
			const pts = Math.min(25, nextScore * 5);
			if (firstTime && pts > 0) {
				onEarnPoints(pts, `${activeEvent.title} Completed`);
				recordWeeklyChallengeActivity(uid, userName, pts, `event_${activeEvent.id}`);
			}
			const cardRes = unlockKnowledgeCardForCategory(uid, "general");
			setUnlockedCardIds(cardRes.allUnlockedIds);
			if (cardRes.completedSet) onTriggerConfetti?.();
			soundService.playFanfare();
		}
	};
	const handleShareEventResult = async () => {
		if (!activeEvent) return;
		setSharing(true);
		const res = await shareQuizResultCard({
			quizTitle: activeEvent.title,
			score: eventScore,
			total: activeEvent.questions.length,
			userName,
			streakDays,
			levelName: levelInfo.current.name
		});
		setSharing(false);
		showTempNotice(res.message);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-60 flex items-center justify-center bg-black/75 backdrop-blur-xs p-3 animate-fadeIn",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-700",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-rose-500 text-white flex items-center justify-between shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [
							activeModal === "levels" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Award, { className: "w-5 h-5" }),
							activeModal === "album" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "w-5 h-5" }),
							activeModal === "courses" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-5 h-5" }),
							activeModal === "weekly" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-5 h-5" }),
							activeModal === "events" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-5 h-5" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "font-black text-base",
								children: [
									activeModal === "levels" && "Levels, Badges & Streak Shield",
									activeModal === "album" && "Knowledge Cards Album",
									activeModal === "courses" && "30-Day Mini Courses",
									activeModal === "weekly" && `Weekly Challenge (${getCurrentISOWeekKey()})`,
									activeModal === "events" && "Special Event Quizzes"
								]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							soundService.playClick();
							setActiveCourse(null);
							setActiveEvent(null);
							onClose();
						},
						className: "w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white tap-bounce",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				notice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-3 mt-3 p-2.5 bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 rounded-2xl text-xs font-bold flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: notice }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setNotice(null),
						className: "font-black",
						children: "✕"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-4 space-y-4",
					children: [
						activeModal === "levels" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-3xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 space-y-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-center justify-between",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "w-5 h-5 text-sky-600 dark:text-sky-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
											className: "font-black text-sm text-slate-900 dark:text-white",
											children: [
												"Streak Shield (",
												shieldState.shields,
												"/2 stored)"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-slate-500 dark:text-slate-400",
											children: "Earn 1 shield at every 7-day streak (max 2 stored). Use 1 shield to save a missed day."
										})] })]
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleUseShield,
									disabled: shieldState.shields <= 0,
									className: `w-full py-2.5 rounded-2xl text-xs font-black tap-bounce ${shieldState.shields > 0 ? "bg-sky-600 hover:bg-sky-700 text-white shadow-sm" : "bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed"}`,
									children: shieldState.shields > 0 ? "Use 1 Streak Shield to Protect Streak" : "Reach a 7-Day Streak to Earn Your First Shield"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-black text-xs uppercase tracking-wider text-slate-500",
										children: "Levels (Beginner → Master)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-bold text-slate-400",
										children: "Cosmetic • No extra points"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-2 gap-2",
									children: LEVELS.map((lvl) => {
										const reached = totalPoints >= lvl.minPoints;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: `p-3 rounded-2xl border flex items-center gap-2.5 ${reached ? "bg-white dark:bg-slate-800 border-indigo-200 dark:border-indigo-700 shadow-2xs" : "bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 opacity-60"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-2xl",
												children: lvl.emoji
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-black text-xs text-slate-900 dark:text-white",
												children: lvl.name
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[10px] text-slate-500 font-bold",
												children: [lvl.minPoints.toLocaleString(), "+ pts"]
											})] })]
										}, lvl.id);
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
									className: "font-black text-xs uppercase tracking-wider text-slate-500",
									children: [
										"Cosmetic Badges (",
										badges.filter((b) => b.unlocked).length,
										"/",
										badges.length,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-2 gap-2",
									children: badges.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `p-3 rounded-2xl border flex items-center gap-2.5 ${b.unlocked ? "bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700" : "bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 opacity-55"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xl",
											children: b.unlocked ? b.emoji : "🔒"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-black text-xs text-slate-900 dark:text-white truncate",
												children: b.title
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[10px] text-slate-500 truncate",
												children: b.requirement
											})]
										})]
									}, b.id))
								})]
							})
						] }),
						activeModal === "album" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: "Complete quizzes across categories to unlock collectible Knowledge Cards. Finish a full set of 4 cards to trigger a set celebration!"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-4 gap-1.5",
								children: KNOWLEDGE_SETS.map((s) => {
									const count = KNOWLEDGE_CARDS.filter((c) => c.setId === s.id).filter((c) => unlockedCardIds.includes(c.id)).length;
									const active = selectedAlbumSet === s.id;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											soundService.playClick();
											setSelectedAlbumSet(s.id);
										},
										className: `p-2 rounded-2xl text-center border tap-bounce transition-all ${active ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700"}`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-lg",
												children: s.emoji
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[10px] font-black",
												children: s.title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[9px] opacity-80 font-bold",
												children: [count, "/4"]
											})
										]
									}, s.id);
								})
							}),
							(() => {
								const setCards = KNOWLEDGE_CARDS.filter((c) => c.setId === selectedAlbumSet);
								const setFinished = setCards.every((c) => unlockedCardIds.includes(c.id));
								const setMeta = KNOWLEDGE_SETS.find((s) => s.id === selectedAlbumSet);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [setFinished && setMeta && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-xs flex items-center justify-between shadow-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [setMeta.title, " Set Complete! 🎉"] })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "4/4" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-2 gap-2.5",
									children: setCards.map((card) => {
										const unlocked = unlockedCardIds.includes(card.id);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: `p-3.5 rounded-2xl border space-y-1.5 ${unlocked ? "bg-white dark:bg-slate-800 border-emerald-300 dark:border-emerald-700 shadow-2xs" : "bg-slate-100 dark:bg-slate-900 border-dashed border-slate-300 dark:border-slate-700 opacity-70"}`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-2xl",
														children: unlocked ? card.emoji : "❓"
													}), unlocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-500" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5 text-slate-400" })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
													className: "font-black text-xs text-slate-900 dark:text-white",
													children: unlocked ? card.title : "Locked Card"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] text-slate-600 dark:text-slate-300 leading-snug",
													children: unlocked ? card.fact : `Finish a ${card.categoryTrigger} quiz to unlock this card.`
												})
											]
										}, card.id);
									})
								})] });
							})()
						] }),
						activeModal === "courses" && !activeCourse && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: MINI_COURSES.map((course) => {
								const prog = courseProgress[course.id];
								const doneCount = prog?.completedDays?.length || 0;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-4 rounded-3xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex items-start justify-between gap-2",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: `w-11 h-11 rounded-2xl bg-gradient-to-tr ${course.accent} text-white flex items-center justify-center text-2xl shrink-0`,
													children: course.emoji
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
													className: "font-black text-sm text-slate-900 dark:text-white",
													children: course.title
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[11px] text-slate-500 dark:text-slate-400",
													children: [
														doneCount,
														"/30 lessons • ",
														prog?.finalQuizPassed ? "Certificate Earned ✓" : "30 Days + Final Quiz"
													]
												})] })]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-600 dark:text-slate-300 leading-snug",
											children: course.description
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													soundService.playClick();
													setActiveCourse(course);
													setCourseQuizActive(false);
													setCourseQuizDone(false);
												},
												className: "flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black tap-bounce",
												children: "Open Course"
											}), prog?.finalQuizPassed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												disabled: sharing,
												onClick: () => handleShareCertificate(course),
												className: "px-3 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-xl text-xs font-black tap-bounce flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Certificate" })]
											})]
										})
									]
								}, course.id);
							})
						}),
						activeModal === "courses" && activeCourse && !courseQuizActive && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setActiveCourse(null),
									className: "inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "All Courses" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
										className: "font-black text-sm text-slate-900 dark:text-white",
										children: [
											activeCourse.emoji,
											" ",
											activeCourse.title
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-slate-500",
										children: [courseProgress[activeCourse.id]?.completedDays?.length || 0, "/30 lessons done"]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											soundService.playClick();
											setCourseQuizActive(true);
											setCourseQuizIdx(0);
											setCourseQuizScore(0);
											setCourseQuizDone(false);
										},
										className: "px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black tap-bounce",
										children: "Final Quiz"
									})]
								}),
								courseProgress[activeCourse.id]?.finalQuizPassed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: sharing,
									onClick: () => handleShareCertificate(activeCourse),
									className: "w-full py-2.5 bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 rounded-2xl text-xs font-black tap-bounce flex items-center justify-center gap-1.5 shadow-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: sharing ? "Preparing Certificate..." : "Share Certificate Image" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-2",
									children: activeCourse.lessons.map((lesson) => {
										const done = courseProgress[activeCourse.id]?.completedDays?.includes(lesson.day);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-start justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
													className: "font-black text-xs text-slate-900 dark:text-white",
													children: lesson.title
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug",
													children: lesson.summary
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: done,
												onClick: () => handleCompleteLesson(activeCourse, lesson.day),
												className: `px-2.5 py-1.5 rounded-xl text-[10px] font-black shrink-0 tap-bounce ${done ? "bg-emerald-100 text-emerald-700 cursor-default" : "bg-indigo-600 text-white hover:bg-indigo-700"}`,
												children: done ? "Done ✓" : "Complete"
											})]
										}, lesson.day);
									})
								})
							]
						}),
						activeModal === "courses" && activeCourse && courseQuizActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: courseQuizDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-5 rounded-3xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-4xl",
										children: courseQuizScore >= 3 ? "🎓" : "📘"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-black text-base text-slate-900 dark:text-white",
										children: courseQuizScore >= 3 ? "Course Quiz Passed!" : "Keep Practicing!"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-slate-600 dark:text-slate-300",
										children: [
											"You scored ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
												courseQuizScore,
												"/",
												activeCourse.finalQuiz.length
											] }),
											". (Pass score: 3/5)"
										]
									}),
									courseQuizScore >= 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: sharing,
										onClick: () => handleShareCertificate(activeCourse),
										className: "w-full py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-2xl text-xs font-black tap-bounce flex items-center justify-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Share Certificate Image" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setCourseQuizActive(false),
										className: "w-full py-2.5 bg-indigo-600 text-white rounded-2xl text-xs font-black tap-bounce",
										children: "Back to Lessons"
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between text-xs font-bold text-slate-500",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [activeCourse.title, " Final Quiz"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											"Q",
											courseQuizIdx + 1,
											"/",
											activeCourse.finalQuiz.length
										] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-extrabold text-sm text-slate-900 dark:text-white",
										children: activeCourse.finalQuiz[courseQuizIdx].question
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-2",
										children: activeCourse.finalQuiz[courseQuizIdx].options.map((opt, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => handleCourseQuizAnswer(idx),
											className: "w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-left text-xs font-bold text-slate-800 dark:text-slate-100 tap-bounce",
											children: opt
										}, idx))
									})
								]
							})
						}),
						activeModal === "weekly" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[10px] font-black uppercase text-indigo-600 dark:text-indigo-300",
										children: [
											"Your Score This Week (",
											getCurrentISOWeekKey(),
											")"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-lg font-black text-slate-900 dark:text-white",
										children: [getLocalWeeklyPoints(uid), " Pts"]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: weeklyLoading,
										onClick: () => {
											soundService.playClick();
											setWeeklyLoading(true);
											fetchWeeklyLeaderboard(true).then((res) => {
												setWeeklyEntries(res.entries);
												setWeeklyFromCache(res.fromCache);
											}).finally(() => setWeeklyLoading(false));
										},
										className: "px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700 text-xs font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1 tap-bounce",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3.5 h-3.5 ${weeklyLoading ? "animate-spin" : ""}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Refresh" })]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-slate-500",
									children: ["Resets automatically every week • First names only • Top 20 • ", weeklyFromCache ? "Cached (1h)" : "Live"]
								}),
								weeklyLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "py-8 text-center text-xs text-slate-400",
									children: "Loading weekly rankings..."
								}) : weeklyEntries.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-8 px-4 text-center bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 space-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-2xl",
											children: "🏆"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "font-black text-sm text-slate-900 dark:text-white",
											children: "New Weekly Challenge Started!"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-500",
											children: "Complete quizzes or mini-course lessons to post the first real score on this week's board."
										})
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-2",
									children: weeklyEntries.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `p-3 rounded-2xl border flex items-center justify-between ${entry.uid === uid ? "bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700" : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "w-7 h-7 rounded-full bg-amber-100 text-amber-800 font-black text-xs flex items-center justify-center",
												children: ["#", entry.rank]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-black text-xs text-slate-900 dark:text-white",
												children: [
													entry.firstName,
													" ",
													entry.uid === uid ? "(You)" : ""
												]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-black text-xs text-indigo-600 dark:text-indigo-300",
											children: [entry.weeklyPoints, " Pts"]
										})]
									}, entry.uid))
								})
							]
						}),
						activeModal === "events" && !activeEvent && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: EVENT_QUIZZES.map((ev) => {
								const done = completedEvents.includes(ev.id);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-4 rounded-3xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: `w-11 h-11 rounded-2xl bg-gradient-to-tr ${ev.accent} text-white flex items-center justify-center text-2xl shrink-0`,
											children: ev.emoji
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "font-black text-sm text-slate-900 dark:text-white truncate",
												children: ev.title
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-[11px] text-slate-500",
												children: [
													ev.questions.length,
													" Questions • ",
													done ? "Completed ✓" : "Up to +25 Pts"
												]
											})]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											soundService.playClick();
											setActiveEvent(ev);
											setEventIdx(0);
											setEventScore(0);
											setEventDone(false);
										},
										className: "px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black tap-bounce shrink-0",
										children: done ? "Replay" : "Start"
									})]
								}, ev.id);
							})
						}),
						activeModal === "events" && activeEvent && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: eventDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-5 rounded-3xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-4xl",
										children: activeEvent.emoji
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
										className: "font-black text-base text-slate-900 dark:text-white",
										children: [activeEvent.title, " Complete!"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-slate-600 dark:text-slate-300",
										children: [
											"You scored ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
												eventScore,
												"/",
												activeEvent.questions.length
											] }),
											"."
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: sharing,
										onClick: handleShareEventResult,
										className: "w-full py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl text-xs font-black tap-bounce flex items-center justify-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: sharing ? "Creating Card..." : "Share My Result" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setActiveEvent(null),
										className: "w-full py-2.5 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-white rounded-2xl text-xs font-bold tap-bounce",
										children: "Back to Event Quizzes"
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between text-xs font-bold text-slate-500",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											activeEvent.emoji,
											" ",
											activeEvent.title
										] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											"Q",
											eventIdx + 1,
											"/",
											activeEvent.questions.length
										] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-extrabold text-sm text-slate-900 dark:text-white",
										children: activeEvent.questions[eventIdx].question
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-2",
										children: activeEvent.questions[eventIdx].options.map((opt, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => handleEventAnswer(idx),
											className: "w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-left text-xs font-bold text-slate-800 dark:text-slate-100 tap-bounce",
											children: opt
										}, idx))
									})
								]
							})
						})
					]
				})
			]
		})
	});
};
export { EngagementModals };

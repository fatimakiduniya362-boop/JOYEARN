import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { Bn as ChevronDown, G as ShieldCheck, Ln as ChevronUp, Nn as CircleCheck, Rn as ChevronRight, Un as ChartPie, Yn as Calendar, _r as motion, en as Flame } from "./vendor-ui-JvhZ-o4O.js";
import { S as recordTaskCompletionInFirestore, b as recordDailySummaryInFirestore, m as loadUserMonthlySummaries, q as getConfiguredPointsPerDollar } from "./firestoreService-BevSRnMi.js";
import { nn as soundService, tn as useHaptics } from "./index-C-t0lOK-.js";
// src/utils/dailyTasksConfig.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Notice required in Daily Tasks card and Wallet
*/
var REWARDS_DISCLAIMER_NOTICE = "Rewards depend on ad revenue, are reviewed manually and are not guaranteed.";
/**
* Core text requirement:
* "Complete all 5 daily tasks to count today's points toward this month's rewards."
*/
var DAILY_TASKS_GOAL_LINE = "Complete all 5 daily tasks to count today's points toward this month's rewards.";
/**
* Estimated monthly community prize pool in JoyPoints funded by ad revenue
* (1,000 Points = $1.00 USD)
*/
var MONTHLY_PRIZE_POOL_POINTS = 5e4;
/**
* Exactly 5 mandatory tasks that reset every day at local midnight:
* (1) daily check-in
* (2) complete today's 5-question quiz
* (3) watch today's video
* (4) spin the lucky wheel
* (5) open the daily chest
*
* NOTE: Watching a rewarded video ad is NOT in this mandatory list.
* "Watch a video to double your points" remains 100% optional.
*/
var MANDATORY_DAILY_TASKS = [
	{
		id: "daily_checkin",
		number: 1,
		title: "Daily Check-in",
		urduTitle: "روزانہ حاضری (چیک ان)",
		description: "Tap to check in for today",
		urduDescription: "آج کی حاضری کے لیے ٹیپ کریں",
		icon: "📅",
		actionKey: "checkin"
	},
	{
		id: "daily_quiz",
		number: 2,
		title: "Complete Today's 5-Question Quiz",
		urduTitle: "آج کا 5 سوالات کا کوئز مکمل کریں",
		description: "Answer today’s daily educational quiz",
		urduDescription: "تعلیمی کوئز کے 5 سوالات حل کریں",
		icon: "📚",
		actionKey: "learn"
	},
	{
		id: "daily_video",
		number: 3,
		title: "Watch Today's Video",
		urduTitle: "آج کی تعلیمی ویڈیو دیکھیں",
		description: "Watch today’s featured learning video",
		urduDescription: "آج کی منتخب کردہ تعلیمی ویڈیو دیکھیں",
		icon: "🎬",
		actionKey: "watch"
	},
	{
		id: "daily_wheel",
		number: 4,
		title: "Spin the Lucky Wheel",
		urduTitle: "لکی وہیل گھمائیں",
		description: "Spin for daily bonus JoyPoints",
		urduDescription: "روزانہ کا لکی اسپن کریں",
		icon: "🎡",
		actionKey: "wheel"
	},
	{
		id: "daily_chest",
		number: 5,
		title: "Open the Daily Chest",
		urduTitle: "روزانہ چیسٹ باکس کھولیں",
		description: "Claim your daily streak reward chest",
		urduDescription: "روزانہ انعامی چیسٹ باکس کھولیں",
		icon: "🎁",
		actionKey: "chest"
	}
];
// src/components/DailyTasksCard.tsx
var import_jsx_runtime = require_jsx_runtime();
var DailyTasksCard = ({ completedTaskIds, onTaskAction, streakDays, todayPoints, seniorMode, userId, onCheckInCompleted }) => {
	const [showCalendar, setShowCalendar] = (0, import_react.useState)(false);
	const { light, success } = useHaptics();
	const now = /* @__PURE__ */ new Date();
	const todayDateStr = now.toISOString().slice(0, 10);
	const currentMonthStr = now.toISOString().slice(0, 7);
	const currentYear = now.getFullYear();
	const currentMonthIdx = now.getMonth();
	const currentDayNum = now.getDate();
	const totalDaysInCurrentMonth = new Date(currentYear, currentMonthIdx + 1, 0).getDate();
	const monthName = now.toLocaleString("default", {
		month: "long",
		year: "numeric"
	});
	const [qualifyingDates, setQualifyingDates] = (0, import_react.useState)([]);
	const [qualifyingPoints, setQualifyingPoints] = (0, import_react.useState)(0);
	const [totalCommunityPoints, setTotalCommunityPoints] = (0, import_react.useState)(0);
	const [summarySynced, setSummarySynced] = (0, import_react.useState)(false);
	const [summarySource, setSummarySource] = (0, import_react.useState)("local_cache");
	const completedCount = completedTaskIds.length;
	const percentage = Math.round(completedCount / 5 * 100);
	const is100PercentToday = completedCount >= 5;
	(0, import_react.useEffect)(() => {
		let active = true;
		const fetchMonthlyData = async () => {
			const data = await loadUserMonthlySummaries(userId || "guest", currentMonthStr);
			if (active) {
				let dates = [...data.qualifyingDates];
				let points = data.qualifyingPoints;
				if (is100PercentToday && !dates.includes(todayDateStr)) {
					dates.push(todayDateStr);
					points += todayPoints;
				}
				setQualifyingDates(dates);
				setQualifyingPoints(points);
				setTotalCommunityPoints(Math.max(points, data.totalCommunityPoints));
				setSummarySynced(Boolean(data.synced));
				setSummarySource(data.source);
			}
		};
		fetchMonthlyData();
		return () => {
			active = false;
		};
	}, [
		userId,
		currentMonthStr,
		is100PercentToday,
		todayPoints,
		todayDateStr
	]);
	(0, import_react.useEffect)(() => {
		if (is100PercentToday) recordDailySummaryInFirestore(userId || "guest", todayDateStr, completedTaskIds, true, todayPoints);
	}, [
		is100PercentToday,
		completedTaskIds,
		todayDateStr,
		userId,
		todayPoints
	]);
	const handleTaskClick = async (task) => {
		soundService.playClick();
		light();
		if (task.actionKey === "checkin") {
			if (!completedTaskIds.includes("daily_checkin")) {
				success();
				await recordTaskCompletionInFirestore(userId || "guest", "daily_checkin", todayDateStr);
				onCheckInCompleted?.();
			}
			return;
		}
		onTaskAction(task.actionKey);
	};
	const qualifyingDaysCount = qualifyingDates.length;
	const isEligibleForMonthlyPayout = qualifyingDaysCount >= 15;
	const userPoolSharePoints = totalCommunityPoints > 0 ? Math.round(qualifyingPoints / totalCommunityPoints * MONTHLY_PRIZE_POOL_POINTS) : 0;
	const activePointsPerDollar = getConfiguredPointsPerDollar();
	const userPoolShareDollars = (userPoolSharePoints / activePointsPerDollar).toFixed(2);
	const userPoolSharePercent = totalCommunityPoints > 0 ? (qualifyingPoints / totalCommunityPoints * 100).toFixed(2) : "0.00";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "px-4 py-1.5 max-w-lg mx-auto w-full",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white dark:bg-slate-900 border-2 border-indigo-300 dark:border-indigo-600/70 rounded-3xl p-4 shadow-xl space-y-3.5 relative overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -top-8 -right-8 w-28 h-28 bg-gradient-to-br from-indigo-500/15 to-purple-500/15 rounded-full blur-xl pointer-events-none" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-9 h-9 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center text-lg shadow-md shrink-0",
							children: "📋"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 flex-wrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: `font-black text-slate-900 dark:text-white ${seniorMode ? "text-lg" : "text-sm"}`,
								children: seniorMode ? "روزانہ 5 لازمی ٹاسکس" : "Daily Tasks"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9.5px] font-black uppercase px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800",
								children: "Resets at Midnight"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-slate-500 dark:text-slate-400 font-medium",
							children: seniorMode ? "مہینے کے انعام کے لیے تمام 5 ٹاسکس مکمل کریں" : "Exactly 5 mandatory tasks reset daily"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1 px-2.5 py-1 rounded-xl bg-orange-50 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-300 text-xs font-black shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "w-3.5 h-3.5 fill-orange-500 text-orange-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [streakDays, "d"] })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl border border-slate-200 dark:border-slate-700",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-xs font-black",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-slate-700 dark:text-slate-200 flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "آج کی پیشرفت:" : "Today's Task Progress:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-indigo-600 dark:text-indigo-400",
									children: [
										completedCount,
										"/5 ",
										seniorMode ? "مکمل" : "Done"
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: `text-xs font-extrabold ${is100PercentToday ? "text-emerald-600 dark:text-emerald-400" : "text-indigo-600 dark:text-indigo-400"}`,
								children: [
									percentage,
									"% ",
									is100PercentToday && "🎉 100% Completed!"
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-3 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden p-0.5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `h-full rounded-full transition-all duration-700 ${is100PercentToday ? "bg-gradient-to-r from-emerald-500 to-teal-400" : completedCount >= 3 ? "bg-gradient-to-r from-indigo-500 to-purple-500" : "bg-gradient-to-r from-amber-500 to-orange-500"}`,
								style: { width: `${percentage}%` }
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] font-black text-indigo-950 dark:text-indigo-200 leading-snug pt-0.5",
							children: ["📌 ", DAILY_TASKS_GOAL_LINE]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2",
					children: MANDATORY_DAILY_TASKS.map((task) => {
						const isDone = completedTaskIds.includes(task.id);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
							whileTap: { scale: .985 },
							whileHover: { y: -1 },
							transition: { duration: .14 },
							onClick: () => handleTaskClick(task),
							className: `p-2.5 rounded-2xl border-2 flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${isDone ? "bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700" : "bg-white dark:bg-slate-800/90 border-slate-200 dark:border-slate-700 hover:border-indigo-300"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-base shrink-0 shadow-2xs",
									children: task.icon
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
										className: `font-black text-xs truncate ${isDone ? "text-emerald-900 dark:text-emerald-200 line-through opacity-85" : "text-slate-900 dark:text-white"}`,
										children: [
											task.number,
											". ",
											seniorMode ? task.urduTitle : task.title
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-slate-500 dark:text-slate-400 truncate",
										children: seniorMode ? task.urduDescription : task.description
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "shrink-0 flex items-center gap-1.5",
								children: isDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
									initial: {
										scale: .85,
										opacity: .7
									},
									animate: {
										scale: 1,
										opacity: 1
									},
									transition: { duration: .2 },
									className: "flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-100 dark:bg-emerald-900/80 text-emerald-800 dark:text-emerald-200 text-xs font-black border border-emerald-300 dark:border-emerald-700",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-600 dark:text-emerald-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "مکمل" : "Done" })]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1 px-2.5 py-1 rounded-xl bg-indigo-600 text-white text-xs font-black shadow-xs hover:bg-indigo-700",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "شروع" : "Go" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-3.5 h-3.5" })]
								})
							})]
						}, task.id);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => {
							soundService.playClick();
							setShowCalendar(!showCalendar);
						},
						className: "w-full py-2 px-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100/80 border border-indigo-200 dark:border-indigo-800 flex items-center justify-between text-xs font-black text-indigo-950 dark:text-indigo-200 tap-bounce",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-4 h-4 text-indigo-600 dark:text-indigo-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? `ماہانہ کیلنڈر اور انعامات (${qualifyingDaysCount}/15 دن) • سٹریک: ${streakDays} دن` : `Monthly Calendar & Rewards (${qualifyingDaysCount}/15 Active Days) • Streak: ${streakDays}d` })]
						}), showCalendar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "w-4 h-4 text-indigo-600" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "w-4 h-4 text-indigo-600" })]
					}), showCalendar && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2.5 p-3.5 bg-slate-50 dark:bg-slate-800/90 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3 animate-in fade-in duration-200",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
										className: "font-black text-xs text-slate-900 dark:text-white",
										children: [monthName, " Calendar"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-1 text-[10px] font-black text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-950/80 px-2 py-0.5 rounded-full border border-orange-200 dark:border-orange-800",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "w-3 h-3 fill-orange-500" }),
											"Current Streak: ",
											streakDays,
											" days"
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-slate-500 dark:text-slate-400 mt-0.5",
									children: "Green = 100% completed day • Grey = Missed or upcoming"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 flex-wrap",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1 shadow-2xs text-[10px]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-slate-500 dark:text-slate-400 font-bold",
												children: "Requirement:"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-black text-indigo-600 dark:text-indigo-400",
												children: [15, " Days"]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `text-[10px] font-black px-2 py-0.5 rounded-full border ${summarySource === "firestore" && summarySynced ? "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800" : "bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"}`,
											children: summarySource === "firestore" && summarySynced ? "Cloud Synced" : "Cached Local Data"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `text-[10px] font-black px-2 py-0.5 rounded-full border ${isEligibleForMonthlyPayout ? "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300" : "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950 dark:text-amber-300"}`,
											children: isEligibleForMonthlyPayout ? "Eligible for Payout ✅" : `Need ${Math.max(0, 15 - qualifyingDaysCount)} more days`
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-7 gap-1.5 text-center",
								children: [[
									"M",
									"T",
									"W",
									"T",
									"F",
									"S",
									"S"
								].map((dayInitial, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] font-black uppercase text-slate-400 dark:text-slate-500",
									children: dayInitial
								}, idx)), Array.from({ length: totalDaysInCurrentMonth }, (_, i) => {
									const dayNum = i + 1;
									const dayString = `${currentMonthStr}-${String(dayNum).padStart(2, "0")}`;
									const isCompleted100 = qualifyingDates.includes(dayString);
									const isToday = dayNum === currentDayNum;
									const isPast = dayNum < currentDayNum;
									let bgClass = "bg-slate-200 text-slate-400 dark:bg-slate-700 dark:text-slate-500";
									if (isCompleted100) bgClass = "bg-emerald-500 text-white font-black shadow-xs";
									else if (isToday) bgClass = "bg-white dark:bg-slate-800 text-indigo-700 font-black border-2 border-indigo-500";
									else if (isPast) bgClass = "bg-slate-200/90 text-slate-400 dark:bg-slate-750 dark:text-slate-500 line-through opacity-80";
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `h-7 rounded-lg flex items-center justify-center text-[10px] relative transition-transform ${bgClass}`,
										title: `${dayString}: ${isCompleted100 ? "100% Completed Day" : isPast ? "Missed Day" : "Day " + dayNum}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: dayNum }), isCompleted100 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "absolute -top-1 -right-1 text-[8px] leading-none",
											children: "✓"
										})]
									}, dayNum);
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-white dark:bg-slate-850 p-3 rounded-xl border border-slate-200 dark:border-slate-700 space-y-1.5 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between font-black text-slate-800 dark:text-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartPie, { className: "w-3.5 h-3.5 text-indigo-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Estimated Monthly Rewards Share:" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-emerald-600 font-extrabold",
											children: [
												"~$",
												userPoolShareDollars,
												" USD (",
												userPoolSharePercent,
												"%)"
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-slate-600 dark:text-slate-300 space-y-1 pt-1 border-t border-slate-100 dark:border-slate-800",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Your Points from 100% Days:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
													className: "text-indigo-600",
													children: [qualifyingPoints.toLocaleString(), " Pts"]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Community Qualifying Points:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [totalCommunityPoints.toLocaleString(), " Pts"] })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Current Month Rewards Pool:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-bold text-amber-600",
													children: [
														5e4.toLocaleString(),
														" Pts ($",
														(5e4 / activePointsPerDollar).toFixed(2),
														")"
													]
												})]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[10px] bg-slate-50 dark:bg-slate-800 p-2 rounded-lg text-slate-500 leading-relaxed font-medium",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Activity Summary:" }), " Complete all daily tasks consistently to build your study streaks and JoyPoints."]
									})
								]
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-amber-50 dark:bg-amber-950/40 p-2.5 rounded-2xl border border-amber-200 dark:border-amber-800/80 flex items-start gap-2 text-[10.5px] text-amber-900 dark:text-amber-200 leading-snug",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 text-amber-600 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-bold",
						children: REWARDS_DISCLAIMER_NOTICE
					})]
				})
			]
		})
	});
};
export { DailyTasksCard };

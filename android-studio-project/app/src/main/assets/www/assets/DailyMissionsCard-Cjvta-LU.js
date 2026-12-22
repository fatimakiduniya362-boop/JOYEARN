import "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { I as Sparkles, Nn as CircleCheck, Rn as ChevronRight, S as Trophy } from "./vendor-ui-JvhZ-o4O.js";
import { c as getUserAchievements, l as loadUserMissionsProgress, s as getTodayCompletedMissions, t as DAILY_MISSIONS_LIST } from "./dailyMissionsService-mVdD5h14.js";
import { nn as soundService } from "./index-BC1qT_OT.js";
require_react();
var import_jsx_runtime = require_jsx_runtime();
var DailyMissionsCard = ({ uid, streakDays, onOpenMission, onOpenLeaderboard }) => {
	const completedIds = getTodayCompletedMissions(uid);
	const progress = loadUserMissionsProgress(uid);
	const achievements = getUserAchievements(uid, streakDays);
	const unlockedCount = achievements.filter((a) => a.unlocked).length;
	const doneCount = completedIds.length;
	const pct = Math.round(doneCount / DAILY_MISSIONS_LIST.length * 100);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Daily Fun Missions",
		className: "bg-white dark:bg-slate-900 rounded-2xl border border-pink-100 dark:border-slate-800 shadow-xs p-3.5 space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-black text-gray-900 dark:text-white leading-tight",
						children: "Daily Fun Missions"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] text-gray-500 dark:text-gray-400 font-medium",
						children: [
							doneCount,
							"/3 done today • Best Quiz: ",
							progress.quizBattleBestScore,
							"/5"
						]
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [onOpenLeaderboard && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							soundService.playClick();
							onOpenLeaderboard();
						},
						className: "px-2 py-1 rounded-lg bg-pink-50 dark:bg-slate-800 text-rose-600 dark:text-rose-400 text-[10px] font-black flex items-center gap-1 tap-bounce",
						title: "Weekly Quiz Leaderboard",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Ranks" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "px-2 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-300 text-[10px] font-black",
						children: [
							unlockedCount,
							"/",
							achievements.length,
							" Badges"
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "w-full h-1.5 bg-pink-100 dark:bg-slate-800 rounded-full overflow-hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-full bg-gradient-to-r from-rose-500 to-pink-500 transition-all duration-300",
					style: { width: `${pct}%` }
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-2",
				children: DAILY_MISSIONS_LIST.map((mission) => {
					const isDone = completedIds.includes(mission.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							soundService.playClick();
							onOpenMission(mission.id);
						},
						className: `w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-all tap-bounce ${isDone ? "bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200/80 dark:border-emerald-900/50" : "bg-pink-50/35 dark:bg-slate-800/60 border-pink-100 dark:border-slate-700/80 hover:border-rose-300"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-lg shrink-0",
								"aria-hidden": "true",
								children: mission.emoji
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-black text-gray-900 dark:text-white truncate",
									children: mission.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10.5px] text-gray-500 dark:text-gray-400 truncate",
									children: mission.subtitle
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 shrink-0",
							children: [isDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1 text-[10.5px] font-black text-emerald-600 dark:text-emerald-400",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), "Done"]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "px-2 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-[10px] font-black",
								children: [
									"+",
									mission.rewardPoints,
									" pts"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-3.5 h-3.5 text-gray-400" })]
						})]
					}, mission.id);
				})
			})
		]
	});
};
export { DailyMissionsCard };

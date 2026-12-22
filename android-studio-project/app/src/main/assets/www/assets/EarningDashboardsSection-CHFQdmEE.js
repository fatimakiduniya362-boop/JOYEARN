import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { En as Clock, G as ShieldCheck, I as Sparkles, Nn as CircleCheck, S as Trophy, Yn as Calendar, _r as motion, cr as Award, en as Flame, s as Wallet, w as TrendingUp } from "./vendor-ui-JvhZ-o4O.js";
import { ii as AnimatedNumber } from "./index-BC1qT_OT.js";
// src/components/EarningDashboardsSection.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var EarningDashboardsSection = ({ dailyStats, weeklyStats, lifetimeStats, leaderboardRows, reducedMotion = false, isUrdu = false, onClaimWeeklyBonus, claimingWeeklyBonus = false }) => {
	const [activeTab, setActiveTab] = (0, import_react.useState)("daily");
	const ringRadius = 32;
	const ringCircumference = (0, import_react.useMemo)(() => 2 * Math.PI * ringRadius, []);
	const ringOffset = (0, import_react.useMemo)(() => {
		const pct = Math.max(0, Math.min(100, dailyStats.progressPercent));
		return ringCircumference - pct / 100 * ringCircumference;
	}, [dailyStats.progressPercent, ringCircumference]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": isUrdu ? "یومیہ، ہفتہ وار اور لائف ٹائم ڈیش بورڈ" : "Daily, Weekly and Lifetime Earnings Dashboards",
		className: "bg-white dark:bg-slate-900 rounded-3xl border border-purple-200/80 dark:border-slate-800 shadow-sm p-4 space-y-3.5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "font-black text-sm text-slate-900 dark:text-slate-100 flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "w-4 h-4 text-purple-600 dark:text-purple-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUrdu ? "تصدیق شدہ کمائی ڈیش بورڈ" : "Verified Earnings Dashboards" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-slate-500 dark:text-slate-400",
					children: isUrdu ? "صرف تصدیق شدہ لیجر ریکارڈز سے لائیو حساب" : "Live stats computed strictly from verified ledger records"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "inline-flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl gap-1 self-start",
					children: [
						{
							id: "daily",
							label: isUrdu ? "یومیہ" : "Daily",
							icon: Calendar
						},
						{
							id: "weekly",
							label: isUrdu ? "ہفتہ وار" : "Weekly",
							icon: Flame
						},
						{
							id: "lifetime",
							label: isUrdu ? "لائف ٹائم" : "Lifetime",
							icon: Award
						}
					].map((tab) => {
						const Icon = tab.icon;
						const active = activeTab === tab.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setActiveTab(tab.id),
							className: `relative px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors flex items-center gap-1.5 ${active ? "text-white" : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"}`,
							children: [
								active && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.span, {
									layoutId: reducedMotion ? void 0 : "earningsDashboardTabPill",
									transition: {
										type: "spring",
										stiffness: 420,
										damping: 32
									},
									className: "absolute inset-0 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 shadow-xs"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-3.5 h-3.5 relative z-10" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "relative z-10",
									children: tab.label
								})
							]
						}, tab.id);
					})
				})]
			}),
			activeTab === "daily" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
				initial: reducedMotion ? false : {
					opacity: 0,
					y: 6
				},
				animate: {
					opacity: 1,
					y: 0
				},
				transition: { duration: reducedMotion ? .05 : .2 },
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-4 bg-gradient-to-br from-purple-50 via-indigo-50/60 to-pink-50 dark:from-slate-800 dark:to-slate-850 rounded-2xl p-3.5 border border-purple-200/70 dark:border-slate-700",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative w-20 h-20 shrink-0 flex items-center justify-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
							className: "w-20 h-20 -rotate-90",
							viewBox: "0 0 80 80",
							"aria-hidden": "true",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "40",
									cy: "40",
									r: ringRadius,
									stroke: "currentColor",
									strokeWidth: "7",
									fill: "transparent",
									className: "text-purple-200 dark:text-slate-700"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "40",
									cy: "40",
									r: ringRadius,
									stroke: "url(#dailyRingGrad)",
									strokeWidth: "7",
									strokeLinecap: "round",
									fill: "transparent",
									strokeDasharray: ringCircumference,
									strokeDashoffset: ringOffset,
									style: { transition: reducedMotion ? "none" : "stroke-dashoffset 0.55s ease-out" }
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
									id: "dailyRingGrad",
									x1: "0%",
									y1: "0%",
									x2: "100%",
									y2: "0%",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
										offset: "0%",
										stopColor: "#7c3aed"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
										offset: "100%",
										stopColor: "#ec4899"
									})]
								}) })
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute inset-0 flex flex-col items-center justify-center text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-sm font-black text-purple-800 dark:text-purple-300",
								children: [dailyStats.progressPercent, "%"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] font-bold text-slate-500 dark:text-slate-400",
								children: isUrdu ? "ہدف" : "Goal"
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 min-w-0 space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] font-bold text-purple-700 dark:text-purple-300",
								children: isUrdu ? `آج کی کمائی (${dailyStats.dateKey})` : `Today (${dailyStats.dateKey})`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-2xl font-black text-slate-900 dark:text-white flex items-baseline gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatedNumber, {
									value: dailyStats.earnedToday,
									reducedMotion
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-extrabold text-amber-600 dark:text-amber-400",
									children: "Pts"
								})]
							}),
							dailyStats.pendingToday > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-100/80 dark:bg-amber-900/40 px-2 py-0.5 rounded-lg",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"+",
									dailyStats.pendingToday,
									" Pts Pending Verification"
								] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] text-slate-600 dark:text-slate-400 font-medium",
								children: [
									dailyStats.tasksCompletedToday,
									" / ",
									dailyStats.dailyGoalTasks,
									" daily tasks •",
									" ",
									dailyStats.rewardedAdsToday,
									" rewarded ads • ",
									dailyStats.gameRewardsToday,
									" games"
								]
							})
						]
					})]
				}), dailyStats.recentActivities.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[11px] font-extrabold text-slate-600 dark:text-slate-400 px-1",
						children: isUrdu ? "آج کی تصدیق شدہ سرگرمیاں" : "Today's Ledger Activity"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-1 max-h-36 overflow-y-auto pr-1",
						children: dailyStats.recentActivities.slice(0, 5).map((act) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-[11px] bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/60 rounded-xl px-2.5 py-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 pr-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold text-slate-800 dark:text-slate-200 truncate",
									children: act.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[9px] text-slate-500 font-mono truncate",
									children: [
										act.status,
										" • ",
										new Date(act.createdAt).toLocaleTimeString([], {
											hour: "2-digit",
											minute: "2-digit"
										})
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: `font-black shrink-0 ${act.status === "Verified" ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`,
								children: ["+", act.points]
							})]
						}, act.txId))
					})]
				})]
			}, "daily"),
			activeTab === "weekly" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
				initial: reducedMotion ? false : {
					opacity: 0,
					y: 6
				},
				animate: {
					opacity: 1,
					y: 0
				},
				transition: { duration: reducedMotion ? .05 : .2 },
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-gradient-to-br from-indigo-50 via-purple-50 to-blue-50 dark:from-slate-800 dark:to-slate-850 rounded-2xl p-3.5 border border-indigo-200/70 dark:border-slate-700 space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] font-bold text-indigo-700 dark:text-indigo-300",
								children: [
									weeklyStats.weekKey,
									" • ",
									isUrdu ? "ہفتہ وار کمائی" : "Verified Weekly Earnings"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-2xl font-black text-slate-900 dark:text-white",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatedNumber, {
										value: weeklyStats.earnedThisWeek,
										reducedMotion
									}),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-extrabold text-indigo-600 dark:text-indigo-400",
										children: [
											"/ ",
											weeklyStats.weeklyTargetPoints,
											" Pts"
										]
									})
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-right text-[10px] font-bold text-slate-600 dark:text-slate-300 bg-white/80 dark:bg-slate-900 px-2.5 py-1.5 rounded-xl border border-indigo-100 dark:border-slate-700",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1 justify-end text-indigo-700 dark:text-indigo-300",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"Resets in ",
										weeklyStats.countdown.days,
										"d ",
										weeklyStats.countdown.hours,
										"h"
									] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[9px] text-slate-400",
									children: "Wallet balance never resets"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-full h-2.5 bg-indigo-100 dark:bg-slate-700 rounded-full overflow-hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
								initial: false,
								animate: { width: `${weeklyStats.progressPercent}%` },
								transition: {
									duration: reducedMotion ? .05 : .45,
									ease: "easeOut"
								},
								className: "h-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 rounded-full"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-3 gap-2 text-center pt-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-white dark:bg-slate-900 rounded-xl p-2 border border-indigo-100 dark:border-slate-700",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black text-sm text-indigo-700 dark:text-indigo-300",
										children: weeklyStats.tasksCompletedThisWeek
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-slate-500 font-bold",
										children: "Tasks"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-white dark:bg-slate-900 rounded-xl p-2 border border-indigo-100 dark:border-slate-700",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black text-sm text-emerald-600 dark:text-emerald-400",
										children: weeklyStats.gamesRewardedThisWeek
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-slate-500 font-bold",
										children: "Games"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-white dark:bg-slate-900 rounded-xl p-2 border border-indigo-100 dark:border-slate-700",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black text-sm text-pink-600 dark:text-pink-400",
										children: weeklyStats.vlogsPublishedThisWeek
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-slate-500 font-bold",
										children: "Vlogs"
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-3 gap-1.5 pt-1",
							children: weeklyStats.milestones.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `rounded-xl p-2 border text-[10px] ${m.reached ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200" : "bg-white/70 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-black truncate",
									children: m.label
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between mt-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"+",
										m.bonusPoints,
										" pts"
									] }), m.reached && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3 h-3 text-emerald-600 shrink-0" })]
								})]
							}, m.id))
						}),
						onClaimWeeklyBonus && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: !weeklyStats.weeklyBonusEligible || claimingWeeklyBonus,
							onClick: onClaimWeeklyBonus,
							className: `w-full py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all ${weeklyStats.weeklyBonusClaimed ? "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 cursor-default" : weeklyStats.weeklyBonusEligible ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md hover:brightness-105 active:scale-[0.98]" : "bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-not-allowed"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: weeklyStats.weeklyBonusClaimed ? "Weekly Consistency Bonus Claimed (+100 Pts)" : weeklyStats.weeklyBonusEligible ? "Claim Weekly Target Bonus (+100 Pts)" : `Complete ${Math.max(0, 5 - weeklyStats.tasksCompletedThisWeek)} more verified tasks to unlock +100 Pts` })]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-3 border border-slate-200/80 dark:border-slate-700 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-3.5 h-3.5 text-amber-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Weekly Learners Standings" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[9px] font-bold text-slate-500",
							children: "First name & weekly pts only"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-1",
						children: leaderboardRows.slice(0, 5).map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `flex items-center justify-between text-xs px-2.5 py-1.5 rounded-xl ${row.isCurrentUser ? "bg-purple-100/90 dark:bg-purple-900/40 border border-purple-300 dark:border-purple-700 font-black text-purple-900 dark:text-purple-100" : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "w-5 text-center font-black text-slate-500",
										children: ["#", row.rank]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: row.firstName
									}),
									row.streakDays > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[10px] text-orange-600 font-bold",
										children: [
											"🔥",
											row.streakDays,
											"d"
										]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-black text-indigo-700 dark:text-indigo-300 shrink-0",
								children: [row.weeklyPoints.toLocaleString(), " pts"]
							})]
						}, `${row.rank}_${row.firstName}`))
					})]
				})]
			}, "weekly"),
			activeTab === "lifetime" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
				initial: reducedMotion ? false : {
					opacity: 0,
					y: 6
				},
				animate: {
					opacity: 1,
					y: 0
				},
				transition: { duration: reducedMotion ? .05 : .2 },
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-gradient-to-br from-purple-600 to-indigo-700 text-white rounded-2xl p-3 shadow-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] font-bold opacity-85",
									children: "Gross Lifetime Earned"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xl font-black mt-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatedNumber, {
										value: lifetimeStats.grossLifetimeEarned,
										reducedMotion
									}), " Pts"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] opacity-80 mt-1 flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cumulative verified record" })]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-slate-800 dark:to-slate-850 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] font-bold text-emerald-700 dark:text-emerald-300",
									children: "Available Wallet Balance"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xl font-black text-slate-900 dark:text-white mt-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatedNumber, {
										value: lifetimeStats.availableBalance,
										reducedMotion
									}), " Pts"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-slate-500 mt-1 flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "w-3 h-3 text-emerald-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Never auto-reset" })]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-amber-50 dark:bg-slate-800 border border-amber-200 dark:border-slate-700 rounded-2xl p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] font-bold text-amber-800 dark:text-amber-300",
									children: "Pending Verification"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-base font-black text-amber-900 dark:text-amber-200 mt-0.5",
									children: [lifetimeStats.pendingRewardsPoints.toLocaleString(), " Pts"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-amber-700 dark:text-amber-400",
									children: [
										"$",
										lifetimeStats.pendingWithdrawalsUsd.toFixed(2),
										" payout review"
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-blue-50 dark:bg-slate-800 border border-blue-200 dark:border-slate-700 rounded-2xl p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] font-bold text-blue-800 dark:text-blue-300",
									children: "Verified Withdrawn USD"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-base font-black text-blue-900 dark:text-blue-200 mt-0.5",
									children: ["$", lifetimeStats.withdrawnUsdTotal.toFixed(2)]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-blue-700 dark:text-blue-400",
									children: [lifetimeStats.eligibleAdPointsTotal.toLocaleString(), " eligible ad pts"]
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-4 gap-2 text-center bg-slate-50 dark:bg-slate-800/70 rounded-2xl p-2.5 border border-slate-200/70 dark:border-slate-700 text-[10px]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-black text-sm text-slate-900 dark:text-white",
							children: lifetimeStats.completedTasksTotal
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-slate-500 font-bold",
							children: "Tasks"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-black text-sm text-slate-900 dark:text-white",
							children: lifetimeStats.completedGamesTotal
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-slate-500 font-bold",
							children: "Games"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-black text-sm text-slate-900 dark:text-white",
							children: lifetimeStats.publishedVlogsTotal
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-slate-500 font-bold",
							children: "Vlogs"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "font-black text-sm text-orange-600",
							children: [lifetimeStats.streakDays, "d"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-slate-500 font-bold",
							children: "Best Streak"
						})] })
					]
				})]
			}, "lifetime")
		]
	});
};
export { EarningDashboardsSection };

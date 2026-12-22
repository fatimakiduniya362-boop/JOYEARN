import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { Cn as Compass, Dn as ClipboardCheck, G as ShieldCheck, I as Sparkles, M as Star, Nn as CircleCheck, Rn as ChevronRight, Wt as History, X as Search, Zt as Gift, _r as motion, at as Play, m as User, p as Users, q as Share2, r as X, rr as Bell } from "./vendor-ui-JvhZ-o4O.js";
import { O as appSettingsService, S as hasAcceptedUgcTerms, T as submitMarketplaceTask, _ as acceptUgcTerms, nn as soundService, r as AdBannerSlot, tn as useHaptics, w as startMarketplaceTask, y as fetchMarketplaceTasks } from "./index-B0yvYM2v.js";
import "./data-quizzes-CTqKu4z1.js";
import { t as SCHEDULED_TASKS_150 } from "./data-content-Bg0Fh9HE.js";
import { t as AdMobRewardedModal } from "./AdMobRewardedModal-DAz4Uxje.js";
// src/services/contentScheduleService.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var SCHEDULE_START_DATE = "2026-10-01";
/**
* Calculates current day index (0 to 149) based on local calendar day.
* Includes anti-cheat clock rollback protection.
*/
function getScheduleDayIndex() {
	const now = /* @__PURE__ */ new Date();
	const currentMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
	const [startYear, startMonth, startDay] = SCHEDULE_START_DATE.split("-").map(Number);
	const startMidnight = new Date(startYear, startMonth - 1, startDay, 0, 0, 0, 0);
	const diffMs = currentMidnight.getTime() - startMidnight.getTime();
	let elapsedDays = Math.floor(diffMs / 864e5);
	if (elapsedDays < 0) elapsedDays = 0;
	try {
		const savedMonotonicStr = localStorage.getItem("joyearn_max_seen_day_index");
		const savedMonotonic = savedMonotonicStr ? parseInt(savedMonotonicStr, 10) : 0;
		if (elapsedDays < savedMonotonic) elapsedDays = savedMonotonic;
		else localStorage.setItem("joyearn_max_seen_day_index", String(elapsedDays));
	} catch {}
	return elapsedDays % 150;
}
/**
* Returns today's Day Number (1 to 150)
*/
function getScheduleDayNumber() {
	return getScheduleDayIndex() + 1;
}
/**
* Returns today's unique scheduled daily task
*/
function getScheduledDailyTask(dayIndex) {
	const day = dayIndex !== void 0 ? dayIndex : getScheduleDayIndex();
	return SCHEDULED_TASKS_150[day % SCHEDULED_TASKS_150.length];
}
// src/components/TasksPage.tsx
var import_jsx_runtime = require_jsx_runtime();
var TasksPage = ({ tasks, onCompleteTask, onEarnPoints, seniorMode, completedDailyTaskIds, onDailyTaskAction, streakDays = 0, onBackToHome, currentUser = null, onOpenNotifications, onOpenProfile, unreadNotificationCount = 0, onOpenInvite, onTaskMonetization, activityTasks = [], reducedMotion = false, onLaunchActivityTask, gameTasks: _gameTasks = [], onLaunchGame: _onLaunchGame, onClaimGameTask: _onClaimGameTask, claimingGameTaskId: _claimingGameTaskId = null, rewardHistoryTransactions = [], ledgerEntries = [], hasAdFree = false, onVerifiedRewardedAd }) => {
	const { success, selection } = useHaptics();
	const pointsConfig = appSettingsService.getSettings().points;
	const checkinPts = Math.max(10, pointsConfig.dailyCheckinPoints || 50);
	const videoPts = Math.max(10, pointsConfig.dailyVideoPoints || 25);
	const quizPts = Math.max(10, pointsConfig.dailyQuizPoints || 25);
	const scheduledQuest = getScheduledDailyTask();
	const dayNumber = getScheduleDayNumber();
	const [scheduledQuestCompleted, setScheduledQuestCompleted] = (0, import_react.useState)(() => {
		try {
			return localStorage.getItem(`joyearn_quest_done_${scheduledQuest.id}`) === "true";
		} catch {
			return false;
		}
	});
	const [showQuestDetails, setShowQuestDetails] = (0, import_react.useState)(false);
	const [searchOpen, setSearchOpen] = (0, import_react.useState)(false);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [activeSection, setActiveSection] = (0, import_react.useState)("all");
	const moreTasksRef = (0, import_react.useRef)(null);
	const [activeTaskModal, setActiveTaskModal] = (0, import_react.useState)(null);
	const [taskInProgress, setTaskInProgress] = (0, import_react.useState)(false);
	const [taskSuccessNotice, setTaskSuccessNotice] = (0, import_react.useState)(null);
	const [claimingCheckin, setClaimingCheckin] = (0, import_react.useState)(false);
	const [focusPerkModalOpen, setFocusPerkModalOpen] = (0, import_react.useState)(false);
	const [focusPerkUnlocked, setFocusPerkUnlocked] = (0, import_react.useState)(false);
	const [countryFilter, setCountryFilter] = (0, import_react.useState)("ALL");
	const [marketplaceCampaigns, setMarketplaceCampaigns] = (0, import_react.useState)([]);
	const [marketplaceSubmissions, setMarketplaceSubmissions] = (0, import_react.useState)([]);
	const [marketplaceLoading, setMarketplaceLoading] = (0, import_react.useState)(false);
	const [selectedMarketplaceTask, setSelectedMarketplaceTask] = (0, import_react.useState)(null);
	const [marketplaceProofText, setMarketplaceProofText] = (0, import_react.useState)("");
	const [marketplaceTermsAccepted, setMarketplaceTermsAccepted] = (0, import_react.useState)(() => hasAcceptedUgcTerms());
	const [marketplaceActionBusy, setMarketplaceActionBusy] = (0, import_react.useState)(false);
	const [marketplaceActionError, setMarketplaceActionError] = (0, import_react.useState)(null);
	const loadMarketplace = import_react.useCallback(async () => {
		setMarketplaceLoading(true);
		try {
			const data = await fetchMarketplaceTasks(countryFilter);
			setMarketplaceCampaigns(data.campaigns);
			setMarketplaceSubmissions(data.submissions);
			for (const sub of data.submissions) if (sub.state === "REWARD_CREDITED") {
				const camp = data.campaigns.find((c) => c.id === sub.taskId);
				const dedupeKey = `joyearn_mkt_credited_${sub.id}`;
				try {
					if (camp && onEarnPoints && localStorage.getItem(dedupeKey) !== "true") {
						localStorage.setItem(dedupeKey, "true");
						Promise.resolve(onEarnPoints(camp.rewardJoyPoints, `Verified Task: ${camp.title}`));
					}
				} catch {}
			}
		} finally {
			setMarketplaceLoading(false);
		}
	}, [countryFilter, onEarnPoints]);
	import_react.useEffect(() => {
		loadMarketplace();
	}, [loadMarketplace]);
	const submissionByTaskId = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const s of marketplaceSubmissions) map.set(s.taskId, s);
		return map;
	}, [marketplaceSubmissions]);
	const handleStartMarketplaceTask = async (task) => {
		if (marketplaceActionBusy) return;
		soundService.playClick();
		setMarketplaceActionError(null);
		setSelectedMarketplaceTask(task);
		if (!submissionByTaskId.get(task.id)) {
			setMarketplaceActionBusy(true);
			const res = await startMarketplaceTask(task.id, countryFilter);
			setMarketplaceActionBusy(false);
			if (res.ok && res.submission) setMarketplaceSubmissions((prev) => [res.submission, ...prev.filter((s) => s.taskId !== task.id)]);
			else if (res.error) setMarketplaceActionError(res.error);
		}
	};
	const handleSubmitMarketplaceProof = async () => {
		if (!selectedMarketplaceTask || marketplaceActionBusy) return;
		if (!marketplaceTermsAccepted) {
			setMarketplaceActionError("Please accept the Terms of Use & Community Guidelines first.");
			return;
		}
		if (marketplaceProofText.trim().length < 3) {
			setMarketplaceActionError("Please provide honest verification details (min 3 chars).");
			return;
		}
		acceptUgcTerms();
		setMarketplaceActionBusy(true);
		setMarketplaceActionError(null);
		const res = await submitMarketplaceTask(selectedMarketplaceTask.id, {
			proofText: marketplaceProofText.trim(),
			country: countryFilter,
			termsAccepted: true
		});
		setMarketplaceActionBusy(false);
		if (!res.ok) {
			setMarketplaceActionError(res.error || "Could not submit verification details.");
			return;
		}
		if (res.submission) setMarketplaceSubmissions((prev) => [res.submission, ...prev.filter((s) => s.taskId !== selectedMarketplaceTask.id)]);
		setMarketplaceProofText("");
		setSelectedMarketplaceTask(null);
		setTaskSuccessNotice("✓ Submission queued for verification (PENDING_VERIFICATION).");
		setTimeout(() => setTaskSuccessNotice(null), 4e3);
	};
	const completedDailyCount = completedDailyTaskIds.length;
	const isWatchDone = completedDailyTaskIds.includes("daily_video");
	const isQuizDone = completedDailyTaskIds.includes("daily_quiz");
	const isCheckinDone = completedDailyTaskIds.includes("daily_checkin");
	const isChestDone = completedDailyTaskIds.includes("daily_chest");
	const scrollToMoreTasks = () => {
		soundService.playClick();
		if (activeSection !== "all" && activeSection !== "daily" && activeSection !== "new") {
			setActiveSection("all");
			setTimeout(() => {
				moreTasksRef.current?.scrollIntoView({
					behavior: "smooth",
					block: "start"
				});
			}, 60);
			return;
		}
		moreTasksRef.current?.scrollIntoView({
			behavior: "smooth",
			block: "start"
		});
	};
	const handleClaimCheckin = () => {
		if (isCheckinDone || claimingCheckin) return;
		setClaimingCheckin(true);
		soundService.playClick();
		onDailyTaskAction("checkin");
		setTaskSuccessNotice(`✓ Daily Check-In submitted (+${checkinPts} JoyPoints)`);
		setTimeout(() => {
			setClaimingCheckin(false);
		}, 1e3);
		setTimeout(() => {
			setTaskSuccessNotice(null);
		}, 4e3);
	};
	const handleShareApp = async () => {
		soundService.playClick();
		if (onOpenInvite) {
			onOpenInvite();
			return;
		}
		const shareText = "Join me on JoyEarn — Watch, Learn, Play & Earn honest rewards!";
		if (navigator.share) try {
			await navigator.share({
				title: "JoyEarn",
				text: shareText,
				url: window.location.href
			});
			return;
		} catch {}
		try {
			await navigator.clipboard.writeText(`${shareText} ${window.location.href}`);
			setTaskSuccessNotice("✓ JoyEarn invite link copied to clipboard!");
			setTimeout(() => setTaskSuccessNotice(null), 3500);
		} catch {}
	};
	const handleConfirmCommunityTask = () => {
		if (!activeTaskModal || activeTaskModal.completed || taskInProgress) return;
		setTaskInProgress(true);
		soundService.playClick();
		setTimeout(() => {
			onCompleteTask(activeTaskModal.id);
			success();
			setTaskInProgress(false);
			setTaskSuccessNotice(`✓ Completed: ${activeTaskModal.title} (+${activeTaskModal.points} Pts)`);
			setActiveTaskModal(null);
			setTimeout(() => {
				setTaskSuccessNotice(null);
			}, 4e3);
		}, 600);
	};
	const handleCompleteScheduledQuest = async () => {
		if (scheduledQuestCompleted) return;
		let outcomeStatus = "committed";
		if (onEarnPoints) {
			const outcome = await Promise.resolve(onEarnPoints(scheduledQuest.points, `Day ${dayNumber} Quest: ${scheduledQuest.title}`));
			if (outcome === "queued_offline" || outcome === "duplicate" || outcome === "rejected" || outcome === "committed") outcomeStatus = outcome;
		}
		if (outcomeStatus === "rejected") {
			setTaskSuccessNotice("Unable to verify quest reward right now. Please try again.");
			setTimeout(() => setTaskSuccessNotice(null), 4500);
			return;
		}
		setScheduledQuestCompleted(true);
		try {
			localStorage.setItem(`joyearn_quest_done_${scheduledQuest.id}`, "true");
		} catch {}
		onTaskMonetization?.(`daily_quest_${scheduledQuest.id}`);
		if (outcomeStatus === "queued_offline") setTaskSuccessNotice(`⏳ Day ${dayNumber} Quest saved locally — Pending Verification (+${scheduledQuest.points} JoyPoints)`);
		else {
			success();
			setTaskSuccessNotice(`✓ Completed Day ${dayNumber} Quest: ${scheduledQuest.title} (+${scheduledQuest.points} JoyPoints)`);
		}
		setTimeout(() => {
			setTaskSuccessNotice(null);
		}, 4500);
	};
	const filteredCommunityTasks = (0, import_react.useMemo)(() => {
		const q = searchQuery.trim().toLowerCase();
		if (!q) return tasks;
		return tasks.filter((t) => t.title.toLowerCase().includes(q) || t.requirements && t.requirements.toLowerCase().includes(q) || t.category && t.category.toLowerCase().includes(q));
	}, [tasks, searchQuery]);
	const primaryAvailableTasks = (0, import_react.useMemo)(() => {
		const q = searchQuery.trim().toLowerCase();
		const list = [
			{
				id: "watch_videos",
				title: seniorMode ? "ویڈیوز دیکھیں" : "Watch Videos",
				description: seniorMode ? "مختصر محفوظ ویڈیوز دیکھیں اور پوائنٹس کمائیں" : "Watch short videos and earn points",
				pointsLabel: `+${videoPts}`,
				done: isWatchDone,
				ctaLabel: seniorMode ? "شروع" : "Start",
				ctaIcon: "play",
				iconBg: "bg-gradient-to-br from-[#ff1b8d] to-[#d9006c]",
				iconType: "video",
				onClick: () => {
					soundService.playClick();
					onDailyTaskAction("watch");
				}
			},
			{
				id: "take_quiz",
				title: seniorMode ? "کوئز حل کریں" : "Take Quiz",
				description: seniorMode ? "سوالات کے جوابات دیں اور پوائنٹس کمائیں" : "Answer quiz questions and earn points",
				pointsLabel: `+${quizPts}`,
				done: isQuizDone,
				ctaLabel: seniorMode ? "شروع" : "Start",
				ctaIcon: "play",
				iconBg: "bg-gradient-to-br from-indigo-500 to-purple-600",
				iconType: "quiz",
				onClick: () => {
					soundService.playClick();
					onDailyTaskAction("learn");
				}
			},
			{
				id: "daily_checkin",
				title: seniorMode ? "روزانہ حاضری" : "Daily Check-In",
				description: seniorMode ? "روزانہ آئیں اور اپنا انعام حاصل کریں" : "Come daily and collect your rewards",
				pointsLabel: `+${checkinPts}`,
				done: isCheckinDone,
				ctaLabel: seniorMode ? "حاصل کریں" : "Claim",
				ctaIcon: "gift",
				iconBg: "bg-gradient-to-br from-pink-500 to-rose-600",
				iconType: "checkin",
				onClick: handleClaimCheckin
			},
			{
				id: "share_app",
				title: seniorMode ? "ایپ شیئر کریں" : "Share App",
				description: seniorMode ? "دوستوں کے ساتھ JoyEarn شیئر کریں اور پوائنٹس کمائیں" : "Share JoyEarn with friends and earn points",
				pointsLabel: "+100",
				done: false,
				ctaLabel: seniorMode ? "شیئر" : "Share",
				ctaIcon: "share",
				iconBg: "bg-gradient-to-br from-violet-500 to-indigo-600",
				iconType: "share",
				onClick: handleShareApp
			}
		];
		if (!q) return list;
		return list.filter((item) => item.title.toLowerCase().includes(q) || item.description.toLowerCase().includes(q));
	}, [
		seniorMode,
		isWatchDone,
		isQuizDone,
		isCheckinDone,
		searchQuery,
		onDailyTaskAction,
		videoPts,
		quizPts,
		checkinPts
	]);
	const filteredActivityTasks = (0, import_react.useMemo)(() => {
		const q = searchQuery.trim().toLowerCase();
		return activityTasks.filter((t) => {
			if (t.actionTab === "games" || t.verificationMethod === "game_win") return false;
			if (activeSection === "daily" && t.verificationMethod === "weekly_target") return false;
			if (activeSection === "weekly" && t.verificationMethod !== "weekly_target") return false;
			if (activeSection === "completed" && t.claimStatus !== "claimed") return false;
			if (!q) return true;
			return t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q) || t.conditions.toLowerCase().includes(q);
		});
	}, [
		activityTasks,
		activeSection,
		searchQuery
	]);
	const combinedRewardHistory = (0, import_react.useMemo)(() => {
		const seen = /* @__PURE__ */ new Set();
		const items = [];
		const sortedLedger = [...ledgerEntries].sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
		for (const entry of sortedLedger) {
			if (!entry?.txId || seen.has(entry.txId)) continue;
			seen.add(entry.txId);
			const isPending = entry.status === "pending_sync";
			items.push({
				id: entry.txId,
				title: entry.reason || "JoyEarn Activity Reward",
				points: entry.points,
				createdAt: entry.createdAt,
				statusLabel: isPending ? "Reward Pending Verification" : "Verified",
				isPending,
				txId: entry.txId
			});
		}
		for (const tx of rewardHistoryTransactions) {
			const key = tx.id || `${tx.title}_${tx.date}`;
			if (seen.has(key)) continue;
			seen.add(key);
			const isPending = tx.status === "Pending";
			items.push({
				id: key,
				title: tx.title,
				points: tx.points,
				createdAt: tx.date,
				statusLabel: isPending ? "Reward Pending Verification" : "Verified",
				isPending
			});
		}
		const q = searchQuery.trim().toLowerCase();
		if (!q) return items.slice(0, 60);
		return items.filter((row) => row.title.toLowerCase().includes(q) || row.txId && row.txId.toLowerCase().includes(q)).slice(0, 60);
	}, [
		ledgerEntries,
		rewardHistoryTransactions,
		searchQuery
	]);
	const sectionTabs = [
		{
			id: "all",
			label: seniorMode ? "سب" : "All"
		},
		{
			id: "daily",
			label: seniorMode ? "روزانہ" : "Daily"
		},
		{
			id: "weekly",
			label: seniorMode ? "ہفتہ وار" : "Weekly"
		},
		{
			id: "new",
			label: seniorMode ? "نئے" : "New"
		},
		{
			id: "completed",
			label: seniorMode ? "مکمل" : "Completed"
		},
		{
			id: "history",
			label: seniorMode ? "ریکارڈ" : "History"
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "w-full flex flex-col bg-white min-h-screen pb-28 max-w-lg mx-auto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "sticky top-0 z-30 bg-white/95 backdrop-blur-md",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 pt-3.5 pb-2.5 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								onBackToHome?.();
							},
							className: "w-9 h-9 rounded-[11px] bg-gradient-to-br from-[#ff1b8d] to-[#d9006c] flex items-center justify-center shadow-sm tap-bounce",
							"aria-label": "JoyEarn Home",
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
									setSearchOpen((prev) => {
										if (prev) setSearchQuery("");
										return !prev;
									});
								},
								"aria-label": "Search tasks",
								className: `p-1.5 rounded-full transition-colors tap-bounce ${searchOpen ? "bg-pink-100 text-[#ec0078]" : "text-slate-900 hover:bg-pink-50"}`,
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
				}), searchOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-4 pb-2.5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 bg-pink-50/90 border border-pink-200 rounded-full px-3.5 py-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-[#ec0078] shrink-0" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								autoFocus: true,
								value: searchQuery,
								onChange: (e) => setSearchQuery(e.target.value),
								placeholder: seniorMode ? "ٹاسک تلاش کریں..." : "Search available tasks & quests...",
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
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 space-y-4 pt-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative overflow-hidden rounded-[24px] bg-gradient-to-r from-[#d9006c] via-[#ec0078] to-[#f472b6] px-5 py-4 text-white shadow-md shadow-pink-200/70 flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative z-10 shrink-0 w-20 h-20 flex items-center justify-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-16 h-16 rounded-2xl bg-white/95 border-2 border-pink-200 shadow-lg flex flex-col items-center justify-center gap-1 -rotate-6",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardCheck, { className: "w-8 h-8 text-[#ec0078]" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-gradient-to-br from-yellow-300 to-amber-500 border-2 border-yellow-100 shadow-md flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "w-4 h-4 text-white fill-white" })
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative z-10 flex-1 space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
								className: "text-[22px] sm:text-[24px] font-black leading-[1.08] tracking-tight italic drop-shadow-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-white",
									children: seniorMode ? "ٹاسک مکمل کریں" : "Complete Tasks"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-[#fde047]",
									children: seniorMode ? "جوائے پوائنٹس کمائیں!" : "Earn JoyPoints!"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[12px] font-bold text-white/95 tracking-wide pt-0.5",
								children: seniorMode ? "آسان ٹاسک • بڑے انعامات" : "Simple Tasks • Big Rewards"
							})]
						})]
					}),
					taskSuccessNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 font-bold text-xs rounded-2xl shadow-xs flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: taskSuccessNotice }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setTaskSuccessNotice(null),
							className: "text-emerald-700 font-bold ml-2",
							children: "✕"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						"aria-label": "Task sections",
						className: "flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar",
						children: sectionTabs.map((tab) => {
							const isActive = activeSection === tab.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									selection();
									setActiveSection(tab.id);
								},
								className: `min-h-[40px] px-3.5 py-2 rounded-full text-xs font-extrabold whitespace-nowrap shrink-0 transition-colors inline-flex items-center gap-1.5 tap-bounce ${isActive ? "bg-[#ec0078] text-white shadow-xs" : "bg-pink-50 text-slate-700 hover:bg-pink-100 border border-pink-100"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: tab.label }), typeof tab.badge === "number" && tab.badge > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-black inline-flex items-center justify-center tabular-nums ${isActive ? "bg-white text-[#ec0078]" : "bg-[#ec0078] text-white"}`,
									children: tab.badge
								})]
							}, tab.id);
						})
					}),
					activeSection === "history" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-3",
						"aria-label": "Reward History",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between px-0.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "w-4 h-4 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-extrabold text-slate-900 text-[15px]",
									children: seniorMode ? "انعامات کی تاریخ" : "Reward History"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[11px] font-bold text-slate-500 tabular-nums",
								children: [combinedRewardHistory.length, " entries"]
							})]
						}), combinedRewardHistory.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-6 rounded-3xl bg-[#fdf2f8] border border-pink-100 text-center space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-extrabold text-slate-800",
									children: seniorMode ? "ابھی تک کوئی انعام درج نہیں" : "No reward entries recorded yet"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-600",
									children: seniorMode ? "روزانہ ٹاسک مکمل کریں تاکہ تصدیق شدہ ریکارڈ نظر آئے۔" : "Finish verified daily tasks and quests to build your ledger history."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setActiveSection("daily"),
									className: "mt-1 px-4 py-2.5 rounded-full bg-[#ec0078] text-white font-extrabold text-xs tap-bounce",
									children: seniorMode ? "روزانہ ٹاسک دیکھیں" : "Explore Daily Tasks"
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2",
							children: combinedRewardHistory.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3.5 rounded-2xl bg-[#fdf2f8] border border-pink-100 flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1 space-y-0.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-extrabold text-[13px] text-slate-900 truncate",
											children: row.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-slate-600 font-medium",
											children: [
												new Date(row.createdAt).toLocaleString(),
												" ·",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: row.isPending ? "text-amber-700 font-bold" : "text-emerald-700 font-bold",
													children: row.statusLabel
												})
											]
										}),
										row.txId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[10px] font-mono text-slate-400 truncate",
											children: ["Tx: ", row.txId]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: `text-sm font-black tabular-nums shrink-0 ${row.points >= 0 ? "text-[#ec0078]" : "text-slate-700"}`,
									children: [row.points >= 0 ? `+${row.points}` : row.points, " Pts"]
								})]
							}, row.id))
						})]
					}),
					(activeSection === "all" || activeSection === "daily" || activeSection === "completed") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between px-0.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-4 rounded-full bg-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-extrabold text-slate-900 text-[15px]",
										children: seniorMode ? "دستیاب ٹاسک" : "Available Tasks"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: scrollToMoreTasks,
									className: "text-xs font-extrabold text-[#ec0078] hover:text-[#be0060] flex items-center gap-0.5 tap-bounce",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "سب دیکھیں" : "View All" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-3.5 h-3.5" })]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-2.5",
								children: primaryAvailableTasks.filter((item) => activeSection === "completed" ? item.done : true).map((item, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
									initial: reducedMotion ? false : {
										opacity: 0,
										y: 8
									},
									animate: {
										opacity: 1,
										y: 0
									},
									transition: {
										duration: reducedMotion ? .05 : .22,
										delay: reducedMotion ? 0 : idx * .04
									},
									whileTap: reducedMotion ? void 0 : { scale: .985 },
									className: "bg-[#fdf2f8] border border-pink-100 rounded-[22px] px-3.5 py-3 shadow-2xs flex items-center justify-between gap-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: `w-12 h-12 rounded-2xl ${item.iconBg} flex items-center justify-center shrink-0 shadow-sm text-white`,
											children: [
												item.iconType === "video" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-6 h-6 fill-white ml-0.5" }),
												item.iconType === "quiz" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardCheck, { className: "w-6 h-6" }),
												item.iconType === "checkin" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gift, { className: "w-6 h-6" }),
												item.iconType === "share" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-6 h-6" })
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex-1 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "font-extrabold text-[14px] text-slate-900 leading-tight truncate",
												children: item.title
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11.5px] text-slate-600 leading-snug line-clamp-2 mt-0.5",
												children: item.description
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1 text-[13px] font-black text-[#ec0078] tabular-nums",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "⭐" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.pointsLabel })]
											}), item.done ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1 px-3 py-2 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-xs",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5 text-emerald-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Done" })]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												disabled: item.id === "daily_checkin" && claimingCheckin,
												onClick: item.onClick,
												className: "px-4 py-2 rounded-full bg-[#ec0078] hover:bg-[#d1006a] text-white font-extrabold text-xs shadow-xs tap-bounce inline-flex items-center gap-1 disabled:opacity-60",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.ctaLabel }),
													item.ctaIcon === "play" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3 h-3 fill-white" }),
													item.ctaIcon === "gift" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gift, { className: "w-3.5 h-3.5" }),
													item.ctaIcon === "share" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-3 h-3" })
												]
											})]
										})
									]
								}, item.id))
							}),
							filteredActivityTasks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-2 space-y-2.5",
								"aria-label": "JOY EARN ACTIVITY TASKS",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between px-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-4 rounded-full bg-purple-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "font-black text-slate-900 text-xs uppercase tracking-wider",
											children: "JOY EARN ACTIVITY TASKS"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100",
										children: [
											filteredActivityTasks.filter((t) => t.claimStatus === "claimed").length,
											"/",
											filteredActivityTasks.length,
											" Verified"
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-2",
									children: filteredActivityTasks.map((task) => {
										const pct = Math.min(100, Math.round(task.currentProgress / Math.max(1, task.targetProgress) * 100));
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
											initial: reducedMotion ? false : {
												opacity: 0,
												y: 6
											},
											animate: {
												opacity: 1,
												y: 0
											},
											transition: { duration: reducedMotion ? .05 : .2 },
											className: "p-3.5 rounded-2xl border border-purple-100 bg-gradient-to-br from-white via-purple-50/40 to-pink-50/40 shadow-2xs space-y-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-start justify-between gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "min-w-0 flex-1",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex items-center gap-1.5 flex-wrap",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "text-[9.5px] font-black uppercase px-2 py-0.5 rounded-full bg-purple-100 text-purple-800",
																		children: task.verificationMethod.replace("_", " ")
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																		className: "text-[10px] font-bold text-slate-500",
																		children: [
																			"Limit: ",
																			task.dailyLimit,
																			"/day • ",
																			task.weeklyLimit,
																			"/wk"
																		]
																	}),
																	task.claimStatus === "pending_verification" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "text-[9.5px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-800",
																		children: "Reward Pending Verification"
																	})
																]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
																className: "font-extrabold text-xs text-slate-900 mt-1",
																children: seniorMode ? task.titleUr : task.title
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-[11px] text-slate-600 leading-snug mt-0.5",
																children: seniorMode ? task.descriptionUr : task.description
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-[10px] text-slate-500 mt-0.5",
																children: task.conditions
															})
														]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "shrink-0 text-right space-y-1",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "text-xs font-black text-[#ec0078]",
															children: [
																"+",
																task.points,
																" Pts"
															]
														}), task.claimStatus === "claimed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[10px]",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3 h-3" }), "Claimed"]
														}) : task.claimStatus === "pending_verification" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-extrabold text-[10px]",
															children: "Pending"
														}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => {
																soundService.playClick();
																if (onLaunchActivityTask) onLaunchActivityTask(task);
																else if (task.actionTab === "learn") onDailyTaskAction("learn");
																else if (task.actionTab === "watch") onDailyTaskAction("watch");
																else if (task.actionTab === "home") handleClaimCheckin();
															},
															className: "px-3 py-1 rounded-full bg-purple-600 hover:bg-purple-700 text-white font-black text-[11px] tap-bounce shadow-xs",
															children: seniorMode ? "شروع" : "Go"
														})]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "flex-1 h-1.5 bg-purple-100 rounded-full overflow-hidden",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "h-full bg-gradient-to-r from-purple-600 to-pink-500 rounded-full transition-all duration-300",
															style: { width: `${pct}%` }
														})
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-[10px] font-bold text-slate-500 tabular-nums",
														children: [
															task.currentProgress,
															"/",
															task.targetProgress
														]
													})]
												}),
												task.rewardTxId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[9px] font-mono text-slate-400 truncate",
													children: ["Tx: ", task.rewardTxId]
												})
											]
										}, task.id);
									})
								})]
							})
						]
					}),
					activeSection !== "history" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						onClick: scrollToMoreTasks,
						className: "rounded-[24px] bg-gradient-to-r from-[#d9006c] via-[#ec0078] to-[#f472b6] px-4 py-3.5 text-white shadow-md shadow-pink-200/70 cursor-pointer tap-bounce flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-12 h-12 rounded-2xl bg-white/20 border border-white/25 flex items-center justify-center shrink-0 shadow-inner",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gift, { className: "w-7 h-7 text-yellow-200" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-[15px] font-black italic leading-tight truncate",
									children: seniorMode ? "مزید ٹاسک مکمل کریں" : "Complete More Tasks"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[13px] font-black italic text-[#fde047] leading-tight truncate",
									children: seniorMode ? "مزید انعامات حاصل کریں!" : "Get More Rewards!"
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "px-4 py-2 rounded-full bg-white text-[#9d174d] font-black text-xs inline-flex items-center gap-1 shrink-0 shadow-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "دیکھیں" : "Explore" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3 h-3 fill-[#ec0078] text-[#ec0078]" })]
						})]
					}),
					(activeSection === "all" || activeSection === "daily" || activeSection === "new" || activeSection === "completed") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						ref: moreTasksRef,
						className: "space-y-4 pt-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "space-y-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between px-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-4 rounded-full bg-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "font-extrabold text-slate-900 text-sm",
											children: seniorMode ? "روزانہ بونس مشنز" : "Daily Bonus Activities"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[11px] font-bold text-[#ec0078] bg-pink-50 px-2.5 py-0.5 rounded-full border border-pink-100 tabular-nums",
										children: [
											completedDailyCount,
											"/5 Daily Done • ",
											streakDays,
											"d Streak"
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#fdf2f8] border border-pink-100 rounded-[22px] px-3.5 py-3 flex items-center justify-between gap-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 flex items-center justify-center shrink-0 text-white shadow-xs",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gift, { className: "w-5 h-5" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex-1 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "font-extrabold text-[13.5px] text-slate-900 truncate",
												children: seniorMode ? "روزانہ انعام کا ڈبہ" : "Daily Streak Chest"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] text-slate-600 truncate",
												children: "Unlock your daily streak treasure chest for loyalty rewards"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-black text-[#ec0078]",
												children: "⭐ +35"
											}), isChestDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-xs",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5 text-emerald-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Done" })]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													soundService.playClick();
													onDailyTaskAction("chest");
												},
												className: "px-3.5 py-1.5 rounded-full bg-[#ec0078] hover:bg-[#d1006a] text-white font-extrabold text-xs tap-bounce shadow-xs",
												children: "Open"
											})]
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "rounded-[24px] bg-gradient-to-br from-[#ec0078] via-rose-500 to-pink-500 text-white p-4 shadow-sm space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 flex-wrap",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "px-2.5 py-0.5 rounded-full bg-white/20 text-[10px] font-black uppercase",
													children: [
														"Day ",
														dayNumber,
														" of 150"
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "px-2 py-0.5 rounded-full bg-white text-[#9d174d] text-[10px] font-black uppercase",
													children: scheduledQuest.category
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1 text-[11px] text-pink-100 font-bold",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: scheduledQuest.difficulty })]
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "px-2.5 py-0.5 rounded-full bg-white/25 text-xs font-black shrink-0",
											children: [
												"+",
												scheduledQuest.points,
												" Pts"
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-black text-sm leading-snug",
										children: seniorMode && scheduledQuest.urduTitle ? scheduledQuest.urduTitle : scheduledQuest.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-pink-50 line-clamp-2",
										children: seniorMode && scheduledQuest.urduDescription ? scheduledQuest.urduDescription : scheduledQuest.description
									}),
									showQuestDetails && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "pt-2 border-t border-white/20 text-[11px] text-white/95 bg-white/10 p-2.5 rounded-xl",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-black uppercase text-[10px] text-yellow-200 block mb-0.5",
											children: "Verification Requirement:"
										}), scheduledQuest.verificationCondition]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 pt-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												soundService.playClick();
												selection();
												setShowQuestDetails((prev) => !prev);
											},
											className: "text-[11px] font-extrabold text-white/90 hover:text-white underline",
											children: showQuestDetails ? "Hide Details ▲" : "View Details ▼"
										}), scheduledQuestCompleted ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "px-3 py-1.5 bg-emerald-500 text-white rounded-full font-black text-xs inline-flex items-center gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Done for Today ✓" })]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: handleCompleteScheduledQuest,
											className: "px-4 py-1.5 bg-white text-[#9d174d] hover:bg-pink-50 font-black text-xs rounded-full shadow-xs tap-bounce inline-flex items-center gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"Complete Quest (+",
												scheduledQuest.points,
												" Pts)"
											] })]
										})]
									})
								]
							}),
							!hasAdFree && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-[22px] border border-pink-200 bg-gradient-to-r from-[#fdf2f8] via-pink-50 to-amber-50 p-3.5 flex items-center justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs font-black text-[#831843] flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "اسٹریک فوکس پرک (اختیاری)" : "Streak Focus Pass (Optional Ad Perk)" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-slate-600 mt-0.5",
											children: focusPerkUnlocked ? "Daily Study Focus Pass active (Non-cash perk • 0 wallet points)." : "Watch an optional short ad to unlock a non-cash Focus Pass badge (0 cash / 0 wallet pts)."
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											soundService.playClick();
											setFocusPerkModalOpen(true);
										},
										className: "shrink-0 px-3.5 py-2 rounded-full bg-[#ec0078] hover:bg-[#d1006a] text-white text-xs font-black shadow-xs tap-bounce",
										children: focusPerkUnlocked ? "Unlocked ✓" : "Watch Ad"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdBannerSlot, {
									placement: "tasks",
									variant: "native_card",
									userEmail: currentUser?.email,
									hasAdFree,
									seniorMode
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "space-y-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between px-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-4 h-4 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "font-extrabold text-slate-900 text-sm",
											children: seniorMode ? "کمیونٹی مشنز" : "Community & Partner Quests"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs text-slate-500 font-bold",
										children: [
											tasks.filter((t) => t.completed).length,
											"/",
											tasks.length,
											" Done"
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-2.5",
									children: filteredCommunityTasks.filter((task) => activeSection === "completed" ? task.completed : true).map((task) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `p-3.5 rounded-[22px] border transition-all flex items-center justify-between gap-3 ${task.completed ? "bg-slate-50 border-slate-200 opacity-80" : "bg-[#fdf2f8] border-pink-100 hover:border-pink-300 shadow-2xs"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0 flex-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[10px] font-black uppercase tracking-wider text-[#9d174d] bg-[#fce7f3] px-2 py-0.5 rounded-full",
														children: task.category || "Community"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-[10px] text-slate-400 font-bold",
														children: ["Est: ", task.estTime || "2 mins"]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
													className: "font-extrabold text-[13.5px] text-slate-900 truncate mt-1",
													children: task.title
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] text-slate-600 truncate mt-0.5",
													children: task.requirements
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "shrink-0 flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-xs font-black text-[#ec0078] tabular-nums",
												children: ["⭐ +", task.points]
											}), task.completed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4" })
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													soundService.playClick();
													selection();
													setActiveTaskModal(task);
												},
												className: "px-3.5 py-1.5 bg-[#ec0078] hover:bg-[#d1006a] text-white rounded-full font-extrabold text-xs tap-bounce shadow-xs",
												children: "Start"
											})]
										})]
									}, task.id))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "space-y-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 px-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "font-extrabold text-slate-900 text-sm",
											children: seniorMode ? "تصدیق شدہ پارٹنر ٹاسک مارکیٹ" : "Sponsored & Partner Task Marketplace"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										"aria-label": "Filter tasks by region",
										value: countryFilter,
										onChange: (e) => setCountryFilter(e.target.value),
										className: "text-[11px] font-bold bg-pink-50 border border-pink-200 rounded-full px-2.5 py-1 text-[#831843] outline-none",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "ALL",
												children: "All Regions"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "US",
												children: "United States (US)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "PK",
												children: "Pakistan (PK)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "GB",
												children: "United Kingdom (GB)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "CA",
												children: "Canada (CA)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "AE",
												children: "UAE (AE)"
											})
										]
									})]
								}), marketplaceLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-500 text-center font-semibold",
									children: "Loading verified marketplace tasks..."
								}) : marketplaceCampaigns.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-4 rounded-2xl bg-pink-50/50 border border-pink-100 text-xs text-slate-600 text-center space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-bold text-slate-800",
										children: "No active sponsored marketplace campaigns right now."
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500",
										children: "Real sponsor & educational partner campaigns appear here once approved and funded by JoyEarn administration."
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-2.5",
									children: marketplaceCampaigns.map((camp) => {
										const stateLabel = submissionByTaskId.get(camp.id)?.state || "AVAILABLE";
										const remainingSlots = Math.max(0, camp.maxCompletions - camp.completedCount);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3.5 rounded-[22px] border border-pink-200 bg-white shadow-2xs space-y-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-start justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0 flex-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex flex-wrap items-center gap-1.5",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "text-[10px] font-black uppercase text-[#9d174d] bg-[#fce7f3] px-2 py-0.5 rounded-full",
																	children: camp.taskType.replace("_", " ")
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "text-[10px] font-bold text-slate-500",
																	children: camp.advertiserName
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: `text-[10px] font-black px-2 py-0.5 rounded-full ${stateLabel === "REWARD_CREDITED" || stateLabel === "APPROVED" ? "bg-emerald-100 text-emerald-700" : stateLabel === "REJECTED" ? "bg-rose-100 text-rose-700" : stateLabel === "PENDING_VERIFICATION" ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-700"}`,
																	children: stateLabel
																})
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
															className: "font-extrabold text-sm text-slate-900 mt-1",
															children: camp.title
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-[11px] text-slate-600 mt-0.5",
															children: camp.description
														})
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "shrink-0 text-right",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-xs font-black text-[#ec0078] block",
														children: [
															"+",
															camp.rewardJoyPoints,
															" JoyPts"
														]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-[10px] text-slate-400 font-semibold",
														children: [remainingSlots, " slots left"]
													})]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-2 pt-1 border-t border-slate-100 text-[10px] text-slate-500",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"Ends ",
													camp.endDate,
													" • ",
													camp.verificationMethod.replace("_", " ")
												] }), stateLabel === "REWARD_CREDITED" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-black text-emerald-600 flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), " Credited"]
												}) : stateLabel === "PENDING_VERIFICATION" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-black text-amber-700",
													children: "Under Verification"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => void handleStartMarketplaceTask(camp),
													className: "px-3.5 py-1.5 bg-[#ec0078] hover:bg-[#d1006a] text-white rounded-full font-extrabold text-xs tap-bounce",
													children: stateLabel === "STARTED" || stateLabel === "REJECTED" ? "Submit Proof" : "Start Task"
												})]
											})]
										}, camp.id);
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-pink-50/70 border border-pink-100 rounded-2xl p-3 text-[11.5px] text-[#831843] flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 text-[#ec0078] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: "Strict Anti-Scam Standard: Zero fake clicks, VPN spoofing, or guaranteed cash claims. Sponsored tasks verify honestly before JoyPoints credit."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdBannerSlot, {
								placement: "tasks",
								variant: "adaptive_banner",
								userEmail: currentUser?.email,
								hasAdFree,
								seniorMode
							})
						]
					})
				]
			}),
			selectedMarketplaceTask && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fadeIn",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-3xl max-w-sm w-full p-5 space-y-3.5 shadow-2xl border border-pink-200",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[10px] font-black uppercase text-[#9d174d] bg-[#fce7f3] px-2.5 py-0.5 rounded-full",
								children: [
									selectedMarketplaceTask.advertiserName,
									" • ",
									selectedMarketplaceTask.taskType
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setSelectedMarketplaceTask(null);
									setMarketplaceActionError(null);
								},
								className: "w-7 h-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xs",
								children: "✕"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-black text-base text-slate-900",
							children: selectedMarketplaceTask.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-600 mt-1 leading-relaxed",
							children: selectedMarketplaceTask.description
						})] }),
						selectedMarketplaceTask.destinationUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: selectedMarketplaceTask.destinationUrl,
							target: "_blank",
							rel: "noopener noreferrer",
							className: "block w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-blue-700 text-center underline",
							children: "Open Partner Instructions Link ↗"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-xs font-extrabold text-slate-800 block mb-1",
							children: "Completion Proof / Reference Note"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							rows: 3,
							maxLength: 400,
							value: marketplaceProofText,
							onChange: (e) => setMarketplaceProofText(e.target.value),
							placeholder: "Describe completed activity or confirmation code...",
							className: "w-full rounded-xl border border-pink-200 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#ec0078]"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-start gap-2 cursor-pointer select-none p-2 rounded-xl bg-pink-50/70 border border-pink-100",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: marketplaceTermsAccepted,
								onChange: (e) => {
									setMarketplaceTermsAccepted(e.target.checked);
									if (e.target.checked) acceptUgcTerms();
								},
								className: "mt-0.5 w-4 h-4 accent-[#ec0078] shrink-0"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[11px] text-slate-700 leading-snug",
								children: [
									"I accept the",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: "/terms",
										target: "_blank",
										rel: "noopener noreferrer",
										className: "text-[#ec0078] font-bold underline",
										children: "Terms of Use & Community Guidelines"
									}),
									" ",
									"and submit genuine completion proof."
								]
							})]
						}),
						marketplaceActionError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-700 font-bold",
							children: marketplaceActionError
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setSelectedMarketplaceTask(null);
									setMarketplaceActionError(null);
								},
								className: "flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-full font-bold text-xs",
								children: "Close"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: marketplaceActionBusy,
								onClick: () => void handleSubmitMarketplaceProof(),
								className: "flex-1 py-2.5 bg-[#ec0078] hover:bg-[#d1006a] text-white rounded-full font-black text-xs disabled:opacity-60",
								children: marketplaceActionBusy ? "Submitting..." : "Submit for Verification"
							})]
						})
					]
				})
			}),
			activeTaskModal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fadeIn",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl border border-pink-100",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] font-black uppercase tracking-wider text-[#9d174d] bg-[#fce7f3] px-2.5 py-0.5 rounded-full",
								children: activeTaskModal.category || "Task Verification"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setActiveTaskModal(null),
								className: "w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-xs",
								children: "✕"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-black text-base text-slate-900",
								children: activeTaskModal.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-600 leading-relaxed",
								children: activeTaskModal.requirements
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#fdf2f8] border border-pink-100 rounded-2xl p-3 text-xs text-[#831843] space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "font-extrabold flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Task Reward:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[#ec0078] font-black",
									children: [
										"+",
										activeTaskModal.points,
										" JoyPoints"
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-600",
								children: "Follow all educational guidelines honestly. No third-party downloads required."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-2 flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setActiveTaskModal(null),
								className: "flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full font-bold text-xs tap-bounce",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handleConfirmCommunityTask,
								disabled: taskInProgress || activeTaskModal.completed,
								className: "flex-1 py-3 bg-[#ec0078] hover:bg-[#d1006a] text-white rounded-full font-black text-xs tap-bounce shadow-md flex items-center justify-center gap-1.5 disabled:opacity-60",
								children: taskInProgress ? "Verifying..." : "Complete & Claim"
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdMobRewardedModal, {
				isOpen: focusPerkModalOpen,
				onClose: () => setFocusPerkModalOpen(false),
				onRewardEarned: (_pts, verified) => {
					if (verified?.sdkVerified && verified.adStatus === "reward_earned") onVerifiedRewardedAd?.(verified);
					setFocusPerkUnlocked(true);
					setFocusPerkModalOpen(false);
					setTaskSuccessNotice(seniorMode ? "فوکس پاس پرک فعال ہو گیا! (غیر نقدی)" : "Focus Pass Perk activated for your study streak! (Non-cash)");
					setTimeout(() => setTaskSuccessNotice(null), 4e3);
				},
				baseRewardPoints: 0,
				perkLabel: seniorMode ? "اسٹریک فوکس پاس (غیر نقدی)" : "Streak Focus Pass Badge (Non-Cash Perk)",
				format: "rewarded",
				placement: "tasks_focus_perk",
				userUid: currentUser?.uid && currentUser.uid !== "guest" && currentUser.uid !== "local" && !currentUser.uid.startsWith("joy_") ? currentUser.uid : void 0,
				seniorMode
			})
		]
	});
};
export { TasksPage };

import { S as initializeFirestore, _ as writeBatch, a as getDocs, b as getFirestore, c as orderBy, d as query, f as runTransaction, g as where, h as updateDoc, i as getDocFromServer, l as persistentLocalCache, m as startAfter, n as deleteDoc, o as limit, p as setDoc, r as getDoc, t as addDoc, u as persistentMultipleTabManager, v as collection, y as doc } from "./vendor-firebase-aozOg_fo.js";
import { c as firebaseApp, t as auth, u as getFreshFirebaseIdToken, x as firebase_applet_config_default, y as waitForAuthReady } from "./googleAuth-IoElJLRy.js";
import { n as safeLog, t as redactSensitiveText } from "./safeLogger-CPiukVnO.js";
import { n as apiFetch, s as shouldUseCloudflareWalletForUid } from "./platformApiService-BzRCuguw.js";
var PAYOUT_REVIEW_TEXT = "up to 7 days";
var MIN_POINTS_PER_DOLLAR = 1e4;
var MAX_POINTS_PER_DOLLAR = 1e4;
var DEFAULT_POINTS_PER_DOLLAR = 1e4;
var POINTS_PER_DOLLAR = DEFAULT_POINTS_PER_DOLLAR;
var MIN_WITHDRAWAL_POINTS = 100 * DEFAULT_POINTS_PER_DOLLAR;
var POINTS_PER_DOLLAR_STORAGE_KEY = "joyearn_points_per_dollar_config_v2";
function clampPointsPerDollar(rate) {
	if (typeof rate !== "number" || !Number.isFinite(rate)) return DEFAULT_POINTS_PER_DOLLAR;
	const rounded = Math.round(rate);
	if (rounded < 1e4) return MIN_POINTS_PER_DOLLAR;
	if (rounded > 1e4) return MAX_POINTS_PER_DOLLAR;
	return rounded;
}
function getConfiguredPointsPerDollar() {
	try {
		if (typeof localStorage !== "undefined") {
			const raw = localStorage.getItem(POINTS_PER_DOLLAR_STORAGE_KEY);
			if (raw) {
				const parsed = parseInt(raw, 10);
				if (!Number.isNaN(parsed)) return clampPointsPerDollar(parsed);
			}
		}
	} catch {}
	return DEFAULT_POINTS_PER_DOLLAR;
}
function eligiblePointsToUsd(eligiblePoints, rate) {
	const activeRate = clampPointsPerDollar(rate ?? getConfiguredPointsPerDollar());
	if (typeof eligiblePoints !== "number" || !Number.isFinite(eligiblePoints) || eligiblePoints <= 0) return 0;
	return Math.floor(eligiblePoints / activeRate);
}
var DAILY_MAX_POINTS = 2500;
var MANDATORY_REWARDS_NOTICE = "Rewarded Ads unlock optional non-cash in-app perks only (Quiz Hints, Extra Spins, Game Boosters) and grant 0 wallet points and $0.00 cash. Existing saved JoyPoints and approved USD balances remain protected; minimum withdrawal is $100.00 USD (10,000 verified points = $1.00 USD) subject to manual verification of EasyPaisa, JazzCash, Bank, or PayPal details.";
var POOL_REVENUE_NOTICE = "Watching ads never mints wallet points or cash ($0.00). Payouts apply only to existing verified/approved balances ($100.00 USD minimum) after manual admin review.";
// src/services/learningStreakService.ts
var LEARNING_STREAK_MILESTONES = [
	{
		days: 3,
		points: 10,
		label: "3-Day Learner"
	},
	{
		days: 7,
		points: 20,
		label: "7-Day Consistent"
	},
	{
		days: 14,
		points: 30,
		label: "14-Day Dedicated"
	},
	{
		days: 30,
		points: 50,
		label: "30-Day Scholar"
	}
];
var DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
/**
* Formats a Date into the user's LOCAL calendar date key (YYYY-MM-DD).
* Avoids UTC shifts from toISOString() across timezones.
*/
function getLocalDateKey(date = /* @__PURE__ */ new Date()) {
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
function getLocalMonthKey(date = /* @__PURE__ */ new Date()) {
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}
/**
* Returns a new local Date key shifted by deltaDays using local noon
* so Daylight Saving Time transitions never skip or repeat a day.
*/
function shiftLocalDateKey(dateKey, deltaDays) {
	const [y, m, d] = dateKey.split("-").map(Number);
	const dt = new Date(y, m - 1, d, 12, 0, 0);
	dt.setDate(dt.getDate() + deltaDays);
	return getLocalDateKey(dt);
}
/**
* Computes consecutive-day currentStreak and historical bestStreak
* purely from local YYYY-MM-DD calendar dates.
* - Missed day resets currentStreak to 0 while preserving bestStreak and history.
* - Multiple completions on the same day are deduplicated automatically.
*/
function calculateStreakMetrics(rawDates, storedBestStreak = 0, todayKey = getLocalDateKey()) {
	const validUnique = Array.from(new Set((Array.isArray(rawDates) ? rawDates : []).filter((d) => typeof d === "string" && DATE_KEY_REGEX.test(d)))).sort();
	const dateSet = new Set(validUnique);
	const completedToday = dateSet.has(todayKey);
	const yesterdayKey = shiftLocalDateKey(todayKey, -1);
	let currentStreak = 0;
	let cursor = completedToday ? todayKey : dateSet.has(yesterdayKey) ? yesterdayKey : null;
	while (cursor && dateSet.has(cursor)) {
		currentStreak += 1;
		cursor = shiftLocalDateKey(cursor, -1);
	}
	let longestRun = 0;
	let running = 0;
	for (let i = 0; i < validUnique.length; i++) {
		if (i === 0) running = 1;
		else {
			const expectedNext = shiftLocalDateKey(validUnique[i - 1], 1);
			if (validUnique[i] === expectedNext) running += 1;
			else running = 1;
		}
		if (running > longestRun) longestRun = running;
	}
	return {
		completedDates: validUnique,
		currentStreak,
		bestStreak: Math.max(typeof storedBestStreak === "number" && Number.isFinite(storedBestStreak) ? storedBestStreak : 0, longestRun, currentStreak),
		completedToday,
		lastCompletedDate: validUnique.length > 0 ? validUnique[validUnique.length - 1] : null
	};
}
function getStorageKey(uid) {
	return `joyearn_learning_streak_v1_${uid || "local"}`;
}
function getLocalLearningStreak(uid) {
	const todayKey = getLocalDateKey();
	try {
		const raw = localStorage.getItem(getStorageKey(uid));
		if (raw) {
			const parsed = JSON.parse(raw);
			return {
				...calculateStreakMetrics(parsed.completedDates || [], parsed.bestStreak || 0, todayKey),
				claimedMilestones: Array.isArray(parsed.claimedMilestones) ? Array.from(new Set(parsed.claimedMilestones.filter((n) => typeof n === "number"))) : [],
				lastActivityLabel: typeof parsed.lastActivityLabel === "string" ? parsed.lastActivityLabel : null,
				syncedWithCloud: Boolean(parsed.syncedWithCloud),
				updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : (/* @__PURE__ */ new Date()).toISOString()
			};
		}
	} catch {}
	return {
		currentStreak: 0,
		bestStreak: 0,
		completedDates: [],
		claimedMilestones: [],
		completedToday: false,
		lastCompletedDate: null,
		lastActivityLabel: null,
		syncedWithCloud: false,
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
}
function saveLocalLearningStreak(uid, state) {
	try {
		localStorage.setItem(getStorageKey(uid), JSON.stringify(state));
	} catch {}
}
function isAuthenticatedUid(uid) {
	return Boolean(uid && uid !== "guest" && uid !== "local");
}
/**
* Loads the user's learning streak from local storage and merges with Firestore
* using a set-union of completed dates so logout/login and multi-device use
* never lose progress.
*/
async function loadLearningStreak(uid) {
	const local = getLocalLearningStreak(uid);
	if (!isAuthenticatedUid(uid)) return local;
	if (isFirestoreServiceUnavailableBlocked()) return local;
	const db = getFirestoreDB();
	if (!db) return local;
	try {
		const streakRef = doc(db, "users", uid, "learning_streak", "state");
		const snap = await getDoc(streakRef);
		if (!snap.exists()) {
			if (local.completedDates.length > 0) {
				await setDoc(streakRef, {
					uid,
					completedDates: local.completedDates,
					bestStreak: local.bestStreak,
					claimedMilestones: local.claimedMilestones,
					lastCompletedDate: local.lastCompletedDate,
					lastActivityLabel: local.lastActivityLabel || "Daily Learning",
					updatedAt: (/* @__PURE__ */ new Date()).toISOString()
				}, { merge: true });
				const syncedState = {
					...local,
					syncedWithCloud: true
				};
				saveLocalLearningStreak(uid, syncedState);
				return syncedState;
			}
			return {
				...local,
				syncedWithCloud: true
			};
		}
		const cloud = snap.data();
		const cloudDates = Array.isArray(cloud.completedDates) ? cloud.completedDates : [];
		const cloudBest = typeof cloud.bestStreak === "number" ? cloud.bestStreak : 0;
		const cloudMilestones = Array.isArray(cloud.claimedMilestones) ? cloud.claimedMilestones : [];
		const mergedDates = Array.from(/* @__PURE__ */ new Set([...local.completedDates, ...cloudDates])).sort();
		const mergedMilestones = Array.from(/* @__PURE__ */ new Set([...local.claimedMilestones, ...cloudMilestones])).sort((a, b) => a - b);
		const mergedState = {
			...calculateStreakMetrics(mergedDates, Math.max(local.bestStreak, cloudBest)),
			claimedMilestones: mergedMilestones,
			lastActivityLabel: local.lastActivityLabel || cloud.lastActivityLabel || null,
			syncedWithCloud: true,
			updatedAt: (/* @__PURE__ */ new Date()).toISOString()
		};
		saveLocalLearningStreak(uid, mergedState);
		const cloudSet = new Set(cloudDates);
		if (local.completedDates.some((d) => !cloudSet.has(d)) || mergedState.bestStreak > cloudBest || mergedMilestones.length > cloudMilestones.length) await setDoc(streakRef, {
			uid,
			completedDates: mergedState.completedDates,
			bestStreak: mergedState.bestStreak,
			claimedMilestones: mergedState.claimedMilestones,
			lastCompletedDate: mergedState.lastCompletedDate,
			lastActivityLabel: mergedState.lastActivityLabel || "Daily Learning",
			updatedAt: mergedState.updatedAt
		}, { merge: true });
		return mergedState;
	} catch (err) {
		if (isServiceLevelFirestoreUnavailable(err)) markFirestoreServiceUnavailable(err, "loadLearningStreak", {
			targetUid: uid,
			path: `users/${uid}/learning_streak/state`
		});
		else if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
		return local;
	}
}
/**
* Records a completed daily learning activity for today's local date.
* - Prevents duplicate streak credits on the same day.
* - Persists locally immediately and syncs to Firestore (or queues offline).
* - Awards a one-time small in-app learning bonus at 3, 7, 14, and 30 day milestones.
*/
async function recordDailyLearningActivity(uid, activityLabel) {
	const todayKey = getLocalDateKey();
	const current = getLocalLearningStreak(uid);
	if (current.completedDates.includes(todayKey)) return {
		state: current,
		alreadyCompletedToday: true,
		unlockedMilestone: null
	};
	const metrics = calculateStreakMetrics(Array.from(/* @__PURE__ */ new Set([...current.completedDates, todayKey])).sort(), current.bestStreak, todayKey);
	let unlockedMilestone = null;
	const nextClaimedMilestones = [...current.claimedMilestones];
	const eligibleMilestone = LEARNING_STREAK_MILESTONES.find((m) => metrics.currentStreak >= m.days && !nextClaimedMilestones.includes(m.days));
	if (eligibleMilestone) {
		const ledgerRes = await recordPermanentRewardTransaction(uid, `learning_streak_milestone_${eligibleMilestone.days}`, eligibleMilestone.points, `Learning Streak Milestone: ${eligibleMilestone.days} Days (${eligibleMilestone.label})`, "learning_streak");
		nextClaimedMilestones.push(eligibleMilestone.days);
		if (ledgerRes.recorded && !ledgerRes.alreadyClaimed) unlockedMilestone = eligibleMilestone;
	}
	const nextState = {
		...metrics,
		claimedMilestones: Array.from(new Set(nextClaimedMilestones)).sort((a, b) => a - b),
		lastActivityLabel: activityLabel,
		syncedWithCloud: false,
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
	saveLocalLearningStreak(uid, nextState);
	if (isAuthenticatedUid(uid)) {
		const db = isFirestoreServiceUnavailableBlocked() ? null : getFirestoreDB();
		if (db) try {
			const streakRef = doc(db, "users", uid, "learning_streak", "state");
			const snap = await getDoc(streakRef);
			const cloudData = snap.exists() ? snap.data() : {};
			const cloudDates = Array.isArray(cloudData.completedDates) ? cloudData.completedDates : [];
			const cloudBest = typeof cloudData.bestStreak === "number" ? cloudData.bestStreak : 0;
			const cloudMilestones = Array.isArray(cloudData.claimedMilestones) ? cloudData.claimedMilestones : [];
			const unionDates = Array.from(/* @__PURE__ */ new Set([...cloudDates, ...nextState.completedDates])).sort();
			const unionMilestones = Array.from(/* @__PURE__ */ new Set([...cloudMilestones, ...nextState.claimedMilestones])).sort((a, b) => a - b);
			const syncedState = {
				...calculateStreakMetrics(unionDates, Math.max(cloudBest, nextState.bestStreak), todayKey),
				claimedMilestones: unionMilestones,
				lastActivityLabel: activityLabel,
				syncedWithCloud: true,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString()
			};
			await setDoc(streakRef, {
				uid,
				completedDates: syncedState.completedDates,
				bestStreak: syncedState.bestStreak,
				claimedMilestones: syncedState.claimedMilestones,
				lastCompletedDate: syncedState.lastCompletedDate,
				lastActivityLabel: activityLabel,
				updatedAt: syncedState.updatedAt
			}, { merge: true });
			saveLocalLearningStreak(uid, syncedState);
			return {
				state: syncedState,
				alreadyCompletedToday: false,
				unlockedMilestone
			};
		} catch (err) {
			if (isServiceLevelFirestoreUnavailable(err)) markFirestoreServiceUnavailable(err, "recordDailyLearningActivity", {
				targetUid: uid,
				path: `users/${uid}/learning_streak/state`
			});
			else if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
			queueWriteLocally({
				type: "syncLearningStreak",
				payload: {
					uid,
					completedDates: nextState.completedDates,
					bestStreak: nextState.bestStreak,
					claimedMilestones: nextState.claimedMilestones,
					lastActivityLabel: activityLabel
				},
				timestamp: Date.now()
			});
		}
		else queueWriteLocally({
			type: "syncLearningStreak",
			payload: {
				uid,
				completedDates: nextState.completedDates,
				bestStreak: nextState.bestStreak,
				claimedMilestones: nextState.claimedMilestones,
				lastActivityLabel: activityLabel
			},
			timestamp: Date.now()
		});
	}
	return {
		state: nextState,
		alreadyCompletedToday: false,
		unlockedMilestone
	};
}
function getNextStreakMilestone(currentStreak, claimedMilestones) {
	return LEARNING_STREAK_MILESTONES.find((m) => currentStreak < m.days || !claimedMilestones.includes(m.days)) || null;
}
// src/services/monthlyPoolService.ts
var MONTHLY_POOL_STORAGE_PREFIX = "joyearn_monthly_pool_";
/**
* Calculates payout transfer fee deducted from the user's payout (never from owner share).
*/
function calculatePayoutFee(grossAmountUsd) {
	const gross = +Math.max(0, grossAmountUsd).toFixed(2);
	const feePercent = 2;
	const feeAmount = +(gross * feePercent / 100).toFixed(2);
	return {
		gross,
		feePercent,
		feeAmount,
		netAmount: +(gross - feeAmount).toFixed(2)
	};
}
/**
* Creates a default, blank MonthlyPoolRecord for any given month.
*/
function createDefaultMonthlyPoolRecord(monthKey) {
	return {
		month: monthKey,
		fundsReceived: 0,
		fundsReceivedMarked: false,
		fundsReceivedAt: void 0,
		isPublished: false,
		publishedAt: void 0,
		ownerShare: 0,
		usersPool: 0,
		reserve: 0,
		distributablePool: 0,
		carriedOver: 0,
		totalAvailablePool: 0,
		totalApprovedToUsers: 0,
		totalPaid: 0,
		totalPending: 0,
		remainingPool: 0,
		monthlyCosts: 0,
		profit: 0,
		totalQualifyingPoints: 0,
		creditedUserCount: 0,
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
}
/**
* Loads all monthly pool records from localStorage mirror and Firestore.
*/
async function loadAllMonthlyPools() {
	const result = {};
	try {
		for (let i = 0; i < localStorage.length; i++) {
			const key = localStorage.key(i);
			if (key && key.startsWith(MONTHLY_POOL_STORAGE_PREFIX)) {
				const month = key.replace(MONTHLY_POOL_STORAGE_PREFIX, "");
				const raw = localStorage.getItem(key);
				if (raw) try {
					const parsed = JSON.parse(raw);
					result[month] = {
						...createDefaultMonthlyPoolRecord(month),
						...parsed
					};
				} catch {}
			}
		}
	} catch (e) {
		console.warn("Error reading monthly pools from localStorage:", e);
	}
	const db = getFirestoreDB();
	if (db) try {
		const colRef = collection(db, "monthly_pools");
		(await getDocs(colRef)).forEach((d) => {
			const data = d.data();
			result[d.id] = {
				...createDefaultMonthlyPoolRecord(d.id),
				...data,
				month: d.id
			};
			try {
				localStorage.setItem(`${MONTHLY_POOL_STORAGE_PREFIX}${d.id}`, JSON.stringify(result[d.id]));
			} catch {}
		});
	} catch (err) {
		if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
		console.warn("Error loading monthly pools from Firestore, using local mirror:", err);
	}
	const currentMonth = getLocalMonthKey();
	if (!result[currentMonth]) result[currentMonth] = createDefaultMonthlyPoolRecord(currentMonth);
	return result;
}
/**
* Backward compatibility alias for loading revenue records
*/
async function loadAllMonthlyRevenues() {
	const pools = await loadAllMonthlyPools();
	const revs = {};
	for (const [m, p] of Object.entries(pools)) revs[m] = p.fundsReceived;
	return revs;
}
/**
* Saves Funds Received for a month and updates pool figures.
*/
async function saveMonthlyFundsReceived(monthKey, fundsReceived, isMarked, adminEmail) {
	const cleanFunds = Math.max(0, +fundsReceived.toFixed(2));
	const ownerShare = cleanFunds;
	const usersPool = cleanFunds;
	const reserve = 0;
	const distributablePool = cleanFunds;
	const current = (await loadAllMonthlyPools())[monthKey] || createDefaultMonthlyPoolRecord(monthKey);
	const updatedRecord = {
		...current,
		month: monthKey,
		fundsReceived: cleanFunds,
		fundsReceivedMarked: isMarked,
		fundsReceivedAt: isMarked ? current.fundsReceivedAt || (/* @__PURE__ */ new Date()).toISOString() : void 0,
		ownerShare,
		usersPool,
		reserve,
		distributablePool,
		profit: +(ownerShare - (current.monthlyCosts || 0)).toFixed(2),
		updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
		updatedBy: adminEmail || "admin"
	};
	try {
		localStorage.setItem(`${MONTHLY_POOL_STORAGE_PREFIX}${monthKey}`, JSON.stringify(updatedRecord));
	} catch {}
	const db = getFirestoreDB();
	if (db) try {
		const docRef = doc(db, "monthly_pools", monthKey);
		await setDoc(docRef, updatedRecord, { merge: true });
	} catch (err) {
		if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
		console.warn("Error saving monthly funds received to Firestore:", err);
	}
	return updatedRecord;
}
/**
* Legacy compatibility alias for saveMonthlyNetRevenue
*/
async function saveMonthlyNetRevenue(monthKey, netRevenue, adminEmail) {
	await saveMonthlyFundsReceived(monthKey, netRevenue, true, adminEmail);
}
/**
* Computes pool summary for a specific month with carry-overs, reserve, and safety check.
*/
function computeMonthlyPoolMetrics(targetMonth, allWithdrawals, allPoolRecords, totalApprovedBalancesAcrossUsers = 0) {
	const normalizedPools = {};
	for (const [m, val] of Object.entries(allPoolRecords)) if (typeof val === "number") {
		const def = createDefaultMonthlyPoolRecord(m);
		def.fundsReceived = val;
		def.ownerShare = val;
		def.usersPool = val;
		def.reserve = 0;
		def.distributablePool = val;
		def.profit = def.ownerShare;
		normalizedPools[m] = def;
	} else normalizedPools[m] = { ...val };
	const months = Array.from(/* @__PURE__ */ new Set([
		...Object.keys(normalizedPools),
		...allWithdrawals.map((w) => w.createdAt ? w.createdAt.slice(0, 7) : "").filter(Boolean),
		targetMonth
	])).sort();
	let runningCarriedOver = 0;
	const computedMap = {};
	for (const m of months) {
		const record = normalizedPools[m] || createDefaultMonthlyPoolRecord(m);
		const fundsReceived = record.fundsReceived || 0;
		const ownerShare = fundsReceived;
		const usersPool = fundsReceived;
		const reserve = 0;
		const distributablePool = fundsReceived;
		const carriedOver = runningCarriedOver;
		const totalAvailablePool = record.isPublished ? +(carriedOver + distributablePool).toFixed(2) : carriedOver;
		const monthWithdrawals = allWithdrawals.filter((w) => {
			return (w.createdAt ? w.createdAt.slice(0, 7) : "") === m;
		});
		const totalPaid = +monthWithdrawals.filter((w) => w.status === "Paid").reduce((sum, w) => sum + (w.cashAmount || 0), 0).toFixed(2);
		const totalPending = +monthWithdrawals.filter((w) => [
			"Submitted",
			"Under review",
			"Verified",
			"Pending"
		].includes(w.status)).reduce((sum, w) => sum + (w.cashAmount || 0), 0).toFixed(2);
		const remainingPool = Math.max(0, +(totalAvailablePool - totalPaid).toFixed(2));
		const monthlyCosts = record.monthlyCosts || 0;
		const profit = +(ownerShare - monthlyCosts).toFixed(2);
		computedMap[m] = {
			...record,
			ownerShare,
			usersPool,
			reserve,
			distributablePool,
			carriedOver,
			totalAvailablePool,
			totalPaid,
			totalPending,
			remainingPool,
			monthlyCosts,
			profit,
			updatedAt: record.updatedAt || (/* @__PURE__ */ new Date()).toISOString()
		};
		runningCarriedOver = remainingPool;
	}
	const targetResult = computedMap[targetMonth] || createDefaultMonthlyPoolRecord(targetMonth);
	const liability = +(targetResult.totalPending + totalApprovedBalancesAcrossUsers).toFixed(2);
	const safetyWarning = liability > targetResult.remainingPool && targetResult.isPublished;
	let safetyWarningMessage = void 0;
	if (safetyWarning) safetyWarningMessage = `⚠️ RED SAFETY ALERT: Total approved balances and pending payout requests ($${liability.toFixed(2)} USD) exceed the remaining published pool balance ($${targetResult.remainingPool.toFixed(2)} USD). Do not approve payouts until more funds are received!`;
	return {
		...targetResult,
		safetyWarning,
		safetyWarningMessage
	};
}
/**
* Validates whether marking a request as Paid is permitted by the published available pool.
* Payouts are paid strictly from received and published money, never exceeding remaining pool.
*/
function validatePayoutFromPool(request, allWithdrawals, allPoolRecords) {
	const metrics = computeMonthlyPoolMetrics(request.createdAt ? request.createdAt.slice(0, 7) : getLocalMonthKey(), allWithdrawals, allPoolRecords);
	const requestAmount = +(request.cashAmount || 0).toFixed(2);
	if (request.status === "Paid") return {
		allowed: true,
		requestAmount,
		remainingPool: metrics.remainingPool
	};
	if (metrics.remainingPool - requestAmount < 0) return {
		allowed: false,
		requestAmount,
		remainingPool: metrics.remainingPool,
		errorMessage: `Refused: Marking this $${requestAmount.toFixed(2)} USD payout as Paid would exceed the remaining published users' pool balance ($${metrics.remainingPool.toFixed(2)} USD). Payouts can only be made from funds actually received and published. Owner can never pay out more than actually received.`
	};
	return {
		allowed: true,
		requestAmount,
		remainingPool: metrics.remainingPool
	};
}
// src/services/firestoreService.ts
/**
* Firebase Firestore Service for JoyEarn
* Handles cloud persistence for points, streaks, and withdrawal history
* with automatic fallback to local device storage, 1-hour/10-min cache limits,
* daily write quota protections, and batched writes.
*/
function extractUserIdFromPath(docPath) {
	if (!docPath) return null;
	const match = /^\/?users\/([^/]+)/.exec(docPath);
	return match ? match[1] : null;
}
function redactPathWithKnownUids(docPath, knownUids) {
	if (!docPath) return "unknown";
	let scrubbed = docPath;
	for (const candidate of knownUids) if (candidate && candidate.length > 0) scrubbed = scrubbed.split(candidate).join("[REDACTED_UID]");
	return redactSensitiveText(scrubbed);
}
function formatSafeFirestoreDiagContext(input) {
	const effectiveTargetUid = input.targetUid ?? extractUserIdFromPath(input.docPath);
	const hasAuth = typeof input.currentAuthUid === "string" && input.currentAuthUid.length > 0;
	const hasTarget = typeof effectiveTargetUid === "string" && effectiveTargetUid.length > 0;
	const uidMatch = hasAuth ? hasTarget ? input.currentAuthUid === effectiveTargetUid : null : hasTarget ? false : null;
	return {
		authState: hasAuth ? "authenticated" : "unauthenticated",
		uidMatch,
		projectId: firebase_applet_config_default.projectId,
		databaseId: getConfiguredDatabaseId() || "(default)",
		path: redactPathWithKnownUids(input.docPath, [effectiveTargetUid, input.currentAuthUid])
	};
}
function buildSafeFirestoreDiagContext(targetUid, docPath) {
	return formatSafeFirestoreDiagContext({
		currentAuthUid: auth.currentUser?.uid ?? null,
		targetUid,
		docPath
	});
}
var registeredAtomicPointsTxHandler = null;
function registerAtomicPointsTxHandler(handler) {
	registeredAtomicPointsTxHandler = handler;
}
var firestoreInstance = null;
var connectionTestRun = false;
var connectionTestInFlight = null;
var lastConnectionTestResult = null;
var CONNECTION_HEALTHY_CACHE_TTL_MS = 3e4;
var firestoreServiceBlockedUntil = 0;
var firestoreServiceFailureCount = 0;
var firestoreServiceFailureReason = null;
var firestoreServiceLastWarnedAt = 0;
function getOrInitFirebaseApp() {
	return firebaseApp;
}
function getConfiguredDatabaseId() {
	const configured = firebase_applet_config_default.firestoreDatabaseId;
	if (typeof configured === "string" && configured.trim().length > 0) return configured.trim();
}
function isServiceLevelFirestoreUnavailable(err) {
	if (!err) return false;
	const code = String(err?.code || "").toLowerCase();
	const msg = String(err?.message || err || "").toLowerCase();
	if (msg.includes("missing or insufficient permissions") || msg.includes("insufficient permissions")) return false;
	return msg.includes("permission denied on the service") || msg.includes("has not been used in project") || msg.includes("service_disabled") || msg.includes("api_not_activated") || msg.includes("firestore.googleapis.com") && (msg.includes("disabled") || msg.includes("not been used") || msg.includes("not activated") || msg.includes("service_disabled") || msg.includes("api_not_activated")) || /\bdatabase\b(?!s\/)/i.test(msg) && (msg.includes("not found") || msg.includes("does not exist") || code === "not-found");
}
function markFirestoreServiceUnavailable(errOrReason, source = "firestore", diagContext) {
	if (errOrReason != null && !isServiceLevelFirestoreUnavailable(errOrReason) && (typeof errOrReason === "string" ? isPermissionOrAuthError({ message: errOrReason }) : isPermissionOrAuthError(errOrReason))) {
		const diag = buildSafeFirestoreDiagContext(diagContext?.targetUid, diagContext?.path);
		safeLog("Security", "warn", "Ignored authorization error in service circuit breaker", {
			source,
			classification: classifyFirestoreError(typeof errOrReason === "string" ? { message: errOrReason } : errOrReason),
			...diag
		});
		return {
			blockedUntil: firestoreServiceBlockedUntil,
			failureCount: firestoreServiceFailureCount,
			reason: firestoreServiceFailureReason || "Authorization error — service circuit breaker not opened."
		};
	}
	firestoreServiceFailureCount = Math.min(10, firestoreServiceFailureCount + 1);
	const backoffMs = Math.min(3e5, 3e4 * Math.pow(2, Math.min(4, firestoreServiceFailureCount - 1)));
	firestoreServiceBlockedUntil = Date.now() + backoffMs;
	const rawMsg = errOrReason instanceof Error ? errOrReason.message : typeof errOrReason === "string" ? errOrReason : "Cloud Firestore service unavailable";
	const reason = rawMsg.toLowerCase().includes("permission denied on the service") ? `Cloud Firestore API/database is unavailable or disabled on project "${firebase_applet_config_default.projectId}" (PERMISSION_DENIED on firestore.googleapis.com).` : rawMsg.slice(0, 240);
	firestoreServiceFailureReason = reason;
	lastConnectionTestResult = {
		online: false,
		code: "service-unavailable",
		reason,
		checkedAt: Date.now()
	};
	const now = Date.now();
	if (now - firestoreServiceLastWarnedAt >= 6e4) {
		firestoreServiceLastWarnedAt = now;
		const diag = buildSafeFirestoreDiagContext(diagContext?.targetUid, diagContext?.path);
		safeLog("Security", "warn", "Firestore service circuit breaker opened after cloud error", {
			source,
			...diag,
			failureCount: firestoreServiceFailureCount,
			retryInSec: Math.round(backoffMs * .001)
		});
	}
	return {
		blockedUntil: firestoreServiceBlockedUntil,
		failureCount: firestoreServiceFailureCount,
		reason
	};
}
function clearFirestoreServiceUnavailable() {
	firestoreServiceBlockedUntil = 0;
	firestoreServiceFailureCount = 0;
	firestoreServiceFailureReason = null;
}
function isFirestoreServiceUnavailableBlocked() {
	return Date.now() < firestoreServiceBlockedUntil;
}
function getFirestoreServiceAvailabilityState() {
	return {
		blocked: isFirestoreServiceUnavailableBlocked(),
		blockedUntil: firestoreServiceBlockedUntil,
		failureCount: firestoreServiceFailureCount,
		reason: firestoreServiceFailureReason
	};
}
function isPermissionOrAuthError(err) {
	if (!err) return false;
	const code = String(err?.code || "").toLowerCase();
	const msg = String(err?.message || "").toLowerCase();
	return code === "permission-denied" || code === "unauthenticated" || msg.includes("permission-denied") || msg.includes("permission_denied") || msg.includes("missing or insufficient permissions") || msg.includes("unauthenticated");
}
function classifyFirestoreError(err) {
	if (!err) return "transient_error";
	if (isServiceLevelFirestoreUnavailable(err)) return "service_unavailable";
	const code = String(err?.code || "").toLowerCase();
	const msg = String(err?.message || err || "").toLowerCase();
	if (code === "permission-denied" || msg.includes("permission-denied") || msg.includes("permission_denied") || msg.includes("missing or insufficient permissions")) return "permission_denied";
	if (code === "unauthenticated" || msg.includes("unauthenticated")) return "unauthenticated";
	if (isQuotaOrResourceExhausted(err)) return "quota_exceeded";
	if (code === "unavailable" || msg.includes("the client is offline") || msg === "connectivity_timeout") return "offline";
	return "transient_error";
}
async function ensureAuthenticatedFirestoreUser(userId) {
	if (!userId || userId === "guest" || userId === "device_user" || userId === "local" || userId.startsWith("joy_")) return false;
	if (typeof navigator !== "undefined" && navigator.onLine === false) return false;
	const user = auth.currentUser?.uid === userId ? auth.currentUser : await waitForAuthReady().catch(() => auth.currentUser);
	if (!user || user.uid !== userId) return false;
	const token = await getFreshFirebaseIdToken(false).catch(() => null);
	return Boolean(token);
}
function getFirestoreDB() {
	if (firestoreInstance) return firestoreInstance;
	try {
		const app = getOrInitFirebaseApp();
		const databaseId = getConfiguredDatabaseId();
		const hasIndexedDB = typeof window !== "undefined" && typeof indexedDB !== "undefined";
		try {
			const settings = hasIndexedDB ? {
				experimentalAutoDetectLongPolling: true,
				localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
			} : { experimentalAutoDetectLongPolling: true };
			firestoreInstance = databaseId ? initializeFirestore(app, settings, databaseId) : initializeFirestore(app, settings);
		} catch {
			firestoreInstance = databaseId ? getFirestore(app, databaseId) : getFirestore(app);
		}
		if (!connectionTestRun && typeof window !== "undefined") {
			connectionTestRun = true;
			testFirestoreConnection();
		}
		return firestoreInstance;
	} catch (err) {
		safeLog("Security", "warn", "Firestore initialization warning (using local fallback)");
		return null;
	}
}
/**
* Verifies real server connectivity to Firestore using getDocFromServer.
* Uses single-flight deduplication, healthy TTL caching, and a service-level circuit breaker
* so transient outages or disabled cloud APIs never spam repeated RPC failures.
*/
async function testFirestoreConnection(options) {
	connectionTestRun = true;
	if (typeof navigator !== "undefined" && navigator.onLine === false) return {
		online: false,
		code: "device-offline",
		reason: "Device is offline."
	};
	if (!options?.force) {
		if (isFirestoreServiceUnavailableBlocked()) return {
			online: false,
			code: "service-unavailable",
			reason: firestoreServiceFailureReason || `Cloud Firestore API/database is unavailable or disabled on project "${firebase_applet_config_default.projectId}".`
		};
		if (lastConnectionTestResult && lastConnectionTestResult.online && Date.now() - lastConnectionTestResult.checkedAt < CONNECTION_HEALTHY_CACHE_TTL_MS) return { online: true };
	}
	if (connectionTestInFlight) return connectionTestInFlight;
	const db = firestoreInstance || getFirestoreDB();
	if (!db) return {
		online: false,
		code: "not-initialized",
		reason: "Firestore is not initialized."
	};
	connectionTestInFlight = (async () => {
		try {
			await Promise.race([getDocFromServer(doc(db, "test", "connection")), new Promise((_, reject) => setTimeout(() => reject(/* @__PURE__ */ new Error("connectivity_timeout")), 8e3))]);
			clearFirestoreServiceUnavailable();
			lastConnectionTestResult = {
				online: true,
				checkedAt: Date.now()
			};
			return { online: true };
		} catch (error) {
			const code = String(error?.code || "");
			const msg = error instanceof Error ? error.message : String(error);
			if (isServiceLevelFirestoreUnavailable(error)) {
				const opened = markFirestoreServiceUnavailable(error, "testFirestoreConnection", { path: "test/connection" });
				return {
					online: false,
					code: code || "service-unavailable",
					reason: opened.reason
				};
			}
			if (code === "permission-denied" || code === "unauthenticated") {
				const res = {
					online: false,
					code,
					reason: msg
				};
				lastConnectionTestResult = {
					...res,
					checkedAt: Date.now()
				};
				safeLog("Security", "warn", "Firestore server check denied by authorization rules", {
					code,
					errorCategory: "authorization",
					...buildSafeFirestoreDiagContext(null, "test/connection")
				});
				return res;
			}
			if (code === "not-found") return {
				online: false,
				code: "not-found",
				reason: markFirestoreServiceUnavailable(`Firestore database "${getConfiguredDatabaseId() || "(default)"}" was not found for project "${firebase_applet_config_default.projectId}".`, "testFirestoreConnection", { path: "test/connection" }).reason
			};
			if (msg.includes("the client is offline") || code === "unavailable" || msg === "connectivity_timeout") {
				safeLog("Security", "info", "Firestore connectivity check offline/unavailable; using local cache until cloud channel is reachable");
				const res = {
					online: false,
					code: code || "unavailable",
					reason: msg
				};
				lastConnectionTestResult = {
					...res,
					checkedAt: Date.now()
				};
				return res;
			}
			const res = {
				online: false,
				code: code || "unknown",
				reason: msg
			};
			lastConnectionTestResult = {
				...res,
				checkedAt: Date.now()
			};
			return res;
		} finally {
			connectionTestInFlight = null;
		}
	})();
	return connectionTestInFlight;
}
/**
* Notifies the UI and user when Firestore encounters rate limits or quota exhaustion.
*/
function notifyServerBusy() {
	if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("joyearn_server_busy", { detail: { message: "The server is busy right now. Your progress is saved on your device and will sync later." } }));
}
/**
* Helper to check if a Firestore error is related to quota or resource exhaustion
*/
function isQuotaOrResourceExhausted(err) {
	if (!err) return false;
	const code = String(err.code || "");
	const msg = String(err.message || "").toLowerCase();
	return code === "resource-exhausted" || code === "8" || err.status === 429 || msg.includes("resource-exhausted") || msg.includes("quota") || msg.includes("rate limit") || msg.includes("exceeded");
}
/**
* Tracks daily Firestore write quota per user to remain strictly on free tier
*/
function getDailyWriteCount(userId) {
	const today = getLocalDateKey();
	const key = `joyearn_writes_${userId || "guest"}_${today}`;
	try {
		return parseInt(localStorage.getItem(key) || "0", 10);
	} catch {
		return 0;
	}
}
function incrementDailyWriteCount(userId) {
	const today = getLocalDateKey();
	const key = `joyearn_writes_${userId || "guest"}_${today}`;
	try {
		const next = parseInt(localStorage.getItem(key) || "0", 10) + 1;
		localStorage.setItem(key, String(next));
		return next;
	} catch {
		return 1;
	}
}
function canPerformFirestoreWrite(userId) {
	return getDailyWriteCount(userId) < 40;
}
var flushQueueInFlight = null;
function queueWriteLocally(action) {
	try {
		const queue = JSON.parse(localStorage.getItem("joyearn_pending_write_queue") || "[]");
		const safeQueue = Array.isArray(queue) ? queue : [];
		let filtered = safeQueue;
		if (action.type === "syncUserData" || action.type === "syncLearningStreak" || action.type === "syncNotificationPreferences") filtered = safeQueue.filter((q) => !(q.type === action.type && q.payload?.uid === action.payload?.uid));
		else if (action.type === "atomicPointsTx" && action.payload?.txId) filtered = safeQueue.filter((q) => !(q.type === "atomicPointsTx" && q.payload?.uid === action.payload?.uid && q.payload?.txId === action.payload?.txId));
		filtered.push(action);
		localStorage.setItem("joyearn_pending_write_queue", JSON.stringify(filtered.slice(-50)));
	} catch {}
}
function getPendingWriteQueueCount() {
	if (typeof window === "undefined") return 0;
	try {
		const queue = JSON.parse(localStorage.getItem("joyearn_pending_write_queue") || "[]");
		return Array.isArray(queue) ? queue.length : 0;
	} catch {
		return 0;
	}
}
function computeNextRetryTimestamp(retryCount) {
	const backoffMs = Math.min(3e5, 15e3 * Math.pow(2, Math.min(4, Math.max(0, retryCount))));
	return Date.now() + backoffMs;
}
/**
* Safely flushes queued offline writes to Firestore when connectivity returns.
* Uses single-flight locking, circuit-breaker gating, and exponential backoff.
* Never processes offline withdrawals (withdrawals strictly require live server verification).
*/
async function probeUserFirestoreReadPermission(db, uid) {
	try {
		await getFreshFirebaseIdToken(true).catch(() => null);
		await getDocFromServer(doc(db, "users", uid));
		clearFirestoreServiceUnavailable();
		return "granted";
	} catch (err) {
		const cls = classifyFirestoreError(err);
		if (cls === "service_unavailable") {
			markFirestoreServiceUnavailable(err, "probeUserFirestoreReadPermission");
			return "service_unavailable";
		}
		if (cls === "permission_denied") return "denied";
		if (cls === "unauthenticated") return "unauthenticated";
		return "offline";
	}
}
async function flushOfflineWriteQueue(options) {
	if (typeof window === "undefined") return {
		synced: 0,
		remaining: 0
	};
	if (typeof navigator !== "undefined" && navigator.onLine === false) return {
		synced: 0,
		remaining: getPendingWriteQueueCount()
	};
	if (isFirestoreServiceUnavailableBlocked()) return {
		synced: 0,
		remaining: getPendingWriteQueueCount()
	};
	if (flushQueueInFlight) return flushQueueInFlight;
	const db = getFirestoreDB();
	if (!db) return {
		synced: 0,
		remaining: getPendingWriteQueueCount()
	};
	flushQueueInFlight = (async () => {
		let queue = [];
		try {
			queue = JSON.parse(localStorage.getItem("joyearn_pending_write_queue") || "[]");
		} catch {
			return {
				synced: 0,
				remaining: 0
			};
		}
		if (!Array.isArray(queue) || queue.length === 0) return {
			synced: 0,
			remaining: 0
		};
		const remaining = [];
		const reconciledUids = /* @__PURE__ */ new Set();
		const reconciledTxIds = [];
		const permissionProbeByUid = /* @__PURE__ */ new Map();
		let synced = 0;
		let circuitOpenedMidBatch = false;
		for (const item of queue) {
			if (circuitOpenedMidBatch || isFirestoreServiceUnavailableBlocked()) {
				remaining.push(item);
				continue;
			}
			const targetUid = item.payload?.uid || item.payload?.userId;
			const isReauthBlocked = Boolean(item.requiresReauth || item.payload?.requiresReauth || item.lastErrorCode === "permission-denied" || item.lastErrorCode === "unauthenticated");
			const retries = typeof item.retryCount === "number" ? item.retryCount : 0;
			if (options?.respectBackoff && typeof item.nextRetryAt === "number" && Date.now() < item.nextRetryAt) {
				remaining.push(item);
				continue;
			}
			if ((isReauthBlocked || retries >= 3) && !await ensureAuthenticatedFirestoreUser(targetUid)) {
				remaining.push(item);
				continue;
			}
			if (isReauthBlocked && targetUid && !options?.forcePermissionRetry) {
				let probeStatus = permissionProbeByUid.get(targetUid);
				if (!probeStatus) {
					probeStatus = options?.permissionProbe ? await options.permissionProbe(targetUid) : await probeUserFirestoreReadPermission(db, targetUid);
					permissionProbeByUid.set(targetUid, probeStatus);
				}
				if (probeStatus === "service_unavailable") {
					circuitOpenedMidBatch = true;
					remaining.push({
						...item,
						lastErrorCode: "service-unavailable",
						nextRetryAt: computeNextRetryTimestamp(retries)
					});
					continue;
				}
				if (probeStatus !== "granted") {
					const isAuthBlocked = probeStatus === "denied" || probeStatus === "unauthenticated";
					remaining.push({
						...item,
						lastErrorCode: probeStatus === "denied" ? "permission-denied" : probeStatus === "unauthenticated" ? "unauthenticated" : item.lastErrorCode,
						requiresReauth: isAuthBlocked ? true : item.requiresReauth,
						nextRetryAt: computeNextRetryTimestamp(retries)
					});
					continue;
				}
			}
			try {
				if (item.type === "syncUserData" && item.payload?.uid) {
					if (!await ensureAuthenticatedFirestoreUser(item.payload.uid)) {
						remaining.push(item);
						continue;
					}
					if (await syncUserDataToCloud(item.payload.uid, item.payload.data || {})) synced++;
					else {
						remaining.push({
							...item,
							retryCount: retries + 1,
							nextRetryAt: computeNextRetryTimestamp(retries)
						});
						if (isFirestoreServiceUnavailableBlocked()) circuitOpenedMidBatch = true;
					}
				} else if (item.type === "recordTask" && item.payload?.userId && item.payload?.taskId) {
					if (!await ensureAuthenticatedFirestoreUser(item.payload.userId)) {
						if (item.payload.userId !== "guest" && item.payload.userId !== "device_user") remaining.push(item);
						continue;
					}
					const taskRecordId = `${item.payload.taskId}_${item.payload.dateStr}`;
					const taskRef = doc(db, "users", item.payload.userId, "completed_tasks", taskRecordId);
					await setDoc(taskRef, {
						userId: item.payload.userId,
						taskId: item.payload.taskId,
						date: item.payload.dateStr,
						completedAt: new Date(item.timestamp || Date.now()).toISOString()
					});
					clearFirestoreServiceUnavailable();
					synced++;
				} else if (item.type === "recordDailySummary" && item.payload?.userId && item.payload?.dateStr) {
					if (!await ensureAuthenticatedFirestoreUser(item.payload.userId)) {
						if (item.payload.userId !== "guest" && item.payload.userId !== "device_user") remaining.push(item);
						continue;
					}
					const summaryDocRef = doc(db, "users", item.payload.userId, "daily_summaries", item.payload.dateStr);
					await setDoc(summaryDocRef, {
						userId: item.payload.userId,
						date: item.payload.dateStr,
						completedTasks: Array.isArray(item.payload.completedTasks) ? item.payload.completedTasks : [],
						is100Percent: Boolean(item.payload.is100Percent),
						points: typeof item.payload.points === "number" ? item.payload.points : 0,
						updatedAt: new Date(item.timestamp || Date.now()).toISOString()
					}, { merge: true });
					clearFirestoreServiceUnavailable();
					synced++;
				} else if (item.type === "claimWelcomeBonus" && item.payload?.uid) {
					if (!await ensureAuthenticatedFirestoreUser(item.payload.uid)) {
						remaining.push(item);
						continue;
					}
					await claimWelcomeBonusInFirestore(item.payload.uid, item.payload.email || null, item.payload.displayName || null);
					synced++;
				} else if (item.type === "syncLearningStreak" && item.payload?.uid) {
					if (!await ensureAuthenticatedFirestoreUser(item.payload.uid)) {
						remaining.push(item);
						continue;
					}
					const streakRef = doc(db, "users", item.payload.uid, "learning_streak", "state");
					const existingSnap = await getDoc(streakRef);
					const existingData = existingSnap.exists() ? existingSnap.data() : {};
					const cloudDates = Array.isArray(existingData.completedDates) ? existingData.completedDates : [];
					const queuedDates = Array.isArray(item.payload.completedDates) ? item.payload.completedDates : [];
					const mergedDates = Array.from(/* @__PURE__ */ new Set([...cloudDates, ...queuedDates])).sort();
					const cloudBest = typeof existingData.bestStreak === "number" ? existingData.bestStreak : 0;
					const queuedBest = typeof item.payload.bestStreak === "number" ? item.payload.bestStreak : 0;
					const cloudMilestones = Array.isArray(existingData.claimedMilestones) ? existingData.claimedMilestones : [];
					const queuedMilestones = Array.isArray(item.payload.claimedMilestones) ? item.payload.claimedMilestones : [];
					const mergedMilestones = Array.from(/* @__PURE__ */ new Set([...cloudMilestones, ...queuedMilestones])).sort((a, b) => a - b);
					await setDoc(streakRef, {
						uid: item.payload.uid,
						completedDates: mergedDates,
						bestStreak: Math.max(cloudBest, queuedBest),
						claimedMilestones: mergedMilestones,
						lastCompletedDate: mergedDates.length > 0 ? mergedDates[mergedDates.length - 1] : null,
						lastActivityLabel: item.payload.lastActivityLabel || existingData.lastActivityLabel || "Daily Learning",
						updatedAt: (/* @__PURE__ */ new Date()).toISOString()
					}, { merge: true });
					clearFirestoreServiceUnavailable();
					synced++;
				} else if (item.type === "syncNotificationPreferences" && item.payload?.uid && item.payload?.prefs) {
					if (!await ensureAuthenticatedFirestoreUser(item.payload.uid)) {
						remaining.push(item);
						continue;
					}
					const prefRef = doc(db, "users", item.payload.uid, "notification_settings", "preferences");
					await setDoc(prefRef, {
						...item.payload.prefs,
						uid: item.payload.uid,
						updatedAt: item.payload.prefs.updatedAt || (/* @__PURE__ */ new Date()).toISOString()
					}, { merge: true });
					clearFirestoreServiceUnavailable();
					synced++;
				} else if (item.type === "atomicPointsTx" && item.payload?.uid && item.payload?.txId) {
					if (!registeredAtomicPointsTxHandler) {
						remaining.push(item);
						continue;
					}
					const res = await registeredAtomicPointsTxHandler({
						uid: item.payload.uid,
						txId: item.payload.txId,
						pointsDelta: item.payload.pointsDelta,
						reason: item.payload.reason || "Offline reward sync",
						activityRef: item.payload.activityRef || "offline_sync",
						category: item.payload.category,
						sdkVerified: item.payload.sdkVerified,
						adStatus: item.payload.adStatus,
						adFormat: item.payload.adFormat,
						email: item.payload.email || null,
						displayName: item.payload.displayName || null,
						streakDays: item.payload.streakDays,
						isOfflineReplay: true
					});
					if (res.status === "committed" || res.status === "duplicate" || res.status === "rejected") {
						synced++;
						if (res.status === "committed" || res.status === "duplicate") {
							reconciledUids.add(item.payload.uid);
							reconciledTxIds.push(item.payload.txId);
						}
					} else if (res.status === "queued_offline") {
						const isServiceErr = res.errorClassification === "service_unavailable" || !res.errorClassification && isFirestoreServiceUnavailableBlocked();
						const isPermDenied = res.errorClassification === "permission_denied" || res.errorCode === "permission-denied";
						const isUnauth = res.errorClassification === "unauthenticated" || res.errorCode === "unauthenticated";
						const isAuthBlocked = isPermDenied || isUnauth || Boolean(res.requiresReauth);
						if (isServiceErr) circuitOpenedMidBatch = true;
						remaining.push({
							...item,
							retryCount: retries + 1,
							lastErrorCode: isServiceErr ? "service-unavailable" : isPermDenied ? "permission-denied" : isUnauth ? "unauthenticated" : res.errorClassification === "offline" ? "unavailable" : res.errorCode || item.lastErrorCode,
							requiresReauth: isAuthBlocked ? true : Boolean(item.requiresReauth),
							nextRetryAt: computeNextRetryTimestamp(retries)
						});
					}
				} else if (item.type === "submitWithdrawal") continue;
			} catch (err) {
				const cls = classifyFirestoreError(err);
				const serviceErr = cls === "service_unavailable";
				if (serviceErr) {
					markFirestoreServiceUnavailable(err, "flushOfflineWriteQueue");
					circuitOpenedMidBatch = true;
				}
				const permDenied = cls === "permission_denied";
				const unauth = cls === "unauthenticated";
				const denied = permDenied || unauth;
				remaining.push({
					...item,
					retryCount: retries + 1,
					lastErrorCode: serviceErr ? "service-unavailable" : permDenied ? "permission-denied" : unauth ? "unauthenticated" : cls === "offline" ? "unavailable" : String(err?.code || "error"),
					requiresReauth: denied ? true : item.requiresReauth,
					nextRetryAt: computeNextRetryTimestamp(retries)
				});
			}
		}
		try {
			localStorage.setItem("joyearn_pending_write_queue", JSON.stringify(remaining));
		} catch {}
		if (reconciledUids.size > 0 && typeof window !== "undefined" && typeof window.dispatchEvent === "function" && typeof CustomEvent !== "undefined") window.dispatchEvent(new CustomEvent("joyearn_wallet_queue_reconciled", { detail: {
			uids: Array.from(reconciledUids),
			txIds: reconciledTxIds,
			syncedCount: synced,
			remainingCount: remaining.length
		} }));
		return {
			synced,
			remaining: remaining.length
		};
	})().finally(() => {
		flushQueueInFlight = null;
	});
	return flushQueueInFlight;
}
/**
* Checks Firestore/local mirror if +50 welcome bonus has already been claimed for this Google account
*/
async function checkWelcomeBonusClaimed(uid) {
	if (!uid) return false;
	try {
		if (localStorage.getItem(`joyearn_auth_bonus_${uid}`) === "true") return true;
	} catch {}
	const db = getFirestoreDB();
	if (db && !isFirestoreServiceUnavailableBlocked() && await ensureAuthenticatedFirestoreUser(uid)) try {
		const userRef = doc(db, "users", uid);
		const snap = await getDoc(userRef);
		clearFirestoreServiceUnavailable();
		if (snap.exists()) {
			if (snap.data()?.welcomeBonusClaimed === true) {
				localStorage.setItem(`joyearn_auth_bonus_${uid}`, "true");
				return true;
			}
		}
		const bonusRef = doc(db, "welcome_bonuses", uid);
		if ((await getDoc(bonusRef)).exists()) {
			localStorage.setItem(`joyearn_auth_bonus_${uid}`, "true");
			return true;
		}
	} catch (err) {
		const cls = classifyFirestoreError(err);
		if (cls === "service_unavailable") markFirestoreServiceUnavailable(err, "checkWelcomeBonusClaimed");
		else if (cls === "quota_exceeded") notifyServerBusy();
		else safeLog("Firestore", "warn", "Welcome bonus check deferred to local state", {
			classification: cls,
			code: err?.code || "unknown"
		});
	}
	return false;
}
/**
* Atomically marks +50 welcome bonus as claimed in Firestore for this Google account
*/
async function claimWelcomeBonusInFirestore(uid, email, displayName) {
	if (!uid) return {
		success: false,
		alreadyClaimed: false
	};
	if (await checkWelcomeBonusClaimed(uid)) return {
		success: false,
		alreadyClaimed: true
	};
	try {
		localStorage.setItem(`joyearn_auth_bonus_${uid}`, "true");
	} catch {}
	if (isFirestoreServiceUnavailableBlocked() || !canPerformFirestoreWrite(uid) || !await ensureAuthenticatedFirestoreUser(uid)) {
		queueWriteLocally({
			type: "claimWelcomeBonus",
			payload: {
				uid,
				email,
				displayName
			},
			timestamp: Date.now()
		});
		return {
			success: true,
			alreadyClaimed: false
		};
	}
	const db = getFirestoreDB();
	if (db) try {
		const now = (/* @__PURE__ */ new Date()).toISOString();
		const batch = writeBatch(db);
		const userRef = doc(db, "users", uid);
		batch.set(userRef, {
			uid,
			email,
			displayName,
			welcomeBonusClaimed: true,
			welcomeBonusClaimedAt: now,
			updatedAt: now
		}, { merge: true });
		const bonusRef = doc(db, "welcome_bonuses", uid);
		batch.set(bonusRef, {
			uid,
			email,
			displayName,
			claimedAt: now,
			bonusAmount: 0
		});
		await batch.commit();
		clearFirestoreServiceUnavailable();
		incrementDailyWriteCount(uid);
		return {
			success: true,
			alreadyClaimed: false
		};
	} catch (err) {
		const cls = classifyFirestoreError(err);
		const denied = cls === "permission_denied" || cls === "unauthenticated";
		if (cls === "service_unavailable") markFirestoreServiceUnavailable(err, "claimWelcomeBonusInFirestore");
		else if (cls === "quota_exceeded") notifyServerBusy();
		else safeLog("Firestore", "warn", "Welcome bonus sync queued locally", {
			classification: cls,
			code: err?.code || "unknown"
		});
		queueWriteLocally({
			type: "claimWelcomeBonus",
			payload: {
				uid,
				email,
				displayName
			},
			timestamp: Date.now(),
			lastErrorCode: cls === "service_unavailable" ? "service-unavailable" : cls === "permission_denied" ? "permission-denied" : cls === "unauthenticated" ? "unauthenticated" : cls === "offline" ? "unavailable" : String(err?.code || "error"),
			requiresReauth: denied
		});
		return {
			success: true,
			alreadyClaimed: false
		};
	}
	return {
		success: true,
		alreadyClaimed: false
	};
}
/**
* Records a unique, immutable reward transaction in `/users/{uid}/reward_ledger/{txId}`
* and local storage to guarantee duplicate rewards are never issued and earned points
* remain permanently protected across daily resets and logouts.
*/
async function recordPermanentRewardTransaction(uid, txId, pointsAwarded, reason, source = "activity") {
	const cleanTxId = txId.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 100);
	const ledgerKey = `joyearn_reward_ledger_${uid || "guest"}`;
	try {
		const raw = localStorage.getItem(ledgerKey);
		const seen = raw ? JSON.parse(raw) : {};
		if (seen[cleanTxId]) return {
			recorded: false,
			alreadyClaimed: true
		};
		seen[cleanTxId] = {
			points: pointsAwarded,
			reason,
			at: (/* @__PURE__ */ new Date()).toISOString()
		};
		localStorage.setItem(ledgerKey, JSON.stringify(seen));
	} catch {}
	if (!uid || uid === "guest" || isFirestoreServiceUnavailableBlocked() || !await ensureAuthenticatedFirestoreUser(uid)) return {
		recorded: true,
		alreadyClaimed: false
	};
	const db = getFirestoreDB();
	if (db) try {
		const txRef = doc(db, "users", uid, "reward_ledger", cleanTxId);
		const result = await runTransaction(db, async (tx) => {
			if ((await tx.get(txRef)).exists()) return {
				recorded: false,
				alreadyClaimed: true
			};
			tx.set(txRef, {
				txId: cleanTxId,
				uid,
				points: 0,
				category: "activity_xp",
				reason,
				source,
				createdAt: (/* @__PURE__ */ new Date()).toISOString()
			});
			return {
				recorded: true,
				alreadyClaimed: false
			};
		});
		clearFirestoreServiceUnavailable();
		return result;
	} catch (err) {
		if (isServiceLevelFirestoreUnavailable(err)) markFirestoreServiceUnavailable(err, "recordPermanentRewardTransaction");
		else if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
		return {
			recorded: true,
			alreadyClaimed: false
		};
	}
	return {
		recorded: true,
		alreadyClaimed: false
	};
}
/**
* Saves user profile/streak metadata to Firestore using a transaction so stale offline
* data NEVER overwrites newer/higher server points and never violates firestore.rules
* client-escalation checks.
*/
async function syncUserDataToCloud(uid, data, options) {
	const cacheKey = `joyearn_cloud_user_${uid}`;
	const timeKey = `joyearn_cloud_user_time_${uid}`;
	let existingLocal = {};
	try {
		const raw = localStorage.getItem(cacheKey);
		if (raw) existingLocal = JSON.parse(raw);
	} catch {}
	const cloudPayload = {
		...existingLocal,
		...data,
		uid,
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
	delete cloudPayload.localDirty;
	try {
		localStorage.setItem(cacheKey, JSON.stringify({
			...cloudPayload,
			localDirty: true
		}));
	} catch {}
	if (!uid) return false;
	if (isFirestoreServiceUnavailableBlocked() || !canPerformFirestoreWrite(uid) || !await ensureAuthenticatedFirestoreUser(uid)) {
		queueWriteLocally({
			type: "syncUserData",
			payload: {
				uid,
				data: cloudPayload
			},
			timestamp: Date.now(),
			lastErrorCode: isFirestoreServiceUnavailableBlocked() ? "service-unavailable" : void 0
		});
		return false;
	}
	const db = getFirestoreDB();
	if (db) try {
		const userRef = doc(db, "users", uid);
		const executeSyncTx = () => runTransaction(db, async (tx) => {
			const snap = await tx.get(userRef);
			const serverData = snap.exists() ? snap.data() : {};
			const serverPoints = typeof serverData.points === "number" ? Math.max(0, serverData.points) : 0;
			const incomingPoints = typeof cloudPayload.points === "number" ? Math.max(0, cloudPayload.points) : serverPoints;
			const safePoints = options?.allowPointsDecrease ? Math.min(serverPoints, incomingPoints) : serverPoints;
			const serverStreak = typeof serverData.streakDays === "number" ? Math.max(0, serverData.streakDays) : 0;
			const incomingStreak = typeof cloudPayload.streakDays === "number" ? Math.max(0, cloudPayload.streakDays) : serverStreak;
			const safeStreak = snap.exists() ? Math.min(serverStreak + 1, Math.max(serverStreak, incomingStreak)) : Math.min(1, incomingStreak);
			const sanitizedCloud = { ...cloudPayload };
			delete sanitizedCloud.approvedBalanceUSD;
			delete sanitizedCloud.convertedDollarBalance;
			delete sanitizedCloud.eligiblePoints;
			delete sanitizedCloud.totalEligiblePointsEarned;
			delete sanitizedCloud.taskPoints;
			delete sanitizedCloud.referralPoints;
			delete sanitizedCloud.role;
			delete sanitizedCloud.points;
			delete sanitizedCloud.streakDays;
			const mergedPayload = {
				...sanitizedCloud,
				uid,
				points: snap.exists() ? safePoints : 0,
				streakDays: safeStreak,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString()
			};
			if (!snap.exists()) {
				mergedPayload.approvedBalanceUSD = 0;
				mergedPayload.role = "member";
			}
			tx.set(userRef, mergedPayload, { merge: true });
			return {
				...serverData,
				...cloudPayload,
				points: Math.max(safePoints, incomingPoints),
				streakDays: Math.max(serverStreak, incomingStreak),
				updatedAt: mergedPayload.updatedAt
			};
		});
		let finalMerged;
		try {
			finalMerged = await executeSyncTx();
		} catch (firstErr) {
			if (!isServiceLevelFirestoreUnavailable(firstErr) && isPermissionOrAuthError(firstErr) && auth.currentUser?.uid === uid && await getFreshFirebaseIdToken(true).catch(() => null)) finalMerged = await executeSyncTx();
			else throw firstErr;
		}
		clearFirestoreServiceUnavailable();
		incrementDailyWriteCount(uid);
		try {
			localStorage.setItem(cacheKey, JSON.stringify({
				...finalMerged,
				localDirty: false
			}));
			localStorage.setItem(timeKey, String(Date.now()));
		} catch {}
		return true;
	} catch (err) {
		const cls = classifyFirestoreError(err);
		const serviceErr = cls === "service_unavailable";
		const denied = cls === "permission_denied" || cls === "unauthenticated";
		if (serviceErr) markFirestoreServiceUnavailable(err, "syncUserDataToCloud");
		else if (cls === "quota_exceeded") notifyServerBusy();
		else safeLog("Firestore", "warn", "User profile sync queued for retry", {
			classification: cls,
			code: err?.code || "unknown"
		});
		queueWriteLocally({
			type: "syncUserData",
			payload: {
				uid,
				data: cloudPayload
			},
			timestamp: Date.now(),
			lastErrorCode: serviceErr ? "service-unavailable" : cls === "permission_denied" ? "permission-denied" : cls === "unauthenticated" ? "unauthenticated" : cls === "offline" ? "unavailable" : String(err?.code || "error"),
			requiresReauth: denied
		});
		return false;
	}
	return false;
}
function maskAccountDetails(method, account) {
	if (!account) return "";
	const clean = account.trim();
	if (method === "PayPal") {
		const parts = clean.split("@");
		if (parts.length === 2) {
			const name = parts[0];
			const domain = parts[1];
			return `${name.length <= 2 ? name + "***" : name.slice(0, 2) + "***" + name.slice(-1)}@${domain}`;
		}
		return clean.slice(0, 3) + "***";
	}
	if (method === "Bank" || method === "Bank transfer") {
		if (clean.length > 8) return clean.slice(0, 4) + "****" + clean.slice(-4);
		return clean;
	}
	if (clean.length === 11) return clean.slice(0, 4) + "****" + clean.slice(-3);
	if (clean.length > 6) return clean.slice(0, 3) + "****" + clean.slice(-3);
	return clean;
}
/**
* Creates a new withdrawal request in Firestore atomically:
* 1. Blocks if user already has an existing active request (Submitted, Under review, Verified, Pending)
* 2. Enforces MIN_WITHDRAW_USD ($100) and MAX_WITHDRAW_USD_PER_REQUEST ($500)
* 3. Enforces MAX_WITHDRAWALS_PER_MONTH (2 requests per calendar month)
* 4. Deducts points atomically in Firestore runTransaction
*/
async function submitWithdrawalRequestToCloud(request) {
	const userUid = request.userUid || "device_user";
	const now = /* @__PURE__ */ new Date();
	const currentMonth = getLocalMonthKey(now);
	const newId = "wd_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7);
	const userExisting = await loadUserWithdrawals(userUid);
	if (userExisting.some((r) => [
		"Submitted",
		"Under review",
		"Verified",
		"Pending"
	].includes(r.status))) throw new Error("A withdrawal request is currently in progress. You may only have one active request at a time.");
	if (userExisting.filter((r) => r.createdAt && r.createdAt.slice(0, 7) === currentMonth && r.status !== "Rejected").length >= 2) throw new Error(`Monthly limit reached: Maximum 2 withdrawal requests allowed per calendar month.`);
	const cashAmountUsd = +(request.cashAmount || (request.points ? request.points / getConfiguredPointsPerDollar() : 100)).toFixed(2);
	if (cashAmountUsd < 100) throw new Error(`Minimum withdrawal requirement is $100.00 USD in approved balance.`);
	if (cashAmountUsd > 500) throw new Error(`Maximum withdrawal per request is $500.00 USD.`);
	const masked = maskAccountDetails(String(request.paymentMethod || ""), request.accountDetails || "");
	const nowIso = now.toISOString();
	const exactWholeDollars = Math.floor(cashAmountUsd);
	const pointsRequired = exactWholeDollars * POINTS_PER_DOLLAR;
	if (exactWholeDollars < 100 || pointsRequired < 1e6) throw new Error(`Minimum withdrawal is $100.00 USD (${MIN_WITHDRAWAL_POINTS.toLocaleString()} verified points).`);
	const normalizedCashAmount = exactWholeDollars;
	const normalizedFee = calculatePayoutFee(normalizedCashAmount);
	const fullRequest = {
		...request,
		id: newId,
		points: pointsRequired,
		createdAt: nowIso,
		status: "Submitted",
		maskedAccount: masked,
		statusUpdatedAt: nowIso,
		cashAmount: normalizedCashAmount,
		feePercent: normalizedFee.feePercent,
		feeAmount: normalizedFee.feeAmount,
		netAmount: normalizedFee.netAmount,
		paidAmount: normalizedFee.netAmount,
		timeline: [{
			status: "Submitted",
			date: nowIso,
			note: `Withdrawal request submitted for verification ($${normalizedCashAmount.toFixed(2)} USD / ${pointsRequired.toLocaleString()} pts, 2% transfer fee $${normalizedFee.feeAmount.toFixed(2)}, net $${normalizedFee.netAmount.toFixed(2)})`
		}]
	};
	if (shouldUseCloudflareWalletForUid(userUid)) {
		const idempotencyKey = `wd_${userUid.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 20)}_${now.toISOString().slice(0, 10)}_${normalizedCashAmount}_${Math.random().toString(36).slice(2, 8)}`;
		const cfRes = await apiFetch("/api/v1/wallet/withdrawals", {
			method: "POST",
			requireAuth: true,
			timeoutMs: 15e3,
			body: JSON.stringify({
				cashAmount: normalizedCashAmount,
				paymentMethod: request.paymentMethod,
				accountDetails: request.accountDetails,
				idempotencyKey
			})
		});
		if (!cfRes.ok || !cfRes.data?.request) throw new Error(cfRes.data?.error || cfRes.error || "Could not verify your withdrawal with the Cloudflare server right now. No balance was deducted.");
		const createdReq = cfRes.data.request;
		try {
			const nextApproved = cfRes.data.wallet?.approvedBalanceUSD;
			const nextConverted = cfRes.data.wallet?.convertedDollarBalance;
			const nextPoints = cfRes.data.wallet?.points;
			if (typeof nextApproved === "number") localStorage.setItem("joyearn_approved_balance_usd", String(nextApproved));
			const cachedProfileRaw = localStorage.getItem("joyearn_cached_profile");
			if (cachedProfileRaw && typeof nextApproved === "number") {
				const p = JSON.parse(cachedProfileRaw);
				p.approvedBalanceUSD = nextApproved;
				if (typeof nextConverted === "number") p.convertedDollarBalance = nextConverted;
				if (typeof nextPoints === "number") p.points = nextPoints;
				localStorage.setItem("joyearn_cached_profile", JSON.stringify(p));
			}
			const vaultRaw = localStorage.getItem(`joyearn_points_vault_v2_${userUid}`);
			if (vaultRaw && typeof nextApproved === "number") {
				const v = JSON.parse(vaultRaw);
				if (typeof nextPoints === "number") v.points = nextPoints;
				v.approvedBalanceUSD = nextApproved;
				if (typeof nextConverted === "number") v.convertedDollarBalance = nextConverted;
				localStorage.setItem(`joyearn_points_vault_v2_${userUid}`, JSON.stringify(v));
			}
			const localRequests = JSON.parse(localStorage.getItem("joyearn_all_withdrawals") || "[]");
			localStorage.setItem("joyearn_all_withdrawals", JSON.stringify([createdReq, ...localRequests.filter((r) => r.id !== createdReq.id)]));
			localStorage.setItem(`joyearn_withdrawals_time_${userUid}`, String(Date.now()));
			localStorage.setItem(`joyearn_withdrawals_${userUid}`, JSON.stringify([createdReq, ...userExisting.filter((r) => r.id !== createdReq.id)]));
		} catch {}
		return createdReq;
	}
	let postTxLocalSync = null;
	const db = getFirestoreDB();
	if (db && userUid && userUid !== "device_user") {
		if (canPerformFirestoreWrite(userUid)) try {
			await runTransaction(db, async (transaction) => {
				const userDocRef = doc(db, "users", userUid);
				const userDoc = await transaction.get(userDocRef);
				if (!userDoc.exists()) throw new Error("User profile record not found in cloud.");
				const userData = userDoc.data() || {};
				const serverApproved = Math.max(0, Number(userData.approvedBalanceUSD ?? 0));
				const serverConverted = Math.max(0, Number(userData.convertedDollarBalance ?? 0));
				const serverTotalEligible = Math.max(0, Number(userData.totalEligiblePointsEarned ?? 0));
				const serverPoints = Math.max(0, Number(userData.points ?? 0));
				const verifiedConvertedUsd = Math.min(serverConverted, Math.floor(serverTotalEligible / POINTS_PER_DOLLAR));
				const withdrawableUsd = Math.max(serverApproved, verifiedConvertedUsd);
				if (withdrawableUsd < normalizedCashAmount) throw new Error(`Insufficient verified balance: You have $${withdrawableUsd.toFixed(2)} USD verified, but requested $${normalizedCashAmount.toFixed(2)} USD. Minimum withdrawal is $100.00 USD in verified/approved balance.`);
				const nextApproved = Math.max(0, +(serverApproved - normalizedCashAmount).toFixed(2));
				const nextConverted = Math.max(0, +(serverConverted - normalizedCashAmount).toFixed(2));
				const nextPoints = serverPoints >= pointsRequired ? serverPoints - pointsRequired : serverPoints;
				const userPatch = {
					approvedBalanceUSD: nextApproved,
					convertedDollarBalance: nextConverted,
					updatedAt: nowIso
				};
				if (nextPoints !== serverPoints) userPatch.points = nextPoints;
				transaction.update(userDocRef, userPatch);
				if (nextPoints < serverPoints) {
					const ledgerRef = doc(db, "users", userUid, "reward_ledger", newId);
					transaction.set(ledgerRef, {
						txId: newId,
						uid: userUid,
						points: -pointsRequired,
						balanceAfter: nextPoints,
						reason: `Withdrawal submitted ($${normalizedCashAmount} USD via ${request.paymentMethod || "Wallet"})`,
						activityRef: `withdrawal_${newId}`,
						category: "general",
						sdkVerified: false,
						status: "verified",
						createdAt: nowIso
					});
				}
				const wdDocRef = doc(db, "withdrawals", newId);
				transaction.set(wdDocRef, fullRequest);
				postTxLocalSync = {
					points: nextPoints,
					approvedBalanceUSD: nextApproved,
					convertedDollarBalance: nextConverted
				};
			});
			incrementDailyWriteCount(userUid);
		} catch (err) {
			if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
			console.warn("Firestore withdrawal transaction error:", err);
			if (err?.message?.includes("Insufficient") || err?.message?.includes("in progress") || err?.message?.includes("Monthly limit") || err?.message?.includes("Minimum withdrawal")) throw err;
			throw new Error("Could not verify your withdrawal with the server right now. Please check your connection and try again. No balance was deducted.");
		}
		else throw new Error("Withdrawals require a live server connection for security verification. Please try again when your connection is restored.");
	} else throw new Error("Withdrawals require an active connection to the server. Offline withdrawal requests are not allowed.");
	try {
		const curLocal = parseFloat(localStorage.getItem("joyearn_approved_balance_usd") || "0");
		const nextApproved = postTxLocalSync ? postTxLocalSync.approvedBalanceUSD : Math.max(0, +(curLocal - normalizedCashAmount).toFixed(2));
		localStorage.setItem("joyearn_approved_balance_usd", String(nextApproved));
		const cachedProfileRaw = localStorage.getItem("joyearn_cached_profile");
		if (cachedProfileRaw) {
			const p = JSON.parse(cachedProfileRaw);
			p.approvedBalanceUSD = nextApproved;
			if (postTxLocalSync) {
				p.convertedDollarBalance = postTxLocalSync.convertedDollarBalance;
				p.points = postTxLocalSync.points;
			}
			localStorage.setItem("joyearn_cached_profile", JSON.stringify(p));
		}
		const vaultRaw = localStorage.getItem(`joyearn_points_vault_v2_${userUid}`);
		if (vaultRaw && postTxLocalSync) {
			const v = JSON.parse(vaultRaw);
			v.points = postTxLocalSync.points;
			v.approvedBalanceUSD = postTxLocalSync.approvedBalanceUSD;
			v.convertedDollarBalance = postTxLocalSync.convertedDollarBalance;
			localStorage.setItem(`joyearn_points_vault_v2_${userUid}`, JSON.stringify(v));
		}
	} catch {}
	try {
		const localRequests = JSON.parse(localStorage.getItem("joyearn_all_withdrawals") || "[]");
		localRequests.unshift(fullRequest);
		localStorage.setItem("joyearn_all_withdrawals", JSON.stringify(localRequests));
		localStorage.setItem(`joyearn_withdrawals_time_${userUid}`, String(Date.now()));
	} catch (e) {
		console.warn("Local storage save error:", e);
	}
	return fullRequest;
}
/**
* Loads all withdrawal requests for a user with 10-minute cache TTL
*/
async function loadUserWithdrawals(userUid, forceRefresh = false) {
	const cacheKey = `joyearn_withdrawals_${userUid || "guest"}`;
	const timeKey = `joyearn_withdrawals_time_${userUid || "guest"}`;
	const now = Date.now();
	if (!forceRefresh) try {
		if (now - parseInt(localStorage.getItem(timeKey) || "0", 10) < 6e5) {
			const cached = localStorage.getItem(cacheKey);
			if (cached) return JSON.parse(cached);
		}
	} catch {}
	if (shouldUseCloudflareWalletForUid(userUid)) {
		const cfRes = await apiFetch("/api/v1/wallet/withdrawals", {
			method: "GET",
			requireAuth: true,
			timeoutMs: 12e3
		});
		if (cfRes.ok && Array.isArray(cfRes.data?.requests)) {
			const list = cfRes.data.requests;
			if (list.length === 0) try {
				const cachedRaw = localStorage.getItem(cacheKey);
				if (cachedRaw) {
					const cachedList = JSON.parse(cachedRaw);
					if (Array.isArray(cachedList) && cachedList.length > 0) return cachedList;
				}
				const allRaw = localStorage.getItem("joyearn_all_withdrawals");
				if (allRaw) {
					const allList = JSON.parse(allRaw);
					const matching = Array.isArray(allList) ? allList.filter((r) => !userUid || r.userUid === userUid || !r.userUid) : [];
					if (matching.length > 0) return matching;
				}
			} catch {}
			try {
				localStorage.setItem(cacheKey, JSON.stringify(list));
				localStorage.setItem(timeKey, String(now));
			} catch {}
			return list;
		}
		try {
			const cached = localStorage.getItem(cacheKey);
			if (cached) return JSON.parse(cached);
		} catch {}
		return [];
	}
	const db = getFirestoreDB();
	if (db && !isFirestoreServiceUnavailableBlocked() && await ensureAuthenticatedFirestoreUser(userUid)) try {
		const colRef = collection(db, "withdrawals");
		const q = query(colRef, where("userUid", "==", userUid));
		const querySnapshot = await getDocs(q);
		clearFirestoreServiceUnavailable();
		const list = [];
		querySnapshot.forEach((d) => {
			list.push(d.data());
		});
		if (list.length > 0) {
			list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
			localStorage.setItem(cacheKey, JSON.stringify(list));
			localStorage.setItem(timeKey, String(now));
			return list;
		}
	} catch (err) {
		const cls = classifyFirestoreError(err);
		if (cls === "service_unavailable") markFirestoreServiceUnavailable(err, "loadUserWithdrawals");
		else if (cls === "quota_exceeded") notifyServerBusy();
		else safeLog("Firestore", "warn", "Withdrawals load fell back to local state", {
			classification: cls,
			code: err?.code || "unknown"
		});
	}
	try {
		return JSON.parse(localStorage.getItem("joyearn_all_withdrawals") || "[]").filter((r) => !userUid || r.userUid === userUid || !r.userUid);
	} catch {
		return [];
	}
}
/**
* Loads paginated withdrawals for Admin (50 items per query)
*/
async function loadPaginatedWithdrawalsForAdmin(pageSize = 50, lastVisibleCreatedAt) {
	if (shouldUseCloudflareWalletForUid()) {
		const qs = new URLSearchParams({ limit: String(pageSize) });
		if (lastVisibleCreatedAt) qs.set("beforeCreatedAt", lastVisibleCreatedAt);
		const cfRes = await apiFetch(`/api/v1/admin/withdrawals?${qs.toString()}`, {
			method: "GET",
			requireAuth: true,
			timeoutMs: 12e3
		});
		if (cfRes.ok && Array.isArray(cfRes.data?.requests)) return {
			requests: cfRes.data.requests,
			hasMore: Boolean(cfRes.data.hasMore),
			lastCreatedAt: cfRes.data.lastCreatedAt
		};
		return {
			requests: [],
			hasMore: false
		};
	}
	const db = getFirestoreDB();
	if (db) try {
		const colRef = collection(db, "withdrawals");
		let q = query(colRef, orderBy("createdAt", "desc"), limit(pageSize));
		if (lastVisibleCreatedAt) q = query(colRef, orderBy("createdAt", "desc"), startAfter(lastVisibleCreatedAt), limit(pageSize));
		const snap = await getDocs(q);
		const list = [];
		snap.forEach((d) => {
			list.push(d.data());
		});
		if (list.length > 0) return {
			requests: list,
			hasMore: list.length === pageSize,
			lastCreatedAt: list[list.length - 1].createdAt
		};
	} catch (err) {
		if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
		console.warn("Error loading paginated admin withdrawals:", err);
	}
	try {
		const all = JSON.parse(localStorage.getItem("joyearn_all_withdrawals") || "[]");
		return {
			requests: all.slice(0, pageSize),
			hasMore: all.length > pageSize
		};
	} catch {
		return {
			requests: [],
			hasMore: false
		};
	}
}
/**
* Backward-compatible helper to load all withdrawals for Admin
*/
async function loadAllWithdrawalsForAdmin() {
	return (await loadPaginatedWithdrawalsForAdmin(50)).requests;
}
/**
* Updates withdrawal request status (Admin only):
* Statuses: 'Submitted' | 'Under review' | 'Verified' | 'Paid' | 'Rejected'
* When 'Paid', requires paymentReference and paidAmount.
* When 'Rejected', requires rejectionReason and automatically refunds points in an atomic Firestore transaction.
*/
async function updateWithdrawalStatus(requestId, newStatus, options) {
	const opts = typeof options === "string" ? { note: options } : options || {};
	const db = getFirestoreDB();
	const all = await loadAllWithdrawalsForAdmin();
	const targetReq = all.find((r) => r.id === requestId);
	const now = (/* @__PURE__ */ new Date()).toISOString();
	const note = opts.note || (newStatus === "Paid" ? "Payment processed" : newStatus === "Rejected" ? opts.rejectionReason : "");
	if (newStatus === "Paid" && !opts.paymentReference?.trim()) throw new Error("A Payment Reference is required when marking a withdrawal as Paid.");
	if (newStatus === "Rejected" && !opts.rejectionReason?.trim()) throw new Error("A Rejection Reason is required when rejecting a withdrawal.");
	if (shouldUseCloudflareWalletForUid()) {
		const cfRes = await apiFetch(`/api/v1/admin/withdrawals/${encodeURIComponent(requestId)}`, {
			method: "PATCH",
			requireAuth: true,
			timeoutMs: 12e3,
			body: JSON.stringify({
				status: newStatus,
				note,
				paymentReference: opts.paymentReference,
				paidAmount: opts.paidAmount,
				rejectionReason: opts.rejectionReason
			})
		});
		if (!cfRes.ok || !cfRes.data?.request) throw new Error(cfRes.data?.error || cfRes.error || "Could not update withdrawal status on Cloudflare server.");
		try {
			const updatedReq = cfRes.data.request;
			const cachedAll = JSON.parse(localStorage.getItem("joyearn_all_withdrawals") || "[]");
			localStorage.setItem("joyearn_all_withdrawals", JSON.stringify(cachedAll.map((r) => r.id === requestId ? updatedReq : r)));
		} catch {}
		return true;
	}
	if (newStatus === "Rejected" && targetReq && targetReq.status !== "Rejected" && targetReq.userUid) {
		const refundCash = +(targetReq.cashAmount || (targetReq.points ? targetReq.points / getConfiguredPointsPerDollar() : 0)).toFixed(2);
		if (db && targetReq.userUid !== "device_user") try {
			await runTransaction(db, async (transaction) => {
				const userDocRef = doc(db, "users", targetReq.userUid);
				const userSnap = await transaction.get(userDocRef);
				if (userSnap.exists()) {
					const curApproved = userSnap.data()?.approvedBalanceUSD ?? 0;
					transaction.update(userDocRef, {
						approvedBalanceUSD: +(curApproved + refundCash).toFixed(2),
						updatedAt: now
					});
				}
				const wdDocRef = doc(db, "withdrawals", requestId);
				const newTimeline = [...targetReq.timeline || [], {
					status: "Rejected",
					date: now,
					note: opts.rejectionReason || `$${refundCash.toFixed(2)} USD returned to approved balance`
				}];
				transaction.update(wdDocRef, {
					status: "Rejected",
					rejectionReason: opts.rejectionReason,
					adminNote: note,
					processedAt: now,
					statusUpdatedAt: now,
					timeline: newTimeline
				});
			});
		} catch (err) {
			if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
			console.warn("Error refunding approved balance in Firestore atomic transaction:", err);
		}
		try {
			const nextApproved = +(parseFloat(localStorage.getItem("joyearn_approved_balance_usd") || "0") + refundCash).toFixed(2);
			localStorage.setItem("joyearn_approved_balance_usd", String(nextApproved));
			const cachedProfileRaw = localStorage.getItem("joyearn_cached_profile");
			if (cachedProfileRaw) {
				const p = JSON.parse(cachedProfileRaw);
				p.approvedBalanceUSD = nextApproved;
				localStorage.setItem("joyearn_cached_profile", JSON.stringify(p));
			}
		} catch {}
	} else if (db) try {
		const docRef = doc(db, "withdrawals", requestId);
		const newTimeline = [...targetReq?.timeline || [], {
			status: newStatus,
			date: now,
			note: opts.paymentReference ? `Reference: ${opts.paymentReference}` : note
		}];
		const gross = targetReq ? targetReq.cashAmount || targetReq.points / 1e4 : 0;
		const feeAmt = targetReq?.feeAmount ?? +(gross * 2 / 100).toFixed(2);
		const netAmt = targetReq?.netAmount ?? +(gross - feeAmt).toFixed(2);
		const finalPaidAmt = opts.paidAmount ?? netAmt;
		await updateDoc(docRef, {
			status: newStatus,
			adminNote: note,
			paymentReference: opts.paymentReference || targetReq?.paymentReference || null,
			paidAmount: finalPaidAmt,
			feePercent: targetReq?.feePercent ?? 2,
			feeAmount: feeAmt,
			netAmount: netAmt,
			rejectionReason: opts.rejectionReason || null,
			processedAt: newStatus === "Paid" || newStatus === "Rejected" ? now : targetReq?.processedAt || null,
			statusUpdatedAt: now,
			timeline: newTimeline
		});
	} catch (err) {
		if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
		console.warn("Firestore update error:", err);
	}
	try {
		const updated = all.map((r) => {
			if (r.id === requestId) {
				const gross = r.cashAmount || r.points / 1e4;
				const feeAmt = r.feeAmount ?? +(gross * 2 / 100).toFixed(2);
				const netAmt = r.netAmount ?? +(gross - feeAmt).toFixed(2);
				const finalPaidAmt = opts.paidAmount ?? r.paidAmount ?? netAmt;
				const newTimeline = [...r.timeline || [], {
					status: newStatus,
					date: now,
					note: opts.paymentReference ? `Reference: ${opts.paymentReference}` : note
				}];
				return {
					...r,
					status: newStatus,
					adminNote: note,
					paymentReference: opts.paymentReference || r.paymentReference,
					paidAmount: finalPaidAmt,
					feePercent: r.feePercent ?? 2,
					feeAmount: feeAmt,
					netAmount: netAmt,
					rejectionReason: opts.rejectionReason || r.rejectionReason,
					processedAt: newStatus === "Paid" || newStatus === "Rejected" ? now : r.processedAt,
					statusUpdatedAt: now,
					timeline: newTimeline
				};
			}
			return r;
		});
		localStorage.setItem("joyearn_all_withdrawals", JSON.stringify(updated));
	} catch (e) {
		console.warn("Local update error:", e);
	}
	return true;
}
/**
* Permanently deletes user profile document from Firestore
*/
async function deleteUserDataFromFirestore(userId) {
	const db = getFirestoreDB();
	if (!db || !userId) return false;
	try {
		const userDocRef = doc(db, "users", userId);
		await deleteDoc(userDocRef);
		for (const collName of ["creator_channels", "channels"]) try {
			await deleteDoc(doc(db, collName, userId));
		} catch {}
		try {
			const vlogsSnap = await getDocs(query(collection(db, "vlogs"), where("uid", "==", userId)));
			for (const d of vlogsSnap.docs) try {
				await deleteDoc(d.ref);
			} catch {}
		} catch {}
		return true;
	} catch (err) {
		if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
		console.warn("Error deleting user document from Firestore:", err);
		return false;
	}
}
/**
* Saves a content or video safety report to Firestore
*/
async function submitContentReport(itemType, itemId, titleOrText, reason = "User safety report") {
	const db = getFirestoreDB();
	const reportData = {
		itemType,
		itemId,
		titleOrText,
		reason,
		reportedAt: (/* @__PURE__ */ new Date()).toISOString(),
		status: "pending_review"
	};
	try {
		const existing = JSON.parse(localStorage.getItem("joyearn_safety_reports") || "[]");
		existing.push(reportData);
		localStorage.setItem("joyearn_safety_reports", JSON.stringify(existing));
	} catch {}
	if (db && !isFirestoreServiceUnavailableBlocked()) try {
		await addDoc(collection(db, "reports"), reportData);
		return true;
	} catch (err) {
		if (isServiceLevelFirestoreUnavailable(err)) {
			markFirestoreServiceUnavailable(err, "submitContentReport");
			return true;
		}
		if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
		console.warn("Failed saving report to Firestore, saved locally:", err);
	}
	return true;
}
/**
* Records individual daily task completion in Firestore (one write per action)
*/
async function recordTaskCompletionInFirestore(userId, taskId, dateStr) {
	const effectiveUserId = userId || "guest";
	const recordId = `${taskId}_${dateStr}`;
	const localKey = `joyearn_tasks_${effectiveUserId}_${dateStr}`;
	try {
		const localTasks = JSON.parse(localStorage.getItem(localKey) || "[]");
		if (!localTasks.includes(taskId)) {
			localTasks.push(taskId);
			localStorage.setItem(localKey, JSON.stringify(localTasks));
		}
	} catch {}
	if (!userId || userId === "guest" || userId === "device_user") return true;
	if (isFirestoreServiceUnavailableBlocked() || !canPerformFirestoreWrite(userId) || !await ensureAuthenticatedFirestoreUser(userId)) {
		queueWriteLocally({
			type: "recordTask",
			payload: {
				userId,
				taskId,
				dateStr
			},
			timestamp: Date.now()
		});
		return true;
	}
	const db = getFirestoreDB();
	if (db) try {
		const taskDocRef = doc(db, "users", userId, "completed_tasks", recordId);
		await setDoc(taskDocRef, {
			userId,
			taskId,
			date: dateStr,
			completedAt: (/* @__PURE__ */ new Date()).toISOString()
		});
		clearFirestoreServiceUnavailable();
		incrementDailyWriteCount(userId);
		return true;
	} catch (err) {
		const cls = classifyFirestoreError(err);
		const denied = cls === "permission_denied" || cls === "unauthenticated";
		if (cls === "service_unavailable") markFirestoreServiceUnavailable(err, "recordTaskCompletionInFirestore");
		else if (cls === "quota_exceeded") notifyServerBusy();
		else safeLog("Firestore", "warn", "Daily task completion queued locally", {
			classification: cls,
			code: err?.code || "unknown"
		});
		queueWriteLocally({
			type: "recordTask",
			payload: {
				userId,
				taskId,
				dateStr
			},
			timestamp: Date.now(),
			lastErrorCode: cls === "service_unavailable" ? "service-unavailable" : cls === "permission_denied" ? "permission-denied" : cls === "unauthenticated" ? "unauthenticated" : cls === "offline" ? "unavailable" : String(err?.code || "error"),
			requiresReauth: denied
		});
	}
	return true;
}
/**
* Reads locally persisted daily summaries and any previously cached monthly summary
* without discarding or resetting existing user progress.
*/
function readLocalMonthlySummariesFallback(userId, monthYearStr) {
	const effectiveUid = userId || "guest";
	const dateMap = /* @__PURE__ */ new Map();
	let cachedCommunityPoints = 0;
	try {
		const cachedRaw = localStorage.getItem(`joyearn_monthly_summaries_${effectiveUid}_${monthYearStr}`);
		if (cachedRaw) {
			const cached = JSON.parse(cachedRaw);
			if (Array.isArray(cached?.qualifyingDates)) {
				for (const d of cached.qualifyingDates) if (typeof d === "string" && d.startsWith(monthYearStr)) dateMap.set(d, 0);
			}
			if (typeof cached?.qualifyingPoints === "number" && cached.qualifyingPoints > 0 && dateMap.size === 1) {
				const onlyDate = Array.from(dateMap.keys())[0];
				dateMap.set(onlyDate, cached.qualifyingPoints);
			}
			if (typeof cached?.totalCommunityPoints === "number" && cached.totalCommunityPoints > 0) cachedCommunityPoints = cached.totalCommunityPoints;
		}
	} catch {}
	try {
		const localSummariesRaw = localStorage.getItem(`joyearn_daily_summaries_${effectiveUid}`);
		if (localSummariesRaw) {
			const summaries = JSON.parse(localSummariesRaw);
			for (const [dateKey, entry] of Object.entries(summaries || {})) {
				const dateStr = entry?.date || dateKey;
				if (dateStr.startsWith(monthYearStr) && entry?.is100Percent) {
					const pts = typeof entry.points === "number" && Number.isFinite(entry.points) ? Math.max(0, entry.points) : 0;
					dateMap.set(dateStr, Math.max(dateMap.get(dateStr) || 0, pts));
				}
			}
		}
	} catch {}
	try {
		const queue = JSON.parse(localStorage.getItem("joyearn_pending_write_queue") || "[]");
		if (Array.isArray(queue)) {
			for (const item of queue) if (item?.type === "recordDailySummary" && item?.payload?.userId === effectiveUid && typeof item?.payload?.dateStr === "string" && item.payload.dateStr.startsWith(monthYearStr) && item.payload.is100Percent) {
				const pts = typeof item.payload.points === "number" ? Math.max(0, item.payload.points) : 0;
				dateMap.set(item.payload.dateStr, Math.max(dateMap.get(item.payload.dateStr) || 0, pts));
			}
		}
	} catch {}
	try {
		const poolRaw = localStorage.getItem(`joyearn_monthly_pool_${monthYearStr}`);
		if (poolRaw) {
			const pool = JSON.parse(poolRaw);
			if (typeof pool?.totalQualifyingPoints === "number" && pool.totalQualifyingPoints > 0) cachedCommunityPoints = Math.max(cachedCommunityPoints, pool.totalQualifyingPoints);
		}
	} catch {}
	const qualifyingDates = Array.from(dateMap.keys()).sort();
	let qualifyingPoints = 0;
	for (const pts of dateMap.values()) qualifyingPoints += pts;
	try {
		const cachedRaw = localStorage.getItem(`joyearn_monthly_summaries_${effectiveUid}_${monthYearStr}`);
		if (cachedRaw) {
			const cached = JSON.parse(cachedRaw);
			if (typeof cached?.qualifyingPoints === "number" && cached.qualifyingPoints > qualifyingPoints) qualifyingPoints = cached.qualifyingPoints;
		}
	} catch {}
	return {
		qualifyingDates,
		qualifyingPoints,
		totalCommunityPoints: Math.max(qualifyingPoints, cachedCommunityPoints)
	};
}
/**
* Records daily 100% summary in Firestore when all 5 tasks are completed.
* Writes strictly to /users/{userId}/daily_summaries/{dateStr} (never admin-only /monthly_pools).
*/
async function recordDailySummaryInFirestore(userId, dateStr, completedTasks, is100Percent, points) {
	const localSummariesKey = `joyearn_daily_summaries_${userId || "guest"}`;
	try {
		const summaries = JSON.parse(localStorage.getItem(localSummariesKey) || "{}");
		const prev = summaries[dateStr];
		summaries[dateStr] = {
			date: dateStr,
			completedTasks: Array.from(/* @__PURE__ */ new Set([...prev?.completedTasks || [], ...completedTasks])),
			is100Percent: Boolean(prev?.is100Percent || is100Percent),
			points: Math.max(prev?.points || 0, points || 0),
			synced: false
		};
		localStorage.setItem(localSummariesKey, JSON.stringify(summaries));
	} catch {}
	if (!userId || userId === "guest" || userId === "device_user") return true;
	if (isFirestoreServiceUnavailableBlocked() || !canPerformFirestoreWrite(userId) || !await ensureAuthenticatedFirestoreUser(userId)) {
		queueWriteLocally({
			type: "recordDailySummary",
			payload: {
				userId,
				dateStr,
				completedTasks,
				is100Percent,
				points
			},
			timestamp: Date.now()
		});
		return true;
	}
	const db = getFirestoreDB();
	if (db) try {
		const summaryDocRef = doc(db, "users", userId, "daily_summaries", dateStr);
		await setDoc(summaryDocRef, {
			userId,
			date: dateStr,
			completedTasks,
			is100Percent,
			points,
			updatedAt: (/* @__PURE__ */ new Date()).toISOString()
		}, { merge: true });
		clearFirestoreServiceUnavailable();
		try {
			const summaries = JSON.parse(localStorage.getItem(localSummariesKey) || "{}");
			if (summaries[dateStr]) {
				summaries[dateStr].synced = true;
				localStorage.setItem(localSummariesKey, JSON.stringify(summaries));
			}
		} catch {}
		incrementDailyWriteCount(userId);
		return true;
	} catch (err) {
		const cls = classifyFirestoreError(err);
		const denied = cls === "permission_denied" || cls === "unauthenticated";
		if (cls === "service_unavailable") markFirestoreServiceUnavailable(err, "recordDailySummaryInFirestore");
		else if (cls === "quota_exceeded") notifyServerBusy();
		else safeLog("Firestore", "warn", "Daily summary queued locally", {
			classification: cls,
			code: err?.code || "unknown"
		});
		queueWriteLocally({
			type: "recordDailySummary",
			payload: {
				userId,
				dateStr,
				completedTasks,
				is100Percent,
				points
			},
			timestamp: Date.now(),
			lastErrorCode: cls === "service_unavailable" ? "service-unavailable" : cls === "permission_denied" ? "permission-denied" : cls === "unauthenticated" ? "unauthenticated" : cls === "offline" ? "unavailable" : String(err?.code || "error"),
			requiresReauth: denied
		});
	}
	return true;
}
/**
* Loads monthly completed 100% days with 1-hour cache TTL.
* Preserves local daily summaries when offline/unavailable and explicitly reports
* whether data came from Firestore or local cache.
*/
async function loadUserMonthlySummaries(userId, monthYearStr, forceRefresh = false) {
	const effectiveUserId = userId || "guest";
	const cacheKey = `joyearn_monthly_summaries_${effectiveUserId}_${monthYearStr}`;
	const timeKey = `joyearn_monthly_summaries_time_${effectiveUserId}_${monthYearStr}`;
	const now = Date.now();
	const localFallback = readLocalMonthlySummariesFallback(effectiveUserId, monthYearStr);
	if (!forceRefresh) try {
		if (now - parseInt(localStorage.getItem(timeKey) || "0", 10) < 36e5) {
			const cachedRaw = localStorage.getItem(cacheKey);
			if (cachedRaw) {
				const cached = JSON.parse(cachedRaw);
				if (cached?.source === "firestore") {
					const mergedDates = Array.from(/* @__PURE__ */ new Set([...Array.isArray(cached.qualifyingDates) ? cached.qualifyingDates : [], ...localFallback.qualifyingDates])).sort();
					const mergedPoints = Math.max(cached.qualifyingPoints || 0, localFallback.qualifyingPoints);
					return {
						qualifyingDates: mergedDates,
						qualifyingPoints: mergedPoints,
						totalCommunityPoints: Math.max(mergedPoints, cached.totalCommunityPoints || 0, localFallback.totalCommunityPoints),
						source: "firestore",
						synced: true
					};
				}
			}
		}
	} catch {}
	if (typeof navigator !== "undefined" && navigator.onLine === false) return {
		...localFallback,
		source: "local_cache",
		synced: false,
		errorReason: "Device is offline; showing cached local summaries until connection resumes."
	};
	if (isFirestoreServiceUnavailableBlocked()) return {
		...localFallback,
		source: "local_cache",
		synced: false,
		errorReason: firestoreServiceFailureReason || "Cloud Firestore temporarily unavailable; showing cached local summaries."
	};
	const canReadUserSummaries = await ensureAuthenticatedFirestoreUser(userId);
	const db = getFirestoreDB();
	if (db) try {
		const withTimeout = (promise, label) => Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(/* @__PURE__ */ new Error(`${label}_timeout`)), 7e3))]);
		const serverDatePoints = /* @__PURE__ */ new Map();
		let reachedCloud = false;
		let partialErrorReason;
		if (canReadUserSummaries) {
			const colRef = collection(db, "users", userId, "daily_summaries");
			const q = query(colRef, where("is100Percent", "==", true));
			const snap = await withTimeout(getDocs(q), "monthly_summaries_query");
			reachedCloud = true;
			snap.forEach((d) => {
				const data = d.data();
				if (data.date && String(data.date).startsWith(monthYearStr)) {
					const pts = typeof data.points === "number" && Number.isFinite(data.points) ? Math.max(0, data.points) : 0;
					serverDatePoints.set(String(data.date), pts);
				}
			});
		}
		let totalCommunityPoints = localFallback.totalCommunityPoints;
		const poolRef = doc(db, "monthly_pools", monthYearStr);
		try {
			const poolSnap = await withTimeout(getDocFromServer(poolRef), "monthly_pools_fetch");
			reachedCloud = true;
			if (poolSnap.exists()) {
				const poolData = poolSnap.data();
				if (typeof poolData.totalQualifyingPoints === "number") totalCommunityPoints = poolData.totalQualifyingPoints;
			}
		} catch (poolErr) {
			const code = String(poolErr?.code || "");
			const msg = String(poolErr?.message || poolErr || "");
			if (code === "unavailable" || msg.toLowerCase().includes("offline") || msg.includes("_timeout")) {
				partialErrorReason = "Firestore network unreachable; using cached monthly pool summary.";
				try {
					const cachedPoolSnap = await getDoc(poolRef);
					if (cachedPoolSnap.exists()) {
						const poolData = cachedPoolSnap.data();
						if (typeof poolData.totalQualifyingPoints === "number") totalCommunityPoints = poolData.totalQualifyingPoints;
					}
				} catch {}
			} else throw poolErr;
		}
		const localSummariesRaw = localStorage.getItem(`joyearn_daily_summaries_${effectiveUserId}`);
		if (localSummariesRaw) try {
			const localMap = JSON.parse(localSummariesRaw);
			for (const [dateKey, entry] of Object.entries(localMap || {})) {
				const dStr = entry?.date || dateKey;
				if (dStr.startsWith(monthYearStr) && entry?.is100Percent && !serverDatePoints.has(dStr)) serverDatePoints.set(dStr, typeof entry.points === "number" ? Math.max(0, entry.points) : 0);
			}
		} catch {}
		const qualifyingDates = canReadUserSummaries ? Array.from(serverDatePoints.keys()).sort() : Array.from(/* @__PURE__ */ new Set([...Array.from(serverDatePoints.keys()), ...localFallback.qualifyingDates])).sort();
		let qualifyingPoints = 0;
		for (const pts of serverDatePoints.values()) qualifyingPoints += pts;
		const isSynced = Boolean(canReadUserSummaries && reachedCloud);
		const result = {
			qualifyingDates,
			qualifyingPoints: Math.max(qualifyingPoints, localFallback.qualifyingPoints),
			totalCommunityPoints: Math.max(qualifyingPoints, localFallback.qualifyingPoints, totalCommunityPoints),
			source: isSynced ? "firestore" : "local_cache",
			synced: isSynced,
			errorReason: isSynced ? partialErrorReason : partialErrorReason || "Sign in to sync personal monthly summaries with Firestore."
		};
		try {
			if (isSynced || qualifyingDates.length > 0) localStorage.setItem(cacheKey, JSON.stringify(result));
			if (isSynced) localStorage.setItem(timeKey, String(now));
		} catch {}
		return result;
	} catch (err) {
		if (isServiceLevelFirestoreUnavailable(err)) markFirestoreServiceUnavailable(err, "loadUserMonthlySummaries");
		else if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
		const errMsg = err instanceof Error ? err.message : String(err);
		if (!isServiceLevelFirestoreUnavailable(err)) safeLog("Firestore", "warn", `Monthly summaries using cached local data (${errMsg})`);
		return {
			...localFallback,
			source: "local_cache",
			synced: false,
			errorReason: errMsg
		};
	}
	return {
		...localFallback,
		source: "local_cache",
		synced: false,
		errorReason: "Firestore client unavailable; showing cached local data."
	};
}
/**
* Records an immutable AdMob rewarded / rewarded-interstitial non-cash perk claim.
* Enforced by firestore.rules: walletPointsDelta === 0 & cashValueUsd === 0, create-once per txId.
*/
async function recordAdRewardVerificationInFirestore(params) {
	const { userId, txId, format, placement, perkType, perkAmount, sdkVerified = true, ssvVerified = false, ssvTransactionId } = params;
	if (!userId || !txId) return {
		recorded: false,
		error: "Missing userId or txId"
	};
	if (!await ensureAuthenticatedFirestoreUser(userId)) return {
		recorded: false,
		error: "Authentication required"
	};
	const db = getFirestoreDB();
	if (!db) return {
		recorded: false,
		error: "Firestore unavailable"
	};
	try {
		const ref = doc(db, "users", userId, "ad_reward_verifications", txId);
		return await runTransaction(db, async (tx) => {
			if ((await tx.get(ref)).exists()) return {
				recorded: false,
				duplicate: true
			};
			tx.set(ref, {
				uid: userId,
				txId,
				format,
				placement: placement.slice(0, 100),
				perkType: (perkType === "eligible_reward_point" ? "in_app_perk" : perkType || "in_app_perk").slice(0, 60),
				perkAmount: Math.max(0, Math.min(10, Math.floor(perkAmount || 1))),
				walletPointsDelta: 0,
				cashValueUsd: 0,
				sdkVerified: Boolean(sdkVerified),
				ssvVerified: Boolean(ssvVerified),
				...ssvTransactionId ? { transactionId: ssvTransactionId.slice(0, 160) } : {},
				adStatus: "reward_earned",
				verifiedAt: (/* @__PURE__ */ new Date()).toISOString()
			});
			return {
				recorded: true,
				duplicate: false
			};
		});
	} catch (err) {
		safeLog("Ads", "warn", "Failed to record ad reward verification");
		return {
			recorded: false,
			error: err?.message || "Failed to record ad reward verification"
		};
	}
}
/**
* Loads an aggregated summary of real user counts (DAU, new vs returning) and
* outstanding user liabilities (eligiblePoints, converted USD, JoyPoints) from Firestore.
*/
async function loadAdminUserLiabilitySummary() {
	const empty = {
		totalUsers: 0,
		activeTodayUsers: 0,
		newTodayUsers: 0,
		returningTodayUsers: 0,
		totalUserPoints: 0,
		totalEligiblePoints: 0,
		totalConvertedUsd: 0,
		totalApprovedUsd: 0,
		source: "fallback"
	};
	const currentUser = auth.currentUser;
	const db = Boolean(currentUser?.emailVerified) && currentUser?.email?.toLowerCase() === "joyearnlearner@gmail.com" ? getFirestoreDB() : null;
	if (!db) return empty;
	try {
		const localToday = getLocalDateKey(/* @__PURE__ */ new Date());
		const todayIso = localToday;
		const q = query(collection(db, "users"), limit(500));
		const snap = await getDocs(q);
		let totalUsers = 0;
		let activeTodayUsers = 0;
		let newTodayUsers = 0;
		let returningTodayUsers = 0;
		let totalUserPoints = 0;
		let totalEligiblePoints = 0;
		let totalConvertedUsd = 0;
		let totalApprovedUsd = 0;
		snap.forEach((docSnap) => {
			const data = docSnap.data() || {};
			totalUsers += 1;
			const pts = typeof data.points === "number" && Number.isFinite(data.points) ? Math.max(0, data.points) : 0;
			const elig = typeof data.eligiblePoints === "number" && Number.isFinite(data.eligiblePoints) ? Math.max(0, data.eligiblePoints) : 0;
			const convUsd = typeof data.convertedDollarBalance === "number" && Number.isFinite(data.convertedDollarBalance) ? Math.max(0, data.convertedDollarBalance) : 0;
			const apprUsd = typeof data.approvedBalanceUSD === "number" && Number.isFinite(data.approvedBalanceUSD) ? Math.max(0, data.approvedBalanceUSD) : 0;
			totalUserPoints += pts;
			totalEligiblePoints += elig;
			totalConvertedUsd += convUsd;
			totalApprovedUsd += apprUsd;
			const lastActive = typeof data.lastActiveDate === "string" ? data.lastActiveDate.slice(0, 10) : "";
			const createdDate = typeof data.createdAt === "string" ? data.createdAt.slice(0, 10) : "";
			if (lastActive === localToday || lastActive === todayIso) {
				activeTodayUsers += 1;
				if (createdDate && (createdDate === localToday || createdDate === todayIso)) newTodayUsers += 1;
				else returningTodayUsers += 1;
			}
		});
		return {
			totalUsers,
			activeTodayUsers,
			newTodayUsers,
			returningTodayUsers,
			totalUserPoints,
			totalEligiblePoints,
			totalConvertedUsd: Number(totalConvertedUsd.toFixed(2)),
			totalApprovedUsd: Number(totalApprovedUsd.toFixed(2)),
			source: "firestore"
		};
	} catch (err) {
		if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
		safeLog("Security", "warn", "Unable to load admin user liability summary from Firestore");
		return empty;
	}
}
export { computeMonthlyPoolMetrics as A, DAILY_MAX_POINTS as B, registerAtomicPointsTxHandler as C, testFirestoreConnection as D, syncUserDataToCloud as E, getLocalDateKey as F, POOL_REVENUE_NOTICE as G, MANDATORY_REWARDS_NOTICE as H, getLocalLearningStreak as I, eligiblePointsToUsd as K, getNextStreakMilestone as L, saveMonthlyNetRevenue as M, validatePayoutFromPool as N, updateWithdrawalStatus as O, LEARNING_STREAK_MILESTONES as P, loadLearningStreak as R, recordTaskCompletionInFirestore as S, submitWithdrawalRequestToCloud as T, PAYOUT_REVIEW_TEXT as U, DEFAULT_POINTS_PER_DOLLAR as V, POINTS_PER_DOLLAR as W, notifyServerBusy as _, flushOfflineWriteQueue as a, recordDailySummaryInFirestore as b, getPendingWriteQueueCount as c, isServiceLevelFirestoreUnavailable as d, loadAdminUserLiabilitySummary as f, markFirestoreServiceUnavailable as g, loadUserWithdrawals as h, deleteUserDataFromFirestore as i, loadAllMonthlyRevenues as j, calculatePayoutFee as k, isFirestoreServiceUnavailableBlocked as l, loadUserMonthlySummaries as m, classifyFirestoreError as n, getFirestoreDB as o, loadPaginatedWithdrawalsForAdmin as p, getConfiguredPointsPerDollar as q, clearFirestoreServiceUnavailable as r, getFirestoreServiceAvailabilityState as s, buildSafeFirestoreDiagContext as t, isQuotaOrResourceExhausted as u, queueWriteLocally as v, submitContentReport as w, recordPermanentRewardTransaction as x, recordAdRewardVerificationInFirestore as y, recordDailyLearningActivity as z };

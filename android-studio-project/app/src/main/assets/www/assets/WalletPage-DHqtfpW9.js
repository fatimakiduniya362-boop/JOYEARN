import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { En as Clock, G as ShieldCheck, I as Sparkles, In as CircleAlert, M as Star, Nn as CircleCheck, Rn as ChevronRight, S as Trophy, Vn as Check, Wt as History, X as Search, Yn as Calendar, Zn as Building2, Zt as Gift, at as Play, dr as ArrowRight, fn as Download, jt as Lock, kn as CircleX, m as User, mr as ArrowDownToLine, r as X, rr as Bell, s as Wallet, yn as CreditCard, z as Smartphone } from "./vendor-ui-JvhZ-o4O.js";
import { en as adMobManager, nn as soundService, r as AdBannerSlot, tn as useHaptics } from "./index-B0yvYM2v.js";
import { K as eligiblePointsToUsd, T as submitWithdrawalRequestToCloud, U as PAYOUT_REVIEW_TEXT, h as loadUserWithdrawals, k as calculatePayoutFee, q as getConfiguredPointsPerDollar } from "./firestoreService-C_gwAfar.js";
import { n as safeLog } from "./safeLogger-CPiukVnO.js";
import "./AdminWithdrawalModal-D-Yj_nK8.js";
// src/services/loyaltyPerksService.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var LOYALTY_PERKS_CATALOG = [
	{
		id: "perk_badge_scholar",
		title: "Golden Scholar Profile Badge",
		description: "Displays a non-cash Scholar Star badge beside your creator profile name.",
		category: "badge",
		costJoyPoints: 250,
		badgeText: "Scholar Badge"
	},
	{
		id: "perk_frame_aurora",
		title: "Aurora Creator Avatar Frame",
		description: "Adds a glowing pink & violet border around your profile avatar in JoyEarn.",
		category: "frame",
		costJoyPoints: 500,
		badgeText: "Avatar Frame"
	},
	{
		id: "perk_theme_sunrise",
		title: "Sunrise Studio Card Theme",
		description: "Unlocks a custom warm coral card accent inside your personal profile & study dashboard.",
		category: "theme",
		costJoyPoints: 800,
		badgeText: "UI Theme"
	},
	{
		id: "perk_study_pack",
		title: "Focus Study Milestone Pack",
		description: "Unlocks bonus study flashcard checklists & distraction-free timer chimes (no cash value).",
		category: "study",
		costJoyPoints: 1200,
		badgeText: "Study Pack"
	}
];
var PERKS_STORAGE_PREFIX = "joyearn_redeemed_perks_v1_";
function getRedeemedPerkIds(uid) {
	try {
		const key = `${PERKS_STORAGE_PREFIX}${uid || "guest"}`;
		const raw = localStorage.getItem(key);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
	} catch {
		return [];
	}
}
function saveRedeemedPerkId(perkId, uid) {
	const existing = getRedeemedPerkIds(uid);
	if (existing.includes(perkId)) return existing;
	const next = [...existing, perkId];
	try {
		const key = `${PERKS_STORAGE_PREFIX}${uid || "guest"}`;
		localStorage.setItem(key, JSON.stringify(next));
	} catch {}
	return next;
}
// src/components/WalletPage.tsx
var import_jsx_runtime = require_jsx_runtime();
var WalletPage = ({ points, todayPoints, totalJoyPointsEarned = 0, activityXp = 0, convertedDollarBalance = 0, approvedBalanceUSD: approvedBalanceUSDProp = 0, completedTasksCount = 0, transactions, onEarnPoints: _onEarnPoints, onVerifiedRewardedAd, onDeductPoints, onSpendPoints, onWithdrawalSubmitted, seniorMode, currentUser, onOpenAdminPortal, onBackToHome, onOpenNotifications, onOpenProfile, unreadNotificationCount = 0, onOpenTasks }) => {
	const { light, success, warning, heavy, selection } = useHaptics();
	const [activeTab, setActiveTab] = (0, import_react.useState)("overview");
	const [redeemedPerkIds, setRedeemedPerkIds] = (0, import_react.useState)(() => getRedeemedPerkIds(currentUser?.uid));
	const [perkMessage, setPerkMessage] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		setRedeemedPerkIds(getRedeemedPerkIds(currentUser?.uid));
	}, [currentUser?.uid]);
	const [walletSearchOpen, setWalletSearchOpen] = (0, import_react.useState)(false);
	const [walletSearchQuery, setWalletSearchQuery] = (0, import_react.useState)("");
	const tabContentRef = import_react.useRef(null);
	const [activeSummaryModal, setActiveSummaryModal] = (0, import_react.useState)(null);
	const [withdrawalMethod, setWithdrawalMethod] = (0, import_react.useState)("Easypaisa");
	const [withdrawalAccount, setWithdrawalAccount] = (0, import_react.useState)("");
	const [confirmWithdrawalAccount, setConfirmWithdrawalAccount] = (0, import_react.useState)("");
	const [withdrawalAccountTitle, setWithdrawalAccountTitle] = (0, import_react.useState)(currentUser?.displayName || "");
	const [withdrawalBankName, setWithdrawalBankName] = (0, import_react.useState)("Meezan Bank");
	const [saveDetailsForFuture, setSaveDetailsForFuture] = (0, import_react.useState)(true);
	const [accountError, setAccountError] = (0, import_react.useState)(null);
	const [confirmError, setConfirmError] = (0, import_react.useState)(null);
	const [titleError, setTitleError] = (0, import_react.useState)(null);
	const [savedProfile, setSavedProfile] = (0, import_react.useState)(() => {
		try {
			const saved = localStorage.getItem("joyearn_saved_payout_details");
			return saved ? JSON.parse(saved) : null;
		} catch {
			return null;
		}
	});
	const approvedBalanceUSD = +Math.max(typeof approvedBalanceUSDProp === "number" && Number.isFinite(approvedBalanceUSDProp) ? Math.max(0, approvedBalanceUSDProp) : 0, typeof convertedDollarBalance === "number" && Number.isFinite(convertedDollarBalance) ? Math.max(0, convertedDollarBalance) : 0, eligiblePointsToUsd(points)).toFixed(2);
	const [withdrawalAmountUSD, setWithdrawalAmountUSD] = (0, import_react.useState)(() => {
		return Math.max(100, Math.min(approvedBalanceUSD, 500));
	});
	const [showReviewStep, setShowReviewStep] = (0, import_react.useState)(false);
	const [isSubmitting, setIsSubmitting] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		adMobManager.setWorkflowBusy("checkout", showReviewStep || isSubmitting);
		return () => adMobManager.setWorkflowBusy("checkout", false);
	}, [showReviewStep, isSubmitting]);
	const [withdrawalSuccessVoucher, setWithdrawalSuccessVoucher] = (0, import_react.useState)(null);
	const [userWithdrawals, setUserWithdrawals] = (0, import_react.useState)([]);
	const [loadingUserWithdrawals, setLoadingUserWithdrawals] = (0, import_react.useState)(false);
	const fetchMyWithdrawals = async () => {
		setLoadingUserWithdrawals(true);
		try {
			const list = await loadUserWithdrawals(currentUser?.uid || "device_user", true);
			setUserWithdrawals(list);
		} catch (err) {
			safeLog("Wallet", "warn", "Error loading user withdrawals", { code: err?.code || "unknown" });
		} finally {
			setLoadingUserWithdrawals(false);
		}
	};
	(0, import_react.useEffect)(() => {
		fetchMyWithdrawals();
	}, [currentUser?.uid]);
	const [withdrawalNotice, setWithdrawalNotice] = (0, import_react.useState)(null);
	const [withdrawalError, setWithdrawalError] = (0, import_react.useState)(null);
	const currentMonthStr = (/* @__PURE__ */ new Date()).toISOString().slice(0, 7);
	const userAccountAgeDays = (0, import_react.useMemo)(() => {
		try {
			const userScopedKey = `joyearn_account_created_at_${currentUser?.uid || "guest"}`;
			let created = localStorage.getItem(userScopedKey) || localStorage.getItem("joyearn_account_created_at");
			if (!created) {
				created = (/* @__PURE__ */ new Date()).toISOString();
				localStorage.setItem(userScopedKey, created);
				if (!localStorage.getItem("joyearn_account_created_at")) localStorage.setItem("joyearn_account_created_at", created);
				return 0;
			}
			const createdMs = Date.parse(created);
			if (Number.isNaN(createdMs)) return 0;
			const diff = Math.floor((Date.now() - createdMs) / 864e5);
			return Math.max(0, diff);
		} catch {
			return 0;
		}
	}, [currentUser?.uid]);
	const userActiveDaysThisMonth = (0, import_react.useMemo)(() => {
		try {
			const activeDatesKey = `joyearn_active_dates_${currentUser?.uid || "guest"}_${currentMonthStr}`;
			const todayIso = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
			const raw = localStorage.getItem(activeDatesKey);
			const parsed = raw ? JSON.parse(raw) : [];
			const dates = Array.isArray(parsed) ? parsed.filter((d) => typeof d === "string" && d.startsWith(currentMonthStr)) : [];
			if (!dates.includes(todayIso)) {
				dates.push(todayIso);
				localStorage.setItem(activeDatesKey, JSON.stringify(dates));
			}
			return dates.length;
		} catch {
			return 0;
		}
	}, [currentUser?.uid, currentMonthStr]);
	const pendingRequestsCount = userWithdrawals.filter((w) => w.status === "Pending" || w.status === "Submitted" || w.status === "Under review").length;
	const monthlyWithdrawalsCount = userWithdrawals.filter((w) => w.createdAt && w.createdAt.slice(0, 7) === currentMonthStr && w.status !== "Rejected").length;
	const reqBalance = approvedBalanceUSD >= 100;
	const reqNoPending = pendingRequestsCount === 0;
	const reqAccountAge = userAccountAgeDays >= 7;
	const reqActiveDays = userActiveDaysThisMonth >= 15;
	const reqMonthlyCount = monthlyWithdrawalsCount < 2;
	const allRequirementsMet = reqBalance && reqNoPending && reqAccountAge && reqActiveDays && reqMonthlyCount;
	const disabledReason = (0, import_react.useMemo)(() => {
		if (!reqBalance) return `Approved balance is $${approvedBalanceUSD.toFixed(2)} USD (minimum $100.00 USD required, shortfall: $${(100 - approvedBalanceUSD).toFixed(2)} USD). Your share will be calculated when this month is published.`;
		if (!reqNoPending) return `You currently have ${pendingRequestsCount} active withdrawal request under review (${PAYOUT_REVIEW_TEXT}). Only 1 active request is permitted at a time.`;
		if (!reqAccountAge) return `Your account age is ${userAccountAgeDays} days (minimum 7 days required).`;
		if (!reqActiveDays) return `You have ${userActiveDaysThisMonth} active days this month (minimum 15 days required).`;
		if (!reqMonthlyCount) return `You have reached the limit of 2 withdrawal requests for this calendar month.`;
		return "";
	}, [
		reqBalance,
		reqNoPending,
		reqAccountAge,
		reqActiveDays,
		reqMonthlyCount,
		approvedBalanceUSD,
		pendingRequestsCount,
		userAccountAgeDays,
		userActiveDaysThisMonth,
		monthlyWithdrawalsCount
	]);
	const canWithdraw = allRequirementsMet;
	const missingDollarsToWithdraw = Math.max(0, 100 - approvedBalanceUSD).toFixed(2);
	const balanceProgressPercentage = Math.min(100, Math.max(0, Math.round(approvedBalanceUSD / 100 * 100)));
	const currentFeeDetails = calculatePayoutFee(withdrawalAmountUSD);
	const accountTitleMismatch = (0, import_react.useMemo)(() => {
		if (!currentUser?.displayName || !withdrawalAccountTitle) return false;
		return withdrawalAccountTitle.trim().toLowerCase() !== currentUser.displayName.trim().toLowerCase();
	}, [currentUser?.displayName, withdrawalAccountTitle]);
	(0, import_react.useEffect)(() => {
		if (savedProfile && !withdrawalAccount) {
			setWithdrawalMethod(savedProfile.method);
			setWithdrawalAccount(savedProfile.accountNumber);
			setConfirmWithdrawalAccount(savedProfile.accountNumber);
			setWithdrawalAccountTitle(savedProfile.accountTitle);
			if (savedProfile.bankName) setWithdrawalBankName(savedProfile.bankName);
		}
	}, [savedProfile]);
	(0, import_react.useEffect)(() => {
		if (approvedBalanceUSD >= 100 && withdrawalAmountUSD > approvedBalanceUSD) setWithdrawalAmountUSD(Math.min(approvedBalanceUSD, 500));
	}, [approvedBalanceUSD]);
	const handleSelectFullBalance = () => {
		soundService.playClick();
		selection();
		if (approvedBalanceUSD >= 100) {
			const target = Math.min(approvedBalanceUSD, 500);
			setWithdrawalAmountUSD(target);
			setWithdrawalNotice(`Full available balance of $${target.toFixed(2)} USD selected for payout.`);
			setTimeout(() => setWithdrawalNotice(null), 3500);
		} else {
			warning();
			setWithdrawalError(`Withdrawal Blocked: Your approved balance is $${approvedBalanceUSD.toFixed(2)} USD, which is below the mandatory $100 USD threshold. Current Shortfall: $${missingDollarsToWithdraw} USD. Minimum withdrawal is $100.`);
			setTimeout(() => setWithdrawalError(null), 6e3);
		}
	};
	const handleExportCSV = () => {
		soundService.playClick();
		light();
		if (!transactions || transactions.length === 0) {
			warning();
			setWithdrawalNotice("No transaction history records available to export yet.");
			return;
		}
		const escapeCSV = (val) => {
			const str = String(val ?? "");
			if (str.includes(",") || str.includes("\"") || str.includes("\n") || str.includes("\r")) return `"${str.replace(/"/g, "\"\"")}"`;
			return str;
		};
		const headers = [
			"Record ID",
			"Date",
			"Description",
			"JoyPoints",
			"Status"
		];
		const rows = transactions.map((tx) => [
			escapeCSV(tx.id),
			escapeCSV(tx.date),
			escapeCSV(tx.title),
			escapeCSV(tx.points >= 0 ? `+${tx.points}` : `${tx.points}`),
			escapeCSV(tx.status || "Completed")
		]);
		const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
		const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		const dateStamp = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
		link.setAttribute("download", `joyearn_transactions_ledger_${dateStamp}.csv`);
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
		URL.revokeObjectURL(url);
		success();
		setWithdrawalNotice(`Ledger exported successfully as CSV (${transactions.length} records).`);
	};
	const handleOpenReview = (e) => {
		e.preventDefault();
		setWithdrawalError(null);
		setAccountError(null);
		setConfirmError(null);
		setTitleError(null);
		if (!allRequirementsMet) {
			warning();
			setWithdrawalError(disabledReason || "Withdrawal requirements are not yet met.");
			return;
		}
		if (withdrawalAmountUSD < 100) {
			warning();
			setWithdrawalError(`The minimum withdrawal threshold is $100.00 USD. You cannot withdraw less than $100.`);
			return;
		}
		if (withdrawalAmountUSD > approvedBalanceUSD) {
			warning();
			setWithdrawalError(`Insufficient Balance: Requested amount ($${withdrawalAmountUSD.toFixed(2)} USD) exceeds your approved balance ($${approvedBalanceUSD.toFixed(2)} USD). Maximum you can withdraw right now is $${approvedBalanceUSD.toFixed(2)} USD.`);
			return;
		}
		if (withdrawalAmountUSD > 500) {
			warning();
			setWithdrawalError(`The maximum withdrawal per request is $500.00 USD.`);
			return;
		}
		const cleanTitle = withdrawalAccountTitle.trim();
		let cleanAccount = withdrawalAccount.trim();
		let cleanConfirm = confirmWithdrawalAccount.trim();
		if (!cleanTitle) {
			warning();
			setTitleError("Please enter the registered Account Holder Name / Title.");
			return;
		}
		if (!cleanAccount) {
			warning();
			setAccountError("Please enter your recipient account number, phone number, or IBAN.");
			return;
		}
		if (!cleanConfirm) {
			warning();
			setConfirmError("Please confirm your account number or IBAN by typing it again.");
			return;
		}
		if (withdrawalMethod === "Easypaisa" || withdrawalMethod === "JazzCash") {
			let digits = cleanAccount.replace(/[\s-]/g, "");
			let confirmDigits = cleanConfirm.replace(/[\s-]/g, "");
			if (digits.startsWith("+92")) digits = "0" + digits.slice(3);
			else if (digits.startsWith("92")) digits = "0" + digits.slice(2);
			if (confirmDigits.startsWith("+92")) confirmDigits = "0" + confirmDigits.slice(3);
			else if (confirmDigits.startsWith("92")) confirmDigits = "0" + confirmDigits.slice(2);
			cleanAccount = digits;
			cleanConfirm = confirmDigits;
			if (!/^03\d{9}$/.test(digits)) {
				warning();
				setAccountError(`${withdrawalMethod} requires an 11-digit Pakistani mobile number starting with 03 (e.g. 03001234567).`);
				return;
			}
		} else if (withdrawalMethod === "PayPal") {
			if (!/^\S+@\S+\.\S+$/.test(cleanAccount)) {
				warning();
				setAccountError("Please enter a valid PayPal email address (e.g. user@example.com).");
				return;
			}
		} else if (withdrawalMethod === "Bank") {
			const ibanClean = cleanAccount.replace(/[\s-]/g, "").toUpperCase();
			const confirmIbanClean = cleanConfirm.replace(/[\s-]/g, "").toUpperCase();
			cleanAccount = ibanClean;
			cleanConfirm = confirmIbanClean;
			if (!/^PK\d{2}[A-Z]{4}\d{16}$/.test(ibanClean)) {
				warning();
				setAccountError("Pakistani IBAN must be 24 characters starting with PK, 2 digits, 4 bank letters, and 16 account digits (e.g. PK36MEZN0000001234567890).");
				return;
			}
		}
		if (cleanAccount !== cleanConfirm) {
			warning();
			setConfirmError("The confirmed account number does not match. Please verify and retype carefully.");
			return;
		}
		if (saveDetailsForFuture) {
			const profileToSave = {
				method: withdrawalMethod,
				accountTitle: cleanTitle,
				accountNumber: cleanAccount,
				bankName: withdrawalMethod === "Bank" ? withdrawalBankName : void 0,
				savedAt: (/* @__PURE__ */ new Date()).toISOString()
			};
			try {
				localStorage.setItem("joyearn_saved_payout_details", JSON.stringify(profileToSave));
				setSavedProfile(profileToSave);
			} catch {}
		}
		soundService.playClick();
		selection();
		setShowReviewStep(true);
	};
	const handleConfirmFinalPayout = async () => {
		if (isSubmitting) return;
		setIsSubmitting(true);
		setWithdrawalError(null);
		const uniqueTxId = `JOY-WD-${Date.now().toString(36).toUpperCase()}-${Math.floor(1e3 + Math.random() * 9e3)}`;
		try {
			const feeCalc = calculatePayoutFee(withdrawalAmountUSD);
			const submittedReq = await submitWithdrawalRequestToCloud({
				userUid: currentUser?.uid || "device_user",
				userName: withdrawalAccountTitle.trim(),
				userEmail: currentUser?.email || "user@joyearn.com",
				points: Math.round(withdrawalAmountUSD * getConfiguredPointsPerDollar()),
				cashAmount: feeCalc.gross,
				feePercent: feeCalc.feePercent,
				feeAmount: feeCalc.feeAmount,
				netAmount: feeCalc.netAmount,
				paidAmount: feeCalc.netAmount,
				paymentMethod: withdrawalMethod === "Bank" ? `Bank (${withdrawalBankName})` : withdrawalMethod,
				accountDetails: withdrawalAccount.trim(),
				accountName: withdrawalAccountTitle.trim(),
				status: "Submitted"
			});
			if (onWithdrawalSubmitted) onWithdrawalSubmitted(submittedReq.cashAmount || feeCalc.gross, submittedReq.points, submittedReq.id || uniqueTxId);
			else if (onDeductPoints) onDeductPoints(submittedReq.points, `Withdrawal Request: ${withdrawalMethod} ($${feeCalc.gross.toFixed(2)})`);
			soundService.playFanfare();
			heavy();
			setWithdrawalSuccessVoucher({
				id: submittedReq.id || uniqueTxId,
				amountDollars: feeCalc.gross.toFixed(2),
				feeDollars: feeCalc.feeAmount.toFixed(2),
				netDollars: feeCalc.netAmount.toFixed(2),
				method: withdrawalMethod === "Bank" ? `Bank (${withdrawalBankName})` : withdrawalMethod,
				account: withdrawalAccount.trim(),
				accountTitle: withdrawalAccountTitle.trim(),
				date: (/* @__PURE__ */ new Date()).toLocaleDateString(void 0, {
					year: "numeric",
					month: "short",
					day: "numeric",
					hour: "2-digit",
					minute: "2-digit"
				})
			});
			setShowReviewStep(false);
			setIsSubmitting(false);
			fetchMyWithdrawals().catch(() => {});
			const remainingApproved = Math.max(0, approvedBalanceUSD - feeCalc.gross);
			setWithdrawalAmountUSD(Math.max(100, Math.min(remainingApproved, 500)));
		} catch (err) {
			safeLog("Wallet", "error", "Withdrawal submission error", { code: err?.code || "unknown" });
			setIsSubmitting(false);
			warning();
			setWithdrawalError(err?.message || "Unable to submit withdrawal request right now. Please try again later.");
		}
	};
	const activePointsPerDollar = getConfiguredPointsPerDollar();
	const effectiveLifetimePoints = Math.max(totalJoyPointsEarned, points);
	const availablePointsUSD = approvedBalanceUSD;
	const totalEarnedUSD = +Math.max(approvedBalanceUSD, eligiblePointsToUsd(effectiveLifetimePoints)).toFixed(2);
	const { thisWeekUSD, thisMonthUSD } = (0, import_react.useMemo)(() => {
		const now = Date.now();
		const sevenDaysMs = 6048e5;
		const currentMonthPrefix = (/* @__PURE__ */ new Date()).toISOString().slice(0, 7);
		let weekPts = 0;
		let monthPts = 0;
		for (const tx of transactions) {
			if (tx.type !== "earn" || typeof tx.points !== "number" || tx.points !== 1) continue;
			if (/activity xp|quiz|game|wheel|chest|invite/i.test(tx.title || "")) continue;
			if (tx.date === "Just now" || tx.date === "Today") {
				weekPts += tx.points;
				monthPts += tx.points;
				continue;
			}
			const parsed = Date.parse(tx.date);
			if (!Number.isNaN(parsed)) {
				if (now - parsed <= sevenDaysMs) weekPts += tx.points;
				if (new Date(parsed).toISOString().slice(0, 7) === currentMonthPrefix) monthPts += tx.points;
			}
		}
		return {
			thisWeekUSD: eligiblePointsToUsd(Math.max(todayPoints, weekPts), activePointsPerDollar),
			thisMonthUSD: eligiblePointsToUsd(Math.max(todayPoints, monthPts), activePointsPerDollar)
		};
	}, [
		transactions,
		todayPoints,
		activePointsPerDollar
	]);
	const pendingWithdrawalsUSD = (0, import_react.useMemo)(() => {
		return userWithdrawals.filter((w) => w.status === "Pending" || w.status === "Submitted" || w.status === "Under review").reduce((sum, w) => {
			return sum + (typeof w.cashAmount === "number" ? w.cashAmount : (w.points || 0) / activePointsPerDollar);
		}, 0);
	}, [userWithdrawals, activePointsPerDollar]);
	const pendingVerificationRewards = (0, import_react.useMemo)(() => transactions.filter((tx) => tx.type === "earn" && tx.status === "Pending"), [transactions]);
	const pendingVerificationPoints = (0, import_react.useMemo)(() => pendingVerificationRewards.reduce((sum, tx) => sum + (typeof tx.points === "number" && tx.points > 0 ? tx.points : 0), 0), [pendingVerificationRewards]);
	const totalSpentJoyPoints = (0, import_react.useMemo)(() => {
		return transactions.reduce((sum, tx) => {
			if (typeof tx.points === "number" && tx.points < 0) return sum + Math.abs(tx.points);
			return sum;
		}, 0);
	}, [transactions]);
	const handleRedeemLoyaltyPerk = (perk) => {
		if (redeemedPerkIds.includes(perk.id)) return;
		if (points < perk.costJoyPoints) {
			warning();
			setPerkMessage(`Need ${(perk.costJoyPoints - points).toLocaleString()} more JoyPoints for ${perk.title}.`);
			setTimeout(() => setPerkMessage(null), 3500);
			return;
		}
		let spent = true;
		if (onSpendPoints) spent = onSpendPoints(perk.costJoyPoints, `Loyalty Perk: ${perk.title} (Non-Cash)`);
		else if (onDeductPoints) onDeductPoints(perk.costJoyPoints, `Loyalty Perk: ${perk.title} (Non-Cash)`);
		if (!spent) {
			warning();
			setPerkMessage("Insufficient JoyPoints balance.");
			setTimeout(() => setPerkMessage(null), 3500);
			return;
		}
		soundService.playFanfare();
		success();
		const updated = saveRedeemedPerkId(perk.id, currentUser?.uid);
		setRedeemedPerkIds(updated);
		setPerkMessage(`✓ Unlocked non-cash perk: ${perk.title}`);
		setTimeout(() => setPerkMessage(null), 4e3);
	};
	const filteredTransactions = (0, import_react.useMemo)(() => {
		const q = walletSearchQuery.trim().toLowerCase();
		if (!q) return transactions;
		return transactions.filter((tx) => tx.title.toLowerCase().includes(q) || tx.status.toLowerCase().includes(q) || tx.date.toLowerCase().includes(q) || String(tx.points).includes(q));
	}, [transactions, walletSearchQuery]);
	const scrollToTabContent = () => {
		requestAnimationFrame(() => {
			tabContentRef.current?.scrollIntoView({
				behavior: "smooth",
				block: "start"
			});
		});
	};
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
						className: "flex items-center gap-2.5",
						children: [
							currentUser?.email?.trim().toLowerCase() === "joyearnlearner@gmail.com".toLowerCase() && onOpenAdminPortal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									onOpenAdminPortal();
								},
								className: "text-[10.5px] font-black bg-pink-100 text-[#9d174d] hover:bg-pink-200 px-2.5 py-1 rounded-full tap-bounce",
								children: "Admin"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									setWalletSearchOpen((prev) => {
										const next = !prev;
										if (next) {
											setActiveTab("history");
											scrollToTabContent();
										} else setWalletSearchQuery("");
										return next;
									});
								},
								"aria-label": "Search transaction history",
								className: `p-1.5 rounded-full transition-colors tap-bounce ${walletSearchOpen ? "bg-pink-100 text-[#ec0078]" : "text-slate-900 hover:bg-pink-50"}`,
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
				}), walletSearchOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-4 pb-2.5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 bg-pink-50/90 border border-pink-200 rounded-full px-3.5 py-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-[#ec0078] shrink-0" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								autoFocus: true,
								value: walletSearchQuery,
								onChange: (e) => setWalletSearchQuery(e.target.value),
								placeholder: "Filter wallet history...",
								className: "flex-1 bg-transparent text-sm text-slate-900 placeholder:text-rose-400 focus:outline-none"
							}),
							walletSearchQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setWalletSearchQuery(""),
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: "relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#ff2a8d] via-[#ec0078] to-[#d9006c] p-5 text-white shadow-lg shadow-pink-200/80",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "relative shrink-0 w-24 h-24 flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-20 h-16 rounded-2xl bg-gradient-to-br from-pink-400 to-rose-600 border-2 border-pink-200/80 shadow-lg flex items-center justify-center relative",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "w-9 h-9 text-white drop-shadow-xs" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "absolute -top-3 left-3 w-8 h-8 rounded-full bg-gradient-to-br from-yellow-300 to-amber-500 border-2 border-yellow-100 shadow-md flex items-center justify-center",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "w-4 h-4 text-white fill-white" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "absolute -bottom-2 -right-2 w-7 h-7 rounded-full bg-gradient-to-br from-yellow-300 to-amber-500 border-2 border-yellow-100 shadow-md flex items-center justify-center text-[10px]",
											children: "⭐"
										})
									]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 min-w-0 space-y-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[16px] font-extrabold text-white/95",
											children: seniorMode ? "میرا والیٹ" : "My Wallet"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												soundService.playClick();
												selection();
												setActiveTab("history");
												scrollToTabContent();
											},
											"aria-label": "View wallet ledger",
											className: "w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center tap-bounce shrink-0",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-5 h-5 text-white" })
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-baseline gap-1.5 tabular-nums",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[36px] font-black leading-none tracking-tight",
											children: ["$", availablePointsUSD.toFixed(2)]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-extrabold text-pink-100",
											children: "USD"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs border border-white/25 text-xs font-extrabold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "⭐" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "tabular-nums",
												children: [points.toLocaleString(), " Eligible Pts"]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/20 border border-white/15 text-[11px] font-bold text-pink-50",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "tabular-nums",
												children: [activityXp.toLocaleString(), " Activity XP (0 USD)"]
											})
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] font-bold text-pink-100/95 pt-0.5",
										children: [
											"Converted USD: ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-white font-black",
												children: [
													"$",
													approvedBalanceUSD.toFixed(2),
													" USD"
												]
											}),
											canWithdraw ? " • Ready to Withdraw" : ` • 10,000 Eligible Pts = $1.00 (Min $100)`
										]
									})
								]
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "grid grid-cols-4 gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									selection();
									setActiveSummaryModal("total_earned");
								},
								className: "bg-[#fdf2f8] hover:bg-[#fce7f3] border border-pink-100 rounded-2xl px-1.5 py-3 flex flex-col items-center text-center gap-1.5 shadow-2xs tap-bounce",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-9 h-9 rounded-xl bg-gradient-to-br from-[#ff1b8d] to-[#d9006c] text-white flex items-center justify-center shadow-xs",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gift, { className: "w-4 h-4" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10.5px] font-bold text-slate-700 leading-tight",
										children: "Total Earning"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[13px] font-black text-[#ec0078] tabular-nums",
										children: ["$", totalEarnedUSD.toFixed(2)]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									selection();
									setActiveSummaryModal("today_points");
								},
								className: "bg-[#fdf2f8] hover:bg-[#fce7f3] border border-pink-100 rounded-2xl px-1.5 py-3 flex flex-col items-center text-center gap-1.5 shadow-2xs tap-bounce",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-9 h-9 rounded-xl bg-white border border-pink-200 text-[#ec0078] flex items-center justify-center shadow-2xs",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-4 h-4" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10.5px] font-bold text-slate-700 leading-tight",
										children: "This Week"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[13px] font-black text-[#ec0078] tabular-nums",
										children: ["$", thisWeekUSD.toFixed(2)]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									selection();
									setActiveSummaryModal("completed_tasks");
								},
								className: "bg-[#fdf2f8] hover:bg-[#fce7f3] border border-pink-100 rounded-2xl px-1.5 py-3 flex flex-col items-center text-center gap-1.5 shadow-2xs tap-bounce",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-9 h-9 rounded-xl bg-white border border-pink-200 text-[#ec0078] flex items-center justify-center shadow-2xs",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10.5px] font-bold text-slate-700 leading-tight",
										children: "This Month"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[13px] font-black text-[#ec0078] tabular-nums",
										children: ["$", thisMonthUSD.toFixed(2)]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									selection();
									setActiveSummaryModal("pending_rewards");
								},
								className: "bg-[#fdf2f8] hover:bg-[#fce7f3] border border-pink-100 rounded-2xl px-1.5 py-3 flex flex-col items-center text-center gap-1.5 shadow-2xs tap-bounce",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-9 h-9 rounded-xl bg-white border border-pink-200 text-[#ec0078] flex items-center justify-center shadow-2xs",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "w-4 h-4" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10.5px] font-bold text-slate-700 leading-tight",
										children: "Pending"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[13px] font-black text-[#ec0078] tabular-nums",
										children: ["$", pendingWithdrawalsUSD.toFixed(2)]
									}),
									pendingVerificationPoints > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[9.5px] font-bold text-amber-700 leading-none",
										children: [
											"+",
											pendingVerificationPoints.toLocaleString(),
											" Pts pending"
										]
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between px-0.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-4 rounded-full bg-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-extrabold text-slate-900 text-[15px]",
									children: seniorMode ? "اپنی کمائی نکلوائیں" : "Withdraw Your Earnings"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									selection();
									setActiveTab("history");
									scrollToTabContent();
								},
								className: "text-xs font-extrabold text-[#ec0078] hover:text-[#be0060] flex items-center gap-0.5 tap-bounce",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "ہسٹری دیکھیں" : "View History" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-3.5 h-3.5" })]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#fdf2f8] border border-pink-100 rounded-[24px] p-4 space-y-3.5 shadow-2xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2.5 flex-wrap sm:flex-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-[110px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-extrabold text-slate-900 leading-tight",
											children: "Choose Payment Method:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-slate-600 mt-0.5",
											children: "EasyPaisa, JazzCash or Bank"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-3 gap-2 flex-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => {
													soundService.playClick();
													setWithdrawalMethod("Easypaisa");
												},
												className: `py-2 px-2 rounded-xl border text-center transition-all tap-bounce flex flex-col items-center justify-center gap-0.5 ${withdrawalMethod === "Easypaisa" ? "bg-white border-[#ec0078] ring-2 ring-pink-200 shadow-xs" : "bg-white/90 border-pink-100 hover:border-pink-300"}`,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-sm font-black text-emerald-600 leading-none",
													children: "e"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] font-extrabold text-slate-800",
													children: "easypaisa"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													soundService.playClick();
													setWithdrawalMethod("JazzCash");
												},
												className: `py-2 px-2 rounded-xl border text-center transition-all tap-bounce flex flex-col items-center justify-center gap-0.5 ${withdrawalMethod === "JazzCash" ? "bg-slate-950 border-[#ec0078] ring-2 ring-pink-200 shadow-xs" : "bg-slate-900 border-slate-800 hover:border-pink-300"}`,
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10.5px] font-black text-amber-400 leading-tight",
													children: "JazzCash"
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => {
													soundService.playClick();
													setWithdrawalMethod("Bank");
												},
												className: `py-2 px-2 rounded-xl border text-center transition-all tap-bounce flex flex-col items-center justify-center gap-0.5 ${withdrawalMethod === "Bank" ? "bg-white border-[#ec0078] ring-2 ring-pink-200 shadow-xs" : "bg-white/90 border-pink-100 hover:border-pink-300"}`,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "w-4 h-4 text-slate-800" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] font-extrabold text-slate-800",
													children: "Bank"
												})]
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: !canWithdraw,
									onClick: () => {
										if (!canWithdraw) return;
										soundService.playClick();
										selection();
										setActiveTab("withdraw");
										scrollToTabContent();
									},
									className: `w-full py-3 rounded-full font-black text-sm flex items-center justify-center gap-2 transition-all ${canWithdraw ? "bg-gradient-to-r from-[#ff1b8d] to-[#d9006c] hover:brightness-105 text-white shadow-md shadow-pink-200/80 tap-bounce cursor-pointer" : "bg-pink-200/80 text-pink-500 cursor-not-allowed"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: canWithdraw ? seniorMode ? "ابھی نکلوائیں" : "Withdraw Now" : seniorMode ? `کم از کم $100 درکار ہے` : `Withdraw Now ($100 Min Required)` })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10.5px] text-slate-600 text-center font-semibold",
									children: canWithdraw ? "EasyPaisa, JazzCash & Bank payouts require admin verification before payment." : `Withdrawals unlock at $100.00 approved balance (${activePointsPerDollar.toLocaleString()} Pts = $1.00 USD) and require admin verification.`
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						onClick: () => {
							soundService.playClick();
							onOpenTasks?.();
						},
						className: "rounded-[24px] bg-gradient-to-r from-[#d9006c] via-[#ec0078] to-[#a855f7] px-4 py-3.5 text-white shadow-md shadow-pink-200/70 cursor-pointer tap-bounce flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-12 h-12 rounded-2xl bg-gradient-to-br from-yellow-300 to-amber-500 flex items-center justify-center shrink-0 shadow-sm",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-7 h-7 text-white drop-shadow-xs" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-[17px] font-black italic leading-tight truncate",
									children: seniorMode ? "کمائی جاری رکھیں!" : "Keep Earning!"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[12px] font-extrabold italic text-[#fde047] truncate",
									children: seniorMode ? "مزید ٹاسک = مزید انعامات" : "More Tasks = More Rewards"
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "px-4 py-2 rounded-full bg-white text-[#9d174d] font-black text-xs inline-flex items-center gap-1 shrink-0 shadow-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "ٹاسک شروع" : "Start Tasks" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3 h-3 fill-[#ec0078] text-[#ec0078]" })]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				ref: tabContentRef,
				className: "px-4 pt-4 flex gap-2 border-b border-pink-100 pb-2.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							soundService.playClick();
							selection();
							setActiveTab("overview");
						},
						className: `flex-1 py-2 rounded-full text-xs font-extrabold transition-all tap-bounce ${activeTab === "overview" ? "bg-[#ec0078] text-white shadow-xs" : "bg-[#fce7f3] text-[#831843] hover:bg-[#fbcfe8]"}`,
						children: "Overview"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							soundService.playClick();
							selection();
							setActiveTab("withdraw");
						},
						className: `flex-1 py-2 rounded-full text-xs font-extrabold transition-all tap-bounce ${activeTab === "withdraw" ? "bg-[#ec0078] text-white shadow-xs" : "bg-[#fce7f3] text-[#831843] hover:bg-[#fbcfe8]"}`,
						children: "Withdraw"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => {
							soundService.playClick();
							selection();
							setActiveTab("history");
						},
						className: `flex-1 py-2 rounded-full text-xs font-extrabold transition-all tap-bounce ${activeTab === "history" ? "bg-[#ec0078] text-white shadow-xs" : "bg-[#fce7f3] text-[#831843] hover:bg-[#fbcfe8]"}`,
						children: [
							"History (",
							transactions.length + userWithdrawals.length,
							")"
						]
					})
				]
			}),
			withdrawalNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "m-3 p-3.5 bg-emerald-100 border border-emerald-300 text-emerald-900 font-bold text-xs rounded-2xl shadow-xs animate-fadeIn flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: withdrawalNotice }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setWithdrawalNotice(null),
					className: "text-emerald-700 font-bold ml-2",
					children: "✕"
				})]
			}),
			withdrawalError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "m-3 p-3.5 bg-rose-100 border border-rose-300 text-rose-900 font-bold text-xs rounded-2xl shadow-xs animate-fadeIn flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 text-rose-700 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: withdrawalError })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setWithdrawalError(null),
					className: "text-rose-700 font-bold ml-2",
					children: "✕"
				})]
			}),
			activeTab === "overview" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-3 space-y-3 animate-fadeIn",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#fdf2f8] rounded-3xl p-4 border border-pink-100 space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 text-[#ec0078] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-black text-slate-900 uppercase tracking-wide",
								children: "Saved Balance Protection & Payout Policy"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-slate-600 leading-relaxed",
							children: [
								"Your existing saved points and approved USD balance remain protected (",
								activePointsPerDollar.toLocaleString(),
								" saved eligible points = $1.00 USD). Optional ads unlock non-cash in-app perks only (0 wallet points / $0.00). Minimum withdrawal is strictly ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
									"$",
									100,
									".00 USD"
								] }),
								", and all EasyPaisa, JazzCash, and Bank details require manual admin verification before payment."
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white rounded-3xl p-4 border border-slate-200/90 shadow-2xs space-y-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[10px] font-black uppercase tracking-wider text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md border border-sky-100",
									children: [
										"Minimum withdrawal: $",
										100,
										".00 USD"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-black text-xs sm:text-sm text-slate-900 mt-1",
									children: canWithdraw ? `You have $${approvedBalanceUSD.toFixed(2)} USD ready to withdraw!` : `Need $${missingDollarsToWithdraw} more in approved balance to reach $100 min`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-slate-500 mt-0.5",
									children: "Supported: Easypaisa, JazzCash, Pakistani Banks & PayPal."
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => {
									soundService.playClick();
									selection();
									setActiveTab("withdraw");
								},
								disabled: !canWithdraw,
								className: `px-3.5 py-2 font-black text-xs rounded-xl shadow tap-bounce shrink-0 flex items-center gap-1 ${canWithdraw ? "bg-sky-600 hover:bg-sky-700 text-white cursor-pointer" : "bg-slate-200 text-slate-400 cursor-not-allowed"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cash Out" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1 pt-1 border-t border-slate-100",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between text-[10px] font-bold text-slate-600",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Progress to $100 Goal:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-black text-sky-600",
									children: [
										balanceProgressPercentage,
										"% ($",
										approvedBalanceUSD.toFixed(2),
										" / $100.00 USD)"
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-full h-2.5 bg-slate-100 rounded-full overflow-hidden p-0.5",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-full bg-gradient-to-r from-sky-400 to-emerald-500 rounded-full transition-all duration-500",
									style: { width: `${Math.min(100, Math.max(2, balanceProgressPercentage))}%` }
								})
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white rounded-3xl p-4 border border-pink-100 shadow-2xs space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
									className: "font-black text-xs sm:text-sm text-slate-900 flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "جوائے پوائنٹس غیر نقدی اسٹور" : "JoyPoints Loyalty Perks Store" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10.5px] text-slate-500 mt-0.5",
									children: "Non-cash, non-transferable in-app rewards ($0.00 cash). Saved legacy USD stays protected."
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] font-black bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0",
									children: "Non-Cash"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-4 gap-1.5 text-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-2 rounded-xl bg-pink-50/70 border border-pink-100",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9.5px] text-slate-500 font-bold block",
											children: "Available"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-black text-[#ec0078] tabular-nums",
											children: points.toLocaleString()
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-2 rounded-xl bg-slate-50 border border-slate-100",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9.5px] text-slate-500 font-bold block",
											children: "Earned"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-black text-slate-800 tabular-nums",
											children: effectiveLifetimePoints.toLocaleString()
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-2 rounded-xl bg-slate-50 border border-slate-100",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9.5px] text-slate-500 font-bold block",
											children: "Spent"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-black text-slate-800 tabular-nums",
											children: totalSpentJoyPoints.toLocaleString()
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-2 rounded-xl bg-amber-50/70 border border-amber-100",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9.5px] text-slate-500 font-bold block",
											children: "Pending"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-black text-amber-700 tabular-nums",
											children: userWithdrawals.filter((w) => w.status === "Pending" || w.status === "Submitted" || w.status === "Under review").length
										})]
									})
								]
							}),
							perkMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-800 font-bold",
								children: perkMessage
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
								children: LOYALTY_PERKS_CATALOG.map((perk) => {
									const isOwned = redeemedPerkIds.includes(perk.id);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3 rounded-2xl border border-pink-100 bg-[#fdf2f8]/70 flex flex-col justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[9.5px] font-black uppercase text-[#9d174d] bg-[#fce7f3] px-2 py-0.5 rounded-full",
													children: perk.badgeText
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[11px] font-black text-[#ec0078]",
													children: [perk.costJoyPoints.toLocaleString(), " Pts"]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
												className: "font-extrabold text-xs text-slate-900 mt-1.5",
												children: perk.title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[10.5px] text-slate-600 mt-0.5 leading-snug",
												children: perk.description
											})
										] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: isOwned || points < perk.costJoyPoints,
											onClick: () => handleRedeemLoyaltyPerk(perk),
											className: `w-full py-1.5 rounded-xl text-[11px] font-black transition-all ${isOwned ? "bg-emerald-100 text-emerald-700 cursor-default" : points >= perk.costJoyPoints ? "bg-[#ec0078] hover:bg-[#d1006a] text-white tap-bounce" : "bg-slate-200 text-slate-500 cursor-not-allowed"}`,
											children: isOwned ? "Unlocked ✓" : points >= perk.costJoyPoints ? "Redeem (Non-Cash)" : `Need ${(perk.costJoyPoints - points).toLocaleString()} Pts`
										})]
									}, perk.id);
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdBannerSlot, {
						placement: "wallet",
						variant: "adaptive_banner",
						userEmail: currentUser?.email,
						seniorMode
					})
				]
			}),
			activeTab === "withdraw" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-3 space-y-3.5 animate-fadeIn",
				children: [
					withdrawalSuccessVoucher && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-emerald-50 border-2 border-emerald-400 rounded-3xl p-4 space-y-3 animate-fadeIn",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-9 h-9 rounded-2xl bg-emerald-500 text-white flex items-center justify-center font-black",
										children: "✓"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-black text-sm text-emerald-950",
										children: "Withdrawal Request Submitted!"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[10px] text-emerald-700 font-bold",
										children: ["Tracking ID: ", withdrawalSuccessVoucher.id]
									})] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setWithdrawalSuccessVoucher(null),
									className: "text-emerald-700 hover:text-emerald-900 font-bold text-xs",
									children: "✕"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-white rounded-2xl p-3 border border-emerald-200 text-xs space-y-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-500",
											children: "Gross Payout Request:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
											className: "text-slate-900 font-black",
											children: [
												"$",
												withdrawalSuccessVoucher.amountDollars,
												" USD"
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between text-amber-700 font-bold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											"Transfer Fee (",
											2,
											"%):"
										] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											"-$",
											withdrawalSuccessVoucher.feeDollars,
											" USD"
										] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between pt-1 border-t border-slate-200",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-700 font-bold",
											children: "Amount You Will Receive:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
											className: "text-emerald-700 font-black text-sm",
											children: [
												"$",
												withdrawalSuccessVoucher.netDollars,
												" USD"
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-500",
											children: "Method:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-extrabold text-slate-800",
											children: withdrawalSuccessVoucher.method
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-500",
											children: "Account:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-bold text-slate-800",
											children: [
												withdrawalSuccessVoucher.accountTitle,
												" (",
												withdrawalSuccessVoucher.account,
												")"
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-500",
											children: "Status:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "px-2 py-0.5 bg-amber-100 text-amber-900 rounded-md font-black text-[10px]",
											children: [
												"Under Review (",
												"up to 7 days",
												")"
											]
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-emerald-800 leading-snug",
								children: "Your withdrawal request has been securely recorded for review."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-2xs space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-8 h-8 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center font-bold",
										children: "📋"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-black text-sm text-slate-900",
										children: "Withdrawal Requirements Checklist"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${allRequirementsMet ? "bg-emerald-100 text-emerald-800 border-emerald-300" : "bg-amber-100 text-amber-800 border-amber-300"}`,
									children: allRequirementsMet ? "All Requirements Met" : "Action Required"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2 pt-1 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-150",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [reqBalance ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-600 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-4 h-4 text-rose-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-bold text-slate-800 block",
												children: [
													"Approved Balance: Minimum $",
													100,
													".00 USD"
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[10px] text-slate-500",
												children: [
													"Current approved balance: $",
													approvedBalanceUSD.toFixed(2),
													" USD ",
													reqBalance ? "(Eligible)" : `(Shortfall: $${missingDollarsToWithdraw} USD)`
												]
											})] })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `text-[10px] font-black px-2 py-0.5 rounded-md shrink-0 ${reqBalance ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`,
											children: reqBalance ? "✓ PASS" : "✕ INCOMPLETE"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-150",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [reqNoPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-600 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-4 h-4 text-rose-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-bold text-slate-800 block",
												children: "Pending Request Gate: No active request under review"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-slate-500",
												children: reqNoPending ? "No pending requests active" : `${pendingRequestsCount} active request in review queue (up to 7 days)`
											})] })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `text-[10px] font-black px-2 py-0.5 rounded-md shrink-0 ${reqNoPending ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`,
											children: reqNoPending ? "✓ PASS" : "✕ 1 IN PROGRESS"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-150",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [reqAccountAge ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-600 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-4 h-4 text-rose-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-bold text-slate-800 block",
												children: [
													"Account Maturity: At least ",
													7,
													" days"
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[10px] text-slate-500",
												children: [
													"Account age: ",
													userAccountAgeDays,
													" days registered"
												]
											})] })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `text-[10px] font-black px-2 py-0.5 rounded-md shrink-0 ${reqAccountAge ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`,
											children: reqAccountAge ? "✓ PASS" : "✕ INSUFFICIENT"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-150",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [reqActiveDays ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-600 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-4 h-4 text-rose-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-bold text-slate-800 block",
												children: [
													"Monthly Activity: Minimum ",
													15,
													" active days"
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[10px] text-slate-500",
												children: [
													"Active days this calendar month: ",
													userActiveDaysThisMonth,
													" days"
												]
											})] })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `text-[10px] font-black px-2 py-0.5 rounded-md shrink-0 ${reqActiveDays ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`,
											children: reqActiveDays ? "✓ PASS" : "✕ INSUFFICIENT"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-150",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [reqMonthlyCount ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-600 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-4 h-4 text-rose-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-bold text-slate-800 block",
												children: [
													"Monthly Request Limit: Max ",
													2,
													" requests per month"
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[10px] text-slate-500",
												children: [
													"Submitted this month: ",
													monthlyWithdrawalsCount,
													" of ",
													2,
													" limit"
												]
											})] })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `text-[10px] font-black px-2 py-0.5 rounded-md shrink-0 ${reqMonthlyCount ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`,
											children: reqMonthlyCount ? "✓ PASS" : "✕ LIMIT REACHED"
										})]
									})
								]
							}),
							!allRequirementsMet && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-2 text-xs text-amber-900",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 text-amber-700 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "block font-black text-amber-950",
									children: "Why is the Withdraw button disabled?"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-0.5 leading-relaxed text-[11px] font-medium",
									children: disabledReason
								})] })]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-2xs space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-black text-base text-slate-900",
									children: "Request Payout"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200",
									children: [
										"Minimum: $",
										100,
										".00 USD"
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-500 mt-0.5",
								children: [
									"Available to withdraw: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
										className: "text-slate-900 font-black",
										children: [
											"$",
											approvedBalanceUSD.toFixed(2),
											" USD"
										]
									}),
									" (from published months)"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 p-3 bg-sky-50/70 border border-sky-200/70 rounded-2xl space-y-1.5 text-[11px] text-slate-600",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 text-sky-800 font-bold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 text-sky-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Rewards & Pool Terms:" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "leading-relaxed",
										children: "Rewarded Ads unlock optional non-cash in-app perks only (Quiz Hints, Extra Spins, Game Boosters) and grant 0 wallet points and $0.00 cash. Existing saved JoyPoints and approved USD balances remain protected; minimum withdrawal is $100.00 USD (10,000 verified points = $1.00 USD) subject to manual verification of EasyPaisa, JazzCash, Bank, or PayPal details."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "leading-relaxed text-slate-700 font-semibold pt-1 border-t border-sky-100",
										children: "Watching ads never mints wallet points or cash ($0.00). Payouts apply only to existing verified/approved balances ($100.00 USD minimum) after manual admin review."
									})
								]
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleOpenReview,
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3 bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-xs font-black text-slate-800 block",
												children: "Step 1: Choose Amount & Payment Method"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: handleSelectFullBalance,
												className: "text-[11px] font-black text-sky-600 hover:text-sky-700 hover:underline tap-bounce",
												children: [
													"Max ($",
													Math.min(approvedBalanceUSD, 500).toFixed(2),
													")"
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-2 bg-white p-3 rounded-xl border border-slate-200",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[11px] font-bold text-slate-500",
														children: "Amount to Withdraw (USD):"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center gap-1",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-xs font-black text-slate-400",
																children: "$"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
																type: "number",
																min: 100,
																max: Math.min(approvedBalanceUSD, 500),
																step: 5,
																value: withdrawalAmountUSD,
																onChange: (e) => {
																	const val = parseFloat(e.target.value) || 0;
																	setWithdrawalAmountUSD(val);
																},
																disabled: !canWithdraw,
																className: "w-24 p-1.5 rounded-lg border border-slate-300 font-black text-right text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-sky-500/30"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-xs font-bold text-slate-500",
																children: "USD"
															})
														]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "range",
													min: 100,
													max: Math.max(100, Math.min(approvedBalanceUSD, 500)),
													step: 5,
													value: withdrawalAmountUSD,
													onChange: (e) => setWithdrawalAmountUSD(parseFloat(e.target.value)),
													disabled: !canWithdraw,
													className: "w-full accent-sky-600 cursor-pointer"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between text-[10px] text-slate-400 font-bold",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														"Min: $",
														100,
														".00 USD"
													] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														"Max: $",
														Math.min(approvedBalanceUSD, 500).toFixed(2),
														" USD (Per request cap: $500)"
													] })]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-4 gap-1.5",
											children: [
												100,
												150,
												200,
												250
											].map((amt) => {
												const isSelected = withdrawalAmountUSD === amt;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => {
														soundService.playClick();
														selection();
														setWithdrawalAmountUSD(amt);
													},
													className: `p-2 rounded-xl border text-center transition-all tap-bounce ${isSelected ? "bg-sky-600 text-white border-sky-600 shadow-xs" : approvedBalanceUSD >= amt ? "bg-white border-slate-200 text-slate-700 hover:bg-slate-50" : "bg-slate-50 border-slate-200 text-slate-400 opacity-60"}`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "block text-xs font-black",
														children: [
															"$",
															amt,
															".00"
														]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: `block text-[9px] ${isSelected ? "text-sky-100" : "text-slate-400"}`,
														children: "USD"
													})]
												}, amt);
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "pt-1 space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] font-bold text-slate-600 block",
												children: "Select Payment Method:"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "grid grid-cols-2 gap-2",
												children: [
													"Easypaisa",
													"JazzCash",
													"Bank",
													"PayPal"
												].map((method) => {
													const isSelected = withdrawalMethod === method;
													return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => {
															soundService.playClick();
															selection();
															setWithdrawalMethod(method);
															setAccountError(null);
															setConfirmError(null);
														},
														className: `p-2.5 rounded-xl border text-xs font-black transition-all tap-bounce text-left flex items-center justify-between ${isSelected ? "bg-sky-50 border-sky-500 text-sky-900 shadow-2xs" : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"}`,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex items-center gap-1.5 truncate",
															children: [method === "Easypaisa" || method === "JazzCash" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-4 h-4 text-sky-600 shrink-0" }) : method === "Bank" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "w-4 h-4 text-sky-600 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "w-4 h-4 text-sky-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "truncate",
																children: method === "Bank" ? "Bank transfer" : method
															})]
														}), isSelected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-sky-600 shrink-0" })]
													}, method);
												})
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3 bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-xs font-black text-slate-800 block",
												children: "Step 2: Enter Recipient Details"
											}), savedProfile && savedProfile.method === withdrawalMethod && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] font-bold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-100",
												children: "Saved Account Loaded"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[11px] font-bold text-slate-600 block mb-1",
												children: "Account Holder Full Name / Title"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "text",
												value: withdrawalAccountTitle,
												onChange: (e) => {
													setWithdrawalAccountTitle(e.target.value);
													setTitleError(null);
												},
												placeholder: "e.g. Muhammad Ali",
												className: "w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 bg-white focus:outline-hidden focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
											}),
											titleError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10.5px] font-bold text-rose-600 block mt-1",
												children: titleError
											}),
											accountTitleMismatch && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-1.5 p-2 bg-amber-50 border border-amber-200 rounded-xl text-[10.5px] text-amber-900 font-medium flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-3.5 h-3.5 text-amber-700 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"Note: Account title differs from your profile name (",
													currentUser?.displayName,
													"). Please verify your recipient bank name matches exactly to avoid transfer cancellation."
												] })]
											})
										] }),
										withdrawalMethod === "Bank" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[11px] font-bold text-slate-600 block mb-1",
											children: "Bank Name"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: withdrawalBankName,
											onChange: (e) => setWithdrawalBankName(e.target.value),
											className: "w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 bg-white focus:outline-hidden focus:ring-2 focus:ring-sky-500/30",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Meezan Bank",
													children: "Meezan Bank"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Habib Bank Limited (HBL)",
													children: "Habib Bank Limited (HBL)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "United Bank Limited (UBL)",
													children: "United Bank Limited (UBL)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Bank Alfalah",
													children: "Bank Alfalah"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Allied Bank Limited (ABL)",
													children: "Allied Bank Limited (ABL)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "MCB Bank",
													children: "MCB Bank"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Faysal Bank",
													children: "Faysal Bank"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "National Bank of Pakistan (NBP)",
													children: "National Bank of Pakistan (NBP)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Standard Chartered",
													children: "Standard Chartered"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Other Bank",
													children: "Other Bank"
												})
											]
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[11px] font-bold text-slate-600 block mb-1",
												children: withdrawalMethod === "PayPal" ? "PayPal Registered Email Address" : withdrawalMethod === "Bank" ? "Pakistani IBAN (24 Characters: PK + 2 digits + 4 letters + 16 digits)" : `${withdrawalMethod} Mobile Number (03XXXXXXXXX or +923XXXXXXXXX)`
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: withdrawalMethod === "PayPal" ? "email" : "text",
												value: withdrawalAccount,
												onChange: (e) => {
													setWithdrawalAccount(e.target.value);
													setAccountError(null);
												},
												placeholder: withdrawalMethod === "PayPal" ? "recipient@example.com" : withdrawalMethod === "Bank" ? "PK36MEZN0000001234567890" : "03001234567",
												className: "w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 bg-white focus:outline-hidden focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 font-mono"
											}),
											accountError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10.5px] font-bold text-rose-600 block mt-1",
												children: accountError
											})
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[11px] font-bold text-slate-600 block mb-1",
												children: "Confirm Account Number / IBAN (Must match above)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: withdrawalMethod === "PayPal" ? "email" : "text",
												value: confirmWithdrawalAccount,
												onChange: (e) => {
													setConfirmWithdrawalAccount(e.target.value);
													setConfirmError(null);
												},
												placeholder: withdrawalMethod === "PayPal" ? "retype recipient@example.com" : withdrawalMethod === "Bank" ? "retype PK36MEZN0000001234567890" : "retype 03001234567",
												className: "w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 bg-white focus:outline-hidden focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 font-mono"
											}),
											confirmError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10.5px] font-bold text-rose-600 block mt-1",
												children: confirmError
											}),
											confirmWithdrawalAccount && withdrawalAccount && confirmWithdrawalAccount.trim() === withdrawalAccount.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[10.5px] font-bold text-emerald-600 flex items-center gap-1 mt-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Account entries match" })]
											})
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex items-center gap-2 cursor-pointer pt-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												checked: saveDetailsForFuture,
												onChange: (e) => setSaveDetailsForFuture(e.target.checked),
												className: "w-3.5 h-3.5 rounded text-sky-600 focus:ring-sky-500"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] font-semibold text-slate-600",
												children: "Save this payout account securely for faster future withdrawals"
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-slate-50/80 p-3.5 rounded-2xl border border-slate-200 text-xs space-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] uppercase font-black text-slate-400 block tracking-wider",
											children: "Step 3: Transfer Breakdown"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between text-slate-600",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Requested Amount:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-bold text-slate-900",
												children: [
													"$",
													currentFeeDetails.gross.toFixed(2),
													" USD"
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between text-amber-700",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"Payout Transfer Fee (",
												2,
												"%):"
											] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-bold",
												children: [
													"-$",
													currentFeeDetails.feeAmount.toFixed(2),
													" USD"
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between text-slate-800 pt-1 border-t border-slate-200",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-extrabold",
												children: "Amount You Will Receive:"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
												className: "font-black text-emerald-600 text-sm",
												children: [
													"$",
													currentFeeDetails.netAmount.toFixed(2),
													" USD"
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between text-slate-500 text-[11px] pt-0.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Processing Review Time:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-bold text-slate-700",
												children: "up to 7 days"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] text-slate-500 pt-1 leading-snug border-t border-slate-200",
											children: "Transfer fees are deducted from the payout amount."
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: !canWithdraw,
									className: `w-full py-3.5 rounded-2xl font-black text-xs tap-bounce shadow-md flex items-center justify-center gap-2 transition-all ${canWithdraw ? "bg-sky-600 hover:bg-sky-700 text-white cursor-pointer shadow-sky-600/20" : "bg-slate-200 text-slate-500 cursor-not-allowed border border-slate-300"}`,
									children: canWithdraw ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDownToLine, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"Review Payout Request ($",
										withdrawalAmountUSD.toFixed(2),
										" USD) →"
									] })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-4 h-4 text-slate-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Withdrawal Requirements Incomplete (See Checklist Above)" })] })
								})
							]
						})]
					})
				]
			}),
			activeTab === "history" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-3 space-y-4 animate-fadeIn",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between px-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "font-black text-xs uppercase tracking-wider text-slate-900",
							children: [
								"Payout Requests (",
								userWithdrawals.length,
								")"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-500 font-medium",
							children: "Showing requested amount, 2% transfer fee & net payout"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: fetchMyWithdrawals,
							disabled: loadingUserWithdrawals,
							className: "text-[10px] font-bold text-sky-600 bg-sky-50 px-2 py-1 rounded-lg border border-sky-200 tap-bounce",
							children: loadingUserWithdrawals ? "Refreshing..." : "Refresh"
						})]
					}), userWithdrawals.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "bg-white rounded-2xl p-4 text-center border border-slate-200 text-xs text-slate-500",
						children: "No payout requests submitted yet."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2.5",
						children: userWithdrawals.map((w) => {
							const gross = +(w.cashAmount || (w.points || 0) / 1e4).toFixed(2);
							const fee = w.feeAmount !== void 0 ? w.feeAmount : +(gross * 2 / 100).toFixed(2);
							const net = w.netAmount !== void 0 ? w.netAmount : +(gross - fee).toFixed(2);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-white rounded-2xl p-3.5 border border-slate-200 shadow-2xs space-y-2 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-black text-slate-900",
												children: w.paymentMethod || "Payout"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `text-[9px] font-black px-2 py-0.5 rounded-full uppercase ${w.status === "Paid" ? "bg-emerald-100 text-emerald-800 border border-emerald-300" : w.status === "Rejected" ? "bg-rose-100 text-rose-800 border border-rose-300" : "bg-amber-100 text-amber-800 border border-amber-300"}`,
												children: w.status
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[10px] text-slate-400 font-mono block mt-0.5",
											children: [
												"ID: ",
												w.id,
												" • ",
												new Date(w.createdAt).toLocaleDateString()
											]
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-right",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-xs font-black text-emerald-600 block",
												children: [
													"$",
													net.toFixed(2),
													" USD"
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-slate-400 font-semibold block",
												children: "Net to Receive"
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-slate-50 p-2.5 rounded-xl border border-slate-150 space-y-1 text-[11px]",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between text-slate-600",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Requested Amount:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
													className: "text-slate-800",
													children: [
														"$",
														gross.toFixed(2),
														" USD"
													]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between text-amber-700 font-medium",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"Transfer Fee (",
													w.feePercent ?? 2,
													"%):"
												] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"-$",
													fee.toFixed(2),
													" USD"
												] })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between pt-1 border-t border-slate-200 font-bold text-slate-900",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Net Payout to Account:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
													className: "text-emerald-700 font-black",
													children: [
														"$",
														net.toFixed(2),
														" USD"
													]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between text-slate-500 text-[10px] pt-0.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Account:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono text-slate-700",
													children: w.maskedAccount || w.accountDetails || "N/A"
												})]
											}),
											w.paymentReference && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between text-emerald-700 font-semibold text-[10px] pt-0.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Payment Reference:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono",
													children: w.paymentReference
												})]
											}),
											w.rejectionReason && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "p-1.5 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 text-[10px]",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Reason:" }),
													" ",
													w.rejectionReason,
													" (Points returned to balance)"
												]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "pt-1 flex justify-end",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
											href: `mailto:joyearnlearner@gmail.com?subject=JoyEarn Withdrawal Inquiry - ${w.id}&body=Hello JoyEarn Support,%0D%0A%0D%0AMy withdrawal request ID is: ${w.id}%0D%0AAccount Title: ${w.accountName || ""}%0D%0APayout Method: ${w.paymentMethod || ""}%0D%0ANet Amount: $${net.toFixed(2)} USD%0D%0A%0D%0APlease assist with my request.`,
											className: "text-[10px] font-bold text-sky-600 hover:text-sky-800 hover:underline tap-bounce",
											children: "Contact support about this request ✉"
										})
									})
								]
							}, w.id);
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-2 border-t border-slate-200 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between px-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-black text-xs uppercase tracking-wider text-slate-900",
							children: "Verified Activity Ledger"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-500 font-semibold",
							children: walletSearchQuery.trim() ? `${filteredTransactions.length} of ${transactions.length} Records` : `${transactions.length} Records`
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: handleExportCSV,
							disabled: transactions.length === 0,
							className: `px-3.5 py-2 rounded-xl font-black text-xs tap-bounce shadow-2xs flex items-center gap-1.5 transition-all ${transactions.length === 0 ? "bg-slate-200 text-slate-400 cursor-not-allowed" : "bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-emerald-600/20"}`,
							title: "Download your transaction records as a CSV file",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Download CSV Ledger" })]
						})]
					}), filteredTransactions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white rounded-3xl p-8 text-center border border-slate-200 space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-3xl",
								children: "📝"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "font-bold text-slate-700 text-xs",
								children: walletSearchQuery.trim() ? "No matching transactions" : "No transactions yet"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-400",
								children: walletSearchQuery.trim() ? `No ledger entries matched "${walletSearchQuery.trim()}".` : "Your verified activity records, legacy saved balances, and payout history will appear here."
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2",
						children: filteredTransactions.map((tx) => {
							const isPositive = tx.points >= 0;
							const isPendingStatus = tx.status === "Pending";
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 bg-white rounded-2xl border border-slate-200/90 shadow-2xs flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 flex-wrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md ${tx.status === "Completed" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`,
												children: isPendingStatus ? "Reward Pending Verification" : tx.status
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-slate-400 font-medium",
												children: tx.date
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "font-bold text-xs text-slate-900 truncate mt-0.5",
											children: tx.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[9px] font-mono text-slate-400 truncate mt-0.5",
											children: ["Ref: ", tx.id]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: `text-xs font-black shrink-0 ${isPositive ? "text-emerald-600" : "text-rose-600"}`,
									children: [isPositive ? `+${tx.points}` : tx.points, " Pts"]
								})]
							}, tx.id);
						})
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-label": seniorMode ? "والٹ کا اہم نوٹ" : "Wallet Important Note",
				className: "bg-amber-50/95 border-2 border-amber-300 rounded-3xl p-4 shadow-xs space-y-2.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 text-amber-700 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xs font-black uppercase tracking-wider text-amber-900",
							children: seniorMode ? "اہم نوٹ — انعام اور رقم نکالنے کے اصول" : "Important Note — Reward & Withdrawal Rules"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "space-y-1 text-[11px] font-semibold text-amber-950 leading-relaxed list-disc pl-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Optional ads unlock non-cash in-app perks only (0 wallet points / $0.00 cash)" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
								"Existing saved balances remain strictly preserved (",
								activePointsPerDollar.toLocaleString(),
								" saved eligible pts = $1)"
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "$100 minimum withdrawal (1,000,000 saved eligible points required)" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Verification required before any withdrawal payout" })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] font-bold text-amber-900/90 leading-relaxed pt-1 border-t border-amber-200/80",
						dir: "rtl",
						children: "اہم نوٹ: اشتہارات صرف غیر نقدی ان ایپ پرکس دیتے ہیں (0 پوائنٹس / $0.00) • آپ کے محفوظ پوائنٹس اور ڈالر بیلنس محفوظ ہیں • کم از کم رقم نکالنے کی حد $100 (1,000,000 اہل پوائنٹس لازمی) • رقم نکالنے سے پہلے مکمل تصدیق ضروری ہے۔"
					})
				]
			}),
			showReviewStep && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-3xl p-5 w-full max-w-sm space-y-4 shadow-2xl border border-slate-200 animate-scaleUp",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-8 h-8 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center font-bold",
									children: "✓"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-black text-sm text-slate-900",
									children: "Confirm Payout Details"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setShowReviewStep(false),
								className: "p-1 rounded-full text-slate-400 hover:text-slate-600 tap-bounce",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-slate-50 rounded-2xl p-3.5 border border-slate-200 text-xs space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-slate-500",
										children: "Payout Method:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-extrabold text-slate-900",
										children: withdrawalMethod === "Bank" ? `Bank (${withdrawalBankName})` : withdrawalMethod
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-slate-500",
										children: "Account Title:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-bold text-slate-800",
										children: withdrawalAccountTitle
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-slate-500",
										children: "Account Number:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-bold text-slate-800 font-mono",
										children: withdrawalAccount
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between pt-1 border-t border-slate-200",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-slate-500",
										children: "Requested Amount:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
										className: "text-slate-900 font-black",
										children: [
											"$",
											currentFeeDetails.gross.toFixed(2),
											" USD"
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between text-amber-700",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"Payout Transfer Fee (",
										2,
										"%):"
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-bold",
										children: [
											"-$",
											currentFeeDetails.feeAmount.toFixed(2),
											" USD"
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between pt-1 border-t border-slate-200",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-bold text-slate-800",
										children: "Amount You Will Receive:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
										className: "text-emerald-600 font-black text-sm",
										children: [
											"$",
											currentFeeDetails.netAmount.toFixed(2),
											" USD"
										]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-slate-600 leading-snug",
							children: "Watching ads never mints wallet points or cash ($0.00). Payouts apply only to existing verified/approved balances ($100.00 USD minimum) after manual admin review."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowReviewStep(false),
								className: "flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs tap-bounce hover:bg-slate-50",
								children: "Back / Edit"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: isSubmitting,
								onClick: handleConfirmFinalPayout,
								className: "flex-1 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-black text-xs tap-bounce shadow flex items-center justify-center gap-1.5",
								children: isSubmitting ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3.5 h-3.5 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Submitting..." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Confirm Request" })
							})]
						})
					]
				})
			}),
			activeSummaryModal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-3xl p-5 w-full max-w-sm space-y-4 shadow-2xl border border-slate-200 animate-scaleUp",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xl",
									children: [
										activeSummaryModal === "total_earned" && "💎",
										activeSummaryModal === "today_points" && "⭐",
										activeSummaryModal === "pending_rewards" && "⏳",
										activeSummaryModal === "completed_tasks" && "✅"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
									className: "font-black text-sm text-slate-900",
									children: [
										activeSummaryModal === "total_earned" && "Total Verified Lifetime Points",
										activeSummaryModal === "today_points" && "Today's Verified Points",
										activeSummaryModal === "pending_rewards" && "Pending Verification Queue",
										activeSummaryModal === "completed_tasks" && "Verified Completed Tasks"
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setActiveSummaryModal(null),
								className: "p-1 rounded-full text-slate-400 hover:text-slate-600 tap-bounce",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
							})]
						}),
						activeSummaryModal === "total_earned" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-sky-50 rounded-2xl p-3.5 border border-sky-100 flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] uppercase font-bold text-sky-700",
											children: "All-Time Cumulative"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xl font-black text-slate-900 mt-0.5",
											children: [totalJoyPointsEarned.toLocaleString(), " JoyPoints"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[11px] font-bold text-sky-600",
											children: [
												"Approved Balance: $",
												approvedBalanceUSD.toFixed(2),
												" USD"
											]
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-3xl",
										children: "🏆"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5 bg-slate-50 p-3 rounded-2xl border border-slate-200",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-black text-[10px] uppercase tracking-wider text-slate-500 block",
										children: "Points Summary:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-600 leading-relaxed",
										children: "Rewards depend on ad revenue, are reviewed manually and are not guaranteed."
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2 pt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => {
											setActiveSummaryModal(null);
											setActiveTab("history");
										},
										className: "flex-1 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-black text-xs tap-bounce shadow",
										children: "View Ledger →"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => {
											handleExportCSV();
										},
										disabled: transactions.length === 0,
										className: "px-3 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black text-xs tap-bounce shadow flex items-center justify-center gap-1.5",
										title: "Download Transaction History (CSV)",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Download History" })]
									})]
								})
							]
						}),
						activeSummaryModal === "today_points" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-sky-50 rounded-2xl p-3.5 border border-sky-100 flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] uppercase font-bold text-sky-700",
											children: "Today's Accumulated"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xl font-black text-sky-600 mt-0.5",
											children: [
												"+",
												todayPoints.toLocaleString(),
												" Pts"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-slate-500 font-semibold",
											children: "Resets at local calendar midnight"
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-right",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-slate-400 block font-bold",
											children: "Daily Fair Cap"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
											className: "text-slate-800 text-xs font-black",
											children: [2500, " Pts"]
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-full h-2 rounded-full bg-slate-200 overflow-hidden",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-full bg-gradient-to-r from-sky-400 to-emerald-400 rounded-full",
										style: { width: `${Math.min(100, Math.round(todayPoints / 2500 * 100))}%` }
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-slate-500 leading-snug",
									children: "The daily cap ensures fair play, preventing automated bot abuse and ensuring Google Play Family Policy compliance. Complete your daily activities to maximize points today."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setActiveSummaryModal(null),
									className: "w-full py-2.5 bg-slate-900 text-white rounded-xl font-black text-xs tap-bounce shadow",
									children: "Got It ✓"
								})
							]
						}),
						activeSummaryModal === "pending_rewards" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-amber-50 rounded-2xl p-3.5 border border-amber-200 flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] uppercase font-bold text-amber-700",
											children: "Awaiting Verification"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xl font-black text-amber-700 mt-0.5",
											children: [
												pendingRequestsCount,
												" Withdrawals",
												pendingVerificationRewards.length > 0 ? ` • ${pendingVerificationRewards.length} Rewards` : ""
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] font-bold text-amber-600",
											children: pendingVerificationPoints > 0 ? `+${pendingVerificationPoints.toLocaleString()} Pts pending verification (not yet spendable)` : `Review time: up to 7 days`
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-3xl",
										children: "⏳"
									})]
								}),
								pendingRequestsCount === 0 && pendingVerificationRewards.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-bold text-slate-700",
										children: "No Pending Requests"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-400",
										children: "All your activities and approved balances are up to date."
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5 max-h-56 overflow-y-auto",
									children: [userWithdrawals.filter((w) => w.status === "Pending" || w.status === "Submitted" || w.status === "Under review").map((pt) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "font-bold text-slate-800 text-[11px] truncate",
											children: [
												"$",
												pt.cashAmount?.toFixed(2) || "0.00",
												" USD via ",
												pt.paymentMethod
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9px] text-slate-400",
											children: new Date(pt.createdAt).toLocaleDateString()
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[10px] font-black text-amber-700 bg-amber-100 px-2 py-0.5 rounded-md shrink-0",
											children: [
												pt.status,
												" (",
												"up to 7 days",
												")"
											]
										})]
									}, pt.id)), pendingVerificationRewards.map((rt) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-2.5 bg-amber-50/60 rounded-xl border border-amber-200 flex justify-between items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-bold text-slate-800 text-[11px] truncate",
												children: rt.title
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[9px] text-amber-700 font-semibold",
												children: "Pending verification — not yet credited"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[10px] font-black text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md shrink-0",
											children: [
												"+",
												rt.points,
												" Pts"
											]
										})]
									}, rt.id))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setActiveSummaryModal(null),
									className: "w-full py-2.5 bg-slate-900 text-white rounded-xl font-black text-xs tap-bounce shadow",
									children: "Close Window"
								})
							]
						}),
						activeSummaryModal === "completed_tasks" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-emerald-50 rounded-2xl p-3.5 border border-emerald-200 flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] uppercase font-bold text-emerald-700",
											children: "Verified Completed"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xl font-black text-emerald-700 mt-0.5",
											children: [completedTasksCount, " Quests"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] font-bold text-emerald-600",
											children: "100% Genuine Activity"
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-3xl",
										children: "🎯"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-bold text-slate-800",
												children: "150-Day Curriculum Quests"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-bold text-slate-800",
												children: "Verified Community Challenges"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-bold text-slate-800",
												children: "Safe STEM & Educational Goals"
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => {
										setActiveSummaryModal(null);
										onBackToHome?.();
									},
									className: "w-full py-2.5 bg-emerald-600 text-white rounded-xl font-black text-xs tap-bounce shadow",
									children: "Explore More Quests →"
								})
							]
						})
					]
				})
			})
		]
	});
};
export { WalletPage };

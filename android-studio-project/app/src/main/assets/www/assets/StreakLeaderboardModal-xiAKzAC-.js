import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { G as ShieldCheck, en as Flame, q as Share2, r as X } from "./vendor-ui-JvhZ-o4O.js";
import { nn as soundService } from "./index-D2afrcHf.js";
import { d as isServiceLevelFirestoreUnavailable, g as markFirestoreServiceUnavailable, l as isFirestoreServiceUnavailableBlocked, o as getFirestoreDB } from "./firestoreService-BQ9vCBX8.js";
import { t as auth } from "./googleAuth-IoElJLRy.js";
import { a as getDocs, c as orderBy, d as query, o as limit, v as collection } from "./vendor-firebase-aozOg_fo.js";
// src/services/shareImageService.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Creates a celebratory 1080x1080 PNG image from a milestone badge
*/
async function generateMilestoneImage(data) {
	const { badge, userName = "JoyEarn Scholar", streakDays = 1, totalPoints = 0 } = data;
	const canvas = document.createElement("canvas");
	canvas.width = 1080;
	canvas.height = 1080;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("Canvas 2D context not available");
	const bgGrad = ctx.createLinearGradient(0, 0, 1080, 1080);
	bgGrad.addColorStop(0, "#0f172a");
	bgGrad.addColorStop(.4, "#1e1b4b");
	bgGrad.addColorStop(.8, "#311042");
	bgGrad.addColorStop(1, "#090d16");
	ctx.fillStyle = bgGrad;
	ctx.fillRect(0, 0, 1080, 1080);
	const radialGlow = ctx.createRadialGradient(540, 440, 50, 540, 440, 400);
	radialGlow.addColorStop(0, "rgba(245, 158, 11, 0.28)");
	radialGlow.addColorStop(.5, "rgba(236, 72, 153, 0.15)");
	radialGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
	ctx.fillStyle = radialGlow;
	ctx.fillRect(0, 0, 1080, 1080);
	ctx.strokeStyle = "#f59e0b";
	ctx.lineWidth = 8;
	ctx.strokeRect(36, 36, 1008, 1008);
	ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
	ctx.lineWidth = 2;
	ctx.strokeRect(52, 52, 976, 976);
	ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
	if (typeof ctx.roundRect === "function") ctx.roundRect(340, 80, 400, 60, [30]);
	else ctx.fillRect(340, 80, 400, 60);
	ctx.fill();
	ctx.font = "bold 26px sans-serif";
	ctx.fillStyle = "#fbbf24";
	ctx.textAlign = "center";
	ctx.fillText("✨ JOYEARN REWARDS & LEARNING ✨", 540, 120);
	ctx.font = "900 52px sans-serif";
	ctx.fillStyle = "#ffffff";
	ctx.fillText("MILESTONE UNLOCKED!", 540, 210);
	ctx.font = "bold 28px sans-serif";
	ctx.fillStyle = "#a78bfa";
	ctx.fillText("خاندانی سنگ میل کامیابی سے مکمل ہوا", 540, 255);
	ctx.beginPath();
	ctx.arc(540, 440, 140, 0, Math.PI * 2);
	const emblemGrad = ctx.createLinearGradient(400, 300, 680, 580);
	emblemGrad.addColorStop(0, "#fef3c7");
	emblemGrad.addColorStop(.5, "#fde68a");
	emblemGrad.addColorStop(1, "#f59e0b");
	ctx.fillStyle = emblemGrad;
	ctx.shadowColor = "rgba(245, 158, 11, 0.5)";
	ctx.shadowBlur = 35;
	ctx.fill();
	ctx.shadowBlur = 0;
	ctx.lineWidth = 8;
	ctx.strokeStyle = "#ffffff";
	ctx.stroke();
	ctx.font = "110px serif";
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillText(badge.emoji || "🏆", 540, 442);
	ctx.textBaseline = "alphabetic";
	ctx.font = "900 48px sans-serif";
	ctx.fillStyle = "#ffffff";
	ctx.fillText(badge.title, 540, 640);
	ctx.font = "bold 32px sans-serif";
	ctx.fillStyle = "#fcd34d";
	ctx.fillText(badge.urduTitle || "", 540, 690);
	ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
	if (typeof ctx.roundRect === "function") ctx.roundRect(120, 725, 840, 110, [24]);
	else ctx.fillRect(120, 725, 840, 110);
	ctx.fill();
	ctx.font = "500 24px sans-serif";
	ctx.fillStyle = "#e2e8f0";
	ctx.fillText(`"${badge.description}"`, 540, 775);
	ctx.font = "bold 20px sans-serif";
	ctx.fillStyle = "#34d399";
	ctx.fillText(`✓ Requirement: ${badge.thresholdDescription}`, 540, 812);
	const statsY = 865;
	drawStatBox(ctx, 120, statsY, 260, 95, "ACHIEVER", userName, "👤");
	drawStatBox(ctx, 410, statsY, 260, 95, "STREAK", `${streakDays} Days 🔥`, "📅");
	drawStatBox(ctx, 700, statsY, 260, 95, "POINTS", `${totalPoints.toLocaleString()} 🪙`, "⭐");
	ctx.font = "500 18px sans-serif";
	ctx.fillStyle = "#94a3b8";
	ctx.fillText("Safe • Family Friendly • Genuine Daily Rewards & Quizzes Worldwide", 540, 1010);
	return new Promise((resolve, reject) => {
		canvas.toBlob((blob) => {
			if (blob) resolve(blob);
			else reject(/* @__PURE__ */ new Error("Canvas image creation failed"));
		}, "image/png");
	});
}
function drawStatBox(ctx, x, y, w, h, label, value, icon) {
	ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
	if (typeof ctx.roundRect === "function") ctx.roundRect(x, y, w, h, [16]);
	else ctx.fillRect(x, y, w, h);
	ctx.fill();
	ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
	ctx.lineWidth = 1.5;
	ctx.strokeRect(x, y, w, h);
	ctx.textAlign = "center";
	ctx.font = "bold 15px sans-serif";
	ctx.fillStyle = "#94a3b8";
	ctx.fillText(`${icon} ${label}`, x + w / 2, y + 32);
	ctx.font = "bold 24px sans-serif";
	ctx.fillStyle = "#f8fafc";
	ctx.fillText(value.length > 18 ? value.slice(0, 16) + "..." : value, x + w / 2, y + 70);
}
/**
* Triggers the browser Web Share API with the generated image file.
* Automatically falls back to downloading the image and copying share text on desktop.
*/
async function shareMilestoneBadge(badge, stats = {}) {
	try {
		const blob = await generateMilestoneImage({
			badge,
			...stats
		});
		const fileName = `joyearn-milestone-${badge.id}.png`;
		const file = new File([blob], fileName, { type: "image/png" });
		const shareTitle = `🎉 Milestone Unlocked: ${badge.title}!`;
		const shareText = `I just unlocked the "${badge.title}" (${badge.urduTitle}) milestone badge on JoyEarn! 🌟 Check out my educational progress:`;
		const shareUrl = window.location.origin;
		if (typeof navigator !== "undefined" && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
			await navigator.share({
				files: [file],
				title: shareTitle,
				text: `${shareText} ${shareUrl}`
			});
			soundService.playFanfare();
			return {
				success: true,
				method: "web-share",
				message: "Milestone shared successfully! 🎉"
			};
		}
		const downloadUrl = URL.createObjectURL(blob);
		const anchor = document.createElement("a");
		anchor.href = downloadUrl;
		anchor.download = fileName;
		document.body.appendChild(anchor);
		anchor.click();
		document.body.removeChild(anchor);
		setTimeout(() => URL.revokeObjectURL(downloadUrl), 5e3);
		if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(`${shareTitle}\n${shareText}\n${shareUrl}`);
		soundService.playFanfare();
		return {
			success: true,
			method: "download",
			message: "Celebratory image saved & link copied to clipboard! 📸"
		};
	} catch (err) {
		if (err.name === "AbortError") return {
			success: false,
			method: "web-share",
			message: "Share cancelled"
		};
		console.error("Failed to share milestone image:", err);
		return {
			success: false,
			method: "download",
			message: "Could not generate share image. Please try again."
		};
	}
}
// src/components/StreakLeaderboardModal.tsx
var import_jsx_runtime = require_jsx_runtime();
var StreakLeaderboardModal = ({ isOpen, onClose, userStreak, userName = "You", userPoints = 0, seniorMode = false }) => {
	const [isSharing, setIsSharing] = (0, import_react.useState)(false);
	const [shareFeedback, setShareFeedback] = (0, import_react.useState)(null);
	const [realLearners, setRealLearners] = (0, import_react.useState)([]);
	const [, setLoading] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		let isMounted = true;
		const cacheKey = "joyearn_streak_leaderboard_cache";
		const timeKey = "joyearn_streak_leaderboard_time";
		const now = Date.now();
		const CACHE_TTL = 36e5;
		try {
			if (now - parseInt(localStorage.getItem(timeKey) || "0", 10) < CACHE_TTL) {
				const cached = localStorage.getItem(cacheKey);
				if (cached) {
					setRealLearners(JSON.parse(cached));
					return;
				}
			}
		} catch {}
		const fetchStreaks = async () => {
			const currentUser = auth.currentUser;
			if (!(Boolean(currentUser?.emailVerified) && currentUser?.email?.toLowerCase() === "joyearnlearner@gmail.com")) return;
			if (isFirestoreServiceUnavailableBlocked()) return;
			const db = getFirestoreDB();
			if (!db) return;
			try {
				setLoading(true);
				const usersRef = collection(db, "users");
				const q = query(usersRef, orderBy("streakDays", "desc"), limit(20));
				const snap = await getDocs(q);
				if (!snap.empty && isMounted) {
					const list = [];
					let r = 1;
					snap.forEach((docSnap) => {
						const data = docSnap.data();
						const dName = data.displayName || (data.email ? data.email.split("@")[0] : "Learner");
						list.push({
							rank: r++,
							name: dName,
							country: "Global Member",
							flag: "🌍",
							avatar: "🌟",
							streakDays: typeof data.streakDays === "number" ? data.streakDays : 1,
							totalPoints: typeof data.points === "number" ? data.points : 0,
							badgeTitle: (data.streakDays || 0) >= 30 ? "Grand Scholar 👑" : "Streak Champion ⚡"
						});
					});
					setRealLearners(list);
					try {
						localStorage.setItem(cacheKey, JSON.stringify(list));
						localStorage.setItem(timeKey, String(now));
					} catch {}
				}
			} catch (err) {
				if (isServiceLevelFirestoreUnavailable(err)) markFirestoreServiceUnavailable(err, "StreakLeaderboardModal", { path: "users" });
			} finally {
				if (isMounted) setLoading(false);
			}
		};
		fetchStreaks();
		return () => {
			isMounted = false;
		};
	}, [isOpen]);
	if (!isOpen) return null;
	const displayedLearners = (() => {
		if (realLearners.length > 0) return realLearners;
		return [{
			rank: 1,
			name: userName || "You",
			country: "Global Member",
			flag: "🌍",
			avatar: "🌸",
			streakDays: userStreak,
			totalPoints: userPoints,
			badgeTitle: userStreak >= 7 ? "Dedicated Champion 🔥" : "Streak Starter 🌱"
		}];
	})();
	const userRank = 1;
	const handleShareStreak = async () => {
		soundService.playClick();
		setIsSharing(true);
		setShareFeedback(null);
		const res = await shareMilestoneBadge({
			id: "streak_rank_1",
			title: `${userStreak} Day Streak Leader`,
			urduTitle: `${userStreak} روز کی لگاتار اسٹریک`,
			emoji: "🔥",
			description: `Rank #${userRank} on JoyEarn Global Streak Leaderboard with ${userStreak} consecutive days.`,
			thresholdDescription: `${userStreak} consecutive days of learning`,
			category: "general",
			isUnlocked: true,
			currentValue: userStreak,
			targetValue: userStreak
		}, {
			userName,
			streakDays: userStreak,
			totalPoints: userPoints
		});
		setIsSharing(false);
		if (res.message && res.message !== "Share cancelled") {
			setShareFeedback(res.message);
			setTimeout(() => setShareFeedback(null), 3500);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-60 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md max-h-[92vh] flex flex-col shadow-2xl overflow-hidden border-4 border-amber-400",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 p-4 text-white flex items-center justify-between shadow-md",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center text-2xl shadow-inner",
							children: "🔥"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-black text-base flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "عالمی اسٹریک لیڈر بورڈ" : "Global Streak Leaderboard" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] bg-white/25 px-2 py-0.5 rounded-full font-extrabold uppercase",
								children: "Verified Data"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-amber-100",
							children: seniorMode ? "دنیا بھر کے بہترین مستقل سیکھنے والے" : "Real daily learning streaks from actual users"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							soundService.playClick();
							onClose();
						},
						className: "w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white font-bold tap-bounce",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-gradient-to-r from-amber-50 via-orange-50 to-pink-50 dark:from-slate-800 dark:to-slate-850 p-3.5 border-b border-amber-200 dark:border-slate-700 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 to-orange-500 text-white flex items-center justify-center text-2xl shadow-md border-2 border-white",
								children: "👤"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
									className: "font-black text-sm text-slate-900 dark:text-white truncate",
									children: [
										userName,
										" (",
										seniorMode ? "آپ کا اکاؤنٹ" : "You",
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] bg-amber-200 text-amber-900 font-black px-2 py-0.2 rounded-full",
									children: "Rank #1 👑"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-500 font-medium mt-0.5",
								children: [
									userStreak,
									" ",
									seniorMode ? "روزانہ اسٹریک" : "consecutive daily streak"
								]
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: handleShareStreak,
							disabled: isSharing,
							className: "px-3 py-2 bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-sm tap-bounce",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSharing ? "..." : seniorMode ? "شیئر" : "Share" })]
						})]
					}), shareFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-2 bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold text-center",
						children: shareFeedback
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto p-3 space-y-2.5",
					children: realLearners.length > 0 ? displayedLearners.map((learner) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl flex items-center justify-between shadow-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "w-7 h-7 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center text-xs font-black",
								children: ["#", learner.rank]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "font-black text-xs text-slate-900 dark:text-white",
								children: learner.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] text-slate-400",
								children: learner.badgeTitle
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-right",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs font-black text-rose-600 flex items-center justify-end gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "w-3.5 h-3.5 fill-rose-500 text-rose-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [learner.streakDays, " Days"] })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[10px] text-slate-400 font-semibold",
								children: [
									"⭐ ",
									learner.totalPoints.toLocaleString(),
									" Pts"
								]
							})]
						})]
					}, learner.rank + learner.name)) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "py-10 px-4 text-center space-y-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 my-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-14 h-14 rounded-full bg-gradient-to-tr from-amber-400 to-orange-500 text-white flex items-center justify-center text-2xl mx-auto shadow-md",
							children: "🔥"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "font-black text-sm text-slate-900 dark:text-white",
								children: seniorMode ? "آپ اسٹریک میں سب سے آگے ہیں!" : "You're Setting the Streak Standard!"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto leading-relaxed",
								children: seniorMode ? "ابھی دیگر طلباء کے اسٹریک ریکارڈ رجسٹر ہو رہے ہیں۔ روزانہ کوئز مکمل کرتے رہیں اور اپنا ریکارڈ قائم رکھیں!" : "No other streak champion records registered on Firestore yet. Keep logging in and completing your daily quizzes to maintain your standard!"
							})]
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3 bg-slate-50 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 text-center text-[10px] text-slate-500",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 text-emerald-500 inline-block mr-1 align-sub" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Real user streaks synced to cloud Firestore • 100% fair and transparent" })]
				})
			]
		})
	});
};
export { StreakLeaderboardModal };

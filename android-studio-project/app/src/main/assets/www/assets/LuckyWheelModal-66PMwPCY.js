import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { En as Clock, I as Sparkles, Nn as CircleCheck, c as VolumeX, l as Volume2 } from "./vendor-ui-JvhZ-o4O.js";
import { t as hapticService } from "./haptics-CkedR46p.js";
import { t as VirtualCurrencyDisclaimer } from "./VirtualCurrencyDisclaimer-CHUgQ37F.js";
import { i as getTodayWheelSectors } from "./data-videos-D0VzAOkh.js";
import { en as adMobManager } from "./index-C-t0lOK-.js";
import { t as AdMobRewardedModal } from "./AdMobRewardedModal-kOkGcknB.js";
// src/components/LuckyWheelModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var getDailySegments = () => {
	const sectors = getTodayWheelSectors();
	const emojis = [
		"⭐",
		"💎",
		"🍀",
		"🏆",
		"⚡",
		"🎁",
		"🌟",
		"🌸"
	];
	return sectors.map((sec, i) => ({
		id: i,
		label: sec.label,
		points: sec.points,
		color: sec.color,
		textColor: sec.textColor,
		emoji: emojis[i % emojis.length]
	}));
};
var SEGMENTS = getDailySegments();
var LuckyWheelModal = ({ onEarnPoints, onVerifiedRewardedAd, onClose, seniorMode, hasSpunToday, onSpinCompleted, onTriggerJackpotConfetti, userUid = null }) => {
	const [isSpinning, setIsSpinning] = (0, import_react.useState)(false);
	const [rotation, setRotation] = (0, import_react.useState)(0);
	const [winningSegment, setWinningSegment] = (0, import_react.useState)(null);
	const [showCelebration, setShowCelebration] = (0, import_react.useState)(false);
	const [timeUntilTomorrow, setTimeUntilTomorrow] = (0, import_react.useState)("");
	const [isMuted, setIsMuted] = (0, import_react.useState)(false);
	const todayDateStr = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const [hasUsedExtraSpinToday, setHasUsedExtraSpinToday] = (0, import_react.useState)(() => {
		try {
			return localStorage.getItem("joyearn_wheel_extra_spin_date") === todayDateStr;
		} catch {
			return false;
		}
	});
	const [extraSpinUnlocked, setExtraSpinUnlocked] = (0, import_react.useState)(false);
	const [showRewardedModal, setShowRewardedModal] = (0, import_react.useState)(false);
	const effectiveHasSpun = hasSpunToday && !extraSpinUnlocked;
	const audioCtxRef = (0, import_react.useRef)(null);
	const playTickSound = () => {
		if (isMuted) return;
		try {
			if (!audioCtxRef.current) {
				const AudioCtx = window.AudioContext || window.webkitAudioContext;
				if (AudioCtx) audioCtxRef.current = new AudioCtx();
			}
			if (audioCtxRef.current && audioCtxRef.current.state === "suspended") audioCtxRef.current.resume();
			if (audioCtxRef.current) {
				const osc = audioCtxRef.current.createOscillator();
				const gain = audioCtxRef.current.createGain();
				osc.type = "triangle";
				osc.frequency.setValueAtTime(500, audioCtxRef.current.currentTime);
				osc.frequency.exponentialRampToValueAtTime(100, audioCtxRef.current.currentTime + .05);
				gain.gain.setValueAtTime(.08, audioCtxRef.current.currentTime);
				gain.gain.exponentialRampToValueAtTime(.001, audioCtxRef.current.currentTime + .05);
				osc.connect(gain);
				gain.connect(audioCtxRef.current.destination);
				osc.start();
				osc.stop(audioCtxRef.current.currentTime + .05);
			}
		} catch {}
	};
	const playWinFanfare = () => {
		if (isMuted) return;
		try {
			if (!audioCtxRef.current) {
				const AudioCtx = window.AudioContext || window.webkitAudioContext;
				if (AudioCtx) audioCtxRef.current = new AudioCtx();
			}
			if (audioCtxRef.current) [
				440,
				554.37,
				659.25,
				880
			].forEach((freq, idx) => {
				const osc = audioCtxRef.current.createOscillator();
				const gain = audioCtxRef.current.createGain();
				const startTime = audioCtxRef.current.currentTime + idx * .1;
				osc.type = "sine";
				osc.frequency.setValueAtTime(freq, startTime);
				gain.gain.setValueAtTime(.12, startTime);
				gain.gain.exponentialRampToValueAtTime(.001, startTime + .25);
				osc.connect(gain);
				gain.connect(audioCtxRef.current.destination);
				osc.start(startTime);
				osc.stop(startTime + .25);
			});
		} catch {}
	};
	(0, import_react.useEffect)(() => {
		const updateCountdown = () => {
			const now = /* @__PURE__ */ new Date();
			const diffMs = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime();
			const hours = Math.floor(diffMs / 36e5);
			const minutes = Math.floor(diffMs % 36e5 / 6e4);
			const seconds = Math.floor(diffMs % 6e4 / 1e3);
			setTimeUntilTomorrow(`${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`);
		};
		updateCountdown();
		const interval = setInterval(updateCountdown, 1e3);
		return () => clearInterval(interval);
	}, []);
	const handleSpin = () => {
		if (isSpinning || effectiveHasSpun) return;
		hapticService.medium();
		setIsSpinning(true);
		setShowCelebration(false);
		setWinningSegment(null);
		const segmentCount = SEGMENTS.length;
		const chosenIndex = Math.floor(Math.random() * segmentCount);
		const chosenSegment = SEGMENTS[chosenIndex];
		const segmentAngle = 360 / segmentCount;
		const targetOffset = 360 - (chosenIndex * segmentAngle + segmentAngle / 2);
		const finalRotation = rotation + 2160 + (targetOffset - rotation % 360 + 360) % 360;
		setRotation(finalRotation);
		const tickInterval = setInterval(() => {
			playTickSound();
		}, 180);
		setTimeout(() => {
			clearInterval(tickInterval);
		}, 3200);
		setTimeout(() => {
			setIsSpinning(false);
			setWinningSegment(chosenSegment);
			setShowCelebration(true);
			playWinFanfare();
			hapticService.vibrate([
				100,
				50,
				100,
				50,
				150
			]);
			setExtraSpinUnlocked(false);
			onEarnPoints(chosenSegment.points, seniorMode ? `لکی وہیل ایکٹیویٹی XP: +${chosenSegment.points} XP` : `Lucky Wheel Activity XP: +${chosenSegment.points} XP`);
			if (chosenSegment.points >= 50 || chosenSegment.id === 3) onTriggerJackpotConfetti?.();
			onSpinCompleted();
		}, 4e3);
	};
	const segmentAngle = 360 / SEGMENTS.length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 overflow-y-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-gradient-to-b from-white via-slate-50 to-pink-50 rounded-3xl w-full max-w-sm p-5 text-center shadow-2xl border-4 border-fuchsia-300 relative space-y-4 my-auto animate-arcade-screen-in",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: onClose,
					className: "absolute top-3 right-3 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 font-bold z-20 tap-bounce",
					children: "✕"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setIsMuted(!isMuted),
					className: "absolute top-3 left-3 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 z-20 tap-bounce",
					title: isMuted ? "Unmute sounds" : "Mute sounds",
					children: isMuted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "w-4 h-4 text-gray-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-4 h-4 text-fuchsia-600" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1 pt-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-fuchsia-100 to-pink-100 rounded-full text-fuchsia-800 text-xs font-black shadow-2xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-fuchsia-600 animate-spin-slow" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "روزانہ اسپن" : "Daily Spin" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-black text-2xl text-slate-900 tracking-tight flex items-center justify-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🎡" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "لکی وہیل" : "Lucky Wheel" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-500 font-medium",
							children: seniorMode ? "اپنا خوش قسمت انعام جیتنے کے لیے چرخہ گھمائیں!" : "Spin the wheel once a day to win bonus reward points!"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "relative flex items-center justify-center py-2 select-none",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-68 h-68 rounded-full bg-gradient-to-tr from-amber-400 via-fuchsia-500 to-rose-500 p-2 shadow-xl relative flex items-center justify-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `absolute -top-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none drop-shadow-md ${isSpinning ? "animate-pulse-subtle" : ""}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-6 h-7 bg-amber-400 clip-triangle shadow-sm border border-amber-500 transform rotate-180",
								style: { clipPath: "polygon(50% 100%, 0 0, 100% 0)" }
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-3.5 h-3.5 rounded-full bg-rose-600 border-2 border-white -mt-5" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-full h-full rounded-full relative overflow-hidden shadow-inner bg-slate-900",
							style: {
								transform: `rotate(${rotation}deg)`,
								transition: isSpinning ? "transform 4s cubic-bezier(0.12, 0.8, 0.15, 1)" : "none"
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
									viewBox: "0 0 200 200",
									className: "w-full h-full",
									children: SEGMENTS.map((seg, i) => {
										const startAngle = i * segmentAngle * Math.PI / 180;
										const endAngle = (i + 1) * segmentAngle * Math.PI / 180;
										const pathData = `M 100 100 L ${100 + 100 * Math.cos(startAngle)} ${100 + 100 * Math.sin(startAngle)} A 100 100 0 0 1 ${100 + 100 * Math.cos(endAngle)} ${100 + 100 * Math.sin(endAngle)} Z`;
										const midAngleDeg = i * segmentAngle + segmentAngle / 2;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
											d: pathData,
											fill: seg.color,
											stroke: "#ffffff",
											strokeWidth: "1.5"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
											transform: `rotate(${midAngleDeg} 100 100)`,
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
												x: "162",
												y: "104",
												fill: seg.textColor,
												fontSize: "9.5",
												fontWeight: "900",
												textAnchor: "middle",
												transform: `rotate(90 162 100)`,
												filter: "drop-shadow(0px 1px 1px rgba(0,0,0,0.5))",
												children: [
													seg.emoji,
													" ",
													seg.label
												]
											})
										})] }, seg.id);
									})
								}),
								Array.from({ length: 16 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "absolute w-2 h-2 rounded-full bg-white shadow-xs",
									style: {
										top: `${50 - 46 * Math.cos(i * 22.5 * Math.PI / 180)}%`,
										left: `${50 + 46 * Math.sin(i * 22.5 * Math.PI / 180)}%`,
										transform: "translate(-50%, -50%)",
										opacity: .9
									}
								}, i)),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 border-4 border-white shadow-md flex items-center justify-center text-lg z-10",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "animate-pulse",
										children: "💎"
									})
								})
							]
						})]
					})
				}),
				showCelebration && winningSegment && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 text-white p-3.5 rounded-2xl shadow-lg space-y-1.5 animate-badge-pop border-2 border-emerald-300",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-2xl",
							children: [
								"🎉 ",
								winningSegment.emoji,
								" 🎊"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-base font-black",
							children: seniorMode ? `مبارک ہو! آپ نے +${winningSegment.points} پوائنٹس جیتے!` : `Congratulations! Won +${winningSegment.points} Points!`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-emerald-100 font-semibold",
							children: seniorMode ? "یہ پوائنٹس آپ کے والٹ بیلنس میں جمع ہو چکے ہیں 👛" : "Points credited to your live reward balance instantly! 👛"
						})
					]
				}),
				effectiveHasSpun ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-slate-100 border border-slate-200 rounded-2xl p-3.5 text-center space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-center gap-1.5 text-slate-700 text-xs font-extrabold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "آج کا بنیادی اسپن مکمل ہو چکا ہے" : "Today's Spin Completed" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500",
							children: seniorMode ? "آپ کل دوبارہ چرخہ گھما سکتے ہیں!" : "Daily spin resets every night at 12:00 AM."
						}),
						adMobManager.getConfig().adsEnabled && !hasUsedExtraSpinToday && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setShowRewardedModal(true),
							className: "w-full py-2.5 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-slate-950 font-black rounded-xl text-xs shadow-md tap-bounce flex items-center justify-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 fill-slate-950" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "ویڈیو دیکھیں اور +1 اضافی اسپن حاصل کریں (1 بار روزانہ)" : "Watch Video for +1 Extra Spin (1/Day) 🎬" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1 rounded-full text-xs font-black text-rose-600",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								seniorMode ? "اگلا اسپن:" : "Next Spin:",
								" ",
								timeUntilTomorrow
							] })]
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2 pt-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: handleSpin,
						disabled: isSpinning,
						className: `w-full py-4 bg-gradient-to-r from-fuchsia-600 via-pink-600 to-rose-500 hover:from-fuchsia-700 hover:to-rose-600 text-white font-black rounded-2xl shadow-lg shadow-pink-500/30 text-base tap-bounce flex items-center justify-center gap-2 ${isSpinning ? "opacity-80 cursor-wait" : "hover:scale-[1.02]"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-5 h-5 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSpinning ? seniorMode ? "چرخہ گھوم رہا ہے..." : "Spinning Wheel..." : extraSpinUnlocked ? seniorMode ? "اضافی اسپن گھمائیں! 🌟" : "SPIN EXTRA WHEEL! 🌟" : seniorMode ? "ابھی چرخہ گھمائیں" : "SPIN THE WHEEL" })]
					}), extraSpinUnlocked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-gray-500 font-medium",
						children: "Bonus spin unlocked • Enjoy your reward!"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VirtualCurrencyDisclaimer, {
					variant: "badge",
					language: seniorMode ? "ur" : "en",
					className: "rounded-xl py-2 px-3 bg-slate-950 border border-amber-400/80 shadow-sm"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdMobRewardedModal, {
					isOpen: showRewardedModal,
					onClose: () => setShowRewardedModal(false),
					onRewardEarned: (_pts, verified) => {
						if (verified?.sdkVerified && verified.adStatus === "reward_earned") onVerifiedRewardedAd?.(verified);
						try {
							localStorage.setItem("joyearn_wheel_extra_spin_date", todayDateStr);
						} catch {}
						setHasUsedExtraSpinToday(true);
						setExtraSpinUnlocked(true);
						setShowCelebration(false);
						setWinningSegment(null);
						setShowRewardedModal(false);
					},
					baseRewardPoints: 0,
					perkLabel: seniorMode ? "1 اضافی لکی اسپن (غیر نقدی)" : "1 Extra Bonus Spin (Non-Cash)",
					format: "rewarded",
					placement: "lucky_wheel_extra_spin",
					seniorMode,
					userUid
				})
			]
		})
	});
};
export { LuckyWheelModal };

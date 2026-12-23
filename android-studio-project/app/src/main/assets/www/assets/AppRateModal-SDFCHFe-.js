import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { Gt as Heart, I as Sparkles, M as Star, Nn as CircleCheck, O as ThumbsUp, r as X, xt as MessageSquareHeart } from "./vendor-ui-JvhZ-o4O.js";
import { nn as soundService } from "./index-jklvJBEf.js";
// src/components/AppRateModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var AppRateModal = ({ onClose, onRateCompleted, seniorMode, completedActivitiesCount }) => {
	const [rating, setRating] = (0, import_react.useState)(5);
	const [hoverRating, setHoverRating] = (0, import_react.useState)(5);
	const [feedbackSubmitted, setFeedbackSubmitted] = (0, import_react.useState)(false);
	const [feedbackNote, setFeedbackNote] = (0, import_react.useState)("");
	const [isSubmittingFeedback, setIsSubmittingFeedback] = (0, import_react.useState)(false);
	const ratingDescriptions = {
		1: {
			en: "Could be better",
			ur: "بہتر ہو سکتا ہے"
		},
		2: {
			en: "Okay experience",
			ur: "ٹھیک ہے"
		},
		3: {
			en: "Good app!",
			ur: "اچھی ایپ ہے"
		},
		4: {
			en: "Great experience!",
			ur: "بہترین تجربہ!"
		},
		5: {
			en: "Loved it! Outstanding ⭐",
			ur: "لاجواب! بہت پسند آئی ⭐"
		}
	};
	const handleRateOnPlayStore = () => {
		soundService.playFanfare();
		localStorage.setItem("joyearn_rate_status", "rated");
		localStorage.setItem("joyearn_rate_date", (/* @__PURE__ */ new Date()).toISOString());
		const playStoreUrl = "https://play.google.com/store/apps/details?id=com.joyearn.rewards.learning";
		if (typeof window !== "undefined") try {
			window.open(playStoreUrl, "_blank", "noopener,noreferrer");
		} catch {}
		onClose();
	};
	const handleRemindLater = () => {
		soundService.playClick();
		localStorage.setItem("joyearn_rate_status", "remind_later");
		localStorage.setItem("joyearn_rate_remind_time", String(Date.now()));
		onClose();
	};
	const handleNoThanks = () => {
		soundService.playClick();
		localStorage.setItem("joyearn_rate_status", "declined");
		onClose();
	};
	const handleSubmitLowRatingFeedback = (e) => {
		e.preventDefault();
		soundService.playClick();
		setIsSubmittingFeedback(true);
		setTimeout(() => {
			setIsSubmittingFeedback(false);
			setFeedbackSubmitted(true);
			localStorage.setItem("joyearn_rate_status", "feedback_sent");
			setTimeout(() => {
				onClose();
			}, 2e3);
		}, 600);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-60 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto animate-fade-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-gradient-to-b from-white via-rose-50/40 to-white rounded-3xl w-full max-w-sm p-6 text-center shadow-2xl border-4 border-amber-300 relative space-y-4 my-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: handleRemindLater,
					className: "absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 font-bold z-20 tap-bounce",
					title: "Close",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative mx-auto w-16 h-16 rounded-3xl bg-gradient-to-tr from-amber-400 to-yellow-500 flex items-center justify-center shadow-xl shadow-amber-400/40 text-3xl border-2 border-white",
					children: ["⭐", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-rose-500 border-2 border-white flex items-center justify-center text-xs text-white",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: "w-3.5 h-3.5 fill-current" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-900 rounded-full text-xs font-black",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-amber-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? `آپ نے ${completedActivitiesCount} سرگرمیاں مکمل کر لیں! 🎉` : `${completedActivitiesCount} Activities Completed! 🎉` })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-black text-2xl text-slate-900 tracking-tight",
							children: seniorMode ? "کیا آپ کو JoyEarn پسند آئی؟" : "Enjoying JoyEarn?"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-600 leading-relaxed max-w-xs mx-auto",
							children: seniorMode ? "اگر آپ ہماری صاف ستھری تعلیمی سرگرمیوں اور انعامات سے لطف اندوز ہو رہے ہیں تو پلے اسٹور پر 5 اسٹار ریٹنگ سے ہماری حوصلہ افزائی کریں۔" : "If you love our fun quizzes, educational videos, and fair rewards, your 5-star rating on Google Play helps us grow and keeps everything free for everyone!"
						})
					]
				}),
				!feedbackSubmitted ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2 py-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center justify-center gap-2",
							children: [
								1,
								2,
								3,
								4,
								5
							].map((star) => {
								const isLit = star <= (hoverRating || rating);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onMouseEnter: () => setHoverRating(star),
									onMouseLeave: () => setHoverRating(rating),
									onClick: () => {
										soundService.playClick();
										setRating(star);
										setHoverRating(star);
									},
									className: "p-1 tap-bounce transition-transform hover:scale-125 focus:outline-none",
									title: `Rate ${star} star`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `w-9 h-9 transition-colors ${isLit ? "text-amber-400 fill-amber-400 drop-shadow-sm" : "text-slate-300 stroke-slate-300"}` })
								}, star);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-black text-amber-700 min-h-[1.25rem]",
							children: seniorMode ? ratingDescriptions[hoverRating || rating].ur : ratingDescriptions[hoverRating || rating].en
						}),
						rating >= 4 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 pt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: handleRateOnPlayStore,
								className: "w-full py-3.5 px-4 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-white font-black rounded-2xl shadow-xl shadow-amber-500/30 text-sm tap-bounce flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThumbsUp, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "گوگل پلے پر 5 اسٹار ریٹ کریں ⭐" : "Rate 5 Stars on Google Play ⭐" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[10px] text-emerald-700 font-extrabold",
								children: seniorMode ? "💙 مفت تعلیم کی حوصلہ افزائی کے لیے شکریہ!" : "💙 Thank you for supporting free learning!"
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleSubmitLowRatingFeedback,
							className: "space-y-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-left text-xs space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-bold text-slate-800 flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquareHeart, { className: "w-3.5 h-3.5 text-rose-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "How can we make JoyEarn better?" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									value: feedbackNote,
									onChange: (e) => setFeedbackNote(e.target.value),
									placeholder: "Tell us what you'd like improved...",
									rows: 2,
									className: "w-full text-xs p-2 rounded-lg border border-slate-300 focus:outline-none focus:border-amber-500"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: isSubmittingFeedback,
								className: "w-full py-2.5 bg-slate-900 text-white font-extrabold rounded-xl text-xs tap-bounce",
								children: isSubmittingFeedback ? "Sending Feedback..." : "Send Feedback to Developers"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-center gap-4 pt-2 text-xs font-semibold text-slate-500",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleRemindLater,
									className: "hover:text-slate-800 underline decoration-slate-300 tap-bounce",
									children: seniorMode ? "بعد میں یاد دلائیں" : "Remind me later"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "•" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleNoThanks,
									className: "hover:text-slate-800 underline decoration-slate-300 tap-bounce",
									children: seniorMode ? "شکریہ، نہیں" : "No, thanks"
								})
							]
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-2 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-8 h-8 text-emerald-600 mx-auto" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-black text-slate-900 text-sm",
							children: "Thank You for Your Feedback!"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-600",
							children: "Our engineering team reads every message to ensure JoyEarn is smooth and enjoyable."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-[10px] text-slate-400 border-t border-slate-100 pt-2 flex items-center justify-center gap-1",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Official Google Play Review Prompt • Non-intrusive" })
				})
			]
		})
	});
};
export { AppRateModal };

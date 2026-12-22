import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { C as TriangleAlert, Nn as CircleCheck, r as X } from "./vendor-ui-JvhZ-o4O.js";
import { _ as acceptUgcTerms, nn as soundService } from "./index-B0yvYM2v.js";
// src/components/CommunitySafetyModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var CommunitySafetyModal = ({ isOpen, onClose, onConfirm, onAgree, isSafetyGate = false, seniorMode = false }) => {
	const [agreed, setAgreed] = (0, import_react.useState)(false);
	if (!isOpen) return null;
	const handleConfirm = () => {
		soundService.playClick();
		acceptUgcTerms();
		if (onConfirm) onConfirm();
		if (onAgree) onAgree();
		if (!onConfirm && !onAgree) onClose();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-slate-900 border-2 border-slate-700 rounded-3xl p-5 max-w-md w-full max-h-[90vh] flex flex-col space-y-4 shadow-2xl text-white",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between pb-3 border-b border-slate-800",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-9 h-9 rounded-2xl bg-gradient-to-tr from-pink-500 to-rose-600 flex items-center justify-center text-lg shadow-sm",
							children: "🛡️"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "font-black text-sm sm:text-base leading-tight text-white flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "کمیونٹی سیفٹی گائیڈ لائنز" : "Community Safety Guidelines" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800",
								children: "All-Ages"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-400 font-medium",
							children: seniorMode ? "خاندانی تحفظ اور باوقار تعلیمی ماحول" : "Zero-Tolerance Policy for Vulgar, Obscene, or Harmful Content"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							soundService.playClick();
							onClose();
						},
						className: "w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white tap-bounce text-xs font-bold",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3 bg-rose-950/60 border border-rose-800/80 rounded-2xl flex items-start gap-2.5 text-xs text-rose-200",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 text-rose-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "leading-snug",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "JoyEarn is an all-ages learning platform" }), " shared by children, students, parents, and seniors. Inappropriate or vulgar content will result in immediate rejection and account suspension."]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto space-y-2.5 text-xs text-slate-300 pr-1 leading-relaxed",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
								className: "font-black text-white text-xs flex items-center gap-1.5 text-rose-400",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🚫" }), " 1. No Nudity, Sexual or Suggestive Content"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-400",
								children: "Videos with nudity, immodest dress, sexually suggestive poses, provocative gestures, or adult themes are strictly prohibited."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
								className: "font-black text-white text-xs flex items-center gap-1.5 text-amber-400",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🤐" }), " 2. No Vulgarity, Obscenity or Abusive Language"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-400",
								children: "Cursing, profanity, vulgar slang, insults, hateful comments, or verbal abuse in any language are completely barred from all audio and titles."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
								className: "font-black text-white text-xs flex items-center gap-1.5 text-blue-400",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🌿" }), " 3. Wholesome, Family & Educational Content Only"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-400",
								children: "We welcome cooking recipes, gardening, home crafts, nature, science experiments, study vlogs, wholesome humor, and creative learning activities."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
								className: "font-black text-white text-xs flex items-center gap-1.5 text-purple-400",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "⚠️" }), " 4. No Dangerous, Disturbing or Violent Material"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-400",
								children: "Dangerous stunts, weapons, physical fighting, blood, animal cruelty, tobacco, gambling, or frightening content are prohibited."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
								className: "font-black text-white text-xs flex items-center gap-1.5 text-emerald-400",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🛡️" }), " 5. Moderation, Reporting & Creator Appeals"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-400",
								children: "Automated keyword filtering assists moderation and is not 100% accurate. Community reports, creator blocking, repeat-offender flagging, and creator appeals are reviewed before final enforcement."
							})]
						})
					]
				}),
				isSafetyGate ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-2 border-t border-slate-800 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-start gap-2.5 cursor-pointer select-none p-2 bg-slate-950 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: agreed,
							onChange: (e) => setAgreed(e.target.checked),
							className: "mt-0.5 rounded text-pink-600 focus:ring-0 w-4 h-4 cursor-pointer accent-pink-600 shrink-0"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] text-slate-300 font-semibold leading-snug",
							children: "I have read and agree to the Community Safety Guidelines. I confirm my video will be 100% family-friendly, educational, and free of any vulgar or inappropriate material."
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => {
								soundService.playClick();
								onClose();
							},
							className: "flex-1 py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold rounded-xl text-xs tap-bounce",
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: handleConfirm,
							disabled: !agreed,
							className: "flex-1 py-2.5 bg-gradient-to-r from-pink-600 to-rose-600 hover:brightness-110 disabled:opacity-40 text-white font-black rounded-xl text-xs tap-bounce shadow-md flex items-center justify-center gap-1.5 transition-all",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Continue to Camera" })]
						})]
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pt-2 border-t border-slate-800",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							soundService.playClick();
							onClose();
						},
						className: "w-full py-2.5 bg-gradient-to-r from-pink-600 to-rose-600 hover:brightness-110 text-white font-black rounded-xl text-xs tap-bounce shadow-md",
						children: "Close Guidelines"
					})
				})
			]
		})
	});
};
export { CommunitySafetyModal as t };

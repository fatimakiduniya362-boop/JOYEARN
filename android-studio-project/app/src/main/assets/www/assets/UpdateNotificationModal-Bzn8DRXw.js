import "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { En as Clock, I as Sparkles, K as ShieldAlert, Nn as CircleCheck, cn as ExternalLink, fn as Download, r as X } from "./vendor-ui-JvhZ-o4O.js";
import { dt as openPlayStoreUpdate, nn as soundService } from "./index-BC1qT_OT.js";
require_react();
var import_jsx_runtime = require_jsx_runtime();
var UpdateNotificationModal = ({ isOpen, evaluation, seniorMode = false, onDismissOptional, onClose }) => {
	if (!isOpen || !evaluation.hasUpdate) return null;
	const isCritical = evaluation.isMandatory;
	const handleUpdateNow = () => {
		soundService.playClick();
		openPlayStoreUpdate(evaluation.playStoreUrl);
	};
	const handleLater = () => {
		if (isCritical) return;
		soundService.playClick();
		onDismissOptional(evaluation.latestVersion);
		onClose?.();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[90] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200",
		onClick: isCritical ? void 0 : handleLater,
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "joyearn-update-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl border-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-white ${isCritical ? "border-rose-500" : "border-emerald-500"}`,
			onClick: (e) => e.stopPropagation(),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `p-4 text-white flex items-start justify-between gap-3 ${isCritical ? "bg-gradient-to-r from-rose-600 via-red-600 to-orange-600" : "bg-gradient-to-r from-emerald-600 via-teal-500 to-sky-600"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center shrink-0 shadow-inner",
						children: isCritical ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-6 h-6 text-white" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-6 h-6 text-white" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] font-black uppercase tracking-wider bg-black/25 px-2 py-0.5 rounded-md inline-block mb-1",
						children: isCritical ? seniorMode ? "ضروری سیکیورٹی اپ ڈیٹ" : "Critical Required Update" : seniorMode ? "نئی اپ ڈیٹ دستیاب ہے" : "Google Play Release"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "joyearn-update-title",
						className: "font-black text-base leading-tight",
						children: evaluation.releaseTitle || "New JoyEarn Update Available!"
					})] })]
				}), !isCritical && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: handleLater,
					"aria-label": "Dismiss update notification",
					className: "w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white shrink-0 tap-bounce",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-4 space-y-3.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] font-bold text-slate-400 uppercase block",
								children: seniorMode ? "موجودہ ورژن" : "Installed"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
								className: "font-mono text-slate-700 dark:text-slate-300",
								children: ["v", evaluation.currentVersion]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-slate-400 font-black",
								children: "→"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-right",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase block",
									children: seniorMode ? "نیا ورژن" : "Latest"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
									className: "font-mono text-emerald-600 dark:text-emerald-400",
									children: ["v", evaluation.latestVersion]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-600 dark:text-slate-300 leading-relaxed",
						children: evaluation.releaseMessage
					}),
					evaluation.changelog.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 block",
							children: seniorMode ? "اس اپ ڈیٹ میں نیا کیا ہے" : "What's New"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "space-y-1 text-xs text-slate-700 dark:text-slate-200",
							children: evaluation.changelog.map((line, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-start gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "leading-snug",
									children: line
								})]
							}, idx))
						})]
					}),
					evaluation.releaseDate && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5 text-[11px] text-slate-400 font-semibold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Released: ", evaluation.releaseDate] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 pt-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleUpdateNow,
							className: `w-full py-3 rounded-2xl font-black text-xs text-white shadow-lg flex items-center justify-center gap-2 tap-bounce ${isCritical ? "bg-gradient-to-r from-rose-600 to-orange-600 hover:brightness-105" : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-105"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-4 h-4" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isCritical ? seniorMode ? "ابھی اپ ڈیٹ کریں (Google Play)" : "Update Now on Google Play" : seniorMode ? "اپ ڈیٹ دیکھیں / اپ ڈیٹ کریں" : "View Update" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3.5 h-3.5 opacity-85" })
							]
						}), !isCritical && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleLater,
							className: "w-full py-2.5 rounded-2xl font-bold text-xs text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 tap-bounce",
							children: seniorMode ? "بعد میں یاد دلائیں" : "Later"
						})]
					})
				]
			})]
		})
	});
};
export { UpdateNotificationModal };

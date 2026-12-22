import "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { G as ShieldCheck, I as Sparkles, In as CircleAlert, Nn as CircleCheck, jt as Lock, on as Eye, rn as FileText } from "./vendor-ui-JvhZ-o4O.js";
import { nn as soundService } from "./index-BC1qT_OT.js";
require_react();
var import_jsx_runtime = require_jsx_runtime();
var PrivacyPolicyModal = ({ onClose, seniorMode }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 overflow-y-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white rounded-3xl w-full max-w-md p-5 shadow-2xl border-4 border-rose-300 relative space-y-4 my-auto max-h-[85vh] flex flex-col",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => {
						soundService.playClick();
						onClose();
					},
					className: "absolute top-3 right-3 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 font-bold z-20 tap-bounce",
					children: "✕"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center space-y-1 shrink-0 pt-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-black",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 text-emerald-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Google Play Compliant • 2026 Edition" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-black text-xl text-slate-900",
							children: seniorMode ? "پرائیویسی پالیسی اور ڈیٹا سیفٹی" : "Privacy Policy & Data Safety"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-500",
							children: "JoyEarn — Family Friendly Rewards & Learning"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto text-left text-xs text-slate-600 space-y-3 pr-1 leading-relaxed",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
									className: "font-extrabold text-slate-800 flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5 text-rose-500" }), "1. Information We Collect"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "JoyEarn collects minimal user details required strictly for account management and reward payouts:" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
									className: "list-disc pl-4 space-y-0.5 text-slate-500",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Google Account display name & email (when user elects to Continue with Google)." }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "In-app points, activity streak, and transaction history." }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Local cache preferences (language, sound preferences, theme)." }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Sponsor enquiry details (business name, link, email, optional phone and message) are stored only to reply to the enquiry." })
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
								className: "font-extrabold text-slate-800 flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5 text-blue-500" }), "2. How We Use & Protect Data"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Your data is never sold, leased, or rented to third-party data brokers. All communications with Google APIs and servers use industry-standard HTTPS TLS encryption. Sponsor enquiry details (business name, link, email, optional phone and message) are stored only to reply to the enquiry." })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
								className: "font-extrabold text-slate-800 flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5 text-emerald-500" }), "3. Content & Community Safety"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "JoyEarn contains zero age-restricted, violent, gambling, or adult content. All videos, quizzes, and learning challenges are vetted for general wholesome viewing." })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 bg-amber-50 border border-amber-200 rounded-2xl space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
									className: "font-extrabold text-amber-900 flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-amber-600" }), "4. JoyPoints Loyalty Perks & Legacy Balances"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-amber-900 font-bold",
									children: "Ongoing JoyPoints earned from learning, quizzes, and verified tasks are non-cash digital loyalty points with no fixed cash value."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-slate-700 text-[11px] font-semibold leading-relaxed",
									children: "JoyPoints may be redeemed in the JoyPoints Loyalty Perks Store (in-app themes, badges, avatar frames, and study packs). Watching ads never grants wallet points or cash ($0.00)."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-slate-600 text-[11px] leading-relaxed",
									children: "Existing legacy USD wallet balances (10,000 legacy eligible points = $1.00 USD; minimum $100.00 USD withdrawal with manual verification) remain safely preserved and are never wiped."
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
								className: "font-extrabold text-slate-800 flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-3.5 h-3.5 text-indigo-500" }), "5. Google Play Billing & In-App Purchases"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "All optional purchases (such as Remove Ads or JoyPass) are processed securely through official Google Play In-App Billing denominated in US Dollars ($ USD). JoyPoints earned through learning are free and require zero purchase." })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
								className: "font-extrabold text-slate-800 flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "w-3.5 h-3.5 text-purple-500" }), "6. Account & Data Deletion (Play Policy)"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								"Users may permanently delete their account and associated data directly inside Settings via \"Delete My Account & Personal Data\", or without signing in via our public web deletion portal at:",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-blue-600",
									children: "https://joyearn.fatimakiduniya362.workers.dev/delete-account"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								"Support & privacy contact: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-rose-600",
									children: "joyearnlearner@gmail.com"
								})
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
								className: "font-extrabold text-slate-800 flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 text-emerald-500" }), "7. Family-Friendly UGC, Moderation & Safety"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Signed-in creators may publish family-friendly videos, reels, and vlogs via Camera Studio, Gallery Upload, or verified links only after accepting our Terms of Use and Community Guidelines. Automated keyword filtering assists moderation and is not 100% accurate. Community reports, creator blocking, repeat-offender flagging, and creator appeals protect users across all feeds." })]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "shrink-0 pt-2 border-t border-slate-100",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							soundService.playClick();
							onClose();
						},
						className: "w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-extrabold rounded-2xl text-xs tap-bounce shadow-sm",
						children: seniorMode ? "سمجھ گیا / بند کریں" : "I Understand & Agree"
					})
				})
			]
		})
	});
};
export { PrivacyPolicyModal };

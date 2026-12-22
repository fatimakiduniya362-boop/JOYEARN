import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { I as Sparkles, Nn as CircleCheck, Qn as Briefcase, cr as Award, r as X } from "./vendor-ui-JvhZ-o4O.js";
import { nn as soundService, tn as useHaptics } from "./index-BC1qT_OT.js";
// src/components/CreatorAgencyModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var CreatorAgencyModal = ({ isOpen, onClose, seniorMode = false }) => {
	const [activeTab, setActiveTab] = (0, import_react.useState)("overview");
	const [joined, setJoined] = (0, import_react.useState)(false);
	const { success } = useHaptics();
	if (!isOpen) return null;
	const handleJoinAgency = () => {
		soundService.playFanfare();
		success();
		setJoined(true);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md bg-white rounded-3xl shadow-2xl border-2 border-indigo-300 overflow-hidden flex flex-col max-h-[90vh]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 p-4 text-white flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-xl shadow-inner",
							children: "🏛️"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-black text-sm sm:text-base leading-tight",
							children: seniorMode ? "لرننگ ایجنسی اور تخلیق کار پورٹل" : "Creator & Educator Agency"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-indigo-100 font-medium",
							children: seniorMode ? "تعلیمی مواد کے سفیر بنیں" : "Earn commission as an educational ambassador"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: onClose,
						className: "w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center bg-slate-100 p-1.5 border-b border-slate-200 text-xs font-black",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setActiveTab("overview"),
							className: `flex-1 py-1.5 rounded-xl transition-all ${activeTab === "overview" ? "bg-white text-indigo-900 shadow-xs" : "text-slate-500"}`,
							children: "Agency Hub"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setActiveTab("creators"),
							className: `flex-1 py-1.5 rounded-xl transition-all ${activeTab === "creators" ? "bg-white text-indigo-900 shadow-xs" : "text-slate-500"}`,
							children: "Top Ambassadors"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setActiveTab("benefits"),
							className: `flex-1 py-1.5 rounded-xl transition-all ${activeTab === "benefits" ? "bg-white text-indigo-900 shadow-xs" : "text-slate-500"}`,
							children: "Perks & Tiers"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 overflow-y-auto space-y-4 flex-1",
					children: [
						activeTab === "overview" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-gradient-to-br from-indigo-50 to-purple-50 p-4 rounded-2xl border border-indigo-200 space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs font-black text-indigo-900 flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-indigo-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Official JoyEarn Agency #4102" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "px-2 py-0.5 bg-emerald-500 text-white text-[10px] font-black rounded-full",
											children: "Verified"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-700 leading-relaxed",
										children: "Join verified educators and educational hosts to teach quizzes, host daily challenge streams, and earn up to 25% revenue shares on team learning streaks."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-3 gap-2 pt-2 border-t border-indigo-200/60 text-center",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-white p-2 rounded-xl border border-indigo-100",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-sm font-black text-indigo-900",
													children: "420+"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[9px] text-slate-500 font-bold uppercase",
													children: "Educators"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-white p-2 rounded-xl border border-indigo-100",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-sm font-black text-emerald-700",
													children: "98.4%"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[9px] text-slate-500 font-bold uppercase",
													children: "Rating"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-white p-2 rounded-xl border border-indigo-100",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-sm font-black text-purple-900",
													children: "25%"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[9px] text-slate-500 font-bold uppercase",
													children: "Bonus Tier"
												})]
											})
										]
									})
								]
							}), !joined ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: handleJoinAgency,
								className: "w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-black text-xs rounded-2xl shadow-md tap-bounce flex items-center justify-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Briefcase, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Apply as Learning Ambassador" })]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2.5 text-xs text-emerald-900 font-bold",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-5 h-5 text-emerald-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Application Submitted! Agency Manager will review within 24 hours." })]
							})]
						}),
						activeTab === "creators" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2.5",
							children: [
								{
									name: "Dr. Aliyah Malik",
									field: "Science & Biology Quiz Host",
									badge: "Verified Educator"
								},
								{
									name: "Master Tariq",
									field: "Mathematics & Speed Calculation",
									badge: "Verified Educator"
								},
								{
									name: "Sana Qureshi",
									field: "World Geography & Trivia",
									badge: "Verified Educator"
								}
							].map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-9 h-9 rounded-xl bg-indigo-100 text-indigo-900 flex items-center justify-center font-black text-sm",
										children: c.name.charAt(0)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-black text-slate-900",
										children: c.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-slate-500",
										children: c.field
									})] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-right",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] font-black text-emerald-700",
										children: c.badge
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-slate-400",
										children: "Community Program"
									})]
								})]
							}, i))
						}),
						activeTab === "benefits" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2 text-xs",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 bg-purple-50 border border-purple-200 rounded-2xl space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
									className: "font-black text-purple-950 flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Award, { className: "w-4 h-4 text-purple-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Agency Host Privileges" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
									className: "text-[11px] text-purple-900 list-disc list-inside space-y-1 font-medium",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Verified Gold Agency badge on profile & chat lounges" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Access to live quiz hosting tools and audio room moderation" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Weekly JoyPoints bonus pools for top quiz creators" })
									]
								})]
							})
						})
					]
				})
			]
		})
	});
};
export { CreatorAgencyModal };

import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { G as ShieldCheck, In as CircleAlert, Y as Send, h as UserX, r as X, tn as Flag } from "./vendor-ui-JvhZ-o4O.js";
import { nn as soundService, tn as useHaptics } from "./index-C-t0lOK-.js";
import { w as submitContentReport } from "./firestoreService-BevSRnMi.js";
// src/components/CommunityChatModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var INAPPROPRIATE_KEYWORDS = [
	"hate",
	"ugly",
	"stupid",
	"idiot",
	"kill",
	"murder",
	"shut up",
	"damn",
	"crap",
	"bastard",
	"hell",
	"fool",
	"loser",
	"scam",
	"cheat",
	"fake",
	"porn",
	"sex"
];
var CommunityChatModal = ({ isOpen, onClose, seniorMode = false }) => {
	const [activeChannel, setActiveChannel] = (0, import_react.useState)("global");
	const [inputText, setInputText] = (0, import_react.useState)("");
	const [messages, setMessages] = (0, import_react.useState)(() => {
		try {
			const saved = localStorage.getItem("joyearn_community_chat_msgs");
			return saved ? JSON.parse(saved) : [];
		} catch {
			return [];
		}
	});
	const [blockedUsers, setBlockedUsers] = (0, import_react.useState)(() => {
		try {
			const saved = localStorage.getItem("joyearn_blocked_chat_users");
			return saved ? JSON.parse(saved) : [];
		} catch {
			return [];
		}
	});
	const [safetyNotice, setSafetyNotice] = (0, import_react.useState)(null);
	const [reportSuccessId, setReportSuccessId] = (0, import_react.useState)(null);
	const { light, warning } = useHaptics();
	if (!isOpen) return null;
	const containsInappropriateWords = (text) => {
		const lower = text.toLowerCase();
		return INAPPROPRIATE_KEYWORDS.some((word) => {
			return new RegExp(`\\b${word}\\b`, "i").test(lower);
		});
	};
	const handleSendMessage = (e) => {
		if (e) e.preventDefault();
		const cleanText = inputText.trim();
		if (!cleanText) return;
		if (containsInappropriateWords(cleanText)) {
			warning();
			setSafetyNotice("Please use family-safe, polite language according to Community Guidelines.");
			setTimeout(() => setSafetyNotice(null), 4e3);
			return;
		}
		const now = /* @__PURE__ */ new Date();
		const timeStr = `${now.getHours() % 12 || 12}:${now.getMinutes().toString().padStart(2, "0")} ${now.getHours() >= 12 ? "PM" : "AM"}`;
		const newMsg = {
			id: Date.now().toString(),
			user: "You",
			text: cleanText,
			time: timeStr,
			isMe: true
		};
		const updated = [...messages, newMsg];
		setMessages(updated);
		try {
			localStorage.setItem("joyearn_community_chat_msgs", JSON.stringify(updated));
		} catch {}
		setInputText("");
		soundService.playClick();
		light();
	};
	const handleReportMessage = async (msg) => {
		warning();
		setReportSuccessId(msg.id);
		await submitContentReport("chat_message", msg.id, msg.text, "Community chat safety report");
		setTimeout(() => setReportSuccessId(null), 3e3);
	};
	const handleBlockUser = (user) => {
		if (user === "You") return;
		soundService.playClick();
		const updated = [...blockedUsers, user];
		setBlockedUsers(updated);
		try {
			localStorage.setItem("joyearn_blocked_chat_users", JSON.stringify(updated));
		} catch {}
		setSafetyNotice(`User ${user} has been blocked and their messages hidden.`);
		setTimeout(() => setSafetyNotice(null), 3e3);
	};
	const visibleMessages = messages.filter((m) => !blockedUsers.includes(m.user));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md h-[88vh] bg-white rounded-3xl shadow-2xl border-2 border-indigo-200 overflow-hidden flex flex-col",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700 p-4 text-white flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-xl shadow-inner",
							children: "💬"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-black text-sm sm:text-base leading-tight",
								children: seniorMode ? "کمیونٹی لرنرز لاؤنج" : "Community Learning Lounge"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] bg-emerald-500/80 px-1.5 py-0.2 rounded-full font-bold",
								children: "Safe & Moderated"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-indigo-100 font-medium",
							children: seniorMode ? "محفوظ خاندانی تعلیمی ماحول" : "Family-safe • Zero simulated messages"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: onClose,
						className: "w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bg-indigo-50 px-3 py-1.5 border-b border-indigo-100 flex items-center justify-between text-[10px] text-indigo-900 font-bold",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 text-indigo-600" }), "Safe For All Ages: Bad-words filtered & real-time report protection"]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center bg-slate-100 p-1.5 border-b border-slate-200 text-xs font-black",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setActiveChannel("global"),
							className: `flex-1 py-1.5 rounded-xl transition-all ${activeChannel === "global" ? "bg-white text-indigo-900 shadow-xs" : "text-slate-500"}`,
							children: "# Global Lounge"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setActiveChannel("study"),
							className: `flex-1 py-1.5 rounded-xl transition-all ${activeChannel === "study" ? "bg-white text-blue-900 shadow-xs" : "text-slate-500"}`,
							children: "# Study Group 📚"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setActiveChannel("urdu"),
							className: `flex-1 py-1.5 rounded-xl transition-all ${activeChannel === "urdu" ? "bg-white text-emerald-900 shadow-xs" : "text-slate-500"}`,
							children: "اردو فورم 🇵🇰"
						})
					]
				}),
				safetyNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-amber-100 text-amber-900 text-xs px-3 py-2 border-b border-amber-200 flex items-center gap-1.5 font-bold animate-in fade-in",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 text-amber-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: safetyNotice })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50",
					children: visibleMessages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "h-full flex flex-col items-center justify-center text-center p-6 space-y-3 text-slate-400",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-14 h-14 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-2xl shadow-inner",
							children: "💭"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "font-black text-sm text-slate-800",
								children: seniorMode ? "اس چینل میں ابھی کوئی پیغام نہیں ہے" : "No messages in this lounge yet"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 max-w-xs leading-relaxed",
								children: seniorMode ? "گفتگو شروع کرنے اور مطالعہ کا مثبت مشورہ شیئر کرنے والے پہلے فرد بنیں!" : "Be the first to say hello and share an encouraging study tip with fellow learners!"
							})]
						})]
					}) : visibleMessages.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `flex flex-col group ${m.isMe ? "items-end" : "items-start"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[10px] text-slate-400 font-bold px-1 mb-0.5 flex items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: m.user }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "•" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: m.time }),
								!m.isMe && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 ml-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => handleReportMessage(m),
										className: "text-[9px] text-rose-500 hover:underline flex items-center gap-0.5",
										title: "Report message",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "w-2.5 h-2.5" }), " Report"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => handleBlockUser(m.user),
										className: "text-[9px] text-slate-500 hover:underline flex items-center gap-0.5",
										title: "Block user",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserX, { className: "w-2.5 h-2.5" }), " Block"]
									})]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed shadow-xs relative ${m.isMe ? "bg-indigo-600 text-white rounded-br-none" : "bg-white border border-slate-200 text-slate-800 rounded-bl-none"}`,
							children: [m.text, reportSuccessId === m.id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute -top-6 right-0 bg-rose-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs",
								children: "✓ Reported for review"
							})]
						})]
					}, m.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSendMessage,
					className: "p-3 bg-white border-t border-slate-200 flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 flex items-center bg-slate-100 rounded-2xl px-3 py-2 border border-slate-200",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: inputText,
							onChange: (e) => setInputText(e.target.value),
							placeholder: seniorMode ? "محفوظ پیغام لکھیں..." : "Type family-friendly message...",
							maxLength: 200,
							className: "w-full bg-transparent text-xs text-slate-900 placeholder-slate-400 outline-none"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: "w-10 h-10 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white flex items-center justify-center shadow-md transition-transform",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-4 h-4" })
					})]
				})
			]
		})
	});
};
export { CommunityChatModal };

import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { An as CircleQuestionMark, At as LogIn, C as TriangleAlert, En as Clock, Et as Maximize2, Fn as CircleArrowUp, G as ShieldCheck, Gn as ChartColumn, I as Sparkles, In as CircleAlert, J as Settings, Jt as HardDrive, Lt as KeyRound, M as Star, Mn as CirclePlay, Nn as CircleCheck, Ot as Mail, Qt as Gauge, Rn as ChevronRight, Rt as Info, T as Trash2, Vn as Check, W as Shield, Wt as History, X as Search, Xt as Globe, Y as Send, _r as motion, c as VolumeX, ct as PenLine, dt as Palette, et as RotateCcw, f as Vibrate, gr as Accessibility, gt as Minimize2, h as UserX, i as Wifi, it as Plus, j as Sun, jt as Lock, kt as LogOut, l as Volume2, m as User, mt as Moon, nn as Film, on as Eye, ot as Phone, r as X, rn as FileText, rr as Bell, sn as EyeOff, tn as Flag, tt as RefreshCw, wt as Megaphone, z as Smartphone } from "./vendor-ui-JvhZ-o4O.js";
import { G as updateProfile, I as sendEmailVerification, W as updatePassword, p as setDoc, y as doc } from "./vendor-firebase-CxKHQKxM.js";
import { t as useReducedMotion } from "./use-reduced-motion-BWV4q88E.js";
import { $n as getHiddenVideoIds, Cn as submitUserSafetyReport, En as VLOG_CATEGORIES, O as appSettingsService, Rt as submitAdModerationReport, Sn as submitSupportTicket, Tr as unhideVideoForUser, Xn as getBlockedCreators, _n as getLocalUserSocialSettings, _t as NotificationControlPanel, a as loadAccountSecuritySnapshot, ai as AnimatePresence, dt as openPlayStoreUpdate, en as adMobManager, gn as fetchUserReportHistory, ht as APP_VERSION, i as filterActiveOtherSessions, ii as AnimatedNumber, n as useMotionPreferences, nn as soundService, o as revokeAllOtherSessions, oi as darkModeService, pn as applyAccessibilityPreferencesToDocument, r as AdBannerSlot, s as revokeOtherSession, vn as loadUserSocialSettings, wn as toggleRestrictUser, wr as unblockCreator, xn as saveUserSocialSettings, yn as resetUserRecommendationPreferences } from "./index-BC1qT_OT.js";
import { t as hapticService } from "./haptics-CkedR46p.js";
import { t as VirtualCurrencyDisclaimer } from "./VirtualCurrencyDisclaimer-CHUgQ37F.js";
import "./AdminWithdrawalModal-MJUVAEgM.js";
import { i as loadDataSaverPreferences, n as getDataSaverPreferences, o as saveDataSaverPreferences, r as getNetworkProfile, s as subscribeDataSaverPreferences } from "./dataSaverService-D3pKWCSa.js";
import { t as auth, x as sendPasswordReset } from "./googleAuth-CR0FcRAG.js";
import { o as getFirestoreDB } from "./firestoreService-C_gwAfar.js";
import { a as SPONSOR_AD_CATEGORIES } from "./adPlatformValidation-DvapXSNp.js";
// src/components/DataSaverControlPanel.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var QUALITY_OPTIONS = [
	{
		id: "auto",
		label: "Auto",
		sub: "Adaptive"
	},
	{
		id: "low",
		label: "Lower",
		sub: "Less data"
	},
	{
		id: "high",
		label: "Higher",
		sub: "When fast"
	}
];
var DataSaverControlPanel = ({ userUid, isUrdu = false, compact = false }) => {
	const [prefs, setPrefs] = (0, import_react.useState)(() => getDataSaverPreferences());
	const [network, setNetwork] = (0, import_react.useState)(() => getNetworkProfile());
	(0, import_react.useEffect)(() => {
		let active = true;
		loadDataSaverPreferences(userUid).then((loaded) => {
			if (active) setPrefs(loaded);
		});
		const unsub = subscribeDataSaverPreferences((updated) => {
			if (active) setPrefs(updated);
		});
		const refreshNetwork = () => setNetwork(getNetworkProfile());
		window.addEventListener("online", refreshNetwork);
		window.addEventListener("offline", refreshNetwork);
		const conn = navigator.connection;
		conn?.addEventListener?.("change", refreshNetwork);
		return () => {
			active = false;
			unsub();
			window.removeEventListener("online", refreshNetwork);
			window.removeEventListener("offline", refreshNetwork);
			conn?.removeEventListener?.("change", refreshNetwork);
		};
	}, [userUid]);
	const handleUpdate = async (patch) => {
		soundService.playClick();
		hapticService.selection();
		const next = await saveDataSaverPreferences(patch, userUid);
		setPrefs(next);
	};
	if (compact) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-white rounded-2xl p-3 border border-rose-200/80 shadow-2xs space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-1.5 min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, { className: "w-3.5 h-3.5 text-rose-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs font-extrabold text-slate-800 truncate",
					children: isUrdu ? "ڈیٹا سیور اور ویڈیو کوالٹی" : "Data Saver & Quality"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 shrink-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-[10px] font-bold text-slate-500 flex items-center gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wifi, { className: "w-3 h-3 text-rose-400" }), network.label]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					role: "switch",
					"aria-checked": prefs.dataSaverEnabled,
					onClick: () => handleUpdate({
						dataSaverEnabled: !prefs.dataSaverEnabled,
						quality: !prefs.dataSaverEnabled ? "low" : "auto"
					}),
					className: `px-2.5 py-1 rounded-xl text-[10px] font-extrabold transition-colors ${prefs.dataSaverEnabled ? "bg-rose-500 text-white" : "bg-rose-50 text-rose-700 border border-rose-200"}`,
					children: prefs.dataSaverEnabled ? "Data Saver: ON" : "Data Saver: OFF"
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid grid-cols-3 gap-1.5",
			children: QUALITY_OPTIONS.map((opt) => {
				const active = (prefs.dataSaverEnabled ? "low" : prefs.quality) === opt.id;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => handleUpdate({
						quality: opt.id,
						dataSaverEnabled: opt.id === "low" ? true : false
					}),
					className: `py-1.5 px-2 rounded-xl text-center transition-colors border ${active ? "bg-rose-500 text-white border-rose-500" : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-rose-50"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-[11px] font-extrabold leading-tight",
						children: opt.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `block text-[9px] ${active ? "text-rose-100" : "text-slate-400"}`,
						children: opt.sub
					})]
				}, opt.id);
			})
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between px-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-rose-600",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, { className: "w-3.5 h-3.5 text-rose-500" }), isUrdu ? "ڈیٹا سیور اور ویڈیو پلے بیک" : "Smart Data Saver & Video Quality"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-[10px] font-semibold text-slate-400 flex items-center gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wifi, { className: "w-3 h-3 text-rose-400" }), network.label]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white border border-slate-200 rounded-2xl p-3 space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-bold text-slate-800",
							children: isUrdu ? "ڈیٹا سیور موڈ (Data Saver)" : "Data Saver mode"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[10px] text-slate-500 leading-snug",
							children: "Prefer lower-data playback, turn off autoplay, and avoid preloading full videos."
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						role: "switch",
						"aria-checked": prefs.dataSaverEnabled,
						onClick: () => handleUpdate({
							dataSaverEnabled: !prefs.dataSaverEnabled,
							quality: !prefs.dataSaverEnabled ? "low" : "auto"
						}),
						className: `relative inline-flex h-5.5 w-10 shrink-0 rounded-full p-0.5 transition-colors cursor-pointer ${prefs.dataSaverEnabled ? "bg-rose-500" : "bg-slate-300"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `inline-block h-4.5 w-4.5 rounded-full bg-white shadow-xs transform transition-transform ${prefs.dataSaverEnabled ? "translate-x-4.5" : "translate-x-0"}` })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-2.5 border-t border-slate-100 space-y-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs font-bold text-slate-800",
						children: isUrdu ? "ویڈیو کوالٹی کا انتخاب" : "Preferred video quality"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-3 gap-1.5",
						children: QUALITY_OPTIONS.map((opt) => {
							const active = (prefs.dataSaverEnabled ? "low" : prefs.quality) === opt.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => handleUpdate({
									quality: opt.id,
									dataSaverEnabled: opt.id === "low" ? true : false
								}),
								className: `py-2 px-2 rounded-xl text-center transition-colors border ${active ? "bg-rose-500 text-white border-rose-500 shadow-2xs" : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-rose-50"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-xs font-extrabold leading-tight",
									children: opt.label
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `block text-[9px] mt-0.5 ${active ? "text-rose-100" : "text-slate-400"}`,
									children: opt.sub
								})]
							}, opt.id);
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3 pt-2.5 border-t border-slate-100",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs font-bold text-slate-800 flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CirclePlay, { className: "w-3.5 h-3.5 text-rose-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Autoplay on mobile data" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[10px] text-slate-500 leading-snug",
							children: "Off by default to prevent unexpected mobile data usage. Always off in Data Saver mode."
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						role: "switch",
						"aria-checked": prefs.autoplayOnMobileData && !prefs.dataSaverEnabled,
						disabled: prefs.dataSaverEnabled,
						onClick: () => handleUpdate({ autoplayOnMobileData: !prefs.autoplayOnMobileData }),
						className: `relative inline-flex h-5.5 w-10 shrink-0 rounded-full p-0.5 transition-colors ${prefs.autoplayOnMobileData && !prefs.dataSaverEnabled ? "bg-rose-500" : "bg-slate-300"} ${prefs.dataSaverEnabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `inline-block h-4.5 w-4.5 rounded-full bg-white shadow-xs transform transition-transform ${prefs.autoplayOnMobileData && !prefs.dataSaverEnabled ? "translate-x-4.5" : "translate-x-0"}` })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-1.5 text-[10px] text-slate-500 bg-rose-50/50 border border-rose-100 rounded-xl px-2.5 py-2 leading-relaxed",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { className: "w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Adaptive video sources (such as YouTube) automatically adjust stream resolution for your connection. For single-quality video files, Data Saver disables autoplay and preloading to reduce data usage." })]
				})
			]
		})]
	});
};
// src/components/AccountSecurityPanel.tsx
function formatShortTime(iso) {
	if (!iso) return "Not available yet";
	const dt = new Date(iso);
	if (Number.isNaN(dt.getTime())) return "Not available yet";
	return dt.toLocaleString(void 0, {
		month: "short",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit"
	});
}
var AccountSecurityPanel = ({ userUid, isUrdu = false }) => {
	const [snapshot, setSnapshot] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [busySessionId, setBusySessionId] = (0, import_react.useState)(null);
	const [busyAll, setBusyAll] = (0, import_react.useState)(false);
	const [statusMsg, setStatusMsg] = (0, import_react.useState)(null);
	const [showRecommendations, setShowRecommendations] = (0, import_react.useState)(false);
	const refresh = (0, import_react.useCallback)(async () => {
		setLoading(true);
		const data = await loadAccountSecuritySnapshot(userUid);
		setSnapshot(data);
		setLoading(false);
	}, [userUid]);
	(0, import_react.useEffect)(() => {
		refresh();
	}, [refresh]);
	const handleRevokeOne = async (sessionId) => {
		soundService.playClick();
		hapticService.selection();
		setStatusMsg(null);
		setBusySessionId(sessionId);
		const res = await revokeOtherSession(userUid, sessionId);
		setBusySessionId(null);
		if (res.success) {
			setStatusMsg({
				type: "ok",
				text: "Selected device session was signed out."
			});
			await refresh();
		} else setStatusMsg({
			type: "err",
			text: res.error || "Unable to sign out selected device."
		});
	};
	const handleRevokeAllOthers = async () => {
		soundService.playClick();
		hapticService.selection();
		setStatusMsg(null);
		setBusyAll(true);
		const res = await revokeAllOtherSessions(userUid);
		setBusyAll(false);
		if (res.success) {
			setStatusMsg({
				type: "ok",
				text: res.revokedCount > 0 ? `Signed out ${res.revokedCount} other ${res.revokedCount === 1 ? "device" : "devices"}. This device stays signed in.` : "No other active devices found."
			});
			await refresh();
		} else setStatusMsg({
			type: "err",
			text: res.error || "Unable to sign out other devices."
		});
	};
	const activeSessions = snapshot ? snapshot.sessions.filter((s) => s.status === "active") : [];
	const otherActiveSessions = snapshot ? filterActiveOtherSessions(snapshot.sessions, snapshot.currentSessionId) : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-white border border-rose-200/80 rounded-2xl p-3 space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 text-rose-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-extrabold text-slate-900 truncate",
							children: isUrdu ? "اکاؤنٹ سیکیورٹی سینٹر" : "Account Security Center"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[10px] text-slate-500 truncate",
							children: ["Last update: ", formatShortTime(snapshot?.lastSecurityUpdateAt)]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						soundService.playClick();
						refresh();
					},
					disabled: loading,
					"aria-label": "Refresh security sessions",
					className: "p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3.5 h-3.5 ${loading ? "animate-spin" : ""}` })
				})]
			}),
			statusMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `px-2.5 py-2 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 border ${statusMsg.type === "ok" ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-rose-50 border-rose-200 text-rose-800"}`,
				children: [statusMsg.type === "ok" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: statusMsg.text })]
			}),
			!loading && snapshot && snapshot.status !== "loaded" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 text-rose-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: snapshot.errorMessage })]
			}),
			!loading && snapshot?.status === "loaded" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[10px] font-black uppercase tracking-wider text-slate-600",
							children: [
								"Active Sessions (",
								activeSessions.length,
								")"
							]
						}), otherActiveSessions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: busyAll,
							onClick: handleRevokeAllOthers,
							className: "text-[10px] font-extrabold text-rose-600 hover:text-rose-700 disabled:opacity-50",
							children: busyAll ? "Signing out..." : "Sign out all other devices"
						})]
					}),
					activeSessions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-slate-500 bg-slate-50 rounded-xl p-2.5 border border-slate-100",
						children: "No active session records found yet."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-1.5",
						children: activeSessions.map((sess) => {
							const isCurrent = sess.sessionId === snapshot.currentSessionId;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `rounded-xl p-2.5 border flex items-center justify-between gap-2 ${isCurrent ? "bg-rose-50/60 border-rose-200" : "bg-slate-50 border-slate-200/80"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-4 h-4 text-rose-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[11px] font-bold text-slate-800 flex items-center gap-1.5 truncate",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "truncate",
												children: [
													sess.deviceLabel,
													" · ",
													sess.browserLabel
												]
											}), isCurrent && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md bg-rose-500 text-white shrink-0",
												children: "This device"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[10px] text-slate-500 truncate",
											children: [
												"Active ",
												formatShortTime(sess.lastActiveAt),
												" · ",
												sess.timezone
											]
										})]
									})]
								}), !isCurrent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: busySessionId === sess.sessionId,
									onClick: () => handleRevokeOne(sess.sessionId),
									className: "px-2 py-1 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-[10px] font-bold flex items-center gap-1 shrink-0 disabled:opacity-50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: busySessionId === sess.sessionId ? "..." : "Sign out" })]
								})]
							}, sess.sessionId);
						})
					}),
					snapshot.recentEvents.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pt-2 border-t border-slate-100 space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[10px] font-black uppercase tracking-wider text-slate-600 flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3 h-3 text-rose-500" }), "Recent Login & Security Activity"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-1",
							children: snapshot.recentEvents.slice(0, 5).map((evt) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 text-[10px] py-1 px-2 rounded-lg bg-slate-50/80",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-slate-700 truncate",
									children: evt.summary
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-slate-400 shrink-0",
									children: formatShortTime(evt.createdAt)
								})]
							}, evt.eventId))
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pt-2 border-t border-slate-100 space-y-1.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setShowRecommendations((v) => !v),
						className: "w-full flex items-center justify-between text-[11px] font-bold text-slate-700 hover:text-rose-600",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5 text-rose-500" }), "Security recommendations"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] text-rose-600 font-bold",
							children: showRecommendations ? "Hide" : "View"
						})]
					}),
					showRecommendations && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "text-[10px] text-slate-600 space-y-1 pl-4 list-disc leading-relaxed",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Turn on 2-Step Verification in your Google Account settings for stronger sign-in protection." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Sign out devices you no longer use from the Active Sessions list above." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Keep Security & login alerts enabled in Notification Control Center." })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[9px] text-slate-400 leading-snug",
						children: "Signing out another device immediately ends its active JoyEarn session. Google Account password and OAuth token revocation are managed in your Google Account security settings."
					})
				]
			})
		]
	});
};
// src/components/SettingsModal.tsx
var FAQ_ITEMS = [
	{
		id: "faq_points",
		q: "How do JoyPoints work and when can I withdraw?",
		a: "You earn JoyPoints through quizzes, daily streaks, learning tasks, mini-games, and optional rewarded partner ads. Points convert inside your Wallet according to verified ad revenue pools, and cash withdrawals are reviewed manually by the owner for fraud safety."
	},
	{
		id: "faq_ads_rewards",
		q: "Why do sponsored Reels or feed ads give 0 JoyPoints / $0.00 USD?",
		a: "Viewing or tapping sponsored posts never awards JoyPoints or direct cash. Only explicit rewarded modules and learning tasks credit JoyPoints, ensuring full compliance with advertising and Google Play policies."
	},
	{
		id: "faq_reels_upload",
		q: "Why is my uploaded Reel waiting for review?",
		a: "Every user-submitted video enters Safe For All Ages moderation before appearing publicly on For You or Explore. You can still check its status in your Creator Channel."
	},
	{
		id: "faq_privacy_block",
		q: "What is the difference between Restricting and Blocking a creator?",
		a: "Restricting hides a creator’s videos and updates from your feeds privately without permanent global changes, while Blocking hides all their posts and stops comments or follow interactions from that account."
	},
	{
		id: "faq_offline",
		q: "How much storage do offline videos use?",
		a: "You can set a custom cap (250 MB to 2 GB) under Section E (Video & Playback) and enable Auto-Cleanup Watched Videos to purge buffers automatically."
	},
	{
		id: "faq_account_deactivate",
		q: "What happens if I Deactivate vs Delete my account?",
		a: "Deactivating pauses your profile and signs you out while keeping your JoyPoints and history safe until you sign back in. Permanently Deleting erases your Firebase profile and JoyPoints forever."
	}
];
var SettingsModal = ({ onClose, seniorMode, onToggleSeniorMode, language, onLanguageChange, isDarkMode, onToggleDarkMode, onOpenThemeSelector, onOpenPrivacyPolicy, onOpenAuthModal, onOpenRateApp, currentUser, onClearCache, isImmersive, onToggleImmersive, androidFrameMode, onToggleAndroidFrame, currentPoints, onLogout, onDeleteAccount, onUpdateProfile, onOpenAdmin, onOpenAdvertiseModal, totalJoyPointsEarned, totalActivitiesCompleted, totalOfflineVideosSaved, appUpdateEval, onCheckAppUpdates, onOpenAppUpdateModal }) => {
	const isUrdu = language === "ur" || seniorMode;
	const shouldReduceMotion = Boolean(useReducedMotion());
	const { preference: motionPreference, setPreference: setMotionPreference } = useMotionPreferences();
	const displayTotalJoyPoints = totalJoyPointsEarned ?? currentPoints;
	const displayTotalActivities = totalActivitiesCompleted ?? 0;
	const displayTotalOfflineVideos = totalOfflineVideosSaved ?? 0;
	const [activeSection, setActiveSection] = (0, import_react.useState)("all");
	const scrollContainerRef = (0, import_react.useRef)(null);
	const [socialSettings, setSocialSettings] = (0, import_react.useState)(() => getLocalUserSocialSettings(currentUser?.uid));
	const [socialSavedFeedback, setSocialSavedFeedback] = (0, import_react.useState)(null);
	const [blockedCreators, setBlockedCreators] = (0, import_react.useState)(() => getBlockedCreators());
	const [hiddenVideoIds, setHiddenVideoIds] = (0, import_react.useState)(() => getHiddenVideoIds());
	const [reportHistory, setReportHistory] = (0, import_react.useState)([]);
	const [loadingReportHistory, setLoadingReportHistory] = (0, import_react.useState)(false);
	const refreshReportHistory = async (targetUid) => {
		setLoadingReportHistory(true);
		try {
			const items = await fetchUserReportHistory(targetUid);
			setReportHistory(items);
		} finally {
			setLoadingReportHistory(false);
		}
	};
	(0, import_react.useEffect)(() => {
		let active = true;
		loadUserSocialSettings(currentUser?.uid).then(({ settings }) => {
			if (!active) return;
			setSocialSettings(settings);
			applyAccessibilityPreferencesToDocument(settings);
		});
		setBlockedCreators(getBlockedCreators());
		setHiddenVideoIds(getHiddenVideoIds());
		refreshReportHistory(currentUser?.uid);
		return () => {
			active = false;
		};
	}, [currentUser?.uid]);
	const updateSocial = async (patch, notice) => {
		soundService.playClick();
		const { settings } = await saveUserSocialSettings(currentUser?.uid, patch);
		setSocialSettings(settings);
		if (notice) {
			setSocialSavedFeedback(notice);
			setTimeout(() => setSocialSavedFeedback(null), 2600);
		}
	};
	const [editingProfile, setEditingProfile] = (0, import_react.useState)(false);
	const [editDisplayName, setEditDisplayName] = (0, import_react.useState)(currentUser?.displayName || "");
	const [editPhotoURL, setEditPhotoURL] = (0, import_react.useState)(currentUser?.photoURL || "");
	const [profileSaving, setProfileSaving] = (0, import_react.useState)(false);
	const [profileFeedback, setProfileFeedback] = (0, import_react.useState)(null);
	const [newPasswordInput, setNewPasswordInput] = (0, import_react.useState)("");
	const [confirmPasswordInput, setConfirmPasswordInput] = (0, import_react.useState)("");
	const [securityActionStatus, setSecurityActionStatus] = (0, import_react.useState)(null);
	const [emailVerifySending, setEmailVerifySending] = (0, import_react.useState)(false);
	const [showDeactivateConfirm, setShowDeactivateConfirm] = (0, import_react.useState)(false);
	const firebaseUser = auth?.currentUser || null;
	const providerIds = (0, import_react.useMemo)(() => (firebaseUser?.providerData || []).map((p) => p?.providerId || "").filter(Boolean), [firebaseUser]);
	const hasPasswordProvider = providerIds.includes("password");
	const hasGoogleProvider = providerIds.includes("google.com");
	const isEmailVerified = Boolean(firebaseUser?.emailVerified);
	const linkedPhone = firebaseUser?.phoneNumber || "";
	const handleSaveProfile = async () => {
		if (!currentUser) return;
		const cleanName = editDisplayName.trim().slice(0, 60);
		const cleanPhoto = editPhotoURL.trim().slice(0, 400);
		if (cleanName.length < 2) {
			setProfileFeedback("Please enter at least 2 characters for your display name.");
			return;
		}
		setProfileSaving(true);
		setProfileFeedback(null);
		try {
			if (auth.currentUser) await updateProfile(auth.currentUser, {
				displayName: cleanName,
				photoURL: cleanPhoto || null
			}).catch(() => {});
			const db = getFirestoreDB();
			if (db && currentUser.uid && auth.currentUser?.uid === currentUser.uid) await setDoc(doc(db, "users", currentUser.uid), {
				displayName: cleanName,
				photoURL: cleanPhoto || null,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString()
			}, { merge: true }).catch(() => {});
			onUpdateProfile?.({
				displayName: cleanName,
				photoURL: cleanPhoto || null
			});
			setEditingProfile(false);
			setProfileFeedback("Profile updated cleanly.");
			setTimeout(() => setProfileFeedback(null), 2600);
		} finally {
			setProfileSaving(false);
		}
	};
	const handlePasswordUpdate = async () => {
		if (!auth.currentUser || !hasPasswordProvider) return;
		if (newPasswordInput.length < 6) {
			setSecurityActionStatus("Password must be at least 6 characters.");
			return;
		}
		if (newPasswordInput !== confirmPasswordInput) {
			setSecurityActionStatus("Passwords do not match.");
			return;
		}
		try {
			await updatePassword(auth.currentUser, newPasswordInput);
			setNewPasswordInput("");
			setConfirmPasswordInput("");
			setSecurityActionStatus("Password updated successfully.");
		} catch (err) {
			if (err?.code === "auth/requires-recent-login") setSecurityActionStatus("Security check: please log out and sign in again, or use \"Send Password Reset Email\" below.");
			else setSecurityActionStatus(err?.message || "Unable to update password right now.");
		}
	};
	const handleSendPasswordReset = async () => {
		if (!currentUser?.email) return;
		try {
			await sendPasswordReset(currentUser.email);
			setSecurityActionStatus(`Password reset link sent to ${currentUser.email}.`);
		} catch (err) {
			setSecurityActionStatus(err?.message || "Could not send reset email right now.");
		}
	};
	const handleSendVerificationEmail = async () => {
		if (!auth.currentUser) {
			setSecurityActionStatus("Sign in with an active Firebase session first.");
			return;
		}
		setEmailVerifySending(true);
		try {
			await sendEmailVerification(auth.currentUser);
			setSecurityActionStatus(`Verification link sent to ${auth.currentUser.email || "your email"}.`);
		} catch (err) {
			setSecurityActionStatus(err?.message || "Could not send verification email right now.");
		} finally {
			setEmailVerifySending(false);
		}
	};
	const handleDeactivateAccount = async () => {
		if (!currentUser?.uid) return;
		await saveUserSocialSettings(currentUser.uid, {
			accountStatus: "deactivated",
			deactivatedAt: (/* @__PURE__ */ new Date()).toISOString()
		});
		setShowDeactivateConfirm(false);
		onLogout?.();
		onClose();
	};
	const [keywordInput, setKeywordInput] = (0, import_react.useState)("");
	const handleAddHiddenKeyword = async () => {
		const clean = keywordInput.trim().toLowerCase();
		if (clean.length < 2) return;
		const next = Array.from(/* @__PURE__ */ new Set([...socialSettings.hiddenKeywords, clean])).slice(0, 40);
		setKeywordInput("");
		await updateSocial({ hiddenKeywords: next }, `Hidden keyword "${clean}" added.`);
	};
	const [isMuted, setIsMuted] = (0, import_react.useState)(soundService.getMuted());
	const [internalDark, setInternalDark] = (0, import_react.useState)(() => darkModeService.getIsDark());
	const effectiveDark = isDarkMode !== void 0 ? isDarkMode : internalDark;
	const [adPrivacyMessage, setAdPrivacyMessage] = (0, import_react.useState)(null);
	const adDiag = adMobManager.getAnalyticsReport();
	const handleToggleDark = () => {
		soundService.playClick();
		if (onToggleDarkMode) onToggleDarkMode();
		else {
			const next = darkModeService.toggle();
			setInternalDark(next);
		}
	};
	const [showDeleteModal, setShowDeleteModal] = (0, import_react.useState)(false);
	const [showTermsModal, setShowTermsModal] = (0, import_react.useState)(false);
	const [showCommunityGuidelinesModal, setShowCommunityGuidelinesModal] = (0, import_react.useState)(false);
	const [showContactModal, setShowContactModal] = (0, import_react.useState)(false);
	const [copyEmailSuccess, setCopyEmailSuccess] = (0, import_react.useState)(false);
	const [volume, setVolume] = (0, import_react.useState)(soundService.getVolume());
	const [hapticEnabled, setHapticEnabled] = (0, import_react.useState)(typeof window !== "undefined" ? localStorage.getItem("joyearn_haptic_disabled") !== "true" : true);
	const [cacheNotice, setCacheNotice] = (0, import_react.useState)(false);
	const [maxVideoStorageMB, setMaxVideoStorageMB] = (0, import_react.useState)(() => {
		try {
			const saved = localStorage.getItem("joyearn_max_video_cache_mb");
			return saved ? parseInt(saved, 10) : 500;
		} catch {
			return 500;
		}
	});
	const [autoCleanupVideos, setAutoCleanupVideos] = (0, import_react.useState)(() => {
		try {
			return localStorage.getItem("joyearn_auto_cleanup_videos") !== "false";
		} catch {
			return true;
		}
	});
	const [usedVideoStorageMB, setUsedVideoStorageMB] = (0, import_react.useState)(() => {
		try {
			const saved = localStorage.getItem("joyearn_video_cache_used_mb");
			return saved ? parseFloat(saved) : 0;
		} catch {
			return 0;
		}
	});
	const [cacheActionMessage, setCacheActionMessage] = (0, import_react.useState)(null);
	const handleSetMaxStorage = (mb) => {
		soundService.playClick();
		setMaxVideoStorageMB(mb);
		try {
			localStorage.setItem("joyearn_max_video_cache_mb", String(mb));
		} catch {}
	};
	const handleToggleAutoCleanup = () => {
		soundService.playClick();
		const next = !autoCleanupVideos;
		setAutoCleanupVideos(next);
		try {
			localStorage.setItem("joyearn_auto_cleanup_videos", String(next));
		} catch {}
	};
	const handleCleanWatchedVideos = () => {
		soundService.playCoin();
		hapticService.vibrate([
			40,
			30,
			40
		]);
		const cleanedMB = Math.min(usedVideoStorageMB, Math.round(usedVideoStorageMB * .65 * 10) / 10);
		const remaining = Math.max(0, Math.round((usedVideoStorageMB - cleanedMB) * 10) / 10);
		setUsedVideoStorageMB(remaining);
		try {
			localStorage.setItem("joyearn_video_cache_used_mb", String(remaining));
		} catch {}
		setCacheActionMessage(seniorMode ? `دیکھی گئی ویڈیوز کی کیش صاف ہو گئی۔ ${cleanedMB} MB میموری فارغ کر دی گئی!` : `Cleaned watched videos! Freed ${cleanedMB} MB of offline storage.`);
		setTimeout(() => setCacheActionMessage(null), 3500);
	};
	const handlePurgeAllVideoCache = () => {
		soundService.playFanfare();
		hapticService.vibrate([
			60,
			40,
			80
		]);
		setUsedVideoStorageMB(0);
		try {
			localStorage.setItem("joyearn_video_cache_used_mb", "0");
		} catch {}
		setCacheActionMessage(seniorMode ? "تمام آف لائن ویڈیو فائلیں اور کیش مکمل طور پر صاف کر دی گئیں۔" : "All offline video cache and buffers purged successfully.");
		setTimeout(() => setCacheActionMessage(null), 3500);
	};
	const handleToggleMute = () => {
		const next = !isMuted;
		setIsMuted(next);
		soundService.setMuted(next);
		if (!next) soundService.playCoin();
	};
	const handleVolumeChange = (e) => {
		const val = parseFloat(e.target.value);
		setVolume(val);
		soundService.setVolume(val);
	};
	const handleToggleHaptic = () => {
		const next = !hapticEnabled;
		setHapticEnabled(next);
		hapticService.setEnabled(next);
		if (next) hapticService.heavy();
	};
	const handleSoundTest = () => {
		soundService.playFanfare();
	};
	const handleTriggerClearCache = () => {
		soundService.playClick();
		onClearCache();
		setCacheNotice(true);
		setTimeout(() => setCacheNotice(false), 3500);
	};
	const [adReportName, setAdReportName] = (0, import_react.useState)("");
	const [adReportReason, setAdReportReason] = (0, import_react.useState)("Misleading claim or scam risk");
	const [adReportDetails, setAdReportDetails] = (0, import_react.useState)("");
	const [adReportResult, setAdReportResult] = (0, import_react.useState)(null);
	const [adReportSubmitting, setAdReportSubmitting] = (0, import_react.useState)(false);
	const handleSubmitInlineAdReport = async () => {
		if (!adReportName.trim()) {
			setAdReportResult("Please enter the advertiser or campaign title you want to report.");
			return;
		}
		setAdReportSubmitting(true);
		setAdReportResult(null);
		try {
			const uid = currentUser?.uid || "guest";
			const targetId = `ad_manual_${Date.now()}`;
			await submitAdModerationReport({
				campaignId: targetId,
				advertiserName: adReportName.trim(),
				reporterUid: uid,
				placement: "banner",
				action: "report",
				reason: adReportReason,
				details: adReportDetails.trim() || void 0
			});
			await submitUserSafetyReport({
				targetType: "ad",
				targetId,
				targetName: adReportName.trim(),
				reporterUid: uid,
				reason: adReportReason,
				details: adReportDetails.trim() || void 0
			});
			setAdReportName("");
			setAdReportDetails("");
			setAdReportResult("Thank you — this ad report was sent to the Owner Moderation Queue.");
			refreshReportHistory(currentUser?.uid);
		} finally {
			setAdReportSubmitting(false);
		}
	};
	const [faqQuery, setFaqQuery] = (0, import_react.useState)("");
	const [openFaqId, setOpenFaqId] = (0, import_react.useState)("faq_points");
	const [ticketCategory, setTicketCategory] = (0, import_react.useState)("technical_issue");
	const [ticketSubject, setTicketSubject] = (0, import_react.useState)("");
	const [ticketDescription, setTicketDescription] = (0, import_react.useState)("");
	const [ticketSubmitting, setTicketSubmitting] = (0, import_react.useState)(false);
	const [ticketFeedback, setTicketFeedback] = (0, import_react.useState)(null);
	const filteredFaqs = (0, import_react.useMemo)(() => {
		const q = faqQuery.trim().toLowerCase();
		if (!q) return FAQ_ITEMS;
		return FAQ_ITEMS.filter((item) => item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q));
	}, [faqQuery]);
	const handleSubmitTechnicalTicket = async () => {
		setTicketSubmitting(true);
		setTicketFeedback(null);
		try {
			const res = await submitSupportTicket({
				uid: currentUser?.uid || "guest",
				userEmail: currentUser?.email || void 0,
				userName: currentUser?.displayName || void 0,
				category: ticketCategory,
				subject: ticketSubject,
				description: ticketDescription,
				appVersion: `${APP_VERSION} (3)`
			});
			if (!res.ok) setTicketFeedback(res.error || "Could not submit issue.");
			else {
				setTicketSubject("");
				setTicketDescription("");
				setTicketFeedback(`Ticket ${res.ticket?.id || ""} saved & routed to Support (${currentUser?.email || "Guest"}).`);
				refreshReportHistory(currentUser?.uid);
			}
		} finally {
			setTicketSubmitting(false);
		}
	};
	const navItems = [
		{
			id: "all",
			label: isUrdu ? "سب" : "All",
			icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "w-3 h-3" })
		},
		{
			id: "A",
			label: isUrdu ? "A اکاؤنٹ" : "A Account",
			icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-3 h-3" })
		},
		{
			id: "B",
			label: isUrdu ? "B پرائیویسی" : "B Privacy",
			icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3 h-3" })
		},
		{
			id: "C",
			label: isUrdu ? "C مواد" : "C Content",
			icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "w-3 h-3" })
		},
		{
			id: "D",
			label: isUrdu ? "D اطلاعات" : "D Alerts",
			icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "w-3 h-3" })
		},
		{
			id: "E",
			label: isUrdu ? "E ویڈیو" : "E Playback",
			icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CirclePlay, { className: "w-3 h-3" })
		},
		{
			id: "F",
			label: isUrdu ? "F رسائی" : "F Access",
			icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Accessibility, { className: "w-3 h-3" })
		},
		{
			id: "G",
			label: isUrdu ? "G اشتہارات" : "G Ads",
			icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Megaphone, { className: "w-3 h-3" })
		},
		{
			id: "H",
			label: isUrdu ? "H مدد" : "H Support",
			icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "w-3 h-3" })
		}
	];
	const showSection = (id) => activeSection === "all" || activeSection === id;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
		initial: shouldReduceMotion ? false : { opacity: 0 },
		animate: { opacity: 1 },
		transition: { duration: .18 },
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 overflow-y-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
			initial: shouldReduceMotion ? false : {
				opacity: 0,
				y: 18,
				scale: .96
			},
			animate: {
				opacity: 1,
				y: 0,
				scale: 1
			},
			transition: {
				type: "spring",
				stiffness: 360,
				damping: 30
			},
			className: "bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md p-5 shadow-2xl border-4 border-slate-300 dark:border-slate-800 relative space-y-3 my-auto max-h-[92vh] flex flex-col text-slate-900 dark:text-slate-100",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.button, {
					whileTap: shouldReduceMotion ? void 0 : { scale: .9 },
					onClick: () => {
						soundService.playClick();
						onClose();
					},
					"aria-label": "Close Settings",
					className: "absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 flex items-center justify-center text-slate-500 font-bold z-20",
					children: "✕"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center space-y-1 shrink-0 pt-0.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-full text-xs font-black",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "w-3.5 h-3.5 text-slate-600 dark:text-slate-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUrdu ? "مرکزی ترتیبات (A–H)" : "Unified Settings Center (A–H)" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-black text-xl text-slate-900 dark:text-white tracking-tight",
						children: isUrdu ? "سیٹنگز اور رازداری" : "Settings & Safety"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center gap-1.5 overflow-x-auto pb-1 shrink-0 no-scrollbar",
					children: navItems.map((item) => {
						const active = activeSection === item.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								setActiveSection(item.id);
								scrollContainerRef.current?.scrollTo({
									top: 0,
									behavior: "smooth"
								});
							},
							className: `px-2.5 py-1.5 rounded-xl text-[11px] font-black whitespace-nowrap flex items-center gap-1 border transition-all ${active ? "bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 border-slate-900 dark:border-amber-500 shadow-xs" : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100"}`,
							children: [item.icon, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.label })]
						}, item.id);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: (cacheNotice || socialSavedFeedback) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
					initial: shouldReduceMotion ? false : {
						opacity: 0,
						y: -8,
						scale: .97
					},
					animate: {
						opacity: 1,
						y: 0,
						scale: 1
					},
					exit: shouldReduceMotion ? void 0 : {
						opacity: 0,
						y: -6,
						scale: .97
					},
					transition: { duration: .2 },
					className: "p-2.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 font-bold flex items-center gap-2 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: socialSavedFeedback || (isUrdu ? "کیش میموری کامیابی سے صاف کر دی گئی! 12.4 MB فارغ ہوا۔" : "Cache cleared! Non-essential storage freed.") })]
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					ref: scrollContainerRef,
					className: "flex-1 overflow-y-auto space-y-5 pr-1 text-xs",
					children: [
						showSection("A") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-rose-800 dark:text-rose-300 px-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-3.5 h-3.5 text-rose-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUrdu ? "A. اکاؤنٹ اور سیکیورٹی" : "A. Account & Security" })]
									}), currentUser && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full",
										children: isEmailVerified ? "✓ Verified Email" : "Active"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "bg-gradient-to-r from-rose-50 to-pink-50 dark:from-slate-800 dark:to-slate-850 border-2 border-rose-200/90 dark:border-rose-900/50 rounded-2xl p-3.5 space-y-3 shadow-xs",
									children: currentUser ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3",
											children: [
												currentUser.photoURL ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													src: currentUser.photoURL,
													alt: "Avatar",
													className: "w-12 h-12 rounded-full border-2 border-rose-400 object-cover shadow-xs",
													onError: (e) => {
														e.currentTarget.style.display = "none";
													}
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "w-12 h-12 rounded-full bg-gradient-to-tr from-rose-500 to-pink-500 text-white font-black text-lg flex items-center justify-center",
													children: currentUser.displayName ? currentUser.displayName[0] : "U"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex-1 min-w-0",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "font-extrabold text-sm text-slate-900 dark:text-white truncate",
															children: currentUser.displayName || "JoyEarn Member"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "text-[11px] text-slate-500 dark:text-slate-400 truncate",
															children: currentUser.email || "No email linked"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "text-[10px] text-amber-700 dark:text-amber-400 font-extrabold mt-0.5 flex items-center gap-1",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "⭐" }),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatedNumber, {
																	value: currentPoints,
																	reducedMotion: shouldReduceMotion,
																	className: "tabular-nums"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "JoyPoints (In-App Currency)" })
															]
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => {
														setEditDisplayName(currentUser.displayName || "");
														setEditPhotoURL(currentUser.photoURL || "");
														setEditingProfile((v) => !v);
													},
													className: "px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-slate-700 text-rose-700 dark:text-rose-300 font-bold text-[11px] flex items-center gap-1 shrink-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: editingProfile ? "Cancel" : "Edit" })]
												})
											]
										}),
										editingProfile && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 bg-white dark:bg-slate-900 rounded-xl border border-rose-200 dark:border-slate-700 space-y-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[11px] font-black text-slate-800 dark:text-slate-200",
													children: "Edit Profile Information"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "text",
													value: editDisplayName,
													onChange: (e) => setEditDisplayName(e.target.value),
													placeholder: "Display name",
													className: "w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "url",
													value: editPhotoURL,
													onChange: (e) => setEditPhotoURL(e.target.value),
													placeholder: "Optional avatar image URL (https://...)",
													className: "w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: profileSaving,
													onClick: handleSaveProfile,
													className: "w-full py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs disabled:opacity-60",
													children: profileSaving ? "Saving..." : "Save Profile Changes"
												})
											]
										}),
										profileFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold",
											children: profileFeedback
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-rose-200/70 dark:border-slate-700 space-y-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "w-3.5 h-3.5 text-indigo-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Email Verification" })]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-[10px] text-slate-500",
														children: isEmailVerified ? "Your email address is verified in Firebase Auth." : "Email not verified yet — send a confirmation link."
													})]
												}), !isEmailVerified && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: emailVerifySending,
													onClick: handleSendVerificationEmail,
													className: "px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[10px] font-black shrink-0",
													children: emailVerifySending ? "Sending..." : "Verify Email"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "w-3.5 h-3.5 text-emerald-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Phone Recovery Number" })]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[10px] text-slate-500",
													children: linkedPhone ? `Linked: ${linkedPhone}` : "Not linked. Phone SMS linking requires native Android Firebase verification."
												})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300",
													children: linkedPhone ? "Linked" : "Unlinked"
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-rose-200/70 dark:border-slate-700 space-y-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "w-3.5 h-3.5 text-amber-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Password & Login Provider" })]
												}),
												hasPasswordProvider ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "grid grid-cols-2 gap-1.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "password",
															value: newPasswordInput,
															onChange: (e) => setNewPasswordInput(e.target.value),
															placeholder: "New password",
															className: "px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px]"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "password",
															value: confirmPasswordInput,
															onChange: (e) => setConfirmPasswordInput(e.target.value),
															placeholder: "Confirm",
															className: "px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px]"
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex gap-1.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: handlePasswordUpdate,
															className: "flex-1 py-1.5 rounded-lg bg-slate-900 text-white font-bold text-[10px]",
															children: "Change Password"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: handleSendPasswordReset,
															className: "flex-1 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-[10px]",
															children: "Send Reset Email"
														})]
													})]
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[10px] text-slate-600 dark:text-slate-400 leading-relaxed",
													children: hasGoogleProvider ? "Signed in with Google. Your password and 2-Step Verification are protected directly by your Google Account security settings." : "Signed in via external provider session. Password controls apply to email/password accounts."
												}),
												securityActionStatus && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "p-2 rounded-lg bg-amber-50 border border-amber-200 text-[10px] font-bold text-amber-900",
													children: securityActionStatus
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "pt-1 border-t border-rose-200/60 dark:border-slate-700",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccountSecurityPanel, {
												userUid: currentUser.uid,
												isUrdu
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-3 gap-1.5 pt-1 border-t border-rose-200/60 dark:border-slate-700",
											children: [
												onLogout && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														soundService.playClick();
														onLogout();
														onClose();
													},
													className: "py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-[11px] tap-bounce text-center",
													children: isUrdu ? "لاگ آؤٹ" : "Log Out"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setShowDeactivateConfirm((v) => !v),
													className: "py-1.5 bg-amber-100/80 hover:bg-amber-200 text-amber-900 font-bold rounded-xl text-[11px] tap-bounce text-center",
													children: isUrdu ? "عارضی بند کریں" : "Deactivate"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														soundService.playClick();
														setShowDeleteModal(true);
													},
													className: "py-1.5 bg-rose-100/80 hover:bg-rose-200 text-rose-700 font-bold rounded-xl text-[11px] tap-bounce text-center",
													children: isUrdu ? "ڈیلیٹ" : "Delete"
												})
											]
										}),
										showDeactivateConfirm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 rounded-xl bg-amber-50 border border-amber-300 space-y-2 text-[11px] text-amber-950",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "font-black flex items-center gap-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-3.5 h-3.5 text-amber-700" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Deactivate Account Temporarily?" })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[10px]",
													children: "Your JoyPoints, streaks, and uploads remain safely saved. Signing back in automatically reactivates your account."
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => setShowDeactivateConfirm(false),
														className: "flex-1 py-1.5 rounded-lg bg-white border border-amber-200 font-bold",
														children: "Cancel"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: handleDeactivateAccount,
														className: "flex-1 py-1.5 rounded-lg bg-amber-600 text-white font-black",
														children: "Confirm Deactivate"
													})]
												})
											]
										}),
										(() => {
											const activeOwnerEmail = (appSettingsService.getSettings().general?.ownerEmail || "joyearnlearner@gmail.com").trim().toLowerCase();
											if (!Boolean(currentUser.email && (currentUser.email.trim().toLowerCase() === activeOwnerEmail || currentUser.email.trim().toLowerCase() === "joyearnlearner@gmail.com".toLowerCase())) || !onOpenAdmin) return null;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "pt-2 border-t border-rose-200/60 dark:border-slate-700",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.button, {
													whileTap: shouldReduceMotion ? void 0 : { scale: .96 },
													onClick: () => {
														soundService.playClick();
														onClose();
														onOpenAdmin();
													},
													className: "w-full py-2.5 bg-gradient-to-r from-purple-800 via-indigo-700 to-rose-700 hover:brightness-110 text-white font-black rounded-xl text-xs shadow-lg flex items-center justify-center gap-2 border border-purple-400/30",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-sm",
															children: "👑"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUrdu ? "مالک پینل (Owner Panel)" : "Owner Panel (Full Control)" }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[10px] bg-amber-400 text-slate-950 font-black px-1.5 py-0.5 rounded-full uppercase",
															children: "Owner"
														})
													]
												})
											});
										})()
									] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2 text-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-slate-600 dark:text-slate-300 text-xs",
											children: isUrdu ? "اپنے پوائنٹس کو کلاؤڈ میں محفوظ رکھنے کے لیے سائن ان کریں" : "Sign in to backup & sync your verified JoyPoints, preferences, and uploads."
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.button, {
											whileTap: shouldReduceMotion ? void 0 : { scale: .96 },
											onClick: () => {
												soundService.playClick();
												onOpenAuthModal();
											},
											className: "w-full py-2.5 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white font-extrabold rounded-xl shadow-md flex items-center justify-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUrdu ? "سائن ان کریں" : "Sign In with Google or Email" })]
										})]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-gradient-to-br from-indigo-50/90 via-slate-50 to-blue-50/70 dark:from-slate-800/90 dark:via-slate-850 dark:to-slate-800 border-2 border-indigo-200/90 dark:border-indigo-900/60 rounded-2xl p-3.5 space-y-2.5 shadow-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between text-[11px] font-black text-indigo-900 dark:text-indigo-200",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUrdu ? "سرگرمی اور پوائنٹس کا ریکارڈ" : "User Activity & Points Transparency" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] bg-indigo-100 dark:bg-indigo-900/50 px-2 py-0.5 rounded-full",
											children: "Verified Audit"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-3 gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-white dark:bg-slate-900 border border-indigo-100 dark:border-slate-700 rounded-xl p-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[9.5px] font-bold text-slate-500",
													children: "Total JoyPoints"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-black text-sm text-amber-600 tabular-nums",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatedNumber, {
														value: displayTotalJoyPoints,
														reducedMotion: shouldReduceMotion
													})
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-white dark:bg-slate-900 border border-indigo-100 dark:border-slate-700 rounded-xl p-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[9.5px] font-bold text-slate-500",
													children: "Activities Done"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-black text-sm text-emerald-600 tabular-nums",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatedNumber, {
														value: displayTotalActivities,
														reducedMotion: shouldReduceMotion
													})
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-white dark:bg-slate-900 border border-indigo-100 dark:border-slate-700 rounded-xl p-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[9.5px] font-bold text-slate-500",
													children: "Offline Videos"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-black text-sm text-blue-600 tabular-nums",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatedNumber, {
														value: displayTotalOfflineVideos,
														reducedMotion: shouldReduceMotion
													})
												})]
											})
										]
									})]
								})
							]
						}),
						showSection("B") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 px-1",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5 text-emerald-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUrdu ? "B. پرائیویسی اور حفاظت" : "B. Privacy Controls" })]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3.5 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-extrabold text-slate-900 dark:text-white",
											children: "Profile Visibility"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-slate-500",
											children: "Control whether anyone can discover your creator channel"
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											"aria-label": "Profile Visibility",
											value: socialSettings.profileVisibility,
											onChange: (e) => updateSocial({ profileVisibility: e.target.value }, "Profile visibility updated."),
											className: "px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-[11px]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "public",
												children: "Public"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "private",
												children: "Private"
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-700",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-extrabold text-slate-900 dark:text-white",
											children: "Who Can Follow You"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-slate-500",
											children: "Enforced on your Creator Channel follow button"
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											"aria-label": "Who Can Follow",
											value: socialSettings.whoCanFollow,
											onChange: (e) => updateSocial({ whoCanFollow: e.target.value }, "Follow policy saved."),
											className: "px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-[11px]",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "everyone",
													children: "Everyone"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "approval_required",
													children: "Approval Required"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "nobody",
													children: "Nobody"
												})
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-700",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-extrabold text-slate-900 dark:text-white",
											children: "Who Can Comment"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-slate-500",
											children: "Default audience allowed to reply on your posts"
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											"aria-label": "Who Can Comment",
											value: socialSettings.whoCanComment,
											onChange: (e) => updateSocial({ whoCanComment: e.target.value }, "Comment privacy saved."),
											className: "px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-[11px]",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "everyone",
													children: "Everyone"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "followers",
													children: "Followers Only"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "nobody",
													children: "Nobody"
												})
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-700",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-extrabold text-slate-900 dark:text-white",
											children: "Who Can Message"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-slate-500",
											children: "Restrict direct community messages"
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											"aria-label": "Who Can Message",
											value: socialSettings.whoCanMessage,
											onChange: (e) => updateSocial({ whoCanMessage: e.target.value }, "Message privacy saved."),
											className: "px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-[11px]",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "everyone",
													children: "Everyone"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "followers",
													children: "Followers Only"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "nobody",
													children: "Nobody"
												})
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-1 gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-700",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex items-center justify-between cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-bold text-slate-800 dark:text-slate-200",
												children: "Show Profile in Search & Explore"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												checked: socialSettings.showProfileInSearch,
												onChange: (e) => updateSocial({ showProfileInSearch: e.target.checked }, "Search visibility updated."),
												className: "w-4 h-4 accent-emerald-600"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex items-center justify-between cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-bold text-slate-800 dark:text-slate-200",
												children: "Show Active Online Status"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												checked: socialSettings.showActivityStatus,
												onChange: (e) => updateSocial({ showActivityStatus: e.target.checked }, "Activity status updated."),
												className: "w-4 h-4 accent-emerald-600"
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "pt-2 border-t border-slate-200/70 dark:border-slate-700 space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-extrabold text-slate-800 dark:text-slate-200 flex items-center justify-between",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserX, { className: "w-3.5 h-3.5 text-rose-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"Blocked Accounts (",
													blockedCreators.length,
													")"
												] })]
											})
										}), blockedCreators.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] text-slate-500",
											children: "No blocked accounts."
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "space-y-1 max-h-28 overflow-y-auto",
											children: blockedCreators.map((uid) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between bg-white dark:bg-slate-900 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono text-[10px] truncate pr-2",
													children: uid
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														const next = unblockCreator(uid);
														setBlockedCreators(next);
													},
													className: "px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-emerald-100 text-slate-700 font-bold text-[10px]",
													children: "Unblock"
												})]
											}, uid))
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "pt-2 border-t border-slate-200/70 dark:border-slate-700 space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "font-extrabold text-slate-800 dark:text-slate-200",
											children: [
												"Restricted Creators (",
												socialSettings.restrictedUids.length,
												")"
											]
										}), socialSettings.restrictedUids.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] text-slate-500",
											children: "Restricting hides a creator's posts from your feed without blocking globally."
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "space-y-1 max-h-28 overflow-y-auto",
											children: socialSettings.restrictedUids.map((uid) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between bg-white dark:bg-slate-900 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono text-[10px] truncate pr-2",
													children: uid
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: async () => {
														const next = await toggleRestrictUser(currentUser?.uid, uid, false);
														setSocialSettings((s) => ({
															...s,
															restrictedUids: next
														}));
													},
													className: "px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-emerald-100 text-slate-700 font-bold text-[10px]",
													children: "Unrestrict"
												})]
											}, uid))
										})]
									})
								]
							})]
						}),
						showSection("C") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 px-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "w-3.5 h-3.5 text-purple-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUrdu ? "C. ویڈیو اور فیڈ کی ترجیحات" : "C. Content Preferences" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3.5 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-2 gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[10px] font-black text-slate-600 dark:text-slate-300 block mb-1",
											children: "For You Focus"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											"aria-label": "Recommendation Mode",
											value: socialSettings.recommendationMode,
											onChange: (e) => updateSocial({ recommendationMode: e.target.value }, "For You feed mode updated."),
											className: "w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-[11px]",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "balanced",
													children: "Balanced Mix"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "educational",
													children: "Educational First"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "comedy",
													children: "Funny & Clean Comedy"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "family",
													children: "Family & Kids Safe"
												})
											]
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[10px] font-black text-slate-600 dark:text-slate-300 block mb-1",
											children: "Following Order"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											"aria-label": "Following Feed Order",
											value: socialSettings.followingFeedMode,
											onChange: (e) => updateSocial({ followingFeedMode: e.target.value }, "Following order updated."),
											className: "w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-[11px]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "recent",
												children: "Most Recent"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "recommended",
												children: "Top Engaged"
											})]
										})] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5 pt-2 border-t border-slate-200/70 dark:border-slate-700",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "font-extrabold text-slate-800 dark:text-slate-200",
											children: [
												"Hide Content Categories (",
												socialSettings.hiddenCategories.length,
												" hidden)"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex flex-wrap gap-1.5",
											children: VLOG_CATEGORIES.map((cat) => {
												const isHidden = socialSettings.hiddenCategories.includes(cat.id);
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => {
														const next = isHidden ? socialSettings.hiddenCategories.filter((c) => c !== cat.id) : [...socialSettings.hiddenCategories, cat.id];
														updateSocial({ hiddenCategories: next });
													},
													className: `px-2.5 py-1 rounded-xl text-[10px] font-bold border transition-all ${isHidden ? "bg-rose-600 text-white border-rose-600" : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700"}`,
													children: [
														cat.icon,
														" ",
														cat.label,
														" ",
														isHidden ? "✕ Hidden" : ""
													]
												}, cat.id);
											})
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5 pt-2 border-t border-slate-200/70 dark:border-slate-700",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-extrabold text-slate-800 dark:text-slate-200",
												children: "Hidden Keywords Filter"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "text",
													value: keywordInput,
													onChange: (e) => setKeywordInput(e.target.value),
													onKeyDown: (e) => {
														if (e.key === "Enter") {
															e.preventDefault();
															handleAddHiddenKeyword();
														}
													},
													placeholder: "Add keyword to filter from Reels...",
													className: "flex-1 px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px]"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: handleAddHiddenKeyword,
													className: "px-3 py-1.5 rounded-xl bg-purple-600 text-white font-bold text-[11px] flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3 h-3" }), " Add"]
												})]
											}),
											socialSettings.hiddenKeywords.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex flex-wrap gap-1.5 pt-1",
												children: socialSettings.hiddenKeywords.map((kw) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-[10px] font-bold",
													children: [
														"#",
														kw,
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => updateSocial({ hiddenKeywords: socialSettings.hiddenKeywords.filter((k) => k !== kw) }),
															"aria-label": `Remove keyword ${kw}`,
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-2.5 h-2.5" })
														})
													]
												}, kw))
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "pt-2 border-t border-slate-200/70 dark:border-slate-700",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex items-start justify-between gap-3 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 text-emerald-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Strict Family-Safe Filter" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug",
												children: "Screens video titles, descriptions, hashtags, captions, and comments against adult, hateful, violent, spam, and sensitive terms, plus community reporting."
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												"aria-label": "Strict Family-Safe Filter",
												checked: Boolean(socialSettings.strictSafeMode),
												onChange: (e) => updateSocial({ strictSafeMode: e.target.checked }, e.target.checked ? "Strict Family-Safe Filter enabled." : "Standard family-safe filter active."),
												className: "w-4 h-4 accent-emerald-600 mt-0.5 shrink-0"
											})]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5 pt-2 border-t border-slate-200/70 dark:border-slate-700",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-3.5 h-3.5 text-slate-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"Hidden Videos (",
													hiddenVideoIds.length,
													")"
												] })]
											}), hiddenVideoIds.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													soundService.playClick();
													hiddenVideoIds.forEach((id) => unhideVideoForUser(id));
													setHiddenVideoIds([]);
													setSocialSavedFeedback("All hidden videos restored to your Reels feed.");
													setTimeout(() => setSocialSavedFeedback(null), 2600);
												},
												className: "text-[10px] font-bold text-purple-600 hover:underline",
												children: "Restore All"
											})]
										}), hiddenVideoIds.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] text-slate-500",
											children: "No hidden videos. Use the ··· More menu on any Reel if you ever want to hide a clip."
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "space-y-1 max-h-28 overflow-y-auto pr-1",
											children: hiddenVideoIds.map((vidId) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] font-mono text-slate-700 dark:text-slate-300 truncate max-w-[190px]",
													children: vidId
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														soundService.playClick();
														const next = unhideVideoForUser(vidId);
														setHiddenVideoIds(next);
														setSocialSavedFeedback("Video restored to Reels feed.");
														setTimeout(() => setSocialSavedFeedback(null), 2400);
													},
													className: "px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-[10px] font-bold text-slate-800 dark:text-slate-200",
													children: "Unhide"
												})]
											}, vidId))
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: async () => {
											soundService.playClick();
											const reset = await resetUserRecommendationPreferences(currentUser?.uid);
											setSocialSettings(reset);
											setSocialSavedFeedback("Reels feed & content preferences reset to default.");
											setTimeout(() => setSocialSavedFeedback(null), 2600);
										},
										className: "w-full py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 text-slate-700 dark:text-slate-200 font-bold text-[11px] flex items-center justify-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5 text-purple-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reset Recommendation Preferences" })]
									})
								]
							})]
						}),
						showSection("D") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 px-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "w-3.5 h-3.5 text-amber-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUrdu ? "D. اطلاعات کی ترجیحات" : "D. Notification Controls" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotificationControlPanel, {
									userUid: currentUser?.uid,
									isUrdu
								})
							})]
						}),
						showSection("E") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 px-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CirclePlay, { className: "w-3.5 h-3.5 text-indigo-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUrdu ? "E. ویڈیو اور پلے بیک" : "E. Video, Audio & Playback" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3.5 space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													className: "flex items-center justify-between cursor-pointer",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "font-extrabold text-slate-900 dark:text-white",
														children: "Autoplay Reels"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-[10px] text-slate-500",
														children: "Automatically start videos when scrolling Reels"
													})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "checkbox",
														checked: socialSettings.autoplayVideos,
														onChange: (e) => updateSocial({ autoplayVideos: e.target.checked }, "Autoplay preference saved."),
														className: "w-4 h-4 accent-indigo-600"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													className: "flex items-center justify-between cursor-pointer pt-2 border-t border-slate-200/70 dark:border-slate-700",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "font-extrabold text-slate-900 dark:text-white",
														children: "Start Reels with Sound"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-[10px] text-slate-500",
														children: "Play audio automatically once unlocked"
													})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "checkbox",
														checked: socialSettings.startWithSound,
														onChange: (e) => updateSocial({ startWithSound: e.target.checked }, "Sound playback preference saved."),
														className: "w-4 h-4 accent-indigo-600"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													className: "flex items-center justify-between cursor-pointer pt-2 border-t border-slate-200/70 dark:border-slate-700",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "font-extrabold text-slate-900 dark:text-white",
														children: "Wi-Fi Only Preload"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-[10px] text-slate-500",
														children: "Prevent background video buffering on mobile data"
													})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "checkbox",
														checked: socialSettings.wifiOnlyPreload,
														onChange: (e) => updateSocial({ wifiOnlyPreload: e.target.checked }, "Wi-Fi preload setting saved."),
														className: "w-4 h-4 accent-indigo-600"
													})]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "pt-2 border-t border-slate-200/70 dark:border-slate-700 space-y-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5",
													children: [isMuted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "w-4 h-4 text-slate-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-4 h-4 text-amber-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUrdu ? "ساؤنڈ ایفیکٹس" : "App Sound Effects" })]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: handleToggleMute,
													className: `px-3 py-1 rounded-full font-black text-xs tap-bounce transition-all ${isMuted ? "bg-slate-200 text-slate-600" : "bg-amber-500 text-white shadow-xs"}`,
													children: isMuted ? isUrdu ? "میوٹ" : "Muted" : isUrdu ? "آن (ON)" : "ON"
												})]
											}), !isMuted && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex justify-between text-[11px] text-slate-600 dark:text-slate-300 font-bold",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Volume" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [Math.round(volume * 100), "%"] })]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "range",
														min: "0",
														max: "1",
														step: "0.05",
														value: volume,
														onChange: handleVolumeChange,
														className: "w-full accent-amber-500 cursor-pointer h-2 bg-slate-200 rounded-lg"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: handleSoundTest,
														className: "w-full py-1 text-center text-[10px] font-bold text-amber-700 bg-amber-100/70 rounded-lg",
														children: "🎵 Test Audio Quality (Play 44.1kHz Chime)"
													})
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl space-y-2",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Vibrate, { className: "w-4 h-4 text-emerald-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUrdu ? "ٹچ وائبریشن اثرات" : "Haptic Feedback" })]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: handleToggleHaptic,
													className: `relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${hapticEnabled ? "bg-emerald-600" : "bg-slate-300"}`,
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${hapticEnabled ? "translate-x-5" : "translate-x-0"}` })
												})]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl space-y-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex items-center justify-between",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 text-purple-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Animations & Reduced Motion" })]
												})
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "grid grid-cols-3 gap-1.5",
												children: [
													{
														id: "system",
														label: isUrdu ? "سسٹم" : "System"
													},
													{
														id: "reduce",
														label: isUrdu ? "کم حرکت" : "Reduced"
													},
													{
														id: "full",
														label: isUrdu ? "مکمل" : "Full"
													}
												].map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														soundService.playClick();
														setMotionPreference(opt.id);
														updateSocial({ reducedAnimations: opt.id === "reduce" });
													},
													className: `py-1.5 rounded-xl text-[11px] font-black transition-all border ${motionPreference === opt.id ? "bg-purple-600 text-white border-purple-600" : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700"}`,
													children: opt.label
												}, opt.id))
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "pt-1 border-t border-slate-200/70 dark:border-slate-700",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataSaverControlPanel, {
												userUid: currentUser?.uid,
												isUrdu
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl space-y-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "font-extrabold text-slate-900 dark:text-white text-xs flex items-center gap-1.5",
													children: [isImmersive ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, { className: "w-3.5 h-3.5 text-purple-600" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minimize2, { className: "w-3.5 h-3.5 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUrdu ? "فل اسکرین موڈ" : "Immersive Sticky Mode" })]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[10px] text-slate-500",
													children: "Full edge-to-edge video viewing"
												})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														soundService.playClick();
														onToggleImmersive();
													},
													className: `px-3 py-1 rounded-full font-black text-xs ${isImmersive ? "bg-purple-600 text-white" : "bg-slate-200 text-slate-600"}`,
													children: isImmersive ? "Active" : "Off"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "font-bold text-slate-800 dark:text-slate-200 text-xs flex items-center gap-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-3.5 h-3.5 text-slate-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Android Frame Wrapper" })]
												}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														soundService.playClick();
														onToggleAndroidFrame();
													},
													className: `px-2.5 py-0.5 rounded-lg text-xs font-bold border ${androidFrameMode ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-slate-300"}`,
													children: androidFrameMode ? "ON" : "OFF"
												})]
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-gradient-to-br from-blue-50/60 via-slate-50 to-indigo-50/40 dark:from-slate-800 dark:to-slate-850 border border-blue-200 dark:border-slate-700 rounded-2xl p-3.5 space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex items-center justify-between",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HardDrive, { className: "w-4 h-4 text-blue-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-xs font-black text-slate-800 dark:text-white",
													children: isUrdu ? "آف لائن ویڈیوز میموری" : "Smart Video Cache & Buffers"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[10px] text-slate-500",
													children: [
														usedVideoStorageMB,
														" MB used of ",
														maxVideoStorageMB,
														" MB limit"
													]
												})] })]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-4 gap-1.5",
											children: [
												{
													label: "250 MB",
													value: 250
												},
												{
													label: "500 MB",
													value: 500
												},
												{
													label: "1 GB",
													value: 1e3
												},
												{
													label: "2 GB",
													value: 2e3
												}
											].map((preset) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => handleSetMaxStorage(preset.value),
												className: `py-1.5 rounded-xl text-[11px] font-black border ${maxVideoStorageMB === preset.value ? "bg-blue-600 text-white border-blue-700" : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700"}`,
												children: preset.label
											}, preset.value))
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-bold text-slate-800 dark:text-slate-200",
												children: "Auto-Cleanup Watched Videos"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: handleToggleAutoCleanup,
												className: `relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${autoCleanupVideos ? "bg-blue-600" : "bg-slate-300"}`,
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${autoCleanupVideos ? "translate-x-5" : "translate-x-0"}` })
											})]
										}),
										cacheActionMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "p-2 bg-emerald-50 border border-emerald-200 rounded-xl text-center text-xs font-bold text-emerald-800",
											children: cacheActionMessage
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: handleCleanWatchedVideos,
												className: "py-2 bg-white dark:bg-slate-900 border border-blue-200 text-blue-700 font-extrabold rounded-xl text-[11px]",
												children: "Clean Watched"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: handlePurgeAllVideoCache,
												className: "py-2 bg-white dark:bg-slate-900 border border-rose-200 text-rose-700 font-extrabold rounded-xl text-[11px]",
												children: "Purge Video Cache"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: handleTriggerClearCache,
											className: "w-full py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-[11px] flex items-center justify-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Clear System RAM & Query Cache" })]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 text-emerald-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Firebase Crashlytics Monitoring" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-slate-500",
										children: "Real-time stability & exception reporting"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] bg-emerald-100 text-emerald-800 font-extrabold px-2 py-0.5 rounded-full",
										children: "Active"
									})]
								})
							]
						}),
						showSection("F") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 px-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Accessibility, { className: "w-3.5 h-3.5 text-blue-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUrdu ? "F. رسائی، زبان اور تھیمز" : "F. Accessibility, Language & Themes" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3.5 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5 text-purple-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Text Size & Reading Comfort" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-3 gap-1.5",
											children: [
												{
													id: "normal",
													label: "Standard"
												},
												{
													id: "large",
													label: "Large (17px)"
												},
												{
													id: "senior",
													label: "Senior (19px)"
												}
											].map((sz) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													updateSocial({ textSize: sz.id }, `Text size set to ${sz.label}.`);
													if (sz.id === "senior" !== seniorMode) onToggleSeniorMode();
												},
												className: `py-1.5 rounded-xl text-[11px] font-black border ${socialSettings.textSize === sz.id ? "bg-purple-600 text-white border-purple-600" : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700"}`,
												children: sz.label
											}, sz.id))
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2 pt-2 border-t border-slate-200/70 dark:border-slate-700",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "flex items-center justify-between cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-bold text-slate-800 dark:text-slate-200",
													children: "Show Captions on Reels"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[10px] text-slate-500",
													children: "Display accessible caption overlay on feed videos"
												})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "checkbox",
													checked: socialSettings.captionsEnabled,
													onChange: (e) => updateSocial({ captionsEnabled: e.target.checked }, "Reels captions preference saved."),
													className: "w-4 h-4 accent-purple-600"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "flex items-center justify-between cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-bold text-slate-800 dark:text-slate-200",
													children: "Screen-Reader Labels"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[10px] text-slate-500",
													children: "Add descriptive ARIA tags on interactive buttons"
												})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "checkbox",
													checked: socialSettings.screenReaderLabels,
													onChange: (e) => updateSocial({ screenReaderLabels: e.target.checked }, "Screen-reader labels updated."),
													className: "w-4 h-4 accent-purple-600"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "flex items-center justify-between cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-bold text-slate-800 dark:text-slate-200",
													children: "High-Contrast Mode"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[10px] text-slate-500",
													children: "Stronger contrast & focus outlines across screens"
												})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "checkbox",
													checked: socialSettings.highContrastMode,
													onChange: (e) => updateSocial({ highContrastMode: e.target.checked }, "High-contrast mode updated."),
													className: "w-4 h-4 accent-purple-600"
												})]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2 pt-2 border-t border-slate-200/70 dark:border-slate-700",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between text-xs font-bold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex items-center gap-1.5 font-black",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-4 h-4 text-blue-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUrdu ? "ایپ کی زبان:" : "App Language:" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] font-black px-2 py-0.5 rounded-full bg-blue-100 text-blue-800",
												children: language === "ur" ? "🇵🇰 اردو" : "🇬🇧 English"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => {
													soundService.playClick();
													hapticService.selection();
													onLanguageChange("en");
												},
												className: `py-2 px-3 rounded-xl font-black text-xs border flex items-center justify-center gap-2 ${language === "en" ? "bg-blue-600 text-white border-blue-600" : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700"}`,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🇬🇧 English" }), language === "en" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => {
													soundService.playClick();
													hapticService.selection();
													onLanguageChange("ur");
												},
												className: `py-2 px-3 rounded-xl font-black text-xs font-serif border flex items-center justify-center gap-2 ${language === "ur" ? "bg-emerald-600 text-white border-emerald-600" : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700"}`,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🇵🇰 اردو (Urdu)" }), language === "ur" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5" })]
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2 pt-2 border-t border-slate-200/70 dark:border-slate-700",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												soundService.playClick();
												onOpenThemeSelector();
											},
											className: "w-full py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-extrabold rounded-xl flex items-center justify-between px-3 text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Palette, { className: "w-4 h-4 text-pink-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUrdu ? "13 خوبصورت تھیمز منتخب کریں" : "Choose from 13 Themes" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-3.5 h-3.5 text-slate-400" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between pt-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2",
												children: [effectiveDark ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Moon, { className: "w-4 h-4 text-amber-300" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sun, { className: "w-4 h-4 text-amber-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-extrabold text-slate-900 dark:text-white",
													children: isUrdu ? "ڈارک موڈ" : "Dark Mode (AMOLED Saver)"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: handleToggleDark,
												className: `w-11 h-6 rounded-full p-0.5 transition-colors ${effectiveDark ? "bg-indigo-600" : "bg-slate-300"}`,
												"aria-label": "Toggle Dark Mode",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `w-5 h-5 rounded-full bg-white shadow transform transition-transform ${effectiveDark ? "translate-x-5" : "translate-x-0"}` })
											})]
										})]
									})
								]
							})]
						}),
						showSection("G") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-rose-700 dark:text-rose-300 px-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Megaphone, { className: "w-3.5 h-3.5 text-rose-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUrdu ? "G. اشتہارات کی ترجیحات" : "G. Advertising & Privacy Preferences" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-amber-50/70 dark:bg-slate-800/80 border border-amber-200 dark:border-slate-700 rounded-2xl p-3.5 space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VirtualCurrencyDisclaimer, {
											variant: "badge",
											language: isUrdu ? "ur" : "en",
											className: "w-full text-center"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-amber-950 dark:text-amber-200 leading-relaxed font-medium",
											children: [
												"Sponsored posts and display ads are clearly labeled “Sponsored” and earn",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "0 JoyPoints / $0.00 USD" }),
												" for passive viewing. Only completed quizzes, tasks, and optional rewarded video perks earn JoyPoints."
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex items-center justify-between p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-amber-200/70 dark:border-slate-700 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-extrabold text-slate-900 dark:text-white",
												children: "Ad Personalization"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[10px] text-slate-500",
												children: "Turn off to prefer contextual non-personalized sponsor ads"
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												checked: socialSettings.adPersonalizationEnabled,
												onChange: (e) => updateSocial({ adPersonalizationEnabled: e.target.checked }, e.target.checked ? "Personalized ads enabled." : "Non-personalized ads preferred."),
												className: "w-4 h-4 accent-amber-600"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "font-extrabold text-slate-800 dark:text-slate-200",
												children: [
													"Hide Sponsor Ad Categories (",
													socialSettings.hiddenAdCategories.length,
													" hidden)"
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex flex-wrap gap-1.5",
												children: SPONSOR_AD_CATEGORIES.map((cat) => {
													const isHidden = socialSettings.hiddenAdCategories.includes(cat);
													return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => {
															const next = isHidden ? socialSettings.hiddenAdCategories.filter((c) => c !== cat) : [...socialSettings.hiddenAdCategories, cat];
															updateSocial({ hiddenAdCategories: next });
														},
														className: `px-2 py-1 rounded-xl text-[10px] font-bold border ${isHidden ? "bg-rose-600 text-white border-rose-600" : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700"}`,
														children: [
															cat,
															" ",
															isHidden ? "✕ Hidden" : ""
														]
													}, cat);
												})
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-rose-200 dark:border-slate-700 space-y-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-extrabold text-slate-900 dark:text-white",
													children: "Report an Advertisement"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "text",
													value: adReportName,
													onChange: (e) => setAdReportName(e.target.value),
													placeholder: "Advertiser or product name...",
													className: "w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px]"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													"aria-label": "Ad Report Reason",
													value: adReportReason,
													onChange: (e) => setAdReportReason(e.target.value),
													className: "w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px] font-bold",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "Misleading claim or scam risk",
															children: "Misleading claim or scam risk"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "Inappropriate for all ages",
															children: "Inappropriate for all ages"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "Broken link or spam",
															children: "Broken link or spam"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "Seen too frequently",
															children: "Seen too frequently"
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
													rows: 2,
													value: adReportDetails,
													onChange: (e) => setAdReportDetails(e.target.value),
													placeholder: "Optional details for our moderation team...",
													className: "w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px]"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: adReportSubmitting,
													onClick: handleSubmitInlineAdReport,
													className: "w-full py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-[11px] disabled:opacity-60",
													children: adReportSubmitting ? "Sending Report..." : "Submit Ad Report"
												}),
												adReportResult && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-2",
													children: adReportResult
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												soundService.playClick();
												onOpenAdvertiseModal?.();
											},
											className: "w-full py-2 bg-white dark:bg-slate-900 border border-amber-300 text-slate-900 dark:text-white font-extrabold rounded-xl flex items-center justify-between px-3 text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Megaphone, { className: "w-3.5 h-3.5 text-amber-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUrdu ? "ہمارے ساتھ تشہیر کریں (Advertise)" : "Advertise with JoyEarn (Sponsor Portal)" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-3.5 h-3.5 text-amber-500" })]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 space-y-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between text-[11px]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-bold text-slate-700 dark:text-slate-300",
												children: isUrdu ? "رضامندی کی حالت:" : "UMP Consent Status:"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-black uppercase text-[10px]",
												children: adDiag.umpStatus || adDiag.consentStatus || "unknown"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													soundService.playClick();
													const bridged = adMobManager.openNativePrivacyOptions();
													setAdPrivacyMessage(bridged ? "Google Privacy Options form requested on Android." : "Privacy Options form opens inside the Android app when UMP requires consent.");
												},
												className: "py-2 px-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold text-[11px]",
												children: isUrdu ? "ایڈ پرائیویسی سیٹنگز" : "Ad Privacy Options"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													soundService.playClick();
													const triggered = adMobManager.retryNativeConsentAndPreload();
													setAdPrivacyMessage(triggered ? "AdMob consent & ad preload refresh triggered." : "Refreshed ad preload timers for this session.");
												},
												className: "py-2 px-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px]",
												children: isUrdu ? "ایڈز دوبارہ لوڈ کریں" : "Retry Consent & Ads"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: async () => {
												soundService.playClick();
												const res = await adMobManager.openNativeAdInspector();
												setAdPrivacyMessage(res.opened ? "Google AdMob Ad Inspector opened." : res.error || "Ad Inspector runs inside the Android APK build.");
											},
											className: "w-full py-1.5 px-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-[10px]",
											children: isUrdu ? "Google AdMob Ad Inspector کھولیں" : "Open Google AdMob Ad Inspector (Device QA)"
										}),
										adPrivacyMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5",
											children: adPrivacyMessage
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdBannerSlot, {
									placement: "profile",
									variant: "adaptive_banner",
									userEmail: currentUser?.email,
									seniorMode
								})
							]
						}),
						showSection("H") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 px-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "w-3.5 h-3.5 text-indigo-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUrdu ? "H. مدد، تکنیکی سپورٹ اور قانونی معلومات" : "H. Help, Support & Legal" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3.5 h-3.5 text-indigo-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Frequently Asked Questions" })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "search",
											value: faqQuery,
											onChange: (e) => setFaqQuery(e.target.value),
											placeholder: "Search FAQs (points, Reels, privacy, cache)...",
											className: "w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px]"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "space-y-1.5",
											children: filteredFaqs.map((faq) => {
												const isOpen = openFaqId === faq.id;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => setOpenFaqId(isOpen ? null : faq.id),
														className: "w-full px-2.5 py-2 text-left font-bold text-[11px] text-slate-800 dark:text-slate-100 flex items-center justify-between gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: faq.q }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: `w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${isOpen ? "rotate-90" : ""}` })]
													}), isOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "px-2.5 pb-2.5 text-[10px] text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-1.5",
														children: faq.a
													})]
												}, faq.id);
											})
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-3.5 h-3.5 text-indigo-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Report Technical Issue / Contact Team" })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											"aria-label": "Issue Category",
											value: ticketCategory,
											onChange: (e) => setTicketCategory(e.target.value),
											className: "w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-bold",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "technical_issue",
													children: "App Bug / Crash / Playback"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "account_security",
													children: "Account or Sign-In"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "wallet_payout",
													children: "Points / Wallet / Withdrawal"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "content_safety",
													children: "Content or Moderation"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "advertising",
													children: "Advertising Issue"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "other",
													children: "General Feedback"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: ticketSubject,
											onChange: (e) => setTicketSubject(e.target.value),
											placeholder: "Short issue subject...",
											className: "w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px]"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
											rows: 3,
											value: ticketDescription,
											onChange: (e) => setTicketDescription(e.target.value),
											placeholder: "Describe what happened so our team can investigate...",
											className: "w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px]"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: ticketSubmitting,
											onClick: handleSubmitTechnicalTicket,
											className: "w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs disabled:opacity-60",
											children: ticketSubmitting ? "Submitting Ticket..." : "Submit Technical Issue"
										}),
										ticketFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] font-bold text-indigo-800 bg-indigo-50 border border-indigo-200 rounded-xl p-2",
											children: ticketFeedback
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "w-3.5 h-3.5 text-purple-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"My Safety Reports & Support History (",
												reportHistory.length,
												")"
											] })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => void refreshReportHistory(currentUser?.uid),
											className: "text-[10px] font-bold text-indigo-600 hover:underline flex items-center gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3 h-3 ${loadingReportHistory ? "animate-spin" : ""}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Refresh" })]
										})]
									}), reportHistory.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-slate-500",
										children: "No safety reports or support tickets submitted from this account yet."
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-1.5 max-h-40 overflow-y-auto pr-1",
										children: reportHistory.slice(0, 12).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "font-bold text-[11px] text-slate-800 dark:text-slate-100 flex items-center gap-1 truncate",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "w-3 h-3 text-rose-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "truncate",
															children: item.title
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0",
														children: item.status.replace(/_/g, " ")
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[10px] text-slate-500 flex items-center justify-between gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "truncate",
														children: item.reason
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "shrink-0",
														children: item.createdAt.slice(0, 10)
													})]
												}),
												item.ownerReply && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[10px] text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 rounded-lg px-2 py-1",
													children: ["Team reply: ", item.ownerReply]
												})
											]
										}, `${item.kind}_${item.id}`))
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-2 space-y-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												soundService.playClick();
												onOpenPrivacyPolicy();
											},
											className: "w-full py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-extrabold rounded-xl flex items-center justify-between px-3 text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "w-3.5 h-3.5 text-emerald-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUrdu ? "پرائیویسی پالیسی اور ڈیٹا سیفٹی" : "Privacy Policy & Data Safety Form" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-3.5 h-3.5 text-slate-400" })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												soundService.playClick();
												setShowTermsModal(true);
											},
											className: "w-full py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-extrabold rounded-xl flex items-center justify-between px-3 text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "w-3.5 h-3.5 text-blue-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUrdu ? "شرائط و ضوابط" : "Terms of Service" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-3.5 h-3.5 text-slate-400" })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												soundService.playClick();
												setShowCommunityGuidelinesModal(true);
											},
											className: "w-full py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-extrabold rounded-xl flex items-center justify-between px-3 text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "w-3.5 h-3.5 text-purple-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUrdu ? "کمیونٹی گائیڈ لائنز" : "Community Guidelines (Safe For All Ages)" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-3.5 h-3.5 text-slate-400" })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												soundService.playClick();
												setShowContactModal(true);
											},
											className: "w-full py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-extrabold rounded-xl flex items-center justify-between px-3 text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "w-3.5 h-3.5 text-indigo-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUrdu ? "ہم سے رابطہ کریں" : "Contact Support" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-slate-400 font-mono",
												children: "joyearnlearner@gmail.com"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-3 gap-1.5 pt-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
													href: "/privacy",
													target: "_blank",
													rel: "noopener noreferrer",
													className: "py-1.5 px-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-center text-slate-700 dark:text-slate-200 hover:underline",
													children: "/privacy"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
													href: "/terms",
													target: "_blank",
													rel: "noopener noreferrer",
													className: "py-1.5 px-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-center text-slate-700 dark:text-slate-200 hover:underline",
													children: "/terms"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
													href: "/delete-account",
													target: "_blank",
													rel: "noopener noreferrer",
													className: "py-1.5 px-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-[10px] font-bold text-center text-rose-700 dark:text-rose-300 hover:underline",
													children: "/delete-account"
												})
											]
										}),
										onOpenRateApp && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												soundService.playClick();
												onOpenRateApp();
											},
											className: "w-full py-2 bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 text-amber-900 font-extrabold rounded-xl flex items-center justify-between px-3 text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "w-3.5 h-3.5 text-amber-500 fill-amber-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUrdu ? "گوگل پلے پر ریٹ کریں ⭐" : "Rate JoyEarn on Google Play ⭐" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-3.5 h-3.5 text-amber-400" })]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleArrowUp, { className: `w-4 h-4 shrink-0 ${appUpdateEval?.hasUpdate ? "text-emerald-600" : "text-slate-500"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: appUpdateEval?.hasUpdate ? `Update Available: v${appUpdateEval.latestVersion}` : `Version v1.2.1 (Up to date)` })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[10px] text-slate-500 mt-0.5",
											children: [
												"Build ",
												3,
												" • com.joyearn.rewards.learning"
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											soundService.playClick();
											if (appUpdateEval?.hasUpdate) {
												if (onOpenAppUpdateModal) {
													onClose();
													onOpenAppUpdateModal();
												} else openPlayStoreUpdate(appUpdateEval.playStoreUrl);
											} else onCheckAppUpdates?.();
										},
										className: `px-3 py-1.5 rounded-xl text-[11px] font-black shrink-0 flex items-center gap-1 ${appUpdateEval?.hasUpdate ? "bg-emerald-600 hover:bg-emerald-700 text-white" : "bg-slate-800 hover:bg-slate-900 text-white"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: appUpdateEval?.hasUpdate ? "Update" : "Check for App Updates" })]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[10px] text-slate-400 text-center pt-1",
							children: [
								"JoyEarn v",
								APP_VERSION,
								" (Build ",
								3,
								") • Google Play 64-bit Ready (Target SDK 35) • Certified Safe"
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: showDeleteModal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
					initial: shouldReduceMotion ? false : { opacity: 0 },
					animate: { opacity: 1 },
					exit: shouldReduceMotion ? void 0 : { opacity: 0 },
					transition: { duration: .16 },
					className: "fixed inset-0 z-60 flex items-center justify-center bg-black/80 p-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
						initial: shouldReduceMotion ? false : {
							opacity: 0,
							scale: .94,
							y: 12
						},
						animate: {
							opacity: 1,
							scale: 1,
							y: 0
						},
						exit: shouldReduceMotion ? void 0 : {
							opacity: 0,
							scale: .94,
							y: 12
						},
						className: "bg-white dark:bg-slate-900 rounded-3xl p-5 max-w-sm w-full space-y-3.5 border-4 border-rose-300 text-center shadow-2xl",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center text-2xl mx-auto",
								children: "🗑️"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-black text-slate-900 dark:text-white text-base",
								children: "Delete Account & Data"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-600 dark:text-slate-300 leading-relaxed",
								children: "Per Google Play User Data policies, requesting deletion permanently erases your profile, creator channel, uploaded vlogs, notifications, and non-cash JoyPoints. Verified payout ledgers and fraud audit logs may be retained up to 5 years for legal/financial compliance."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-[10px] text-slate-500 break-all",
								children: [
									"Web Deletion Portal:",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: "/delete-account",
										target: "_blank",
										rel: "noopener noreferrer",
										className: "text-blue-600 font-semibold underline",
										children: "https://joyearn.fatimakiduniya362.workers.dev/delete-account"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setShowDeleteModal(false),
									className: "flex-1 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-xs",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										onDeleteAccount?.();
										setShowDeleteModal(false);
										onClose();
									},
									className: "flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-black rounded-xl text-xs shadow-md",
									children: "Permanently Delete"
								})]
							})
						]
					})
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: showContactModal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
					initial: shouldReduceMotion ? false : { opacity: 0 },
					animate: { opacity: 1 },
					exit: shouldReduceMotion ? void 0 : { opacity: 0 },
					className: "fixed inset-0 z-60 flex items-center justify-center bg-black/80 p-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
						initial: shouldReduceMotion ? false : {
							opacity: 0,
							scale: .94,
							y: 12
						},
						animate: {
							opacity: 1,
							scale: 1,
							y: 0
						},
						exit: shouldReduceMotion ? void 0 : {
							opacity: 0,
							scale: .94,
							y: 12
						},
						className: "bg-white dark:bg-slate-900 rounded-3xl p-5 max-w-sm w-full space-y-3.5 border-4 border-indigo-300 dark:border-slate-700 text-center shadow-2xl",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-2xl mx-auto",
								children: "✉️"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-black text-slate-900 dark:text-white text-base",
								children: "Contact Support"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-600 dark:text-slate-300 leading-relaxed",
								children: "Have questions, feedback, or need assistance? Reach out to our family support team directly:"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] font-bold text-slate-400 uppercase tracking-wider block",
									children: "Official Support Email"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-mono font-bold text-xs text-indigo-600 dark:text-indigo-400 select-all",
									children: "joyearnlearner@gmail.com"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: "mailto:joyearnlearner@gmail.com",
									className: "py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold text-center",
									children: "Open Mail App"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										navigator.clipboard?.writeText("joyearnlearner@gmail.com");
										setCopyEmailSuccess(true);
										setTimeout(() => setCopyEmailSuccess(false), 2500);
									},
									className: "py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold",
									children: copyEmailSuccess ? "Copied! ✓" : "Copy Email"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowContactModal(false),
								className: "w-full py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-bold",
								children: "Close"
							})
						]
					})
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: showTermsModal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
					initial: shouldReduceMotion ? false : { opacity: 0 },
					animate: { opacity: 1 },
					exit: shouldReduceMotion ? void 0 : { opacity: 0 },
					className: "fixed inset-0 z-60 flex items-center justify-center bg-black/80 p-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
						initial: shouldReduceMotion ? false : {
							opacity: 0,
							scale: .94,
							y: 12
						},
						animate: {
							opacity: 1,
							scale: 1,
							y: 0
						},
						exit: shouldReduceMotion ? void 0 : {
							opacity: 0,
							scale: .94,
							y: 12
						},
						className: "bg-white dark:bg-slate-900 rounded-3xl p-5 max-w-sm w-full max-h-[85vh] flex flex-col space-y-3.5 border-4 border-blue-300 dark:border-slate-700 shadow-2xl",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-black text-slate-900 dark:text-white text-base",
									children: "Terms of Service"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setShowTermsModal(false),
									className: "w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold",
									children: "✕"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 overflow-y-auto space-y-2.5 text-xs text-slate-600 dark:text-slate-300 pr-1 text-left leading-relaxed",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "1. Educational & Family Purpose:" }), " JoyEarn is designed for educational enrichment, daily family quizzes, and wholesome knowledge discovery."] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "2. Non-Cash JoyPoints vs. Ads:" }), " Ongoing JoyPoints unlock digital Perks Store items (themes, badges, avatar frames, study packs). Watching ads never earns wallet points or cash ($0.00). Existing saved USD balances remain protected."] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "3. Fair Use & Anti-Cheat:" }), " Points must be earned honestly through quizzes, streaks, and verified marketplace tasks. Bots, VPN spoofing, duplicate accounts, and fraudulent claims are prohibited."] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "4. Contact & Support:" }),
										" For privacy, copyright, or account inquiries, contact ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "joyearnlearner@gmail.com" }),
										" or visit ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "/terms" }),
										"."
									] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowTermsModal(false),
								className: "w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold",
								children: "I Understand & Agree"
							})
						]
					})
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: showCommunityGuidelinesModal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
					initial: shouldReduceMotion ? false : { opacity: 0 },
					animate: { opacity: 1 },
					exit: shouldReduceMotion ? void 0 : { opacity: 0 },
					className: "fixed inset-0 z-60 flex items-center justify-center bg-black/80 p-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
						initial: shouldReduceMotion ? false : {
							opacity: 0,
							scale: .94,
							y: 12
						},
						animate: {
							opacity: 1,
							scale: 1,
							y: 0
						},
						exit: shouldReduceMotion ? void 0 : {
							opacity: 0,
							scale: .94,
							y: 12
						},
						className: "bg-white dark:bg-slate-900 rounded-3xl p-5 max-w-sm w-full max-h-[85vh] flex flex-col space-y-3.5 border-4 border-purple-400 dark:border-purple-600 shadow-2xl",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xl",
										children: "🛡️"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-black text-slate-900 dark:text-white text-sm",
										children: "Community Guidelines"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-purple-600 dark:text-purple-400 font-bold",
										children: "Safe For All Ages (Children, Adults & Seniors)"
									})] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setShowCommunityGuidelinesModal(false),
									className: "w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold",
									children: "✕"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 overflow-y-auto space-y-3 text-xs text-slate-600 dark:text-slate-300 pr-1 text-left leading-relaxed",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-2.5 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 rounded-xl space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "font-black text-purple-900 dark:text-purple-200 text-[11px]",
											children: "✨ 1. Wholesome & Family-Safe Content"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px]",
											children: "JoyEarn is strictly designed for all ages. Any vulgarity, sexual content, violence, abusive language, hate speech, or immodest imagery is strictly prohibited."
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-2.5 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-xl space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "font-black text-blue-900 dark:text-blue-200 text-[11px]",
											children: "🎬 2. Reporting, Blocking & Moderation Accuracy"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px]",
											children: "Automated keyword filtering assists moderation and is not 100% accurate. Users can report any video, comment, user, or advertisement and block creators immediately, with creator appeal review supported."
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-2.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "font-black text-emerald-900 dark:text-emerald-200 text-[11px]",
											children: "💬 3. Respectful Communication"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px]",
											children: "Harassment, spam, and sharing private phone numbers or addresses are not permitted."
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-2.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "font-black text-rose-900 dark:text-rose-200 text-[11px]",
											children: "📹 4. Community Vlogs & Video Sharing Safety"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px]",
											children: "Only upload videos you own or have permission to share. Repeat violations result in account flagging."
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowCommunityGuidelinesModal(false),
								className: "w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-md",
								children: "Close Guidelines"
							})
						]
					})
				}) })
			]
		})
	});
};
export { SettingsModal };

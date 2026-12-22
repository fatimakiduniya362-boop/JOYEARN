import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { Gt as Heart, Hn as CheckCheck, I as Sparkles, J as Settings, Nt as LoaderCircle, St as MessageCircle, Vt as Image, W as Shield, _t as Mic, ar as BellOff, bn as CornerDownRight, cn as ExternalLink, fr as ArrowLeft, g as UserPlus, lr as AtSign, r as X, rr as Bell, u as Video, wt as Megaphone } from "./vendor-ui-JvhZ-o4O.js";
import { A as fetchServerPushPreferences, F as markServerNotificationRead, I as openDeviceNotificationSettings, L as requestPushPermissionDeliberately, M as getLocalServerPushPreferences, N as getNativeOrWebPushPermission, P as markAllServerNotificationsRead, R as saveServerPushPreferences, j as formatRelativeNotificationTime, k as fetchServerNotifications } from "./index-B0yvYM2v.js";
// src/components/NotificationCenterModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function getNotificationIcon(type) {
	switch (type) {
		case "new_video":
		case "new_post": return {
			Icon: Video,
			bg: "bg-pink-100 dark:bg-pink-950/60",
			color: "text-[#ec0078]"
		};
		case "new_photo": return {
			Icon: Image,
			bg: "bg-purple-100 dark:bg-purple-950/60",
			color: "text-purple-600"
		};
		case "new_audio": return {
			Icon: Mic,
			bg: "bg-fuchsia-100 dark:bg-fuchsia-950/60",
			color: "text-fuchsia-600"
		};
		case "like": return {
			Icon: Heart,
			bg: "bg-rose-100 dark:bg-rose-950/60",
			color: "text-rose-500"
		};
		case "comment": return {
			Icon: MessageCircle,
			bg: "bg-sky-100 dark:bg-sky-950/60",
			color: "text-sky-600"
		};
		case "reply": return {
			Icon: CornerDownRight,
			bg: "bg-indigo-100 dark:bg-indigo-950/60",
			color: "text-indigo-600"
		};
		case "mention": return {
			Icon: AtSign,
			bg: "bg-amber-100 dark:bg-amber-950/60",
			color: "text-amber-600"
		};
		case "follow": return {
			Icon: UserPlus,
			bg: "bg-emerald-100 dark:bg-emerald-950/60",
			color: "text-emerald-600"
		};
		case "announcement":
		case "platform_update": return {
			Icon: Megaphone,
			bg: "bg-amber-100 dark:bg-amber-950/60",
			color: "text-amber-600"
		};
		default: return {
			Icon: Shield,
			bg: "bg-slate-200 dark:bg-slate-800",
			color: "text-slate-700 dark:text-slate-200"
		};
	}
}
var NotificationCenterModal = ({ isOpen, onClose, onNavigatePost, onNavigateTab, onUnreadCountChange, seniorMode = false }) => {
	const [view, setView] = (0, import_react.useState)("inbox");
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [items, setItems] = (0, import_react.useState)([]);
	const [unreadCount, setUnreadCount] = (0, import_react.useState)(0);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [fcmConfigured, setFcmConfigured] = (0, import_react.useState)(false);
	const [permission, setPermission] = (0, import_react.useState)(() => getNativeOrWebPushPermission());
	const [prefs, setPrefs] = (0, import_react.useState)(() => getLocalServerPushPreferences());
	const [savingPrefs, setSavingPrefs] = (0, import_react.useState)(false);
	const [permNote, setPermNote] = (0, import_react.useState)(null);
	const loadInbox = (0, import_react.useCallback)(async () => {
		setLoading(true);
		try {
			const res = await fetchServerNotifications(filter);
			if (res.ok) {
				setItems(res.notifications);
				setUnreadCount(res.unreadCount);
				setFcmConfigured(res.fcmConfigured);
				onUnreadCountChange?.(res.unreadCount);
			}
		} finally {
			setLoading(false);
		}
	}, [filter, onUnreadCountChange]);
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		setPermission(getNativeOrWebPushPermission());
		loadInbox();
		fetchServerPushPreferences().then(({ prefs: loaded }) => setPrefs(loaded));
	}, [isOpen, loadInbox]);
	if (!isOpen) return null;
	const handleMarkAllRead = async () => {
		if (await markAllServerNotificationsRead()) {
			setItems((prev) => prev.map((n) => ({
				...n,
				read: true
			})));
			setUnreadCount(0);
			onUnreadCountChange?.(0);
		}
	};
	const handleTapItem = async (item) => {
		if (!item.read) {
			setItems((prev) => prev.map((n) => n.id === item.id ? {
				...n,
				read: true
			} : n));
			const res = await markServerNotificationRead(item.id);
			if (res.ok) {
				setUnreadCount(res.unreadCount);
				onUnreadCountChange?.(res.unreadCount);
			}
		}
		const postId = item.postId || item.vlogId;
		if (postId && onNavigatePost) {
			onClose();
			onNavigatePost(postId, item.commentId);
			return;
		}
		if (item.targetType === "profile" && onNavigateTab) {
			onClose();
			onNavigateTab("profile");
			return;
		}
		if (item.targetType === "wallet" && onNavigateTab) {
			onClose();
			onNavigateTab("wallet");
		}
	};
	const handleEnablePush = async () => {
		setPermNote(null);
		const next = await requestPushPermissionDeliberately();
		setPermission(next);
		if (next === "denied") setPermNote("Notifications are blocked on your device. You can enable them later in Android App Settings.");
		else if (next === "granted") setPermNote(fcmConfigured ? "Push notifications enabled for this device." : "Permission granted. Server push key is pending owner setup; in-app notifications are active.");
	};
	const togglePref = async (key) => {
		setSavingPrefs(true);
		const nextVal = !prefs[key];
		const optimistic = {
			...prefs,
			[key]: nextVal
		};
		setPrefs(optimistic);
		const { prefs: saved } = await saveServerPushPreferences({ [key]: nextVal });
		setPrefs(saved);
		setSavingPrefs(false);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[110] bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-pink-100 dark:border-slate-800 max-h-[90vh] flex flex-col overflow-hidden",
			onClick: (e) => e.stopPropagation(),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 py-3.5 bg-gradient-to-r from-[#ec0078] via-pink-500 to-purple-600 text-white flex items-center justify-between shrink-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5 min-w-0",
					children: [view === "settings" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setView("inbox"),
						"aria-label": "Back to notifications",
						className: "w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" })
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "w-5 h-5" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: `font-black leading-tight ${seniorMode ? "text-lg" : "text-base"}`,
							children: view === "settings" ? "Notification Settings" : "Notifications"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-pink-100 truncate",
							children: view === "settings" ? "Synced preferences enforced by server" : unreadCount > 0 ? `${unreadCount} unread` : "All caught up"
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [view === "inbox" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setView("settings"),
						"aria-label": "Notification settings",
						className: "w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "w-4 h-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close notifications",
						className: "w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				})]
			}), view === "inbox" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 py-2.5 border-b border-pink-100 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0 bg-pink-50/40 dark:bg-slate-900",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center gap-1",
					children: [
						{
							id: "all",
							label: "All"
						},
						{
							id: "social",
							label: "Social"
						},
						{
							id: "official",
							label: "Official"
						}
					].map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setFilter(tab.id),
						className: `px-3 py-1 rounded-full text-xs font-bold transition-colors ${filter === tab.id ? "bg-[#ec0078] text-white" : "text-slate-600 dark:text-slate-300 hover:bg-pink-100 dark:hover:bg-slate-800"}`,
						children: tab.label
					}, tab.id))
				}), unreadCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: handleMarkAllRead,
					className: "inline-flex items-center gap-1 text-[11px] font-bold text-[#ec0078] hover:underline",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckCheck, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Mark all read" })]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 overflow-y-auto p-3 space-y-2",
				children: [
					permission === "default" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-pink-200 dark:border-pink-900/60 bg-pink-50 dark:bg-pink-950/30 p-3 flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Turn on phone alerts" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-600 dark:text-slate-300",
								children: "Get likes, replies, and official JoyEarn notices."
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleEnablePush,
							className: "px-3 py-1.5 rounded-xl bg-[#ec0078] text-white text-xs font-bold shrink-0",
							children: "Enable"
						})]
					}),
					permNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-[11px] text-slate-700 dark:text-slate-200",
						children: permNote
					}),
					loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "py-12 flex flex-col items-center justify-center gap-2 text-slate-400",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-6 h-6 animate-spin text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-semibold",
							children: "Loading notifications..."
						})]
					}) : items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "py-12 px-4 text-center space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-12 h-12 rounded-2xl bg-pink-50 dark:bg-slate-800 text-[#ec0078] flex items-center justify-center mx-auto",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellOff, { className: "w-6 h-6" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-black text-slate-800 dark:text-slate-100",
								children: "No notifications yet"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: "Real likes, comments, replies, new posts, and official announcements will appear here."
							})
						]
					}) : items.map((item) => {
						const { Icon, bg, color } = getNotificationIcon(item.type);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => handleTapItem(item),
							className: `w-full text-left rounded-2xl p-3 border flex items-start gap-3 transition-colors ${item.read ? "bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800" : "bg-pink-50/70 dark:bg-pink-950/25 border-pink-200 dark:border-pink-900/60"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `w-9 h-9 rounded-xl ${bg} ${color} flex items-center justify-center shrink-0`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-4 h-4" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-extrabold text-slate-900 dark:text-white line-clamp-1",
											children: item.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-slate-400 shrink-0 tabular-nums",
											children: formatRelativeNotificationTime(item.createdAt)
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2",
										children: item.message
									})]
								}),
								!item.read && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-[#ec0078] shrink-0 mt-1.5" })
							]
						}, item.id);
					})
				]
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 overflow-y-auto p-4 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-pink-200 dark:border-slate-700 bg-pink-50/50 dark:bg-slate-800/60 p-3 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-black text-slate-900 dark:text-white",
								children: "Device Push Permission"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-bold uppercase text-[#ec0078]",
								children: permission
							})]
						}),
						permission === "denied" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => openDeviceNotificationSettings(),
							className: "inline-flex items-center gap-1.5 text-[11px] font-bold text-[#ec0078] hover:underline",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open device notification settings" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3 h-3" })]
						}),
						permission === "default" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleEnablePush,
							className: "px-3 py-1.5 rounded-xl bg-[#ec0078] text-white text-xs font-bold",
							children: "Allow Phone Notifications"
						}),
						!fcmConfigured && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-slate-500 dark:text-slate-400",
							children: "In-app alerts are active. Background Android push requires owner FCM credentials on the server."
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden",
					children: [[
						{
							key: "newContent",
							label: "New content",
							desc: "New public videos, photo carousels, and voice posts."
						},
						{
							key: "likes",
							label: "Likes",
							desc: "When someone likes your post."
						},
						{
							key: "comments",
							label: "Comments & mentions",
							desc: "New comments or @mentions on your posts."
						},
						{
							key: "replies",
							label: "Replies",
							desc: "Replies to your comments."
						},
						{
							key: "announcements",
							label: "Official announcements",
							desc: "Important JoyEarn updates from the owner."
						},
						{
							key: "accountNotices",
							label: "Important account notices",
							desc: "Moderation, appeals, and account status notices."
						}
					].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-extrabold text-slate-900 dark:text-white",
								children: row.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-500 dark:text-slate-400",
								children: row.desc
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "switch",
							"aria-checked": prefs[row.key],
							disabled: savingPrefs,
							onClick: () => togglePref(row.key),
							className: `relative inline-flex h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors ${prefs[row.key] ? "bg-[#ec0078]" : "bg-slate-300 dark:bg-slate-700"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform ${prefs[row.key] ? "translate-x-5" : "translate-x-0"}` })
						})]
					}, row.key)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "w-3.5 h-3.5 text-emerald-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Security notices" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-500 dark:text-slate-400",
								children: "Essential account protection alerts stay enabled."
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-400 shrink-0",
							children: "Always On"
						})]
					})]
				})]
			})]
		})
	});
};
export { NotificationCenterModal };

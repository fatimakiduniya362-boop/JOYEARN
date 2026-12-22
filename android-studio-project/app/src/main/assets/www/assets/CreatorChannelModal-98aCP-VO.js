import { a as __toESM, r as __exportAll } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { Gt as Heart, K as ShieldAlert, Nt as LoaderCircle, Pt as ListVideo, Vn as Check, Yn as Calendar, _ as UserCheck, _r as motion, at as Play, ct as PenLine, g as UserPlus, on as Eye, or as Ban, p as Users, q as Share2, r as X, sr as BadgeCheck, tn as Flag, u as Video } from "./vendor-ui-JvhZ-o4O.js";
import { t as useReducedMotion } from "./use-reduced-motion-BWV4q88E.js";
import { Cn as submitUserSafetyReport, Er as updateCreatorChannelProfile, Nn as blockCreator, Qn as getFollowedCreators, Zn as getCreatorChannelProfile, _n as getLocalUserSocialSettings, ai as AnimatePresence, cr as isFollowingCreator, hr as reportVlog, ii as AnimatedNumber, nn as soundService, wn as toggleRestrictUser, xr as toggleFollowCreator } from "./index-B0yvYM2v.js";
// src/services/playlistService.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var PLAYLISTS_STORAGE_KEY = "joyearn_custom_playlists";
var DEFAULT_INITIAL_PLAYLISTS = [
	{
		id: "pl_favorites",
		name: "Family Favorites",
		emoji: "⭐",
		description: "Our top wholesome and favorite educational videos",
		videoIds: [
			"v1",
			"v2",
			"v3"
		],
		createdAt: 17e11
	},
	{
		id: "pl_science",
		name: "Science & Discovery",
		emoji: "🔬",
		description: "Fascinating space, nature, and biology explorations",
		videoIds: [
			"v3",
			"v1",
			"v7"
		],
		createdAt: 1700000001e3
	},
	{
		id: "pl_creativity",
		name: "Creative & Stories",
		emoji: "🎨",
		description: "Hands-on origami, art skills, and moral stories",
		videoIds: [
			"v4",
			"v5",
			"v6"
		],
		createdAt: 1700000002e3
	}
];
var playlistService = {
	getPlaylists() {
		try {
			const stored = localStorage.getItem(PLAYLISTS_STORAGE_KEY);
			if (stored) {
				const parsed = JSON.parse(stored);
				if (Array.isArray(parsed) && parsed.length > 0) return parsed;
			}
		} catch {}
		return DEFAULT_INITIAL_PLAYLISTS;
	},
	savePlaylists(playlists) {
		try {
			localStorage.setItem(PLAYLISTS_STORAGE_KEY, JSON.stringify(playlists));
		} catch {}
	},
	createPlaylist(name, emoji = "📁", initialVideoId) {
		const trimmedName = name.trim() || "My Playlist";
		const newPlaylist = {
			id: `pl_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
			name: trimmedName,
			emoji: emoji || "📁",
			videoIds: initialVideoId ? [initialVideoId] : [],
			createdAt: Date.now()
		};
		const updated = [newPlaylist, ...this.getPlaylists()];
		this.savePlaylists(updated);
		return newPlaylist;
	},
	deletePlaylist(playlistId) {
		const updated = this.getPlaylists().filter((p) => p.id !== playlistId);
		this.savePlaylists(updated);
		return updated;
	},
	toggleVideoInPlaylist(playlistId, videoId) {
		const current = this.getPlaylists();
		let isAdded = false;
		const updated = current.map((p) => {
			if (p.id !== playlistId) return p;
			if (p.videoIds.includes(videoId)) {
				isAdded = false;
				return {
					...p,
					videoIds: p.videoIds.filter((id) => id !== videoId)
				};
			} else {
				isAdded = true;
				return {
					...p,
					videoIds: [...p.videoIds, videoId]
				};
			}
		});
		this.savePlaylists(updated);
		return {
			updated,
			isAdded
		};
	},
	isVideoInPlaylist(playlist, videoId) {
		return Boolean(playlist?.videoIds?.includes(videoId));
	}
};
// src/components/CreatorChannelModal.tsx
var CreatorChannelModal_exports = /* @__PURE__ */ __exportAll({ CreatorChannelModal: () => CreatorChannelModal });
var import_jsx_runtime = require_jsx_runtime();
var DEFAULT_BANNER_GRADIENT = "linear-gradient(135deg, #ec0078 0%, #f43f5e 52%, #fb7185 100%)";
var CreatorChannelModal = ({ isOpen, creatorUid, creatorNameFallback = "JoyEarn Creator", creatorAvatarFallback = "", currentUser, onClose, onSelectVlog, onBlockedCreator, onFollowChanged, seniorMode = false, reducedMotion = false }) => {
	const prefersReducedMotion = useReducedMotion();
	const shouldReduceMotion = Boolean(reducedMotion || prefersReducedMotion);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [channel, setChannel] = (0, import_react.useState)(null);
	const [videos, setVideos] = (0, import_react.useState)([]);
	const [activeTab, setActiveTab] = (0, import_react.useState)("videos");
	const [following, setFollowing] = (0, import_react.useState)(false);
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [editName, setEditName] = (0, import_react.useState)("");
	const [editHandle, setEditHandle] = (0, import_react.useState)("");
	const [editBio, setEditBio] = (0, import_react.useState)("");
	const [editBannerUrl, setEditBannerUrl] = (0, import_react.useState)("");
	const [savingProfile, setSavingProfile] = (0, import_react.useState)(false);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const [noticeMsg, setNoticeMsg] = (0, import_react.useState)(null);
	const [isRestricted, setIsRestricted] = (0, import_react.useState)(() => getLocalUserSocialSettings(currentUser?.uid).restrictedUids.includes(creatorUid));
	const [listMode, setListMode] = (0, import_react.useState)(null);
	const isOwnChannel = Boolean(currentUser?.uid && currentUser.uid !== "guest" && currentUser.uid !== "local" && !currentUser.uid.startsWith("joy_") && currentUser.uid === creatorUid);
	(0, import_react.useEffect)(() => {
		if (!isOpen || !creatorUid) return;
		let active = true;
		setLoading(true);
		setEditing(false);
		setErrorMsg(null);
		setNoticeMsg(null);
		setFollowing(isFollowingCreator(creatorUid, currentUser?.uid));
		getCreatorChannelProfile(creatorUid, currentUser?.uid, creatorNameFallback, creatorAvatarFallback).then((res) => {
			if (!active) return;
			setChannel(res.channel);
			setVideos(res.videos || []);
			setEditName(res.channel.channelName || creatorNameFallback);
			setEditHandle(res.channel.handle || "");
			setEditBio(res.channel.bio || "");
			setEditBannerUrl(res.channel.bannerUrl || "");
			setFollowing(typeof res.channel.isFollowing === "boolean" ? res.channel.isFollowing : isFollowingCreator(creatorUid, currentUser?.uid));
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, [
		isOpen,
		creatorUid,
		currentUser?.uid,
		creatorNameFallback,
		creatorAvatarFallback
	]);
	if (!isOpen) return null;
	const playlists = playlistService.getPlaylists();
	const followedList = getFollowedCreators(isOwnChannel ? currentUser?.uid : creatorUid);
	const handleToggleFollow = () => {
		soundService.playClick();
		const creatorPrivacy = getLocalUserSocialSettings(creatorUid);
		if (!following && creatorPrivacy.whoCanFollow === "nobody") {
			setErrorMsg("This creator has disabled new followers in their privacy settings.");
			return;
		}
		if (!following && creatorPrivacy.whoCanFollow === "approval_required") setNoticeMsg("Follow request recorded for creator approval.");
		const res = toggleFollowCreator(creatorUid, currentUser?.uid);
		setFollowing(res.following);
		setChannel((prev) => prev ? {
			...prev,
			followersCount: Math.max(0, prev.followersCount + (res.following ? 1 : -1))
		} : prev);
		onFollowChanged?.();
	};
	const handleToggleRestrict = async () => {
		if (isOwnChannel) return;
		soundService.playClick();
		const nextRestricted = !isRestricted;
		await toggleRestrictUser(currentUser?.uid, creatorUid, nextRestricted);
		setIsRestricted(nextRestricted);
		setNoticeMsg(nextRestricted ? `${displayChannel.channelName} restricted. Their clips and comments are hidden from your feed.` : `Unrestricted ${displayChannel.channelName}.`);
	};
	const handleSaveChannel = async (e) => {
		e.preventDefault();
		if (!isOwnChannel || savingProfile) return;
		setSavingProfile(true);
		setErrorMsg(null);
		setNoticeMsg(null);
		try {
			const cleanHandle = editHandle.trim().replace(/^@+/, "").replace(/[^a-zA-Z0-9_.-]/g, "").slice(0, 32);
			const res = await updateCreatorChannelProfile(creatorUid, {
				channelName: editName.trim().slice(0, 60) || "JoyEarn Creator",
				handle: cleanHandle || void 0,
				bio: editBio.trim().slice(0, 260),
				bannerUrl: editBannerUrl.trim().slice(0, 500)
			});
			if (!res.success) {
				setErrorMsg(res.error || "Could not save channel profile.");
				return;
			}
			setChannel((prev) => prev ? {
				...prev,
				channelName: editName.trim() || prev.channelName,
				handle: cleanHandle || prev.handle,
				bio: editBio.trim(),
				bannerUrl: editBannerUrl.trim()
			} : prev);
			setEditing(false);
			setNoticeMsg("Channel profile updated.");
		} finally {
			setSavingProfile(false);
		}
	};
	const handleBlock = () => {
		if (isOwnChannel) return;
		soundService.playClick();
		blockCreator(creatorUid);
		onBlockedCreator?.(creatorUid);
		onClose();
	};
	const handleShareProfile = async () => {
		soundService.playClick();
		const shareTitle = `${displayChannel.channelName} (@${displayChannel.handle}) on JoyEarn`;
		const shareUrl = typeof window !== "undefined" ? window.location.origin : "https://joyearn.app";
		if (typeof navigator !== "undefined" && typeof navigator.share === "function") try {
			await navigator.share({
				title: shareTitle,
				text: displayChannel.bio,
				url: shareUrl
			});
			setNoticeMsg("Creator profile shared!");
			return;
		} catch {}
		try {
			if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) await navigator.clipboard.writeText(`${shareTitle} - ${shareUrl}`);
			setNoticeMsg("Creator link copied to clipboard!");
		} catch {
			setNoticeMsg("Share ready!");
		}
	};
	const handleReportCreator = async () => {
		if (isOwnChannel) return;
		soundService.playClick();
		const targetVideoId = videos[0]?.id;
		if (targetVideoId) await reportVlog(targetVideoId, "inappropriate clothing or content", currentUser?.uid || `Creator profile safety report (${creatorUid})`);
		await submitUserSafetyReport({
			targetType: "user",
			targetId: creatorUid,
			targetUid: creatorUid,
			targetName: displayChannel.channelName,
			reporterUid: currentUser?.uid || "guest",
			reason: "Creator profile safety report",
			details: `Reported from CreatorChannelModal (@${displayChannel.handle})`
		});
		setNoticeMsg("Creator safety report submitted for moderation review.");
	};
	const totalLikes = videos.reduce((sum, v) => sum + (v.likeCount || 0), 0);
	const displayChannel = channel || {
		uid: creatorUid,
		channelName: creatorNameFallback,
		handle: creatorNameFallback.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 16) || "creator",
		bio: "JoyEarn creator sharing family-friendly videos.",
		photoURL: creatorAvatarFallback,
		bannerUrl: "",
		followersCount: following ? 1 : 0,
		followingCount: 0,
		totalViews: videos.reduce((sum, v) => sum + (v.viewCount || 0), 0),
		joinedAt: (/* @__PURE__ */ new Date()).toISOString(),
		verifiedAdPartner: false,
		verifiedCreator: false
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
		initial: shouldReduceMotion ? false : { opacity: 0 },
		animate: { opacity: 1 },
		transition: { duration: .18 },
		className: "fixed inset-0 z-[105] bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
			initial: shouldReduceMotion ? false : {
				opacity: 0,
				y: 28,
				scale: .97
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
			onClick: (e) => e.stopPropagation(),
			className: "w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-pink-100 max-h-[92vh] flex flex-col overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative h-28 sm:h-32 shrink-0 bg-cover bg-center",
					style: { backgroundImage: displayChannel.bannerUrl ? `url(${displayChannel.bannerUrl})` : DEFAULT_BANNER_GRADIENT },
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.button, {
							type: "button",
							whileTap: shouldReduceMotion ? void 0 : { scale: .9 },
							onClick: onClose,
							"aria-label": "Close channel",
							className: "absolute top-3 right-3 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-xs",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/45 text-white text-[11px] font-bold backdrop-blur-xs",
							children: seniorMode ? "کریئیٹر چینل" : "Creator Channel"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 pb-3 border-b border-pink-100 shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-end justify-between gap-3 -mt-8 relative z-10",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-end gap-3 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
									initial: shouldReduceMotion ? false : {
										scale: .82,
										opacity: 0
									},
									animate: {
										scale: 1,
										opacity: 1
									},
									transition: {
										type: "spring",
										stiffness: 380,
										damping: 24,
										delay: .05
									},
									className: "w-16 h-16 rounded-2xl ring-4 ring-white bg-pink-100 overflow-hidden shadow-md shrink-0 flex items-center justify-center",
									children: displayChannel.photoURL ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: displayChannel.photoURL,
										alt: displayChannel.channelName,
										className: "w-full h-full object-cover"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xl font-black text-[#ec0078]",
										children: displayChannel.channelName.charAt(0).toUpperCase()
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 pb-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
										className: "text-base font-black text-slate-900 truncate flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: displayChannel.channelName
										}), (displayChannel.verifiedCreator || displayChannel.verifiedAdPartner) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeCheck, {
											className: "w-4 h-4 text-[#ec0078] shrink-0",
											"aria-label": "Verified Creator"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs font-bold text-[#ec0078] truncate",
										children: ["@", displayChannel.handle]
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5 shrink-0 pb-0.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.button, {
									type: "button",
									whileTap: shouldReduceMotion ? void 0 : { scale: .9 },
									onClick: () => void handleShareProfile(),
									title: "Share creator profile",
									"aria-label": "Share creator profile",
									className: "min-w-[38px] min-h-[38px] rounded-full bg-pink-50 hover:bg-pink-100 text-[#ec0078] flex items-center justify-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-4 h-4" })
								}), isOwnChannel ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.button, {
									type: "button",
									whileTap: shouldReduceMotion ? void 0 : { scale: .94 },
									onClick: () => setEditing((prev) => !prev),
									className: "min-h-[40px] px-3.5 rounded-full bg-pink-50 hover:bg-pink-100 border border-pink-200 text-[#831843] text-xs font-extrabold flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: editing ? "Cancel" : "Edit Channel" })]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.button, {
										type: "button",
										whileTap: shouldReduceMotion ? void 0 : { scale: .93 },
										onClick: handleToggleFollow,
										className: `min-h-[40px] px-4 rounded-full text-xs font-extrabold flex items-center gap-1.5 transition-colors ${following ? "bg-pink-50 text-[#ec0078] border border-pink-200" : "bg-[#ec0078] text-white shadow-xs"}`,
										children: [following ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserCheck, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: following ? "Following" : "Follow" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.button, {
										type: "button",
										whileTap: shouldReduceMotion ? void 0 : { scale: .9 },
										onClick: () => void handleReportCreator(),
										title: "Report creator",
										"aria-label": "Report creator",
										className: "min-w-[38px] min-h-[38px] rounded-full bg-slate-100 hover:bg-amber-50 text-slate-600 hover:text-amber-600 flex items-center justify-center",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "w-3.5 h-3.5" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.button, {
										type: "button",
										whileTap: shouldReduceMotion ? void 0 : { scale: .9 },
										onClick: () => void handleToggleRestrict(),
										title: isRestricted ? "Unrestrict creator" : "Restrict creator",
										"aria-label": isRestricted ? "Unrestrict creator" : "Restrict creator",
										className: `min-w-[38px] min-h-[38px] rounded-full flex items-center justify-center ${isRestricted ? "bg-purple-600 text-white" : "bg-slate-100 hover:bg-purple-50 text-slate-600 hover:text-purple-600"}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-3.5 h-3.5" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.button, {
										type: "button",
										whileTap: shouldReduceMotion ? void 0 : { scale: .9 },
										onClick: handleBlock,
										title: "Block this creator",
										"aria-label": "Block creator",
										className: "min-w-[38px] min-h-[38px] rounded-full bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 flex items-center justify-center",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ban, { className: "w-4 h-4" })
									})
								] })]
							})]
						}),
						displayChannel.bio && !editing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-600 mt-2.5 leading-relaxed",
							children: displayChannel.bio
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
							initial: shouldReduceMotion ? false : {
								opacity: 0,
								y: 8
							},
							animate: {
								opacity: 1,
								y: 0
							},
							transition: {
								duration: .22,
								delay: .06
							},
							className: "grid grid-cols-4 gap-1.5 mt-3 bg-pink-50/70 border border-pink-100 rounded-2xl p-2.5 text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setListMode((prev) => prev === "followers" ? null : "followers"),
									className: "rounded-xl hover:bg-pink-100/60 py-1 transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs font-black text-slate-900 tabular-nums flex items-center justify-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-3.5 h-3.5 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatedNumber, {
											value: displayChannel.followersCount,
											reducedMotion: shouldReduceMotion
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] font-semibold text-slate-500",
										children: "Followers"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setListMode((prev) => prev === "following" ? null : "following"),
									className: "rounded-xl hover:bg-pink-100/60 py-1 transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs font-black text-slate-900 tabular-nums flex items-center justify-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserCheck, { className: "w-3.5 h-3.5 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatedNumber, {
											value: Math.max(displayChannel.followingCount || 0, isOwnChannel ? followedList.length : 0),
											reducedMotion: shouldReduceMotion
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] font-semibold text-slate-500",
										children: "Following"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs font-black text-slate-900 tabular-nums flex items-center justify-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: "w-3.5 h-3.5 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatedNumber, {
											value: totalLikes,
											reducedMotion: shouldReduceMotion
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] font-semibold text-slate-500",
										children: "Total Likes"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs font-black text-slate-900 tabular-nums flex items-center justify-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatedNumber, {
											value: displayChannel.totalViews,
											reducedMotion: shouldReduceMotion
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] font-semibold text-slate-500",
										children: "Views"
									})]
								})
							]
						}),
						listMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2.5 rounded-2xl border border-pink-200 bg-white p-3 space-y-2 text-left",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-black text-slate-900 capitalize",
									children: listMode === "followers" ? "Followers" : "Following"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setListMode(null),
									className: "text-[11px] font-bold text-[#ec0078]",
									children: "Close"
								})]
							}), listMode === "following" ? followedList.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-500",
								children: "No followed creators synced on this profile yet."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "max-h-32 overflow-y-auto space-y-1",
								children: followedList.map((fUid) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-xs bg-pink-50/70 rounded-xl px-2.5 py-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-bold text-slate-800 truncate",
										children: fUid
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-semibold text-[#ec0078]",
										children: "Following"
									})]
								}, fUid))
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-600",
								children: displayChannel.followersCount === 0 ? "No verified followers yet." : `${displayChannel.followersCount} ${displayChannel.followersCount === 1 ? "person follows" : "people follow"} @${displayChannel.handle}.`
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1.5 text-[10px] text-slate-400 flex items-center justify-end gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Joined",
								" ",
								new Date(displayChannel.joinedAt || Date.now()).toLocaleDateString(void 0, {
									month: "short",
									year: "numeric"
								})
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: noticeMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.p, {
							initial: shouldReduceMotion ? false : {
								opacity: 0,
								y: -6
							},
							animate: {
								opacity: 1,
								y: 0
							},
							exit: shouldReduceMotion ? void 0 : {
								opacity: 0,
								y: -6
							},
							transition: { duration: .18 },
							className: "mt-2 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5",
							children: noticeMsg
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.p, {
							initial: shouldReduceMotion ? false : {
								opacity: 0,
								y: -6
							},
							animate: {
								opacity: 1,
								y: 0
							},
							exit: shouldReduceMotion ? void 0 : {
								opacity: 0,
								y: -6
							},
							transition: { duration: .18 },
							className: "mt-2 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-1.5 flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: errorMsg })]
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: editing && isOwnChannel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.form, {
							initial: shouldReduceMotion ? false : {
								opacity: 0,
								height: 0
							},
							animate: {
								opacity: 1,
								height: "auto"
							},
							exit: shouldReduceMotion ? void 0 : {
								opacity: 0,
								height: 0
							},
							transition: { duration: .22 },
							onSubmit: handleSaveChannel,
							className: "mt-3 space-y-2.5 bg-pink-50/50 p-3 rounded-2xl border border-pink-100 overflow-hidden",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										maxLength: 60,
										value: editName,
										onChange: (e) => setEditName(e.target.value),
										placeholder: "Channel Name",
										className: "rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 outline-hidden focus:border-[#ec0078]"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										maxLength: 32,
										value: editHandle,
										onChange: (e) => setEditHandle(e.target.value),
										placeholder: "@handle",
										className: "rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 outline-hidden focus:border-[#ec0078]"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									rows: 2,
									maxLength: 260,
									value: editBio,
									onChange: (e) => setEditBio(e.target.value),
									placeholder: "Tell viewers about your family-friendly channel...",
									className: "w-full rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs text-slate-900 outline-hidden focus:border-[#ec0078] resize-none"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "url",
									maxLength: 500,
									value: editBannerUrl,
									onChange: (e) => setEditBannerUrl(e.target.value),
									placeholder: "Cover Banner Image URL (optional https://...)",
									className: "w-full rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs text-slate-900 outline-hidden focus:border-[#ec0078]"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.button, {
									type: "submit",
									whileTap: shouldReduceMotion ? void 0 : { scale: .96 },
									disabled: savingProfile,
									className: "w-full min-h-[40px] rounded-xl bg-[#ec0078] text-white text-xs font-black flex items-center justify-center gap-1.5 disabled:opacity-50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: savingProfile ? "Saving..." : "Save Channel Changes" })]
								})
							]
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 mt-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.button, {
								type: "button",
								whileTap: shouldReduceMotion ? void 0 : { scale: .96 },
								onClick: () => setActiveTab("videos"),
								className: `relative flex-1 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors ${activeTab === "videos" ? "text-white" : "bg-pink-50 text-[#831843] hover:bg-pink-100"}`,
								children: [
									activeTab === "videos" && (shouldReduceMotion ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-0 rounded-xl bg-[#ec0078]" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.span, {
										layoutId: "creatorChannelTabPill",
										transition: {
											type: "spring",
											stiffness: 460,
											damping: 32
										},
										className: "absolute inset-0 rounded-xl bg-[#ec0078]"
									})),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-3.5 h-3.5 relative z-10" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "relative z-10",
										children: [
											"Videos (",
											videos.length,
											")"
										]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.button, {
								type: "button",
								whileTap: shouldReduceMotion ? void 0 : { scale: .96 },
								onClick: () => setActiveTab("playlists"),
								className: `relative flex-1 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors ${activeTab === "playlists" ? "text-white" : "bg-pink-50 text-[#831843] hover:bg-pink-100"}`,
								children: [
									activeTab === "playlists" && (shouldReduceMotion ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-0 rounded-xl bg-[#ec0078]" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.span, {
										layoutId: "creatorChannelTabPill",
										transition: {
											type: "spring",
											stiffness: 460,
											damping: 32
										},
										className: "absolute inset-0 rounded-xl bg-[#ec0078]"
									})),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListVideo, { className: "w-3.5 h-3.5 relative z-10" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "relative z-10",
										children: [
											"Playlists (",
											playlists.length,
											")"
										]
									})
								]
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto p-4 space-y-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, {
						mode: "wait",
						children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
							initial: shouldReduceMotion ? false : { opacity: 0 },
							animate: { opacity: 1 },
							exit: shouldReduceMotion ? void 0 : { opacity: 0 },
							className: "py-12 flex items-center justify-center gap-2 text-xs text-slate-500",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-5 h-5 animate-spin text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Loading creator channel..." })]
						}, "channel-loading") : activeTab === "videos" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
							initial: shouldReduceMotion ? false : {
								opacity: 0,
								y: 8
							},
							animate: {
								opacity: 1,
								y: 0
							},
							exit: shouldReduceMotion ? void 0 : {
								opacity: 0,
								y: -6
							},
							transition: { duration: .18 },
							className: "space-y-3",
							children: videos.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-10 text-center space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-8 h-8 text-pink-300 mx-auto" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-slate-800",
										children: "No published videos yet"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500",
										children: "Videos published publicly by this creator will appear here."
									})
								]
							}) : videos.map((v, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.button, {
								type: "button",
								initial: shouldReduceMotion ? false : {
									opacity: 0,
									y: 10
								},
								animate: {
									opacity: 1,
									y: 0
								},
								transition: {
									duration: .2,
									delay: shouldReduceMotion ? 0 : Math.min(idx * .035, .25)
								},
								whileTap: shouldReduceMotion ? void 0 : { scale: .97 },
								onClick: () => {
									onSelectVlog?.(v);
									onClose();
								},
								className: "w-full flex items-start gap-3 p-2 rounded-2xl border border-pink-100 hover:bg-pink-50/50 text-left transition-colors group",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "relative w-32 aspect-video rounded-xl overflow-hidden bg-slate-100 shrink-0 block",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: v.thumbnail,
											alt: v.title,
											className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "absolute bottom-1 right-1 bg-black/75 text-white text-[10px] font-bold px-1.5 py-0.5 rounded tabular-nums",
											children: v.duration || "Video"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "absolute inset-0 flex items-center justify-center",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-7 h-7 rounded-full bg-black/50 flex items-center justify-center group-hover:scale-110 transition-transform",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3.5 h-3.5 text-white fill-white ml-0.5" })
											})
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex-1 min-w-0 block",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-xs font-extrabold text-slate-900 line-clamp-2 leading-snug",
											children: v.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "block text-[11px] text-slate-500 mt-1 tabular-nums",
											children: [
												v.viewCount || 0,
												" views • ",
												v.likeCount || 0,
												" likes"
											]
										}),
										v.visibility && v.visibility !== "public" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "inline-block mt-1 px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold uppercase",
											children: v.visibility
										})
									]
								})]
							}, v.id))
						}, "channel-videos") : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
							initial: shouldReduceMotion ? false : {
								opacity: 0,
								y: 8
							},
							animate: {
								opacity: 1,
								y: 0
							},
							exit: shouldReduceMotion ? void 0 : {
								opacity: 0,
								y: -6
							},
							transition: { duration: .18 },
							className: "space-y-2.5",
							children: playlists.map((pl, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
								initial: shouldReduceMotion ? false : {
									opacity: 0,
									y: 8
								},
								animate: {
									opacity: 1,
									y: 0
								},
								transition: {
									duration: .2,
									delay: shouldReduceMotion ? 0 : idx * .04
								},
								className: "p-3 rounded-2xl border border-pink-100 bg-pink-50/40 flex items-center justify-between gap-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2.5 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-10 h-10 rounded-xl bg-white border border-pink-100 flex items-center justify-center text-lg shrink-0",
										children: pl.emoji
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-extrabold text-slate-900 truncate",
											children: pl.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-slate-500 truncate",
											children: [pl.videoIds.length, " videos"]
										})]
									})]
								})
							}, pl.id))
						}, "channel-playlists")
					})
				})
			]
		})
	});
};
export { CreatorChannelModal_exports as n, playlistService as r, CreatorChannelModal as t };

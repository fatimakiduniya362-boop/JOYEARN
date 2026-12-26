import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { Bn as ChevronDown, Bt as Images, C as TriangleAlert, En as Clock, G as ShieldCheck, Gn as ChartColumn, Gt as Heart, I as Sparkles, In as CircleAlert, J as Settings, Jn as Camera, K as ShieldAlert, Ln as ChevronUp, Mt as LockOpen, Nn as CircleCheck, Nt as LoaderCircle, On as Clapperboard, Pt as ListVideo, Rt as Info, St as MessageCircle, T as Trash2, Tt as Maximize, Vn as Check, X as Search, Xt as Globe, Y as Send, _ as UserCheck, _r as motion, at as Play, bn as CornerDownRight, bt as MessageSquareWarning, c as VolumeX, cn as ExternalLink, ct as PenLine, er as Bookmark, fr as ArrowLeft, g as UserPlus, in as FilePen, it as Plus, jt as Lock, l as Volume2, ln as Ellipsis, lt as Pause, m as User, nn as Film, on as Eye, or as Ban, p as Users, pt as Music2, q as Share2, r as X, rr as Bell, sn as EyeOff, tn as Flag, tr as BookmarkCheck, tt as RefreshCw, u as Video, un as EllipsisVertical, v as Upload, xn as Copyright } from "./vendor-ui-JvhZ-o4O.js";
import { a as ensureAuthenticatedFirebaseUser, h as isLegacyLocalProfileUid } from "./googleAuth-D8hgxRPd.js";
import { Ar as updateOwnerVlogDetails, Bn as extractYouTubeVlogId, Cr as toggleFollowCreator, Dn as VLOG_REPORT_REASONS, Dr as unblockCreator, En as VLOG_CATEGORIES, Er as toggleVlogLike, Fn as checkVlogContentSafety, Fr as generateVideoThumbnail, Gn as fetchVlogLikeCounts, Gt as loadActiveDirectCampaigns, In as deleteOwnerVlog, Jt as syncFrequencyConfigFromServer, Kn as filterValidFeedVideos, Kt as selectEligibleCampaigns, Lr as getVideoMetadata, Mr as updateVlogCommentPrivacy, Nn as blockCreator, On as addVlogComment, Qn as getFollowedCreators, Rn as deleteVlogComment, Rt as submitAdModerationReport, S as hasAcceptedUgcTerms, Sr as syncSavedItemsFromServer, Tr as toggleSavedItemOnServer, Vn as fetchApprovedVlogsPage, Vt as buildReelsFeedWithSponsoredSlots, Wn as fetchSocialNotifications, Xn as getBlockedCreators, Yn as getApprovedVlogs, Yt as trackAdTelemetry, Zt as NATIVE_AD_EVERY_N_ITEMS, _ as acceptUgcTerms, _r as reportVlogComment, an as getTrackedVideoViewCount, ar as getUserVlogs, br as submitCopyrightComplaint, bt as SponsoredReelSlide, cn as recordWatchHistory, cr as hasAudioGestureUnlocked, dn as trackVideoViewStart, dr as isValidYouTubeVideoId, en as adMobManager, er as getLocalSubmittedAppeals, fn as trackVideoWatchSeconds, fr as markAudioGestureUnlocked, gr as reportVlog, in as getResumePosition, ir as getSubmissionsCountToday, ln as saveResumePosition, mr as recordReelWatchReward, nn as soundService, nr as getReelsRewardedToday, on as getWatchHistory, or as getVisibleDisplayText, pr as markSocialNotificationsRead, r as AdBannerSlot, ri as validateSelectedMediaFile, rn as fetchCreatorAnalytics, rr as getSavedReelIds, sn as getWatchLaterIds, sr as getVlogComments, t as recordDailyFeatureActivity, tn as useHaptics, tr as getPlayableVlogUrl, un as toggleWatchLater, ur as isValidPlayableMediaUrl, wr as toggleReelSave, xr as submitVlog, yr as submitContentAppeal, zn as detectVideoHasAudio } from "./index-C-t0lOK-.js";
import { t as CommunitySafetyModal } from "./CommunitySafetyModal-Cwg-Vbn_.js";
import { _ as DEFAULT_FALLBACK_VIDEO_STREAM, v as WATCH_PAGE_VIDEOS, y as createCategoryPosterDataUrl } from "./data-content-Bg0Fh9HE.js";
import { i as getMergedVideos, r as extractYouTubeId } from "./videoAdminService-Rky4g16j.js";
import { t as GalleryUploadModal } from "./GalleryUploadModal-D4PsuoOQ.js";
import { r as playlistService, t as CreatorChannelModal } from "./CreatorChannelModal-CMq6EIfE.js";
import { a as parseHashtagsInput, r as listStudioDrafts, t as deleteStudioDraft } from "./vlogStudioService-USy0i2_L.js";
import { a as resolveVideoPlaybackPolicy, n as getDataSaverPreferences, r as getNetworkProfile, t as buildYouTubeEmbedUrl } from "./dataSaverService-CKMaN2Uc.js";
import { t as AdMobRewardedModal } from "./AdMobRewardedModal-kOkGcknB.js";
import { y as validateSponsorDestinationUrl } from "./adPlatformValidation-DbWULa5J.js";
// src/components/CreatorDashboardModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var CreatorDashboardModal = ({ isOpen, onClose, currentUser, onOpenUpload, onOpenCamera, onResumeDraft, onOpenMyChannel, onOpenAppeal, onFeedMutated, onRequireAuth, seniorMode = false }) => {
	const [activeTab, setActiveTab] = (0, import_react.useState)("analytics");
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [analytics, setAnalytics] = (0, import_react.useState)(null);
	const [myVlogs, setMyVlogs] = (0, import_react.useState)([]);
	const [drafts, setDrafts] = (0, import_react.useState)([]);
	const [editingVlog, setEditingVlog] = (0, import_react.useState)(null);
	const [editTitle, setEditTitle] = (0, import_react.useState)("");
	const [editDesc, setEditDesc] = (0, import_react.useState)("");
	const [editCategory, setEditCategory] = (0, import_react.useState)("other");
	const [editVisibility, setEditVisibility] = (0, import_react.useState)("public");
	const [editCommentPrivacy, setEditCommentPrivacy] = (0, import_react.useState)("public");
	const [editHashtags, setEditHashtags] = (0, import_react.useState)("");
	const [editCaptions, setEditCaptions] = (0, import_react.useState)("");
	const [savingEdit, setSavingEdit] = (0, import_react.useState)(false);
	const [deletingVlogId, setDeletingVlogId] = (0, import_react.useState)(null);
	const [postMenuItem, setPostMenuItem] = (0, import_react.useState)(null);
	const [confirmDeleteItem, setConfirmDeleteItem] = (0, import_react.useState)(null);
	const [moderatingVlog, setModeratingVlog] = (0, import_react.useState)(null);
	const [modComments, setModComments] = (0, import_react.useState)([]);
	const [loadingModComments, setLoadingModComments] = (0, import_react.useState)(false);
	const [statusMsg, setStatusMsg] = (0, import_react.useState)(null);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const uid = currentUser?.uid && !isLegacyLocalProfileUid(currentUser.uid) ? currentUser.uid : null;
	const loadDashboardData = async () => {
		if (!uid) {
			setLoading(false);
			return;
		}
		setLoading(true);
		setErrorMsg(null);
		try {
			const followersLocal = getFollowedCreators(uid).length;
			const [vlogsRes, draftsRes, analyticsRes] = await Promise.all([
				getUserVlogs(uid),
				listStudioDrafts(uid),
				fetchCreatorAnalytics(uid, followersLocal)
			]);
			setMyVlogs(vlogsRes);
			setDrafts(draftsRes);
			setAnalytics(analyticsRes);
		} finally {
			setLoading(false);
		}
	};
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		setEditingVlog(null);
		setPostMenuItem(null);
		setConfirmDeleteItem(null);
		setModeratingVlog(null);
		setStatusMsg(null);
		setErrorMsg(null);
		loadDashboardData();
	}, [isOpen, uid]);
	if (!isOpen) return null;
	const startEditingVlog = (vlog) => {
		soundService.playClick();
		setEditingVlog(vlog);
		setEditTitle(vlog.title || "");
		setEditDesc(vlog.description || "");
		setEditCategory(vlog.category || "other");
		setEditVisibility(vlog.visibility === "private" ? "private" : vlog.visibility === "unlisted" ? "unlisted" : "public");
		setEditCommentPrivacy(vlog.commentPrivacy === "private" ? "private" : "public");
		setEditHashtags((vlog.hashtags || []).join(" "));
		setEditCaptions(vlog.captionsText || "");
		setErrorMsg(null);
		setStatusMsg(null);
	};
	const handleSaveEdit = async (e) => {
		e.preventDefault();
		if (!editingVlog || !uid || savingEdit) return;
		setSavingEdit(true);
		setErrorMsg(null);
		try {
			const res = await updateOwnerVlogDetails({
				vlogId: editingVlog.id,
				ownerUid: uid,
				title: editTitle,
				description: editDesc,
				category: editCategory,
				visibility: editVisibility,
				commentPrivacy: editCommentPrivacy,
				hashtags: parseHashtagsInput(editHashtags),
				captionsText: editCaptions
			});
			if (!res.success) {
				setErrorMsg(res.error || "Could not update video.");
				return;
			}
			setMyVlogs((prev) => prev.map((v) => v.id === editingVlog.id ? {
				...v,
				title: editTitle.trim(),
				description: editDesc.trim(),
				category: editCategory,
				visibility: editVisibility,
				commentPrivacy: editCommentPrivacy,
				hashtags: parseHashtagsInput(editHashtags),
				captionsText: editCaptions
			} : v));
			setEditingVlog(null);
			setStatusMsg("Video details updated.");
			onFeedMutated?.();
		} finally {
			setSavingEdit(false);
		}
	};
	const handleDeleteVideo = async (vlogId) => {
		if (!uid || deletingVlogId) return;
		setDeletingVlogId(vlogId);
		setErrorMsg(null);
		try {
			const res = await deleteOwnerVlog({
				vlogId,
				ownerUid: uid
			});
			if (!res.success) {
				setErrorMsg(res.error || "Could not delete video.");
				return;
			}
			setMyVlogs((prev) => prev.filter((v) => v.id !== vlogId));
			setConfirmDeleteItem(null);
			setPostMenuItem(null);
			setStatusMsg("Video deleted permanently.");
			onFeedMutated?.();
		} finally {
			setDeletingVlogId(null);
		}
	};
	const handleOpenModeration = async (vlog) => {
		if (!uid) return;
		soundService.playClick();
		setModeratingVlog(vlog);
		setLoadingModComments(true);
		try {
			const res = await getVlogComments(vlog.id, uid, vlog);
			setModComments(res.comments);
		} finally {
			setLoadingModComments(false);
		}
	};
	const handleDeleteModComment = async (commentId) => {
		if (!moderatingVlog || !uid) return;
		const res = await deleteVlogComment({
			vlogId: moderatingVlog.id,
			commentId,
			requesterUid: uid
		});
		if (res.success) {
			setModComments((prev) => prev.filter((c) => c.id !== commentId));
			if (typeof res.commentCount === "number") {
				const confirmedCount = res.commentCount;
				setMyVlogs((prev) => prev.map((v) => v.id === moderatingVlog.id ? {
					...v,
					commentCount: confirmedCount
				} : v));
			}
		}
	};
	const handleDeleteDraft = async (draftId) => {
		if (!uid) return;
		await deleteStudioDraft(uid, draftId);
		setDrafts((prev) => prev.filter((d) => d.id !== draftId));
		setStatusMsg("Draft deleted.");
	};
	const formatWatchTime = (secs) => {
		const mins = Math.floor(secs / 60);
		const rem = Math.round(secs % 60);
		return mins > 0 ? `${mins}m ${rem}s` : `${rem}s`;
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-[105] bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4",
		onClick: onClose,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				onClick: (e) => e.stopPropagation(),
				className: "w-full max-w-xl bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-pink-100 max-h-[93vh] flex flex-col overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-5 py-4 bg-gradient-to-r from-[#ec0078] to-pink-500 text-white flex items-center justify-between gap-3 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base font-black leading-tight",
						children: seniorMode ? "کریئیٹر اسٹوڈیو ڈیش بورڈ" : "Creator Studio Dashboard"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-pink-100 font-medium",
						children: currentUser?.displayName || "Manage videos, drafts, comments & analytics"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close Creator Dashboard",
						className: "w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
					})]
				}), !uid ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-8 text-center space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-10 h-10 text-[#ec0078] mx-auto" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-base font-black text-slate-900",
							children: "Sign In Required"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500 max-w-xs mx-auto",
							children: "Sign in with your Google account to access your Creator Studio, upload videos, save drafts, and view analytics."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								onClose();
								onRequireAuth?.();
							},
							className: "px-6 py-2.5 rounded-full bg-[#ec0078] text-white text-xs font-black",
							children: "Sign In"
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-4 py-2.5 bg-pink-50/70 border-b border-pink-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0",
					children: [
						{
							id: "analytics",
							label: "Analytics",
							Icon: ChartColumn
						},
						{
							id: "videos",
							label: `Videos (${myVlogs.length})`,
							Icon: Video
						},
						{
							id: "drafts",
							label: `Drafts (${drafts.length})`,
							Icon: FilePen
						},
						{
							id: "settings",
							label: "Channel",
							Icon: Settings
						}
					].map(({ id, label, Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							soundService.playClick();
							setActiveTab(id);
						},
						className: `min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${activeTab === id ? "bg-[#ec0078] text-white shadow-xs" : "bg-white text-[#831843] border border-pink-200 hover:bg-pink-100/50"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })]
					}, id))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-4 space-y-4",
					children: [
						statusMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700",
							children: statusMsg
						}),
						errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700",
							children: errorMsg
						}),
						loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-12 flex items-center justify-center gap-2 text-xs text-slate-500",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-5 h-5 animate-spin text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Loading Creator Studio..." })]
						}) : activeTab === "analytics" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-2 sm:grid-cols-3 gap-2.5",
									children: [
										{
											label: "Tracked Views",
											val: String(analytics?.totalViews ?? 0),
											Icon: Eye
										},
										{
											label: "Watch Time",
											val: formatWatchTime(analytics?.totalWatchSeconds ?? 0),
											Icon: Clock
										},
										{
											label: "Avg Duration",
											val: `${analytics?.averageViewDurationSeconds ?? 0}s`,
											Icon: ChartColumn
										},
										{
											label: "Total Likes",
											val: String(analytics?.totalLikes ?? 0),
											Icon: Heart
										},
										{
											label: "Comments",
											val: String(analytics?.totalComments ?? 0),
											Icon: MessageCircle
										},
										{
											label: "Followers",
											val: String(analytics?.followersCount ?? 0),
											Icon: Users
										}
									].map((stat) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3 rounded-2xl bg-pink-50/50 border border-pink-100",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 text-[11px] font-bold text-[#831843]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(stat.Icon, { className: "w-3.5 h-3.5 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: stat.label })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-lg font-black text-slate-900 mt-1 tabular-nums",
											children: stat.val
										})]
									}, stat.label))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3.5 rounded-2xl border border-amber-200 bg-amber-50/70 space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-black text-amber-900",
											children: "Creator Video Ad Revenue (Verified Only)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs font-black text-amber-900 tabular-nums",
											children: [
												"$",
												(analytics?.verifiedPartnerRevenueUsd ?? 0).toFixed(2),
												" USD"
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-amber-800 leading-relaxed",
										children: [
											"Status:",
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: analytics?.monetizationStatus === "verified_partner" ? "Verified Google Ad Partner" : "Unverified Partner (Requires Google Ad Manager / IMA)" }),
											". JoyEarn app banner and interstitial AdMob slots monetize app surfaces only and are never reported as creator pre-roll video ad earnings."
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-xs font-extrabold text-slate-900 uppercase tracking-wide",
										children: "Per-Video Performance (Real Tracked Sessions)"
									}), !analytics?.perVideo?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500 py-4 text-center bg-slate-50 rounded-2xl",
										children: "Upload or publish a video to see real tracked playback statistics."
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-2",
										children: analytics.perVideo.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 rounded-2xl border border-pink-100 bg-white flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs font-extrabold text-slate-900 truncate",
													children: row.title
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[11px] text-slate-500 mt-0.5 tabular-nums",
													children: [
														row.uniqueViewers,
														" unique viewers • ",
														formatWatchTime(row.totalWatchSeconds),
														" watched • ",
														row.likes,
														" likes"
													]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "px-2.5 py-1 rounded-full bg-pink-50 text-[#ec0078] text-xs font-black tabular-nums shrink-0",
												children: [row.views, " views"]
											})]
										}, row.vlogId))
									})]
								})
							]
						}) : activeTab === "videos" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-1 gap-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											onClose();
											onOpenCamera?.();
										},
										className: "min-h-[44px] px-3 rounded-2xl bg-[#ec0078] text-white text-xs font-black flex items-center justify-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Record Video" })]
									})
								}),
								editingVlog && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									onSubmit: handleSaveEdit,
									className: "p-3.5 rounded-2xl border-2 border-[#ec0078]/30 bg-pink-50/40 space-y-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
												className: "text-xs font-black text-[#831843]",
												children: ["Edit Video: ", editingVlog.title]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setEditingVlog(null),
												className: "text-xs font-bold text-slate-500",
												children: "Cancel"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											maxLength: 120,
											required: true,
											value: editTitle,
											onChange: (e) => setEditTitle(e.target.value),
											placeholder: "Video title",
											className: "w-full rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 outline-hidden focus:border-[#ec0078]"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
											rows: 2,
											maxLength: 400,
											value: editDesc,
											onChange: (e) => setEditDesc(e.target.value),
											placeholder: "Description",
											className: "w-full rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs text-slate-900 outline-hidden focus:border-[#ec0078] resize-none"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: editHashtags,
											onChange: (e) => setEditHashtags(e.target.value),
											placeholder: "Hashtags (e.g. #study #travel #creative)",
											className: "w-full rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs text-slate-900 outline-hidden focus:border-[#ec0078]"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
											rows: 2,
											maxLength: 2e3,
											value: editCaptions,
											onChange: (e) => setEditCaptions(e.target.value),
											placeholder: "Captions / Subtitles text (optional)",
											className: "w-full rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs text-slate-900 outline-hidden focus:border-[#ec0078] resize-none"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-3 gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
													value: editCategory,
													onChange: (e) => setEditCategory(e.target.value),
													className: "rounded-xl border border-pink-200 bg-white px-2 py-2 text-xs font-bold text-slate-800",
													children: VLOG_CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: c.id,
														children: c.label
													}, c.id))
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													value: editVisibility,
													onChange: (e) => setEditVisibility(e.target.value),
													className: "rounded-xl border border-pink-200 bg-white px-2 py-2 text-xs font-bold text-slate-800",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "public",
															children: "Public"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "unlisted",
															children: "Unlisted"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "private",
															children: "Private"
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													value: editCommentPrivacy,
													onChange: (e) => setEditCommentPrivacy(e.target.value),
													className: "rounded-xl border border-pink-200 bg-white px-2 py-2 text-xs font-bold text-slate-800",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "public",
														children: "Public Comments"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "private",
														children: "Private Comments"
													})]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "submit",
											disabled: savingEdit,
											className: "w-full min-h-[40px] rounded-xl bg-[#ec0078] text-white text-xs font-black flex items-center justify-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: savingEdit ? "Saving..." : "Save Changes" })]
										})
									]
								}),
								moderatingVlog && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3.5 rounded-2xl border border-pink-200 bg-slate-50 space-y-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
											className: "text-xs font-black text-slate-900 truncate",
											children: ["Moderate Comments: ", moderatingVlog.title]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setModeratingVlog(null),
											className: "text-xs font-bold text-[#ec0078]",
											children: "Close"
										})]
									}), loadingModComments ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500",
										children: "Loading comments..."
									}) : modComments.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500",
										children: "No comments on this video yet."
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-2 max-h-48 overflow-y-auto",
										children: modComments.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-2.5 rounded-xl bg-white border border-slate-200 flex items-start justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] font-extrabold text-slate-800",
													children: c.authorName
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-slate-600 break-words",
													children: c.text
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => handleDeleteModComment(c.id),
												className: "p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 shrink-0",
												title: "Delete comment",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
											})]
										}, c.id))
									})]
								}),
								myVlogs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-10 text-center space-y-2 bg-pink-50/40 rounded-2xl border border-pink-100",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-8 h-8 text-pink-300 mx-auto" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-bold text-slate-800",
											children: "No Videos Uploaded Yet"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-500",
											children: "Record a video or choose one from your gallery to publish to JoyEarn."
										})
									]
								}) : myVlogs.map((item) => {
									const isPrivate = item.visibility === "private";
									const isUnlisted = item.visibility === "unlisted";
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3 rounded-2xl border border-black/10 bg-white flex items-start gap-3 shadow-xs",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "relative w-24 sm:w-28 aspect-[4/5] sm:aspect-video rounded-xl overflow-hidden bg-black shrink-0",
												children: item.thumbnail ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													src: item.thumbnail,
													alt: item.title || "Post media",
													referrerPolicy: "no-referrer",
													className: "w-full h-full object-cover"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "w-full h-full flex items-center justify-center bg-black text-white/40",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-5 h-5" })
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex-1 min-w-0 py-0.5 space-y-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
														className: "text-sm font-bold text-slate-900 line-clamp-2 leading-snug",
														children: item.title || "Post"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-xs text-slate-500 tabular-nums",
														children: [
															item.viewCount || 0,
															" views · ",
															item.likeCount || 0,
															" likes · ",
															item.commentCount || 0,
															" comments"
														]
													}),
													(isPrivate || isUnlisted) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[11px] font-medium text-slate-500 inline-flex items-center gap-1 pt-0.5",
														children: [isPrivate ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3 h-3" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isPrivate ? "Only me" : "Only with link" })]
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													soundService.playClick();
													setPostMenuItem(item);
												},
												"aria-label": "Post options",
												className: "w-10 h-10 rounded-full hover:bg-black/5 text-slate-700 flex items-center justify-center shrink-0 active:scale-95 transition-all",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, { className: "w-5 h-5" })
											})
										]
									}, item.id);
								})
							]
						}) : activeTab === "drafts" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-bold text-slate-600",
									children: "Saved Studio Drafts (Synced persistently)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										onClose();
										onOpenUpload?.();
									},
									className: "px-3 py-1.5 rounded-full bg-[#ec0078] text-white text-xs font-bold flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "New Draft" })]
								})]
							}), drafts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-10 text-center bg-pink-50/40 rounded-2xl border border-pink-100 space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilePen, { className: "w-8 h-8 text-pink-300 mx-auto" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-slate-800",
										children: "No Saved Drafts"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500",
										children: "Use “Save Draft” inside the Vlogging Studio to resume metadata anytime."
									})
								]
							}) : drafts.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-2xl border border-pink-100 bg-white flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2.5 min-w-0",
									children: [d.thumbnailUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: d.thumbnailUrl,
										alt: "",
										className: "w-12 h-12 rounded-xl object-cover shrink-0 border border-pink-100"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-12 h-12 rounded-xl bg-pink-50 border border-pink-100 flex items-center justify-center shrink-0",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-5 h-5 text-pink-400" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "text-xs font-extrabold text-slate-900 truncate",
											children: d.title || "Untitled Draft"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-slate-500 truncate",
											children: [
												d.videoBlobKey ? `Video clip saved${typeof d.fileSizeMb === "number" ? ` (${d.fileSizeMb} MB)` : ""}` : "Draft",
												" ",
												"• ",
												new Date(d.updatedAt).toLocaleDateString()
											]
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 shrink-0",
									children: [onResumeDraft && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											onClose();
											onResumeDraft(d);
										},
										className: "px-3 py-1.5 rounded-xl bg-[#ec0078] text-white text-xs font-bold",
										children: "Resume"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => handleDeleteDraft(d.id),
										"aria-label": "Delete draft",
										className: "p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
									})]
								})]
							}, d.id))]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-2xl border border-pink-100 bg-pink-50/50 space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "text-sm font-black text-slate-900",
										children: "Your Public Channel"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-600",
										children: "Customize your channel name, @handle, bio, and cover banner so viewers can subscribe to your vlogs."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											onClose();
											onOpenMyChannel?.();
										},
										className: "px-4 py-2.5 rounded-xl bg-[#ec0078] text-white text-xs font-black",
										children: "Open & Edit My Channel"
									})
								]
							})
						})
					]
				})] })]
			}),
			postMenuItem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-[105] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4",
				onClick: () => setPostMenuItem(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					onClick: (e) => e.stopPropagation(),
					role: "dialog",
					"aria-modal": "true",
					"aria-label": "Post options",
					className: "w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl px-4 pt-3 pb-5 shadow-2xl space-y-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-10 h-1 bg-slate-300 rounded-full mx-auto mb-3 sm:hidden" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "px-2 pb-2.5 border-b border-slate-100",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-bold text-slate-900 truncate",
								children: postMenuItem.title || "Post"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500",
								children: postMenuItem.visibility === "private" ? "Only me" : postMenuItem.visibility === "unlisted" ? "Only with link" : "Visible to everyone"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								const target = postMenuItem;
								setPostMenuItem(null);
								startEditingVlog(target);
							},
							className: "w-full min-h-[52px] px-3 rounded-2xl hover:bg-slate-100 flex items-center gap-3 text-left",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "w-4.5 h-4.5 text-slate-800" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[15px] font-semibold text-slate-900",
								children: "Edit post"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								const target = postMenuItem;
								setPostMenuItem(null);
								handleOpenModeration(target);
							},
							className: "w-full min-h-[52px] px-3 rounded-2xl hover:bg-slate-100 flex items-center gap-3 text-left",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-4.5 h-4.5 text-slate-800" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[15px] font-semibold text-slate-900",
								children: "Comments"
							})]
						}),
						(postMenuItem.status === "rejected" || postMenuItem.status === "removed" || (postMenuItem.reportCount || 0) >= 3) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								const target = postMenuItem;
								setPostMenuItem(null);
								onClose();
								onOpenAppeal?.(target.id, target.title);
							},
							className: "w-full min-h-[52px] px-3 rounded-2xl hover:bg-amber-50 flex items-center gap-3 text-left",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4.5 h-4.5 text-amber-700" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[15px] font-semibold text-amber-900",
								children: "Appeal decision"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								const target = postMenuItem;
								setPostMenuItem(null);
								setConfirmDeleteItem(target);
							},
							className: "w-full min-h-[52px] px-3 rounded-2xl hover:bg-pink-50 flex items-center gap-3 text-left",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4.5 h-4.5 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[15px] font-semibold text-[#ec0078]",
								children: "Delete post"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setPostMenuItem(null),
							className: "w-full min-h-[46px] mt-1 rounded-2xl bg-slate-100 hover:bg-slate-200 text-sm font-semibold text-slate-900",
							children: "Cancel"
						})
					]
				})
			}),
			confirmDeleteItem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-[110] bg-black/70 backdrop-blur-xs flex items-center justify-center p-5",
				onClick: () => deletingVlogId !== confirmDeleteItem.id && setConfirmDeleteItem(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					onClick: (e) => e.stopPropagation(),
					role: "alertdialog",
					"aria-modal": "true",
					className: "w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl space-y-5 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-12 h-12 rounded-full bg-pink-50 flex items-center justify-center mx-auto",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-5 h-5 text-[#ec0078]" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-lg font-bold text-slate-900",
								children: "Delete this post?"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-slate-500 leading-relaxed",
								children: "This will permanently remove your post. You won't be able to undo this action."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: deletingVlogId === confirmDeleteItem.id,
								onClick: () => setConfirmDeleteItem(null),
								className: "flex-1 min-h-[46px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-sm font-semibold text-slate-900 disabled:opacity-60",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: deletingVlogId === confirmDeleteItem.id,
								onClick: () => void handleDeleteVideo(confirmDeleteItem.id),
								className: "flex-1 min-h-[46px] rounded-2xl bg-[#ec0078] hover:bg-pink-600 text-sm font-bold text-white disabled:opacity-60 inline-flex items-center justify-center gap-2",
								children: [deletingVlogId === confirmDeleteItem.id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: deletingVlogId === confirmDeleteItem.id ? "Deleting..." : "Delete" })]
							})]
						})
					]
				})
			})
		]
	});
};
// src/components/SafetyModerationModal.tsx
var SAFE_MODE_AGE_KEY = "joyearn_safe_mode_age_13_plus";
function getSafeModeEnabled() {
	if (typeof window === "undefined") return true;
	try {
		const val = localStorage.getItem(SAFE_MODE_AGE_KEY);
		return val === null ? true : val === "true";
	} catch {
		return true;
	}
}
var SafetyModerationModal = ({ isOpen, onClose, currentUser, initialTab = "guidelines", initialVlogId = "", initialVlogTitle = "", onUnblockedCreator, onSafeModeChange, onRequireAuth, seniorMode = false }) => {
	const [activeTab, setActiveTab] = (0, import_react.useState)(initialTab);
	const [safeMode, setSafeMode] = (0, import_react.useState)(() => getSafeModeEnabled());
	const [blockedList, setBlockedList] = (0, import_react.useState)([]);
	const [appeals, setAppeals] = (0, import_react.useState)([]);
	const [crVlogId, setCrVlogId] = (0, import_react.useState)(initialVlogId);
	const [crDesc, setCrDesc] = (0, import_react.useState)("");
	const [crRefUrl, setCrRefUrl] = (0, import_react.useState)("");
	const [submittingCr, setSubmittingCr] = (0, import_react.useState)(false);
	const [apVlogId, setApVlogId] = (0, import_react.useState)(initialVlogId);
	const [apReason, setApReason] = (0, import_react.useState)("");
	const [submittingAp, setSubmittingAp] = (0, import_react.useState)(false);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const [successMsg, setSuccessMsg] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		setActiveTab(initialTab);
		setCrVlogId(initialVlogId);
		setApVlogId(initialVlogId);
		setBlockedList(getBlockedCreators());
		setAppeals(getLocalSubmittedAppeals(currentUser?.uid));
		setErrorMsg(null);
		setSuccessMsg(null);
	}, [
		isOpen,
		initialTab,
		initialVlogId,
		currentUser?.uid
	]);
	if (!isOpen) return null;
	const handleToggleSafeMode = () => {
		soundService.playClick();
		const next = !safeMode;
		setSafeMode(next);
		try {
			localStorage.setItem(SAFE_MODE_AGE_KEY, String(next));
		} catch {}
		onSafeModeChange?.(next);
		setSuccessMsg(next ? "Age-Appropriate Safe Filter enabled." : "Safe Filter set to standard.");
	};
	const handleUnblock = (uidToUnblock) => {
		soundService.playClick();
		const next = unblockCreator(uidToUnblock);
		setBlockedList(next);
		onUnblockedCreator?.(uidToUnblock);
		setSuccessMsg("Creator unblocked.");
	};
	const handleSubmitCopyright = async (e) => {
		e.preventDefault();
		const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, "submit a copyright claim");
		if (!authCheck.ok || !authCheck.user) {
			setErrorMsg(authCheck.error || "Please sign in to your JoyEarn account to submit a claim.");
			onRequireAuth?.();
			return;
		}
		setSubmittingCr(true);
		setErrorMsg(null);
		setSuccessMsg(null);
		try {
			const res = await submitCopyrightComplaint({
				vlogId: crVlogId.trim() || "unspecified_video",
				claimantUid: authCheck.user.uid,
				claimantName: currentUser?.displayName || authCheck.user.displayName || "JoyEarn User",
				originalWorkDescription: crDesc,
				referenceUrl: crRefUrl.trim() || void 0
			});
			if (!res.success) {
				setErrorMsg(res.error || "Could not submit copyright complaint.");
				return;
			}
			setCrDesc("");
			setCrRefUrl("");
			setSuccessMsg("Copyright complaint submitted for moderation review.");
		} finally {
			setSubmittingCr(false);
		}
	};
	const handleSubmitAppeal = async (e) => {
		e.preventDefault();
		const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, "submit an appeal");
		if (!authCheck.ok || !authCheck.user) {
			setErrorMsg(authCheck.error || "Please sign in to your JoyEarn account to submit an appeal.");
			onRequireAuth?.();
			return;
		}
		setSubmittingAp(true);
		setErrorMsg(null);
		setSuccessMsg(null);
		try {
			const res = await submitContentAppeal({
				vlogId: apVlogId.trim(),
				creatorUid: authCheck.user.uid,
				creatorName: currentUser?.displayName || authCheck.user.displayName || "JoyEarn Creator",
				reason: apReason
			});
			if (!res.success || !res.appeal) {
				setErrorMsg(res.error || "Could not submit appeal.");
				return;
			}
			setAppeals((prev) => [res.appeal, ...prev]);
			setApReason("");
			setSuccessMsg("Content appeal submitted and queued for review.");
		} finally {
			setSubmittingAp(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[105] bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			onClick: (e) => e.stopPropagation(),
			className: "w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-pink-100 max-h-[90vh] flex flex-col overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-5 py-4 bg-gradient-to-r from-[#ec0078] to-pink-500 text-white flex items-center justify-between shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-5 h-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base font-black leading-tight",
							children: seniorMode ? "سیفٹی اور ماڈریشن سینٹر" : "Safety, Copyright & Appeals"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-pink-100",
							children: "All-ages protection, blocked creators & creator appeals"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close Safety Center",
						className: "w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-4 py-2.5 bg-pink-50/70 border-b border-pink-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0",
					children: [
						{
							id: "guidelines",
							label: "Safety Rules",
							Icon: ShieldCheck
						},
						{
							id: "copyright",
							label: "Copyright",
							Icon: Copyright
						},
						{
							id: "blocked",
							label: `Blocked (${blockedList.length})`,
							Icon: Ban
						},
						{
							id: "appeals",
							label: "Appeals",
							Icon: MessageSquareWarning
						}
					].map(({ id, label, Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							soundService.playClick();
							setActiveTab(id);
							setErrorMsg(null);
							setSuccessMsg(null);
						},
						className: `min-h-[38px] px-3 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 ${activeTab === id ? "bg-[#ec0078] text-white" : "bg-white text-[#831843] border border-pink-200"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })]
					}, id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-4 space-y-3.5",
					children: [
						errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: errorMsg })]
						}),
						successMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700 flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: successMsg })]
						}),
						activeTab === "guidelines" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3.5 rounded-2xl border border-pink-200 bg-pink-50/50 flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-xs font-black text-slate-900",
									children: "Age-Appropriate Content Filter (Safe Mode)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-slate-600 mt-0.5",
									children: "Strictly filters reported items and enforces family-safe discovery across feeds."
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleToggleSafeMode,
									className: `px-4 py-2 rounded-full text-xs font-black shrink-0 ${safeMode ? "bg-[#ec0078] text-white" : "bg-slate-200 text-slate-700"}`,
									children: safeMode ? "ON" : "OFF"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2 text-xs text-slate-700",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3 rounded-2xl border border-slate-200",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-extrabold text-slate-900",
											children: "1. Respectful & Family-Friendly"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-slate-600 mt-0.5",
											children: "Zero tolerance for nudity, suggestive content, profanity, hate speech, harassment, or dangerous stunts."
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3 rounded-2xl border border-slate-200",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-extrabold text-slate-900",
											children: "2. Original Creator Rights"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-slate-600 mt-0.5",
											children: "Only upload videos and audio that you recorded or have permission to share."
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3 rounded-2xl border border-slate-200",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-extrabold text-slate-900",
											children: "3. Auto-Hide & Moderation"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-slate-600 mt-0.5",
											children: "Videos receiving 3+ safety reports are automatically hidden pending moderation review and creator appeal."
										})]
									})
								]
							})]
						}),
						activeTab === "copyright" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleSubmitCopyright,
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-600",
									children: "Report unauthorized re-uploads of your original video or audio content."
								}),
								initialVlogTitle && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs font-bold text-[#831843] bg-pink-50 px-3 py-2 rounded-xl",
									children: ["Target Video: ", initialVlogTitle]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: crVlogId,
									onChange: (e) => setCrVlogId(e.target.value),
									placeholder: "Video ID or link (e.g. vlog_...)",
									className: "w-full rounded-xl border border-pink-200 px-3 py-2.5 text-xs text-slate-900 outline-hidden focus:border-[#ec0078]"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									rows: 3,
									required: true,
									value: crDesc,
									onChange: (e) => setCrDesc(e.target.value),
									placeholder: "Describe your original work and how it was used without permission (min 10 chars)...",
									className: "w-full rounded-xl border border-pink-200 px-3 py-2 text-xs text-slate-900 outline-hidden focus:border-[#ec0078] resize-none"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "url",
									value: crRefUrl,
									onChange: (e) => setCrRefUrl(e.target.value),
									placeholder: "Reference link to original work (optional https://...)",
									className: "w-full rounded-xl border border-pink-200 px-3 py-2.5 text-xs text-slate-900 outline-hidden focus:border-[#ec0078]"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "submit",
									disabled: submittingCr,
									className: "w-full min-h-[44px] rounded-xl bg-[#ec0078] text-white text-xs font-black flex items-center justify-center gap-1.5 disabled:opacity-50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: submittingCr ? "Submitting..." : "Submit Copyright Complaint" })]
								})
							]
						}),
						activeTab === "blocked" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2.5",
							children: blockedList.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-10 text-center space-y-2 bg-pink-50/40 rounded-2xl border border-pink-100",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ban, { className: "w-8 h-8 text-pink-300 mx-auto" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-slate-800",
										children: "No Blocked Creators"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500",
										children: "Creators you block will appear here so you can manage or unblock them anytime."
									})
								]
							}) : blockedList.map((blockedUid) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-2xl border border-slate-200 flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs font-extrabold text-slate-900 truncate",
										children: ["Creator ID: ", blockedUid]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500",
										children: "Hidden from your public video feeds"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => handleUnblock(blockedUid),
									className: "px-3 py-1.5 rounded-xl bg-pink-50 hover:bg-pink-100 text-[#ec0078] text-xs font-extrabold flex items-center gap-1 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockOpen, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Unblock" })]
								})]
							}, blockedUid))
						}),
						activeTab === "appeals" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								onSubmit: handleSubmitAppeal,
								className: "space-y-2.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-600",
										children: "If your video was rejected or hidden by reports and meets all Community Guidelines, submit an appeal below."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										required: true,
										value: apVlogId,
										onChange: (e) => setApVlogId(e.target.value),
										placeholder: "Your Video ID (e.g. vlog_...)",
										className: "w-full rounded-xl border border-pink-200 px-3 py-2.5 text-xs text-slate-900 outline-hidden focus:border-[#ec0078]"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										rows: 3,
										required: true,
										value: apReason,
										onChange: (e) => setApReason(e.target.value),
										placeholder: "Explain why your video complies with JoyEarn Safety Guidelines (min 10 chars)...",
										className: "w-full rounded-xl border border-pink-200 px-3 py-2 text-xs text-slate-900 outline-hidden focus:border-[#ec0078] resize-none"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "submit",
										disabled: submittingAp,
										className: "w-full min-h-[44px] rounded-xl bg-[#ec0078] text-white text-xs font-black flex items-center justify-center gap-1.5 disabled:opacity-50",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: submittingAp ? "Submitting..." : "Submit Content Appeal" })]
									})
								]
							}), appeals.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-xs font-extrabold text-slate-800",
									children: "Submitted Appeals"
								}), appeals.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-2xl border border-pink-100 bg-pink-50/40 space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-bold text-slate-900 truncate",
											children: a.vlogId
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold uppercase",
											children: a.status
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-600",
										children: a.reason
									})]
								}, a.id))]
							})]
						})
					]
				})
			]
		})
	});
};
// src/components/SponsoredStoriesStrip.tsx
var SponsoredStoriesStrip = ({ campaigns, viewerUid, userEmail, hasAdFree, userCountry, userLanguage, onHideAd, onBecomeSponsor }) => {
	const [activeStory, setActiveStory] = (0, import_react.useState)(null);
	const eligibleStories = (0, import_react.useMemo)(() => selectEligibleCampaigns(campaigns, {
		placement: "stories_sponsored",
		userEmail,
		hasAdFree,
		userCountry,
		userLanguage
	}), [
		campaigns,
		userEmail,
		hasAdFree,
		userCountry,
		userLanguage
	]);
	if (eligibleStories.length === 0) return null;
	const handleOpenStory = (campaign) => {
		setActiveStory(campaign);
		trackAdTelemetry({
			campaignId: campaign.id,
			network: "direct_sponsor",
			placement: "stories_sponsored",
			eventType: "impression",
			viewerUid,
			country: userCountry
		});
	};
	const handleHide = async (campaign) => {
		setActiveStory(null);
		trackAdTelemetry({
			campaignId: campaign.id,
			network: "direct_sponsor",
			placement: "stories_sponsored",
			eventType: "hide",
			viewerUid,
			country: userCountry
		});
		await submitAdModerationReport({
			campaignId: campaign.id,
			advertiserName: campaign.companyName,
			reporterUid: viewerUid || "anonymous",
			placement: "stories_sponsored",
			action: "hide",
			reason: "Hidden from Sponsored Stories strip"
		});
		onHideAd?.(campaign.id);
	};
	const handleReport = async (campaign) => {
		setActiveStory(null);
		trackAdTelemetry({
			campaignId: campaign.id,
			network: "direct_sponsor",
			placement: "stories_sponsored",
			eventType: "report",
			viewerUid,
			country: userCountry,
			reason: "Reported from Sponsored Story"
		});
		await submitAdModerationReport({
			campaignId: campaign.id,
			advertiserName: campaign.companyName,
			reporterUid: viewerUid || "anonymous",
			placement: "stories_sponsored",
			action: "report",
			reason: "Reported from Sponsored Story"
		});
		onHideAd?.(campaign.id);
	};
	const activeUrlCheck = activeStory ? validateSponsorDestinationUrl(activeStory.destinationUrl) : {
		valid: false,
		normalizedUrl: "#"
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "w-full mb-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between px-1 mb-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3 h-3" }), " Featured Brand Stories · Sponsored"]
				}), onBecomeSponsor && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onBecomeSponsor,
					className: "text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline",
					children: "Promote your brand"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center gap-3 overflow-x-auto pb-1.5 scrollbar-hide",
				children: eligibleStories.map((story) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => handleOpenStory(story),
					className: "group shrink-0 flex flex-col items-center gap-1 w-[74px]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative p-[2.5px] rounded-full bg-gradient-to-tr from-amber-400 via-orange-500 to-rose-500 group-hover:scale-105 transition-transform",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-0.5 rounded-full bg-white dark:bg-slate-900",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: story.brandLogoUrl || story.posterImageUrl || "/icon.svg",
								alt: story.companyName,
								className: "w-14 h-14 rounded-full object-cover bg-white"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "absolute -bottom-1 left-1/2 -translate-x-1/2 px-1.5 py-[1px] rounded-full bg-amber-400 text-slate-950 text-[8px] font-black uppercase tracking-tight shadow",
							children: "Ad"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[11px] font-semibold text-slate-700 dark:text-slate-200 truncate w-full text-center",
						children: story.companyName
					})]
				}, story.id))
			}),
			activeStory && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-[120] bg-black/95 flex items-center justify-center p-2 sm:p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative w-full max-w-sm h-[85vh] max-h-[720px] rounded-3xl overflow-hidden bg-slate-950 border border-white/15 shadow-2xl flex flex-col justify-between",
					children: [
						activeStory.creativeType === "video" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
							src: activeStory.creativeUrl,
							poster: activeStory.posterImageUrl || activeStory.brandLogoUrl,
							autoPlay: true,
							playsInline: true,
							loop: true,
							muted: true,
							className: "absolute inset-0 w-full h-full object-cover"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: activeStory.creativeUrl,
							alt: activeStory.headline,
							className: "absolute inset-0 w-full h-full object-cover"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/90" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative z-10 p-4 flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: activeStory.brandLogoUrl || "/icon.svg",
									alt: activeStory.companyName,
									className: "w-9 h-9 rounded-full object-cover border border-amber-400 bg-white shrink-0"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-bold text-white truncate",
											children: activeStory.companyName
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[9px] font-black uppercase",
											children: "Sponsored"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-white/75",
										children: "Story Ad · Verified Brand"
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setActiveStory(null),
								"aria-label": "Close sponsored story",
								className: "p-2 rounded-full bg-black/50 text-white hover:bg-black/70",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative z-10 p-4 space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-slate-900/85 border border-white/15 p-3.5 backdrop-blur-md",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "text-sm font-bold text-white",
										children: activeStory.headline
									}),
									activeStory.caption && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-xs text-slate-200 line-clamp-3",
										children: activeStory.caption
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										href: activeUrlCheck.valid ? activeUrlCheck.normalizedUrl : "#",
										target: "_blank",
										rel: "noopener noreferrer",
										onClick: (e) => {
											if (!activeUrlCheck.valid) {
												e.preventDefault();
												return;
											}
											trackAdTelemetry({
												campaignId: activeStory.id,
												network: "direct_sponsor",
												placement: "stories_sponsored",
												eventType: "click",
												viewerUid,
												country: userCountry
											});
										},
										className: "mt-3 w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 text-xs font-extrabold shadow-lg",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: activeStory.ctaLabel || "Learn More" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3.5 h-3.5" })]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-[11px] text-white/75 px-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => handleHide(activeStory),
									className: "inline-flex items-center gap-1 hover:text-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-3.5 h-3.5" }), " Hide Ad"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => handleReport(activeStory),
									className: "inline-flex items-center gap-1 text-rose-300 hover:text-rose-200",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "w-3.5 h-3.5" }), " Report Ad"]
								})]
							})]
						})
					]
				})
			})
		]
	});
};
// src/components/WatchPage.tsx
var DirectNativeFeedCard = ({ campaign, viewerUid, onHideAd }) => {
	const trackedRef = (0, import_react.useRef)(false);
	const urlCheck = validateSponsorDestinationUrl(campaign.destinationUrl);
	const safeHref = urlCheck.valid ? urlCheck.normalizedUrl : "#";
	(0, import_react.useEffect)(() => {
		if (!trackedRef.current) {
			trackedRef.current = true;
			trackAdTelemetry({
				campaignId: campaign.id,
				network: "direct_sponsor",
				placement: "feed_native",
				eventType: "impression",
				viewerUid
			});
		}
	}, [campaign.id, viewerUid]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		"aria-label": "Sponsored post",
		className: "rounded-2xl border border-amber-300/80 bg-gradient-to-br from-amber-50/90 via-white to-pink-50/70 p-3.5 shadow-xs space-y-2.5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0",
					children: [campaign.brandLogoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: campaign.brandLogoUrl,
						alt: campaign.companyName,
						className: "w-8 h-8 rounded-full object-cover border border-amber-300 shrink-0"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-8 h-8 rounded-full bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center shrink-0",
						children: campaign.companyName.charAt(0).toUpperCase()
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-black text-slate-900 truncate",
							children: campaign.companyName
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1 text-[10px] font-extrabold text-amber-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "px-1.5 py-0.2 rounded bg-amber-200 border border-amber-300 uppercase",
								children: "Sponsored • Ad"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Partner Campaign" })]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: async () => {
						trackAdTelemetry({
							campaignId: campaign.id,
							network: "direct_sponsor",
							placement: "feed_native",
							eventType: "hide",
							viewerUid
						});
						await submitAdModerationReport({
							campaignId: campaign.id,
							advertiserName: campaign.companyName,
							reporterUid: viewerUid || "anonymous",
							placement: "feed_native",
							action: "hide",
							reason: "Hidden from Watch feed"
						});
						onHideAd(campaign.id);
					},
					className: "px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px] font-bold flex items-center gap-1 shrink-0",
					"aria-label": "Hide sponsored card",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Hide" })]
				})]
			}),
			campaign.creativeUrl && campaign.creativeType === "image" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "w-full aspect-video rounded-xl overflow-hidden bg-slate-100",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: campaign.creativeUrl,
					alt: campaign.headline,
					className: "w-full h-full object-cover",
					loading: "lazy"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
					className: "text-sm font-black text-slate-900 leading-snug",
					children: campaign.headline
				}), campaign.caption && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-600 line-clamp-2",
					children: campaign.caption
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2 pt-0.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[10px] text-slate-500 font-medium",
					children: "Zero JP/USD rewards for ad clicks"
				}), urlCheck.valid && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: safeHref,
					target: "_blank",
					rel: "noopener noreferrer",
					onClick: () => {
						trackAdTelemetry({
							campaignId: campaign.id,
							network: "direct_sponsor",
							placement: "feed_native",
							eventType: "click",
							viewerUid
						});
					},
					className: "px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#ec0078] to-rose-600 text-white text-xs font-black inline-flex items-center gap-1.5 shadow-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: campaign.ctaLabel || "Learn More" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3 h-3" })]
				})]
			})
		]
	});
};
var VLOG_FEED_CATEGORIES = [
	"All",
	"Vlogs",
	"Travel",
	"Lifestyle",
	"Entertainment"
];
var SAVED_PLAYLIST_KEY = "joyearn_saved_vlogs_playlist";
var REPORTED_VIDEOS_KEY = "joyearn_reported_watch_videos";
var DEFAULT_THUMBNAIL_FALLBACK = createCategoryPosterDataUrl({
	label: "JoyEarn Entertainment",
	sublabel: "Creator Video Showcase"
});
var FEATURED_VLOG_FEED_VIDEOS = [
	{
		id: "featured_travel_northern_areas",
		title: "My First Travel Vlog | Beautiful Northern Areas ❤️",
		creator: "JoyEarn Vlogs",
		category: "Travel",
		viewsLabel: "0 views",
		viewCount: 0,
		uploadedAtLabel: "1 day ago",
		duration: "12:45",
		thumbnail: createCategoryPosterDataUrl({
			label: "Mini Vlogs",
			sublabel: "Northern Areas Travel Vlog"
		}),
		summary: "A scenic mountain lake adventure through lush valleys, crisp alpine trails, and peaceful northern vistas.",
		points: 25,
		videoType: "native",
		mediaUrl: "https://upload.wikimedia.org/wikipedia/commons/4/46/4K_Nature_Cinematography_recorded_with_Nikon_D5300.webm",
		fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM
	},
	{
		id: "featured_lifestyle_daily_routine",
		title: "My Daily Routine | Study, Work & Fun ✨",
		creator: "JoyEarn Vlogs",
		category: "Lifestyle",
		viewsLabel: "0 views",
		viewCount: 0,
		uploadedAtLabel: "3 days ago",
		duration: "15:20",
		thumbnail: createCategoryPosterDataUrl({
			label: "Creative Activities",
			sublabel: "Daily Study & Fun Routine"
		}),
		summary: "Cozy desk setup, productive study sessions, creative breaks, and evening wind-down inspiration.",
		points: 25,
		videoType: "native",
		mediaUrl: "https://upload.wikimedia.org/wikipedia/commons/8/83/11Fountains_-_Sloten.webm",
		fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM
	},
	{
		id: "featured_vlogs_family_day",
		title: "A Day with Family | Happiness Vlog ❤️",
		creator: "JoyEarn Vlogs",
		category: "Vlogs",
		viewsLabel: "0 views",
		viewCount: 0,
		uploadedAtLabel: "5 days ago",
		duration: "14:12",
		thumbnail: createCategoryPosterDataUrl({
			label: "Family Fun",
			sublabel: "Happiness Family Vlog"
		}),
		summary: "Warm family picnic in the sunny park, laughter, nature walks, and joyful everyday memories.",
		points: 25,
		videoType: "native",
		mediaUrl: "https://upload.wikimedia.org/wikipedia/commons/2/26/Bees_on_flowers.webm",
		fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM
	},
	{
		id: "featured_entertainment_animation",
		title: "Forest Friends Adventure | Family Fun Short 🎬",
		creator: "JoyEarn Entertainment",
		category: "Entertainment",
		viewsLabel: "0 views",
		viewCount: 0,
		uploadedAtLabel: "1 week ago",
		duration: "09:56",
		thumbnail: createCategoryPosterDataUrl({
			label: "Viral Short Clips",
			sublabel: "Forest Friends Comedy Short"
		}),
		summary: "Heartwarming open-source animated short packed with lighthearted comedy and wholesome adventure.",
		points: 30,
		videoType: "native",
		mediaUrl: "https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c0/Big_Buck_Bunny_4K.webm/Big_Buck_Bunny_4K.webm.480p.vp9.webm",
		fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM
	}
];
function mapToFeedCategory(rawCategory, title) {
	const combined = `${rawCategory || ""} ${title || ""}`.toLowerCase();
	if (combined.includes("travel") || combined.includes("nature") || combined.includes("outdoor") || combined.includes("northern") || combined.includes("wildlife") || combined.includes("savannah") || combined.includes("wetland") || combined.includes("canal")) return "Travel";
	if (combined.includes("vlog") || combined.includes("family") || combined.includes("home and family") || combined.includes("art and craft") || combined.includes("handmade") || combined.includes("farm")) return "Vlogs";
	if (combined.includes("lifestyle") || combined.includes("routine") || combined.includes("diy") || combined.includes("garden") || combined.includes("cooking") || combined.includes("health") || combined.includes("study") || combined.includes("learning") || combined.includes("educational")) return "Lifestyle";
	if (combined.includes("entertainment") || combined.includes("funny") || combined.includes("wholesome") || combined.includes("creative") || combined.includes("bunny") || combined.includes("animated") || combined.includes("drawing") || combined.includes("painting") || combined.includes("paper")) return "Entertainment";
	return "Vlogs";
}
function formatRelativeDate(iso, fallbackIndex = 0) {
	if (iso) {
		const parsed = Date.parse(iso);
		if (!Number.isNaN(parsed)) {
			const diffMs = Date.now() - parsed;
			const diffDays = Math.max(0, Math.floor(diffMs / 864e5));
			if (diffDays === 0) return "Today";
			if (diffDays === 1) return "1 day ago";
			if (diffDays < 7) return `${diffDays} days ago`;
			const weeks = Math.floor(diffDays / 7);
			if (weeks === 1) return "1 week ago";
			if (weeks < 5) return `${weeks} weeks ago`;
			const months = Math.floor(diffDays / 30);
			return months <= 1 ? "1 month ago" : `${months} months ago`;
		}
	}
	const presets = [
		"2 days ago",
		"4 days ago",
		"6 days ago",
		"1 week ago",
		"2 weeks ago"
	];
	return presets[fallbackIndex % presets.length];
}
function formatRealViewsLabel(viewCount) {
	const safe = typeof viewCount === "number" && Number.isFinite(viewCount) ? Math.max(0, Math.floor(viewCount)) : 0;
	if (safe === 1) return "1 view";
	if (safe >= 1e6) return `${(safe / 1e6).toFixed(1).replace(/\.0$/, "")}M views`;
	if (safe >= 1e3) return `${(safe / 1e3).toFixed(1).replace(/\.0$/, "")}K views`;
	return `${safe} views`;
}
function formatSeconds(sec) {
	if (!Number.isFinite(sec) || sec < 0) return "0:00";
	const total = Math.floor(sec);
	return `${Math.floor(total / 60)}:${(total % 60).toString().padStart(2, "0")}`;
}
var WatchPage = ({ videos: propVideos, onEarnPoints, seniorMode = false, watchedVideoIds = [], onCompleteVideo, currentUser = null, onOpenNotifications, onOpenProfile, unreadNotificationCount = 0, onOpenLiveCamera, onOpenAuth, refreshTrigger = 0, hasAdFree = false, onVerifiedRewardedAd }) => {
	const { light, success } = useHaptics();
	const [selectedCategory, setSelectedCategory] = (0, import_react.useState)("All");
	const [discoveryMode, setDiscoveryMode] = (0, import_react.useState)("for_you");
	const [libraryFilter, setLibraryFilter] = (0, import_react.useState)("none");
	const [searchOpen, setSearchOpen] = (0, import_react.useState)(false);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [directCampaigns, setDirectCampaigns] = (0, import_react.useState)([]);
	const [hiddenAdIds, setHiddenAdIds] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		let active = true;
		Promise.all([loadActiveDirectCampaigns(), syncFrequencyConfigFromServer()]).then(([list]) => {
			if (active) setDirectCampaigns(list);
		});
		return () => {
			active = false;
		};
	}, [refreshTrigger]);
	const visibleDirectCampaigns = (0, import_react.useMemo)(() => directCampaigns.filter((c) => !hiddenAdIds.includes(c.id)), [directCampaigns, hiddenAdIds]);
	const eligibleNativeFeedAds = (0, import_react.useMemo)(() => selectEligibleCampaigns(visibleDirectCampaigns, {
		placement: "feed_native",
		userEmail: currentUser?.email,
		hasAdFree,
		userLanguage: seniorMode ? "Urdu" : "both"
	}), [
		visibleDirectCampaigns,
		currentUser?.email,
		hasAdFree,
		seniorMode
	]);
	const [mediaNotice, setMediaNotice] = (0, import_react.useState)(null);
	const [localRefreshBump, setLocalRefreshBump] = (0, import_react.useState)(0);
	const [galleryModalOpen, setGalleryModalOpen] = (0, import_react.useState)(false);
	const [createChoiceOpen, setCreateChoiceOpen] = (0, import_react.useState)(false);
	const [pendingGalleryFile, setPendingGalleryFile] = (0, import_react.useState)(null);
	const [pendingDraft, setPendingDraft] = (0, import_react.useState)(null);
	const galleryPickerInputRef = (0, import_react.useRef)(null);
	const [channelTarget, setChannelTarget] = (0, import_react.useState)(null);
	const [dashboardOpen, setDashboardOpen] = (0, import_react.useState)(false);
	const [safetyModalState, setSafetyModalState] = (0, import_react.useState)({
		open: false,
		tab: "guidelines"
	});
	const [socialActivityOpen, setSocialActivityOpen] = (0, import_react.useState)(false);
	const [socialNotifications, setSocialNotifications] = (0, import_react.useState)([]);
	const [socialUnreadCount, setSocialUnreadCount] = (0, import_react.useState)(0);
	const [playlistSheetVideo, setPlaylistSheetVideo] = (0, import_react.useState)(null);
	const [newPlaylistName, setNewPlaylistName] = (0, import_react.useState)("");
	const [customPlaylists, setCustomPlaylists] = (0, import_react.useState)(() => playlistService.getPlaylists());
	const [watchLaterIds, setWatchLaterIds] = (0, import_react.useState)(() => getWatchLaterIds(currentUser?.uid));
	const [safeModeEnabled, setSafeModeEnabled] = (0, import_react.useState)(() => getSafeModeEnabled());
	const [playbackQuality, setPlaybackQuality] = (0, import_react.useState)("auto");
	const [captionsEnabled, setCaptionsEnabled] = (0, import_react.useState)(true);
	const [autoplayNext, setAutoplayNext] = (0, import_react.useState)(true);
	const lastAnalyticsTickRef = (0, import_react.useRef)(0);
	const handleTopCameraClick = (0, import_react.useCallback)(() => {
		soundService.playClick();
		light();
		setMediaNotice(null);
		if (onOpenLiveCamera) {
			onOpenLiveCamera();
			return;
		}
		setMediaNotice("Live Camera Studio is currently unavailable.");
	}, [light, onOpenLiveCamera]);
	const handleTopGalleryClick = (0, import_react.useCallback)(() => {
		soundService.playClick();
		light();
		setMediaNotice(null);
		setPendingDraft(null);
		if (!galleryPickerInputRef.current) {
			setPendingGalleryFile(null);
			setGalleryModalOpen(true);
			return;
		}
		galleryPickerInputRef.current.value = "";
		galleryPickerInputRef.current.click();
	}, [light]);
	const handleGalleryFileChange = (0, import_react.useCallback)((e) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file) return;
		setMediaNotice(null);
		setPendingDraft(null);
		setPendingGalleryFile(file);
		setGalleryModalOpen(true);
	}, []);
	const [catalogVideos, setCatalogVideos] = (0, import_react.useState)(WATCH_PAGE_VIDEOS);
	const [communityVlogs, setCommunityVlogs] = (0, import_react.useState)([]);
	const [loadingFeed, setLoadingFeed] = (0, import_react.useState)(true);
	const [loadingMoreVlogs, setLoadingMoreVlogs] = (0, import_react.useState)(false);
	const [feedCursor, setFeedCursor] = (0, import_react.useState)(null);
	const [hasMoreRemoteVlogs, setHasMoreRemoteVlogs] = (0, import_react.useState)(false);
	const [visibleFeedLimit, setVisibleFeedLimit] = (0, import_react.useState)(12);
	const [viewsVersion, setViewsVersion] = (0, import_react.useState)(0);
	const [watchPerkModalOpen, setWatchPerkModalOpen] = (0, import_react.useState)(false);
	const [watchPerkUnlocked, setWatchPerkUnlocked] = (0, import_react.useState)(false);
	const [activeVideo, setActiveVideo] = (0, import_react.useState)(null);
	const [resolvedNativeUrl, setResolvedNativeUrl] = (0, import_react.useState)(null);
	const [isBuffering, setIsBuffering] = (0, import_react.useState)(false);
	const [playerError, setPlayerError] = (0, import_react.useState)(null);
	const [usedFallbackStream, setUsedFallbackStream] = (0, import_react.useState)(false);
	const videoRef = (0, import_react.useRef)(null);
	const playerContainerRef = (0, import_react.useRef)(null);
	const savedScrollTopRef = (0, import_react.useRef)(0);
	const [isPlaying, setIsPlaying] = (0, import_react.useState)(false);
	const [isMuted, setIsMuted] = (0, import_react.useState)(false);
	const [currentTime, setCurrentTime] = (0, import_react.useState)(0);
	const [durationSec, setDurationSec] = (0, import_react.useState)(0);
	const [watchProgressSec, setWatchProgressSec] = (0, import_react.useState)(0);
	const [rewardClaimedIds, setRewardClaimedIds] = (0, import_react.useState)({});
	const [rewardPendingIds, setRewardPendingIds] = (0, import_react.useState)({});
	const claimingVideoIdsRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const REQUIRED_WATCH_SECONDS = 15;
	const savedPlaylistStorageKey = currentUser?.uid ? `${SAVED_PLAYLIST_KEY}_${currentUser.uid}` : SAVED_PLAYLIST_KEY;
	const readSavedPlaylistIds = (key) => {
		try {
			const raw = localStorage.getItem(key);
			if (raw) {
				const parsed = JSON.parse(raw);
				return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
			}
			return [];
		} catch {
			return [];
		}
	};
	const [savedIds, setSavedIds] = (0, import_react.useState)(() => readSavedPlaylistIds(savedPlaylistStorageKey));
	(0, import_react.useEffect)(() => {
		let active = true;
		const uid = currentUser?.uid || null;
		let localIds = readSavedPlaylistIds(savedPlaylistStorageKey);
		if (uid) try {
			const claimedKey = `${SAVED_PLAYLIST_KEY}_legacy_claimed_by`;
			if (!localStorage.getItem(claimedKey)) {
				const legacyIds = readSavedPlaylistIds(SAVED_PLAYLIST_KEY);
				if (legacyIds.length > 0) {
					localIds = Array.from(/* @__PURE__ */ new Set([...localIds, ...legacyIds]));
					localStorage.setItem(savedPlaylistStorageKey, JSON.stringify(localIds));
					localStorage.setItem(claimedKey, uid);
				}
			}
		} catch {}
		setSavedIds(localIds);
		if (uid) syncSavedItemsFromServer("playlist", uid, localIds).then((synced) => {
			if (active) setSavedIds(synced);
		});
		return () => {
			active = false;
		};
	}, [savedPlaylistStorageKey, currentUser?.uid]);
	const [likedIds, setLikedIds] = (0, import_react.useState)([]);
	const [catalogLikeCounts, setCatalogLikeCounts] = (0, import_react.useState)({});
	const likingIdsRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const [openMenuVideoId, setOpenMenuVideoId] = (0, import_react.useState)(null);
	const [reportingVideo, setReportingVideo] = (0, import_react.useState)(null);
	const [selectedReportReason, setSelectedReportReason] = (0, import_react.useState)(VLOG_REPORT_REASONS[0]);
	const [submittingReport, setSubmittingReport] = (0, import_react.useState)(false);
	const [toastMessage, setToastMessage] = (0, import_react.useState)(null);
	const [followedCreators, setFollowedCreators] = (0, import_react.useState)(() => getFollowedCreators(currentUser?.uid));
	const [commentsOpen, setCommentsOpen] = (0, import_react.useState)(false);
	const [quickCommentsVideo, setQuickCommentsVideo] = (0, import_react.useState)(null);
	const [videoComments, setVideoComments] = (0, import_react.useState)([]);
	const [commentsMeta, setCommentsMeta] = (0, import_react.useState)(null);
	const [loadingComments, setLoadingComments] = (0, import_react.useState)(false);
	const [submittingComment, setSubmittingComment] = (0, import_react.useState)(false);
	const [updatingCommentPrivacy, setUpdatingCommentPrivacy] = (0, import_react.useState)(false);
	const [commentInput, setCommentInput] = (0, import_react.useState)("");
	const [replyingToComment, setReplyingToComment] = (0, import_react.useState)(null);
	const [commentError, setCommentError] = (0, import_react.useState)(null);
	const [catalogCommentCounts, setCatalogCommentCounts] = (0, import_react.useState)({});
	(0, import_react.useEffect)(() => {
		setFollowedCreators(getFollowedCreators(currentUser?.uid));
		setWatchLaterIds(getWatchLaterIds(currentUser?.uid));
		if (currentUser?.uid && currentUser.uid !== "guest") fetchSocialNotifications().then((res) => {
			setSocialNotifications(res.notifications);
			setSocialUnreadCount(res.unreadCount);
		}).catch(() => {});
		else {
			setSocialNotifications([]);
			setSocialUnreadCount(0);
		}
	}, [currentUser?.uid]);
	(0, import_react.useEffect)(() => {
		let active = true;
		const uid = currentUser?.uid;
		const communityIds = communityVlogs.map((v) => v.id);
		const catalogAndFeaturedIds = [...FEATURED_VLOG_FEED_VIDEOS.map((f) => f.id), ...catalogVideos.map((v) => v.id)];
		const allRawIds = Array.from(/* @__PURE__ */ new Set([...communityIds, ...catalogAndFeaturedIds]));
		if (allRawIds.length === 0) {
			setLikedIds([]);
			return;
		}
		fetchVlogLikeCounts(allRawIds, uid).then(({ likedIds: serverLikedSet, counts }) => {
			if (!active) return;
			if (Object.keys(counts).length > 0) setCatalogLikeCounts((prev) => ({
				...prev,
				...counts
			}));
			if (uid && uid !== "guest") {
				const communitySet = new Set(communityIds);
				const mappedLiked = Array.from(serverLikedSet).map((rawId) => communitySet.has(rawId) ? `vlog_${rawId}` : rawId);
				setLikedIds(Array.from(new Set(mappedLiked)));
			} else setLikedIds([]);
		});
		return () => {
			active = false;
		};
	}, [
		currentUser?.uid,
		communityVlogs,
		catalogVideos
	]);
	const loadCommentsForTarget = (0, import_react.useCallback)(async (video) => {
		const targetId = video.vlogRef?.id || video.id;
		setLoadingComments(true);
		setCommentError(null);
		try {
			const res = await getVlogComments(targetId, currentUser?.uid, video.vlogRef || null);
			setCommentsMeta(res);
			setVideoComments(res.comments);
			if (video.vlogRef && res.canView && !res.deniedMessage) setCommunityVlogs((prev) => prev.map((v) => v.id === video.vlogRef.id ? {
				...v,
				commentPrivacy: res.privacy,
				commentCount: res.totalCount
			} : v));
		} catch {
			setCommentsMeta({
				privacy: video.commentPrivacy || "public",
				canView: true,
				canPost: false,
				comments: [],
				ownerUid: video.vlogRef?.uid || "",
				totalCount: 0,
				deniedMessage: "Could not load comments right now."
			});
			setVideoComments([]);
		} finally {
			setLoadingComments(false);
		}
	}, [currentUser?.uid]);
	(0, import_react.useEffect)(() => {
		const target = activeVideo || quickCommentsVideo;
		if (!target) {
			if (!activeVideo) {
				setCommentsOpen(false);
				setVideoComments([]);
				setCommentsMeta(null);
				setCommentInput("");
				setCommentError(null);
			}
			return;
		}
		setCommentInput("");
		setCommentError(null);
		loadCommentsForTarget(target);
	}, [
		activeVideo,
		quickCommentsVideo,
		loadCommentsForTarget
	]);
	const showToast = (0, import_react.useCallback)((msg) => {
		setToastMessage(msg);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!toastMessage) return;
		const t = setTimeout(() => setToastMessage(null), 2600);
		return () => clearTimeout(t);
	}, [toastMessage]);
	(0, import_react.useEffect)(() => {
		if (!openMenuVideoId) return;
		const closeMenu = () => setOpenMenuVideoId(null);
		window.addEventListener("click", closeMenu);
		return () => window.removeEventListener("click", closeMenu);
	}, [openMenuVideoId]);
	(0, import_react.useEffect)(() => {
		let active = true;
		setLoadingFeed(true);
		Promise.allSettled([getMergedVideos(), fetchApprovedVlogsPage({
			pageSize: 20,
			forceRefresh: true
		})]).then(([mergedRes, vlogsRes]) => {
			if (!active) return;
			if (mergedRes.status === "fulfilled" && Array.isArray(mergedRes.value) && mergedRes.value.length > 0) {
				const merged = [...WATCH_PAGE_VIDEOS];
				const existingIds = new Set(merged.map((v) => v.id));
				mergedRes.value.forEach((v) => {
					if (!existingIds.has(v.id)) {
						merged.push(v);
						existingIds.add(v.id);
					}
				});
				setCatalogVideos(merged);
			} else if (propVideos && propVideos.length > 0) {
				const merged = [...WATCH_PAGE_VIDEOS];
				const existingIds = new Set(merged.map((v) => v.id));
				propVideos.forEach((v) => {
					if (!existingIds.has(v.id)) {
						merged.push(v);
						existingIds.add(v.id);
					}
				});
				setCatalogVideos(merged);
			}
			if (vlogsRes.status === "fulfilled" && vlogsRes.value) {
				setCommunityVlogs(vlogsRes.value.vlogs);
				setFeedCursor(vlogsRes.value.nextCursor);
				setHasMoreRemoteVlogs(vlogsRes.value.hasMore);
			}
			setLoadingFeed(false);
		});
		return () => {
			active = false;
		};
	}, [
		propVideos,
		refreshTrigger,
		localRefreshBump
	]);
	const handleLoadMoreFeed = (0, import_react.useCallback)(async () => {
		soundService.playClick();
		setVisibleFeedLimit((prev) => prev + 10);
		if (!hasMoreRemoteVlogs || loadingMoreVlogs || !feedCursor) return;
		setLoadingMoreVlogs(true);
		try {
			const nextPage = await fetchApprovedVlogsPage({
				pageSize: 20,
				cursorCreatedAt: feedCursor
			});
			if (nextPage.vlogs.length > 0) setCommunityVlogs((prev) => {
				const seen = new Set(prev.map((v) => v.id));
				return [...prev, ...nextPage.vlogs.filter((v) => !seen.has(v.id))];
			});
			setFeedCursor(nextPage.nextCursor);
			setHasMoreRemoteVlogs(nextPage.hasMore);
		} finally {
			setLoadingMoreVlogs(false);
		}
	}, [
		feedCursor,
		hasMoreRemoteVlogs,
		loadingMoreVlogs
	]);
	const unifiedFeed = (0, import_react.useMemo)(() => {
		const items = [];
		const seenIds = /* @__PURE__ */ new Set();
		communityVlogs.forEach((vlog, idx) => {
			if (vlog.status !== "approved" || vlog.visibility === "private" || vlog.visibility === "unlisted" || safeModeEnabled && (vlog.reportCount || 0) >= 3) return;
			const id = `vlog_${vlog.id}`;
			if (seenIds.has(id)) return;
			const ytId = vlog.videoId ? extractYouTubeId(vlog.videoId) || vlog.videoId : void 0;
			const validYt = isValidYouTubeVideoId(ytId);
			const validDirect = isValidPlayableMediaUrl(vlog.videoUrl) || Boolean(vlog.nativeMediaId);
			if (!validYt && !validDirect) return;
			const isYoutube = vlog.videoType === "youtube" || validYt && !validDirect;
			const trackedViews = Math.max(typeof vlog.viewCount === "number" ? vlog.viewCount : 0, getTrackedVideoViewCount(vlog.id));
			items.push({
				id,
				title: vlog.title,
				creator: vlog.creatorName || "JoyEarn Creator",
				creatorUid: vlog.uid,
				creatorAvatar: vlog.creatorPhotoURL,
				category: mapToFeedCategory(vlog.category, vlog.title),
				viewsLabel: formatRealViewsLabel(trackedViews),
				viewCount: trackedViews,
				uploadedAtLabel: formatRelativeDate(vlog.createdAt, idx),
				duration: vlog.duration || "08:30",
				thumbnail: vlog.thumbnail || DEFAULT_THUMBNAIL_FALLBACK,
				summary: vlog.description,
				hashtags: vlog.hashtags || [],
				captionsText: vlog.captionsText,
				points: 25,
				videoType: isYoutube ? "youtube" : "native",
				mediaUrl: isValidPlayableMediaUrl(vlog.videoUrl) ? vlog.videoUrl : DEFAULT_FALLBACK_VIDEO_STREAM,
				fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
				youtubeId: isYoutube ? ytId : void 0,
				likeCount: vlog.likeCount || 0,
				commentCount: vlog.commentCount || 0,
				commentPrivacy: vlog.commentPrivacy === "private" ? "private" : "public",
				vlogRef: vlog
			});
			seenIds.add(id);
		});
		FEATURED_VLOG_FEED_VIDEOS.forEach((featured) => {
			if (seenIds.has(featured.id)) return;
			const realViews = Math.max(featured.viewCount || 0, getTrackedVideoViewCount(featured.id));
			items.push({
				...featured,
				viewCount: realViews,
				viewsLabel: formatRealViewsLabel(realViews)
			});
			seenIds.add(featured.id);
		});
		catalogVideos.forEach((vid, idx) => {
			if (seenIds.has(vid.id)) return;
			const ytId = vid.videoType === "embed" || !vid.mediaUrl && vid.videoUrl?.includes("youtu") ? extractYouTubeId(vid.videoUrl || vid.mediaUrl || "") || void 0 : void 0;
			const validYt = isValidYouTubeVideoId(ytId);
			const rawUrl = vid.mediaUrl || vid.videoUrl;
			const validDirect = isValidPlayableMediaUrl(rawUrl);
			if (!validYt && !validDirect) return;
			const isYoutube = validYt && vid.videoType !== "native";
			const realViews = Math.max(typeof vid.viewCount === "number" ? vid.viewCount : 0, getTrackedVideoViewCount(vid.id));
			items.push({
				id: vid.id,
				title: vid.title,
				creator: vid.author || "JoyEarn Vlogs",
				creatorUid: "joyearn_official",
				category: mapToFeedCategory(vid.category, vid.title),
				viewsLabel: formatRealViewsLabel(realViews),
				viewCount: realViews,
				uploadedAtLabel: formatRelativeDate(void 0, idx),
				duration: vid.duration || "04:15",
				thumbnail: vid.thumbnail || DEFAULT_THUMBNAIL_FALLBACK,
				summary: vid.summary,
				points: vid.points || 25,
				videoType: isYoutube ? "youtube" : "native",
				mediaUrl: validDirect ? rawUrl : DEFAULT_FALLBACK_VIDEO_STREAM,
				fallbackMediaUrl: vid.fallbackMediaUrl || "https://upload.wikimedia.org/wikipedia/commons/2/26/Bees_on_flowers.webm",
				youtubeId: ytId,
				likeCount: Math.max(0, Number(catalogLikeCounts[vid.id] || 0)),
				commentCount: Math.max(0, Number(catalogCommentCounts[vid.id] || 0)),
				commentPrivacy: "public"
			});
			seenIds.add(vid.id);
		});
		return items;
	}, [
		communityVlogs,
		catalogVideos,
		catalogLikeCounts,
		catalogCommentCounts,
		safeModeEnabled,
		viewsVersion
	]);
	const filteredVideos = (0, import_react.useMemo)(() => {
		const q = searchQuery.trim().toLowerCase();
		const historyEntries = libraryFilter === "history" || libraryFilter === "continue" ? getWatchHistory(currentUser?.uid) : [];
		const historyIds = new Set(historyEntries.map((h) => h.id));
		const continueIds = new Set(historyEntries.filter((h) => h.progressSeconds > 3 && (h.durationSeconds === 0 || h.progressSeconds < h.durationSeconds - 3)).map((h) => h.id));
		const playlistVideoIds = new Set(customPlaylists.flatMap((p) => p.videoIds));
		let list = unifiedFeed.filter((video) => {
			if (selectedCategory !== "All" && video.category !== selectedCategory) return false;
			if (libraryFilter === "history" && !historyIds.has(video.id)) return false;
			if (libraryFilter === "continue" && !continueIds.has(video.id)) return false;
			if (libraryFilter === "watch_later" && !watchLaterIds.includes(video.id)) return false;
			if (libraryFilter === "playlists" && !playlistVideoIds.has(video.id) && !savedIds.includes(video.id)) return false;
			if (discoveryMode === "following") {
				const key = video.creatorUid && video.creatorUid !== "system_curated" ? video.creatorUid : video.creator;
				if (!followedCreators.includes(key) && !followedCreators.includes(video.creator)) return false;
			}
			if (!q) return true;
			const cleanQ = q.replace(/^[@#]/, "");
			const hashtagMatch = (video.hashtags || []).some((h) => h.toLowerCase().includes(cleanQ));
			return video.title.toLowerCase().includes(q) || video.creator.toLowerCase().includes(cleanQ) || video.category.toLowerCase().includes(cleanQ) || (video.summary || "").toLowerCase().includes(cleanQ) || hashtagMatch;
		});
		if (discoveryMode === "latest") list = [...list].sort((a, b) => (b.vlogRef?.createdAt || "").localeCompare(a.vlogRef?.createdAt || ""));
		else if (discoveryMode === "trending") list = [...list].sort((a, b) => (b.likeCount || 0) * 3 + (b.viewCount || 0) - ((a.likeCount || 0) * 3 + (a.viewCount || 0)));
		else if (discoveryMode === "recommended") {
			const watchedSet = new Set(watchedVideoIds);
			list = [...list].sort((a, b) => Number(watchedSet.has(a.id)) - Number(watchedSet.has(b.id)));
		}
		return list;
	}, [
		unifiedFeed,
		selectedCategory,
		searchQuery,
		discoveryMode,
		libraryFilter,
		currentUser?.uid,
		watchLaterIds,
		customPlaylists,
		savedIds,
		followedCreators,
		watchedVideoIds
	]);
	const paginatedFeedVideos = (0, import_react.useMemo)(() => {
		return filteredVideos.slice(0, visibleFeedLimit);
	}, [filteredVideos, visibleFeedLimit]);
	const handleSelectVideo = (0, import_react.useCallback)(async (video) => {
		soundService.playClick();
		light();
		savedScrollTopRef.current = window.scrollY || 0;
		setOpenMenuVideoId(null);
		setActiveVideo(video);
		setPlayerError(null);
		setUsedFallbackStream(false);
		setCurrentTime(0);
		setDurationSec(0);
		setWatchProgressSec(0);
		setIsPlaying(false);
		setIsBuffering(video.videoType === "native");
		lastAnalyticsTickRef.current = Date.now();
		recordWatchHistory({
			id: video.id,
			vlogId: video.vlogRef?.id,
			title: video.title,
			creatorName: video.creator,
			thumbnail: video.thumbnail,
			duration: video.duration,
			progressSeconds: getResumePosition(video.id, currentUser?.uid),
			durationSeconds: 0
		}, currentUser?.uid);
		const analyticsTargetId = video.vlogRef?.id || video.id;
		if (analyticsTargetId) trackVideoViewStart(analyticsTargetId, currentUser?.uid).then(() => {
			setViewsVersion((v) => v + 1);
		});
		window.scrollTo({
			top: 0,
			behavior: "instant"
		});
		if (video.videoType === "native") {
			if (video.vlogRef) {
				const playable = await getPlayableVlogUrl(video.vlogRef);
				setResolvedNativeUrl(playable || video.mediaUrl || "https://upload.wikimedia.org/wikipedia/commons/2/26/Bees_on_flowers.webm");
			} else setResolvedNativeUrl(video.mediaUrl || "https://upload.wikimedia.org/wikipedia/commons/2/26/Bees_on_flowers.webm");
		} else setResolvedNativeUrl(null);
	}, [light, currentUser?.uid]);
	const handleBackToFeed = (0, import_react.useCallback)(() => {
		soundService.playClick();
		const shouldShowAd = !hasAdFree && Boolean(activeVideo && (watchedVideoIds.includes(activeVideo.id) || Boolean(rewardClaimedIds[activeVideo.id]))) && adMobManager.shouldTriggerAdAfterFeature("watch", currentUser?.email);
		if (videoRef.current) try {
			videoRef.current.pause();
			videoRef.current.removeAttribute("src");
			videoRef.current.load();
		} catch {}
		setActiveVideo(null);
		setResolvedNativeUrl(null);
		setIsPlaying(false);
		setPlayerError(null);
		requestAnimationFrame(() => {
			window.scrollTo({
				top: savedScrollTopRef.current,
				behavior: "instant"
			});
		});
		if (shouldShowAd) adMobManager.showNativeInterstitial(currentUser?.email);
	}, [
		activeVideo,
		currentUser?.email,
		hasAdFree,
		rewardClaimedIds,
		watchedVideoIds
	]);
	(0, import_react.useEffect)(() => {
		return () => {
			if (videoRef.current) try {
				videoRef.current.pause();
				videoRef.current.removeAttribute("src");
				videoRef.current.load();
			} catch {}
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (!activeVideo) return;
		if (watchedVideoIds.includes(activeVideo.id) || Boolean(rewardClaimedIds[activeVideo.id]) || Boolean(rewardPendingIds[activeVideo.id]) || claimingVideoIdsRef.current.has(activeVideo.id)) return;
		if (!(activeVideo.videoType === "youtube" || isPlaying)) return;
		const resolveOutcomeStatus = (res) => {
			if (typeof res === "string") {
				if (res === "queued_offline" || res === "duplicate" || res === "rejected" || res === "committed") return res;
			}
			if (res && typeof res === "object" && "status" in res) {
				const st = res.status;
				if (st === "queued_offline" || st === "duplicate" || st === "rejected" || st === "committed") return st;
			}
			return "committed";
		};
		const timer = setInterval(() => {
			setWatchProgressSec((prev) => {
				const next = prev + 1;
				if (next >= REQUIRED_WATCH_SECONDS) {
					clearInterval(timer);
					const vidId = activeVideo.id;
					const vidPoints = activeVideo.points;
					const vidTitle = activeVideo.title;
					if (!claimingVideoIdsRef.current.has(vidId)) {
						claimingVideoIdsRef.current.add(vidId);
						Promise.resolve(onEarnPoints(vidPoints, `Watched: ${vidTitle}`)).then((outcome) => {
							const status = resolveOutcomeStatus(outcome);
							if (status === "queued_offline") setRewardPendingIds((map) => ({
								...map,
								[vidId]: true
							}));
							else if (status === "rejected") showToast("Unable to verify watch reward right now.");
							else {
								setRewardPendingIds((map) => {
									if (!map[vidId]) return map;
									const nextMap = { ...map };
									delete nextMap[vidId];
									return nextMap;
								});
								setRewardClaimedIds((map) => ({
									...map,
									[vidId]: true
								}));
								onCompleteVideo?.(vidId);
								success();
								showToast(`+${vidPoints} JoyPoints verified & earned!`);
							}
						}).finally(() => {
							claimingVideoIdsRef.current.delete(vidId);
						});
					}
				}
				return next;
			});
		}, 1e3);
		return () => clearInterval(timer);
	}, [
		activeVideo,
		isPlaying,
		watchedVideoIds,
		rewardClaimedIds,
		rewardPendingIds,
		onEarnPoints,
		onCompleteVideo,
		success,
		showToast
	]);
	const togglePlayPause = () => {
		const el = videoRef.current;
		if (!el) return;
		if (el.paused) el.play().catch(() => {
			setPlayerError("Tap play again to start playback.");
		});
		else el.pause();
	};
	const toggleMute = () => {
		const el = videoRef.current;
		if (!el) return;
		el.muted = !el.muted;
		setIsMuted(el.muted);
	};
	const handleSeek = (e) => {
		const el = videoRef.current;
		const nextTime = Number(e.target.value);
		if (el && Number.isFinite(nextTime)) {
			el.currentTime = nextTime;
			setCurrentTime(nextTime);
		}
	};
	const handleFullscreen = () => {
		const target = playerContainerRef.current || videoRef.current;
		if (!target) return;
		if (document.fullscreenElement) {
			document.exitFullscreen().catch(() => {});
			try {
				screen.orientation?.unlock?.();
			} catch {}
		} else if (target.requestFullscreen) target.requestFullscreen().then(() => {
			try {
				screen.orientation?.lock?.("landscape")?.catch?.(() => {});
			} catch {}
		}).catch(() => {});
	};
	const handleVideoError = () => {
		if (!activeVideo) return;
		if (!usedFallbackStream && activeVideo.fallbackMediaUrl && resolvedNativeUrl !== activeVideo.fallbackMediaUrl) {
			setUsedFallbackStream(true);
			setResolvedNativeUrl(activeVideo.fallbackMediaUrl);
			setIsBuffering(true);
			return;
		}
		setIsBuffering(false);
		setPlayerError("Unable to load this video stream right now. Please check your connection and tap Retry.");
	};
	const toggleSavePlaylist = (video) => {
		soundService.playClick();
		light();
		const exists = savedIds.includes(video.id);
		const nextSaved = !exists;
		setSavedIds((prev) => {
			const next = nextSaved ? Array.from(/* @__PURE__ */ new Set([video.id, ...prev])) : prev.filter((id) => id !== video.id);
			try {
				localStorage.setItem(savedPlaylistStorageKey, JSON.stringify(next));
			} catch {}
			return next;
		});
		showToast(exists ? "Removed from your playlist" : "Saved to your playlist");
		setOpenMenuVideoId(null);
		if (currentUser?.uid) toggleSavedItemOnServer(video.id, "playlist", nextSaved, currentUser.uid).then((res) => {
			if (res?.savedIds) setSavedIds(res.savedIds);
		});
	};
	const toggleLikeVideo = async (video) => {
		soundService.playClick();
		light();
		if (likingIdsRef.current.has(video.id)) return;
		const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, "like videos");
		if (!authCheck.ok || !authCheck.user) {
			showToast(authCheck.error || "Please sign in to your JoyEarn account to like videos.");
			onOpenAuth?.();
			return;
		}
		const rawTargetId = video.vlogRef?.id || video.id;
		const baseCount = video.vlogRef?.likeCount ?? catalogLikeCounts[rawTargetId] ?? video.likeCount ?? 0;
		likingIdsRef.current.add(video.id);
		try {
			const res = await toggleVlogLike(rawTargetId, authCheck.user.uid, {
				allowCatalogFallback: true,
				baseCount
			});
			if (res.error) {
				showToast(res.error);
				return;
			}
			setLikedIds((prev) => {
				return res.liked ? Array.from(/* @__PURE__ */ new Set([...prev, video.id])) : prev.filter((id) => id !== video.id);
			});
			setCatalogLikeCounts((prev) => ({
				...prev,
				[rawTargetId]: res.likeCount
			}));
			if (video.vlogRef) setCommunityVlogs((prev) => prev.map((v) => v.id === video.vlogRef.id ? {
				...v,
				likeCount: res.likeCount
			} : v));
			setActiveVideo((curr) => curr && curr.id === video.id ? {
				...curr,
				likeCount: res.likeCount,
				vlogRef: curr.vlogRef ? {
					...curr.vlogRef,
					likeCount: res.likeCount
				} : curr.vlogRef
			} : curr);
			if (res.liked) recordDailyFeatureActivity(authCheck.user.uid, "feature_vlog_engage");
		} finally {
			likingIdsRef.current.delete(video.id);
		}
	};
	const handleToggleFollow = (video) => {
		soundService.playClick();
		light();
		const creatorKey = video.vlogRef?.uid && video.vlogRef.uid !== "system_curated" ? video.vlogRef.uid : video.creator;
		const res = toggleFollowCreator(creatorKey, currentUser?.uid);
		setFollowedCreators(res.creators);
		showToast(res.following ? `Following ${video.creator}` : `Unfollowed ${video.creator}`);
	};
	const handleSubmitComment = async (e, overrideTarget) => {
		e.preventDefault();
		const targetVideo = overrideTarget || activeVideo || quickCommentsVideo;
		if (!targetVideo || submittingComment) return;
		const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, "comment");
		if (!authCheck.ok || !authCheck.user) {
			setCommentError(authCheck.error || "Please sign in to your JoyEarn account to comment.");
			onOpenAuth?.();
			return;
		}
		setSubmittingComment(true);
		setCommentError(null);
		try {
			const targetId = targetVideo.vlogRef?.id || targetVideo.id;
			const res = await addVlogComment({
				vlogId: targetId,
				uid: authCheck.user.uid,
				authorName: currentUser?.displayName || authCheck.user.displayName || "JoyEarn Learner",
				authorPhotoURL: currentUser?.photoURL || authCheck.user.photoURL || "",
				text: commentInput,
				parentId: replyingToComment?.id,
				vlogHint: targetVideo.vlogRef || null
			});
			if (!res.success || !res.comment) {
				setCommentError(res.error || "Could not post comment.");
				return;
			}
			soundService.playClick();
			setCommentInput("");
			setReplyingToComment(null);
			setVideoComments((prev) => [res.comment, ...prev]);
			if (typeof res.commentCount === "number") {
				const nextCount = res.commentCount;
				if (targetVideo.vlogRef) setCommunityVlogs((prev) => prev.map((v) => v.id === targetVideo.vlogRef.id ? {
					...v,
					commentCount: nextCount
				} : v));
				else setCatalogCommentCounts((prev) => ({
					...prev,
					[targetVideo.id]: nextCount
				}));
			}
			recordDailyFeatureActivity(authCheck.user.uid, "feature_vlog_engage");
		} finally {
			setSubmittingComment(false);
		}
	};
	const handleDeleteComment = async (comment, targetVideo) => {
		const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, "delete comments");
		if (!authCheck.ok || !authCheck.user) return;
		soundService.playClick();
		const res = await deleteVlogComment({
			vlogId: targetVideo.vlogRef?.id || targetVideo.id,
			commentId: comment.id,
			requesterUid: authCheck.user.uid
		});
		if (!res.success) {
			showToast(res.error || "Could not delete comment.");
			return;
		}
		setVideoComments((prev) => prev.filter((c) => c.id !== comment.id));
		if (typeof res.commentCount === "number") {
			const nextCount = res.commentCount;
			if (targetVideo.vlogRef) setCommunityVlogs((prev) => prev.map((v) => v.id === targetVideo.vlogRef.id ? {
				...v,
				commentCount: nextCount
			} : v));
			else setCatalogCommentCounts((prev) => ({
				...prev,
				[targetVideo.id]: nextCount
			}));
		}
		showToast("Comment deleted.");
	};
	const handleReportComment = async (comment, targetVideo) => {
		const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, "report comments");
		if (!authCheck.ok || !authCheck.user) {
			showToast(authCheck.error || "Please sign in to your JoyEarn account to report comments.");
			onOpenAuth?.();
			return;
		}
		soundService.playClick();
		if ((await reportVlogComment({
			vlogId: targetVideo.vlogRef?.id || targetVideo.id,
			commentId: comment.id,
			reporterUid: authCheck.user.uid,
			reason: "offensive language"
		})).autoHidden) {
			setVideoComments((prev) => prev.filter((c) => c.id !== comment.id));
			showToast("Comment hidden after multiple safety reports.");
		} else showToast("Comment reported for safety review.");
	};
	const handleToggleCommentPrivacy = async (targetVideo, nextPrivacy) => {
		if (!targetVideo.vlogRef || !currentUser?.uid || updatingCommentPrivacy) return;
		if (targetVideo.vlogRef.uid !== currentUser.uid) return;
		setUpdatingCommentPrivacy(true);
		try {
			const res = await updateVlogCommentPrivacy({
				vlogId: targetVideo.vlogRef.id,
				ownerUid: currentUser.uid,
				commentPrivacy: nextPrivacy
			});
			if (!res.success) {
				showToast(res.error || "Could not update comment privacy.");
				return;
			}
			setCommunityVlogs((prev) => prev.map((v) => v.id === targetVideo.vlogRef.id ? {
				...v,
				commentPrivacy: nextPrivacy
			} : v));
			setActiveVideo((curr) => curr && curr.id === targetVideo.id ? {
				...curr,
				commentPrivacy: nextPrivacy,
				vlogRef: curr.vlogRef ? {
					...curr.vlogRef,
					commentPrivacy: nextPrivacy
				} : curr.vlogRef
			} : curr);
			setQuickCommentsVideo((curr) => curr && curr.id === targetVideo.id ? {
				...curr,
				commentPrivacy: nextPrivacy,
				vlogRef: curr.vlogRef ? {
					...curr.vlogRef,
					commentPrivacy: nextPrivacy
				} : curr.vlogRef
			} : curr);
			setCommentsMeta((prev) => prev ? {
				...prev,
				privacy: nextPrivacy
			} : prev);
			showToast(nextPrivacy === "private" ? "Comments set to Private (Only you can view comments; vlog stays Public)." : "Comments set to Public.");
		} finally {
			setUpdatingCommentPrivacy(false);
		}
	};
	const handleShareVideo = async (video) => {
		soundService.playClick();
		setOpenMenuVideoId(null);
		const shareText = `Watch "${video.title}" by ${video.creator} on JoyEarn!`;
		const shareUrl = window.location.href;
		if (navigator.share) try {
			await navigator.share({
				title: video.title,
				text: shareText,
				url: shareUrl
			});
			showToast("Shared successfully");
			return;
		} catch {}
		try {
			await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
			showToast("Video link copied to clipboard");
		} catch {
			showToast("Ready to share: " + video.title);
		}
	};
	const handleSubmitReport = async () => {
		if (!reportingVideo) return;
		setSubmittingReport(true);
		try {
			if (reportingVideo.vlogRef) await reportVlog(reportingVideo.vlogRef.id, selectedReportReason, currentUser?.uid || "guest_user");
			else {
				const raw = localStorage.getItem(REPORTED_VIDEOS_KEY);
				const list = raw ? JSON.parse(raw) : [];
				list.push({
					videoId: reportingVideo.id,
					reason: selectedReportReason,
					reportedAt: (/* @__PURE__ */ new Date()).toISOString()
				});
				localStorage.setItem(REPORTED_VIDEOS_KEY, JSON.stringify(list));
			}
			showToast("Report submitted. Thank you for keeping JoyEarn safe.");
		} catch {
			showToast("Report saved for review.");
		} finally {
			setSubmittingReport(false);
			setReportingVideo(null);
		}
	};
	const upNextVideos = (0, import_react.useMemo)(() => {
		if (!activeVideo) return [];
		const sameCategory = unifiedFeed.filter((v) => v.id !== activeVideo.id && v.category === activeVideo.category);
		const others = unifiedFeed.filter((v) => v.id !== activeVideo.id && v.category !== activeVideo.category);
		return [...sameCategory, ...others].slice(0, 6);
	}, [activeVideo, unifiedFeed]);
	const youtubeEmbedSrc = (0, import_react.useMemo)(() => {
		if (!activeVideo || activeVideo.videoType !== "youtube" || !activeVideo.youtubeId) return null;
		const policy = resolveVideoPlaybackPolicy(getDataSaverPreferences(), getNetworkProfile());
		return buildYouTubeEmbedUrl(activeVideo.youtubeId, policy);
	}, [activeVideo]);
	const userInitial = (currentUser?.displayName || currentUser?.email || "J").charAt(0).toUpperCase();
	if (activeVideo) {
		const isLiked = likedIds.includes(activeVideo.id);
		const isRewarded = watchedVideoIds.includes(activeVideo.id) || Boolean(rewardClaimedIds[activeVideo.id]);
		const isRewardPending = !isRewarded && Boolean(rewardPendingIds[activeVideo.id]);
		const rewardPct = isRewarded ? 100 : isRewardPending ? 100 : Math.min(100, Math.round(watchProgressSec / REQUIRED_WATCH_SECONDS * 100));
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-h-screen bg-white text-slate-900 pb-24 max-w-lg mx-auto w-full",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-pink-100 px-4 py-3 flex items-center justify-between gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleBackToFeed,
							className: "flex items-center gap-2 text-slate-900 hover:text-[#ec0078] font-bold text-sm tap-bounce",
							"aria-label": "Back to Vlogs feed",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "w-9 h-9 rounded-full bg-pink-50 flex items-center justify-center text-[#ec0078]",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-5 h-5" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm font-black text-slate-900 truncate",
							children: "JoyEarn"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => handleShareVideo(activeVideo),
							className: "w-9 h-9 rounded-full bg-pink-50 hover:bg-pink-100 flex items-center justify-center text-slate-800 tap-bounce",
							"aria-label": "Share video",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-4 h-4" })
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					ref: playerContainerRef,
					className: "relative w-full aspect-video bg-black overflow-hidden",
					children: activeVideo.videoType === "youtube" && youtubeEmbedSrc ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
						src: youtubeEmbedSrc,
						title: activeVideo.title,
						className: "w-full h-full border-0",
						allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen",
						allowFullScreen: true
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
							ref: videoRef,
							src: resolvedNativeUrl || "https://upload.wikimedia.org/wikipedia/commons/2/26/Bees_on_flowers.webm",
							poster: activeVideo.thumbnail,
							playsInline: true,
							autoPlay: true,
							className: `w-full h-full object-contain bg-black ${playbackQuality === "480p" ? "contrast-100" : ""}`,
							onClick: togglePlayPause,
							onPlay: () => {
								setIsPlaying(true);
								setIsBuffering(false);
								setPlayerError(null);
							},
							onPause: () => setIsPlaying(false),
							onWaiting: () => setIsBuffering(true),
							onCanPlay: () => setIsBuffering(false),
							onLoadedMetadata: (e) => {
								const target = e.currentTarget;
								if (Number.isFinite(target.duration)) {
									setDurationSec(target.duration);
									const resumePos = getResumePosition(activeVideo.id, currentUser?.uid);
									if (resumePos > 2 && resumePos < target.duration - 2) {
										target.currentTime = resumePos;
										setCurrentTime(resumePos);
									}
								}
							},
							onTimeUpdate: (e) => {
								const ct = e.currentTarget.currentTime;
								const dur = e.currentTarget.duration || 0;
								setCurrentTime(ct);
								saveResumePosition(activeVideo.id, ct, dur, currentUser?.uid);
								const now = Date.now();
								if (activeVideo.vlogRef?.id && now - lastAnalyticsTickRef.current >= 5e3) {
									lastAnalyticsTickRef.current = now;
									trackVideoWatchSeconds(activeVideo.vlogRef.id, 5, currentUser?.uid, false);
								}
							},
							onEnded: () => {
								if (activeVideo.vlogRef?.id) trackVideoWatchSeconds(activeVideo.vlogRef.id, 2, currentUser?.uid, true);
								if (autoplayNext && upNextVideos.length > 0) handleSelectVideo(upNextVideos[0]);
							},
							onError: handleVideoError
						}, resolvedNativeUrl || activeVideo.id),
						captionsEnabled && (activeVideo.captionsText || activeVideo.summary) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "pointer-events-none absolute bottom-14 inset-x-4 text-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "inline-block bg-black/75 text-white text-xs font-semibold px-3 py-1 rounded-lg max-w-full line-clamp-2",
								children: activeVideo.captionsText || activeVideo.summary
							})
						}),
						isBuffering && !playerError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute inset-0 flex items-center justify-center bg-black/35 pointer-events-none",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-10 h-10 text-white animate-spin" })
						}),
						playerError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute inset-0 flex flex-col items-center justify-center bg-black/80 text-white p-5 text-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-semibold max-w-xs",
								children: playerError
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setPlayerError(null);
									setIsBuffering(true);
									if (videoRef.current) {
										videoRef.current.load();
										videoRef.current.play().catch(() => {});
									}
								},
								className: "px-4 py-2 rounded-full bg-[#ec0078] text-white text-xs font-bold flex items-center gap-1.5 tap-bounce",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Retry Playback" })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3 pt-6 pb-2.5 flex flex-col gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "range",
								min: 0,
								max: durationSec || 100,
								step: .1,
								value: Math.min(currentTime, durationSec || 100),
								onChange: handleSeek,
								"aria-label": "Seek video progress",
								className: "w-full h-1.5 accent-[#ec0078] cursor-pointer rounded-lg"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-white gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: togglePlayPause,
											className: "w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center",
											"aria-label": isPlaying ? "Pause" : "Play",
											children: isPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "w-4 h-4 fill-white" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4 fill-white ml-0.5" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: toggleMute,
											className: "w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center",
											"aria-label": isMuted ? "Unmute" : "Mute",
											children: isMuted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-4 h-4" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[11px] font-semibold tabular-nums text-white/90",
											children: [
												formatSeconds(currentTime),
												" / ",
												durationSec > 0 ? formatSeconds(durationSec) : activeVideo.duration
											]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setCaptionsEnabled((p) => !p),
											"aria-label": "Toggle captions",
											title: "Toggle captions",
											className: `px-2 py-1 rounded text-[10px] font-black border ${captionsEnabled ? "bg-[#ec0078] border-[#ec0078] text-white" : "bg-white/15 border-white/20 text-white/80"}`,
											children: "CC"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setPlaybackQuality((q) => q === "auto" ? "720p" : q === "720p" ? "480p" : "auto"),
											"aria-label": "Select video quality",
											title: "Video Quality",
											className: "px-2 py-1 rounded bg-white/15 hover:bg-white/25 text-[10px] font-bold uppercase",
											children: playbackQuality
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: handleFullscreen,
											className: "w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center",
											"aria-label": "Fullscreen Landscape",
											title: "Fullscreen",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize, { className: "w-4 h-4" })
										})
									]
								})]
							})]
						})
					] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 pt-4 pb-3 space-y-3 border-b border-pink-100",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-[17px] font-bold text-slate-900 leading-snug",
							children: activeVideo.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setChannelTarget({
									uid: activeVideo.creatorUid || activeVideo.creator,
									name: activeVideo.creator,
									avatar: activeVideo.creatorAvatar
								}),
								className: "flex items-center gap-2.5 min-w-0 text-left hover:opacity-90",
								children: [activeVideo.creatorAvatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: activeVideo.creatorAvatar,
									alt: activeVideo.creator,
									className: "w-10 h-10 rounded-full object-cover ring-2 ring-pink-200 shrink-0"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-10 h-10 rounded-full bg-[#ec0078] flex items-center justify-center shrink-0 shadow-xs",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4 text-white fill-white ml-0.5" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-slate-900 truncate hover:text-[#ec0078]",
										children: activeVideo.creator
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-slate-500",
										children: [
											activeVideo.viewsLabel,
											" • ",
											activeVideo.uploadedAtLabel
										]
									})]
								})]
							}), (() => {
								const creatorKey = activeVideo.vlogRef?.uid && activeVideo.vlogRef.uid !== "system_curated" ? activeVideo.vlogRef.uid : activeVideo.creator;
								const isFollowing = followedCreators.includes(creatorKey);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => handleToggleFollow(activeVideo),
									className: `px-3.5 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 shrink-0 transition-colors tap-bounce ${isFollowing ? "bg-pink-50 text-[#ec0078] border border-pink-200" : "bg-[#ec0078] text-white shadow-xs"}`,
									children: [isFollowing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserCheck, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isFollowing ? "Following" : "Follow" })]
								});
							})()]
						}),
						activeVideo.hashtags && activeVideo.hashtags.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-1.5",
							children: activeVideo.hashtags.map((tag) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setSearchQuery(tag);
									setSearchOpen(true);
									handleBackToFeed();
								},
								className: "text-[11px] font-bold text-[#ec0078] hover:underline",
								children: tag
							}, tag))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 overflow-x-auto no-scrollbar pt-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => toggleLikeVideo(activeVideo),
									className: `px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors ${isLiked ? "bg-[#ec0078] text-white" : "bg-[#fce7f3] text-[#831843] hover:bg-[#fbcfe8]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: `w-3.5 h-3.5 ${isLiked ? "fill-white" : ""}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										isLiked ? "Liked" : "Like",
										" (",
										activeVideo.vlogRef?.likeCount ?? activeVideo.likeCount ?? 0,
										")"
									] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										setCommentsOpen((prev) => !prev);
									},
									className: `px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors ${commentsOpen ? "bg-[#ec0078] text-white" : "bg-[#fce7f3] text-[#831843] hover:bg-[#fbcfe8]"}`,
									children: [(commentsMeta?.privacy ?? activeVideo.commentPrivacy) === "private" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"Comments (",
										Math.max(videoComments.length, activeVideo.vlogRef?.commentCount ?? activeVideo.commentCount ?? 0),
										")"
									] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										const res = toggleWatchLater(activeVideo.id, currentUser?.uid);
										setWatchLaterIds(res.ids);
										showToast(res.saved ? "Added to Watch Later" : "Removed from Watch Later");
									},
									className: `px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors ${watchLaterIds.includes(activeVideo.id) ? "bg-[#ec0078] text-white" : "bg-[#fce7f3] text-[#831843] hover:bg-[#fbcfe8]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: watchLaterIds.includes(activeVideo.id) ? "Watch Later ✓" : "Watch Later" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setPlaylistSheetVideo(activeVideo),
									className: "px-3.5 py-2 rounded-full text-xs font-bold bg-[#fce7f3] text-[#831843] hover:bg-[#fbcfe8] flex items-center gap-1.5 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListVideo, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Playlist" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => handleShareVideo(activeVideo),
									className: "px-3.5 py-2 rounded-full text-xs font-bold bg-[#fce7f3] text-[#831843] hover:bg-[#fbcfe8] flex items-center gap-1.5 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Share" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										setReportingVideo(activeVideo);
									},
									className: "px-3.5 py-2 rounded-full text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 flex items-center gap-1.5 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Report" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setSafetyModalState({
										open: true,
										tab: "copyright",
										vlogId: activeVideo.vlogRef?.id || activeVideo.id,
										vlogTitle: activeVideo.title
									}),
									className: "px-3.5 py-2 rounded-full text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 flex items-center gap-1.5 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copyright, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Copyright" })]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-[11px] text-slate-500 pt-0.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Autoplay Next Video" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setAutoplayNext((p) => !p),
								className: `px-2.5 py-0.5 rounded-full font-bold ${autoplayNext ? "bg-[#ec0078] text-white" : "bg-slate-200 text-slate-600"}`,
								children: autoplayNext ? "ON" : "OFF"
							})]
						}),
						commentsOpen && (() => {
							const isOwner = Boolean(currentUser?.uid && currentUser.uid !== "guest" && activeVideo.vlogRef?.uid === currentUser.uid);
							const currentPrivacy = commentsMeta?.privacy ?? activeVideo.commentPrivacy ?? "public";
							const canView = commentsMeta ? commentsMeta.canView : currentPrivacy === "public" || isOwner;
							const canPost = commentsMeta ? commentsMeta.canPost : currentPrivacy === "public" || isOwner;
							const topLevelComments = videoComments.filter((c) => !c.parentId);
							const repliesByParent = videoComments.reduce((acc, c) => {
								if (c.parentId) {
									acc[c.parentId] = acc[c.parentId] || [];
									acc[c.parentId].push(c);
								}
								return acc;
							}, {});
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-pink-50/60 border border-pink-100 p-3.5 space-y-3",
								children: [isOwner && activeVideo.vlogRef && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 pb-2 border-b border-pink-200/70",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[11px] font-bold text-[#831843] flex items-center gap-1",
										children: [currentPrivacy === "private" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: currentPrivacy === "private" ? "Private Comments (Only You)" : "Public Comments" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: updatingCommentPrivacy,
											onClick: () => handleToggleCommentPrivacy(activeVideo, "public"),
											className: `px-2.5 py-1 rounded-lg text-[10.5px] font-bold border ${currentPrivacy === "public" ? "bg-[#ec0078] text-white border-[#ec0078]" : "bg-white text-slate-700 border-pink-200"}`,
											children: "Public"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: updatingCommentPrivacy,
											onClick: () => handleToggleCommentPrivacy(activeVideo, "private"),
											className: `px-2.5 py-1 rounded-lg text-[10.5px] font-bold border ${currentPrivacy === "private" ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-pink-200"}`,
											children: "Private"
										})]
									})]
								}), loadingComments ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-4 flex items-center justify-center gap-2 text-xs text-slate-500",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Loading comments..." })]
								}) : !canView ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-white rounded-xl border border-pink-200 p-4 text-center space-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-5 h-5 text-[#ec0078] mx-auto" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold text-slate-900",
											children: "Comments are private for this vlog."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-slate-500",
											children: "Only the vlog owner can view comments on this video."
										})
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									canPost && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
										onSubmit: (e) => handleSubmitComment(e, activeVideo),
										className: "space-y-1.5",
										children: [replyingToComment && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between text-[11px] font-bold text-[#831843] bg-white px-2.5 py-1 rounded-lg border border-pink-200",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Replying to @", replyingToComment.authorName] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setReplyingToComment(null),
												className: "text-slate-500 hover:text-rose-600",
												children: "Cancel"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "text",
												maxLength: 400,
												disabled: submittingComment,
												value: commentInput,
												onChange: (e) => setCommentInput(e.target.value),
												placeholder: "Write a kind comment (tag @name to mention)...",
												className: "flex-1 rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#ec0078]"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "submit",
												disabled: submittingComment,
												className: "px-3 py-2 rounded-xl bg-[#ec0078] text-white text-xs font-bold flex items-center gap-1 shrink-0 disabled:opacity-50",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: submittingComment ? "Posting..." : "Post" })]
											})]
										})]
									}),
									commentError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-semibold text-rose-600",
										children: commentError
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-2 max-h-60 overflow-y-auto",
										children: topLevelComments.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-500",
											children: "Be the first to leave a comment!"
										}) : topLevelComments.map((c) => {
											const canDelete = Boolean(currentUser?.uid && (c.uid === currentUser.uid || isOwner));
											const childReplies = repliesByParent[c.id] || [];
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "bg-white rounded-xl px-3 py-2 border border-pink-100/80 flex items-start gap-2.5",
													children: [c.authorPhotoURL ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
														src: c.authorPhotoURL,
														alt: c.authorName,
														className: "w-7 h-7 rounded-full object-cover shrink-0 border border-pink-200"
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "w-7 h-7 rounded-full bg-pink-100 text-[#ec0078] flex items-center justify-center text-[11px] font-black shrink-0",
														children: (c.authorName || "J").charAt(0).toUpperCase()
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex-1 min-w-0",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex items-center justify-between gap-2",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-[11px] font-extrabold text-[#831843] truncate",
																children: c.authorName
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex items-center gap-1.5 shrink-0",
																children: [
																	canPost && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																		type: "button",
																		onClick: () => {
																			setReplyingToComment(c);
																			const handle = c.authorName.replace(/\s+/g, "");
																			if (!commentInput.includes(`@${handle}`)) setCommentInput(`@${handle} `);
																		},
																		className: "text-[10.5px] font-bold text-[#ec0078] hover:underline flex items-center gap-0.5",
																		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CornerDownRight, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reply" })]
																	}),
																	canDelete && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																		type: "button",
																		onClick: () => handleDeleteComment(c, activeVideo),
																		"aria-label": "Delete comment",
																		title: "Delete comment",
																		className: "text-slate-400 hover:text-rose-600 p-0.5",
																		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
																	}),
																	currentUser?.uid !== c.uid && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																		type: "button",
																		onClick: () => handleReportComment(c, activeVideo),
																		"aria-label": "Report comment",
																		title: "Report comment",
																		className: "text-slate-400 hover:text-amber-600 p-0.5",
																		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "w-3 h-3" })
																	})
																]
															})]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-xs text-slate-700 mt-0.5 break-words",
															children: c.text
														})]
													})]
												}), childReplies.map((reply) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "ml-6 bg-white/90 rounded-xl px-3 py-2 border border-pink-100 flex items-start gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CornerDownRight, { className: "w-3.5 h-3.5 text-[#ec0078] shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex-1 min-w-0",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-[11px] font-extrabold text-[#831843]",
															children: reply.authorName
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-xs text-slate-700 break-words",
															children: reply.text
														})]
													})]
												}, reply.id))]
											}, c.id);
										})
									})
								] })]
							});
						})(),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `rounded-2xl border px-3.5 py-2.5 ${isRewardPending ? "bg-amber-50/90 border-amber-200" : "bg-pink-50/80 border-pink-100"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs font-bold mb-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: `${isRewardPending ? "text-amber-900" : "text-[#831843]"} flex items-center gap-1.5`,
									children: [isRewarded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-600" }) : isRewardPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-4 h-4 text-amber-600" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isRewarded ? `Reward Claimed (+${activeVideo.points} Pts)` : isRewardPending ? `Reward Pending Verification (+${activeVideo.points} Pts)` : `Keep watching to earn +${activeVideo.points} Pts` })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `tabular-nums ${isRewardPending ? "text-amber-700" : isRewarded ? "text-emerald-700" : "text-[#ec0078]"}`,
									children: isRewardPending ? "Pending" : `${rewardPct}%`
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `w-full h-1.5 rounded-full overflow-hidden ${isRewardPending ? "bg-amber-200/70" : "bg-pink-200/70"}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `h-full rounded-full transition-all duration-300 ${isRewarded ? "bg-emerald-500" : isRewardPending ? "bg-amber-500" : "bg-[#ec0078]"}`,
									style: { width: `${rewardPct}%` }
								})
							})]
						}),
						activeVideo.summary && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-600 leading-relaxed",
							children: activeVideo.summary
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 pt-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-extrabold text-slate-900 mb-3",
						children: "Up Next"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-4",
						children: upNextVideos.map((vid) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => handleSelectVideo(vid),
							className: "w-full flex items-start gap-3 text-left group tap-bounce",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative w-36 aspect-video rounded-xl overflow-hidden bg-slate-100 shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: vid.thumbnail,
									alt: vid.title,
									loading: "lazy",
									onError: (e) => {
										e.currentTarget.src = DEFAULT_THUMBNAIL_FALLBACK;
									},
									className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "absolute top-1.5 right-1.5 bg-black/75 text-white text-[10px] font-bold px-1.5 py-0.5 rounded tabular-nums",
									children: vid.duration
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1 pt-0.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[13.5px] font-bold text-slate-900 line-clamp-2 leading-snug",
									children: vid.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11.5px] text-slate-500 mt-1 truncate",
									children: [
										vid.creator,
										" • ",
										vid.viewsLabel
									]
								})]
							})]
						}, vid.id))
					})]
				}),
				reportingVideo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white rounded-3xl w-full max-w-md p-5 shadow-2xl space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-bold text-base text-slate-900",
									children: "Report Video"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setReportingVideo(null),
									className: "p-1.5 rounded-full hover:bg-slate-100 text-slate-500",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 line-clamp-1",
								children: reportingVideo.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-2",
								children: VLOG_REPORT_REASONS.map((reason) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setSelectedReportReason(reason),
									className: `w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors capitalize ${selectedReportReason === reason ? "border-[#ec0078] bg-pink-50 text-[#831843]" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`,
									children: reason
								}, reason))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: submittingReport,
								onClick: handleSubmitReport,
								className: "w-full py-3 rounded-full bg-[#ec0078] text-white font-bold text-sm hover:bg-[#d1006a] disabled:opacity-60",
								children: submittingReport ? "Submitting..." : "Submit Report"
							})
						]
					})
				}),
				toastMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-lg whitespace-nowrap",
					children: toastMessage
				})
			]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-white text-slate-900 pb-28 max-w-lg mx-auto w-full",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "sticky top-0 z-30 bg-white/95 backdrop-blur-md",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-4 pt-3.5 pb-2.5 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-9 h-9 rounded-[11px] bg-gradient-to-br from-[#ff1b8d] to-[#d9006c] flex items-center justify-center shadow-sm",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-[18px] h-[18px] text-white fill-white ml-0.5" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[22px] font-extrabold tracking-tight text-[#ec0078] leading-none",
								children: "JoyEarn"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 sm:gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									ref: galleryPickerInputRef,
									type: "file",
									accept: "video/mp4,video/quicktime,video/webm,video/3gpp,video/x-matroska,video/*",
									onChange: handleGalleryFileChange,
									className: "hidden",
									"aria-hidden": "true",
									tabIndex: -1
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleTopCameraClick,
									"aria-label": "Open device camera to record video",
									title: "Record Video with Camera",
									className: "animate-vlogs-float group inline-flex flex-col items-center justify-center px-2 py-1 rounded-xl bg-gradient-to-br from-[#ff1b8d] to-[#ec0078] text-white shadow-[0_3px_12px_rgba(236,0,120,0.32)] hover:shadow-[0_4px_16px_rgba(236,0,120,0.45)] hover:scale-105 active:scale-90 transition-all duration-150 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, {
										className: "w-3.5 h-3.5 text-white",
										strokeWidth: 2.3
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[9px] font-extrabold leading-none mt-0.5 tracking-tight",
										children: seniorMode ? "کیمرہ" : "Camera"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleTopGalleryClick,
									"aria-label": "Open device video gallery picker",
									title: "Select Video from Gallery",
									className: "animate-vlogs-float-delayed group inline-flex flex-col items-center justify-center px-2 py-1 rounded-xl bg-gradient-to-br from-[#fff0f7] to-[#fce7f3] text-[#ec0078] border border-pink-300/90 shadow-[0_2px_10px_rgba(236,0,120,0.16)] hover:border-[#ec0078] hover:scale-105 active:scale-90 transition-all duration-150 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Images, {
										className: "w-3.5 h-3.5 text-[#ec0078]",
										strokeWidth: 2.3
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[9px] font-extrabold leading-none mt-0.5 tracking-tight",
										children: seniorMode ? "گیلری" : "Gallery"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										setSearchOpen((prev) => {
											if (prev) setSearchQuery("");
											return !prev;
										});
									},
									"aria-label": "Search videos",
									className: `p-1.5 rounded-full transition-colors tap-bounce ${searchOpen ? "bg-pink-100 text-[#ec0078]" : "text-slate-900 hover:bg-pink-50"}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
										className: "w-[20px] h-[20px]",
										strokeWidth: 2.2
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										if (currentUser?.uid && currentUser.uid !== "guest") {
											setSocialActivityOpen(true);
											markSocialNotificationsRead();
											setSocialUnreadCount(0);
										}
										onOpenNotifications?.();
									},
									"aria-label": "Notifications",
									className: "relative p-1.5 rounded-full text-slate-900 hover:bg-pink-50 transition-colors tap-bounce",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {
										className: "w-[20px] h-[20px]",
										strokeWidth: 2.2
									}), unreadNotificationCount + socialUnreadCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "absolute top-0 right-0 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-black leading-none flex items-center justify-center border-2 border-white tabular-nums",
										children: unreadNotificationCount + socialUnreadCount > 9 ? "9+" : unreadNotificationCount + socialUnreadCount
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										onOpenProfile?.();
									},
									"aria-label": "User profile",
									className: "w-8 h-8 rounded-full overflow-hidden ring-2 ring-pink-200 bg-gradient-to-br from-pink-100 to-rose-200 flex items-center justify-center shrink-0 tap-bounce",
									children: currentUser?.photoURL ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: currentUser.photoURL,
										alt: currentUser.displayName || "Profile",
										className: "w-full h-full object-cover"
									}) : currentUser?.displayName ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-extrabold text-[#ec0078]",
										children: userInitial
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-4 h-4 text-[#ec0078]" })
								})
							]
						})]
					}),
					mediaNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mx-4 mb-2 px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: mediaNotice }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setMediaNotice(null),
							"aria-label": "Dismiss notice",
							className: "p-0.5 text-rose-500 hover:text-rose-700 shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
						})]
					}),
					searchOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "px-4 pb-2.5",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 bg-pink-50/90 border border-pink-200 rounded-full px-3.5 py-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-[#ec0078] shrink-0" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									autoFocus: true,
									value: searchQuery,
									onChange: (e) => setSearchQuery(e.target.value),
									placeholder: "Search titles, @creators, or #hashtags...",
									className: "flex-1 bg-transparent text-sm text-slate-900 placeholder:text-rose-400 focus:outline-none"
								}),
								searchQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setSearchQuery(""),
									"aria-label": "Clear search",
									className: "p-0.5 rounded-full text-rose-500 hover:bg-pink-100",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-4 pb-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar",
						children: [
							[
								{
									id: "for_you",
									label: "For You"
								},
								{
									id: "latest",
									label: "Latest"
								},
								{
									id: "trending",
									label: "Trending"
								},
								{
									id: "recommended",
									label: "Recommended"
								},
								{
									id: "following",
									label: "Following"
								}
							].map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									setDiscoveryMode(tab.id);
									setLibraryFilter("none");
								},
								className: `px-3 py-1 rounded-lg text-xs font-extrabold whitespace-nowrap shrink-0 transition-colors ${discoveryMode === tab.id && libraryFilter === "none" ? "bg-pink-100 text-[#ec0078]" : "text-slate-600 hover:text-[#ec0078]"}`,
								children: tab.label
							}, tab.id)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									setDashboardOpen(true);
								},
								className: "ml-auto px-2.5 py-1 rounded-lg bg-[#ec0078]/10 text-[#ec0078] text-xs font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Studio" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									setSafetyModalState({
										open: true,
										tab: "guidelines"
									});
								},
								className: "px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Safety" })]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-4 pb-3 pt-0.5 flex items-center gap-2 overflow-x-auto no-scrollbar",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									light();
									setCreateChoiceOpen(true);
								},
								className: "px-4 py-2 rounded-full text-[13.5px] whitespace-nowrap shrink-0 tap-bounce bg-gradient-to-r from-[#ec0078] to-pink-500 text-white font-extrabold shadow-xs inline-flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "وی لاگ بنائیں" : "Create Vlog" })]
							}),
							VLOG_FEED_CATEGORIES.map((category) => {
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										light();
										setLibraryFilter("none");
										setSelectedCategory(category);
									},
									className: `px-5 py-2 rounded-full text-[13.5px] whitespace-nowrap transition-all shrink-0 tap-bounce ${selectedCategory === category && libraryFilter === "none" ? "bg-[#ec0078] text-white font-bold shadow-xs" : "bg-[#fce7f3] text-[#831843] font-semibold hover:bg-[#fbcfe8]"}`,
									children: category
								}, category);
							}),
							[
								{
									id: "continue",
									label: "Continue Watching"
								},
								{
									id: "history",
									label: "History"
								},
								{
									id: "watch_later",
									label: "Watch Later"
								},
								{
									id: "playlists",
									label: "Playlists"
								}
							].map((lib) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									setLibraryFilter((prev) => prev === lib.id ? "none" : lib.id);
								},
								className: `px-3.5 py-2 rounded-full text-xs whitespace-nowrap shrink-0 font-bold border transition-colors ${libraryFilter === lib.id ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-pink-200 hover:bg-pink-50"}`,
								children: lib.label
							}, lib.id))
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "px-4 pt-1 space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SponsoredStoriesStrip, {
						campaigns: visibleDirectCampaigns,
						viewerUid: currentUser?.uid,
						userEmail: currentUser?.email,
						hasAdFree,
						userLanguage: seniorMode ? "Urdu" : "both",
						onHideAd: (cid) => setHiddenAdIds((prev) => prev.includes(cid) ? prev : [...prev, cid])
					}),
					loadingFeed && unifiedFeed.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-5",
						children: [
							1,
							2,
							3
						].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "animate-pulse space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-full aspect-video rounded-2xl bg-pink-50" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-10 h-10 rounded-full bg-pink-100 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 bg-pink-50 rounded w-3/4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-3 bg-slate-100 rounded w-1/2" })]
								})]
							})]
						}, n))
					}) : filteredVideos.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "py-16 text-center space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-14 h-14 rounded-full bg-pink-50 text-[#ec0078] flex items-center justify-center mx-auto",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "w-7 h-7" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-base font-bold text-slate-900",
								children: "No videos found"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 max-w-xs mx-auto",
								children: searchQuery ? `No results for "${searchQuery}". Try another keyword or clear your search.` : `No videos available in ${selectedCategory} right now.`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setSearchQuery("");
									setSelectedCategory("All");
								},
								className: "px-5 py-2 rounded-full bg-[#ec0078] text-white text-xs font-bold tap-bounce",
								children: "Show All Videos"
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [paginatedFeedVideos.map((video, idx) => {
						const isMenuOpen = openMenuVideoId === video.id;
						const isSaved = savedIds.includes(video.id);
						const isLiked = likedIds.includes(video.id);
						const likeCount = video.vlogRef?.likeCount ?? video.likeCount ?? 0;
						const commentCount = video.vlogRef?.commentCount ?? video.commentCount ?? 0;
						const isPrivateComments = (video.vlogRef?.commentPrivacy ?? video.commentPrivacy) === "private";
						const isOwner = Boolean(currentUser?.uid && currentUser.uid !== "guest" && video.vlogRef?.uid === currentUser.uid);
						const nativeSpacing = Math.max(2, adMobManager.getConfig().nativeAdEveryNItems || 4);
						const showNativeAfter = (idx + 1) % nativeSpacing === 0;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							className: "relative",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => handleSelectVideo(video),
									className: "block w-full text-left group focus:outline-none",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-100 shadow-xs",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: video.thumbnail,
												alt: video.title,
												loading: "lazy",
												onError: (e) => {
													e.currentTarget.src = DEFAULT_THUMBNAIL_FALLBACK;
												},
												className: "w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "absolute top-2.5 right-2.5 bg-black/75 backdrop-blur-xs text-white text-[11px] font-bold px-2 py-0.5 rounded-md tabular-nums",
												children: video.duration
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "absolute inset-0 flex items-center justify-center",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "w-12 h-12 rounded-full bg-black/60 backdrop-blur-xs border border-white/25 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-5 h-5 text-white fill-white ml-0.5" })
												})
											})
										]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-3 mt-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setChannelTarget({
												uid: video.creatorUid || video.creator,
												name: video.creator,
												avatar: video.creatorAvatar
											}),
											className: "w-10 h-10 rounded-full bg-[#ec0078] flex items-center justify-center shrink-0 mt-0.5 shadow-xs overflow-hidden",
											"aria-label": `View ${video.creator} channel`,
											children: video.creatorAvatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: video.creatorAvatar,
												alt: video.creator,
												className: "w-full h-full object-cover"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4 text-white fill-white ml-0.5" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex-1 min-w-0 text-left",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => handleSelectVideo(video),
													className: "block w-full text-left",
													children: (() => {
														const visibleTitle = getVisibleDisplayText(video.title);
														const visibleSummary = getVisibleDisplayText(video.summary);
														const showSummary = Boolean(visibleSummary) && visibleSummary.trim().toLowerCase() !== visibleTitle.trim().toLowerCase();
														return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [visibleTitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "block text-[15px] font-bold text-slate-900 leading-[1.3] line-clamp-2",
															children: visibleTitle
														}), showSummary && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: `block text-xs text-slate-600 line-clamp-2 leading-snug ${visibleTitle ? "mt-0.5" : ""}`,
															children: visibleSummary
														})] });
													})()
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[12px] text-slate-500 mt-1 truncate",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => setChannelTarget({
																uid: video.creatorUid || video.creator,
																name: video.creator,
																avatar: video.creatorAvatar
															}),
															className: "font-semibold text-slate-700 hover:text-[#ec0078]",
															children: video.creator
														}),
														" ",
														"• ",
														video.viewsLabel,
														" • ",
														video.uploadedAtLabel
													]
												}),
												video.hashtags && video.hashtags.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex flex-wrap gap-1.5 mt-1",
													children: video.hashtags.slice(0, 4).map((tag) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => {
															setSearchQuery(tag);
															setSearchOpen(true);
														},
														className: "text-[11px] font-bold text-[#ec0078] hover:underline",
														children: tag
													}, tag))
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: (e) => {
													e.stopPropagation();
													soundService.playClick();
													setOpenMenuVideoId(isMenuOpen ? null : video.id);
												},
												"aria-label": "Video options",
												className: "p-1.5 rounded-full text-slate-700 hover:bg-pink-50 transition-colors",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EllipsisVertical, { className: "w-5 h-5" })
											}), isMenuOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												onClick: (e) => e.stopPropagation(),
												className: "absolute right-0 top-9 z-40 w-52 bg-white rounded-2xl shadow-xl border border-pink-100 py-1.5 overflow-hidden",
												children: [
													isOwner && video.vlogRef && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => {
															setOpenMenuVideoId(null);
															handleToggleCommentPrivacy(video, isPrivateComments ? "public" : "private");
														},
														className: "w-full px-3.5 py-2.5 text-left text-xs font-semibold text-[#831843] hover:bg-pink-50 flex items-center gap-2.5",
														children: [isPrivateComments ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-4 h-4 text-[#ec0078]" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-4 h-4 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isPrivateComments ? "Make Comments Public" : "Make Comments Private" })]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => toggleSavePlaylist(video),
														className: "w-full px-3.5 py-2.5 text-left text-xs font-semibold text-slate-800 hover:bg-pink-50 flex items-center gap-2.5",
														children: [isSaved ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookmarkCheck, { className: "w-4 h-4 text-[#ec0078]" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, { className: "w-4 h-4 text-slate-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSaved ? "Saved in Playlist" : "Add to Playlist" })]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => handleShareVideo(video),
														className: "w-full px-3.5 py-2.5 text-left text-xs font-semibold text-slate-800 hover:bg-pink-50 flex items-center gap-2.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-4 h-4 text-slate-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Share" })]
													}),
													onOpenLiveCamera && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => {
															setOpenMenuVideoId(null);
															onOpenLiveCamera();
														},
														className: "w-full px-3.5 py-2.5 text-left text-xs font-semibold text-slate-800 hover:bg-pink-50 flex items-center gap-2.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-4 h-4 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Record Video (Camera)" })]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => {
															setOpenMenuVideoId(null);
															setReportingVideo(video);
														},
														className: "w-full px-3.5 py-2.5 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Report Video" })]
													})
												]
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 mt-2 pl-[52px]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => toggleLikeVideo(video),
											"aria-label": isLiked ? "Unlike vlog" : "Like vlog",
											className: `px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 transition-colors tap-bounce ${isLiked ? "bg-[#ec0078] text-white" : "bg-pink-50 text-[#831843] hover:bg-pink-100"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: `w-3.5 h-3.5 ${isLiked ? "fill-white" : ""}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "tabular-nums",
												children: likeCount
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												soundService.playClick();
												setQuickCommentsVideo(video);
											},
											"aria-label": "Open vlog comments",
											className: "px-3 py-1 rounded-full text-xs font-bold bg-pink-50 text-[#831843] hover:bg-pink-100 flex items-center gap-1.5 transition-colors tap-bounce",
											children: [isPrivateComments ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "tabular-nums",
												children: commentCount
											})]
										})]
									}), isPrivateComments && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[10.5px] font-bold text-slate-500 flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3 h-3 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isOwner ? "Comments: Private" : "Private comments" })]
									})]
								})
							]
						}), showNativeAfter && (eligibleNativeFeedAds.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DirectNativeFeedCard, {
							campaign: eligibleNativeFeedAds[(Math.floor((idx + 1) / nativeSpacing) - 1) % eligibleNativeFeedAds.length],
							viewerUid: currentUser?.uid,
							onHideAd: (cid) => setHiddenAdIds((prev) => prev.includes(cid) ? prev : [...prev, cid])
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdBannerSlot, {
							placement: "vlogs",
							variant: "native_card",
							userEmail: currentUser?.email,
							hasAdFree,
							seniorMode
						}))] }, video.id);
					}), (visibleFeedLimit < filteredVideos.length || hasMoreRemoteVlogs) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "pt-1 text-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: loadingMoreVlogs,
							onClick: handleLoadMoreFeed,
							className: "w-full py-3 rounded-2xl bg-pink-50 hover:bg-pink-100 border border-pink-200 text-[#831843] text-xs font-extrabold transition-colors tap-bounce disabled:opacity-60",
							children: loadingMoreVlogs ? "Loading more vlogs..." : "Load More Vlogs"
						})
					})] }),
					!hasAdFree && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-3xl border border-pink-200 bg-gradient-to-r from-pink-50 via-rose-50 to-amber-50 p-3.5 flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-black text-[#831843] flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "کری ایٹر سپورٹ پرک (اختیاری)" : "Optional Creator Support & Fan Boost" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-600 mt-0.5",
								children: watchPerkUnlocked ? "Fan Boost Badge unlocked for this session (Non-Cash Perk • 0 wallet pts)." : "Watch an optional short ad to unlock the Fan Boost badge (Non-cash perk, 0 wallet points)."
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								setWatchPerkModalOpen(true);
							},
							className: "shrink-0 px-3 py-2 rounded-2xl bg-[#ec0078] hover:bg-[#d1006a] text-white text-[11px] font-black shadow-xs tap-bounce",
							children: watchPerkUnlocked ? "Boost Active ✓" : "Watch Ad"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdBannerSlot, {
						placement: "vlogs",
						variant: "adaptive_banner",
						userEmail: currentUser?.email,
						hasAdFree,
						seniorMode
					})
				]
			}),
			quickCommentsVideo && (() => {
				const isOwner = Boolean(currentUser?.uid && currentUser.uid !== "guest" && quickCommentsVideo.vlogRef?.uid === currentUser.uid);
				const currentPrivacy = commentsMeta?.privacy ?? quickCommentsVideo.commentPrivacy ?? "public";
				const canView = commentsMeta ? commentsMeta.canView : currentPrivacy === "public" || isOwner;
				const canPost = commentsMeta ? commentsMeta.canPost : currentPrivacy === "public" || isOwner;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4",
					onClick: () => setQuickCommentsVideo(null),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						onClick: (e) => e.stopPropagation(),
						className: "bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-md max-h-[80vh] flex flex-col shadow-2xl border border-pink-100 overflow-hidden",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "px-4 py-3.5 border-b border-pink-100 flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
										className: "font-extrabold text-sm text-slate-900 truncate",
										children: [
											"Comments (",
											Math.max(videoComments.length, quickCommentsVideo.vlogRef?.commentCount ?? quickCommentsVideo.commentCount ?? 0),
											")"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500 truncate",
										children: quickCommentsVideo.title
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setQuickCommentsVideo(null),
									"aria-label": "Close comments",
									className: "p-1.5 rounded-full hover:bg-pink-50 text-slate-500",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
								})]
							}),
							isOwner && quickCommentsVideo.vlogRef && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "px-4 py-2.5 bg-pink-50/70 border-b border-pink-100 flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[11px] font-bold text-[#831843] flex items-center gap-1",
									children: [currentPrivacy === "private" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: currentPrivacy === "private" ? "Private Comments (Only Me)" : "Public Comments" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: updatingCommentPrivacy,
										onClick: () => handleToggleCommentPrivacy(quickCommentsVideo, "public"),
										className: `px-2.5 py-1 rounded-lg text-[10.5px] font-bold border ${currentPrivacy === "public" ? "bg-[#ec0078] text-white border-[#ec0078]" : "bg-white text-slate-700 border-pink-200"}`,
										children: "Public"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: updatingCommentPrivacy,
										onClick: () => handleToggleCommentPrivacy(quickCommentsVideo, "private"),
										className: `px-2.5 py-1 rounded-lg text-[10.5px] font-bold border ${currentPrivacy === "private" ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-pink-200"}`,
										children: "Private"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex-1 overflow-y-auto p-4 space-y-2.5",
								children: loadingComments ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-8 flex items-center justify-center gap-2 text-xs text-slate-500",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Loading comments..." })]
								}) : !canView ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-8 text-center space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-12 h-12 rounded-full bg-pink-50 text-[#ec0078] flex items-center justify-center mx-auto",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-5 h-5" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-bold text-slate-900",
											children: "Comments are private for this vlog."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-500 max-w-xs mx-auto",
											children: "The vlog owner has set comments to private."
										})
									]
								}) : videoComments.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "py-8 text-center text-xs text-slate-500",
									children: "No comments yet. Be the first to share a kind comment!"
								}) : videoComments.map((c) => {
									const canDelete = Boolean(currentUser?.uid && (c.uid === currentUser.uid || isOwner));
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-pink-50/40 rounded-2xl px-3 py-2.5 border border-pink-100 flex items-start gap-2.5",
										children: [c.authorPhotoURL ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: c.authorPhotoURL,
											alt: c.authorName,
											className: "w-8 h-8 rounded-full object-cover shrink-0 border border-pink-200"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-8 h-8 rounded-full bg-pink-100 text-[#ec0078] flex items-center justify-center text-xs font-black shrink-0",
											children: (c.authorName || "J").charAt(0).toUpperCase()
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex-1 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs font-extrabold text-[#831843] truncate",
													children: c.authorName
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5 shrink-0",
													children: [canDelete && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => handleDeleteComment(c, quickCommentsVideo),
														"aria-label": "Delete comment",
														className: "text-slate-400 hover:text-rose-600 p-0.5",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
													}), currentUser?.uid !== c.uid && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => handleReportComment(c, quickCommentsVideo),
														"aria-label": "Report comment",
														className: "text-slate-400 hover:text-amber-600 p-0.5",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "w-3.5 h-3.5" })
													})]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-slate-700 mt-0.5 break-words",
												children: c.text
											})]
										})]
									}, c.id);
								})
							}),
							canView && canPost && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								onSubmit: (e) => handleSubmitComment(e, quickCommentsVideo),
								className: "p-3 border-t border-pink-100 bg-white space-y-1.5",
								children: [commentError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] font-semibold text-rose-600 px-1",
									children: commentError
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										maxLength: 400,
										disabled: submittingComment,
										value: commentInput,
										onChange: (e) => setCommentInput(e.target.value),
										placeholder: "Write a kind comment...",
										className: "flex-1 rounded-xl border border-pink-200 bg-pink-50/40 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#ec0078]"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "submit",
										disabled: submittingComment,
										className: "px-3.5 py-2 rounded-xl bg-[#ec0078] text-white text-xs font-bold flex items-center gap-1 shrink-0 disabled:opacity-50",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: submittingComment ? "Posting..." : "Post" })]
									})]
								})]
							})
						]
					})
				});
			})(),
			reportingVideo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-3xl w-full max-w-md p-5 shadow-2xl space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-bold text-base text-slate-900",
								children: "Report Video"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setReportingVideo(null),
								className: "p-1.5 rounded-full hover:bg-slate-100 text-slate-500",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500 line-clamp-1",
							children: reportingVideo.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2",
							children: VLOG_REPORT_REASONS.map((reason) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setSelectedReportReason(reason),
								className: `w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors capitalize ${selectedReportReason === reason ? "border-[#ec0078] bg-pink-50 text-[#831843]" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`,
								children: reason
							}, reason))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: submittingReport,
							onClick: handleSubmitReport,
							className: "w-full py-3 rounded-full bg-[#ec0078] text-white font-bold text-sm hover:bg-[#d1006a] disabled:opacity-60",
							children: submittingReport ? "Submitting..." : "Submit Report"
						})
					]
				})
			}),
			toastMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-lg whitespace-nowrap",
				children: toastMessage
			}),
			createChoiceOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-[95] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-4",
				onClick: () => setCreateChoiceOpen(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					onClick: (e) => e.stopPropagation(),
					className: "w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl border border-pink-100 space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-base font-black text-slate-900",
							children: seniorMode ? "نیا وی لاگ بنائیں" : "Create Vlog"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500",
							children: seniorMode ? "کیمرہ یا گیلری منتخب کریں" : "Choose how to add your video"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setCreateChoiceOpen(false),
							"aria-label": "Close Create Vlog",
							className: "w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setCreateChoiceOpen(false);
								handleTopCameraClick();
							},
							className: "w-full p-4 rounded-2xl bg-gradient-to-r from-[#ff1b8d] to-[#ec0078] text-white font-black text-sm flex items-center gap-3.5 shadow-md tap-bounce text-left",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-6 h-6 text-white" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-black text-sm",
								children: seniorMode ? "ویڈیو ریکارڈ کریں" : "Record Video"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] font-medium text-pink-100",
								children: "Open live device camera & record now"
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setCreateChoiceOpen(false);
								handleTopGalleryClick();
							},
							className: "w-full p-4 rounded-2xl bg-pink-50 hover:bg-pink-100 border-2 border-pink-200 text-slate-900 font-black text-sm flex items-center gap-3.5 tap-bounce text-left",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-11 h-11 rounded-xl bg-[#ec0078]/10 text-[#ec0078] flex items-center justify-center shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Images, { className: "w-6 h-6" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-black text-sm text-slate-900",
								children: seniorMode ? "گیلری سے منتخب کریں" : "Choose from Gallery"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] font-medium text-slate-500",
								children: "Pick an existing video from your device"
							})] })]
						})]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GalleryUploadModal, {
				isOpen: galleryModalOpen,
				onClose: () => {
					setGalleryModalOpen(false);
					setPendingGalleryFile(null);
					setPendingDraft(null);
				},
				currentUser,
				initialFile: pendingGalleryFile,
				initialDraft: pendingDraft,
				onRequireAuth: onOpenAuth,
				onPublished: (vlog) => {
					setCommunityVlogs((prev) => [vlog, ...prev.filter((v) => v.id !== vlog.id)]);
					setLocalRefreshBump((n) => n + 1);
					showToast("Your vlog has been uploaded successfully.");
				}
			}),
			channelTarget && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreatorChannelModal, {
				isOpen: Boolean(channelTarget),
				creatorUid: channelTarget.uid,
				creatorNameFallback: channelTarget.name,
				creatorAvatarFallback: channelTarget.avatar,
				currentUser,
				onClose: () => setChannelTarget(null),
				onFollowChanged: () => setFollowedCreators(getFollowedCreators(currentUser?.uid)),
				onBlockedCreator: () => {
					setLocalRefreshBump((n) => n + 1);
					showToast("Creator blocked and hidden from feeds.");
				},
				onSelectVlog: (vlog) => {
					const matched = unifiedFeed.find((item) => item.vlogRef?.id === vlog.id);
					if (matched) handleSelectVideo(matched);
				},
				seniorMode
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreatorDashboardModal, {
				isOpen: dashboardOpen,
				onClose: () => setDashboardOpen(false),
				currentUser,
				onOpenCamera: handleTopCameraClick,
				onOpenUpload: handleTopGalleryClick,
				onResumeDraft: (draft) => {
					setPendingDraft(draft);
					setPendingGalleryFile(null);
					setGalleryModalOpen(true);
				},
				onOpenMyChannel: () => {
					if (currentUser?.uid && currentUser.uid !== "guest") setChannelTarget({
						uid: currentUser.uid,
						name: currentUser.displayName || "My Channel",
						avatar: currentUser.photoURL || void 0
					});
				},
				onOpenAppeal: (vlogId, vlogTitle) => {
					setSafetyModalState({
						open: true,
						tab: "appeals",
						vlogId,
						vlogTitle
					});
				},
				onFeedMutated: () => setLocalRefreshBump((n) => n + 1),
				onRequireAuth: onOpenAuth,
				seniorMode
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafetyModerationModal, {
				isOpen: safetyModalState.open,
				onClose: () => setSafetyModalState((s) => ({
					...s,
					open: false
				})),
				currentUser,
				initialTab: safetyModalState.tab,
				initialVlogId: safetyModalState.vlogId,
				initialVlogTitle: safetyModalState.vlogTitle,
				onUnblockedCreator: () => setLocalRefreshBump((n) => n + 1),
				onSafeModeChange: (enabled) => setSafeModeEnabled(enabled),
				onRequireAuth: onOpenAuth,
				seniorMode
			}),
			playlistSheetVideo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-[105] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-4",
				onClick: () => setPlaylistSheetVideo(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					onClick: (e) => e.stopPropagation(),
					className: "w-full max-w-sm bg-white rounded-3xl p-4 shadow-2xl border border-pink-100 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-black text-slate-900",
								children: "Save to Playlist"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setPlaylistSheetVideo(null),
								className: "p-1 rounded-full hover:bg-slate-100 text-slate-500",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-1.5 max-h-48 overflow-y-auto",
							children: customPlaylists.map((pl) => {
								const inPl = playlistService.isVideoInPlaylist(pl, playlistSheetVideo.id);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										const res = playlistService.toggleVideoInPlaylist(pl.id, playlistSheetVideo.id);
										setCustomPlaylists(res.updated);
										showToast(res.isAdded ? `Saved to ${pl.name}` : `Removed from ${pl.name}`);
									},
									className: `w-full px-3 py-2.5 rounded-xl border text-left text-xs font-bold flex items-center justify-between ${inPl ? "bg-pink-50 border-[#ec0078] text-[#831843]" : "bg-white border-slate-200 text-slate-800"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										pl.emoji,
										" ",
										pl.name
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px]",
										children: inPl ? "✓ Saved" : "Add"
									})]
								}, pl.id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: (e) => {
								e.preventDefault();
								if (!newPlaylistName.trim()) return;
								playlistService.createPlaylist(newPlaylistName, "🎬", playlistSheetVideo.id);
								setCustomPlaylists(playlistService.getPlaylists());
								setNewPlaylistName("");
								showToast("Playlist created & video saved!");
							},
							className: "flex items-center gap-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								maxLength: 40,
								value: newPlaylistName,
								onChange: (e) => setNewPlaylistName(e.target.value),
								placeholder: "New playlist name...",
								className: "flex-1 rounded-xl border border-pink-200 px-3 py-2 text-xs outline-hidden focus:border-[#ec0078]"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "submit",
								className: "px-3 py-2 rounded-xl bg-[#ec0078] text-white text-xs font-black flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Create" })]
							})]
						})
					]
				})
			}),
			socialActivityOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-[105] bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-4",
				onClick: () => setSocialActivityOpen(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					onClick: (e) => e.stopPropagation(),
					className: "w-full max-w-md bg-white rounded-3xl p-4 shadow-2xl border border-pink-100 max-h-[75vh] flex flex-col space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between border-b border-pink-100 pb-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-black text-slate-900",
							children: "Creator & Video Activity"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSocialActivityOpen(false),
							className: "p-1.5 rounded-full hover:bg-pink-50 text-slate-500",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 overflow-y-auto space-y-2",
						children: socialNotifications.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "py-8 text-center text-xs text-slate-500",
							children: "No new comments, replies, mentions, or follower notifications yet."
						}) : socialNotifications.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 rounded-2xl border border-pink-100 bg-pink-50/40 space-y-0.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-extrabold text-[#831843]",
									children: n.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-700",
									children: n.message
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-slate-400",
									children: new Date(n.createdAt).toLocaleString()
								})
							]
						}, n.id))
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdMobRewardedModal, {
				isOpen: watchPerkModalOpen,
				onClose: () => setWatchPerkModalOpen(false),
				onRewardEarned: (_pts, verified) => {
					if (verified?.sdkVerified && verified.adStatus === "reward_earned") onVerifiedRewardedAd?.(verified);
					setWatchPerkUnlocked(true);
					setWatchPerkModalOpen(false);
					showToast(seniorMode ? "فین بوسٹ پرک فعال ہو گیا! (غیر نقدی)" : "Fan Boost Creator Perk unlocked for this session!");
				},
				baseRewardPoints: 0,
				perkLabel: seniorMode ? "فین بوسٹ بیج (غیر نقدی پرک)" : "Fan Boost Creator Badge (Non-Cash Perk)",
				format: "rewarded",
				placement: "watch_feed_perk",
				userUid: isLegacyLocalProfileUid(currentUser?.uid) ? void 0 : currentUser?.uid,
				seniorMode
			})
		]
	});
};
// src/components/ReelsViewer.tsx
var ReelsViewer = ({ reels, currentUser, seniorMode = false, initialReelId = null, hasAdFree = false, onReportVlog, onBlockCreator, onCreateReel, onOpenCamera, onOpenAuth, onOpenAdvertiserPortal, onEarnPoints }) => {
	const { light, success, warning } = useHaptics();
	const uid = currentUser?.uid || null;
	const [reelFilter, setReelFilter] = (0, import_react.useState)("all");
	const [activeIndex, setActiveIndex] = (0, import_react.useState)(0);
	const [directCampaigns, setDirectCampaigns] = (0, import_react.useState)([]);
	const [hiddenAdIds, setHiddenAdIds] = (0, import_react.useState)([]);
	const [autoplayFallbackMuted, setAutoplayFallbackMuted] = (0, import_react.useState)(false);
	const [pausedMap, setPausedMap] = (0, import_react.useState)({});
	const [expandedDescMap, setExpandedDescMap] = (0, import_react.useState)({});
	const [nativeUrlMap, setNativeUrlMap] = (0, import_react.useState)({});
	const [videoProgressMap, setVideoProgressMap] = (0, import_react.useState)({});
	const [failedEmbedMap, setFailedEmbedMap] = (0, import_react.useState)({});
	const [errorReelIds, setErrorReelIds] = (0, import_react.useState)({});
	const [documentHidden, setDocumentHidden] = (0, import_react.useState)(typeof document !== "undefined" ? document.visibilityState === "hidden" : false);
	const [likedIds, setLikedIds] = (0, import_react.useState)([]);
	const [likeCounts, setLikeCounts] = (0, import_react.useState)({});
	const [savedIds, setSavedIds] = (0, import_react.useState)(() => getSavedReelIds(uid));
	const [rewardedTodayIds, setRewardedTodayIds] = (0, import_react.useState)(() => getReelsRewardedToday(uid));
	const [followedCreators, setFollowedCreators] = (0, import_react.useState)(() => getFollowedCreators(uid));
	const [commentReel, setCommentReel] = (0, import_react.useState)(null);
	const [commentsList, setCommentsList] = (0, import_react.useState)([]);
	const [commentsMeta, setCommentsMeta] = (0, import_react.useState)(null);
	const [loadingComments, setLoadingComments] = (0, import_react.useState)(false);
	const [submittingComment, setSubmittingComment] = (0, import_react.useState)(false);
	const [updatingCommentPrivacy, setUpdatingCommentPrivacy] = (0, import_react.useState)(false);
	const [commentCountMap, setCommentCountMap] = (0, import_react.useState)({});
	const [commentPrivacyMap, setCommentPrivacyMap] = (0, import_react.useState)({});
	const [commentInput, setCommentInput] = (0, import_react.useState)("");
	const [commentError, setCommentError] = (0, import_react.useState)(null);
	const [doubleTapHeartId, setDoubleTapHeartId] = (0, import_react.useState)(null);
	const [tapPlayFeedbackId, setTapPlayFeedbackId] = (0, import_react.useState)(null);
	const [toastMessage, setToastMessage] = (0, import_react.useState)(null);
	const [watchSecondsOnActive, setWatchSecondsOnActive] = (0, import_react.useState)(0);
	const containerRef = (0, import_react.useRef)(null);
	const slideRefs = (0, import_react.useRef)([]);
	const videoRefs = (0, import_react.useRef)({});
	const lastTapRef = (0, import_react.useRef)(null);
	const likingIdsRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const audioTrackMapRef = (0, import_react.useRef)({});
	const userGestureUnlockedRef = (0, import_react.useRef)(hasAudioGestureUnlocked());
	(0, import_react.useEffect)(() => {
		let active = true;
		const localSaved = getSavedReelIds(uid);
		setLikedIds([]);
		setSavedIds(localSaved);
		setRewardedTodayIds(getReelsRewardedToday(uid));
		setFollowedCreators(getFollowedCreators(uid));
		if (uid && uid !== "guest") syncSavedItemsFromServer("saved", uid, localSaved).then((synced) => {
			if (active) setSavedIds(synced);
		});
		return () => {
			active = false;
		};
	}, [uid]);
	(0, import_react.useEffect)(() => {
		const nextCounts = {};
		const nextCommentCounts = {};
		const nextPrivacy = {};
		reels.forEach((r) => {
			nextCounts[r.id] = Math.max(0, Number(r.likeCount || 0));
			nextCommentCounts[r.id] = Math.max(0, Number(r.commentCount || 0));
			nextPrivacy[r.id] = r.commentPrivacy === "private" ? "private" : "public";
		});
		setLikeCounts(nextCounts);
		setCommentCountMap((prev) => ({
			...nextCommentCounts,
			...prev
		}));
		setCommentPrivacyMap((prev) => ({
			...nextPrivacy,
			...prev
		}));
	}, [reels]);
	(0, import_react.useEffect)(() => {
		let active = true;
		Promise.all([loadActiveDirectCampaigns(), syncFrequencyConfigFromServer()]).then(([campaigns]) => {
			if (active) setDirectCampaigns(campaigns);
		});
		return () => {
			active = false;
		};
	}, []);
	const visibleReels = (0, import_react.useMemo)(() => {
		const valid = filterValidFeedVideos(reels, {
			requireDirectStream: false,
			failedIds: errorReelIds
		});
		if (reelFilter === "saved") return valid.filter((r) => savedIds.includes(r.id));
		return valid;
	}, [
		reels,
		reelFilter,
		savedIds,
		errorReelIds
	]);
	const reelSlots = (0, import_react.useMemo)(() => {
		if (reelFilter === "saved") return visibleReels.map((item, organicIndex) => ({
			kind: "organic",
			key: `org_${item.id}`,
			item,
			organicIndex
		}));
		const visibleCampaigns = directCampaigns.filter((c) => !hiddenAdIds.includes(c.id));
		return buildReelsFeedWithSponsoredSlots(visibleReels, visibleCampaigns, {
			userEmail: currentUser?.email,
			hasAdFree,
			userLanguage: seniorMode ? "Urdu" : "both"
		});
	}, [
		visibleReels,
		reelFilter,
		directCampaigns,
		hiddenAdIds,
		currentUser?.email,
		hasAdFree,
		seniorMode
	]);
	(0, import_react.useEffect)(() => {
		if (reelSlots.length > 0 && activeIndex >= reelSlots.length) setActiveIndex(Math.max(0, reelSlots.length - 1));
	}, [reelSlots.length, activeIndex]);
	(0, import_react.useEffect)(() => {
		if (!initialReelId || reelSlots.length === 0) return;
		const idx = reelSlots.findIndex((s) => s.kind === "organic" && s.item.id === initialReelId);
		if (idx >= 0) {
			setActiveIndex(idx);
			setTimeout(() => {
				slideRefs.current[idx]?.scrollIntoView({ behavior: "instant" });
			}, 40);
		}
	}, [initialReelId, reelSlots]);
	const activeSlot = reelSlots[activeIndex] || null;
	const activeReel = activeSlot?.kind === "organic" ? activeSlot.item : null;
	(0, import_react.useEffect)(() => {
		[
			activeIndex - 1,
			activeIndex,
			activeIndex + 1
		].filter((i) => i >= 0 && i < reelSlots.length).forEach((i) => {
			const slot = reelSlots[i];
			if (!slot || slot.kind !== "organic") return;
			const reel = slot.item;
			if ((reel.videoType === "upload" || reel.videoType === "recorded" || Boolean(reel.nativeMediaId) || !reel.videoId) && !nativeUrlMap[reel.id]) {
				if (isValidPlayableMediaUrl(reel.videoUrl)) {
					setNativeUrlMap((prev) => ({
						...prev,
						[reel.id]: reel.videoUrl.trim()
					}));
					return;
				}
				getPlayableVlogUrl(reel).then((url) => {
					if (isValidPlayableMediaUrl(url)) setNativeUrlMap((prev) => prev[reel.id] ? prev : {
						...prev,
						[reel.id]: url
					});
					else if (!reel.videoId) setErrorReelIds((prev) => ({
						...prev,
						[reel.id]: true
					}));
				});
			}
		});
	}, [
		activeIndex,
		reelSlots,
		nativeUrlMap
	]);
	(0, import_react.useEffect)(() => {
		const root = containerRef.current;
		if (!root || reelSlots.length === 0) return;
		const observer = new IntersectionObserver((entries) => {
			entries.forEach((entry) => {
				if (entry.isIntersecting && entry.intersectionRatio >= .65) {
					const idxAttr = entry.target.getAttribute("data-reel-index");
					if (idxAttr !== null) {
						const idx = parseInt(idxAttr, 10);
						if (!Number.isNaN(idx)) setActiveIndex(idx);
					}
				}
			});
		}, {
			root,
			threshold: .65
		});
		slideRefs.current.forEach((el) => {
			if (el) observer.observe(el);
		});
		return () => observer.disconnect();
	}, [reelSlots]);
	(0, import_react.useEffect)(() => {
		reelSlots.forEach((slot, idx) => {
			if (slot.kind !== "organic") return;
			const reel = slot.item;
			const vid = videoRefs.current[reel.id];
			if (!vid) return;
			if (idx === activeIndex && !pausedMap[reel.id] && !commentReel && !documentHidden) {
				if (hasAudioGestureUnlocked()) userGestureUnlockedRef.current = true;
				vid.muted = autoplayFallbackMuted && !userGestureUnlockedRef.current;
				vid.volume = 1;
				vid.play().catch(() => {
					if (!vid.muted) {
						vid.muted = true;
						setAutoplayFallbackMuted(true);
						vid.play().catch(() => {});
					}
				});
			} else try {
				vid.muted = true;
				if (!vid.paused) vid.pause();
			} catch {}
		});
	}, [
		activeIndex,
		pausedMap,
		autoplayFallbackMuted,
		reelSlots,
		commentReel,
		documentHidden
	]);
	(0, import_react.useEffect)(() => {
		const onVisChange = () => {
			const hidden = document.visibilityState === "hidden";
			setDocumentHidden(hidden);
			if (hidden) Object.values(videoRefs.current).forEach((vid) => {
				if (vid) try {
					vid.muted = true;
					if (!vid.paused) vid.pause();
				} catch {}
			});
		};
		const onUnlock = () => {
			markAudioGestureUnlocked();
			userGestureUnlockedRef.current = true;
			setAutoplayFallbackMuted(false);
		};
		document.addEventListener("visibilitychange", onVisChange);
		window.addEventListener("pointerdown", onUnlock, { passive: true });
		window.addEventListener("keydown", onUnlock, { passive: true });
		const videosMap = videoRefs.current;
		return () => {
			document.removeEventListener("visibilitychange", onVisChange);
			window.removeEventListener("pointerdown", onUnlock);
			window.removeEventListener("keydown", onUnlock);
			Object.values(videosMap).forEach((vid) => {
				if (vid) try {
					vid.pause();
					vid.muted = true;
					vid.removeAttribute("src");
					vid.load();
				} catch {}
			});
		};
	}, []);
	(0, import_react.useEffect)(() => {
		setWatchSecondsOnActive(0);
		if (!activeReel || pausedMap[activeReel.id] || commentReel || documentHidden) return;
		trackVideoViewStart(activeReel.id, uid);
		if (rewardedTodayIds.includes(activeReel.id)) return;
		if (rewardedTodayIds.length >= 5) return;
		const interval = window.setInterval(() => {
			setWatchSecondsOnActive((prev) => {
				const next = prev + 1;
				if (next >= 5) {
					window.clearInterval(interval);
					if (recordReelWatchReward(activeReel.id, uid).awarded) {
						setRewardedTodayIds((curr) => curr.includes(activeReel.id) ? curr : [...curr, activeReel.id]);
						onEarnPoints?.(5, `Watched Reel: ${activeReel.title}`);
						showToast(seniorMode ? `+5 ایکٹیویٹی XP ملے!` : `+5 Activity XP earned!`);
					}
				}
				return next;
			});
		}, 1e3);
		return () => window.clearInterval(interval);
	}, [
		activeReel?.id,
		pausedMap,
		commentReel,
		rewardedTodayIds,
		uid
	]);
	const showToast = (msg) => {
		setToastMessage(msg);
		window.setTimeout(() => {
			setToastMessage((curr) => curr === msg ? null : curr);
		}, 2400);
	};
	const scrollToIndex = (targetIdx) => {
		const clamped = Math.max(0, Math.min(reelSlots.length - 1, targetIdx));
		soundService.playClick();
		slideRefs.current[clamped]?.scrollIntoView({ behavior: "smooth" });
		setActiveIndex(clamped);
	};
	(0, import_react.useEffect)(() => {
		let active = true;
		if (visibleReels.length > 0) fetchVlogLikeCounts(visibleReels.map((r) => r.id), uid).then(({ likedIds: serverLiked, counts }) => {
			if (!active) return;
			if (uid && uid !== "guest") setLikedIds(Array.from(serverLiked));
			else setLikedIds([]);
			if (Object.keys(counts).length > 0) setLikeCounts((prev) => ({
				...prev,
				...counts
			}));
		});
		return () => {
			active = false;
		};
	}, [uid, visibleReels]);
	const handleToggleLike = async (reel) => {
		if (likingIdsRef.current.has(reel.id)) return;
		light();
		const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, "like videos");
		if (!authCheck.ok || !authCheck.user) {
			showToast(authCheck.error || "Please sign in to like posts.");
			onOpenAuth?.();
			return;
		}
		likingIdsRef.current.add(reel.id);
		try {
			const cloudRes = await toggleVlogLike(reel.id, authCheck.user.uid);
			if (!cloudRes.error) {
				setLikedIds((prev) => cloudRes.liked ? Array.from(/* @__PURE__ */ new Set([...prev, reel.id])) : prev.filter((id) => id !== reel.id));
				setLikeCounts((prev) => ({
					...prev,
					[reel.id]: cloudRes.likeCount
				}));
			} else showToast(cloudRes.error);
		} finally {
			likingIdsRef.current.delete(reel.id);
		}
	};
	const handleToggleSave = (reel) => {
		soundService.playClick();
		const saved = toggleReelSave(reel.id, uid);
		setSavedIds((prev) => saved ? Array.from(/* @__PURE__ */ new Set([...prev, reel.id])) : prev.filter((id) => id !== reel.id));
		showToast(saved ? seniorMode ? "ریل محفوظ ہوگئی" : "Saved to your Reels" : seniorMode ? "محفوظ فہرست سے ہٹایا گیا" : "Removed from Saved Reels");
		if (uid && uid !== "guest") toggleSavedItemOnServer(reel.id, "saved", saved, uid).then((res) => {
			if (res?.savedIds) setSavedIds(res.savedIds);
		});
	};
	const handleShareReel = async (reel) => {
		soundService.playClick();
		const shareText = `Watch "${reel.title}" by ${reel.creatorName} on JoyEarn Reels!`;
		const shareUrl = reel.videoId ? `https://youtu.be/${reel.videoId}` : typeof window !== "undefined" ? window.location.href : "";
		if (typeof navigator !== "undefined" && navigator.share) try {
			await navigator.share({
				title: reel.title,
				text: shareText,
				url: shareUrl
			});
			return;
		} catch {}
		try {
			await navigator.clipboard.writeText(`${shareText} ${shareUrl}`.trim());
			showToast(seniorMode ? "لنک کاپی ہوگیا!" : "Reel link copied to clipboard!");
		} catch {
			showToast(seniorMode ? "شیئر کے لیے تیار" : "Ready to share!");
		}
	};
	const handleVideoSurfaceTap = (reel) => {
		userGestureUnlockedRef.current = true;
		setAutoplayFallbackMuted(false);
		const activeVid = videoRefs.current[reel.id];
		if (activeVid && activeVid.muted) {
			activeVid.muted = false;
			activeVid.volume = 1;
		}
		const now = Date.now();
		const prevTap = lastTapRef.current;
		if (prevTap && prevTap.id === reel.id && now - prevTap.time < 280) {
			lastTapRef.current = null;
			if (!likedIds.includes(reel.id)) handleToggleLike(reel);
			else light();
			setDoubleTapHeartId(reel.id);
			window.setTimeout(() => {
				setDoubleTapHeartId((curr) => curr === reel.id ? null : curr);
			}, 650);
			return;
		}
		lastTapRef.current = {
			id: reel.id,
			time: now
		};
		setPausedMap((prev) => ({
			...prev,
			[reel.id]: !prev[reel.id]
		}));
		setTapPlayFeedbackId(reel.id);
		window.setTimeout(() => {
			setTapPlayFeedbackId((curr) => curr === reel.id ? null : curr);
		}, 550);
	};
	const openCommentsForReel = async (reel) => {
		soundService.playClick();
		setCommentError(null);
		setCommentInput("");
		setCommentsList([]);
		setCommentsMeta(null);
		setCommentReel(reel);
		setLoadingComments(true);
		try {
			const res = await getVlogComments(reel.id, uid, reel);
			setCommentsMeta(res);
			setCommentsList(res.comments);
			setCommentPrivacyMap((prev) => ({
				...prev,
				[reel.id]: res.privacy
			}));
			setCommentCountMap((prev) => ({
				...prev,
				[reel.id]: res.totalCount
			}));
		} finally {
			setLoadingComments(false);
		}
	};
	const handleSubmitComment = async (e) => {
		e.preventDefault();
		if (!commentReel || submittingComment) return;
		const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, "post a comment");
		if (!authCheck.ok || !authCheck.user) {
			setCommentError(authCheck.error || "Please sign in to your JoyEarn account to post a comment.");
			onOpenAuth?.();
			return;
		}
		setSubmittingComment(true);
		setCommentError(null);
		try {
			const res = await addVlogComment({
				vlogId: commentReel.id,
				uid: authCheck.user.uid,
				authorName: currentUser?.displayName || authCheck.user.displayName || "Community Learner",
				authorPhotoURL: currentUser?.photoURL || authCheck.user.photoURL || "",
				text: commentInput,
				vlogHint: commentReel
			});
			if (!res.success || !res.comment) {
				warning();
				setCommentError(res.error || "Could not post comment.");
				return;
			}
			success();
			setCommentInput("");
			if (typeof res.commentCount === "number") {
				const nextCount = res.commentCount;
				setCommentsMeta((prev) => prev ? {
					...prev,
					totalCount: nextCount
				} : prev);
				setCommentCountMap((prev) => ({
					...prev,
					[commentReel.id]: nextCount
				}));
			}
			setCommentsList((prev) => [res.comment, ...prev]);
		} finally {
			setSubmittingComment(false);
		}
	};
	const handleDeleteReelComment = async (comment) => {
		if (!commentReel) return;
		const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, "delete comments");
		if (!authCheck.ok || !authCheck.user) return;
		soundService.playClick();
		const res = await deleteVlogComment({
			vlogId: commentReel.id,
			commentId: comment.id,
			requesterUid: authCheck.user.uid
		});
		if (!res.success) {
			warning();
			setCommentError(res.error || "Could not delete comment.");
			return;
		}
		setCommentsList((prev) => prev.filter((c) => c.id !== comment.id));
		if (typeof res.commentCount === "number") {
			const nextCount = res.commentCount;
			setCommentsMeta((prev) => prev ? {
				...prev,
				totalCount: nextCount
			} : prev);
			setCommentCountMap((prev) => ({
				...prev,
				[commentReel.id]: nextCount
			}));
		}
		showToast("Comment deleted.");
	};
	const handleReportReelComment = async (comment) => {
		if (!commentReel) return;
		const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, "report comments");
		if (!authCheck.ok || !authCheck.user) {
			onOpenAuth?.();
			return;
		}
		soundService.playClick();
		if ((await reportVlogComment({
			vlogId: commentReel.id,
			commentId: comment.id,
			reporterUid: authCheck.user.uid,
			reason: "offensive language"
		})).autoHidden) {
			setCommentsList((prev) => prev.filter((c) => c.id !== comment.id));
			showToast("Comment hidden after multiple reports.");
		} else showToast("Comment reported for review.");
	};
	const handleToggleReelCommentPrivacy = async (nextPrivacy) => {
		if (!commentReel || updatingCommentPrivacy) return;
		const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, "update comment privacy");
		if (!authCheck.ok || !authCheck.user) return;
		if (commentReel.uid !== authCheck.user.uid) return;
		soundService.playClick();
		setUpdatingCommentPrivacy(true);
		try {
			const res = await updateVlogCommentPrivacy({
				vlogId: commentReel.id,
				ownerUid: authCheck.user.uid,
				commentPrivacy: nextPrivacy
			});
			if (!res.success) {
				warning();
				setCommentError(res.error || "Could not update comment privacy.");
				return;
			}
			success();
			setCommentReel((curr) => curr ? {
				...curr,
				commentPrivacy: nextPrivacy
			} : curr);
			setCommentPrivacyMap((prev) => ({
				...prev,
				[commentReel.id]: nextPrivacy
			}));
			setCommentsMeta((prev) => prev ? {
				...prev,
				privacy: nextPrivacy
			} : prev);
			showToast(nextPrivacy === "private" ? "Comments set to Private (Reel stays Public)." : "Comments set to Public.");
		} finally {
			setUpdatingCommentPrivacy(false);
		}
	};
	const formatSeconds = (secs) => {
		if (!Number.isFinite(secs) || secs < 0) return "0:00";
		const m = Math.floor(secs / 60);
		const s = Math.floor(secs % 60);
		return `${m}:${s < 10 ? "0" : ""}${s}`;
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative w-full h-[calc(100vh-225px)] min-h-[490px] max-h-[700px] bg-black rounded-3xl overflow-hidden border border-slate-800 shadow-2xl select-none",
		tabIndex: 0,
		onKeyDown: (e) => {
			if (e.key === "ArrowDown") {
				e.preventDefault();
				scrollToIndex(activeIndex + 1);
			} else if (e.key === "ArrowUp") {
				e.preventDefault();
				scrollToIndex(activeIndex - 1);
			}
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute top-0 left-0 right-0 z-30 p-3 bg-gradient-to-b from-black/80 via-black/40 to-transparent flex items-center justify-between gap-2 pointer-events-none",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1 p-1 rounded-xl bg-black/55 backdrop-blur-md border border-white/10 pointer-events-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							soundService.playClick();
							setReelFilter("all");
						},
						className: `px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors min-h-[34px] ${reelFilter === "all" ? "bg-rose-600 text-white" : "text-slate-300 hover:text-white"}`,
						children: [
							seniorMode ? "تمام ریلز" : "All Reels",
							" (",
							reels.length,
							")"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							soundService.playClick();
							setReelFilter("saved");
						},
						className: `px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors min-h-[34px] ${reelFilter === "saved" ? "bg-amber-500 text-slate-950" : "text-slate-300 hover:text-white"}`,
						children: [
							seniorMode ? "محفوظ" : "Saved",
							" (",
							savedIds.filter((id) => reels.some((r) => r.id === id)).length,
							")"
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 pointer-events-auto shrink-0",
					children: [onOpenCamera && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							soundService.playClick();
							onOpenCamera();
						},
						className: "min-h-[36px] min-w-[36px] px-2.5 py-1.5 rounded-xl bg-black/60 hover:bg-black/80 text-white border border-white/15 flex items-center justify-center gap-1 text-xs font-bold whitespace-nowrap transition-colors",
						title: "Record a 60s Reel with Camera Studio",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-3.5 h-3.5 text-rose-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden sm:inline",
							children: seniorMode ? "کیمرہ" : "Record"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							soundService.playClick();
							onCreateReel();
						},
						className: "min-h-[36px] px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white flex items-center gap-1 text-xs font-bold whitespace-nowrap shadow-md transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "ریل بنائیں" : "Post Reel" })]
					})]
				})]
			}),
			toastMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute top-16 left-1/2 -translate-x-1/2 z-40 px-3.5 py-2 rounded-xl bg-slate-950/95 border border-emerald-500/40 text-emerald-300 text-xs font-bold shadow-xl flex items-center gap-1.5 whitespace-nowrap animate-fadeIn",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: toastMessage })]
			}),
			visibleReels.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "h-full w-full flex flex-col items-center justify-center text-center p-6 space-y-4 bg-slate-950",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-16 h-16 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-3xl",
						children: "🎞️"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5 max-w-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-base font-black text-white",
							children: reelFilter === "saved" ? seniorMode ? "کوئی محفوظ ریل نہیں" : "No Saved Reels Yet" : seniorMode ? "ابھی کوئی ریل موجود نہیں" : "No Community Reels Yet"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-400 leading-relaxed",
							children: reelFilter === "saved" ? "Tap the Bookmark button while watching any Reel to save it for quick offline access." : "Be the first creator to record a 60-second Reel or upload a short clip!"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap items-center justify-center gap-2",
						children: reelFilter === "saved" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setReelFilter("all"),
							className: "px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold",
							children: "Browse All Reels"
						}) : Object.keys(errorReelIds).length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setErrorReelIds({}),
							className: "px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold",
							children: "Retry Filtered Reels"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onCreateReel,
							className: "px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Create First Reel" })]
						})
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: containerRef,
				className: "h-full w-full overflow-y-auto snap-y snap-mandatory scroll-smooth scrollbar-none",
				children: reelSlots.map((slot, idx) => {
					if (slot.kind === "sponsored") {
						const isSponsoredActive = idx === activeIndex && !commentReel && !documentHidden;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							"data-reel-index": idx,
							ref: (el) => {
								slideRefs.current[idx] = el;
							},
							className: "relative w-full h-full min-h-[490px] snap-start snap-always bg-slate-950 flex items-center justify-center overflow-hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SponsoredReelSlide, {
								campaign: slot.campaign,
								isActive: isSponsoredActive,
								isMuted: autoplayFallbackMuted && !userGestureUnlockedRef.current,
								onToggleMute: () => {
									userGestureUnlockedRef.current = true;
									setAutoplayFallbackMuted((prev) => !prev);
								},
								viewerUid: currentUser?.uid,
								onHideAd: (cid) => {
									setHiddenAdIds((prev) => prev.includes(cid) ? prev : [...prev, cid]);
									showToast(seniorMode ? "اسپانسرڈ ریل چھپائی گئی" : "Sponsored reel hidden.");
								},
								onOpenAdvertiserPortal
							})
						}, slot.key);
					}
					const reel = slot.item;
					const isActive = idx === activeIndex;
					const isNear = Math.abs(idx - activeIndex) <= 1;
					const isLiked = likedIds.includes(reel.id);
					const isSaved = savedIds.includes(reel.id);
					const isPaused = Boolean(pausedMap[reel.id]);
					const isNative = reel.videoType === "upload" || reel.videoType === "recorded" || Boolean(reel.nativeMediaId) || !reel.videoId;
					const nativeSrc = nativeUrlMap[reel.id] || reel.videoUrl;
					const progress = videoProgressMap[reel.id];
					const progressPct = progress && progress.duration > 0 ? Math.min(100, progress.current / progress.duration * 100) : 0;
					const totalLikes = likeCounts[reel.id] ?? (reel.likeCount || 0);
					const commentCount = commentCountMap[reel.id] ?? reel.commentCount ?? 0;
					const isPrivateComments = (commentPrivacyMap[reel.id] ?? reel.commentPrivacy) === "private";
					const isRewarded = rewardedTodayIds.includes(reel.id);
					const canEarnReward = !isRewarded && rewardedTodayIds.length < 5;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						"data-reel-index": idx,
						ref: (el) => {
							slideRefs.current[idx] = el;
						},
						className: "relative w-full h-full min-h-[490px] snap-start snap-always bg-slate-950 flex items-center justify-center overflow-hidden",
						children: [
							reel.thumbnail && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: reel.thumbnail,
								alt: "",
								"aria-hidden": "true",
								className: "absolute inset-0 w-full h-full object-cover opacity-25 blur-2xl scale-110 pointer-events-none"
							}),
							isNative && nativeSrc && isNear ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
								ref: (el) => {
									videoRefs.current[reel.id] = el;
								},
								src: nativeSrc,
								poster: reel.thumbnail,
								playsInline: true,
								loop: true,
								muted: autoplayFallbackMuted && !userGestureUnlockedRef.current,
								preload: resolveVideoPlaybackPolicy(getDataSaverPreferences(), getNetworkProfile(), "direct_file").preloadMode === "none" ? "none" : isNear ? "metadata" : "none",
								onClick: () => handleVideoSurfaceTap(reel),
								onLoadedMetadata: (e) => {
									const detected = detectVideoHasAudio(e.currentTarget);
									if (detected !== null) audioTrackMapRef.current[reel.id] = detected ? "has_audio" : "silent";
								},
								onError: () => {
									setErrorReelIds((prev) => ({
										...prev,
										[reel.id]: true
									}));
								},
								onTimeUpdate: (e) => {
									const vid = e.currentTarget;
									const detected = detectVideoHasAudio(vid);
									if (detected !== null) audioTrackMapRef.current[reel.id] = detected ? "has_audio" : "silent";
									setVideoProgressMap((prev) => ({
										...prev,
										[reel.id]: {
											current: vid.currentTime || 0,
											duration: vid.duration || 0
										}
									}));
								},
								className: "relative z-10 w-full h-full object-contain bg-black cursor-pointer"
							}) : reel.videoId && isNear && !failedEmbedMap[reel.id] ? (() => {
								const reelYtPolicy = resolveVideoPlaybackPolicy(getDataSaverPreferences(), getNetworkProfile(), "youtube");
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "relative z-10 w-full h-full flex items-center justify-center bg-black",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
										src: buildYouTubeEmbedUrl(reel.videoId, {
											...reelYtPolicy,
											shouldAutoplay: reelYtPolicy.shouldAutoplay && isActive && !isPaused
										}, {
											mute: autoplayFallbackMuted && !userGestureUnlockedRef.current,
											loop: true
										}),
										title: reel.title,
										className: "w-full h-full border-0",
										allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
										allowFullScreen: true,
										onError: () => setFailedEmbedMap((prev) => ({
											...prev,
											[reel.id]: true
										}))
									})
								});
							})() : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								onClick: () => handleVideoSurfaceTap(reel),
								className: "relative z-10 w-full h-full flex items-center justify-center bg-slate-950 cursor-pointer",
								children: [reel.thumbnail ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: reel.thumbnail,
									alt: reel.title,
									className: "w-full h-full object-cover"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-center p-6 space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-10 h-10 text-rose-400 mx-auto" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-300 font-semibold",
										children: reel.title
									})]
								}), reel.videoId && failedEmbedMap[reel.id] && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: `https://www.youtube.com/watch?v=${reel.videoId}`,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "absolute z-20 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Video on YouTube" })]
								})]
							}),
							doubleTapHeartId === reel.id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute inset-0 z-25 flex items-center justify-center pointer-events-none animate-ping",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: "w-20 h-20 text-rose-500 fill-rose-500 drop-shadow-2xl" })
							}),
							isNative && (tapPlayFeedbackId === reel.id || isPaused) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => handleVideoSurfaceTap(reel),
								className: "absolute inset-0 z-20 flex items-center justify-center bg-black/20 transition-opacity",
								"aria-label": isPaused ? "Play reel" : "Pause reel",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-14 h-14 rounded-full bg-black/65 backdrop-blur-sm border border-white/20 text-white flex items-center justify-center",
									children: isPaused ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-6 h-6 fill-current ml-0.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "w-6 h-6" })
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute bottom-0 left-0 right-0 z-20 p-4 pr-16 bg-gradient-to-t from-black/90 via-black/55 to-transparent pointer-events-none",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2 pointer-events-auto",
									children: [
										(canEarnReward || isRewarded) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-300 tabular-nums",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-amber-400" }),
												isRewarded ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"+",
													5,
													" JP Claimed"
												] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"Watch ",
													Math.max(0, 5 - watchSecondsOnActive),
													"s for +",
													5,
													" JP"
												] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-slate-400",
													children: "·"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-slate-300",
													children: [
														rewardedTodayIds.length,
														"/",
														5,
														" today"
													]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2.5",
											children: [
												reel.creatorPhotoURL ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													src: reel.creatorPhotoURL,
													alt: reel.creatorName,
													className: "w-9 h-9 rounded-full object-cover shrink-0 border border-white/30",
													referrerPolicy: "no-referrer"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "w-9 h-9 rounded-full bg-gradient-to-tr from-rose-500 to-pink-600 flex items-center justify-center text-xs font-black text-white shrink-0 border border-white/25",
													children: reel.creatorName.charAt(0).toUpperCase()
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "min-w-0 flex-1",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-xs font-black text-white truncate",
														children: reel.creatorName
													})
												}),
												(() => {
													const creatorKey = reel.uid && reel.uid !== "system_curated" ? reel.uid : reel.creatorName;
													const isFollowing = followedCreators.includes(creatorKey);
													return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => {
															soundService.playClick();
															const res = toggleFollowCreator(creatorKey, uid);
															setFollowedCreators(res.creators);
															showToast(res.following ? `Following ${reel.creatorName}` : `Unfollowed ${reel.creatorName}`);
														},
														className: `px-2.5 py-1 rounded-full text-[11px] font-extrabold shrink-0 transition-colors ${isFollowing ? "bg-white/20 text-white border border-white/30" : "bg-[#ec0078] text-white"}`,
														children: isFollowing ? "Following" : "Follow"
													});
												})()
											]
										}),
										(() => {
											const visibleTitle = getVisibleDisplayText(reel.title);
											const visibleDesc = getVisibleDisplayText(reel.description);
											const showDesc = Boolean(visibleDesc) && visibleDesc.trim().toLowerCase() !== visibleTitle.trim().toLowerCase();
											if (!visibleTitle && !showDesc) return null;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => setExpandedDescMap((prev) => ({
													...prev,
													[reel.id]: !prev[reel.id]
												})),
												className: "text-left block w-full",
												children: [visibleTitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "block text-sm font-black text-white leading-snug",
													children: visibleTitle
												}), showDesc && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `block text-xs text-slate-200/90 leading-relaxed ${visibleTitle ? "mt-1" : ""} ${expandedDescMap[reel.id] ? "" : "line-clamp-2"}`,
													children: visibleDesc
												})]
											});
										})(),
										reel.audioTrack && reel.audioTrack.trim().length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 text-[11px] text-slate-300 truncate",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Music2, { className: "w-3 h-3 text-pink-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "truncate",
												children: reel.audioTrack.trim()
											})]
										}),
										isNative && nativeSrc && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "pt-1 flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "range",
												min: 0,
												max: progress?.duration || 100,
												step: .1,
												value: progress?.current || 0,
												onChange: (e) => {
													const vid = videoRefs.current[reel.id];
													const val = parseFloat(e.target.value);
													if (vid && Number.isFinite(val)) vid.currentTime = val;
												},
												"aria-label": "Seek video progress",
												className: "w-full h-1 accent-rose-500 cursor-pointer"
											}), progress && progress.duration > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[10px] font-mono tabular-nums text-slate-300 shrink-0",
												children: [
													formatSeconds(progress.current),
													"/",
													formatSeconds(progress.duration)
												]
											})]
										}),
										!isNative && progressPct > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-full h-0.5 bg-white/20 rounded-full overflow-hidden",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-full bg-rose-500",
												style: { width: `${progressPct}%` }
											})
										})
									]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "absolute right-2.5 bottom-16 z-30 flex flex-col items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col items-center gap-1 mb-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: idx === 0,
											onClick: () => scrollToIndex(idx - 1),
											className: "min-w-[40px] min-h-[40px] rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/15 flex items-center justify-center disabled:opacity-30 transition-colors",
											title: "Previous Reel",
											"aria-label": "Previous Reel",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "w-5 h-5" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: idx >= reelSlots.length - 1,
											onClick: () => scrollToIndex(idx + 1),
											className: "min-w-[40px] min-h-[40px] rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/15 flex items-center justify-center disabled:opacity-30 transition-colors",
											title: "Next Reel",
											"aria-label": "Next Reel",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "w-5 h-5" })
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => handleToggleLike(reel),
										className: "min-w-[44px] min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-white transition-transform active:scale-90",
										"aria-label": isLiked ? "Unlike reel" : "Like reel",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: `w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-sm border ${isLiked ? "bg-rose-600/90 border-rose-400 text-white" : "bg-black/55 border-white/15 text-white hover:bg-black/75"}`,
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: `w-5 h-5 ${isLiked ? "fill-current" : ""}` })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] font-bold tabular-nums drop-shadow",
											children: totalLikes
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => openCommentsForReel(reel),
										className: "min-w-[44px] min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-white transition-transform active:scale-90",
										"aria-label": "Open reel comments",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 border border-white/15 backdrop-blur-sm flex items-center justify-center relative",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-5 h-5" }), isPrivateComments && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3 h-3 text-amber-400 absolute -top-0.5 -right-0.5 bg-slate-950 rounded-full p-0.5" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] font-bold tabular-nums drop-shadow",
											children: commentCount
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => handleToggleSave(reel),
										className: "min-w-[44px] min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-white transition-transform active:scale-90",
										"aria-label": isSaved ? "Remove saved reel" : "Save reel",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: `w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-sm border ${isSaved ? "bg-amber-500/90 border-amber-300 text-slate-950" : "bg-black/55 border-white/15 text-white hover:bg-black/75"}`,
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, { className: `w-5 h-5 ${isSaved ? "fill-current" : ""}` })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] font-bold drop-shadow",
											children: isSaved ? "Saved" : "Save"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => handleShareReel(reel),
										className: "min-w-[44px] min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-white transition-transform active:scale-90",
										"aria-label": "Share reel",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 border border-white/15 backdrop-blur-sm flex items-center justify-center",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-5 h-5" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] font-bold drop-shadow",
											children: "Share"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1 pt-0.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => onReportVlog(reel),
											className: "w-8 h-8 rounded-full bg-black/55 hover:bg-rose-950/90 border border-white/15 text-slate-300 hover:text-rose-300 flex items-center justify-center",
											title: "Report Reel",
											"aria-label": "Report Reel",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "w-3.5 h-3.5" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => onBlockCreator(reel.uid, reel.creatorName),
											className: "w-8 h-8 rounded-full bg-black/55 hover:bg-amber-950/90 border border-white/15 text-slate-300 hover:text-amber-300 flex items-center justify-center",
											title: "Block Creator",
											"aria-label": "Block Creator",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ban, { className: "w-3.5 h-3.5" })
										})]
									})
								]
							})
						]
					}, reel.id);
				})
			}),
			commentReel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 z-40 bg-black/60 backdrop-blur-xs flex flex-col justify-end",
				onClick: () => setCommentReel(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-slate-900 border-t border-slate-700 rounded-t-3xl max-h-[75%] flex flex-col shadow-2xl animate-in slide-in-from-bottom duration-200",
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-10 h-1.5 bg-slate-700 rounded-full mx-auto mt-3 mb-1 shrink-0" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "px-4 py-2.5 border-b border-slate-800 flex items-center justify-between shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
								className: "text-sm font-black text-white",
								children: [
									seniorMode ? "تبصرے" : "Reel Comments",
									" (",
									commentsMeta?.totalCount ?? commentCountMap[commentReel.id] ?? commentsList.length,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-400 truncate max-w-[240px]",
								children: commentReel.title
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setCommentReel(null),
								className: "min-w-[40px] min-h-[40px] rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center",
								"aria-label": "Close comments",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
							})]
						}),
						uid && uid === commentReel.uid && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "px-4 py-2 bg-slate-950/70 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[11px] font-bold text-slate-200 flex items-center gap-1.5",
								children: [(commentsMeta?.privacy ?? commentReel.commentPrivacy) === "private" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5 text-amber-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-3.5 h-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: (commentsMeta?.privacy ?? commentReel.commentPrivacy) === "private" ? "Private (Only You)" : "Public Comments" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: updatingCommentPrivacy,
									onClick: () => handleToggleReelCommentPrivacy("public"),
									className: `px-2.5 py-1 rounded-lg text-[10px] font-bold border ${(commentsMeta?.privacy ?? commentReel.commentPrivacy ?? "public") === "public" ? "bg-rose-600 text-white border-rose-500" : "bg-slate-900 text-slate-300 border-slate-700"}`,
									children: "Public"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: updatingCommentPrivacy,
									onClick: () => handleToggleReelCommentPrivacy("private"),
									className: `px-2.5 py-1 rounded-lg text-[10px] font-bold border ${(commentsMeta?.privacy ?? commentReel.commentPrivacy) === "private" ? "bg-amber-600 text-white border-amber-500" : "bg-slate-900 text-slate-300 border-slate-700"}`,
									children: "Private"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex-1 overflow-y-auto p-4 space-y-3",
							children: loadingComments ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-8 flex items-center justify-center gap-2 text-xs text-slate-400",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin text-rose-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Loading comments..." })]
							}) : commentsMeta && !commentsMeta.canView ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-8 px-4 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-6 h-6 text-amber-400 mx-auto" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-black text-white",
										children: "Comments are private for this vlog."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-400",
										children: "Only the vlog owner can read or manage comments here."
									})
								]
							}) : commentsList.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "py-8 text-center text-xs text-slate-400",
								children: "No comments yet. Share a friendly, encouraging comment!"
							}) : commentsList.map((c) => {
								const canDelete = Boolean(uid) && (uid === c.uid || uid === commentReel.uid);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-2.5",
									children: [c.authorPhotoURL ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: c.authorPhotoURL,
										alt: c.authorName,
										className: "w-7 h-7 rounded-full object-cover border border-pink-500/40 shrink-0",
										referrerPolicy: "no-referrer"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-[11px] font-black text-white shrink-0",
										children: c.authorName.charAt(0).toUpperCase()
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5 text-[11px] min-w-0",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-bold text-slate-200 truncate",
														children: c.authorName
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														"aria-hidden": "true",
														className: "text-slate-600",
														children: "·"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-slate-500 shrink-0",
														children: new Date(c.createdAt).toLocaleDateString()
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1 shrink-0",
												children: [canDelete && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => handleDeleteReelComment(c),
													className: "text-slate-400 hover:text-rose-400 p-1",
													title: "Delete comment",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3 h-3" })
												}), uid && uid !== c.uid && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => handleReportReelComment(c),
													className: "text-slate-400 hover:text-amber-400 p-1",
													title: "Report comment",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "w-3 h-3" })
												})]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-300 mt-0.5 leading-relaxed break-words",
											children: c.text
										})]
									})]
								}, c.id);
							})
						}),
						(!commentsMeta || commentsMeta.canPost) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleSubmitComment,
							className: "p-3 border-t border-slate-800 bg-slate-950 space-y-2 shrink-0",
							children: [commentError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-rose-400 font-semibold px-1",
								children: commentError
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									disabled: submittingComment,
									value: commentInput,
									onChange: (e) => setCommentInput(e.target.value.slice(0, 400)),
									placeholder: currentUser ? "Add a family-friendly comment..." : "Sign in to post a comment",
									className: "flex-1 min-h-[42px] bg-slate-900 border border-slate-700 focus:border-rose-500 rounded-xl px-3 text-xs text-white placeholder-slate-500 outline-none"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "submit",
									disabled: submittingComment,
									className: "min-h-[42px] min-w-[44px] px-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-1 transition-colors disabled:opacity-50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: submittingComment ? "..." : "Post" })]
								})]
							})]
						})
					]
				})
			})
		]
	});
};
// src/components/VlogsSection.tsx
var VlogsSection = ({ isOpen, onClose, currentUser, seniorMode = false, onOpenLiveCamera, onOpenAuth, initialTab = "videos", videos, onEarnPoints, onToggleOffline, watchedVideoIds, onCompleteVideo, isModal = false, refreshTrigger = 0, onOpenNotifications, onOpenProfile, unreadNotificationCount = 0, hasAdFree = false, onVerifiedRewardedAd }) => {
	const { success, warning } = useHaptics();
	const [mainSection, setMainSection] = (0, import_react.useState)(initialTab === "vlogs" ? "vlogs" : "videos");
	(0, import_react.useEffect)(() => {
		setMainSection(initialTab === "vlogs" ? "vlogs" : "videos");
	}, [initialTab]);
	const [activeTab, setActiveTab] = (0, import_react.useState)("feed");
	const [selectedReelId, setSelectedReelId] = (0, import_react.useState)(null);
	const [selectedCategory, setSelectedCategory] = (0, import_react.useState)("All");
	const [vlogs, setVlogs] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [visibleCount, setVisibleCount] = (0, import_react.useState)(16);
	const [activePlayingVlog, setActivePlayingVlog] = (0, import_react.useState)(null);
	const [activePlayingNativeUrl, setActivePlayingNativeUrl] = (0, import_react.useState)(null);
	const [inlineVideoLoading, setInlineVideoLoading] = (0, import_react.useState)(false);
	const [inlineVideoError, setInlineVideoError] = (0, import_react.useState)(null);
	const [inlineVideoRetryKey, setInlineVideoRetryKey] = (0, import_react.useState)(0);
	const [failedEmbedIds, setFailedEmbedIds] = (0, import_react.useState)({});
	const [youtubeUrl, setYoutubeUrl] = (0, import_react.useState)("");
	const [nativeVideoFile, setNativeVideoFile] = (0, import_react.useState)(null);
	const [nativeVideoBlob, setNativeVideoBlob] = (0, import_react.useState)(null);
	const [nativeVideoPreviewUrl, setNativeVideoPreviewUrl] = (0, import_react.useState)(null);
	const [videoDuration, setVideoDuration] = (0, import_react.useState)("");
	const [isShortVideo, setIsShortVideo] = (0, import_react.useState)(false);
	const [videoSizeMb, setVideoSizeMb] = (0, import_react.useState)(0);
	const [customThumbnailUrl, setCustomThumbnailUrl] = (0, import_react.useState)(null);
	const [processingVideo, setProcessingVideo] = (0, import_react.useState)(false);
	const fileInputRef = import_react.useRef(null);
	const activeInlineVideoRef = import_react.useRef(null);
	const submittingLockRef = import_react.useRef(false);
	const pendingAuthRetryRef = import_react.useRef(false);
	const retryVlogIdRef = import_react.useRef(void 0);
	const likingIdsRef = import_react.useRef(/* @__PURE__ */ new Set());
	const uploadedMediaCacheRef = import_react.useRef(null);
	const [vlogTitle, setVlogTitle] = (0, import_react.useState)("");
	const [vlogDesc, setVlogDesc] = (0, import_react.useState)("");
	const [vlogCat, setVlogCat] = (0, import_react.useState)("other");
	const [shareCommentPrivacy, setShareCommentPrivacy] = (0, import_react.useState)("public");
	const [hasPermission, setHasPermission] = (0, import_react.useState)(true);
	const [showMoreOptions, setShowMoreOptions] = (0, import_react.useState)(false);
	const [formError, setFormError] = (0, import_react.useState)(null);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [uploadProgress, setUploadProgress] = (0, import_react.useState)(0);
	const [submitSuccess, setSubmitSuccess] = (0, import_react.useState)(null);
	const [showTutorialTip, setShowTutorialTip] = (0, import_react.useState)(false);
	const [showGuidelinesModal, setShowGuidelinesModal] = (0, import_react.useState)(false);
	const [showSafetyGateModal, setShowSafetyGateModal] = (0, import_react.useState)(false);
	const [myVlogs, setMyVlogs] = (0, import_react.useState)([]);
	const [loadingMyVlogs, setLoadingMyVlogs] = (0, import_react.useState)(false);
	const [reportingVlog, setReportingVlog] = (0, import_react.useState)(null);
	const [selectedReportReason, setSelectedReportReason] = (0, import_react.useState)("inappropriate clothing or content");
	const [reportSuccessMessage, setReportSuccessMessage] = (0, import_react.useState)(null);
	const [blockedCreatorMessage, setBlockedCreatorMessage] = (0, import_react.useState)(null);
	const [likedIds, setLikedIds] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [likingId, setLikingId] = (0, import_react.useState)(null);
	const [commentVlog, setCommentVlog] = (0, import_react.useState)(null);
	const [commentsList, setCommentsList] = (0, import_react.useState)([]);
	const [commentsMeta, setCommentsMeta] = (0, import_react.useState)(null);
	const [loadingComments, setLoadingComments] = (0, import_react.useState)(false);
	const [commentInput, setCommentInput] = (0, import_react.useState)("");
	const [commentError, setCommentError] = (0, import_react.useState)(null);
	const [submittingComment, setSubmittingComment] = (0, import_react.useState)(false);
	const [updatingPrivacyId, setUpdatingPrivacyId] = (0, import_react.useState)(null);
	const [actionToast, setActionToast] = (0, import_react.useState)(null);
	const loadFeed = async (forceRefresh = false) => {
		setLoading(true);
		try {
			const items = await getApprovedVlogs(forceRefresh);
			if (items.length > 0) {
				const { likedIds: userLikes, counts } = await fetchVlogLikeCounts(items.map((v) => v.id), currentUser?.uid);
				const syncedItems = items.map((v) => typeof counts[v.id] === "number" ? {
					...v,
					likeCount: counts[v.id]
				} : v);
				setVlogs(syncedItems);
				setLikedIds(userLikes);
			} else {
				setVlogs(items);
				setLikedIds(/* @__PURE__ */ new Set());
			}
		} catch (e) {
			console.warn("Could not load vlogs:", e);
		} finally {
			setLoading(false);
		}
	};
	const handleToggleLike = async (vlog) => {
		if (likingIdsRef.current.has(vlog.id)) return;
		const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, "like vlogs");
		if (!authCheck.ok || !authCheck.user) {
			showToast(authCheck.error || "Please sign in to like posts.");
			onOpenAuth?.();
			return;
		}
		const activeUid = authCheck.user.uid;
		likingIdsRef.current.add(vlog.id);
		soundService.playClick();
		setLikingId(vlog.id);
		try {
			const res = await toggleVlogLike(vlog.id, activeUid);
			if (res.error) {
				warning();
				showToast(res.error);
				return;
			}
			setLikedIds((prev) => {
				const next = new Set(prev);
				if (res.liked) next.add(vlog.id);
				else next.delete(vlog.id);
				return next;
			});
			setVlogs((prev) => prev.map((item) => item.id === vlog.id ? {
				...item,
				likeCount: res.likeCount
			} : item));
			setMyVlogs((prev) => prev.map((item) => item.id === vlog.id ? {
				...item,
				likeCount: res.likeCount
			} : item));
			if (res.liked) recordDailyFeatureActivity(activeUid, "feature_vlog_engage");
		} finally {
			likingIdsRef.current.delete(vlog.id);
			setLikingId((curr) => curr === vlog.id ? null : curr);
		}
	};
	const showToast = (msg) => {
		setActionToast(msg);
		window.setTimeout(() => {
			setActionToast((curr) => curr === msg ? null : curr);
		}, 2600);
	};
	const openCommentsDrawer = async (vlog) => {
		soundService.playClick();
		setCommentVlog(vlog);
		setCommentInput("");
		setCommentError(null);
		setCommentsList([]);
		setCommentsMeta(null);
		setLoadingComments(true);
		try {
			const res = await getVlogComments(vlog.id, currentUser?.uid, vlog);
			setCommentsMeta(res);
			setCommentsList(res.comments);
		} finally {
			setLoadingComments(false);
		}
	};
	const handleSubmitVlogComment = async (e) => {
		e.preventDefault();
		if (!commentVlog || submittingComment) return;
		const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, "comment");
		if (!authCheck.ok || !authCheck.user) {
			setCommentError(authCheck.error || "Please sign in to your JoyEarn account to comment.");
			onOpenAuth?.();
			return;
		}
		const activeUid = authCheck.user.uid;
		setSubmittingComment(true);
		setCommentError(null);
		try {
			const res = await addVlogComment({
				vlogId: commentVlog.id,
				uid: activeUid,
				authorName: currentUser?.displayName || authCheck.user.displayName || "Community Learner",
				authorPhotoURL: currentUser?.photoURL || authCheck.user.photoURL || "",
				text: commentInput,
				vlogHint: commentVlog
			});
			if (!res.success || !res.comment) {
				warning();
				setCommentError(res.error || "Could not post comment.");
				return;
			}
			success();
			setCommentInput("");
			setCommentsList((prev) => [res.comment, ...prev]);
			if (typeof res.commentCount === "number") {
				const updatedCount = res.commentCount;
				setCommentsMeta((prev) => prev ? {
					...prev,
					totalCount: updatedCount
				} : prev);
				setVlogs((prev) => prev.map((v) => v.id === commentVlog.id ? {
					...v,
					commentCount: updatedCount
				} : v));
				setMyVlogs((prev) => prev.map((v) => v.id === commentVlog.id ? {
					...v,
					commentCount: updatedCount
				} : v));
				setCommentVlog((curr) => curr ? {
					...curr,
					commentCount: updatedCount
				} : curr);
			}
			recordDailyFeatureActivity(activeUid, "feature_vlog_engage");
		} finally {
			setSubmittingComment(false);
		}
	};
	const handleDeleteVlogComment = async (comment) => {
		if (!commentVlog) return;
		const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, "delete comments");
		if (!authCheck.ok || !authCheck.user) return;
		soundService.playClick();
		const res = await deleteVlogComment({
			vlogId: commentVlog.id,
			commentId: comment.id,
			requesterUid: authCheck.user.uid
		});
		if (!res.success) {
			warning();
			setCommentError(res.error || "Could not delete comment.");
			return;
		}
		setCommentsList((prev) => prev.filter((c) => c.id !== comment.id));
		if (typeof res.commentCount === "number") {
			const updatedCount = res.commentCount;
			setCommentsMeta((prev) => prev ? {
				...prev,
				totalCount: updatedCount
			} : prev);
			setVlogs((prev) => prev.map((v) => v.id === commentVlog.id ? {
				...v,
				commentCount: updatedCount
			} : v));
			setMyVlogs((prev) => prev.map((v) => v.id === commentVlog.id ? {
				...v,
				commentCount: updatedCount
			} : v));
		}
		showToast("Comment deleted.");
	};
	const handleReportVlogComment = async (comment) => {
		if (!commentVlog) return;
		const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, "report comments");
		if (!authCheck.ok || !authCheck.user) {
			onOpenAuth?.();
			return;
		}
		soundService.playClick();
		if ((await reportVlogComment({
			vlogId: commentVlog.id,
			commentId: comment.id,
			reporterUid: authCheck.user.uid,
			reason: "offensive language"
		})).autoHidden) {
			setCommentsList((prev) => prev.filter((c) => c.id !== comment.id));
			showToast("Comment hidden after multiple safety reports.");
		} else showToast("Comment reported for safety review.");
	};
	const handleToggleVlogCommentPrivacy = async (vlog, nextPrivacy) => {
		if (updatingPrivacyId === vlog.id) return;
		const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, "update comment privacy");
		if (!authCheck.ok || !authCheck.user) return;
		const activeUid = authCheck.user.uid;
		if (vlog.uid !== activeUid) return;
		soundService.playClick();
		setUpdatingPrivacyId(vlog.id);
		try {
			const res = await updateVlogCommentPrivacy({
				vlogId: vlog.id,
				ownerUid: activeUid,
				commentPrivacy: nextPrivacy
			});
			if (!res.success) {
				warning();
				showToast(res.error || "Could not update comment privacy.");
				return;
			}
			success();
			setVlogs((prev) => prev.map((v) => v.id === vlog.id ? {
				...v,
				commentPrivacy: nextPrivacy
			} : v));
			setMyVlogs((prev) => prev.map((v) => v.id === vlog.id ? {
				...v,
				commentPrivacy: nextPrivacy
			} : v));
			setCommentVlog((curr) => curr && curr.id === vlog.id ? {
				...curr,
				commentPrivacy: nextPrivacy
			} : curr);
			setCommentsMeta((curr) => curr ? {
				...curr,
				privacy: nextPrivacy
			} : curr);
			showToast(nextPrivacy === "private" ? "Comments set to Private (Only you can read comments; vlog stays Public)." : "Comments set to Public.");
		} finally {
			setUpdatingPrivacyId(null);
		}
	};
	const loadMySubmittedVlogs = async () => {
		if (!currentUser?.uid) return;
		setLoadingMyVlogs(true);
		try {
			const items = await getUserVlogs(currentUser.uid);
			setMyVlogs(items);
		} catch (e) {
			console.warn("Could not load user vlogs:", e);
		} finally {
			setLoadingMyVlogs(false);
		}
	};
	(0, import_react.useEffect)(() => {
		if (isOpen) {
			loadFeed(refreshTrigger > 0);
			if (currentUser?.uid) loadMySubmittedVlogs();
		}
	}, [
		isOpen,
		currentUser?.uid,
		refreshTrigger
	]);
	(0, import_react.useEffect)(() => {
		let active = true;
		if (activePlayingVlog) {
			if (activePlayingVlog.videoType === "upload" || activePlayingVlog.videoType === "recorded" || activePlayingVlog.nativeMediaId || !activePlayingVlog.videoId) getPlayableVlogUrl(activePlayingVlog).then((url) => {
				if (active) setActivePlayingNativeUrl(url);
			});
			else setActivePlayingNativeUrl(null);
		} else {
			if (activeInlineVideoRef.current) try {
				activeInlineVideoRef.current.pause();
				activeInlineVideoRef.current.removeAttribute("src");
				activeInlineVideoRef.current.load();
			} catch {}
			setActivePlayingNativeUrl(null);
		}
		return () => {
			active = false;
		};
	}, [activePlayingVlog]);
	(0, import_react.useEffect)(() => {
		if (!isOpen) {
			setActivePlayingVlog(null);
			if (activeInlineVideoRef.current) try {
				activeInlineVideoRef.current.pause();
				activeInlineVideoRef.current.removeAttribute("src");
				activeInlineVideoRef.current.load();
			} catch {}
		}
		return () => {
			if (activeInlineVideoRef.current) try {
				activeInlineVideoRef.current.pause();
				activeInlineVideoRef.current.removeAttribute("src");
				activeInlineVideoRef.current.load();
			} catch {}
		};
	}, [isOpen]);
	const previewVideoId = (0, import_react.useMemo)(() => {
		return extractYouTubeVlogId(youtubeUrl);
	}, [youtubeUrl]);
	const handleNativeVideoSelect = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		soundService.playClick();
		setFormError(null);
		const validation = validateSelectedMediaFile(file, "video", 150);
		if (!validation.valid) {
			setFormError(validation.error || "Please select a valid video file format (MP4, WebM, MOV, or OGG).");
			warning();
			return;
		}
		if (nativeVideoPreviewUrl && nativeVideoPreviewUrl.startsWith("blob:")) try {
			URL.revokeObjectURL(nativeVideoPreviewUrl);
		} catch {}
		setProcessingVideo(true);
		try {
			const metadata = await getVideoMetadata(file);
			const thumbnail = await generateVideoThumbnail(file);
			const previewUrl = URL.createObjectURL(file);
			setNativeVideoFile(file);
			setNativeVideoBlob(file);
			setNativeVideoPreviewUrl(previewUrl);
			setVideoDuration(metadata.formattedDuration);
			setIsShortVideo(metadata.isShort);
			setVideoSizeMb(metadata.sizeMb);
			if (thumbnail) setCustomThumbnailUrl(thumbnail);
			if (!vlogTitle.trim()) {
				const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ").slice(0, 80);
				setVlogTitle(cleanName);
			}
			success();
		} catch (err) {
			console.warn("Error processing video:", err);
			setFormError("Could not process this video file. Please try another format.");
			warning();
		} finally {
			setProcessingVideo(false);
		}
	};
	const handleClearNativeVideo = () => {
		soundService.playClick();
		retryVlogIdRef.current = void 0;
		uploadedMediaCacheRef.current = null;
		if (nativeVideoPreviewUrl && nativeVideoPreviewUrl.startsWith("blob:")) try {
			URL.revokeObjectURL(nativeVideoPreviewUrl);
		} catch {}
		setNativeVideoFile(null);
		setNativeVideoBlob(null);
		setNativeVideoPreviewUrl(null);
		setVideoDuration("");
		setIsShortVideo(false);
		setVideoSizeMb(0);
		setCustomThumbnailUrl(null);
		if (fileInputRef.current) fileInputRef.current.value = "";
	};
	const handleLaunchCamera = () => {
		soundService.playClick();
		onOpenLiveCamera?.();
	};
	const handleConfirmSafetyGateAndOpenCam = () => {
		setShowSafetyGateModal(false);
		try {
			localStorage.setItem("joyearn_camera_safety_acknowledged", "true");
		} catch {}
		onOpenLiveCamera?.();
	};
	const filteredVlogs = (0, import_react.useMemo)(() => {
		const valid = filterValidFeedVideos(vlogs, {
			requireDirectStream: false,
			failedIds: failedEmbedIds
		});
		if (selectedCategory === "All") return valid;
		return valid.filter((v) => v.category.toLowerCase() === selectedCategory.toLowerCase());
	}, [
		vlogs,
		selectedCategory,
		failedEmbedIds
	]);
	const displayedVlogs = (0, import_react.useMemo)(() => {
		return filteredVlogs.slice(0, visibleCount);
	}, [filteredVlogs, visibleCount]);
	const reelVlogs = (0, import_react.useMemo)(() => {
		const valid = filterValidFeedVideos(vlogs, {
			requireDirectStream: false,
			failedIds: failedEmbedIds
		});
		const shorts = valid.filter((v) => v.isShort);
		return shorts.length > 0 ? shorts : valid;
	}, [vlogs, failedEmbedIds]);
	if (!isOpen) return null;
	const executeSubmitVlog = async () => {
		if (submitting || submittingLockRef.current) return;
		setFormError(null);
		let effectiveUid = currentUser?.uid || "";
		let effectiveDisplayName = currentUser?.displayName || "Community Learner";
		let effectivePhotoURL = currentUser?.photoURL || "";
		if (!effectiveUid) {
			const restored = await ensureAuthenticatedFirebaseUser(null, "share a vlog");
			if (restored.ok && restored.uid && restored.user && !restored.user.isAnonymous) {
				effectiveUid = restored.uid;
				effectiveDisplayName = restored.user.displayName || effectiveDisplayName;
				effectivePhotoURL = restored.user.photoURL || effectivePhotoURL;
			} else {
				pendingAuthRetryRef.current = true;
				onOpenAuth?.();
				return;
			}
		}
		const cleanYtId = extractYouTubeVlogId(youtubeUrl);
		const hasYt = Boolean(cleanYtId);
		const hasNative = Boolean(nativeVideoBlob || nativeVideoFile);
		if (!hasYt && !hasNative) {
			setFormError("Please attach a video from your device or enter an optional YouTube link.");
			warning();
			return;
		}
		if (!vlogTitle.trim()) {
			setFormError("Please provide a title for your vlog (max 80 characters).");
			warning();
			return;
		}
		const safetyResult = checkVlogContentSafety(vlogTitle, vlogDesc);
		if (!safetyResult.isSafe) {
			setFormError(safetyResult.flaggedReason || "This submission contains prohibited words that violate Community Safety Guidelines.");
			warning();
			return;
		}
		if (!hasPermission && !hasAcceptedUgcTerms()) {
			setFormError("You must confirm that your video follows Terms of Use and Community Safety Guidelines.");
			warning();
			return;
		}
		acceptUgcTerms();
		if (hasNative && typeof navigator !== "undefined" && navigator.onLine === false) {
			setFormError("You appear to be offline. Connect to the internet and tap Retry Upload.");
			warning();
			return;
		}
		submittingLockRef.current = true;
		setSubmitting(true);
		setUploadProgress(hasNative ? 5 : 0);
		adMobManager.setWorkflowBusy("upload", true);
		try {
			if (!retryVlogIdRef.current) retryVlogIdRef.current = `vlog_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
			const vlogIdForAttempt = retryVlogIdRef.current;
			const cachedUpload = uploadedMediaCacheRef.current?.vlogId === vlogIdForAttempt ? uploadedMediaCacheRef.current : null;
			const res = await submitVlog({
				uid: effectiveUid,
				creatorName: effectiveDisplayName,
				creatorPhotoURL: effectivePhotoURL,
				title: vlogTitle,
				description: vlogDesc,
				category: vlogCat,
				vlogId: vlogIdForAttempt,
				existingUploadedVideoUrl: cachedUpload?.videoUrl,
				existingStoragePath: cachedUpload?.storagePath,
				videoId: cleanYtId || void 0,
				videoType: hasNative ? "upload" : "youtube",
				videoBlob: nativeVideoBlob || void 0,
				thumbnailUrl: customThumbnailUrl || void 0,
				duration: videoDuration || void 0,
				isShort: isShortVideo,
				fileSizeMb: videoSizeMb || void 0,
				visibility: "public",
				commentPrivacy: shareCommentPrivacy,
				onUploadProgress: (pct) => setUploadProgress(Math.min(100, Math.max(0, Math.round(pct))))
			});
			if (res.success && res.vlog) {
				retryVlogIdRef.current = void 0;
				uploadedMediaCacheRef.current = null;
				setUploadProgress(100);
				soundService.playFanfare();
				success();
				setSubmitSuccess(res.vlog);
				setYoutubeUrl("");
				setVlogTitle("");
				setVlogDesc("");
				setShareCommentPrivacy("public");
				handleClearNativeVideo();
				setHasPermission(true);
				await Promise.all([loadFeed(true), loadMySubmittedVlogs()]);
				setTimeout(() => {
					setSubmitSuccess(null);
					setActiveTab("myVlogs");
				}, 1500);
			} else {
				if (res.uploadedVideoUrl && res.vlogId) uploadedMediaCacheRef.current = {
					vlogId: res.vlogId,
					videoUrl: res.uploadedVideoUrl,
					storagePath: res.storagePath
				};
				soundService.playWrong();
				warning();
				setFormError(res.error || "Failed to submit vlog. Please check requirements.");
			}
		} catch (err) {
			soundService.playWrong();
			setFormError(err?.message || "Error saving vlog. Please try again.");
		} finally {
			adMobManager.setWorkflowBusy("upload", false);
			submittingLockRef.current = false;
			setSubmitting(false);
			setUploadProgress(0);
		}
	};
	const handleSubmitVlog = async (e) => {
		e.preventDefault();
		await executeSubmitVlog();
	};
	(0, import_react.useEffect)(() => {
		if (currentUser?.uid && pendingAuthRetryRef.current && !submitting && !submittingLockRef.current) {
			pendingAuthRetryRef.current = false;
			executeSubmitVlog();
		}
	}, [currentUser?.uid]);
	const handleConfirmReport = async () => {
		if (!reportingVlog) return;
		soundService.playClick();
		const res = await reportVlog(reportingVlog.id, selectedReportReason, currentUser?.uid);
		success();
		setReportSuccessMessage(res.autoHidden ? "Report submitted. This vlog received multiple reports and has been automatically hidden." : "Thank you. Your report has been submitted for admin safety review.");
		if (res.autoHidden) setVlogs((prev) => prev.filter((v) => v.id !== reportingVlog.id));
		setTimeout(() => {
			setReportingVlog(null);
			setReportSuccessMessage(null);
		}, 2e3);
	};
	const handleBlockCreator = (creatorUid, creatorName) => {
		soundService.playClick();
		blockCreator(creatorUid);
		setBlockedCreatorMessage(`You have blocked ${creatorName}. Their vlogs will no longer appear for you.`);
		setVlogs((prev) => prev.filter((v) => v.uid !== creatorUid));
		setTimeout(() => setBlockedCreatorMessage(null), 3e3);
	};
	if (!isOpen) return null;
	const content = mainSection === "videos" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `w-full max-w-lg bg-white text-slate-900 flex flex-col relative ${isModal ? "h-[92vh] rounded-3xl overflow-y-auto shadow-2xl border border-pink-100" : "min-h-screen"}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WatchPage, {
			videos,
			onEarnPoints: onEarnPoints || (() => {}),
			onToggleOffline,
			seniorMode,
			watchedVideoIds,
			onCompleteVideo,
			onBackToHome: onClose,
			currentUser,
			onOpenNotifications,
			onOpenProfile,
			unreadNotificationCount,
			onOpenLiveCamera,
			onOpenAuth,
			refreshTrigger,
			hasAdFree,
			onVerifiedRewardedAd,
			onOpenCommunityUpload: () => {
				setMainSection("vlogs");
				setActiveTab("share");
			}
		})
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `w-full max-w-lg bg-slate-900 text-white flex flex-col relative ${isModal ? "h-[92vh] rounded-3xl overflow-hidden shadow-2xl border border-slate-800" : "min-h-screen pb-28 shadow-xl border-x border-slate-800"}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-2.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						soundService.playClick();
						setMainSection("videos");
					},
					className: "px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 tap-bounce",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back to Watch Feed" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => {
						soundService.playClick();
						onClose();
					},
					className: "w-9 h-9 rounded-2xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white tap-bounce shrink-0",
					title: "Back to Home",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 flex flex-col min-h-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3.5 sm:p-4 bg-slate-950/90 backdrop-blur-md border-b border-slate-800 flex items-center justify-between shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-9 h-9 rounded-2xl bg-gradient-to-tr from-pink-500 to-rose-600 flex items-center justify-center text-lg shadow-sm",
								children: "🎬"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "font-black text-sm sm:text-base leading-tight text-white flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "کمیونٹی وی لاگز" : "Community Vlogs" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-800/80 flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-2.5 h-2.5" }), " All-Ages Safe"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-400 font-medium",
								children: seniorMode ? "سیکھیں، بنائیں اور شیئر کریں" : "Family-friendly native video uploads & creative vlogs"
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => {
										soundService.playClick();
										setShowGuidelinesModal(true);
									},
									className: "px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white bg-slate-900 border border-slate-800 flex items-center gap-1 tap-bounce",
									title: "Community Safety Guidelines",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "hidden sm:inline",
										children: "Rules"
									})]
								}),
								onOpenLiveCamera && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										onOpenLiveCamera();
									},
									className: "px-3 py-1.5 rounded-xl text-xs font-black bg-white text-rose-600 hover:bg-pink-50 border border-pink-200 flex items-center gap-1.5 tap-bounce shadow-sm",
									title: "Open Vlogs Camera",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Record" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => {
										soundService.playClick();
										setActiveTab(activeTab === "share" ? "feed" : "share");
									},
									className: `px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 tap-bounce transition-all ${activeTab === "share" ? "bg-slate-800 text-slate-200" : "bg-gradient-to-r from-rose-600 to-pink-600 hover:brightness-110 text-white shadow-md"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: activeTab === "share" ? "Back to Feed" : "Share Vlog" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => {
										soundService.playClick();
										onClose();
									},
									className: "w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white tap-bounce",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
								})
							]
						})]
					}),
					blockedCreatorMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-amber-950/90 border-b border-amber-800 px-4 py-2 text-xs text-amber-200 flex items-center gap-2 shrink-0 animate-fadeIn",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ban, { className: "w-4 h-4 text-amber-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: blockedCreatorMessage })]
					}),
					actionToast && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-emerald-950/95 border-b border-emerald-700/70 px-4 py-2 text-xs text-emerald-200 flex items-center gap-2 shrink-0 animate-fadeIn",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: actionToast })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between px-4 py-2 bg-slate-950 border-b border-slate-800/80 text-xs shrink-0 gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 overflow-x-auto scrollbar-none",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => {
										soundService.playClick();
										setActiveTab("feed");
									},
									className: `px-3 py-1.5 rounded-xl font-extrabold transition-all tap-bounce whitespace-nowrap ${activeTab === "feed" ? "bg-rose-600 text-white shadow-xs" : "text-slate-400 hover:text-white"}`,
									children: seniorMode ? "فیڈ" : "Feed"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => {
										soundService.playClick();
										setActivePlayingVlog(null);
										setSelectedReelId(null);
										setActiveTab("reels");
									},
									className: `px-3 py-1.5 rounded-xl font-extrabold transition-all tap-bounce flex items-center gap-1.5 whitespace-nowrap ${activeTab === "reels" ? "bg-gradient-to-r from-pink-600 to-rose-600 text-white shadow-xs" : "text-slate-400 hover:text-white"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clapperboard, { className: "w-3.5 h-3.5" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "ریلز" : "Reels" }),
										reelVlogs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[10px] font-mono tabular-nums opacity-85",
											children: [
												"(",
												reelVlogs.length,
												")"
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => {
										soundService.playClick();
										if (!currentUser) {
											onOpenAuth?.();
											return;
										}
										setActiveTab("myVlogs");
										loadMySubmittedVlogs();
									},
									className: `px-3 py-1.5 rounded-xl font-extrabold transition-all tap-bounce flex items-center gap-1.5 whitespace-nowrap ${activeTab === "myVlogs" ? "bg-rose-600 text-white shadow-xs" : "text-slate-400 hover:text-white"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "میرے وی لاگز" : "My Vlogs" }), myVlogs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "w-4 h-4 rounded-full bg-white/20 text-[10px] font-mono flex items-center justify-center",
										children: myVlogs.length
									})]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[11px] text-slate-400 flex items-center gap-1 shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline",
								children: "All-Ages Protected"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `flex-1 overflow-y-auto ${activeTab === "reels" ? "p-2 sm:p-3" : "p-4 space-y-4"}`,
						children: [
							activeTab === "reels" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReelsViewer, {
								reels: reelVlogs,
								currentUser,
								seniorMode,
								initialReelId: selectedReelId,
								hasAdFree,
								onReportVlog: (vlog) => setReportingVlog(vlog),
								onBlockCreator: handleBlockCreator,
								onCreateReel: () => {
									setIsShortVideo(true);
									setActiveTab("share");
								},
								onOpenCamera: handleLaunchCamera,
								onOpenAuth,
								onEarnPoints
							}),
							activeTab === "feed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none -mx-1 px-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => {
												soundService.playClick();
												setSelectedCategory("All");
											},
											className: `shrink-0 px-3 py-1.5 rounded-xl text-xs font-black transition-all tap-bounce ${selectedCategory === "All" ? "bg-pink-600 text-white shadow-xs" : "bg-slate-800 text-slate-300 hover:bg-slate-700"}`,
											children: "All Vlogs"
										}), VLOG_CATEGORIES.map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => {
												soundService.playClick();
												setSelectedCategory(cat.id);
											},
											className: `shrink-0 px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all tap-bounce ${selectedCategory.toLowerCase() === cat.id.toLowerCase() ? "bg-pink-600 text-white shadow-xs" : "bg-slate-800 text-slate-300 hover:bg-slate-700"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: cat.icon }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: cat.label })]
										}, cat.id))]
									}),
									activePlayingVlog && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-slate-950 rounded-3xl p-3 border border-pink-500/40 shadow-xl space-y-3 animate-in fade-in duration-200",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between text-xs pb-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-bold text-pink-400 flex items-center gap-1.5 truncate pr-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3.5 h-3.5 fill-current shrink-0" }),
													" Now Playing: ",
													activePlayingVlog.title
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => setActivePlayingVlog(null),
												className: "text-slate-400 hover:text-white px-2 py-0.5 rounded-lg bg-slate-800 shrink-0",
												children: "Close Player ✕"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-inner border border-slate-800 flex items-center justify-center relative",
											children: activePlayingVlog.videoType === "photo" || activePlayingVlog.mediaKind === "photo" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: activePlayingNativeUrl || activePlayingVlog.photoUrls?.[0] || activePlayingVlog.videoUrl || activePlayingVlog.thumbnail,
												alt: activePlayingVlog.title,
												className: "w-full h-full object-contain bg-black"
											}) : activePlayingVlog.videoType === "carousel" || activePlayingVlog.mediaKind === "carousel" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: activePlayingVlog.photoUrls?.[0] || activePlayingNativeUrl || activePlayingVlog.videoUrl || activePlayingVlog.thumbnail,
												alt: activePlayingVlog.title,
												className: "w-full h-full object-contain bg-black"
											}) : activePlayingVlog.videoType === "audio" || activePlayingVlog.mediaKind === "audio" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "w-full h-full flex flex-col items-center justify-center gap-3 p-4 bg-gradient-to-br from-slate-900 to-slate-950",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-3xl",
													children: "🎙️"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
													src: activePlayingNativeUrl || activePlayingVlog.audioUrl || activePlayingVlog.videoUrl,
													controls: true,
													autoPlay: true,
													className: "w-full max-w-xs"
												})]
											}) : activePlayingNativeUrl || activePlayingVlog.videoType && activePlayingVlog.videoType !== "youtube" ? (() => {
												const vlogPolicy = resolveVideoPlaybackPolicy(getDataSaverPreferences(), getNetworkProfile(), "direct_file");
												const resolvedSrc = activePlayingNativeUrl || activePlayingVlog.videoUrl || "";
												if (!resolvedSrc) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "p-4 text-center text-slate-400 text-xs",
													children: "Video source is unavailable. Try refreshing the feed."
												});
												return inlineVideoError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-4 text-center text-slate-300 text-xs space-y-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: inlineVideoError }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => {
															setInlineVideoError(null);
															setInlineVideoLoading(true);
															setInlineVideoRetryKey((k) => k + 1);
														},
														className: "px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs",
														children: "Retry Video"
													})]
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [inlineVideoLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "pointer-events-none absolute inset-0 flex items-center justify-center bg-black/50 z-10",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-6 h-6 text-pink-400 animate-spin" })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
													ref: activeInlineVideoRef,
													src: resolvedSrc,
													poster: activePlayingVlog.thumbnail,
													controls: true,
													preload: vlogPolicy.preloadMode,
													autoPlay: vlogPolicy.shouldAutoplay,
													playsInline: true,
													onLoadStart: () => setInlineVideoLoading(true),
													onCanPlay: () => setInlineVideoLoading(false),
													onLoadedData: () => setInlineVideoLoading(false),
													onWaiting: () => setInlineVideoLoading(true),
													onPlaying: () => setInlineVideoLoading(false),
													onError: () => {
														setInlineVideoLoading(false);
														setInlineVideoError("Unable to play this video right now. Check your connection or tap Retry.");
													},
													className: "w-full h-full object-contain bg-black"
												}, `${activePlayingVlog.id}_${inlineVideoRetryKey}`)] });
											})() : activePlayingVlog.videoId ? (() => {
												const ytPolicy = resolveVideoPlaybackPolicy(getDataSaverPreferences(), getNetworkProfile(), "youtube");
												return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
													src: buildYouTubeEmbedUrl(activePlayingVlog.videoId, ytPolicy),
													title: activePlayingVlog.title,
													className: "w-full h-full border-0",
													allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
													allowFullScreen: true,
													onError: () => {
														setFailedEmbedIds((prev) => ({
															...prev,
															[activePlayingVlog.id]: true
														}));
														setActivePlayingVlog(null);
													}
												});
											})() : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "p-4 text-center text-slate-400 text-xs",
												children: "Video source unavailable or loading"
											})
										})]
									}),
									loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "py-12 text-center text-slate-400 text-xs flex flex-col items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-5 h-5 animate-spin text-pink-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Loading community vlogs..." })]
									}) : displayedVlogs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-8 text-center bg-slate-950/60 rounded-3xl border border-slate-800 space-y-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-4xl block",
												children: "🌿"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "font-black text-sm text-white",
												children: "No Vlogs in this Category Yet"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-slate-400 max-w-xs mx-auto",
												children: "Be the first family creator to share an educational video or vlog in this topic!"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => {
													soundService.playClick();
													setActiveTab("share");
												},
												className: "px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold tap-bounce",
												children: "Share a Vlog Now"
											})
										]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-4",
										children: [
											displayedVlogs.map((vlog, idx) => {
												const showNativeAfter = !hasAdFree && (idx + 1) % NATIVE_AD_EVERY_N_ITEMS === 0;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
													initial: {
														opacity: 0,
														y: 10
													},
													animate: {
														opacity: 1,
														y: 0
													},
													transition: {
														duration: .22,
														delay: Math.min(idx * .03, .25)
													},
													className: "bg-slate-950 rounded-3xl border border-slate-800/90 overflow-hidden shadow-md hover:border-slate-700 transition-all",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														onClick: () => {
															soundService.playClick();
															setInlineVideoError(null);
															setInlineVideoLoading(false);
															setActivePlayingVlog(vlog);
														},
														className: "aspect-video w-full relative bg-slate-900 cursor-pointer group",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
																src: vlog.thumbnail || (vlog.videoId ? `https://i.ytimg.com/vi/${vlog.videoId}/hqdefault.jpg` : ""),
																alt: vlog.title,
																className: "w-full h-full object-cover group-hover:scale-102 transition-transform duration-300",
																loading: "lazy",
																onError: (e) => {
																	const img = e.currentTarget;
																	if (img.dataset.fallbackApplied === "1") return;
																	img.dataset.fallbackApplied = "1";
																	if (vlog.videoId) img.src = `https://i.ytimg.com/vi/${vlog.videoId}/mqdefault.jpg`;
																	else {
																		const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><rect width="640" height="360" fill="#1e293b"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#f9a8d4" font-family="system-ui,sans-serif" font-size="22" font-weight="700">${(vlog.title || "JoyEarn").slice(0, 26).replace(/[<>&"]/g, "")}</text></svg>`;
																		img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
																	}
																}
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "absolute inset-0 bg-black/35 group-hover:bg-black/20 transition-colors flex items-center justify-center",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																	className: "w-12 h-12 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform",
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-5 h-5 fill-current ml-0.5" })
																})
															}),
															vlog.duration && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "absolute bottom-2 right-2",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "px-1.5 py-0.5 rounded-md bg-black/80 text-white font-mono text-[10px] font-bold",
																	children: vlog.duration
																})
															})
														]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "p-4 space-y-2.5",
														children: [(() => {
															const visibleTitle = getVisibleDisplayText(vlog.title);
															const visibleDesc = getVisibleDisplayText(vlog.description);
															if (!visibleTitle && !visibleDesc) return null;
															return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [visibleTitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
																className: "font-black text-sm text-white line-clamp-2 leading-snug",
																children: visibleTitle
															}), visibleDesc && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: `text-xs text-slate-400 line-clamp-2 leading-relaxed ${visibleTitle ? "mt-1" : ""}`,
																children: visibleDesc
															})] });
														})(), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex items-center justify-between text-xs pt-2 border-t border-slate-900 gap-2",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex items-center gap-2 min-w-0",
																children: [vlog.creatorPhotoURL ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
																	src: vlog.creatorPhotoURL,
																	alt: vlog.creatorName,
																	className: "w-6 h-6 rounded-full object-cover border border-pink-400/40 shrink-0",
																	referrerPolicy: "no-referrer"
																}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																	className: "w-6 h-6 rounded-full bg-gradient-to-tr from-rose-500 to-pink-500 flex items-center justify-center text-[10px] font-black text-white shrink-0",
																	children: (vlog.creatorName || "V").charAt(0).toUpperCase()
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "font-bold text-slate-200 text-[11px] truncate max-w-[110px]",
																	children: vlog.creatorName
																})]
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex items-center gap-1.5 flex-wrap justify-end shrink-0",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.button, {
																		type: "button",
																		disabled: likingId === vlog.id,
																		whileTap: { scale: .92 },
																		animate: likedIds.has(vlog.id) ? { scale: [
																			1,
																			1.12,
																			1
																		] } : void 0,
																		transition: { duration: .25 },
																		onClick: () => handleToggleLike(vlog),
																		className: `px-2 py-1 rounded-full flex items-center gap-1 text-[11px] font-black transition-all tap-bounce ${likedIds.has(vlog.id) ? "bg-rose-600/20 text-rose-400 border border-rose-500/40" : "bg-slate-900 text-slate-300 hover:text-rose-400 border border-slate-800"}`,
																		title: likedIds.has(vlog.id) ? "Unlike video" : "Like video",
																		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: `w-3.5 h-3.5 ${likedIds.has(vlog.id) ? "fill-rose-500 text-rose-500" : ""}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "tabular-nums",
																			children: vlog.likeCount || 0
																		})]
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																		type: "button",
																		onClick: () => openCommentsDrawer(vlog),
																		className: `px-2 py-1 rounded-full flex items-center gap-1 text-[11px] font-black transition-all tap-bounce border ${vlog.commentPrivacy === "private" ? "bg-slate-900 text-amber-300 border-amber-500/40" : "bg-slate-900 text-slate-300 hover:text-pink-300 border-slate-800"}`,
																		title: vlog.commentPrivacy === "private" ? "Comments are private" : "View & post comments",
																		children: [vlog.commentPrivacy === "private" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3 h-3 text-amber-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "tabular-nums",
																			children: vlog.commentCount || 0
																		})]
																	}),
																	currentUser?.uid && currentUser.uid === vlog.uid && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																		type: "button",
																		disabled: updatingPrivacyId === vlog.id,
																		onClick: () => handleToggleVlogCommentPrivacy(vlog, vlog.commentPrivacy === "private" ? "public" : "private"),
																		className: "px-2 py-1 rounded-full bg-slate-900 border border-slate-700 hover:border-pink-500 text-[10px] font-bold text-pink-300 flex items-center gap-1",
																		title: "Toggle Comment Privacy",
																		children: [vlog.commentPrivacy === "private" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-2.5 h-2.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-2.5 h-2.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: vlog.commentPrivacy === "private" ? "Private" : "Public" })]
																	}),
																	vlog.isShort && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																		type: "button",
																		onClick: () => {
																			soundService.playClick();
																			setSelectedReelId(vlog.id);
																			setActiveTab("reels");
																		},
																		className: "text-[11px] text-pink-400 hover:text-pink-300 flex items-center gap-1 font-bold transition-colors",
																		title: "Open in Reels player",
																		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clapperboard, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reel" })]
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																		type: "button",
																		onClick: () => setReportingVlog(vlog),
																		className: "text-[11px] text-slate-400 hover:text-rose-400 flex items-center gap-1 font-semibold transition-colors",
																		title: "Report safety concern",
																		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Report" })]
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																		type: "button",
																		onClick: () => handleBlockCreator(vlog.uid, vlog.creatorName),
																		className: "text-[11px] text-slate-400 hover:text-amber-400 flex items-center gap-1 font-semibold transition-colors",
																		title: "Hide all vlogs from this creator",
																		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ban, { className: "w-3 h-3" })
																	})
																]
															})]
														})]
													})]
												}), showNativeAfter && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdBannerSlot, {
													placement: "vlogs",
													variant: "native_card",
													userEmail: currentUser?.email,
													hasAdFree,
													seniorMode
												})] }, vlog.id);
											}),
											visibleCount < filteredVlogs.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "pt-2 text-center",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													onClick: () => {
														soundService.playClick();
														setVisibleCount((prev) => prev + 10);
													},
													className: "w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-2xl tap-bounce shadow-xs transition-colors",
													children: [
														"Load More Vlogs (",
														filteredVlogs.length - visibleCount,
														" remaining)"
													]
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdBannerSlot, {
												placement: "vlogs",
												variant: "adaptive_banner",
												userEmail: currentUser?.email,
												hasAdFree,
												seniorMode
											})
										]
									}),
									displayedVlogs.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdBannerSlot, {
										placement: "vlogs",
										variant: "adaptive_banner",
										userEmail: currentUser?.email,
										hasAdFree,
										seniorMode
									})
								]
							}),
							activeTab === "share" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										ref: fileInputRef,
										type: "file",
										accept: "video/*",
										className: "hidden",
										onChange: handleNativeVideoSelect
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-4 bg-slate-950 rounded-3xl border border-slate-800 space-y-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between text-xs",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-black text-white flex items-center gap-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "w-4 h-4 text-pink-500" }), seniorMode ? "نیا وی لاگ بنائیں" : "Create Vlog"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => {
														soundService.playClick();
														setShowGuidelinesModal(true);
													},
													className: "text-[11px] text-slate-400 hover:text-white font-bold flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Guidelines" })]
												})]
											}),
											nativeVideoPreviewUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "p-3 bg-slate-900/90 rounded-2xl border border-pink-500/40 space-y-2.5 animate-fadeIn",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between text-xs",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-bold text-white text-xs",
															children: videoDuration ? `Video Ready • ${videoDuration}` : "Video Ready"
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: handleClearNativeVideo,
														className: "text-xs text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1 tap-bounce",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" }), " Change Video"]
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "aspect-video w-full rounded-xl overflow-hidden bg-black relative border border-slate-800",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
														src: nativeVideoPreviewUrl,
														controls: true,
														playsInline: true,
														className: "w-full h-full object-contain bg-black"
													})
												})]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
												children: [onOpenLiveCamera && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													disabled: processingVideo,
													onClick: handleLaunchCamera,
													className: "p-3.5 bg-gradient-to-r from-[#ff1b8d] to-[#ec0078] hover:brightness-105 rounded-2xl flex items-center gap-3 text-left tap-bounce transition-all disabled:opacity-50 shadow-md",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "w-10 h-10 rounded-xl bg-white/20 text-white flex items-center justify-center shrink-0",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-5 h-5" })
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "min-w-0 block",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "block font-black text-xs text-white",
															children: "Record Video"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "block text-[10px] text-pink-100",
															children: "Open live camera"
														})]
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													disabled: processingVideo,
													onClick: () => {
														soundService.playClick();
														fileInputRef.current?.click();
													},
													className: "p-3.5 bg-slate-900 hover:bg-slate-850 border border-slate-750 hover:border-pink-500/50 rounded-2xl flex items-center gap-3 text-left tap-bounce transition-all disabled:opacity-50",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "w-10 h-10 rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-400 flex items-center justify-center shrink-0",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-5 h-5" })
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "min-w-0 block",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "block font-black text-xs text-white",
															children: "Choose from Gallery"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "block text-[10px] text-slate-400",
															children: "Pick video from device"
														})]
													})]
												})]
											}),
											processingVideo && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "p-3 bg-slate-900 rounded-xl text-center text-xs text-pink-300 flex items-center justify-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4 animate-spin text-pink-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Preparing video preview..." })]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
										onSubmit: handleSubmitVlog,
										className: "space-y-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between text-xs",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
														className: "font-black text-slate-200",
														children: "Title *"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: `text-[10px] font-mono ${vlogTitle.length > 70 ? "text-amber-400" : "text-slate-400"}`,
														children: [vlogTitle.length, "/80"]
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "text",
													value: vlogTitle,
													onChange: (e) => setVlogTitle(e.target.value.slice(0, 80)),
													placeholder: "Enter a clear title for your vlog...",
													maxLength: 80,
													className: "w-full bg-slate-950 border border-slate-800 focus:border-pink-500 rounded-2xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none transition-colors",
													required: true
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between text-xs",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
														className: "font-black text-slate-200",
														children: "Description"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: `text-[10px] font-mono ${vlogDesc.length > 270 ? "text-amber-400" : "text-slate-400"}`,
														children: [vlogDesc.length, "/300"]
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
													value: vlogDesc,
													onChange: (e) => setVlogDesc(e.target.value.slice(0, 300)),
													placeholder: "Write a short description or caption...",
													maxLength: 300,
													rows: 3,
													className: "w-full bg-slate-950 border border-slate-800 focus:border-pink-500 rounded-2xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none resize-none transition-colors"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "p-3 rounded-2xl border border-slate-800 bg-slate-950/80 space-y-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between text-xs",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-black text-slate-200",
														children: "Comment Privacy"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[10px] text-emerald-400 font-bold",
														children: "Vlog stays Public"
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "grid grid-cols-2 gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => setShareCommentPrivacy("public"),
														className: `px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${shareCommentPrivacy === "public" ? "bg-pink-600 text-white border-pink-500" : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"}`,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Public Comments" })]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => setShareCommentPrivacy("private"),
														className: `px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${shareCommentPrivacy === "private" ? "bg-amber-600 text-white border-amber-500" : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"}`,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Private (Only Me)" })]
													})]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-2xl border border-slate-800 bg-slate-950/70 overflow-hidden",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => setShowMoreOptions((prev) => !prev),
													className: "w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-slate-300 hover:text-white",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Optional: Category & YouTube Link" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[10px] text-pink-400",
														children: showMoreOptions ? "Hide" : `Show (${getSubmissionsCountToday(currentUser?.uid)}/5 today)`
													})]
												}), showMoreOptions && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "px-3.5 pb-3.5 pt-1 space-y-3 border-t border-slate-800/80",
													children: [
														showTutorialTip && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "bg-indigo-950/70 border border-indigo-800/80 rounded-2xl p-3 space-y-1.5 relative",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																	type: "button",
																	onClick: () => setShowTutorialTip(false),
																	className: "absolute top-2.5 right-2.5 text-indigo-400 hover:text-white text-xs font-bold",
																	children: "✕"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "flex items-center gap-2 text-indigo-300 font-extrabold text-xs",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { className: "w-4 h-4 text-indigo-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "How to use an optional YouTube link" })]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
																	className: "text-[11px] text-indigo-200/90 list-decimal list-inside space-y-0.5",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Set visibility to Public or Unlisted with embedding enabled." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Paste the YouTube URL below if not uploading a video file." })]
																})
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "space-y-1.5",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "flex items-center justify-between text-xs",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
																		className: "font-bold text-slate-300",
																		children: "YouTube Link (Optional)"
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																		type: "button",
																		onClick: () => setShowTutorialTip(!showTutorialTip),
																		className: "text-[10px] text-pink-400 hover:text-pink-300 font-bold",
																		children: showTutorialTip ? "Hide Tip" : "Tip"
																	})]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
																	type: "url",
																	value: youtubeUrl,
																	onChange: (e) => setYoutubeUrl(e.target.value),
																	placeholder: "https://www.youtube.com/watch?v=...",
																	className: "w-full bg-slate-900 border border-slate-800 focus:border-pink-500 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none"
																}),
																previewVideoId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "flex items-center gap-2 text-[11px] font-bold text-emerald-400",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "YouTube video ready" })]
																})
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "grid grid-cols-2 gap-2",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "space-y-1",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
																	className: "text-[11px] font-bold text-slate-300",
																	children: "Category"
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
																	value: vlogCat,
																	onChange: (e) => setVlogCat(e.target.value),
																	className: "w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white outline-none",
																	children: VLOG_CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
																		value: c.id,
																		children: [
																			c.icon,
																			" ",
																			c.label
																		]
																	}, c.id))
																})]
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "space-y-1",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
																	className: "text-[11px] font-bold text-slate-300",
																	children: "Format"
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																	type: "button",
																	onClick: () => setIsShortVideo((prev) => !prev),
																	className: "w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white font-bold flex items-center justify-center gap-1",
																	children: [isShortVideo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clapperboard, { className: "w-3.5 h-3.5 text-pink-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-3.5 h-3.5 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isShortVideo ? "Short Reel" : "Standard Vlog" })]
																})]
															})]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
															className: "flex items-start gap-2 cursor-pointer select-none pt-1",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
																type: "checkbox",
																checked: hasPermission,
																onChange: (e) => {
																	setHasPermission(e.target.checked);
																	if (e.target.checked) acceptUgcTerms();
																},
																className: "mt-0.5 rounded text-pink-600 focus:ring-0 w-4 h-4 cursor-pointer accent-pink-600 shrink-0"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "text-[11px] text-slate-400 leading-snug",
																children: [
																	"Family-friendly content compliant with",
																	" ",
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
																		href: "/terms",
																		target: "_blank",
																		rel: "noopener noreferrer",
																		className: "text-pink-400 underline font-bold",
																		children: "Terms of Use & Community Safety Guidelines"
																	}),
																	". Automated keyword filtering assists moderation and is not 100% accurate."
																]
															})]
														})
													]
												})]
											}),
											formError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "p-3 bg-rose-950/80 border border-rose-800 text-rose-300 rounded-2xl text-xs flex items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 text-rose-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formError })]
											}),
											submitting && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "p-3 bg-slate-900/90 border border-pink-500/30 rounded-2xl space-y-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between text-[11px] font-bold text-pink-200",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Uploading video to Cloud Storage..." }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "font-mono",
														children: [uploadProgress, "%"]
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "w-full h-2 bg-slate-800 rounded-full overflow-hidden",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "h-full bg-gradient-to-r from-pink-500 to-rose-500 transition-all duration-200 rounded-full",
														style: { width: `${Math.max(5, uploadProgress)}%` }
													})
												})]
											}),
											submitSuccess ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "p-3.5 bg-emerald-950/80 border border-emerald-700 text-emerald-300 rounded-2xl text-xs flex items-center justify-center gap-2 font-bold animate-fadeIn",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Your vlog has been uploaded successfully." })]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "submit",
												disabled: submitting || processingVideo,
												className: "w-full py-3.5 bg-gradient-to-r from-rose-600 to-pink-600 hover:brightness-110 text-white font-black text-xs rounded-2xl shadow-lg tap-bounce transition-all disabled:opacity-50",
												children: submitting ? `Uploading Video... ${uploadProgress}%` : formError ? "Retry Upload" : "Upload Video"
											})
										]
									})
								]
							}),
							activeTab === "myVlogs" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-xs text-slate-400 px-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Your Submissions & Real-Time Approval Status" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: loadMySubmittedVlogs,
										className: "text-pink-400 hover:text-pink-300 font-bold flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3 h-3" }), " Refresh"]
									})]
								}), loadingMyVlogs ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-8 text-center text-xs text-slate-400 flex flex-col items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4 animate-spin text-pink-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Loading your vlogs..." })]
								}) : myVlogs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-8 text-center bg-slate-950/60 rounded-3xl border border-slate-800 space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-4xl block",
											children: "🎬"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-black text-sm text-white",
											children: "No Vlogs Submitted Yet"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-400 max-w-xs mx-auto",
											children: "Share a wholesome YouTube vlog link to inspire fellow learners and build your creator profile!"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => {
												soundService.playClick();
												setActiveTab("share");
											},
											className: "px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold tap-bounce",
											children: "Share Your First Vlog"
										})
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-3",
									children: myVlogs.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3.5 bg-slate-950 rounded-2xl border border-slate-800 flex items-start gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-24 aspect-video rounded-xl overflow-hidden bg-black shrink-0 relative border border-slate-800",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: item.thumbnail,
												alt: item.title,
												className: "w-full h-full object-cover"
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex-1 min-w-0 space-y-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
													className: "font-black text-xs text-white truncate",
													children: item.title
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex items-center gap-2 text-[10px] text-slate-400",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: new Date(item.createdAt).toLocaleDateString() })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "pt-1 flex flex-wrap items-center gap-1.5",
													children: [
														item.status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-2.5 h-2.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Pending Review" })]
														}),
														item.status === "rejected" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "space-y-1",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "✕ Rejected" })
															}), item.rejectionReason && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																className: "text-[10px] text-rose-300/90 leading-tight",
																children: ["Reason: ", item.rejectionReason]
															})]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															disabled: updatingPrivacyId === item.id,
															onClick: () => handleToggleVlogCommentPrivacy(item, item.commentPrivacy === "private" ? "public" : "private"),
															className: `inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition-colors ${item.commentPrivacy === "private" ? "bg-amber-950 text-amber-300 border-amber-700 hover:bg-amber-900" : "bg-slate-900 text-pink-300 border-slate-700 hover:border-pink-500"}`,
															title: "Switch comment privacy anytime without hiding your public vlog",
															children: [item.commentPrivacy === "private" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-2.5 h-2.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-2.5 h-2.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.commentPrivacy === "private" ? "Private Comments (Tap for Public)" : "Public Comments (Tap for Private)" })]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															onClick: () => openCommentsDrawer(item),
															className: "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-900 text-slate-300 hover:text-white border border-slate-700",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-2.5 h-2.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
																"Comments (",
																item.commentCount || 0,
																")"
															] })]
														})
													]
												})
											]
										})]
									}, item.id))
								})]
							})
						]
					})
				]
			}),
			reportingVlog && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-slate-900 border-2 border-slate-700 rounded-3xl p-5 max-w-sm w-full space-y-3.5 shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between pb-2 border-b border-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "w-4 h-4 text-rose-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-black text-sm text-white",
									children: "Report Vlog Content"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setReportingVlog(null),
								className: "w-6 h-6 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs",
								children: "✕"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-slate-300",
							children: [
								"Report “",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-white font-bold",
									children: reportingVlog.title
								}),
								"” by ",
								reportingVlog.creatorName,
								":"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-[11px] font-bold text-slate-400 uppercase tracking-wider block",
								children: "Select Reason:"
							}), VLOG_REPORT_REASONS.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								onClick: () => setSelectedReportReason(r),
								className: `flex items-center gap-2 p-2 rounded-xl border text-xs cursor-pointer transition-all ${selectedReportReason === r ? "bg-rose-950/60 border-rose-600 text-white" : "bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "radio",
									name: "reportReason",
									checked: selectedReportReason === r,
									onChange: () => setSelectedReportReason(r),
									className: "accent-rose-600"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "capitalize",
									children: r
								})]
							}, r))]
						}),
						reportSuccessMessage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-2.5 bg-emerald-950 border border-emerald-700 text-emerald-300 rounded-xl text-xs font-bold text-center",
							children: reportSuccessMessage
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2 pt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setReportingVlog(null),
								className: "flex-1 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-bold tap-bounce",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: handleConfirmReport,
								className: "flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black tap-bounce",
								children: "Submit Report"
							})]
						})
					]
				})
			}),
			commentVlog && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-60 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-xs",
				onClick: () => setCommentVlog(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-slate-900 border border-slate-700 rounded-t-3xl sm:rounded-3xl max-w-md w-full max-h-[80vh] flex flex-col overflow-hidden shadow-2xl",
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2 bg-slate-950",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
									className: "font-black text-sm text-white truncate",
									children: [
										"Comments (",
										commentsMeta?.totalCount ?? commentVlog.commentCount ?? commentsList.length,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-slate-400 truncate",
									children: commentVlog.title
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setCommentVlog(null),
								className: "w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
							})]
						}),
						currentUser?.uid && currentUser.uid === commentVlog.uid && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "px-4 py-2.5 bg-slate-950/70 border-b border-slate-800 flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[11px] font-bold text-slate-200 flex items-center gap-1.5",
								children: [(commentsMeta?.privacy ?? commentVlog.commentPrivacy) === "private" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5 text-amber-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-3.5 h-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: (commentsMeta?.privacy ?? commentVlog.commentPrivacy) === "private" ? "Private Comments (Only You)" : "Public Comments" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: updatingPrivacyId === commentVlog.id,
									onClick: () => handleToggleVlogCommentPrivacy(commentVlog, "public"),
									className: `px-2.5 py-1 rounded-lg text-[10px] font-bold border ${(commentsMeta?.privacy ?? commentVlog.commentPrivacy ?? "public") === "public" ? "bg-pink-600 text-white border-pink-500" : "bg-slate-900 text-slate-300 border-slate-700"}`,
									children: "Public"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: updatingPrivacyId === commentVlog.id,
									onClick: () => handleToggleVlogCommentPrivacy(commentVlog, "private"),
									className: `px-2.5 py-1 rounded-lg text-[10px] font-bold border ${(commentsMeta?.privacy ?? commentVlog.commentPrivacy) === "private" ? "bg-amber-600 text-white border-amber-500" : "bg-slate-900 text-slate-300 border-slate-700"}`,
									children: "Private"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex-1 overflow-y-auto p-4 space-y-3",
							children: loadingComments ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-8 flex items-center justify-center gap-2 text-xs text-slate-400",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin text-pink-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Loading comments..." })]
							}) : commentsMeta && !commentsMeta.canView ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-8 px-4 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-6 h-6 text-amber-400 mx-auto" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-black text-white",
										children: "Comments are private for this vlog."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-400",
										children: "Only the vlog owner can read or manage comments here."
									})
								]
							}) : commentsList.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "py-8 text-center text-xs text-slate-400",
								children: "No comments yet. Be the first to share a kind comment!"
							}) : commentsList.map((c) => {
								const canDelete = Boolean(currentUser?.uid) && (currentUser.uid === c.uid || currentUser.uid === commentVlog.uid);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-2.5 bg-slate-950/60 p-2.5 rounded-2xl border border-slate-800/80",
									children: [c.authorPhotoURL ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: c.authorPhotoURL,
										alt: c.authorName,
										className: "w-7 h-7 rounded-full object-cover border border-pink-500/40 shrink-0",
										referrerPolicy: "no-referrer"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-[11px] font-black text-white shrink-0",
										children: c.authorName.charAt(0).toUpperCase()
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5 text-[11px] min-w-0",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-bold text-slate-200 truncate",
														children: c.authorName
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-slate-600",
														children: "·"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-slate-500 shrink-0",
														children: new Date(c.createdAt).toLocaleDateString()
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5 shrink-0",
												children: [canDelete && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => handleDeleteVlogComment(c),
													className: "text-slate-400 hover:text-rose-400 p-1",
													title: "Delete comment",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3 h-3" })
												}), currentUser?.uid && currentUser.uid !== c.uid && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => handleReportVlogComment(c),
													className: "text-slate-400 hover:text-amber-400 p-1",
													title: "Report inappropriate comment",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "w-3 h-3" })
												})]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-300 mt-0.5 leading-relaxed break-words",
											children: c.text
										})]
									})]
								}, c.id);
							})
						}),
						(!commentsMeta || commentsMeta.canPost) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleSubmitVlogComment,
							className: "p-3 border-t border-slate-800 bg-slate-950 space-y-2 shrink-0",
							children: [commentError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-rose-400 font-semibold px-1",
								children: commentError
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									disabled: submittingComment,
									value: commentInput,
									onChange: (e) => setCommentInput(e.target.value.slice(0, 400)),
									placeholder: currentUser ? "Add a family-friendly comment..." : "Sign in to post a comment",
									className: "flex-1 min-h-[40px] bg-slate-900 border border-slate-700 focus:border-rose-500 rounded-xl px-3 text-xs text-white placeholder-slate-500 outline-none"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "submit",
									disabled: submittingComment,
									className: "min-h-[40px] px-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-1 disabled:opacity-50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: submittingComment ? "..." : "Post" })]
								})]
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommunitySafetyModal, {
				isOpen: showGuidelinesModal,
				onClose: () => setShowGuidelinesModal(false),
				isSafetyGate: false
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommunitySafetyModal, {
				isOpen: showSafetyGateModal,
				onClose: () => setShowSafetyGateModal(false),
				isSafetyGate: true,
				onAgree: handleConfirmSafetyGateAndOpenCam
			})
		]
	});
	if (isModal) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200",
		children: content
	});
	return content;
};
export { VlogsSection };

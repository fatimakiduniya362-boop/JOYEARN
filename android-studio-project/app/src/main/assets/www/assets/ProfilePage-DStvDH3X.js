import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { Bt as Images, Gt as Heart, In as CircleAlert, J as Settings, Jn as Camera, Nn as CircleCheck, Nt as LoaderCircle, T as Trash2, Vt as Image, Yt as Grid3x3, _t as Mic, at as Play, ct as PenLine, it as Plus, jt as Lock, ln as Ellipsis, m as User, nn as Film, on as Eye, r as X, sn as EyeOff, u as Video } from "./vendor-ui-JvhZ-o4O.js";
import "./adPlatformValidation-DvapXSNp.js";
import { $r as validateSelectedMediaFile, Dr as updateUserVlog, Ln as deleteVlog, O as appSettingsService, Tr as updateCreatorChannelProfile, Zr as sniffMediaMimeFromFile, ir as getUserVlogs, kr as uploadProfilePhotoToCloudStorage, ni as MediaPostCarousel, nn as soundService, r as AdBannerSlot, yr as submitVlog } from "./index-jklvJBEf.js";
import { h as isLegacyLocalProfileUid, o as ensureGuestOrAuthenticatedSession } from "./googleAuth-ChoqNW0S.js";
// src/services/guestProfileService.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var PREFS_KEY_PREFIX = "joyearn_profile_prefs_v1_";
function normalizeKey(uid) {
	const clean = (uid || "").trim();
	if (!clean || clean === "guest" || clean === "local") return `${PREFS_KEY_PREFIX}default`;
	return `${PREFS_KEY_PREFIX}${clean.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80)}`;
}
var DEFAULT_GUEST_DISPLAY_NAME = "Guest";
function readLocalProfilePrefs(uid) {
	const fallback = {
		displayName: DEFAULT_GUEST_DISPLAY_NAME,
		bio: "",
		photoURL: "",
		updatedAt: ""
	};
	if (typeof window === "undefined") return fallback;
	try {
		const raw = localStorage.getItem(normalizeKey(uid));
		if (!raw) return fallback;
		const parsed = JSON.parse(raw);
		return {
			displayName: typeof parsed.displayName === "string" && parsed.displayName.trim() ? parsed.displayName.trim().slice(0, 60) : DEFAULT_GUEST_DISPLAY_NAME,
			bio: typeof parsed.bio === "string" ? parsed.bio.trim().slice(0, 260) : "",
			photoURL: typeof parsed.photoURL === "string" && (parsed.photoURL.startsWith("https://") || parsed.photoURL.startsWith("data:image/") || parsed.photoURL.startsWith("/api/v1/thumbs/")) ? parsed.photoURL.slice(0, 5e5) : "",
			updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : ""
		};
	} catch {
		return fallback;
	}
}
function writeLocalProfilePrefs(uid, prefs) {
	const current = readLocalProfilePrefs(uid);
	const next = {
		displayName: (prefs.displayName ?? current.displayName).trim().slice(0, 60) || "Guest",
		bio: (prefs.bio ?? current.bio).trim().slice(0, 260),
		photoURL: (prefs.photoURL ?? current.photoURL).trim(),
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
	if (typeof window !== "undefined") try {
		localStorage.setItem(normalizeKey(uid), JSON.stringify(next));
	} catch {
		try {
			localStorage.setItem(normalizeKey(uid), JSON.stringify({
				...next,
				photoURL: next.photoURL.startsWith("https://") ? next.photoURL : ""
			}));
		} catch {}
	}
	return next;
}
// src/components/ProfilePage.tsx
var import_jsx_runtime = require_jsx_runtime();
var ProfilePage = ({ currentUser, guestSessionUid = null, onOpenSettings, onOpenAuth, onPostMutated, onProfilePrefsChanged, refreshTrigger = 0, seniorMode = false }) => {
	const effectiveUid = currentUser?.uid || guestSessionUid || null;
	const prefsScopeUid = effectiveUid || "guest";
	const activeOwnerEmail = (appSettingsService.getSettings().general?.ownerEmail || "joyearnlearner@gmail.com").trim().toLowerCase();
	const isAuthorizedAdmin = Boolean(currentUser?.email && (currentUser.email.trim().toLowerCase() === "joyearnlearner@gmail.com".toLowerCase() || currentUser.email.trim().toLowerCase() === activeOwnerEmail));
	const avatarInputRef = (0, import_react.useRef)(null);
	const avatarAbortRef = (0, import_react.useRef)(false);
	const pendingQuickRetryRef = (0, import_react.useRef)(false);
	const [displayName, setDisplayName] = (0, import_react.useState)(() => {
		const local = readLocalProfilePrefs(prefsScopeUid);
		return currentUser?.displayName || local.displayName || "Guest";
	});
	const [bio, setBio] = (0, import_react.useState)(() => {
		return readLocalProfilePrefs(prefsScopeUid).bio || "";
	});
	const [photoURL, setPhotoURL] = (0, import_react.useState)(() => {
		const local = readLocalProfilePrefs(prefsScopeUid);
		return currentUser?.photoURL || local.photoURL || "";
	});
	const [contentTab, setContentTab] = (0, import_react.useState)("reels");
	const [posts, setPosts] = (0, import_react.useState)([]);
	const [loadingPosts, setLoadingPosts] = (0, import_react.useState)(false);
	const [isEditingProfile, setIsEditingProfile] = (0, import_react.useState)(false);
	const [draftName, setDraftName] = (0, import_react.useState)("");
	const [draftBio, setDraftBio] = (0, import_react.useState)("");
	const [savingProfile, setSavingProfile] = (0, import_react.useState)(false);
	const [avatarUploading, setAvatarUploading] = (0, import_react.useState)(false);
	const [avatarProgress, setAvatarProgress] = (0, import_react.useState)(0);
	const [avatarPreviewUrl, setAvatarPreviewUrl] = (0, import_react.useState)(null);
	const [statusMsg, setStatusMsg] = (0, import_react.useState)(null);
	const [editingPost, setEditingPost] = (0, import_react.useState)(null);
	const [editPostTitle, setEditPostTitle] = (0, import_react.useState)("");
	const [editPostDesc, setEditPostDesc] = (0, import_react.useState)("");
	const [editPostVisibility, setEditPostVisibility] = (0, import_react.useState)("public");
	const [savingPostEdit, setSavingPostEdit] = (0, import_react.useState)(false);
	const [postMenuTarget, setPostMenuTarget] = (0, import_react.useState)(null);
	const [confirmDeletePost, setConfirmDeletePost] = (0, import_react.useState)(null);
	const [deleteInFlight, setDeleteInFlight] = (0, import_react.useState)(false);
	const [failedPostThumbIds, setFailedPostThumbIds] = (0, import_react.useState)({});
	const quickGalleryInputRef = (0, import_react.useRef)(null);
	const quickAppendModeRef = (0, import_react.useRef)(false);
	const quickPublishLockRef = (0, import_react.useRef)(false);
	const quickAttemptIdRef = (0, import_react.useRef)(null);
	const quickUploadedRef = (0, import_react.useRef)(null);
	const [quickItems, setQuickItems] = (0, import_react.useState)([]);
	const [quickStep, setQuickStep] = (0, import_react.useState)("closed");
	const [quickCaption, setQuickCaption] = (0, import_react.useState)("");
	const [quickUploading, setQuickUploading] = (0, import_react.useState)(false);
	const [quickProgress, setQuickProgress] = (0, import_react.useState)(0);
	const [quickError, setQuickError] = (0, import_react.useState)(null);
	const [failedPreviewIds, setFailedPreviewIds] = (0, import_react.useState)({});
	const [viewingPost, setViewingPost] = (0, import_react.useState)(null);
	const revokeQuickItems = (0, import_react.useCallback)((items) => {
		items.forEach((it) => {
			if (it.previewUrl.startsWith("blob:")) try {
				URL.revokeObjectURL(it.previewUrl);
			} catch {}
		});
	}, []);
	const closeQuickFlow = (0, import_react.useCallback)(() => {
		if (quickPublishLockRef.current) return;
		setQuickItems((prev) => {
			revokeQuickItems(prev);
			return [];
		});
		setQuickStep("closed");
		setQuickCaption("");
		setQuickProgress(0);
		setQuickError(null);
		setFailedPreviewIds({});
		quickAttemptIdRef.current = null;
		quickUploadedRef.current = null;
	}, [revokeQuickItems]);
	const handleOpenQuickGallery = (append = false) => {
		soundService.playClick();
		setQuickError(null);
		quickAppendModeRef.current = append;
		if (quickGalleryInputRef.current) {
			quickGalleryInputRef.current.value = "";
			quickGalleryInputRef.current.click();
		}
	};
	const handleQuickFilesSelected = async (e) => {
		const inputEl = e.currentTarget || e.target;
		const incoming = inputEl.files ? Array.from(inputEl.files) : [];
		inputEl.value = "";
		if (incoming.length === 0) return;
		const maxItems = 10;
		const isAppend = quickAppendModeRef.current;
		const currentCount = isAppend ? quickItems.length : 0;
		const available = maxItems - currentCount;
		if (available <= 0) {
			setQuickError(`You can select up to ${maxItems} items per post.`);
			setQuickStep("preview");
			return;
		}
		const accepted = [];
		let firstReject = null;
		for (const rawFile of incoming.slice(0, available)) {
			let mime = (rawFile.type || "").split(";")[0].trim().toLowerCase();
			if (mime === "application/octet-stream") mime = "";
			let isVideo = mime.startsWith("video/") || /\.(mp4|mov|m4v|webm|3gp|mkv)$/i.test(rawFile.name || "");
			let isPhoto = mime.startsWith("image/") || /\.(jpe?g|png|webp|gif|heic|heif)$/i.test(rawFile.name || "");
			let fileToUse = rawFile;
			if (!isVideo && !isPhoto) {
				const sniffed = await sniffMediaMimeFromFile(rawFile);
				if (sniffed) {
					mime = sniffed;
					isVideo = sniffed.startsWith("video/");
					isPhoto = sniffed.startsWith("image/");
					const fallbackExt = isVideo ? sniffed.includes("quicktime") ? "mov" : sniffed.includes("webm") ? "webm" : "mp4" : sniffed.includes("png") ? "png" : sniffed.includes("webp") ? "webp" : "jpg";
					const safeName = rawFile.name && /\.[a-z0-9]+$/i.test(rawFile.name) ? rawFile.name : `${rawFile.name || `gallery_${Date.now()}`}.${fallbackExt}`;
					try {
						fileToUse = new File([rawFile], safeName, {
							type: sniffed,
							lastModified: rawFile.lastModified || Date.now()
						});
					} catch {
						fileToUse = rawFile;
					}
				}
			}
			if (!isVideo && !isPhoto) {
				if (!firstReject) firstReject = "Please select photo (JPG, PNG, WebP) or video (MP4, MOV, WebM, 3GP) files.";
				continue;
			}
			const check = validateSelectedMediaFile(fileToUse, isVideo ? "video" : "photo", isVideo ? void 0 : 10);
			if (!check.valid) {
				if (!firstReject) firstReject = check.error || "Selected file could not be added.";
				continue;
			}
			accepted.push({
				id: `qm_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
				file: fileToUse,
				previewUrl: URL.createObjectURL(fileToUse),
				kind: isVideo ? "video" : "photo"
			});
		}
		if (accepted.length === 0) {
			if (currentCount === 0) setStatusMsg({
				type: "error",
				text: firstReject || "No supported photo or video files were selected."
			});
			else {
				setQuickError(firstReject || "No supported photo or video files were added.");
				setQuickStep("preview");
			}
			return;
		}
		quickAttemptIdRef.current = null;
		quickUploadedRef.current = null;
		if (!isAppend) {
			setFailedPreviewIds({});
			setQuickItems((prev) => {
				revokeQuickItems(prev);
				return accepted;
			});
		} else setQuickItems((prev) => [...prev, ...accepted].slice(0, maxItems));
		setQuickError(firstReject);
		setQuickStep("preview");
	};
	const handleRemoveQuickItem = (itemId) => {
		if (quickPublishLockRef.current) return;
		setQuickItems((prev) => {
			const target = prev.find((it) => it.id === itemId);
			if (target && target.previewUrl.startsWith("blob:")) try {
				URL.revokeObjectURL(target.previewUrl);
			} catch {}
			const next = prev.filter((it) => it.id !== itemId);
			quickUploadedRef.current = null;
			quickAttemptIdRef.current = null;
			if (next.length === 0) {
				setQuickStep("closed");
				setQuickCaption("");
				setQuickError(null);
			}
			return next;
		});
	};
	const handleQuickPublish = async () => {
		if (quickPublishLockRef.current || quickItems.length === 0) return;
		quickPublishLockRef.current = true;
		setQuickUploading(true);
		setQuickProgress(2);
		setQuickError(null);
		try {
			const guestRes = await ensureGuestOrAuthenticatedSession();
			if (!guestRes.ok || !guestRes.uid) {
				if (onOpenAuth) {
					pendingQuickRetryRef.current = true;
					onOpenAuth();
				}
				setQuickError(guestRes.error || "Unable to establish a Cloudflare guest session right now.");
				setQuickUploading(false);
				quickPublishLockRef.current = false;
				return;
			}
			if (!quickAttemptIdRef.current) quickAttemptIdRef.current = `vlog_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
			const vlogId = quickAttemptIdRef.current;
			const verifiedUid = guestRes.uid;
			const caption = quickCaption.trim().slice(0, 120);
			const isSingle = quickItems.length === 1;
			const singleItem = quickItems[0];
			const res = await submitVlog({
				uid: verifiedUid,
				creatorName: displayName || currentUser?.displayName || "Guest",
				creatorPhotoURL: photoURL || currentUser?.photoURL || "",
				title: caption,
				description: "",
				category: "other",
				vlogId,
				idempotencyKey: `pub_${verifiedUid}_${vlogId}`,
				allowEmptyCaption: true,
				mediaKind: isSingle ? singleItem.kind === "video" ? "video" : "photo" : "carousel",
				videoType: isSingle ? singleItem.kind === "video" ? "upload" : "photo" : "carousel",
				videoBlob: isSingle && singleItem.kind === "video" ? singleItem.file : void 0,
				photoBlob: isSingle && singleItem.kind === "photo" ? singleItem.file : void 0,
				photoBlobs: !isSingle ? quickItems.map((it) => it.file) : void 0,
				isShort: isSingle && singleItem.kind === "video",
				visibility: "public",
				commentPrivacy: "public",
				existingUploadedVideoUrl: isSingle ? quickUploadedRef.current?.url : void 0,
				existingStoragePath: isSingle ? quickUploadedRef.current?.storagePath : void 0,
				onUploadProgress: (pct) => setQuickProgress(pct)
			});
			if (!res.success || !res.vlog) {
				if (isSingle && res.uploadedVideoUrl) quickUploadedRef.current = {
					url: res.uploadedVideoUrl,
					storagePath: res.storagePath
				};
				setQuickError(res.error || "Upload failed. Please tap Publish to retry.");
				setQuickUploading(false);
				quickPublishLockRef.current = false;
				return;
			}
			soundService.playFanfare();
			const targetTab = isSingle && singleItem.kind === "video" ? "reels" : "photos";
			setContentTab(targetTab);
			setPosts((prev) => [res.vlog, ...prev.filter((p) => p.id !== res.vlog.id)]);
			setStatusMsg({
				type: "success",
				text: "Published to your profile and public feed."
			});
			setQuickItems((prev) => {
				revokeQuickItems(prev);
				return [];
			});
			setQuickStep("closed");
			setQuickCaption("");
			setQuickProgress(0);
			quickAttemptIdRef.current = null;
			quickUploadedRef.current = null;
			onPostMutated?.();
			loadPosts();
		} catch (err) {
			setQuickError(err?.message || "Upload failed. Please tap Publish to retry.");
		} finally {
			setQuickUploading(false);
			quickPublishLockRef.current = false;
		}
	};
	(0, import_react.useEffect)(() => {
		if (currentUser?.uid && pendingQuickRetryRef.current && quickItems.length > 0 && !quickUploading) {
			pendingQuickRetryRef.current = false;
			handleQuickPublish();
		}
	}, [currentUser?.uid]);
	(0, import_react.useEffect)(() => {
		const local = readLocalProfilePrefs(prefsScopeUid);
		setDisplayName(currentUser?.displayName || local.displayName || "Guest");
		setBio(local.bio || "");
		setPhotoURL(currentUser?.photoURL || local.photoURL || "");
	}, [
		prefsScopeUid,
		currentUser?.displayName,
		currentUser?.photoURL
	]);
	const loadPosts = (0, import_react.useCallback)(async () => {
		if (!effectiveUid || isLegacyLocalProfileUid(effectiveUid)) {
			setPosts([]);
			return;
		}
		setLoadingPosts(true);
		try {
			const items = await getUserVlogs(effectiveUid);
			setPosts(items);
		} catch {
			setPosts([]);
		} finally {
			setLoadingPosts(false);
		}
	}, [effectiveUid]);
	(0, import_react.useEffect)(() => {
		loadPosts();
	}, [loadPosts, refreshTrigger]);
	const reels = (0, import_react.useMemo)(() => posts.filter((p) => p.mediaKind !== "photo" && p.mediaKind !== "carousel" && p.mediaKind !== "audio" && p.videoType !== "photo" && p.videoType !== "carousel" && p.videoType !== "audio" && p.isShort !== false), [posts]);
	const videos = (0, import_react.useMemo)(() => posts.filter((p) => p.mediaKind !== "photo" && p.mediaKind !== "carousel" && p.mediaKind !== "audio" && p.videoType !== "photo" && p.videoType !== "carousel" && p.videoType !== "audio" && p.isShort === false), [posts]);
	const photos = (0, import_react.useMemo)(() => posts.filter((p) => p.mediaKind === "photo" || p.mediaKind === "carousel" || p.videoType === "photo" || p.videoType === "carousel"), [posts]);
	const audioPosts = (0, import_react.useMemo)(() => posts.filter((p) => p.mediaKind === "audio" || p.videoType === "audio"), [posts]);
	const visiblePosts = contentTab === "reels" ? reels : contentTab === "videos" ? videos : contentTab === "photos" ? photos : audioPosts;
	const totalLikes = (0, import_react.useMemo)(() => posts.reduce((acc, p) => acc + (typeof p.likeCount === "number" ? p.likeCount : 0), 0), [posts]);
	const totalViews = (0, import_react.useMemo)(() => posts.reduce((acc, p) => acc + (typeof p.viewCount === "number" ? p.viewCount : 0), 0), [posts]);
	const handleOpenEditProfile = () => {
		soundService.playClick();
		setStatusMsg(null);
		setDraftName(displayName);
		setDraftBio(bio);
		setIsEditingProfile(true);
	};
	const handleSaveProfile = async (e) => {
		e.preventDefault();
		const cleanName = draftName.trim().slice(0, 60) || "Guest";
		const cleanBio = draftBio.trim().slice(0, 180);
		setSavingProfile(true);
		setStatusMsg(null);
		try {
			const nextPrefs = writeLocalProfilePrefs(prefsScopeUid, {
				displayName: cleanName,
				bio: cleanBio,
				photoURL
			});
			setDisplayName(nextPrefs.displayName);
			setBio(nextPrefs.bio);
			onProfilePrefsChanged?.({
				displayName: nextPrefs.displayName,
				bio: nextPrefs.bio,
				photoURL: nextPrefs.photoURL
			});
			if (effectiveUid && !isLegacyLocalProfileUid(effectiveUid)) {
				const res = await updateCreatorChannelProfile(effectiveUid, {
					channelName: cleanName,
					bio: cleanBio,
					photoURL: photoURL || void 0
				});
				if (!res.success) {
					setStatusMsg({
						type: "error",
						text: res.error || "Profile saved locally; cloud sync is currently unavailable."
					});
					setIsEditingProfile(false);
					return;
				}
			}
			soundService.playSuccess();
			setIsEditingProfile(false);
			setStatusMsg({
				type: "success",
				text: "Profile updated successfully."
			});
		} catch {
			setStatusMsg({
				type: "error",
				text: "Could not save profile changes right now. Please try again."
			});
		} finally {
			setSavingProfile(false);
		}
	};
	const handlePickProfilePhoto = () => {
		if (avatarUploading) return;
		soundService.playClick();
		setStatusMsg(null);
		if (avatarInputRef.current) {
			avatarInputRef.current.value = "";
			avatarInputRef.current.click();
		}
	};
	const handleProfilePhotoSelected = async (e) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file) return;
		const validation = validateSelectedMediaFile(file, "photo", 5);
		if (!validation.valid) {
			setStatusMsg({
				type: "error",
				text: validation.error || "Please pick a valid photo (JPG, PNG, or WebP) under 5 MB."
			});
			return;
		}
		const preview = URL.createObjectURL(file);
		avatarAbortRef.current = false;
		setAvatarPreviewUrl(preview);
		setAvatarUploading(true);
		setAvatarProgress(5);
		setStatusMsg(null);
		try {
			let uploadUid = null;
			const guestRes = await ensureGuestOrAuthenticatedSession();
			if (guestRes.ok && guestRes.uid) uploadUid = guestRes.uid;
			if (!uploadUid) {
				setStatusMsg({
					type: "error",
					text: guestRes.error || "Unable to connect to the Cloudflare session service. Please check your connection and try again."
				});
				return;
			}
			const uploadedUrl = await uploadProfilePhotoToCloudStorage(file, uploadUid, (pct) => {
				if (!avatarAbortRef.current) setAvatarProgress(pct);
			});
			if (avatarAbortRef.current) return;
			const updatedPrefs = writeLocalProfilePrefs(uploadUid, {
				displayName,
				bio,
				photoURL: uploadedUrl
			});
			setPhotoURL(updatedPrefs.photoURL);
			onProfilePrefsChanged?.({
				displayName: updatedPrefs.displayName,
				bio: updatedPrefs.bio,
				photoURL: updatedPrefs.photoURL
			});
			await updateCreatorChannelProfile(uploadUid, { photoURL: uploadedUrl });
			soundService.playSuccess();
			setStatusMsg({
				type: "success",
				text: "Profile photo updated."
			});
		} catch (err) {
			if (!avatarAbortRef.current) setStatusMsg({
				type: "error",
				text: err?.message || "Profile photo upload failed. Please try again."
			});
		} finally {
			setAvatarUploading(false);
			setAvatarProgress(0);
			setAvatarPreviewUrl(null);
			try {
				URL.revokeObjectURL(preview);
			} catch {}
		}
	};
	const handleCancelAvatarUpload = () => {
		avatarAbortRef.current = true;
		setAvatarUploading(false);
		setAvatarProgress(0);
		setAvatarPreviewUrl(null);
		setStatusMsg({
			type: "error",
			text: "Photo upload cancelled."
		});
	};
	const formatPostDateShort = (iso) => {
		if (!iso) return "";
		const ts = new Date(iso).getTime();
		if (!Number.isFinite(ts)) return "";
		const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1e3));
		if (diffSec < 60) return "Just now";
		if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
		if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
		if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
		try {
			return new Date(ts).toLocaleDateString(void 0, {
				month: "short",
				day: "numeric"
			});
		} catch {
			return "";
		}
	};
	const openEditPost = (post) => {
		soundService.playClick();
		setStatusMsg(null);
		setPostMenuTarget(null);
		setEditingPost(post);
		setEditPostTitle(post.title || "");
		setEditPostDesc(post.description || "");
		setEditPostVisibility(post.visibility || "public");
	};
	const handleSavePostEdit = async (e) => {
		e.preventDefault();
		if (!editingPost) return;
		const ownerUid = effectiveUid;
		if (!Boolean(ownerUid && editingPost.uid === ownerUid || isAuthorizedAdmin) || !ownerUid) {
			setStatusMsg({
				type: "error",
				text: "You can only edit your own posts."
			});
			setEditingPost(null);
			return;
		}
		setSavingPostEdit(true);
		try {
			const res = await updateUserVlog({
				vlogId: editingPost.id,
				uid: editingPost.uid || ownerUid,
				title: editPostTitle,
				description: editPostDesc,
				visibility: editPostVisibility
			});
			if (!res.success) {
				setStatusMsg({
					type: "error",
					text: res.error || "Could not update post."
				});
				return;
			}
			setEditingPost(null);
			soundService.playSuccess();
			setStatusMsg({
				type: "success",
				text: "Post updated."
			});
			await loadPosts();
			onPostMutated?.();
		} finally {
			setSavingPostEdit(false);
		}
	};
	const handleConfirmDeletePost = async (post) => {
		if (!Boolean(effectiveUid && post.uid === effectiveUid || isAuthorizedAdmin)) {
			setStatusMsg({
				type: "error",
				text: "You can only delete your own posts."
			});
			setConfirmDeletePost(null);
			return;
		}
		setDeleteInFlight(true);
		try {
			if (!await deleteVlog(post.id)) {
				setStatusMsg({
					type: "error",
					text: "Could not delete post right now."
				});
				return;
			}
			setConfirmDeletePost(null);
			setPostMenuTarget(null);
			setViewingPost((prev) => prev?.id === post.id ? null : prev);
			soundService.playClick();
			setStatusMsg({
				type: "success",
				text: "Post deleted."
			});
			await loadPosts();
			onPostMutated?.();
		} finally {
			setDeleteInFlight(false);
		}
	};
	const displayedAvatar = avatarPreviewUrl || photoURL;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-slate-950 text-white pb-28",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "sticky top-0 z-20 px-4 py-3 bg-slate-950/90 backdrop-blur-md border-b border-white/10 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-base font-black tracking-tight text-white",
					children: seniorMode ? "پروفائل" : "Profile"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-pink-300/80 font-medium",
					children: currentUser?.email ? "Synced JoyEarn Account" : "JoyEarn Profile"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center gap-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onOpenSettings,
						"aria-label": "Open Settings",
						className: "w-9 h-9 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-slate-100 flex items-center justify-center active:scale-95 transition-transform",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "w-4 h-4" })
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: avatarInputRef,
				type: "file",
				accept: "image/jpeg,image/png,image/webp,image/*",
				onChange: handleProfilePhotoSelected,
				className: "hidden"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: quickGalleryInputRef,
				type: "file",
				multiple: true,
				accept: "image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm,video/3gpp,image/*,video/*",
				onChange: handleQuickFilesSelected,
				className: "hidden"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "px-4 pt-6 pb-4 text-center space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative inline-block",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-24 h-24 rounded-full p-[3px] bg-gradient-to-tr from-[#ec0078] via-purple-500 to-fuchsia-400 shadow-lg shadow-purple-700/30 mx-auto",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-full h-full rounded-full overflow-hidden bg-slate-900 flex items-center justify-center",
								children: displayedAvatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: displayedAvatar,
									alt: displayName,
									className: "w-full h-full object-cover"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-10 h-10 text-pink-300" })
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handlePickProfilePhoto,
							disabled: avatarUploading,
							"aria-label": "Change profile photo",
							className: "absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#ec0078] hover:bg-pink-500 text-white border-2 border-slate-950 flex items-center justify-center shadow-md disabled:opacity-60",
							children: avatarUploading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-3.5 h-3.5" })
						})]
					}),
					avatarUploading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "max-w-xs mx-auto bg-white/5 border border-pink-500/30 rounded-xl p-2.5 space-y-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-[11px] font-bold text-pink-300",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Uploading photo..." }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "tabular-nums",
									children: [avatarProgress, "%"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-full h-1.5 bg-white/10 rounded-full overflow-hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-full bg-gradient-to-r from-[#ec0078] to-purple-500 transition-all",
									style: { width: `${Math.max(4, avatarProgress)}%` }
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handleCancelAvatarUpload,
								className: "text-[11px] font-bold text-rose-300 hover:text-rose-200",
								children: "Cancel Upload"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-xl font-black text-white",
							children: displayName
						}), bio && bio.trim().length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-300 max-w-xs mx-auto leading-relaxed",
							children: bio
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-3 gap-2 max-w-xs mx-auto pt-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-white/5 border border-white/10 py-2.5 px-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-lg font-black text-white tabular-nums",
									children: posts.length
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] font-bold uppercase tracking-wide text-slate-400",
									children: "Posts"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-white/5 border border-white/10 py-2.5 px-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-lg font-black text-pink-400 tabular-nums",
									children: totalLikes
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] font-bold uppercase tracking-wide text-slate-400",
									children: "Likes"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-white/5 border border-white/10 py-2.5 px-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-lg font-black text-purple-300 tabular-nums",
									children: totalViews
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] font-bold uppercase tracking-wide text-slate-400",
									children: "Views"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center justify-center gap-2 pt-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleOpenEditProfile,
							className: "px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-black text-white inline-flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "w-3.5 h-3.5 text-pink-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Edit Profile" })]
						})
					}),
					statusMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `mx-auto max-w-sm rounded-xl px-3 py-2 text-xs font-semibold flex items-center gap-2 text-left border ${statusMsg.type === "success" ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-200" : "bg-rose-950/60 border-rose-500/40 text-rose-200"}`,
						children: [
							statusMsg.type === "success" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0 text-emerald-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 text-rose-400" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "flex-1",
								children: statusMsg.text
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setStatusMsg(null),
								"aria-label": "Dismiss message",
								className: "text-slate-300 hover:text-white",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border-y border-white/10 grid grid-cols-4 bg-slate-950",
				children: [
					{
						id: "reels",
						label: "Reels",
						count: reels.length,
						Icon: Film
					},
					{
						id: "videos",
						label: "Videos",
						count: videos.length,
						Icon: Video
					},
					{
						id: "photos",
						label: "Photos",
						count: photos.length,
						Icon: Image
					},
					{
						id: "audio",
						label: "Audio",
						count: audioPosts.length,
						Icon: Mic
					}
				].map(({ id, label, count, Icon }) => {
					const active = contentTab === id;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							soundService.playClick();
							setContentTab(id);
						},
						className: `py-3 text-[11px] font-black flex items-center justify-center gap-1 border-b-2 transition-colors ${active ? "border-[#ec0078] text-white" : "border-transparent text-slate-400 hover:text-slate-200"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: `w-3.5 h-3.5 ${active ? "text-[#ec0078]" : ""}` }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[10px] text-slate-400 tabular-nums",
								children: [
									"(",
									count,
									")"
								]
							})
						]
					}, id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "px-3.5 py-4 max-w-6xl mx-auto",
				children: loadingPosts ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-14 flex flex-col items-center justify-center gap-2.5 text-neutral-400",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-6 h-6 animate-spin text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs font-medium",
						children: "Loading posts..."
					})]
				}) : visiblePosts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-14 px-6 text-center space-y-3 rounded-3xl bg-[#0e0e12] border border-white/10",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-12 h-12 rounded-2xl bg-[#ec0078]/15 flex items-center justify-center mx-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Grid3x3, { className: "w-6 h-6 text-[#ec0078]" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-bold text-white",
							children: contentTab === "reels" ? "No Reels Yet" : contentTab === "videos" ? "No Videos Yet" : contentTab === "photos" ? "No Photos Yet" : "No Voice Posts Yet"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-neutral-400 max-w-xs mx-auto leading-relaxed",
							children: [
								"Tap the pink + button to select",
								" ",
								contentTab === "photos" ? "photos" : contentTab === "audio" ? "media" : "photos or videos",
								" ",
								"from your gallery."
							]
						})]
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
					children: visiblePosts.map((post) => {
						const isCarousel = post.mediaKind === "carousel" || post.videoType === "carousel" || Array.isArray(post.photoUrls) && post.photoUrls.length > 1;
						const isPhoto = isCarousel || post.mediaKind === "photo" || post.videoType === "photo";
						const isAudio = post.mediaKind === "audio" || post.videoType === "audio";
						const isVideoPost = !isPhoto && !isAudio;
						const coverPhoto = (Array.isArray(post.photoUrls) ? post.photoUrls.find((u) => !/#kind=video\b|[?&]kind=video\b/i.test(u)) : void 0) || (!/#kind=video\b|[?&]kind=video\b/i.test(post.videoUrl || "") ? post.videoUrl : void 0) || post.thumbnail;
						const displayImage = isPhoto ? coverPhoto : post.thumbnail;
						const imageFailed = Boolean(failedPostThumbIds[post.id]);
						const canManagePost = Boolean(effectiveUid && post.uid === effectiveUid) || isAuthorizedAdmin;
						const isPrivate = post.visibility === "private";
						const isUnlisted = post.visibility === "unlisted";
						const dateLabel = formatPostDateShort(post.createdAt);
						const itemCount = post.photoUrls?.length || 1;
						const aspectClass = isAudio ? "aspect-[4/3]" : contentTab === "videos" && !post.isShort ? "aspect-video" : "aspect-[4/5]";
						const fallbackTitle = isCarousel ? `${itemCount} items` : isPhoto ? "Photo" : isAudio ? "Voice post" : "Video";
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							className: "group relative rounded-3xl overflow-hidden bg-[#0e0e12] border border-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.45)] flex flex-col transition-transform duration-200",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `relative ${aspectClass} w-full bg-black overflow-hidden`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setViewingPost(post),
									className: "w-full h-full block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#ec0078]",
									"aria-label": post.title || "Open post",
									children: [
										isAudio ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#1f0614] via-[#0e0e12] to-black px-6 text-center",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "w-16 h-16 rounded-full bg-[#ec0078]/20 border border-[#ec0078]/50 flex items-center justify-center shadow-[0_0_28px_rgba(236,0,120,0.28)]",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "w-7 h-7 text-[#ff4da0]" })
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-semibold text-white/90",
												children: "Voice post"
											})]
										}) : displayImage && !imageFailed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: displayImage,
											alt: post.title || fallbackTitle,
											loading: "lazy",
											referrerPolicy: "no-referrer",
											onError: () => setFailedPostThumbIds((prev) => prev[post.id] ? prev : {
												...prev,
												[post.id]: true
											}),
											className: "w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#1a1a22] to-black",
											children: isPhoto ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "w-9 h-9 text-white/35" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-9 h-9 text-white/35" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/30 to-transparent" }),
										isVideoPost && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											className: "pointer-events-none absolute inset-0 flex items-center justify-center",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-12 h-12 rounded-full bg-black/45 backdrop-blur-md border border-white/25 flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-105",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-5 h-5 text-white fill-white ml-0.5" })
											})
										}),
										(isCarousel || isPrivate || isUnlisted) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "pointer-events-none absolute top-3 left-3 flex items-center gap-1.5 text-[11px] font-semibold text-white",
											children: [isCarousel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1 rounded-full bg-black/60 backdrop-blur-md px-2.5 py-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Images, { className: "w-3.5 h-3.5 text-[#ff4da0]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "tabular-nums",
													children: itemCount
												})]
											}), (isPrivate || isUnlisted) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1 rounded-full bg-black/60 backdrop-blur-md px-2.5 py-1",
												children: [isPrivate ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3 h-3 text-white/90" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-3 h-3 text-white/90" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isPrivate ? "Private" : "Unlisted" })]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "pointer-events-none absolute inset-x-0 bottom-0 px-3.5 pb-3 flex items-center justify-between text-xs font-semibold text-white/95 tabular-nums",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: "w-3.5 h-3.5 text-[#ff4da0]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: post.likeCount || 0 })]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5 text-white/80" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: post.viewCount || 0 })]
												})]
											}), post.duration && isVideoPost && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] font-medium text-white/90",
												children: post.duration
											})]
										})
									]
								}), canManagePost && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: (e) => {
										e.stopPropagation();
										soundService.playClick();
										setPostMenuTarget(post);
									},
									"aria-label": "Post options",
									className: "absolute top-2.5 right-2.5 z-10 w-11 h-11 rounded-full bg-black/55 hover:bg-black/75 backdrop-blur-md text-white flex items-center justify-center active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ec0078]",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, { className: "w-5 h-5" })
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setViewingPost(post),
								className: "px-4 py-3.5 text-left space-y-1.5 hover:bg-white/[0.02] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#ec0078]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-[15px] font-bold text-white leading-snug line-clamp-2",
										children: post.title || fallbackTitle
									}),
									post.description && post.description.trim().toLowerCase() !== (post.title || fallbackTitle || "").trim().toLowerCase() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-neutral-400 leading-relaxed line-clamp-2",
										children: post.description
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 pt-0.5 text-xs text-neutral-400 tabular-nums",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate font-medium text-neutral-300",
											children: post.creatorName || displayName || "Creator"
										}), dateLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											children: "·"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "shrink-0",
											children: dateLabel
										})] })]
									})
								]
							})]
						}, post.id);
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "px-2 pt-3 pb-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdBannerSlot, {
					placement: "profile",
					variant: "adaptive_banner",
					userEmail: currentUser?.email,
					seniorMode
				})
			}),
			isEditingProfile && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4",
				onClick: () => !savingProfile && setIsEditingProfile(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSaveProfile,
					onClick: (e) => e.stopPropagation(),
					className: "w-full max-w-md bg-slate-900 border border-white/15 rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-base font-black text-white",
								children: "Edit Profile"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setIsEditingProfile(false),
								className: "w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-slate-300",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "profile-display-name",
								className: "text-xs font-bold text-slate-200",
								children: "Display Name"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "profile-display-name",
								type: "text",
								maxLength: 60,
								value: draftName,
								onChange: (e) => setDraftName(e.target.value),
								placeholder: "Guest",
								className: "w-full rounded-xl bg-slate-950 border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#ec0078]"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "profile-bio",
								className: "text-xs font-bold text-slate-200",
								children: "Bio"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								id: "profile-bio",
								rows: 3,
								maxLength: 180,
								value: draftBio,
								onChange: (e) => setDraftBio(e.target.value),
								placeholder: "Tell viewers about yourself...",
								className: "w-full rounded-xl bg-slate-950 border border-white/15 px-3.5 py-2.5 text-sm text-white resize-none focus:outline-none focus:border-[#ec0078]"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setIsEditingProfile(false),
								className: "flex-1 py-2.5 rounded-xl bg-white/10 text-xs font-bold text-slate-200",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: savingProfile,
								className: "flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#ec0078] to-purple-600 text-xs font-black text-white disabled:opacity-60",
								children: savingProfile ? "Saving..." : "Save Changes"
							})]
						})
					]
				})
			}),
			editingPost && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-[105] bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4",
				onClick: () => !savingPostEdit && setEditingPost(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSavePostEdit,
					onClick: (e) => e.stopPropagation(),
					className: "w-full max-w-md bg-[#121216] border border-white/10 rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-10 h-1 bg-white/20 rounded-full mx-auto sm:hidden" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-base font-bold text-white",
								children: "Edit post"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": "Close edit post",
								onClick: () => setEditingPost(null),
								className: "w-10 h-10 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center text-neutral-300",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "edit-post-title",
								className: "text-xs font-semibold text-neutral-300",
								children: "Title"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "edit-post-title",
								type: "text",
								maxLength: 120,
								value: editPostTitle,
								onChange: (e) => setEditPostTitle(e.target.value),
								placeholder: "Add a title...",
								className: "w-full rounded-2xl bg-black border border-white/12 px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#ec0078]"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "edit-post-desc",
								className: "text-xs font-semibold text-neutral-300",
								children: "Caption"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								id: "edit-post-desc",
								rows: 3,
								maxLength: 400,
								value: editPostDesc,
								onChange: (e) => setEditPostDesc(e.target.value),
								placeholder: "Write a caption...",
								className: "w-full rounded-2xl bg-black border border-white/12 px-4 py-3 text-sm text-white placeholder:text-neutral-500 resize-none focus:outline-none focus:border-[#ec0078]"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "edit-post-visibility",
								className: "text-xs font-semibold text-neutral-300",
								children: "Who can view this post"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								id: "edit-post-visibility",
								value: editPostVisibility,
								onChange: (e) => setEditPostVisibility(e.target.value),
								className: "w-full rounded-2xl bg-black border border-white/12 px-4 py-3 text-sm text-white focus:outline-none focus:border-[#ec0078]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "public",
										children: "Everyone"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "unlisted",
										children: "Only with link"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "private",
										children: "Only me"
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setEditingPost(null),
								className: "flex-1 min-h-[46px] rounded-2xl bg-white/10 hover:bg-white/15 text-sm font-semibold text-white transition-colors",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: savingPostEdit,
								className: "flex-1 min-h-[46px] rounded-2xl bg-[#ec0078] hover:bg-pink-500 text-sm font-bold text-white disabled:opacity-60 transition-colors",
								children: savingPostEdit ? "Saving..." : "Save changes"
							})]
						})
					]
				})
			}),
			postMenuTarget && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-[104] bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4",
				onClick: () => setPostMenuTarget(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					onClick: (e) => e.stopPropagation(),
					role: "dialog",
					"aria-modal": "true",
					"aria-label": "Post options",
					className: "w-full max-w-md bg-[#121216] border border-white/10 rounded-t-3xl sm:rounded-3xl px-4 pt-3 pb-5 shadow-2xl space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-10 h-1 bg-white/25 rounded-full mx-auto mb-3 sm:hidden" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3 px-2 pb-3 border-b border-white/10",
							children: [postMenuTarget.thumbnail ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: postMenuTarget.thumbnail,
								alt: "",
								className: "w-11 h-11 rounded-xl object-cover bg-black shrink-0"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "w-5 h-5 text-white/40" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-bold text-white truncate",
									children: postMenuTarget.title || "Post"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-neutral-400",
									children: postMenuTarget.visibility === "private" ? "Only me" : postMenuTarget.visibility === "unlisted" ? "Only with link" : "Visible to everyone"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-1 space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => openEditPost(postMenuTarget),
								className: "w-full min-h-[54px] px-3 rounded-2xl hover:bg-white/[0.06] active:bg-white/10 flex items-center gap-3.5 text-left transition-colors",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "w-4.5 h-4.5 text-white" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[15px] font-semibold text-white",
									children: "Edit post"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									const target = postMenuTarget;
									setPostMenuTarget(null);
									setConfirmDeletePost(target);
								},
								className: "w-full min-h-[54px] px-3 rounded-2xl hover:bg-[#ec0078]/12 active:bg-[#ec0078]/20 flex items-center gap-3.5 text-left transition-colors",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-10 h-10 rounded-full bg-[#ec0078]/15 flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4.5 h-4.5 text-[#ff4da0]" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[15px] font-semibold text-[#ff4da0]",
									children: "Delete post"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setPostMenuTarget(null),
							className: "w-full min-h-[48px] rounded-2xl bg-white/10 hover:bg-white/15 text-sm font-semibold text-white transition-colors",
							children: "Cancel"
						})
					]
				})
			}),
			confirmDeletePost && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-[110] bg-black/75 backdrop-blur-xs flex items-center justify-center p-5",
				onClick: () => !deleteInFlight && setConfirmDeletePost(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					onClick: (e) => e.stopPropagation(),
					role: "alertdialog",
					"aria-modal": "true",
					"aria-labelledby": "confirm-delete-title",
					className: "w-full max-w-sm bg-[#121216] border border-white/12 rounded-3xl p-6 shadow-2xl space-y-5 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-12 h-12 rounded-full bg-[#ec0078]/15 flex items-center justify-center mx-auto",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-5 h-5 text-[#ff4da0]" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								id: "confirm-delete-title",
								className: "text-lg font-bold text-white",
								children: "Delete this post?"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-neutral-400 leading-relaxed",
								children: "This will permanently remove your post. You won't be able to undo this action."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: deleteInFlight,
								onClick: () => setConfirmDeletePost(null),
								className: "flex-1 min-h-[46px] rounded-2xl bg-white/10 hover:bg-white/15 text-sm font-semibold text-white disabled:opacity-60 transition-colors",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: deleteInFlight,
								onClick: () => void handleConfirmDeletePost(confirmDeletePost),
								className: "flex-1 min-h-[46px] rounded-2xl bg-[#ec0078] hover:bg-pink-500 text-sm font-bold text-white disabled:opacity-60 inline-flex items-center justify-center gap-2 transition-colors",
								children: [deleteInFlight && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: deleteInFlight ? "Deleting..." : "Delete" })]
							})]
						})
					]
				})
			}),
			quickStep !== "closed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-[90] bg-black/85 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					onClick: (e) => e.stopPropagation(),
					className: "w-full max-w-md bg-slate-900 border border-pink-500/35 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "px-4 py-3 border-b border-white/10 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-black text-white",
								children: quickStep === "preview" ? `Selected Media (${quickItems.length})` : "Add Caption (Optional)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: quickUploading,
								onClick: closeQuickFlow,
								"aria-label": "Close upload",
								className: "w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-slate-200 disabled:opacity-40",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4 overflow-y-auto space-y-3 flex-1",
							children: [quickStep === "preview" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-3 gap-2",
								children: quickItems.map((item, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative aspect-square rounded-xl overflow-hidden bg-black border border-white/15",
									children: [
										failedPreviewIds[item.id] ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "w-full h-full flex flex-col items-center justify-center gap-1 bg-slate-800 text-slate-300 px-2 text-center",
											children: [item.kind === "video" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-6 h-6 text-pink-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "w-6 h-6 text-pink-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] font-bold truncate max-w-full",
												children: item.file.name || (item.kind === "video" ? "Video" : "Photo")
											})]
										}) : item.kind === "video" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
											src: item.previewUrl,
											muted: true,
											playsInline: true,
											preload: "metadata",
											onError: () => setFailedPreviewIds((prev) => ({
												...prev,
												[item.id]: true
											})),
											className: "w-full h-full object-cover"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: item.previewUrl,
											alt: `Selected media ${idx + 1}`,
											onError: () => setFailedPreviewIds((prev) => ({
												...prev,
												[item.id]: true
											})),
											className: "w-full h-full object-cover"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "absolute top-1 left-1 min-w-[20px] h-5 px-1 rounded-md bg-black/75 text-[10px] font-black text-white flex items-center justify-center",
											children: idx + 1
										}),
										item.kind === "video" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "absolute bottom-1 left-1 px-1.5 py-0.5 rounded-md bg-black/75 text-[9px] font-black text-pink-300 inline-flex items-center gap-0.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-2.5 h-2.5" }), " Video"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => handleRemoveQuickItem(item.id),
											"aria-label": `Remove item ${idx + 1}`,
											className: "absolute top-1 right-1 w-6 h-6 rounded-full bg-black/80 text-white flex items-center justify-center",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
										})
									]
								}, item.id))
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 pt-1",
								children: [quickItems.length < 10 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => handleOpenQuickGallery(true),
									className: "flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white",
									children: "Add More"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => handleOpenQuickGallery(false),
									className: "flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-slate-200",
									children: "Change Selection"
								})]
							})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex items-center gap-2 overflow-x-auto pb-1",
										children: quickItems.map((item, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "relative w-16 h-16 shrink-0 rounded-xl overflow-hidden bg-black border border-white/15",
											children: failedPreviewIds[item.id] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "w-full h-full flex items-center justify-center bg-slate-800 text-pink-400",
												children: item.kind === "video" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-5 h-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "w-5 h-5" })
											}) : item.kind === "video" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
												src: item.previewUrl,
												muted: true,
												playsInline: true,
												preload: "metadata",
												onError: () => setFailedPreviewIds((prev) => ({
													...prev,
													[item.id]: true
												})),
												className: "w-full h-full object-cover"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: item.previewUrl,
												alt: `Selected media ${idx + 1}`,
												onError: () => setFailedPreviewIds((prev) => ({
													...prev,
													[item.id]: true
												})),
												className: "w-full h-full object-cover"
											})
										}, item.id))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										rows: 3,
										maxLength: 120,
										disabled: quickUploading,
										value: quickCaption,
										onChange: (e) => setQuickCaption(e.target.value),
										placeholder: "Write a caption (optional)",
										className: "w-full rounded-2xl bg-slate-950 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 resize-none focus:outline-none focus:border-[#ec0078]"
									}),
									quickUploading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl bg-white/5 border border-pink-500/30 p-2.5 space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between text-[11px] font-bold text-pink-300",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Uploading & publishing..." }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "tabular-nums",
												children: [quickProgress, "%"]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-full h-1.5 bg-white/10 rounded-full overflow-hidden",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-full bg-[#ec0078] transition-all duration-200",
												style: { width: `${Math.max(4, quickProgress)}%` }
											})
										})]
									})
								]
							}), quickError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl bg-rose-950/70 border border-rose-500/40 px-3 py-2 text-xs text-rose-200 flex items-start gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 mt-0.5 text-rose-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: quickError })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "px-4 py-3 border-t border-white/10 flex items-center gap-2",
							children: quickStep === "preview" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: quickItems.length === 0,
								onClick: () => {
									soundService.playClick();
									setQuickError(null);
									setQuickStep("caption");
								},
								className: "w-full py-3 rounded-2xl bg-[#ec0078] hover:bg-pink-500 text-sm font-black text-white disabled:opacity-50",
								children: "Next"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: quickUploading,
								onClick: () => {
									setQuickError(null);
									setQuickStep("preview");
								},
								className: "px-4 py-3 rounded-2xl bg-white/10 text-xs font-bold text-slate-200 disabled:opacity-50",
								children: "Back"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: quickUploading || quickItems.length === 0,
								onClick: () => void handleQuickPublish(),
								className: "flex-1 py-3 rounded-2xl bg-[#ec0078] hover:bg-pink-500 text-sm font-black text-white disabled:opacity-50 inline-flex items-center justify-center gap-2",
								children: [quickUploading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: quickUploading ? "Publishing..." : quickError ? "Retry Publish" : "Publish" })]
							})] })
						})
					]
				})
			}),
			viewingPost && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fixed inset-0 z-[95] bg-black/95 flex flex-col",
				onClick: () => setViewingPost(null),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-3 flex items-center justify-between gap-2 border-b border-white/10",
					onClick: (e) => e.stopPropagation(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-bold text-white truncate pr-2 flex-1",
						children: viewingPost.title || viewingPost.creatorName || "Post"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 shrink-0",
						children: [(effectiveUid && viewingPost.uid === effectiveUid || isAuthorizedAdmin) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								setPostMenuTarget(viewingPost);
							},
							"aria-label": "Post options",
							className: "w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, { className: "w-5 h-5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setViewingPost(null),
							"aria-label": "Close preview",
							className: "w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 min-h-0 flex items-center justify-center p-2",
					onClick: (e) => e.stopPropagation(),
					children: viewingPost.mediaKind === "audio" || viewingPost.videoType === "audio" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-full max-w-sm rounded-2xl bg-slate-900 border border-white/15 p-6 space-y-4 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "w-10 h-10 text-pink-400 mx-auto" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
							src: viewingPost.audioUrl || viewingPost.videoUrl,
							controls: true,
							className: "w-full"
						})]
					}) : viewingPost.mediaKind === "carousel" || viewingPost.videoType === "carousel" || viewingPost.mediaKind === "photo" || viewingPost.videoType === "photo" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MediaPostCarousel, {
						photoUrls: Array.isArray(viewingPost.photoUrls) && viewingPost.photoUrls.length > 0 ? viewingPost.photoUrls : viewingPost.videoUrl ? [viewingPost.videoUrl] : [],
						alt: viewingPost.title || "Post media"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
						src: (viewingPost.videoUrl || "").replace(/#kind=video$/i, ""),
						poster: viewingPost.thumbnail,
						controls: true,
						playsInline: true,
						preload: "metadata",
						className: "w-full h-full max-h-[82vh] object-contain bg-black"
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => handleOpenQuickGallery(false),
				"aria-label": "Upload from Gallery",
				className: "fixed bottom-20 right-4 z-30 w-14 h-14 rounded-full bg-[#ec0078] hover:bg-pink-500 text-white shadow-xl shadow-pink-600/40 flex items-center justify-center active:scale-95 transition-transform",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-7 h-7 stroke-[2.6]" })
			})
		]
	});
};
export { ProfilePage };

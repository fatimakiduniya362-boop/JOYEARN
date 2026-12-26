import { a as __toESM, r as __exportAll } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { Bn as ChevronDown, Bt as Images, Ht as ImagePlus, I as Sparkles, In as CircleAlert, N as Square, Nn as CircleCheck, Rn as ChevronRight, T as Trash2, Xt as Globe, Z as Scissors, _t as Mic, at as Play, er as Bookmark, it as Plus, jt as Lock, l as Volume2, lt as Pause, nn as Film, on as Eye, qn as Captions, qt as Hash, r as X, sn as EyeOff, tt as RefreshCw, v as Upload, zn as ChevronLeft } from "./vendor-ui-JvhZ-o4O.js";
import { En as VLOG_CATEGORIES, Fn as checkVlogContentSafety, Fr as generateVideoThumbnail, Lr as getVideoMetadata, S as hasAcceptedUgcTerms, _ as acceptUgcTerms, en as adMobManager, nn as soundService, ri as validateSelectedMediaFile, xr as submitVlog, zr as MAX_VIDEO_FILE_BYTES } from "./index-C-t0lOK-.js";
import { a as parseHashtagsInput, i as loadDraftVideoBlob, n as extractHashtagsFromText, o as saveStudioDraft, s as VideoEditorModal, t as deleteStudioDraft } from "./vlogStudioService-USy0i2_L.js";
import { t as ChunkedUploadController } from "./platformApiService-BGTnIm-3.js";
import { o as ensureGuestOrAuthenticatedSession } from "./googleAuth-D8hgxRPd.js";
import { g as mapEntertainmentCategoryToVlogCategory, m as FUNNY_ENTERTAINMENT_CATEGORIES } from "./data-content-Bg0Fh9HE.js";
// src/components/GalleryUploadModal.tsx
var GalleryUploadModal_exports = /* @__PURE__ */ __exportAll({ GalleryUploadModal: () => GalleryUploadModal });
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var MAX_VIDEO_MB = Math.round(MAX_VIDEO_FILE_BYTES / 1048576);
var MAX_CAROUSEL_PHOTOS = 10;
function formatTimer(sec) {
	const m = Math.floor(sec / 60);
	const s = Math.floor(sec % 60);
	return `${m}:${String(s).padStart(2, "0")}`;
}
var GalleryUploadModal = ({ isOpen, onClose, currentUser, initialFile = null, initialDraft = null, onPublished, onRequireAuth }) => {
	const videoInputRef = (0, import_react.useRef)(null);
	const photoInputRef = (0, import_react.useRef)(null);
	const audioInputRef = (0, import_react.useRef)(null);
	const thumbInputRef = (0, import_react.useRef)(null);
	const previewVideoRef = (0, import_react.useRef)(null);
	const publishLockRef = (0, import_react.useRef)(false);
	const pendingAuthRetryRef = (0, import_react.useRef)(false);
	const uploadControllerRef = (0, import_react.useRef)(null);
	const retryVlogIdRef = (0, import_react.useRef)(void 0);
	const uploadedMediaCacheRef = (0, import_react.useRef)(null);
	const mediaRecorderRef = (0, import_react.useRef)(null);
	const mediaStreamRef = (0, import_react.useRef)(null);
	const recordedChunksRef = (0, import_react.useRef)([]);
	const recordTimerRef = (0, import_react.useRef)(null);
	const [mode, setMode] = (0, import_react.useState)("video");
	const [selectedBlob, setSelectedBlob] = (0, import_react.useState)(null);
	const [selectedFileName, setSelectedFileName] = (0, import_react.useState)("");
	const [previewUrl, setPreviewUrl] = (0, import_react.useState)(null);
	const [photos, setPhotos] = (0, import_react.useState)([]);
	const [audioBlob, setAudioBlob] = (0, import_react.useState)(null);
	const [audioPreviewUrl, setAudioPreviewUrl] = (0, import_react.useState)(null);
	const [audioFileName, setAudioFileName] = (0, import_react.useState)("");
	const [audioDuration, setAudioDuration] = (0, import_react.useState)("");
	const [isRecordingAudio, setIsRecordingAudio] = (0, import_react.useState)(false);
	const [recordingSeconds, setRecordingSeconds] = (0, import_react.useState)(0);
	const [videoVolume, setVideoVolume] = (0, import_react.useState)(100);
	const [voiceVolume, setVoiceVolume] = (0, import_react.useState)(100);
	const [thumbnailDataUrl, setThumbnailDataUrl] = (0, import_react.useState)("");
	const [videoDuration, setVideoDuration] = (0, import_react.useState)("");
	const [isShortVideo, setIsShortVideo] = (0, import_react.useState)(true);
	const [title, setTitle] = (0, import_react.useState)("");
	const [description, setDescription] = (0, import_react.useState)("");
	const [hashtagsInput, setHashtagsInput] = (0, import_react.useState)("");
	const [captionsText, setCaptionsText] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("other");
	const [entertainmentCategory, setEntertainmentCategory] = (0, import_react.useState)("");
	const [visibility, setVisibility] = (0, import_react.useState)("public");
	const [commentPrivacy, setCommentPrivacy] = (0, import_react.useState)("public");
	const [isEditorOpen, setIsEditorOpen] = (0, import_react.useState)(false);
	const [showMoreOptions, setShowMoreOptions] = (0, import_react.useState)(false);
	const [showPublishPreview, setShowPublishPreview] = (0, import_react.useState)(false);
	const [activeDraftId, setActiveDraftId] = (0, import_react.useState)(void 0);
	const [activeDraftBlobKey, setActiveDraftBlobKey] = (0, import_react.useState)(void 0);
	const [isUploading, setIsUploading] = (0, import_react.useState)(false);
	const [isUploadPaused, setIsUploadPaused] = (0, import_react.useState)(false);
	const [uploadStatus, setUploadStatus] = (0, import_react.useState)("idle");
	const [uploadProgress, setUploadProgress] = (0, import_react.useState)(0);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const [successMsg, setSuccessMsg] = (0, import_react.useState)(null);
	const [acceptedTerms, setAcceptedTerms] = (0, import_react.useState)(() => hasAcceptedUgcTerms());
	const stopAudioStream = () => {
		if (recordTimerRef.current !== null) {
			window.clearInterval(recordTimerRef.current);
			recordTimerRef.current = null;
		}
		if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") try {
			mediaRecorderRef.current.stop();
		} catch {}
		mediaRecorderRef.current = null;
		if (mediaStreamRef.current) {
			mediaStreamRef.current.getTracks().forEach((t) => t.stop());
			mediaStreamRef.current = null;
		}
		setIsRecordingAudio(false);
	};
	const revokeUrlSafe = (url) => {
		if (url && url.startsWith("blob:")) try {
			URL.revokeObjectURL(url);
		} catch {}
	};
	const clearPhotos = () => {
		photos.forEach((p) => revokeUrlSafe(p.previewUrl));
		setPhotos([]);
	};
	const clearAudio = () => {
		stopAudioStream();
		revokeUrlSafe(audioPreviewUrl);
		setAudioBlob(null);
		setAudioPreviewUrl(null);
		setAudioFileName("");
		setAudioDuration("");
		setRecordingSeconds(0);
	};
	const loadVideoIntoPreview = async (file, fileName, options) => {
		setErrorMsg(null);
		setSuccessMsg(null);
		const asFile = file instanceof File ? file : new File([file], fileName || `joyearn_video_${Date.now()}.mp4`, { type: file.type || "video/mp4" });
		const validation = validateSelectedMediaFile(asFile, "video");
		if (!validation.valid) {
			setErrorMsg(validation.error || "Please select a valid video file (MP4, MOV, WebM, or 3GP).");
			return;
		}
		if (!options?.preserveTitle) {
			retryVlogIdRef.current = void 0;
			uploadedMediaCacheRef.current = null;
		}
		revokeUrlSafe(previewUrl);
		const url = URL.createObjectURL(asFile);
		setMode("video");
		setSelectedBlob(asFile);
		setSelectedFileName(asFile.name);
		setPreviewUrl(url);
		if (!options?.preserveTitle && !title.trim()) {
			const cleaned = asFile.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").slice(0, 80);
			if (cleaned) setTitle(cleaned);
		}
		try {
			const [meta, thumb] = await Promise.all([getVideoMetadata(asFile), generateVideoThumbnail(asFile)]);
			if (meta.formattedDuration && meta.formattedDuration !== "0:00") setVideoDuration(meta.formattedDuration);
			setIsShortVideo(meta.isShort);
			if (thumb && (!options?.preserveThumbnail || !thumbnailDataUrl)) setThumbnailDataUrl(thumb);
		} catch {}
	};
	const addPhotoFiles = (fileList) => {
		setErrorMsg(null);
		const incoming = Array.from(fileList);
		if (incoming.length === 0) return;
		const validEntries = [];
		const remainingSlots = MAX_CAROUSEL_PHOTOS - photos.length;
		if (remainingSlots <= 0) {
			setErrorMsg(`You can add up to ${MAX_CAROUSEL_PHOTOS} photos per post.`);
			return;
		}
		for (const file of incoming.slice(0, remainingSlots)) {
			const check = validateSelectedMediaFile(file, "photo", 10);
			if (!check.valid) {
				setErrorMsg(check.error || "Only JPG, PNG, or WebP photos under 10 MB are allowed.");
				continue;
			}
			validEntries.push({
				id: `ph_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
				file,
				previewUrl: URL.createObjectURL(file)
			});
		}
		if (validEntries.length > 0) {
			setMode("photos");
			setPhotos((prev) => [...prev, ...validEntries]);
			if (!title.trim()) {
				const cleaned = validEntries[0].file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").slice(0, 80);
				if (cleaned) setTitle(cleaned);
			}
		}
	};
	const movePhoto = (idx, direction) => {
		setPhotos((prev) => {
			const nextIdx = idx + direction;
			if (nextIdx < 0 || nextIdx >= prev.length) return prev;
			const copy = [...prev];
			const [moved] = copy.splice(idx, 1);
			copy.splice(nextIdx, 0, moved);
			return copy;
		});
	};
	const removePhoto = (id) => {
		setPhotos((prev) => {
			const target = prev.find((p) => p.id === id);
			if (target) revokeUrlSafe(target.previewUrl);
			return prev.filter((p) => p.id !== id);
		});
	};
	const handleStartAudioRecording = async () => {
		setErrorMsg(null);
		if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
			setErrorMsg("Voice recording is not supported on this device/browser. Upload an audio file instead.");
			return;
		}
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
			mediaStreamRef.current = stream;
			recordedChunksRef.current = [];
			const chosenMime = [
				"audio/webm;codecs=opus",
				"audio/webm",
				"audio/mp4",
				"audio/ogg"
			].find((m) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m));
			const recorder = chosenMime ? new MediaRecorder(stream, { mimeType: chosenMime }) : new MediaRecorder(stream);
			mediaRecorderRef.current = recorder;
			setRecordingSeconds(0);
			setIsRecordingAudio(true);
			const startedAt = Date.now();
			recordTimerRef.current = window.setInterval(() => {
				const elapsed = Math.floor((Date.now() - startedAt) / 1e3);
				setRecordingSeconds(elapsed);
				if (elapsed >= 180) recorder.stop();
			}, 300);
			recorder.ondataavailable = (ev) => {
				if (ev.data && ev.data.size > 0) recordedChunksRef.current.push(ev.data);
			};
			recorder.onstop = () => {
				const elapsedSec = Math.max(1, Math.floor((Date.now() - startedAt) / 1e3));
				if (recordTimerRef.current !== null) {
					window.clearInterval(recordTimerRef.current);
					recordTimerRef.current = null;
				}
				stream.getTracks().forEach((t) => t.stop());
				mediaStreamRef.current = null;
				setIsRecordingAudio(false);
				const mimeType = recorder.mimeType || chosenMime || "audio/webm";
				const blob = new Blob(recordedChunksRef.current, { type: mimeType });
				if (blob.size > 0) {
					revokeUrlSafe(audioPreviewUrl);
					setAudioBlob(blob);
					setAudioPreviewUrl(URL.createObjectURL(blob));
					setAudioFileName(`voice_${Date.now()}.webm`);
					setAudioDuration(formatTimer(elapsedSec));
					if (mode !== "video" && !title.trim()) setTitle("Voice Note");
				}
			};
			recorder.start(250);
		} catch (err) {
			setIsRecordingAudio(false);
			setErrorMsg(err?.name === "NotAllowedError" ? "Microphone permission denied. You can enable it in device settings or upload an audio file instead." : "Could not start voice recording. Try uploading an audio file instead.");
		}
	};
	const handleStopAudioRecording = () => {
		stopAudioStream();
	};
	const handleAudioFileChange = (e) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file) return;
		setErrorMsg(null);
		const mime = (file.type || "").toLowerCase();
		const validExt = /\.(mp3|m4a|wav|ogg|aac|webm)$/i.test(file.name);
		if (!mime.startsWith("audio/") && !validExt) {
			setErrorMsg("Please select a valid audio file (MP3, M4A, WAV, OGG, AAC, or WebM).");
			return;
		}
		if (file.size > 26214400) {
			setErrorMsg("Audio file must be smaller than 25 MB.");
			return;
		}
		revokeUrlSafe(audioPreviewUrl);
		setAudioBlob(file);
		setAudioPreviewUrl(URL.createObjectURL(file));
		setAudioFileName(file.name);
		setAudioDuration("Audio");
		if (mode !== "video" && !title.trim()) {
			const cleaned = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").slice(0, 80);
			if (cleaned) setTitle(cleaned);
		}
	};
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		if (isOpen) {
			ensureGuestOrAuthenticatedSession();
			setAcceptedTerms(hasAcceptedUgcTerms());
			setShowMoreOptions(false);
		}
		if (isOpen && initialDraft) {
			setActiveDraftId(initialDraft.id);
			setActiveDraftBlobKey(initialDraft.videoBlobKey);
			retryVlogIdRef.current = initialDraft.pendingUploadVlogId;
			setTitle(initialDraft.title || "");
			setDescription(initialDraft.description || "");
			setHashtagsInput((initialDraft.hashtags || []).join(" "));
			setCaptionsText(initialDraft.captionsText || "");
			setCategory(initialDraft.category || "other");
			setEntertainmentCategory(initialDraft.entertainmentCategory || "");
			setVisibility(initialDraft.visibility || "public");
			setCommentPrivacy(initialDraft.commentPrivacy || "public");
			if (initialDraft.thumbnailUrl) setThumbnailDataUrl(initialDraft.thumbnailUrl);
			if (initialDraft.duration) setVideoDuration(initialDraft.duration);
			if (initialDraft.videoBlobKey && !initialFile) loadDraftVideoBlob(initialDraft).then((blob) => {
				if (cancelled || !blob) return;
				loadVideoIntoPreview(blob, initialDraft.videoFileName || `${initialDraft.id}.mp4`, {
					preserveTitle: true,
					preserveThumbnail: Boolean(initialDraft.thumbnailUrl)
				});
			});
		}
		if (isOpen && initialFile) {
			const mime = (initialFile.type || "").toLowerCase();
			if (mime.startsWith("image/") || /\.(jpe?g|png|webp)$/i.test(initialFile.name)) addPhotoFiles([initialFile]);
			else if (mime.startsWith("audio/") || /\.(mp3|m4a|wav|ogg|aac)$/i.test(initialFile.name)) {
				if (initialFile.size > 26214400) setErrorMsg("Audio file must be smaller than 25 MB.");
				else {
					revokeUrlSafe(audioPreviewUrl);
					setMode("audio");
					setAudioBlob(initialFile);
					setAudioPreviewUrl(URL.createObjectURL(initialFile));
					setAudioFileName(initialFile.name);
					setAudioDuration("Audio");
					if (!title.trim()) {
						const cleaned = initialFile.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").slice(0, 80);
						if (cleaned) setTitle(cleaned);
					}
				}
			} else loadVideoIntoPreview(initialFile, initialFile.name);
		}
		if (!isOpen) {
			stopAudioStream();
			revokeUrlSafe(previewUrl);
			revokeUrlSafe(audioPreviewUrl);
			photos.forEach((p) => revokeUrlSafe(p.previewUrl));
			publishLockRef.current = false;
			uploadControllerRef.current = null;
			retryVlogIdRef.current = void 0;
			uploadedMediaCacheRef.current = null;
			setMode("video");
			setSelectedBlob(null);
			setSelectedFileName("");
			setPreviewUrl(null);
			setPhotos([]);
			setAudioBlob(null);
			setAudioPreviewUrl(null);
			setAudioFileName("");
			setAudioDuration("");
			setVideoVolume(100);
			setVoiceVolume(100);
			setThumbnailDataUrl("");
			setVideoDuration("");
			setTitle("");
			setDescription("");
			setHashtagsInput("");
			setCaptionsText("");
			setCategory("other");
			setEntertainmentCategory("");
			setVisibility("public");
			setCommentPrivacy("public");
			setActiveDraftId(void 0);
			setActiveDraftBlobKey(void 0);
			setShowPublishPreview(false);
			setUploadProgress(0);
			setIsUploading(false);
			setIsUploadPaused(false);
			setUploadStatus("idle");
			setIsEditorOpen(false);
			setErrorMsg(null);
			setSuccessMsg(null);
		}
		return () => {
			cancelled = true;
		};
	}, [
		isOpen,
		initialFile,
		initialDraft
	]);
	if (!isOpen) return null;
	const parsedHashtags = Array.from(/* @__PURE__ */ new Set([...parseHashtagsInput(hashtagsInput), ...extractHashtagsFromText(`${title} ${description}`)])).slice(0, 12);
	const hasReadyMedia = mode === "video" ? Boolean(selectedBlob) : mode === "photos" ? photos.length > 0 : Boolean(audioBlob);
	const handleSaveDraft = async () => {
		const guestSession = await ensureGuestOrAuthenticatedSession();
		if (!guestSession.ok || !guestSession.uid) {
			setErrorMsg(guestSession.error || "Unable to verify guest session to save drafts right now.");
			return;
		}
		soundService.playClick();
		const saved = await saveStudioDraft({
			id: activeDraftId,
			uid: guestSession.uid,
			title: title.trim() || "Untitled Studio Draft",
			description: description.trim(),
			hashtags: parsedHashtags,
			captionsText: captionsText.trim(),
			category: entertainmentCategory ? mapEntertainmentCategoryToVlogCategory(entertainmentCategory) : category,
			entertainmentCategory: entertainmentCategory || void 0,
			visibility,
			commentPrivacy,
			thumbnailUrl: thumbnailDataUrl || void 0,
			duration: videoDuration || void 0,
			videoBlob: selectedBlob,
			videoBlobKey: activeDraftBlobKey,
			videoFileName: selectedFileName || void 0,
			pendingUploadVlogId: retryVlogIdRef.current
		});
		setActiveDraftId(saved.id);
		setActiveDraftBlobKey(saved.videoBlobKey);
		setSuccessMsg("Draft saved to Creator Studio.");
		setErrorMsg(null);
	};
	const handleTogglePauseUpload = () => {
		const ctrl = uploadControllerRef.current;
		if (!ctrl || !isUploading) return;
		if (ctrl.isPaused()) {
			ctrl.resume();
			setIsUploadPaused(false);
			setUploadStatus("uploading");
		} else {
			ctrl.pause();
			setIsUploadPaused(true);
			setUploadStatus("paused");
		}
	};
	const handleCancelActiveUpload = async () => {
		const ctrl = uploadControllerRef.current;
		if (!ctrl) return;
		await ctrl.cancel();
		publishLockRef.current = false;
		setIsUploading(false);
		setIsUploadPaused(false);
		setUploadStatus("cancelled");
		setUploadProgress(0);
		setErrorMsg("Upload cancelled.");
	};
	const handlePublish = async () => {
		if (!hasReadyMedia || isUploading || publishLockRef.current) return;
		const cleanTitle = title.trim();
		if (!cleanTitle) {
			setErrorMsg("Please enter a title or caption before publishing.");
			return;
		}
		if (!acceptedTerms) {
			setErrorMsg("Please accept the JoyEarn Terms of Use & Community Guidelines before uploading.");
			return;
		}
		acceptUgcTerms();
		const preSafety = checkVlogContentSafety(cleanTitle, description.trim() || cleanTitle, {
			hashtags: parsedHashtags,
			captionsText: captionsText.trim() || void 0
		});
		if (!preSafety.isSafe) {
			setErrorMsg(preSafety.flaggedReason || "Post violates JoyEarn Clean Content Policy.");
			return;
		}
		if (typeof navigator !== "undefined" && navigator.onLine === false) {
			setErrorMsg("You appear to be offline. Connect to the internet and tap Retry Upload.");
			return;
		}
		publishLockRef.current = true;
		const ctrl = new ChunkedUploadController();
		uploadControllerRef.current = ctrl;
		setIsUploading(true);
		setIsUploadPaused(false);
		setUploadStatus("uploading");
		setUploadProgress(2);
		setErrorMsg(null);
		setSuccessMsg(null);
		adMobManager.setWorkflowBusy("upload", true);
		try {
			const guestSession = await ensureGuestOrAuthenticatedSession();
			if (!guestSession.ok || !guestSession.uid) {
				if (onRequireAuth) {
					pendingAuthRetryRef.current = true;
					onRequireAuth();
				}
				setErrorMsg(guestSession.error || "Unable to verify guest session right now.");
				setIsUploading(false);
				setUploadStatus("error");
				publishLockRef.current = false;
				return;
			}
			const verifiedUid = guestSession.uid;
			if (!retryVlogIdRef.current) retryVlogIdRef.current = `vlog_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
			const vlogIdForAttempt = retryVlogIdRef.current;
			const cachedUpload = uploadedMediaCacheRef.current?.vlogId === vlogIdForAttempt ? uploadedMediaCacheRef.current : null;
			const mediaKind = mode === "audio" ? "audio" : mode === "photos" ? photos.length > 1 ? "carousel" : "photo" : "video";
			const res = await submitVlog({
				uid: verifiedUid,
				creatorName: currentUser?.displayName || guestSession.user?.displayName || "Guest",
				creatorPhotoURL: currentUser?.photoURL || guestSession.user?.photoURL || "",
				title: cleanTitle,
				description: description.trim() || cleanTitle,
				category: entertainmentCategory ? mapEntertainmentCategoryToVlogCategory(entertainmentCategory) : category,
				entertainmentCategory: entertainmentCategory || void 0,
				hashtags: parsedHashtags,
				captionsText: captionsText.trim() || void 0,
				vlogId: vlogIdForAttempt,
				idempotencyKey: `pub_${verifiedUid}_${vlogIdForAttempt}`,
				existingUploadedVideoUrl: cachedUpload?.videoUrl,
				existingStoragePath: cachedUpload?.storagePath,
				mediaKind,
				videoType: mediaKind === "video" ? "upload" : mediaKind,
				videoBlob: mode === "video" ? selectedBlob || void 0 : void 0,
				photoBlob: mode === "photos" && photos.length === 1 ? photos[0].file : void 0,
				photoBlobs: mode === "photos" && photos.length > 1 ? photos.map((p) => p.file) : void 0,
				audioBlob: audioBlob || void 0,
				audioDuration: audioDuration || void 0,
				videoVolume: mode === "video" && audioBlob ? videoVolume : void 0,
				voiceVolume: mode === "video" && audioBlob ? voiceVolume : void 0,
				thumbnailUrl: thumbnailDataUrl || void 0,
				duration: mode === "audio" ? audioDuration || "Audio" : mode === "photos" ? photos.length > 1 ? `${photos.length} Photos` : "Photo" : videoDuration || "Video",
				isShort: mode === "video" ? isShortVideo : false,
				visibility,
				commentPrivacy,
				uploadController: ctrl,
				onUploadProgress: (pct) => setUploadProgress(pct),
				onUploadStatusChange: (st) => {
					setUploadStatus(st);
					setIsUploadPaused(st === "paused");
				}
			});
			if (!res.success || !res.vlog) {
				if (res.uploadedVideoUrl && res.vlogId) uploadedMediaCacheRef.current = {
					vlogId: res.vlogId,
					videoUrl: res.uploadedVideoUrl,
					storagePath: res.storagePath
				};
				setErrorMsg(res.error || "Upload failed. Tap Retry Upload to try again.");
				setIsUploading(false);
				setUploadStatus("error");
				publishLockRef.current = false;
				return;
			}
			if (activeDraftId) deleteStudioDraft(verifiedUid, activeDraftId).catch(() => {});
			retryVlogIdRef.current = void 0;
			uploadedMediaCacheRef.current = null;
			soundService.playFanfare();
			setUploadProgress(100);
			setUploadStatus("ready");
			setSuccessMsg("Published to JoyEarn feed!");
			onPublished?.(res.vlog);
			setTimeout(() => {
				publishLockRef.current = false;
				setIsUploading(false);
				onClose();
			}, 950);
		} catch (err) {
			setErrorMsg(err?.message || "Network interruption during upload. Tap Retry Upload.");
			setIsUploading(false);
			setUploadStatus("error");
			publishLockRef.current = false;
		} finally {
			adMobManager.setWorkflowBusy("upload", false);
		}
	};
	(0, import_react.useEffect)(() => {
		if (currentUser?.uid && pendingAuthRetryRef.current && !isUploading && !publishLockRef.current) {
			pendingAuthRetryRef.current = false;
			handlePublish();
		}
	}, [currentUser?.uid]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[100] bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-pink-100 dark:border-slate-800 overflow-hidden max-h-[94vh] flex flex-col",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-[#ec0078] via-pink-500 to-purple-600 text-white shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-5 h-5 text-white" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base font-black leading-tight",
							children: "Create Post"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-pink-100 font-medium",
							children: "Video, Photos, Carousel or Voice"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: isUploading,
						onClick: onClose,
						"aria-label": "Close Create Post",
						className: "w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center disabled:opacity-50",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4 text-white" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-3 gap-1.5 px-4 pt-3 shrink-0",
					children: [
						{
							id: "video",
							label: "Video",
							Icon: Film
						},
						{
							id: "photos",
							label: "Photos",
							Icon: Images
						},
						{
							id: "audio",
							label: "Voice",
							Icon: Mic
						}
					].map(({ id, label, Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: isUploading,
						onClick: () => {
							if (id !== mode) {
								stopAudioStream();
								setMode(id);
								setErrorMsg(null);
							}
						},
						className: `py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors ${mode === id ? "bg-[#ec0078] text-white shadow-sm" : "bg-pink-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })]
					}, id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					ref: videoInputRef,
					type: "file",
					accept: "video/mp4,video/quicktime,video/webm,video/3gpp,video/*",
					onChange: (e) => {
						const file = e.target.files?.[0];
						e.target.value = "";
						if (file) loadVideoIntoPreview(file, file.name);
					},
					className: "hidden"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					ref: photoInputRef,
					type: "file",
					multiple: true,
					accept: "image/jpeg,image/png,image/webp,image/*",
					onChange: (e) => {
						if (e.target.files) addPhotoFiles(e.target.files);
						e.target.value = "";
					},
					className: "hidden"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					ref: audioInputRef,
					type: "file",
					accept: "audio/mpeg,audio/mp4,audio/wav,audio/ogg,audio/aac,audio/webm,audio/*",
					onChange: handleAudioFileChange,
					className: "hidden"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					ref: thumbInputRef,
					type: "file",
					accept: "image/png,image/jpeg,image/webp",
					onChange: (e) => {
						const file = e.target.files?.[0];
						e.target.value = "";
						if (!file) return;
						const reader = new FileReader();
						reader.onload = () => {
							if (typeof reader.result === "string") setThumbnailDataUrl(reader.result);
						};
						reader.readAsDataURL(file);
					},
					className: "hidden"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 overflow-y-auto space-y-3.5",
					children: [
						mode === "video" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: !previewUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "border-2 border-dashed border-pink-200 dark:border-slate-700 rounded-2xl p-6 text-center bg-pink-50/40 dark:bg-slate-800/40 space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-12 h-12 rounded-2xl bg-pink-100 dark:bg-pink-950/60 text-[#ec0078] flex items-center justify-center mx-auto",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "w-6 h-6" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-black text-slate-900 dark:text-white",
									children: "Select a Video from Gallery"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-slate-500 dark:text-slate-400",
									children: [
										"MP4, MOV, WebM up to ",
										MAX_VIDEO_MB,
										" MB"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => videoInputRef.current?.click(),
									className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ec0078] hover:bg-pink-600 text-white font-black text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Images, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Gallery" })]
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "relative rounded-2xl overflow-hidden bg-black max-h-56 flex items-center justify-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
										ref: previewVideoRef,
										src: previewUrl,
										controls: true,
										playsInline: true,
										onLoadedMetadata: (e) => {
											const dur = e.currentTarget.duration;
											if (Number.isFinite(dur) && dur > 0) {
												setVideoDuration(formatTimer(Math.round(dur)));
												setIsShortVideo(dur <= 60);
											}
										},
										className: "w-full max-h-56 object-contain"
									}, previewUrl)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between gap-2 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => thumbInputRef.current?.click(),
										className: "px-2.5 py-1.5 rounded-lg bg-pink-50 text-[#831843] font-bold inline-flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, { className: "w-3.5 h-3.5 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cover" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setIsEditorOpen(true),
											className: "px-2.5 py-1.5 rounded-lg bg-pink-50 text-[#ec0078] font-bold inline-flex items-center gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scissors, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Trim" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => videoInputRef.current?.click(),
											className: "px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-bold inline-flex items-center gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Change" })]
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl border border-pink-100 dark:border-slate-800 bg-pink-50/40 dark:bg-slate-800/40 p-3 space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs font-extrabold text-slate-800 dark:text-white flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-3.5 h-3.5 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Attach Voice / Audio (Optional)" })]
										}), audioBlob && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: clearAudio,
											className: "text-[11px] font-bold text-rose-600 flex items-center gap-0.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Remove" })]
										})]
									}), !audioBlob ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [isRecordingAudio ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: handleStopAudioRecording,
											className: "flex-1 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold flex items-center justify-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "w-3.5 h-3.5 fill-current" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"Stop (",
												formatTimer(recordingSeconds),
												")"
											] })]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: handleStartAudioRecording,
											className: "flex-1 py-2 rounded-xl bg-white dark:bg-slate-900 border border-pink-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "w-3.5 h-3.5 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Record Voice" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: isRecordingAudio,
											onClick: () => audioInputRef.current?.click(),
											className: "flex-1 py-2 rounded-xl bg-white dark:bg-slate-900 border border-pink-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 disabled:opacity-50",
											children: "Upload Audio"
										})]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2",
										children: [audioPreviewUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
											src: audioPreviewUrl,
											controls: true,
											className: "w-full h-8"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 gap-3 text-[11px] font-bold text-slate-600 dark:text-slate-300",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"Video Vol: ",
													videoVolume,
													"%"
												] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "range",
													min: 0,
													max: 100,
													value: videoVolume,
													onChange: (e) => setVideoVolume(Number(e.target.value)),
													className: "w-full accent-[#ec0078]"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"Voice Vol: ",
													voiceVolume,
													"%"
												] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "range",
													min: 0,
													max: 100,
													value: voiceVolume,
													onChange: (e) => setVoiceVolume(Number(e.target.value)),
													className: "w-full accent-purple-600"
												})]
											})]
										})]
									})]
								})
							]
						}) }),
						mode === "photos" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: photos.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border-2 border-dashed border-pink-200 dark:border-slate-700 rounded-2xl p-6 text-center bg-pink-50/40 dark:bg-slate-800/40 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-12 h-12 rounded-2xl bg-pink-100 dark:bg-pink-950/60 text-[#ec0078] flex items-center justify-center mx-auto",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Images, { className: "w-6 h-6" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-black text-slate-900 dark:text-white",
										children: "Select Single or Multiple Photos"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-slate-500 dark:text-slate-400",
										children: [
											"Up to ",
											MAX_CAROUSEL_PHOTOS,
											" photos (JPG, PNG, WebP, max 10 MB each)"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => photoInputRef.current?.click(),
										className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ec0078] hover:bg-pink-600 text-white font-black text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Images, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Choose Photos" })]
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										photos.length,
										" / ",
										MAX_CAROUSEL_PHOTOS,
										" selected"
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [photos.length < MAX_CAROUSEL_PHOTOS && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => photoInputRef.current?.click(),
											className: "inline-flex items-center gap-1 text-[#ec0078]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add more" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: clearPhotos,
											className: "text-rose-600",
											children: "Clear all"
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-3 gap-2",
									children: photos.map((photo, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative aspect-square rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-pink-100 dark:border-slate-700",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: photo.previewUrl,
												alt: `Photo ${idx + 1}`,
												className: "w-full h-full object-cover"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "absolute top-1 left-1 px-1.5 py-0.5 rounded bg-black/70 text-[10px] font-bold text-white",
												children: idx + 1
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"aria-label": "Remove photo",
												onClick: () => removePhoto(photo.id),
												className: "absolute top-1 right-1 w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3 h-3" })
											}),
											photos.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "absolute bottom-1 inset-x-1 flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"aria-label": "Move photo left",
													disabled: idx === 0,
													onClick: () => movePhoto(idx, -1),
													className: "w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center disabled:opacity-30",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "w-3.5 h-3.5" })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"aria-label": "Move photo right",
													disabled: idx === photos.length - 1,
													onClick: () => movePhoto(idx, 1),
													className: "w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center disabled:opacity-30",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-3.5 h-3.5" })
												})]
											})
										]
									}, photo.id))
								})]
							})
						}),
						mode === "audio" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "border-2 border-dashed border-pink-200 dark:border-slate-700 rounded-2xl p-5 bg-pink-50/40 dark:bg-slate-800/40 space-y-3 text-center",
							children: !audioBlob ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-14 h-14 rounded-full bg-gradient-to-tr from-[#ec0078] to-purple-600 text-white flex items-center justify-center mx-auto shadow-md",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "w-7 h-7" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-black text-slate-900 dark:text-white",
									children: isRecordingAudio ? `Recording ${formatTimer(recordingSeconds)}` : "Record or Upload Voice Post"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500 dark:text-slate-400",
									children: "Mic activates only when you tap Record."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-center gap-2 pt-1",
									children: [isRecordingAudio ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: handleStopAudioRecording,
										className: "px-5 py-2.5 rounded-xl bg-rose-600 text-white font-black text-xs flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "w-3.5 h-3.5 fill-current" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Stop Recording" })]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: handleStartAudioRecording,
										className: "px-5 py-2.5 rounded-xl bg-[#ec0078] text-white font-black text-xs flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Record Voice" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: isRecordingAudio,
										onClick: () => audioInputRef.current?.click(),
										className: "px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-pink-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 disabled:opacity-50",
										children: "Upload Audio"
									})]
								})
							] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs font-extrabold text-slate-800 dark:text-white truncate",
										children: [
											audioFileName || "Recorded voice note",
											" ",
											audioDuration ? `(${audioDuration})` : ""
										]
									}),
									audioPreviewUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
										src: audioPreviewUrl,
										controls: true,
										className: "w-full"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: clearAudio,
										className: "inline-flex items-center gap-1 text-xs font-bold text-rose-600",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Delete & Re-record" })]
									})
								]
							})
						}),
						hasReadyMedia && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center justify-end",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setShowPublishPreview((p) => !p),
								className: "px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold inline-flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: showPublishPreview ? "Edit Details" : "Preview Card" })]
							})
						}), showPublishPreview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-pink-200 bg-pink-50/40 p-3.5 space-y-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] font-black uppercase text-[#ec0078]",
									children: [
										"Preview (",
										visibility,
										" • ",
										mode,
										")"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-black text-slate-900",
									children: title.trim() || "Untitled Post"
								}),
								description.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-600",
									children: description.trim()
								}),
								parsedHashtags.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-1 pt-1",
									children: parsedHashtags.map((tag) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-bold text-[#ec0078] bg-pink-100 px-2 py-0.5 rounded-md",
										children: tag
									}, tag))
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between mb-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "studio-post-title",
										className: "text-xs font-extrabold text-slate-800 dark:text-slate-200",
										children: "Caption / Title *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[11px] text-slate-400 tabular-nums",
										children: [title.length, "/120"]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "studio-post-title",
									type: "text",
									maxLength: 120,
									disabled: isUploading,
									value: title,
									onChange: (e) => setTitle(e.target.value),
									placeholder: "Write a caption...",
									className: "w-full rounded-xl border border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-[#ec0078]"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between mb-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "studio-post-desc",
										className: "text-xs font-extrabold text-slate-800 dark:text-slate-200",
										children: "Description (Optional)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[11px] text-slate-400 tabular-nums",
										children: [description.length, "/400"]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									id: "studio-post-desc",
									rows: 2,
									maxLength: 400,
									disabled: isUploading,
									value: description,
									onChange: (e) => setDescription(e.target.value),
									placeholder: "Add more details...",
									className: "w-full rounded-xl border border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm resize-none focus:outline-none focus:border-[#ec0078]"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									htmlFor: "studio-post-tags",
									className: "text-xs font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-1 mb-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hash, { className: "w-3.5 h-3.5 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Hashtags (Optional)" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "studio-post-tags",
									type: "text",
									maxLength: 140,
									disabled: isUploading,
									value: hashtagsInput,
									onChange: (e) => setHashtagsInput(e.target.value),
									placeholder: "#joyearn #fun #voice",
									className: "w-full rounded-xl border border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-[#ec0078]"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setShowMoreOptions((p) => !p),
									className: "w-full flex items-center justify-between px-3 py-2 rounded-xl border border-pink-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-xs font-bold text-slate-700 dark:text-slate-200",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "More Options (Category, Visibility & Comments)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: `w-4 h-4 transition-transform ${showMoreOptions ? "rotate-180" : ""}` })]
								}),
								showMoreOptions && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3 pt-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-xs font-extrabold block mb-1",
												children: "Category"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
												value: category,
												onChange: (e) => setCategory(e.target.value),
												className: "w-full rounded-xl border border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-bold",
												children: VLOG_CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
													value: c.id,
													children: [
														c.icon,
														" ",
														c.label
													]
												}, c.id))
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-xs font-extrabold block mb-1",
												children: "Entertainment"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												value: entertainmentCategory,
												onChange: (e) => {
													setEntertainmentCategory(e.target.value);
													if (e.target.value) setCategory(mapEntertainmentCategoryToVlogCategory(e.target.value));
												},
												className: "w-full rounded-xl border border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-bold",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "",
													children: "General"
												}), FUNNY_ENTERTAINMENT_CATEGORIES.map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: cat,
													children: cat
												}, cat))]
											})] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-xs font-extrabold flex items-center gap-1 mb-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Captions, { className: "w-3.5 h-3.5 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Subtitles / Captions" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											maxLength: 400,
											value: captionsText,
											onChange: (e) => setCaptionsText(e.target.value),
											placeholder: "Optional subtitle text...",
											className: "w-full rounded-xl border border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-3 gap-1.5",
											children: [
												{
													id: "public",
													label: "Public",
													Icon: Globe
												},
												{
													id: "unlisted",
													label: "Unlisted",
													Icon: EyeOff
												},
												{
													id: "private",
													label: "Private",
													Icon: Lock
												}
											].map(({ id, label, Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => setVisibility(id),
												className: `py-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 border ${visibility === id ? "bg-[#ec0078] text-white border-[#ec0078]" : "bg-white dark:bg-slate-900 border-pink-200 dark:border-slate-700"}`,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })]
											}, id))
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setCommentPrivacy("public"),
												className: `py-2 rounded-xl text-xs font-bold border ${commentPrivacy === "public" ? "bg-[#ec0078] text-white border-[#ec0078]" : "bg-white dark:bg-slate-900 border-pink-200 dark:border-slate-700"}`,
												children: "Public Comments"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setCommentPrivacy("private"),
												className: `py-2 rounded-xl text-xs font-bold border ${commentPrivacy === "private" ? "bg-slate-900 text-white border-slate-900" : "bg-white dark:bg-slate-900 border-pink-200 dark:border-slate-700"}`,
												children: "Private Comments"
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/20 p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-start gap-2 cursor-pointer select-none",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: acceptedTerms,
											disabled: isUploading,
											onChange: (e) => {
												setAcceptedTerms(e.target.checked);
												if (e.target.checked) acceptUgcTerms();
											},
											className: "mt-0.5 rounded w-4 h-4 accent-[#ec0078] shrink-0"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] font-semibold text-slate-700 dark:text-slate-200 leading-snug",
											children: "I accept the JoyEarn Terms of Use & Community Guidelines and confirm this post is original and family-friendly."
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-slate-500 dark:text-slate-400 leading-snug px-1",
										children: "Automated keyword filtering assists moderation and is not 100% accurate."
									})]
								})
							]
						})] }),
						isUploading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-pink-50 dark:bg-slate-800 border border-pink-200 dark:border-slate-700 rounded-xl p-3 space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-xs font-black text-[#ec0078]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: uploadStatus === "paused" ? "Paused" : uploadStatus === "processing" ? "Publishing..." : "Uploading..." }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "tabular-nums",
										children: [uploadProgress, "%"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-full h-2.5 bg-pink-100 dark:bg-slate-700 rounded-full overflow-hidden",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-full bg-gradient-to-r from-[#ec0078] to-purple-500 transition-all duration-200",
										style: { width: `${Math.max(4, uploadProgress)}%` }
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: handleTogglePauseUpload,
										className: "flex-1 py-1.5 rounded-lg bg-white border border-pink-200 text-[#831843] text-[11px] font-bold flex items-center justify-center gap-1",
										children: [isUploadPaused ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3 h-3" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUploadPaused ? "Resume" : "Pause" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: handleCancelActiveUpload,
										className: "flex-1 py-1.5 rounded-lg bg-rose-100 text-rose-700 text-[11px] font-bold",
										children: "Cancel"
									})]
								})
							]
						}),
						errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl p-3 flex items-start gap-2 text-xs text-red-700 dark:text-red-300 font-semibold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 mt-0.5 text-red-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: errorMsg })]
						}),
						successMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl p-3 flex items-start gap-2 text-xs text-emerald-700 dark:text-emerald-300 font-bold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0 mt-0.5 text-emerald-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: successMsg })]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-3 bg-slate-50 dark:bg-slate-950 border-t border-pink-100 dark:border-slate-800 flex items-center gap-2 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: isUploading,
						onClick: handleSaveDraft,
						className: "px-3.5 py-2.5 rounded-xl border border-pink-200 bg-pink-50 text-[#831843] font-bold text-xs flex items-center gap-1 disabled:opacity-50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, { className: "w-3.5 h-3.5 text-[#ec0078]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Draft" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: !hasReadyMedia || isUploading,
						onClick: handlePublish,
						className: "flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#ec0078] to-purple-600 text-white font-black text-sm flex items-center justify-center gap-1.5 disabled:opacity-50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUploading ? `Uploading ${uploadProgress}%` : errorMsg ? "Retry" : mode === "photos" ? photos.length > 1 ? `Publish ${photos.length} Photos` : "Publish Photo" : mode === "audio" ? "Publish Voice" : "Publish Video" })]
					})]
				})
			]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoEditorModal, {
		isOpen: isEditorOpen,
		sourceBlob: selectedBlob,
		sourceUrl: previewUrl,
		initialTitle: title,
		onClose: () => setIsEditorOpen(false),
		onExportComplete: (editedBlob, durLabel) => {
			setIsEditorOpen(false);
			setVideoDuration(durLabel);
			loadVideoIntoPreview(editedBlob, `edited_${selectedFileName || "video.webm"}`);
		}
	})] });
};
export { GalleryUploadModal_exports as n, GalleryUploadModal as t };

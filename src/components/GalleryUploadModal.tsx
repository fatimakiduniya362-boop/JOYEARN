import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Images,
  Upload,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Film,
  Sparkles,
  Scissors,
  Globe,
  Lock,
  EyeOff,
  Pause,
  Play,
  Bookmark,
  Eye,
  Hash,
  Captions,
  ImagePlus,
  ChevronDown,
} from 'lucide-react';
import { AppUser } from '../types';
import {
  submitVlog,
  checkVlogContentSafety,
  VLOG_CATEGORIES,
  VlogCategory,
  VlogItem,
} from '../services/vlogService';
import {
  validateSelectedMediaFile,
  MAX_VIDEO_FILE_BYTES,
} from '../services/cameraPermissionService';
import { generateVideoThumbnail, getVideoMetadata } from '../services/videoStorageService';
import { soundService } from '../services/soundService';
import { VideoEditorModal } from './VideoEditorModal';
import { adMobManager } from '../services/adMobService';
import { ChunkedUploadController } from '../services/platformApiService';
import { ensureAuthenticatedFirebaseUser, waitForAuthReady } from '../services/googleAuth';
import {
  deleteStudioDraft,
  extractHashtagsFromText,
  loadDraftVideoBlob,
  parseHashtagsInput,
  saveStudioDraft,
  StudioDraft,
} from '../services/vlogStudioService';
import {
  FUNNY_ENTERTAINMENT_CATEGORIES,
  mapEntertainmentCategoryToVlogCategory,
} from '../data/entertainmentCategories';
import { acceptUgcTerms, hasAcceptedUgcTerms } from '../services/taskMarketplaceService';

interface GalleryUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: AppUser | null;
  initialFile?: File | null;
  initialDraft?: StudioDraft | null;
  onPublished?: (vlog: VlogItem) => void;
  onRequireAuth?: () => void;
}

const MAX_VIDEO_MB = Math.round(MAX_VIDEO_FILE_BYTES / (1024 * 1024));
const DEFAULT_STUDIO_VISIBILITY = { visibility: 'public' as const };

export const GalleryUploadModal: React.FC<GalleryUploadModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  initialFile = null,
  initialDraft = null,
  onPublished,
  onRequireAuth,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const thumbInputRef = useRef<HTMLInputElement | null>(null);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const publishLockRef = useRef<boolean>(false);
  const uploadControllerRef = useRef<ChunkedUploadController | null>(null);
  const retryVlogIdRef = useRef<string | undefined>(undefined);
  const uploadedMediaCacheRef = useRef<{
    vlogId: string;
    videoUrl: string;
    storagePath?: string;
  } | null>(null);

  const [selectedBlob, setSelectedBlob] = useState<Blob | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string>('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [thumbnailDataUrl, setThumbnailDataUrl] = useState<string>('');
  const [videoDuration, setVideoDuration] = useState<string>('');
  const [isShortVideo, setIsShortVideo] = useState<boolean>(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [hashtagsInput, setHashtagsInput] = useState('');
  const [captionsText, setCaptionsText] = useState('');
  const [category, setCategory] = useState<VlogCategory>('other');
  const [entertainmentCategory, setEntertainmentCategory] = useState<string>('');
  const [visibility, setVisibility] = useState<'public' | 'private' | 'unlisted'>(
    DEFAULT_STUDIO_VISIBILITY.visibility
  );
  const [commentPrivacy, setCommentPrivacy] = useState<'public' | 'private'>('public');
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [showPublishPreview, setShowPublishPreview] = useState(false);
  const [activeDraftId, setActiveDraftId] = useState<string | undefined>(undefined);
  const [activeDraftBlobKey, setActiveDraftBlobKey] = useState<string | undefined>(undefined);

  const [isUploading, setIsUploading] = useState(false);
  const [isUploadPaused, setIsUploadPaused] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<
    'idle' | 'uploading' | 'paused' | 'processing' | 'ready' | 'cancelled' | 'error'
  >('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [acceptedTerms, setAcceptedTerms] = useState<boolean>(() => hasAcceptedUgcTerms());

  const revokePreview = (url: string | null) => {
    if (previewVideoRef.current) {
      try {
        previewVideoRef.current.pause();
        previewVideoRef.current.removeAttribute('src');
        previewVideoRef.current.load();
      } catch {}
    }
    if (url && url.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(url);
      } catch {}
    }
  };

  const loadVideoFileIntoPreview = async (
    file: Blob,
    fileName: string,
    options?: { preserveTitle?: boolean; preserveThumbnail?: boolean }
  ) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    const asFile =
      file instanceof File
        ? file
        : new File([file], fileName || `joyearn_video_${Date.now()}.mp4`, {
            type: file.type || 'video/mp4',
          });

    const validation = validateSelectedMediaFile(asFile, 'video');
    if (!validation.valid) {
      setErrorMsg(validation.error || 'Please select a valid video file (MP4, MOV, WebM, or 3GP).');
      return;
    }

    // Selecting a new video clears prior retry media cache unless restoring the same draft
    if (!options?.preserveTitle) {
      retryVlogIdRef.current = undefined;
      uploadedMediaCacheRef.current = null;
    }

    revokePreview(previewUrl);
    const url = URL.createObjectURL(asFile);
    setSelectedBlob(asFile);
    setSelectedFileName(asFile.name);
    setPreviewUrl(url);

    if (!options?.preserveTitle && !title.trim()) {
      const cleaned = asFile.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 80);
      if (cleaned) setTitle(cleaned);
    }

    try {
      const [meta, thumb] = await Promise.all([
        getVideoMetadata(asFile),
        generateVideoThumbnail(asFile),
      ]);
      if (meta.formattedDuration && meta.formattedDuration !== '0:00') {
        setVideoDuration(meta.formattedDuration);
      }
      setIsShortVideo(meta.isShort);
      if (thumb && (!options?.preserveThumbnail || !thumbnailDataUrl)) {
        setThumbnailDataUrl(thumb);
      }
    } catch {
      // Metadata fallback handled on video element load
    }
  };

  // Sync initial file or draft (including stored IndexedDB video blob) & warm Firebase auth
  useEffect(() => {
    let cancelled = false;
    if (isOpen) {
      void waitForAuthReady();
      setAcceptedTerms(hasAcceptedUgcTerms());
      setShowMoreOptions(false);
    }
    if (isOpen && initialDraft) {
      setActiveDraftId(initialDraft.id);
      setActiveDraftBlobKey(initialDraft.videoBlobKey);
      retryVlogIdRef.current = initialDraft.pendingUploadVlogId;
      setTitle(initialDraft.title || '');
      setDescription(initialDraft.description || '');
      setHashtagsInput((initialDraft.hashtags || []).join(' '));
      setCaptionsText(initialDraft.captionsText || '');
      setCategory(initialDraft.category || 'other');
      setEntertainmentCategory(initialDraft.entertainmentCategory || '');
      setVisibility(initialDraft.visibility || 'public');
      setCommentPrivacy(initialDraft.commentPrivacy || 'public');
      if (initialDraft.thumbnailUrl) setThumbnailDataUrl(initialDraft.thumbnailUrl);
      if (initialDraft.duration) setVideoDuration(initialDraft.duration);

      if (initialDraft.videoBlobKey && !initialFile) {
        void loadDraftVideoBlob(initialDraft).then((blob) => {
          if (cancelled || !blob) return;
          void loadVideoFileIntoPreview(
            blob,
            initialDraft.videoFileName || `${initialDraft.id}.mp4`,
            { preserveTitle: true, preserveThumbnail: Boolean(initialDraft.thumbnailUrl) }
          );
        });
      }
    }
    if (isOpen && initialFile) {
      void loadVideoFileIntoPreview(initialFile, initialFile.name);
    }
    if (!isOpen) {
      revokePreview(previewUrl);
      publishLockRef.current = false;
      uploadControllerRef.current = null;
      retryVlogIdRef.current = undefined;
      uploadedMediaCacheRef.current = null;
      setSelectedBlob(null);
      setSelectedFileName('');
      setPreviewUrl(null);
      setThumbnailDataUrl('');
      setVideoDuration('');
      setTitle('');
      setDescription('');
      setHashtagsInput('');
      setCaptionsText('');
      setCategory('other');
      setEntertainmentCategory('');
      setVisibility('public');
      setCommentPrivacy('public');
      setActiveDraftId(undefined);
      setActiveDraftBlobKey(undefined);
      setShowPublishPreview(false);
      setUploadProgress(0);
      setIsUploading(false);
      setIsUploadPaused(false);
      setUploadStatus('idle');
      setIsEditorOpen(false);
      setErrorMsg(null);
      setSuccessMsg(null);
    }
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialFile, initialDraft]);

  if (!isOpen) return null;

  const parsedHashtags = Array.from(
    new Set([
      ...parseHashtagsInput(hashtagsInput),
      ...extractHashtagsFromText(`${title} ${description}`),
    ])
  ).slice(0, 12);

  const triggerSystemGalleryPicker = () => {
    if (isUploading) return;
    soundService.playClick();
    setErrorMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    void loadVideoFileIntoPreview(file, file.name);
  };

  const handleCustomThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setThumbnailDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleMetadataLoaded = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const dur = e.currentTarget.duration;
    if (!Number.isFinite(dur) || dur <= 0) return;
    const secs = Math.round(dur);
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    setVideoDuration(`${mins}:${rem.toString().padStart(2, '0')}`);
    setIsShortVideo(secs <= 60);
  };

  const handleSaveDraft = async () => {
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid);
    if (!authCheck.ok || !authCheck.user) {
      setErrorMsg(authCheck.error || 'Please sign in to save drafts.');
      onRequireAuth?.();
      return;
    }
    soundService.playClick();
    const saved = await saveStudioDraft({
      id: activeDraftId,
      uid: authCheck.user.uid,
      title: title.trim() || 'Untitled Studio Draft',
      description: description.trim(),
      hashtags: parsedHashtags,
      captionsText: captionsText.trim(),
      category: entertainmentCategory
        ? mapEntertainmentCategoryToVlogCategory(entertainmentCategory)
        : category,
      entertainmentCategory: entertainmentCategory || undefined,
      visibility,
      commentPrivacy,
      thumbnailUrl: thumbnailDataUrl || undefined,
      duration: videoDuration || undefined,
      videoBlob: selectedBlob,
      videoBlobKey: activeDraftBlobKey,
      videoFileName: selectedFileName || undefined,
      pendingUploadVlogId: retryVlogIdRef.current,
    });
    setActiveDraftId(saved.id);
    setActiveDraftBlobKey(saved.videoBlobKey);
    setSuccessMsg(
      selectedBlob
        ? 'Draft and video saved to Creator Studio.'
        : 'Draft saved to Creator Studio.'
    );
    setErrorMsg(null);
  };

  const handleTogglePauseUpload = () => {
    const ctrl = uploadControllerRef.current;
    if (!ctrl || !isUploading) return;
    soundService.playClick();
    if (ctrl.isPaused()) {
      ctrl.resume();
      setIsUploadPaused(false);
      setUploadStatus('uploading');
    } else {
      ctrl.pause();
      setIsUploadPaused(true);
      setUploadStatus('paused');
    }
  };

  const handleCancelActiveUpload = async () => {
    const ctrl = uploadControllerRef.current;
    if (!ctrl) return;
    soundService.playClick();
    await ctrl.cancel();
    publishLockRef.current = false;
    setIsUploading(false);
    setIsUploadPaused(false);
    setUploadStatus('cancelled');
    setUploadProgress(0);
    setErrorMsg('Upload cancelled.');
  };

  const handlePublish = async () => {
    if (!selectedBlob || isUploading || publishLockRef.current) return;

    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setErrorMsg('Please enter a video title before posting.');
      return;
    }

    if (!acceptedTerms) {
      setErrorMsg('Please accept the JoyEarn Terms of Use & Community Guidelines before uploading.');
      return;
    }
    acceptUgcTerms();

    const preSafety = checkVlogContentSafety(cleanTitle, description.trim() || cleanTitle, {
      hashtags: [
        ...parseHashtagsInput(hashtagsInput),
        ...extractHashtagsFromText(`${cleanTitle} ${description}`),
      ],
      captionsText: captionsText.trim() || undefined,
    });
    if (!preSafety.isSafe) {
      setErrorMsg(preSafety.flaggedReason || 'Video metadata violates our Clean Content Policy.');
      return;
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setErrorMsg('You appear to be offline. Connect to the internet and tap Retry Upload.');
      return;
    }

    publishLockRef.current = true;
    const ctrl = new ChunkedUploadController();
    uploadControllerRef.current = ctrl;
    setIsUploading(true);
    setIsUploadPaused(false);
    setUploadStatus('uploading');
    setUploadProgress(2);
    setErrorMsg(null);
    setSuccessMsg(null);
    adMobManager.setWorkflowBusy('upload', true);

    try {
      // Wait for Firebase Auth initialization & active session before starting upload
      const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid);
      if (!authCheck.ok || !authCheck.user) {
        setErrorMsg(authCheck.error || 'Please sign in to your JoyEarn account to upload videos.');
        setIsUploading(false);
        setUploadStatus('error');
        publishLockRef.current = false;
        onRequireAuth?.();
        return;
      }

      const verifiedUser = authCheck.user;
      if (!retryVlogIdRef.current) {
        retryVlogIdRef.current = `vlog_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      }
      const vlogIdForAttempt = retryVlogIdRef.current;
      const cachedUpload =
        uploadedMediaCacheRef.current?.vlogId === vlogIdForAttempt
          ? uploadedMediaCacheRef.current
          : null;

      const res = await submitVlog({
        uid: verifiedUser.uid,
        creatorName: currentUser?.displayName || verifiedUser.displayName || 'JoyEarn Creator',
        creatorPhotoURL: currentUser?.photoURL || verifiedUser.photoURL || '',
        title: cleanTitle,
        description: description.trim() || cleanTitle,
        category: entertainmentCategory
          ? mapEntertainmentCategoryToVlogCategory(entertainmentCategory)
          : category,
        entertainmentCategory: entertainmentCategory || undefined,
        hashtags: parsedHashtags,
        captionsText: captionsText.trim() || undefined,
        vlogId: vlogIdForAttempt,
        existingUploadedVideoUrl: cachedUpload?.videoUrl,
        existingStoragePath: cachedUpload?.storagePath,
        videoType: 'upload',
        videoBlob: selectedBlob,
        thumbnailUrl: thumbnailDataUrl || undefined,
        duration: videoDuration || 'Video',
        isShort: isShortVideo,
        fileSizeMb: Number((selectedBlob.size / (1024 * 1024)).toFixed(2)),
        visibility,
        commentPrivacy,
        uploadController: ctrl,
        onUploadProgress: (pct) => setUploadProgress(pct),
        onUploadStatusChange: (st) => {
          setUploadStatus(st);
          setIsUploadPaused(st === 'paused');
        },
      });

      if (!res.success || !res.vlog) {
        if (res.uploadedVideoUrl && res.vlogId) {
          uploadedMediaCacheRef.current = {
            vlogId: res.vlogId,
            videoUrl: res.uploadedVideoUrl,
            storagePath: res.storagePath,
          };
        }
        setErrorMsg(res.error || 'Upload failed. Tap Retry Upload to try again.');
        setIsUploading(false);
        setUploadStatus('error');
        publishLockRef.current = false;
        if (res.authRequired) {
          onRequireAuth?.();
        }
        return;
      }

      if (activeDraftId) {
        void deleteStudioDraft(verifiedUser.uid, activeDraftId).catch(() => {});
      }

      retryVlogIdRef.current = undefined;
      uploadedMediaCacheRef.current = null;
      soundService.playFanfare();
      setUploadProgress(100);
      setUploadStatus('ready');
      setSuccessMsg('Your vlog has been uploaded successfully.');
      onPublished?.(res.vlog);

      setTimeout(() => {
        publishLockRef.current = false;
        setIsUploading(false);
        onClose();
      }, 1100);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Network interruption during upload. Tap Retry Upload.');
      setIsUploading(false);
      setUploadStatus('error');
      publishLockRef.current = false;
    } finally {
      adMobManager.setWorkflowBusy('upload', false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-pink-100 dark:border-slate-800 overflow-hidden max-h-[94vh] flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-[#ec0078] to-pink-500 text-white shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
                <Images className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-base font-black leading-tight">JoyEarn Studio Upload</h2>
                <p className="text-[11px] text-pink-100 font-medium">
                  {previewUrl ? 'Edit, preview, draft or publish' : 'Choose a video from Gallery'}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={isUploading}
              onClick={onClose}
              aria-label="Close Create Vlog"
              className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors disabled:opacity-50"
            >
              <X className="w-4 h-4 text-white" />
            </button>
          </div>

          {/* Dedicated System Video Gallery Picker */}
          <input
            ref={fileInputRef}
            type="file"
            accept="video/mp4,video/quicktime,video/webm,video/3gpp,video/x-matroska,video/*"
            onChange={handleFileInputChange}
            className="hidden"
          />
          <input
            ref={thumbInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleCustomThumbnailChange}
            className="hidden"
          />

          {/* Body */}
          <div className="p-5 overflow-y-auto space-y-4">
            {!previewUrl ? (
              <div className="border-2 border-dashed border-pink-200 dark:border-slate-700 rounded-2xl p-6 text-center bg-pink-50/40 dark:bg-slate-800/40 space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-pink-100 dark:bg-pink-950/60 text-[#ec0078] flex items-center justify-center mx-auto">
                  <Film className="w-7 h-7" />
                </div>
                <div>
                  <p className="text-sm font-black text-slate-900 dark:text-white">
                    Select Video from Gallery
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Supports MP4, MOV, WebM &amp; 3GP up to {MAX_VIDEO_MB} MB
                  </p>
                </div>
                <button
                  type="button"
                  onClick={triggerSystemGalleryPicker}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#ec0078] hover:bg-pink-600 text-white font-black text-sm shadow-sm tap-bounce"
                >
                  <Images className="w-4 h-4" />
                  <span>Open Gallery</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3.5">
                {/* Adaptive Video Preview + Captions Overlay */}
                <div className="relative rounded-2xl overflow-hidden bg-black max-h-60 flex items-center justify-center border border-slate-200 dark:border-slate-800">
                  <video
                    ref={previewVideoRef}
                    key={previewUrl}
                    src={previewUrl}
                    controls
                    playsInline
                    onLoadedMetadata={handleMetadataLoaded}
                    className="w-full max-h-60 object-contain"
                  />
                  {captionsText.trim() && (
                    <div className="pointer-events-none absolute bottom-10 inset-x-3 text-center">
                      <span className="inline-block bg-black/75 text-white text-[11px] font-semibold px-2.5 py-1 rounded-lg max-w-full truncate">
                        {captionsText.trim()}
                      </span>
                    </div>
                  )}
                </div>

                {/* Action Strip: Thumbnail, Trim/Edit, Change Video, Preview */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-2 min-w-0">
                    {thumbnailDataUrl && (
                      <img
                        src={thumbnailDataUrl}
                        alt="Video thumbnail"
                        className="w-9 h-9 rounded-lg object-cover border border-pink-200 shrink-0"
                      />
                    )}
                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => thumbInputRef.current?.click()}
                      className="px-2 py-1 rounded-lg bg-pink-50 text-[#831843] font-bold inline-flex items-center gap-1 hover:bg-pink-100"
                    >
                      <ImagePlus className="w-3.5 h-3.5 text-[#ec0078]" />
                      <span>Thumbnail</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => setIsEditorOpen(true)}
                      className="px-2.5 py-1.5 rounded-lg bg-pink-50 dark:bg-slate-800 text-[#ec0078] font-bold inline-flex items-center gap-1 hover:bg-pink-100 disabled:opacity-50"
                    >
                      <Scissors className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPublishPreview((p) => !p)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold inline-flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{showPublishPreview ? 'Form' : 'Preview'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={triggerSystemGalleryPicker}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold inline-flex items-center gap-1 hover:bg-slate-200 disabled:opacity-50"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Change</span>
                    </button>
                  </div>
                </div>

                {showPublishPreview ? (
                  <div className="rounded-2xl border border-pink-200 bg-pink-50/40 p-3.5 space-y-2">
                    <p className="text-[11px] font-black uppercase tracking-wide text-[#ec0078]">
                      Feed Card Preview ({visibility})
                    </p>
                    <h3 className="text-sm font-black text-slate-900">
                      {title.trim() || 'Untitled Video'}
                    </h3>
                    {description.trim() && (
                      <p className="text-xs text-slate-600">{description.trim()}</p>
                    )}
                    {parsedHashtags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {parsedHashtags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[11px] font-bold text-[#ec0078] bg-pink-100 px-2 py-0.5 rounded-md"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="text-[11px] text-slate-500">
                      Creator: {currentUser?.displayName || 'JoyEarn Creator'} • {videoDuration || 'Video'} • Comments: {commentPrivacy}
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Title */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label
                          htmlFor="gallery-video-title"
                          className="text-xs font-extrabold text-slate-800 dark:text-slate-200"
                        >
                          Title / Caption *
                        </label>
                        <span className="text-[11px] text-slate-400 tabular-nums">{title.length}/120</span>
                      </div>
                      <input
                        id="gallery-video-title"
                        type="text"
                        maxLength={120}
                        disabled={isUploading}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Add a title or caption..."
                        className="w-full rounded-xl border border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white font-semibold focus:outline-none focus:border-[#ec0078]"
                      />
                    </div>

                    {/* Optional Description */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label
                          htmlFor="gallery-video-desc"
                          className="text-xs font-extrabold text-slate-800 dark:text-slate-200"
                        >
                          Description (Optional)
                        </label>
                        <span className="text-[11px] text-slate-400 tabular-nums">{description.length}/400</span>
                      </div>
                      <textarea
                        id="gallery-video-desc"
                        maxLength={400}
                        rows={2}
                        disabled={isUploading}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Add an optional description..."
                        className="w-full rounded-xl border border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-white font-medium resize-none focus:outline-none focus:border-[#ec0078]"
                      />
                    </div>

                    {/* Collapsible Advanced Options for clean TikTok-style default view */}
                    <button
                      type="button"
                      onClick={() => setShowMoreOptions((prev) => !prev)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-pink-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-xs font-bold text-slate-700 dark:text-slate-200"
                    >
                      <span>More Options (Category, Visibility &amp; Comments)</span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-500 transition-transform ${
                          showMoreOptions ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {showMoreOptions && (
                      <div className="space-y-3 pt-1">
                        {/* Optional Hashtags */}
                        <div>
                          <label
                            htmlFor="gallery-video-hashtags"
                            className="text-xs font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-1 mb-1"
                          >
                            <Hash className="w-3.5 h-3.5 text-[#ec0078]" />
                            <span>Hashtags (Optional)</span>
                          </label>
                          <input
                            id="gallery-video-hashtags"
                            type="text"
                            maxLength={140}
                            disabled={isUploading}
                            value={hashtagsInput}
                            onChange={(e) => setHashtagsInput(e.target.value)}
                            placeholder="#study #travel #creative"
                            className="w-full rounded-xl border border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs text-slate-900 dark:text-white font-semibold focus:outline-none focus:border-[#ec0078]"
                          />
                        </div>

                        {/* Optional Captions & Category */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="text-xs font-extrabold text-slate-800 dark:text-slate-200 block mb-1">
                              Category
                            </label>
                            <select
                              disabled={isUploading}
                              value={category}
                              onChange={(e) => setCategory(e.target.value as VlogCategory)}
                              className="w-full rounded-xl border border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-bold text-slate-900 dark:text-white"
                            >
                              {VLOG_CATEGORIES.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.icon} {c.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="text-xs font-extrabold text-slate-800 dark:text-slate-200 block mb-1">
                              Funny / Entertainment World
                            </label>
                            <select
                              disabled={isUploading}
                              value={entertainmentCategory}
                              onChange={(e) => {
                                const val = e.target.value;
                                setEntertainmentCategory(val);
                                if (val) setCategory(mapEntertainmentCategoryToVlogCategory(val));
                              }}
                              className="w-full rounded-xl border border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-bold text-slate-900 dark:text-white"
                            >
                              <option value="">General Vlog</option>
                              {FUNNY_ENTERTAINMENT_CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                  🎭 {cat}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="text-xs font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-1 mb-1">
                            <Captions className="w-3.5 h-3.5 text-[#ec0078]" />
                            <span>Captions (Optional)</span>
                          </label>
                          <input
                            type="text"
                            maxLength={400}
                            disabled={isUploading}
                            value={captionsText}
                            onChange={(e) => setCaptionsText(e.target.value)}
                            placeholder="Subtitle line..."
                            className="w-full rounded-xl border border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                          />
                        </div>

                        {/* Video Visibility (Public / Unlisted / Private) */}
                        <div className="rounded-xl border border-pink-100 dark:border-slate-700 bg-pink-50/40 dark:bg-slate-800/50 p-3 space-y-2">
                          <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 block">
                            Video Visibility
                          </span>
                          <div className="grid grid-cols-3 gap-1.5">
                            {(
                              [
                                { id: 'public', label: 'Public', Icon: Globe },
                                { id: 'unlisted', label: 'Unlisted', Icon: EyeOff },
                                { id: 'private', label: 'Private', Icon: Lock },
                              ] as const
                            ).map(({ id, label, Icon }) => (
                              <button
                                key={id}
                                type="button"
                                disabled={isUploading}
                                onClick={() => setVisibility(id)}
                                className={`px-2 py-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 border transition-colors ${
                                  visibility === id
                                    ? 'bg-[#ec0078] text-white border-[#ec0078]'
                                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-pink-200 dark:border-slate-700'
                                }`}
                              >
                                <Icon className="w-3 h-3" />
                                <span>{label}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Comments Privacy Control */}
                        <div className="rounded-xl border border-pink-100 dark:border-slate-700 bg-pink-50/50 dark:bg-slate-800/60 p-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
                              Who can view &amp; post comments?
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              disabled={isUploading}
                              onClick={() => setCommentPrivacy('public')}
                              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-colors ${
                                commentPrivacy === 'public'
                                  ? 'bg-[#ec0078] text-white border-[#ec0078]'
                                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-pink-200 dark:border-slate-700'
                              }`}
                            >
                              <Globe className="w-3.5 h-3.5" />
                              <span>Public Comments</span>
                            </button>
                            <button
                              type="button"
                              disabled={isUploading}
                              onClick={() => setCommentPrivacy('private')}
                              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-colors ${
                                commentPrivacy === 'private'
                                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-pink-950 dark:border-pink-500'
                                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-pink-200 dark:border-slate-700'
                              }`}
                            >
                              <Lock className="w-3.5 h-3.5" />
                              <span>Private (Only Me)</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Terms of Use & Community Guidelines Acceptance Gate */}
                    <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/20 p-3 space-y-1.5">
                      <label className="flex items-start gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={acceptedTerms}
                          disabled={isUploading}
                          onChange={(e) => {
                            setAcceptedTerms(e.target.checked);
                            if (e.target.checked) acceptUgcTerms();
                          }}
                          className="mt-0.5 rounded w-4 h-4 accent-[#ec0078] shrink-0"
                        />
                        <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 leading-snug">
                          I accept the JoyEarn{' '}
                          <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-[#ec0078] underline font-bold">
                            Terms of Use &amp; Community Guidelines
                          </a>{' '}
                          and confirm this video is original and family-friendly.
                        </span>
                      </label>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        Automated keyword filtering assists moderation and is not 100% accurate.
                      </p>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Real Upload Progress + Pause / Resume / Cancel */}
            {isUploading && (
              <div className="bg-pink-50 dark:bg-slate-800 border border-pink-200 dark:border-slate-700 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between text-xs font-black text-[#ec0078]">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                    <span>
                      {uploadStatus === 'paused'
                        ? 'Upload Paused'
                        : uploadStatus === 'processing'
                        ? 'Optimizing & processing video...'
                        : 'Uploading video...'}
                    </span>
                  </span>
                  <span className="tabular-nums">{uploadProgress}%</span>
                </div>
                <div className="w-full h-2.5 bg-pink-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#ec0078] to-pink-500 transition-all duration-200"
                    style={{ width: `${Math.max(4, uploadProgress)}%` }}
                  />
                </div>
                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={handleTogglePauseUpload}
                    className="flex-1 py-1.5 rounded-lg bg-white border border-pink-200 text-[#831843] text-[11px] font-bold flex items-center justify-center gap-1"
                  >
                    {isUploadPaused ? (
                      <>
                        <Play className="w-3 h-3" />
                        <span>Resume</span>
                      </>
                    ) : (
                      <>
                        <Pause className="w-3 h-3" />
                        <span>Pause</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelActiveUpload}
                    className="flex-1 py-1.5 rounded-lg bg-rose-100 text-rose-700 text-[11px] font-bold"
                  >
                    Cancel Upload
                  </button>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl p-3 flex items-start gap-2 text-xs text-red-700 dark:text-red-300 font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl p-3 flex items-start gap-2 text-xs text-emerald-700 dark:text-emerald-300 font-bold">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" />
                <span>{successMsg}</span>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-950 border-t border-pink-100 dark:border-slate-800 flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={isUploading}
              onClick={handleSaveDraft}
              className="px-3.5 py-3 rounded-xl border border-pink-200 bg-pink-50 text-[#831843] font-bold text-xs flex items-center gap-1 disabled:opacity-50"
            >
              <Bookmark className="w-3.5 h-3.5 text-[#ec0078]" />
              <span>Save Draft</span>
            </button>
            <button
              type="button"
              disabled={!selectedBlob || isUploading}
              onClick={handlePublish}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#ec0078] to-pink-500 hover:brightness-105 text-white font-black text-sm shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-50 tap-bounce"
            >
              <Upload className="w-4 h-4" />
              <span>
                {isUploading
                  ? `Uploading ${uploadProgress}%`
                  : errorMsg
                  ? 'Retry Upload'
                  : 'Upload Video'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Real Video Editor */}
      <VideoEditorModal
        isOpen={isEditorOpen}
        sourceBlob={selectedBlob}
        sourceUrl={previewUrl}
        initialTitle={title}
        onClose={() => setIsEditorOpen(false)}
        onExportComplete={(editedBlob, durLabel) => {
          setIsEditorOpen(false);
          setVideoDuration(durLabel);
          loadVideoFileIntoPreview(editedBlob, `edited_${selectedFileName || 'video.webm'}`);
        }}
      />
    </>
  );
};

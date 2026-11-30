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
} from 'lucide-react';
import { AppUser } from '../types';
import { submitVlog, VlogItem } from '../services/vlogService';
import {
  validateSelectedMediaFile,
  MAX_VIDEO_FILE_BYTES,
} from '../services/cameraPermissionService';
import { generateVideoThumbnail, getVideoMetadata } from '../services/videoStorageService';
import { soundService } from '../services/soundService';
import { VideoEditorModal } from './VideoEditorModal';
import { adMobManager } from '../services/adMobService';

interface GalleryUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: AppUser | null;
  initialFile?: File | null;
  onPublished?: (vlog: VlogItem) => void;
  onRequireAuth?: () => void;
}

const MAX_VIDEO_MB = Math.round(MAX_VIDEO_FILE_BYTES / (1024 * 1024));

export const GalleryUploadModal: React.FC<GalleryUploadModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  initialFile = null,
  onPublished,
  onRequireAuth,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const publishLockRef = useRef<boolean>(false);

  const [selectedBlob, setSelectedBlob] = useState<Blob | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string>('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [thumbnailDataUrl, setThumbnailDataUrl] = useState<string>('');
  const [videoDuration, setVideoDuration] = useState<string>('');
  const [isShortVideo, setIsShortVideo] = useState<boolean>(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [commentPrivacy, setCommentPrivacy] = useState<'public' | 'private'>('public');
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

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

  const loadVideoFileIntoPreview = async (file: Blob, fileName: string) => {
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

    revokePreview(previewUrl);
    const url = URL.createObjectURL(asFile);
    setSelectedBlob(asFile);
    setSelectedFileName(asFile.name);
    setPreviewUrl(url);

    if (!title.trim()) {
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
      if (thumb) setThumbnailDataUrl(thumb);
    } catch {
      // Metadata fallback handled on video element load
    }
  };

  // Sync initial file passed directly from 1-tap WatchPage Gallery shortcut
  useEffect(() => {
    if (isOpen && initialFile) {
      loadVideoFileIntoPreview(initialFile, initialFile.name);
    }
    if (!isOpen) {
      revokePreview(previewUrl);
      publishLockRef.current = false;
      setSelectedBlob(null);
      setSelectedFileName('');
      setPreviewUrl(null);
      setThumbnailDataUrl('');
      setVideoDuration('');
      setTitle('');
      setDescription('');
      setCommentPrivacy('public');
      setUploadProgress(0);
      setIsUploading(false);
      setIsEditorOpen(false);
      setErrorMsg(null);
      setSuccessMsg(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialFile]);

  if (!isOpen) return null;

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
    loadVideoFileIntoPreview(file, file.name);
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

  const handlePublish = async () => {
    if (!selectedBlob || isUploading || publishLockRef.current) return;

    if (!currentUser || !currentUser.uid || currentUser.uid === 'guest') {
      setErrorMsg('Please sign in with Google before posting a video.');
      onRequireAuth?.();
      return;
    }

    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setErrorMsg('Please enter a video title before posting.');
      return;
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setErrorMsg('You appear to be offline. Connect to the internet and tap Retry Post.');
      return;
    }

    publishLockRef.current = true;
    setIsUploading(true);
    setUploadProgress(2);
    setErrorMsg(null);
    setSuccessMsg(null);
    adMobManager.setWorkflowBusy('upload', true);

    try {
      const res = await submitVlog({
        uid: currentUser.uid,
        creatorName: currentUser.displayName || 'JoyEarn Creator',
        creatorPhotoURL: currentUser.photoURL || '',
        title: cleanTitle,
        description: description.trim() || cleanTitle,
        category: 'other',
        videoType: 'upload',
        videoBlob: selectedBlob,
        thumbnailUrl: thumbnailDataUrl || undefined,
        duration: videoDuration || 'Video',
        isShort: isShortVideo,
        fileSizeMb: Number((selectedBlob.size / (1024 * 1024)).toFixed(2)),
        visibility: 'public',
        commentPrivacy,
        onUploadProgress: (pct) => setUploadProgress(pct),
      });

      if (!res.success || !res.vlog) {
        setErrorMsg(res.error || 'Upload failed. Tap Retry Upload to try again.');
        setIsUploading(false);
        publishLockRef.current = false;
        return;
      }

      soundService.playFanfare();
      setUploadProgress(100);
      setSuccessMsg('Your vlog has been uploaded successfully.');
      onPublished?.(res.vlog);

      setTimeout(() => {
        publishLockRef.current = false;
        setIsUploading(false);
        onClose();
      }, 1200);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Network interruption during upload. Tap Retry Upload.');
      setIsUploading(false);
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
                <h2 className="text-base font-black leading-tight">Create Vlog</h2>
                <p className="text-[11px] text-pink-100 font-medium">
                  {previewUrl ? 'Preview, add title & upload' : 'Choose a video from Gallery'}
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

          {/* Dedicated System Video Gallery Picker (NEVER Camera capture) */}
          <input
            ref={fileInputRef}
            type="file"
            accept="video/mp4,video/quicktime,video/webm,video/3gpp,video/x-matroska,video/*"
            onChange={handleFileInputChange}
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
                {/* Adaptive Video Preview (handles both Portrait 9:16 and Landscape 16:9 cleanly) */}
                <div className="relative rounded-2xl overflow-hidden bg-black max-h-64 flex items-center justify-center border border-slate-200 dark:border-slate-800">
                  <video
                    ref={previewVideoRef}
                    key={previewUrl}
                    src={previewUrl}
                    controls
                    playsInline
                    onLoadedMetadata={handleMetadataLoaded}
                    className="w-full max-h-64 object-contain"
                  />
                </div>

                {/* Clean Preview Status + Edit / Change Video */}
                <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-2 min-w-0">
                    {thumbnailDataUrl && (
                      <img
                        src={thumbnailDataUrl}
                        alt="Video thumbnail"
                        className="w-9 h-9 rounded-lg object-cover border border-pink-200 shrink-0"
                      />
                    )}
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      {videoDuration ? `Ready • ${videoDuration}` : 'Video Ready'}
                    </span>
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
                      disabled={isUploading}
                      onClick={triggerSystemGalleryPicker}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold inline-flex items-center gap-1 hover:bg-slate-200 disabled:opacity-50"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Change Video</span>
                    </button>
                  </div>
                </div>

                {/* Title */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="gallery-video-title"
                      className="text-xs font-extrabold text-slate-800 dark:text-slate-200"
                    >
                      Title *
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
                    placeholder="Enter your video title..."
                    className="w-full rounded-xl border border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white font-semibold focus:outline-none focus:border-[#ec0078]"
                  />
                </div>

                {/* Description */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="gallery-video-desc"
                      className="text-xs font-extrabold text-slate-800 dark:text-slate-200"
                    >
                      Description
                    </label>
                    <span className="text-[11px] text-slate-400 tabular-nums">{description.length}/400</span>
                  </div>
                  <textarea
                    id="gallery-video-desc"
                    maxLength={400}
                    rows={3}
                    disabled={isUploading}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Write a short description or caption..."
                    className="w-full rounded-xl border border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-white font-medium resize-none focus:outline-none focus:border-[#ec0078]"
                  />
                </div>

                {/* Comments Privacy Control (Public vlog stays public) */}
                <div className="rounded-xl border border-pink-100 dark:border-slate-700 bg-pink-50/50 dark:bg-slate-800/60 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
                      Who can view &amp; post comments?
                    </span>
                    <span className="text-[10px] font-bold text-[#ec0078]">
                      Video stays Public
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

            {/* Real Upload Progress */}
            {isUploading && (
              <div className="bg-pink-50 dark:bg-slate-800 border border-pink-200 dark:border-slate-700 rounded-xl p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-black text-[#ec0078]">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                    Uploading video...
                  </span>
                  <span className="tabular-nums">{uploadProgress}%</span>
                </div>
                <div className="w-full h-2.5 bg-pink-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#ec0078] to-pink-500 transition-all duration-200"
                    style={{ width: `${Math.max(4, uploadProgress)}%` }}
                  />
                </div>
              </div>
            )}

            {/* Honest Error & Retry */}
            {errorMsg && (
              <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl p-3 flex items-start gap-2 text-xs text-red-700 dark:text-red-300 font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Real Post Confirmation */}
            {successMsg && (
              <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl p-3 flex items-start gap-2 text-xs text-emerald-700 dark:text-emerald-300 font-bold">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" />
                <span>{successMsg}</span>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-950 border-t border-pink-100 dark:border-slate-800 flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={isUploading}
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-sm hover:bg-slate-100 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!selectedBlob || isUploading}
              onClick={handlePublish}
              className="flex-[1.7] py-3 rounded-xl bg-gradient-to-r from-[#ec0078] to-pink-500 hover:brightness-105 text-white font-black text-sm shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-50 tap-bounce"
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

      {/* Optional Video Editor */}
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

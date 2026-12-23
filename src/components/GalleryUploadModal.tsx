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
  ChevronLeft,
  ChevronRight,
  Mic,
  Square,
  Trash2,
  Volume2,
  Plus,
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
import { ensureGuestOrAuthenticatedSession } from '../services/googleAuth';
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

type CreatorMode = 'video' | 'photos' | 'audio';

interface PhotoEntry {
  id: string;
  file: File;
  previewUrl: string;
}

const MAX_VIDEO_MB = Math.round(MAX_VIDEO_FILE_BYTES / (1024 * 1024));
const MAX_CAROUSEL_PHOTOS = 10;

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const GalleryUploadModal: React.FC<GalleryUploadModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  initialFile = null,
  initialDraft = null,
  onPublished,
  onRequireAuth,
}) => {
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const thumbInputRef = useRef<HTMLInputElement | null>(null);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const publishLockRef = useRef<boolean>(false);
  const pendingAuthRetryRef = useRef<boolean>(false);
  const uploadControllerRef = useRef<ChunkedUploadController | null>(null);
  const retryVlogIdRef = useRef<string | undefined>(undefined);
  const uploadedMediaCacheRef = useRef<{
    vlogId: string;
    videoUrl: string;
    storagePath?: string;
  } | null>(null);

  // Audio recorder refs (NEVER requests mic permission on mount — deliberate button click ONLY)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);

  const [mode, setMode] = useState<CreatorMode>('video');
  const [selectedBlob, setSelectedBlob] = useState<Blob | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string>('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [photos, setPhotos] = useState<PhotoEntry[]>([]);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [audioFileName, setAudioFileName] = useState<string>('');
  const [audioDuration, setAudioDuration] = useState<string>('');
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [videoVolume, setVideoVolume] = useState(100);
  const [voiceVolume, setVoiceVolume] = useState(100);

  const [thumbnailDataUrl, setThumbnailDataUrl] = useState<string>('');
  const [videoDuration, setVideoDuration] = useState<string>('');
  const [isShortVideo, setIsShortVideo] = useState<boolean>(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [hashtagsInput, setHashtagsInput] = useState('');
  const [captionsText, setCaptionsText] = useState('');
  const [category, setCategory] = useState<VlogCategory>('other');
  const [entertainmentCategory, setEntertainmentCategory] = useState<string>('');
  const [visibility, setVisibility] = useState<'public' | 'private' | 'unlisted'>('public');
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

  const stopAudioStream = () => {
    if (recordTimerRef.current !== null) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
    }
    mediaRecorderRef.current = null;
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    setIsRecordingAudio(false);
  };

  const revokeUrlSafe = (url: string | null) => {
    if (url && url.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(url);
      } catch {}
    }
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
    setAudioFileName('');
    setAudioDuration('');
    setRecordingSeconds(0);
  };

  const loadVideoIntoPreview = async (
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
    if (!options?.preserveTitle) {
      retryVlogIdRef.current = undefined;
      uploadedMediaCacheRef.current = null;
    }
    revokeUrlSafe(previewUrl);
    const url = URL.createObjectURL(asFile);
    setMode('video');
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
    } catch {}
  };

  const addPhotoFiles = (fileList: FileList | File[]) => {
    setErrorMsg(null);
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    const validEntries: PhotoEntry[] = [];
    const remainingSlots = MAX_CAROUSEL_PHOTOS - photos.length;
    if (remainingSlots <= 0) {
      setErrorMsg(`You can add up to ${MAX_CAROUSEL_PHOTOS} photos per post.`);
      return;
    }

    for (const file of incoming.slice(0, remainingSlots)) {
      const check = validateSelectedMediaFile(file, 'photo', 10);
      if (!check.valid) {
        setErrorMsg(check.error || 'Only JPG, PNG, or WebP photos under 10 MB are allowed.');
        continue;
      }
      validEntries.push({
        id: `ph_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    if (validEntries.length > 0) {
      setMode('photos');
      setPhotos((prev) => [...prev, ...validEntries]);
      if (!title.trim()) {
        const cleaned = validEntries[0].file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 80);
        if (cleaned) setTitle(cleaned);
      }
    }
  };

  const movePhoto = (idx: number, direction: -1 | 1) => {
    setPhotos((prev) => {
      const nextIdx = idx + direction;
      if (nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, moved);
      return copy;
    });
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) revokeUrlSafe(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const handleStartAudioRecording = async () => {
    setErrorMsg(null);
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setErrorMsg('Voice recording is not supported on this device/browser. Upload an audio file instead.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      recordedChunksRef.current = [];

      const mimeCandidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const chosenMime = mimeCandidates.find((m) =>
        typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m)
      );
      const recorder = chosenMime
        ? new MediaRecorder(stream, { mimeType: chosenMime })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;
      setRecordingSeconds(0);
      setIsRecordingAudio(true);

      const startedAt = Date.now();
      recordTimerRef.current = window.setInterval(() => {
        const elapsed = Math.floor((Date.now() - startedAt) / 1000);
        setRecordingSeconds(elapsed);
        if (elapsed >= 180) {
          recorder.stop();
        }
      }, 300);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          recordedChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const elapsedSec = Math.max(1, Math.floor((Date.now() - startedAt) / 1000));
        if (recordTimerRef.current !== null) {
          window.clearInterval(recordTimerRef.current);
          recordTimerRef.current = null;
        }
        stream.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;
        setIsRecordingAudio(false);

        const mimeType = recorder.mimeType || chosenMime || 'audio/webm';
        const blob = new Blob(recordedChunksRef.current, { type: mimeType });
        if (blob.size > 0) {
          revokeUrlSafe(audioPreviewUrl);
          setAudioBlob(blob);
          setAudioPreviewUrl(URL.createObjectURL(blob));
          setAudioFileName(`voice_${Date.now()}.webm`);
          setAudioDuration(formatTimer(elapsedSec));
          if (mode !== 'video' && !title.trim()) {
            setTitle('Voice Note');
          }
        }
      };

      recorder.start(250);
    } catch (err: any) {
      setIsRecordingAudio(false);
      setErrorMsg(
        err?.name === 'NotAllowedError'
          ? 'Microphone permission denied. You can enable it in device settings or upload an audio file instead.'
          : 'Could not start voice recording. Try uploading an audio file instead.'
      );
    }
  };

  const handleStopAudioRecording = () => {
    stopAudioStream();
  };

  const handleAudioFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMsg(null);
    const mime = (file.type || '').toLowerCase();
    const validExt = /\.(mp3|m4a|wav|ogg|aac|webm)$/i.test(file.name);
    if (!mime.startsWith('audio/') && !validExt) {
      setErrorMsg('Please select a valid audio file (MP3, M4A, WAV, OGG, AAC, or WebM).');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setErrorMsg('Audio file must be smaller than 25 MB.');
      return;
    }
    revokeUrlSafe(audioPreviewUrl);
    setAudioBlob(file);
    setAudioPreviewUrl(URL.createObjectURL(file));
    setAudioFileName(file.name);
    setAudioDuration('Audio');
    if (mode !== 'video' && !title.trim()) {
      const cleaned = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 80);
      if (cleaned) setTitle(cleaned);
    }
  };

  useEffect(() => {
    let cancelled = false;
    if (isOpen) {
      void ensureGuestOrAuthenticatedSession();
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
          void loadVideoIntoPreview(blob, initialDraft.videoFileName || `${initialDraft.id}.mp4`, {
            preserveTitle: true,
            preserveThumbnail: Boolean(initialDraft.thumbnailUrl),
          });
        });
      }
    }
    if (isOpen && initialFile) {
      const mime = (initialFile.type || '').toLowerCase();
      if (mime.startsWith('image/') || /\.(jpe?g|png|webp)$/i.test(initialFile.name)) {
        addPhotoFiles([initialFile]);
      } else if (mime.startsWith('audio/') || /\.(mp3|m4a|wav|ogg|aac)$/i.test(initialFile.name)) {
        if (initialFile.size > 25 * 1024 * 1024) {
          setErrorMsg('Audio file must be smaller than 25 MB.');
        } else {
          revokeUrlSafe(audioPreviewUrl);
          setMode('audio');
          setAudioBlob(initialFile);
          setAudioPreviewUrl(URL.createObjectURL(initialFile));
          setAudioFileName(initialFile.name);
          setAudioDuration('Audio');
          if (!title.trim()) {
            const cleaned = initialFile.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 80);
            if (cleaned) setTitle(cleaned);
          }
        }
      } else {
        void loadVideoIntoPreview(initialFile, initialFile.name);
      }
    }
    if (!isOpen) {
      stopAudioStream();
      revokeUrlSafe(previewUrl);
      revokeUrlSafe(audioPreviewUrl);
      photos.forEach((p) => revokeUrlSafe(p.previewUrl));
      publishLockRef.current = false;
      uploadControllerRef.current = null;
      retryVlogIdRef.current = undefined;
      uploadedMediaCacheRef.current = null;
      setMode('video');
      setSelectedBlob(null);
      setSelectedFileName('');
      setPreviewUrl(null);
      setPhotos([]);
      setAudioBlob(null);
      setAudioPreviewUrl(null);
      setAudioFileName('');
      setAudioDuration('');
      setVideoVolume(100);
      setVoiceVolume(100);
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

  const hasReadyMedia =
    mode === 'video' ? Boolean(selectedBlob) : mode === 'photos' ? photos.length > 0 : Boolean(audioBlob);

  const handleSaveDraft = async () => {
    const guestSession = await ensureGuestOrAuthenticatedSession();
    if (!guestSession.ok || !guestSession.uid) {
      setErrorMsg(guestSession.error || 'Unable to verify guest session to save drafts right now.');
      return;
    }
    soundService.playClick();
    const saved = await saveStudioDraft({
      id: activeDraftId,
      uid: guestSession.uid,
      title: title.trim() || 'Untitled Studio Draft',
      description: description.trim(),
      hashtags: parsedHashtags,
      captionsText: captionsText.trim(),
      category: entertainmentCategory ? mapEntertainmentCategoryToVlogCategory(entertainmentCategory) : category,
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
    setSuccessMsg('Draft saved to Creator Studio.');
    setErrorMsg(null);
  };

  const handleTogglePauseUpload = () => {
    const ctrl = uploadControllerRef.current;
    if (!ctrl || !isUploading) return;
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
    await ctrl.cancel();
    publishLockRef.current = false;
    setIsUploading(false);
    setIsUploadPaused(false);
    setUploadStatus('cancelled');
    setUploadProgress(0);
    setErrorMsg('Upload cancelled.');
  };

  const handlePublish = async () => {
    if (!hasReadyMedia || isUploading || publishLockRef.current) return;
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setErrorMsg('Please enter a title or caption before publishing.');
      return;
    }
    if (!acceptedTerms) {
      setErrorMsg('Please accept the JoyEarn Terms of Use & Community Guidelines before uploading.');
      return;
    }
    acceptUgcTerms();

    const preSafety = checkVlogContentSafety(cleanTitle, description.trim() || cleanTitle, {
      hashtags: parsedHashtags,
      captionsText: captionsText.trim() || undefined,
    });
    if (!preSafety.isSafe) {
      setErrorMsg(preSafety.flaggedReason || 'Post violates JoyEarn Clean Content Policy.');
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
      const guestSession = await ensureGuestOrAuthenticatedSession();
      if (!guestSession.ok || !guestSession.uid) {
        if (onRequireAuth) {
          pendingAuthRetryRef.current = true;
          onRequireAuth();
        }
        setErrorMsg(guestSession.error || 'Unable to verify guest session right now.');
        setIsUploading(false);
        setUploadStatus('error');
        publishLockRef.current = false;
        return;
      }
      const verifiedUid = guestSession.uid;
      if (!retryVlogIdRef.current) {
        retryVlogIdRef.current = `vlog_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      }
      const vlogIdForAttempt = retryVlogIdRef.current;
      const cachedUpload =
        uploadedMediaCacheRef.current?.vlogId === vlogIdForAttempt ? uploadedMediaCacheRef.current : null;

      const mediaKind =
        mode === 'audio' ? 'audio' : mode === 'photos' ? (photos.length > 1 ? 'carousel' : 'photo') : 'video';

      const res = await submitVlog({
        uid: verifiedUid,
        creatorName: currentUser?.displayName || guestSession.user?.displayName || 'Guest',
        creatorPhotoURL: currentUser?.photoURL || guestSession.user?.photoURL || '',
        title: cleanTitle,
        description: description.trim() || cleanTitle,
        category: entertainmentCategory ? mapEntertainmentCategoryToVlogCategory(entertainmentCategory) : category,
        entertainmentCategory: entertainmentCategory || undefined,
        hashtags: parsedHashtags,
        captionsText: captionsText.trim() || undefined,
        vlogId: vlogIdForAttempt,
        idempotencyKey: `pub_${verifiedUid}_${vlogIdForAttempt}`,
        existingUploadedVideoUrl: cachedUpload?.videoUrl,
        existingStoragePath: cachedUpload?.storagePath,
        mediaKind,
        videoType: mediaKind === 'video' ? 'upload' : mediaKind,
        videoBlob: mode === 'video' ? selectedBlob || undefined : undefined,
        photoBlob: mode === 'photos' && photos.length === 1 ? photos[0].file : undefined,
        photoBlobs: mode === 'photos' && photos.length > 1 ? photos.map((p) => p.file) : undefined,
        audioBlob: audioBlob || undefined,
        audioDuration: audioDuration || undefined,
        videoVolume: mode === 'video' && audioBlob ? videoVolume : undefined,
        voiceVolume: mode === 'video' && audioBlob ? voiceVolume : undefined,
        thumbnailUrl: thumbnailDataUrl || undefined,
        duration:
          mode === 'audio'
            ? audioDuration || 'Audio'
            : mode === 'photos'
              ? photos.length > 1
                ? `${photos.length} Photos`
                : 'Photo'
              : videoDuration || 'Video',
        isShort: mode === 'video' ? isShortVideo : false,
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
        return;
      }

      if (activeDraftId) {
        void deleteStudioDraft(verifiedUid, activeDraftId).catch(() => {});
      }
      retryVlogIdRef.current = undefined;
      uploadedMediaCacheRef.current = null;
      soundService.playFanfare();
      setUploadProgress(100);
      setUploadStatus('ready');
      setSuccessMsg('Published to JoyEarn feed!');
      onPublished?.(res.vlog);
      setTimeout(() => {
        publishLockRef.current = false;
        setIsUploading(false);
        onClose();
      }, 950);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Network interruption during upload. Tap Retry Upload.');
      setIsUploading(false);
      setUploadStatus('error');
      publishLockRef.current = false;
    } finally {
      adMobManager.setWorkflowBusy('upload', false);
    }
  };

  useEffect(() => {
    if (currentUser?.uid && pendingAuthRetryRef.current && !isUploading && !publishLockRef.current) {
      pendingAuthRetryRef.current = false;
      void handlePublish();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.uid]);

  return (
    <>
      <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-pink-100 dark:border-slate-800 overflow-hidden max-h-[94vh] flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-[#ec0078] via-pink-500 to-purple-600 text-white shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-base font-black leading-tight">Create Post</h2>
                <p className="text-[11px] text-pink-100 font-medium">
                  Video, Photos, Carousel or Voice
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={isUploading}
              onClick={onClose}
              aria-label="Close Create Post"
              className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center disabled:opacity-50"
            >
              <X className="w-4 h-4 text-white" />
            </button>
          </div>

          {/* Mode Selector */}
          <div className="grid grid-cols-3 gap-1.5 px-4 pt-3 shrink-0">
            {(
              [
                { id: 'video', label: 'Video', Icon: Film },
                { id: 'photos', label: 'Photos', Icon: Images },
                { id: 'audio', label: 'Voice', Icon: Mic },
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                disabled={isUploading}
                onClick={() => {
                  if (id !== mode) {
                    stopAudioStream();
                    setMode(id);
                    setErrorMsg(null);
                  }
                }}
                className={`py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors ${
                  mode === id
                    ? 'bg-[#ec0078] text-white shadow-sm'
                    : 'bg-pink-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* Hidden native pickers (strictly separated from camera) */}
          <input
            ref={videoInputRef}
            type="file"
            accept="video/mp4,video/quicktime,video/webm,video/3gpp,video/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) void loadVideoIntoPreview(file, file.name);
            }}
            className="hidden"
          />
          <input
            ref={photoInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/*"
            onChange={(e) => {
              if (e.target.files) addPhotoFiles(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
          />
          <input
            ref={audioInputRef}
            type="file"
            accept="audio/mpeg,audio/mp4,audio/wav,audio/ogg,audio/aac,audio/webm,audio/*"
            onChange={handleAudioFileChange}
            className="hidden"
          />
          <input
            ref={thumbInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === 'string') setThumbnailDataUrl(reader.result);
              };
              reader.readAsDataURL(file);
            }}
            className="hidden"
          />

          {/* Body */}
          <div className="p-4 overflow-y-auto space-y-3.5">
            {/* VIDEO MODE */}
            {mode === 'video' && (
              <>
                {!previewUrl ? (
                  <div className="border-2 border-dashed border-pink-200 dark:border-slate-700 rounded-2xl p-6 text-center bg-pink-50/40 dark:bg-slate-800/40 space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-pink-100 dark:bg-pink-950/60 text-[#ec0078] flex items-center justify-center mx-auto">
                      <Film className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-black text-slate-900 dark:text-white">
                      Select a Video from Gallery
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      MP4, MOV, WebM up to {MAX_VIDEO_MB} MB
                    </p>
                    <button
                      type="button"
                      onClick={() => videoInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ec0078] hover:bg-pink-600 text-white font-black text-sm"
                    >
                      <Images className="w-4 h-4" />
                      <span>Open Gallery</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="relative rounded-2xl overflow-hidden bg-black max-h-56 flex items-center justify-center">
                      <video
                        ref={previewVideoRef}
                        key={previewUrl}
                        src={previewUrl}
                        controls
                        playsInline
                        onLoadedMetadata={(e) => {
                          const dur = e.currentTarget.duration;
                          if (Number.isFinite(dur) && dur > 0) {
                            setVideoDuration(formatTimer(Math.round(dur)));
                            setIsShortVideo(dur <= 60);
                          }
                        }}
                        className="w-full max-h-56 object-contain"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => thumbInputRef.current?.click()}
                        className="px-2.5 py-1.5 rounded-lg bg-pink-50 text-[#831843] font-bold inline-flex items-center gap-1"
                      >
                        <ImagePlus className="w-3.5 h-3.5 text-[#ec0078]" />
                        <span>Cover</span>
                      </button>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setIsEditorOpen(true)}
                          className="px-2.5 py-1.5 rounded-lg bg-pink-50 text-[#ec0078] font-bold inline-flex items-center gap-1"
                        >
                          <Scissors className="w-3.5 h-3.5" />
                          <span>Trim</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => videoInputRef.current?.click()}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-bold inline-flex items-center gap-1"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Change</span>
                        </button>
                      </div>
                    </div>

                    {/* Optional Voice/Audio Attachment for Video */}
                    <div className="rounded-2xl border border-pink-100 dark:border-slate-800 bg-pink-50/40 dark:bg-slate-800/40 p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-slate-800 dark:text-white flex items-center gap-1.5">
                          <Volume2 className="w-3.5 h-3.5 text-[#ec0078]" />
                          <span>Attach Voice / Audio (Optional)</span>
                        </span>
                        {audioBlob && (
                          <button
                            type="button"
                            onClick={clearAudio}
                            className="text-[11px] font-bold text-rose-600 flex items-center gap-0.5"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>
                      {!audioBlob ? (
                        <div className="flex items-center gap-2">
                          {isRecordingAudio ? (
                            <button
                              type="button"
                              onClick={handleStopAudioRecording}
                              className="flex-1 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                            >
                              <Square className="w-3.5 h-3.5 fill-current" />
                              <span>Stop ({formatTimer(recordingSeconds)})</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={handleStartAudioRecording}
                              className="flex-1 py-2 rounded-xl bg-white dark:bg-slate-900 border border-pink-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-1.5"
                            >
                              <Mic className="w-3.5 h-3.5 text-[#ec0078]" />
                              <span>Record Voice</span>
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={isRecordingAudio}
                            onClick={() => audioInputRef.current?.click()}
                            className="flex-1 py-2 rounded-xl bg-white dark:bg-slate-900 border border-pink-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 disabled:opacity-50"
                          >
                            Upload Audio
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {audioPreviewUrl && (
                            <audio src={audioPreviewUrl} controls className="w-full h-8" />
                          )}
                          <div className="grid grid-cols-2 gap-3 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                            <label className="space-y-1">
                              <span>Video Vol: {videoVolume}%</span>
                              <input
                                type="range"
                                min={0}
                                max={100}
                                value={videoVolume}
                                onChange={(e) => setVideoVolume(Number(e.target.value))}
                                className="w-full accent-[#ec0078]"
                              />
                            </label>
                            <label className="space-y-1">
                              <span>Voice Vol: {voiceVolume}%</span>
                              <input
                                type="range"
                                min={0}
                                max={100}
                                value={voiceVolume}
                                onChange={(e) => setVoiceVolume(Number(e.target.value))}
                                className="w-full accent-purple-600"
                              />
                            </label>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* PHOTOS / CAROUSEL MODE */}
            {mode === 'photos' && (
              <div className="space-y-3">
                {photos.length === 0 ? (
                  <div className="border-2 border-dashed border-pink-200 dark:border-slate-700 rounded-2xl p-6 text-center bg-pink-50/40 dark:bg-slate-800/40 space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-pink-100 dark:bg-pink-950/60 text-[#ec0078] flex items-center justify-center mx-auto">
                      <Images className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-black text-slate-900 dark:text-white">
                      Select Single or Multiple Photos
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Up to {MAX_CAROUSEL_PHOTOS} photos (JPG, PNG, WebP, max 10 MB each)
                    </p>
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ec0078] hover:bg-pink-600 text-white font-black text-sm"
                    >
                      <Images className="w-4 h-4" />
                      <span>Choose Photos</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                      <span>{photos.length} / {MAX_CAROUSEL_PHOTOS} selected</span>
                      <div className="flex items-center gap-2">
                        {photos.length < MAX_CAROUSEL_PHOTOS && (
                          <button
                            type="button"
                            onClick={() => photoInputRef.current?.click()}
                            className="inline-flex items-center gap-1 text-[#ec0078]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add more</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={clearPhotos}
                          className="text-rose-600"
                        >
                          Clear all
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {photos.map((photo, idx) => (
                        <div
                          key={photo.id}
                          className="relative aspect-square rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-pink-100 dark:border-slate-700"
                        >
                          <img
                            src={photo.previewUrl}
                            alt={`Photo ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-black/70 text-[10px] font-bold text-white">
                            {idx + 1}
                          </span>
                          <button
                            type="button"
                            aria-label="Remove photo"
                            onClick={() => removePhoto(photo.id)}
                            className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center"
                          >
                            <X className="w-3 h-3" />
                          </button>
                          {photos.length > 1 && (
                            <div className="absolute bottom-1 inset-x-1 flex items-center justify-between">
                              <button
                                type="button"
                                aria-label="Move photo left"
                                disabled={idx === 0}
                                onClick={() => movePhoto(idx, -1)}
                                className="w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center disabled:opacity-30"
                              >
                                <ChevronLeft className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label="Move photo right"
                                disabled={idx === photos.length - 1}
                                onClick={() => movePhoto(idx, 1)}
                                className="w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center disabled:opacity-30"
                              >
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* VOICE / AUDIO MODE */}
            {mode === 'audio' && (
              <div className="border-2 border-dashed border-pink-200 dark:border-slate-700 rounded-2xl p-5 bg-pink-50/40 dark:bg-slate-800/40 space-y-3 text-center">
                {!audioBlob ? (
                  <>
                    <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#ec0078] to-purple-600 text-white flex items-center justify-center mx-auto shadow-md">
                      <Mic className="w-7 h-7" />
                    </div>
                    <p className="text-sm font-black text-slate-900 dark:text-white">
                      {isRecordingAudio ? `Recording ${formatTimer(recordingSeconds)}` : 'Record or Upload Voice Post'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Mic activates only when you tap Record.
                    </p>
                    <div className="flex items-center justify-center gap-2 pt-1">
                      {isRecordingAudio ? (
                        <button
                          type="button"
                          onClick={handleStopAudioRecording}
                          className="px-5 py-2.5 rounded-xl bg-rose-600 text-white font-black text-xs flex items-center gap-1.5"
                        >
                          <Square className="w-3.5 h-3.5 fill-current" />
                          <span>Stop Recording</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleStartAudioRecording}
                          className="px-5 py-2.5 rounded-xl bg-[#ec0078] text-white font-black text-xs flex items-center gap-1.5"
                        >
                          <Mic className="w-3.5 h-3.5" />
                          <span>Record Voice</span>
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={isRecordingAudio}
                        onClick={() => audioInputRef.current?.click()}
                        className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-pink-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 disabled:opacity-50"
                      >
                        Upload Audio
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="space-y-3">
                    <div className="text-xs font-extrabold text-slate-800 dark:text-white truncate">
                      {audioFileName || 'Recorded voice note'} {audioDuration ? `(${audioDuration})` : ''}
                    </div>
                    {audioPreviewUrl && <audio src={audioPreviewUrl} controls className="w-full" />}
                    <button
                      type="button"
                      onClick={clearAudio}
                      className="inline-flex items-center gap-1 text-xs font-bold text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete &amp; Re-record</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Common Caption / Metadata Fields */}
            {hasReadyMedia && (
              <>
                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => setShowPublishPreview((p) => !p)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{showPublishPreview ? 'Edit Details' : 'Preview Card'}</span>
                  </button>
                </div>

                {showPublishPreview ? (
                  <div className="rounded-2xl border border-pink-200 bg-pink-50/40 p-3.5 space-y-1.5">
                    <p className="text-[11px] font-black uppercase text-[#ec0078]">
                      Preview ({visibility} • {mode})
                    </p>
                    <h3 className="text-sm font-black text-slate-900">{title.trim() || 'Untitled Post'}</h3>
                    {description.trim() && <p className="text-xs text-slate-600">{description.trim()}</p>}
                    {parsedHashtags.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {parsedHashtags.map((tag) => (
                          <span key={tag} className="text-[11px] font-bold text-[#ec0078] bg-pink-100 px-2 py-0.5 rounded-md">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label htmlFor="studio-post-title" className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                          Caption / Title *
                        </label>
                        <span className="text-[11px] text-slate-400 tabular-nums">{title.length}/120</span>
                      </div>
                      <input
                        id="studio-post-title"
                        type="text"
                        maxLength={120}
                        disabled={isUploading}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Write a caption..."
                        className="w-full rounded-xl border border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-[#ec0078]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label htmlFor="studio-post-desc" className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                          Description (Optional)
                        </label>
                        <span className="text-[11px] text-slate-400 tabular-nums">{description.length}/400</span>
                      </div>
                      <textarea
                        id="studio-post-desc"
                        rows={2}
                        maxLength={400}
                        disabled={isUploading}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Add more details..."
                        className="w-full rounded-xl border border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm resize-none focus:outline-none focus:border-[#ec0078]"
                      />
                    </div>

                    <div>
                      <label htmlFor="studio-post-tags" className="text-xs font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-1 mb-1">
                        <Hash className="w-3.5 h-3.5 text-[#ec0078]" />
                        <span>Hashtags (Optional)</span>
                      </label>
                      <input
                        id="studio-post-tags"
                        type="text"
                        maxLength={140}
                        disabled={isUploading}
                        value={hashtagsInput}
                        onChange={(e) => setHashtagsInput(e.target.value)}
                        placeholder="#joyearn #fun #voice"
                        className="w-full rounded-xl border border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-[#ec0078]"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowMoreOptions((p) => !p)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-pink-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-xs font-bold text-slate-700 dark:text-slate-200"
                    >
                      <span>More Options (Category, Visibility &amp; Comments)</span>
                      <ChevronDown className={`w-4 h-4 transition-transform ${showMoreOptions ? 'rotate-180' : ''}`} />
                    </button>

                    {showMoreOptions && (
                      <div className="space-y-3 pt-1">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="text-xs font-extrabold block mb-1">Category</label>
                            <select
                              value={category}
                              onChange={(e) => setCategory(e.target.value as VlogCategory)}
                              className="w-full rounded-xl border border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-bold"
                            >
                              {VLOG_CATEGORIES.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.icon} {c.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="text-xs font-extrabold block mb-1">Entertainment</label>
                            <select
                              value={entertainmentCategory}
                              onChange={(e) => {
                                setEntertainmentCategory(e.target.value);
                                if (e.target.value) setCategory(mapEntertainmentCategoryToVlogCategory(e.target.value));
                              }}
                              className="w-full rounded-xl border border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-bold"
                            >
                              <option value="">General</option>
                              {FUNNY_ENTERTAINMENT_CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                  {cat}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="text-xs font-extrabold flex items-center gap-1 mb-1">
                            <Captions className="w-3.5 h-3.5 text-[#ec0078]" />
                            <span>Subtitles / Captions</span>
                          </label>
                          <input
                            type="text"
                            maxLength={400}
                            value={captionsText}
                            onChange={(e) => setCaptionsText(e.target.value)}
                            placeholder="Optional subtitle text..."
                            className="w-full rounded-xl border border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
                          />
                        </div>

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
                              onClick={() => setVisibility(id)}
                              className={`py-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 border ${
                                visibility === id
                                  ? 'bg-[#ec0078] text-white border-[#ec0078]'
                                  : 'bg-white dark:bg-slate-900 border-pink-200 dark:border-slate-700'
                              }`}
                            >
                              <Icon className="w-3 h-3" />
                              <span>{label}</span>
                            </button>
                          ))}
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setCommentPrivacy('public')}
                            className={`py-2 rounded-xl text-xs font-bold border ${
                              commentPrivacy === 'public'
                                ? 'bg-[#ec0078] text-white border-[#ec0078]'
                                : 'bg-white dark:bg-slate-900 border-pink-200 dark:border-slate-700'
                            }`}
                          >
                            Public Comments
                          </button>
                          <button
                            type="button"
                            onClick={() => setCommentPrivacy('private')}
                            className={`py-2 rounded-xl text-xs font-bold border ${
                              commentPrivacy === 'private'
                                ? 'bg-slate-900 text-white border-slate-900'
                                : 'bg-white dark:bg-slate-900 border-pink-200 dark:border-slate-700'
                            }`}
                          >
                            Private Comments
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/20 p-3">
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
                          I accept the JoyEarn Terms of Use &amp; Community Guidelines and confirm this post is original and family-friendly.
                        </span>
                      </label>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug px-1">
                        Automated keyword filtering assists moderation and is not 100% accurate.
                      </p>
                    </div>
                  </div>
                )}
              </>
            )}

            {isUploading && (
              <div className="bg-pink-50 dark:bg-slate-800 border border-pink-200 dark:border-slate-700 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between text-xs font-black text-[#ec0078]">
                  <span>
                    {uploadStatus === 'paused'
                      ? 'Paused'
                      : uploadStatus === 'processing'
                        ? 'Publishing...'
                        : 'Uploading...'}
                  </span>
                  <span className="tabular-nums">{uploadProgress}%</span>
                </div>
                <div className="w-full h-2.5 bg-pink-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#ec0078] to-purple-500 transition-all duration-200"
                    style={{ width: `${Math.max(4, uploadProgress)}%` }}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleTogglePauseUpload}
                    className="flex-1 py-1.5 rounded-lg bg-white border border-pink-200 text-[#831843] text-[11px] font-bold flex items-center justify-center gap-1"
                  >
                    {isUploadPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                    <span>{isUploadPaused ? 'Resume' : 'Pause'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelActiveUpload}
                    className="flex-1 py-1.5 rounded-lg bg-rose-100 text-rose-700 text-[11px] font-bold"
                  >
                    Cancel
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

          {/* Footer */}
          <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950 border-t border-pink-100 dark:border-slate-800 flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={isUploading}
              onClick={handleSaveDraft}
              className="px-3.5 py-2.5 rounded-xl border border-pink-200 bg-pink-50 text-[#831843] font-bold text-xs flex items-center gap-1 disabled:opacity-50"
            >
              <Bookmark className="w-3.5 h-3.5 text-[#ec0078]" />
              <span>Draft</span>
            </button>
            <button
              type="button"
              disabled={!hasReadyMedia || isUploading}
              onClick={handlePublish}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#ec0078] to-purple-600 text-white font-black text-sm flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <Upload className="w-4 h-4" />
              <span>
                {isUploading
                  ? `Uploading ${uploadProgress}%`
                  : errorMsg
                    ? 'Retry'
                    : mode === 'photos'
                      ? photos.length > 1
                        ? `Publish ${photos.length} Photos`
                        : 'Publish Photo'
                      : mode === 'audio'
                        ? 'Publish Voice'
                        : 'Publish Video'}
              </span>
            </button>
          </div>
        </div>
      </div>

      <VideoEditorModal
        isOpen={isEditorOpen}
        sourceBlob={selectedBlob}
        sourceUrl={previewUrl}
        initialTitle={title}
        onClose={() => setIsEditorOpen(false)}
        onExportComplete={(editedBlob, durLabel) => {
          setIsEditorOpen(false);
          setVideoDuration(durLabel);
          void loadVideoIntoPreview(editedBlob, `edited_${selectedFileName || 'video.webm'}`);
        }}
      />
    </>
  );
};

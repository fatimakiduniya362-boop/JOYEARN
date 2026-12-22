import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  X,
  Play,
  Plus,
  Flag,
  ShieldCheck,
  Info,
  CheckCircle2,
  Clock,
  AlertCircle,
  Ban,
  ArrowLeft,
  RefreshCw,
  Video,
  Upload,
  Film,
  Trash2,
  Clapperboard,
  Heart,
  MessageCircle,
  Lock,
  Globe,
  Send,
  Loader2,
} from 'lucide-react';
import { AppUser, VideoContent } from '../types';
import { ensureAuthenticatedFirebaseUser } from '../services/googleAuth';
import {
  VlogItem,
  ReelComment,
  VlogCommentsFetchResult,
  VlogCategory,
  VLOG_CATEGORIES,
  VLOG_REPORT_REASONS,
  VlogReportReason,
  submitVlog,
  getApprovedVlogs,
  getUserVlogs,
  reportVlog,
  blockCreator,
  extractYouTubeVlogId,
  getSubmissionsCountToday,
  getPlayableVlogUrl,
  filterValidFeedVideos,
  checkVlogContentSafety,
  toggleVlogLike,
  fetchVlogLikeCounts,
  getVlogComments,
  addVlogComment,
  deleteVlogComment,
  reportVlogComment,
  updateVlogCommentPrivacy,
} from '../services/vlogService';
import { generateVideoThumbnail, getVideoMetadata } from '../services/videoStorageService';
import { CommunitySafetyModal } from './CommunitySafetyModal';
import { soundService } from '../services/soundService';
import { acceptUgcTerms, hasAcceptedUgcTerms } from '../services/taskMarketplaceService';
import { useHaptics } from '../hooks/useHaptics';
import { WatchPage } from './WatchPage';
import { ReelsViewer } from './ReelsViewer';
import {
  getDataSaverPreferences,
  getNetworkProfile,
  resolveVideoPlaybackPolicy,
  buildYouTubeEmbedUrl,
} from '../services/dataSaverService';
import { validateSelectedMediaFile } from '../services/cameraPermissionService';
import { adMobManager, NATIVE_AD_EVERY_N_ITEMS } from '../services/adMobService';
import { AdBannerSlot } from './AdBannerSlot';
import type { VerifiedRewardedAdCallbackPayload } from './AdMobRewardedModal';
import { recordDailyFeatureActivity } from '../services/smartTasksAndStatsService';

interface VlogsSectionProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: AppUser | null;
  seniorMode?: boolean;
  onOpenLiveCamera?: () => void;
  onOpenAuth?: () => void;
  initialTab?: 'videos' | 'vlogs';
  videos?: VideoContent[];
  onEarnPoints?: (points: number, reason: string) => void | Promise<unknown>;
  onToggleOffline?: (videoId: string) => void;
  watchedVideoIds?: string[];
  onCompleteVideo?: (videoId: string) => void;
  isModal?: boolean;
  refreshTrigger?: number;
  onOpenNotifications?: () => void;
  onOpenProfile?: () => void;
  unreadNotificationCount?: number;
  hasAdFree?: boolean;
  onVerifiedRewardedAd?: (verified: VerifiedRewardedAdCallbackPayload) => void;
}

export const VlogsSection: React.FC<VlogsSectionProps> = ({
  isOpen,
  onClose,
  currentUser,
  seniorMode = false,
  onOpenLiveCamera,
  onOpenAuth,
  initialTab = 'videos',
  videos,
  onEarnPoints,
  onToggleOffline,
  watchedVideoIds,
  onCompleteVideo,
  isModal = false,
  refreshTrigger = 0,
  onOpenNotifications,
  onOpenProfile,
  unreadNotificationCount = 0,
  hasAdFree = false,
  onVerifiedRewardedAd,
}) => {
  const { success, warning } = useHaptics();

  // Top Level Navigation: "videos" (redesigned pink-and-white Watch/Vlogs feed) vs "vlogs" (Community upload studio)
  const [mainSection, setMainSection] = useState<'videos' | 'vlogs'>(
    initialTab === 'vlogs' ? 'vlogs' : 'videos'
  );

  useEffect(() => {
    setMainSection(initialTab === 'vlogs' ? 'vlogs' : 'videos');
  }, [initialTab]);

  const [activeTab, setActiveTab] = useState<'feed' | 'reels' | 'share' | 'myVlogs'>('feed');
  const [selectedReelId, setSelectedReelId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [vlogs, setVlogs] = useState<VlogItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [visibleCount, setVisibleCount] = useState(16);
  const [activePlayingVlog, setActivePlayingVlog] = useState<VlogItem | null>(null);
  const [activePlayingNativeUrl, setActivePlayingNativeUrl] = useState<string | null>(null);
  const [inlineVideoLoading, setInlineVideoLoading] = useState(false);
  const [inlineVideoError, setInlineVideoError] = useState<string | null>(null);
  const [inlineVideoRetryKey, setInlineVideoRetryKey] = useState(0);
  const [failedEmbedIds, setFailedEmbedIds] = useState<Record<string, boolean>>({});

  // Share Form State (Native Video & Optional YouTube Link)
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [nativeVideoFile, setNativeVideoFile] = useState<File | null>(null);
  const [nativeVideoBlob, setNativeVideoBlob] = useState<Blob | null>(null);
  const [nativeVideoPreviewUrl, setNativeVideoPreviewUrl] = useState<string | null>(null);
  const [videoDuration, setVideoDuration] = useState<string>('');
  const [isShortVideo, setIsShortVideo] = useState<boolean>(false);
  const [videoSizeMb, setVideoSizeMb] = useState<number>(0);
  const [customThumbnailUrl, setCustomThumbnailUrl] = useState<string | null>(null);
  const [processingVideo, setProcessingVideo] = useState<boolean>(false);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const activeInlineVideoRef = React.useRef<HTMLVideoElement | null>(null);
  const submittingLockRef = React.useRef<boolean>(false);
  const retryVlogIdRef = React.useRef<string | undefined>(undefined);
  const likingIdsRef = React.useRef<Set<string>>(new Set());
  const uploadedMediaCacheRef = React.useRef<{
    vlogId: string;
    videoUrl: string;
    storagePath?: string;
  } | null>(null);

  const [vlogTitle, setVlogTitle] = useState('');
  const [vlogDesc, setVlogDesc] = useState('');
  const [vlogCat, setVlogCat] = useState<VlogCategory>('other');
  const [shareCommentPrivacy, setShareCommentPrivacy] = useState<'public' | 'private'>('public');
  const [hasPermission, setHasPermission] = useState(true);
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [submitSuccess, setSubmitSuccess] = useState<VlogItem | null>(null);
  const [showTutorialTip, setShowTutorialTip] = useState(false);

  // Community Guidelines & Safety Gate Dialogs
  const [showGuidelinesModal, setShowGuidelinesModal] = useState<boolean>(false);
  const [showSafetyGateModal, setShowSafetyGateModal] = useState<boolean>(false);

  // My Vlogs State
  const [myVlogs, setMyVlogs] = useState<VlogItem[]>([]);
  const [loadingMyVlogs, setLoadingMyVlogs] = useState(false);

  // Report & Block State
  const [reportingVlog, setReportingVlog] = useState<VlogItem | null>(null);
  const [selectedReportReason, setSelectedReportReason] = useState<VlogReportReason>('inappropriate clothing or content');
  const [reportSuccessMessage, setReportSuccessMessage] = useState<string | null>(null);
  const [blockedCreatorMessage, setBlockedCreatorMessage] = useState<string | null>(null);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [likingId, setLikingId] = useState<string | null>(null);

  // Comments Drawer & Privacy State
  const [commentVlog, setCommentVlog] = useState<VlogItem | null>(null);
  const [commentsList, setCommentsList] = useState<ReelComment[]>([]);
  const [commentsMeta, setCommentsMeta] = useState<VlogCommentsFetchResult | null>(null);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentInput, setCommentInput] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [updatingPrivacyId, setUpdatingPrivacyId] = useState<string | null>(null);
  const [actionToast, setActionToast] = useState<string | null>(null);

  // Load feed on open or tab change
  const loadFeed = async (forceRefresh = false) => {
    setLoading(true);
    try {
      const items = await getApprovedVlogs(forceRefresh);
      if (items.length > 0) {
        const { likedIds: userLikes, counts } = await fetchVlogLikeCounts(
          items.map((v) => v.id),
          currentUser?.uid
        );
        const syncedItems = items.map((v) =>
          typeof counts[v.id] === 'number'
            ? { ...v, likeCount: counts[v.id] }
            : v
        );
        setVlogs(syncedItems);
        setLikedIds(userLikes);
      } else {
        setVlogs(items);
        setLikedIds(new Set());
      }
    } catch (e) {
      console.warn('Could not load vlogs:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleLike = async (vlog: VlogItem) => {
    if (likingIdsRef.current.has(vlog.id)) return;
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'like vlogs');
    if (!authCheck.ok || !authCheck.user) {
      showToast(authCheck.error || 'Please sign in to like posts.');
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
      setVlogs((prev) =>
        prev.map((item) =>
          item.id === vlog.id ? { ...item, likeCount: res.likeCount } : item
        )
      );
      setMyVlogs((prev) =>
        prev.map((item) =>
          item.id === vlog.id ? { ...item, likeCount: res.likeCount } : item
        )
      );
      if (res.liked) {
        recordDailyFeatureActivity(activeUid, 'feature_vlog_engage');
      }
    } finally {
      likingIdsRef.current.delete(vlog.id);
      setLikingId((curr) => (curr === vlog.id ? null : curr));
    }
  };

  const showToast = (msg: string) => {
    setActionToast(msg);
    window.setTimeout(() => {
      setActionToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const openCommentsDrawer = async (vlog: VlogItem) => {
    soundService.playClick();
    setCommentVlog(vlog);
    setCommentInput('');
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

  const handleSubmitVlogComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentVlog || submittingComment) return;
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'comment');
    if (!authCheck.ok || !authCheck.user) {
      setCommentError(authCheck.error || 'Please sign in to your JoyEarn account to comment.');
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
        authorName: currentUser?.displayName || authCheck.user.displayName || 'Community Learner',
        authorPhotoURL: currentUser?.photoURL || authCheck.user.photoURL || '',
        text: commentInput,
        vlogHint: commentVlog,
      });
      if (!res.success || !res.comment) {
        warning();
        setCommentError(res.error || 'Could not post comment.');
        return;
      }
      success();
      setCommentInput('');
      setCommentsList((prev) => [res.comment!, ...prev]);
      if (typeof res.commentCount === 'number') {
        const updatedCount = res.commentCount;
        setCommentsMeta((prev) => (prev ? { ...prev, totalCount: updatedCount } : prev));
        setVlogs((prev) =>
          prev.map((v) => (v.id === commentVlog.id ? { ...v, commentCount: updatedCount } : v))
        );
        setMyVlogs((prev) =>
          prev.map((v) => (v.id === commentVlog.id ? { ...v, commentCount: updatedCount } : v))
        );
        setCommentVlog((curr) => (curr ? { ...curr, commentCount: updatedCount } : curr));
      }
      recordDailyFeatureActivity(activeUid, 'feature_vlog_engage');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteVlogComment = async (comment: ReelComment) => {
    if (!commentVlog) return;
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'delete comments');
    if (!authCheck.ok || !authCheck.user) return;
    soundService.playClick();
    const res = await deleteVlogComment({
      vlogId: commentVlog.id,
      commentId: comment.id,
      requesterUid: authCheck.user.uid,
    });
    if (!res.success) {
      warning();
      setCommentError(res.error || 'Could not delete comment.');
      return;
    }
    setCommentsList((prev) => prev.filter((c) => c.id !== comment.id));
    if (typeof res.commentCount === 'number') {
      const updatedCount = res.commentCount;
      setCommentsMeta((prev) => (prev ? { ...prev, totalCount: updatedCount } : prev));
      setVlogs((prev) =>
        prev.map((v) => (v.id === commentVlog.id ? { ...v, commentCount: updatedCount } : v))
      );
      setMyVlogs((prev) =>
        prev.map((v) => (v.id === commentVlog.id ? { ...v, commentCount: updatedCount } : v))
      );
    }
    showToast('Comment deleted.');
  };

  const handleReportVlogComment = async (comment: ReelComment) => {
    if (!commentVlog) return;
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'report comments');
    if (!authCheck.ok || !authCheck.user) {
      onOpenAuth?.();
      return;
    }
    soundService.playClick();
    const res = await reportVlogComment({
      vlogId: commentVlog.id,
      commentId: comment.id,
      reporterUid: authCheck.user.uid,
      reason: 'offensive language',
    });
    if (res.autoHidden) {
      setCommentsList((prev) => prev.filter((c) => c.id !== comment.id));
      showToast('Comment hidden after multiple safety reports.');
    } else {
      showToast('Comment reported for safety review.');
    }
  };

  const handleToggleVlogCommentPrivacy = async (
    vlog: VlogItem,
    nextPrivacy: 'public' | 'private'
  ) => {
    if (updatingPrivacyId === vlog.id) return;
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'update comment privacy');
    if (!authCheck.ok || !authCheck.user) return;
    const activeUid = authCheck.user.uid;
    if (vlog.uid !== activeUid) return;
    soundService.playClick();
    setUpdatingPrivacyId(vlog.id);
    try {
      const res = await updateVlogCommentPrivacy({
        vlogId: vlog.id,
        ownerUid: activeUid,
        commentPrivacy: nextPrivacy,
      });
      if (!res.success) {
        warning();
        showToast(res.error || 'Could not update comment privacy.');
        return;
      }
      success();
      setVlogs((prev) =>
        prev.map((v) => (v.id === vlog.id ? { ...v, commentPrivacy: nextPrivacy } : v))
      );
      setMyVlogs((prev) =>
        prev.map((v) => (v.id === vlog.id ? { ...v, commentPrivacy: nextPrivacy } : v))
      );
      setCommentVlog((curr) =>
        curr && curr.id === vlog.id ? { ...curr, commentPrivacy: nextPrivacy } : curr
      );
      setCommentsMeta((curr) => (curr ? { ...curr, privacy: nextPrivacy } : curr));
      showToast(
        nextPrivacy === 'private'
          ? 'Comments set to Private (Only you can read comments; vlog stays Public).'
          : 'Comments set to Public.'
      );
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
      console.warn('Could not load user vlogs:', e);
    } finally {
      setLoadingMyVlogs(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadFeed(refreshTrigger > 0);
      if (currentUser?.uid) {
        loadMySubmittedVlogs();
      }
    }
  }, [isOpen, currentUser?.uid, refreshTrigger]);

  // Resolve active playable URL for activePlayingVlog & stop stale inline decoders on switch/close
  useEffect(() => {
    let active = true;
    if (activePlayingVlog) {
      if (
        activePlayingVlog.videoType === 'upload' ||
        activePlayingVlog.videoType === 'recorded' ||
        activePlayingVlog.nativeMediaId ||
        !activePlayingVlog.videoId
      ) {
        getPlayableVlogUrl(activePlayingVlog).then((url) => {
          if (active) setActivePlayingNativeUrl(url);
        });
      } else {
        setActivePlayingNativeUrl(null);
      }
    } else {
      if (activeInlineVideoRef.current) {
        try {
          activeInlineVideoRef.current.pause();
          activeInlineVideoRef.current.removeAttribute('src');
          activeInlineVideoRef.current.load();
        } catch {}
      }
      setActivePlayingNativeUrl(null);
    }
    return () => {
      active = false;
    };
  }, [activePlayingVlog]);

  useEffect(() => {
    if (!isOpen) {
      setActivePlayingVlog(null);
      if (activeInlineVideoRef.current) {
        try {
          activeInlineVideoRef.current.pause();
          activeInlineVideoRef.current.removeAttribute('src');
          activeInlineVideoRef.current.load();
        } catch {}
      }
    }
    return () => {
      if (activeInlineVideoRef.current) {
        try {
          activeInlineVideoRef.current.pause();
          activeInlineVideoRef.current.removeAttribute('src');
          activeInlineVideoRef.current.load();
        } catch {}
      }
    };
  }, [isOpen]);

  // Derived YouTube Preview ID from Form Input (Optional)
  const previewVideoId = useMemo(() => {
    return extractYouTubeVlogId(youtubeUrl);
  }, [youtubeUrl]);

  // Handle Native Video File Selection from Device Gallery
  const handleNativeVideoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    soundService.playClick();
    setFormError(null);

    // Format & size validation via centralized validator
    const validation = validateSelectedMediaFile(file, 'video', 150);
    if (!validation.valid) {
      setFormError(validation.error || 'Please select a valid video file format (MP4, WebM, MOV, or OGG).');
      warning();
      return;
    }

    if (nativeVideoPreviewUrl && nativeVideoPreviewUrl.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(nativeVideoPreviewUrl);
      } catch {}
    }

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
      if (thumbnail) {
        setCustomThumbnailUrl(thumbnail);
      }

      // Auto-populate title if empty
      if (!vlogTitle.trim()) {
        const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ').slice(0, 80);
        setVlogTitle(cleanName);
      }

      success();
    } catch (err: any) {
      console.warn('Error processing video:', err);
      setFormError('Could not process this video file. Please try another format.');
      warning();
    } finally {
      setProcessingVideo(false);
    }
  };


  const handleClearNativeVideo = () => {
    soundService.playClick();
    retryVlogIdRef.current = undefined;
    uploadedMediaCacheRef.current = null;
    if (nativeVideoPreviewUrl && nativeVideoPreviewUrl.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(nativeVideoPreviewUrl);
      } catch {}
    }
    setNativeVideoFile(null);
    setNativeVideoBlob(null);
    setNativeVideoPreviewUrl(null);
    setVideoDuration('');
    setIsShortVideo(false);
    setVideoSizeMb(0);
    setCustomThumbnailUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Launch camera directly for 1-tap TikTok-style recording (UGC terms are verified at upload time)
  const handleLaunchCamera = () => {
    soundService.playClick();
    onOpenLiveCamera?.();
  };

  const handleConfirmSafetyGateAndOpenCam = () => {
    setShowSafetyGateModal(false);
    try {
      localStorage.setItem('joyearn_camera_safety_acknowledged', 'true');
    } catch {}
    onOpenLiveCamera?.();
  };

  // Filtered vlogs list based on category & failed embeds
  const filteredVlogs = useMemo(() => {
    const valid = filterValidFeedVideos(vlogs, {
      requireDirectStream: false,
      failedIds: failedEmbedIds,
    });
    if (selectedCategory === 'All') return valid;
    return valid.filter((v) => v.category.toLowerCase() === selectedCategory.toLowerCase());
  }, [vlogs, selectedCategory, failedEmbedIds]);

  const displayedVlogs = useMemo(() => {
    return filteredVlogs.slice(0, visibleCount);
  }, [filteredVlogs, visibleCount]);

  // Approved Reels (short vertical clips or fallback to approved vlogs if none marked short)
  const reelVlogs = useMemo(() => {
    const valid = filterValidFeedVideos(vlogs, {
      requireDirectStream: false,
      failedIds: failedEmbedIds,
    });
    const shorts = valid.filter((v) => v.isShort);
    return shorts.length > 0 ? shorts : valid;
  }, [vlogs, failedEmbedIds]);

  if (!isOpen) return null;

  // Handle Share Submission
  const handleSubmitVlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || submittingLockRef.current) return;
    setFormError(null);

    if (!currentUser) {
      onOpenAuth?.();
      return;
    }

    // YouTube link is COMPLETELY OPTIONAL
    const cleanYtId = extractYouTubeVlogId(youtubeUrl);
    const hasYt = Boolean(cleanYtId);
    const hasNative = Boolean(nativeVideoBlob || nativeVideoFile);

    // Require either a native video (uploaded or recorded) OR an optional YouTube link
    if (!hasYt && !hasNative) {
      setFormError('Please attach a video from your device or enter an optional YouTube link.');
      warning();
      return;
    }

    if (!vlogTitle.trim()) {
      setFormError('Please provide a title for your vlog (max 80 characters).');
      warning();
      return;
    }

    // Strict Community Safety Guidelines automated check
    const safetyResult = checkVlogContentSafety(vlogTitle, vlogDesc);
    if (!safetyResult.isSafe) {
      setFormError(safetyResult.flaggedReason || 'This submission contains prohibited words that violate Community Safety Guidelines.');
      warning();
      return;
    }

    // Mandatory Community Safety acknowledgment checkbox
    if (!hasPermission && !hasAcceptedUgcTerms()) {
      setFormError('You must confirm that your video follows Terms of Use and Community Safety Guidelines.');
      warning();
      return;
    }
    acceptUgcTerms();

    if (hasNative && typeof navigator !== 'undefined' && navigator.onLine === false) {
      setFormError('You appear to be offline. Connect to the internet and tap Retry Upload.');
      warning();
      return;
    }

    submittingLockRef.current = true;
    setSubmitting(true);
    setUploadProgress(hasNative ? 5 : 0);
    adMobManager.setWorkflowBusy('upload', true);
    try {
      if (!retryVlogIdRef.current) {
        retryVlogIdRef.current = `vlog_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      }
      const vlogIdForAttempt = retryVlogIdRef.current;
      const cachedUpload =
        uploadedMediaCacheRef.current?.vlogId === vlogIdForAttempt
          ? uploadedMediaCacheRef.current
          : null;

      const res = await submitVlog({
        uid: currentUser.uid,
        creatorName: currentUser.displayName || 'Community Learner',
        creatorPhotoURL: currentUser.photoURL || '',
        title: vlogTitle,
        description: vlogDesc,
        category: vlogCat,
        vlogId: vlogIdForAttempt,
        existingUploadedVideoUrl: cachedUpload?.videoUrl,
        existingStoragePath: cachedUpload?.storagePath,
        videoId: cleanYtId || undefined,
        videoType: hasNative ? 'upload' : 'youtube',
        videoBlob: nativeVideoBlob || undefined,
        thumbnailUrl: customThumbnailUrl || undefined,
        duration: videoDuration || undefined,
        isShort: isShortVideo,
        fileSizeMb: videoSizeMb || undefined,
        visibility: 'public',
        commentPrivacy: shareCommentPrivacy,
        onUploadProgress: (pct) => setUploadProgress(Math.min(100, Math.max(0, Math.round(pct)))),
      });

      if (res.success && res.vlog) {
        retryVlogIdRef.current = undefined;
        uploadedMediaCacheRef.current = null;
        setUploadProgress(100);
        soundService.playFanfare();
        success();
        setSubmitSuccess(res.vlog);
        setYoutubeUrl('');
        setVlogTitle('');
        setVlogDesc('');
        setShareCommentPrivacy('public');
        handleClearNativeVideo();
        setHasPermission(true);
        await Promise.all([loadFeed(true), loadMySubmittedVlogs()]);
        setTimeout(() => {
          setSubmitSuccess(null);
          setActiveTab('myVlogs');
        }, 1500);
      } else {
        if (res.uploadedVideoUrl && res.vlogId) {
          uploadedMediaCacheRef.current = {
            vlogId: res.vlogId,
            videoUrl: res.uploadedVideoUrl,
            storagePath: res.storagePath,
          };
        }
        soundService.playWrong();
        warning();
        setFormError(res.error || 'Failed to submit vlog. Please check requirements.');
      }
    } catch (err: any) {
      soundService.playWrong();
      setFormError(err?.message || 'Error saving vlog. Please try again.');
    } finally {
      adMobManager.setWorkflowBusy('upload', false);
      submittingLockRef.current = false;
      setSubmitting(false);
      setUploadProgress(0);
    }
  };

  // Handle Report
  const handleConfirmReport = async () => {
    if (!reportingVlog) return;
    soundService.playClick();
    const res = await reportVlog(reportingVlog.id, selectedReportReason, currentUser?.uid);
    success();
    setReportSuccessMessage(
      res.autoHidden
        ? 'Report submitted. This vlog received multiple reports and has been automatically hidden.'
        : 'Thank you. Your report has been submitted for admin safety review.'
    );
    // Remove from active local list if auto-hidden
    if (res.autoHidden) {
      setVlogs((prev) => prev.filter((v) => v.id !== reportingVlog.id));
    }
    setTimeout(() => {
      setReportingVlog(null);
      setReportSuccessMessage(null);
    }, 2000);
  };

  // Handle Block Creator
  const handleBlockCreator = (creatorUid: string, creatorName: string) => {
    soundService.playClick();
    blockCreator(creatorUid);
    setBlockedCreatorMessage(`You have blocked ${creatorName}. Their vlogs will no longer appear for you.`);
    setVlogs((prev) => prev.filter((v) => v.uid !== creatorUid));
    setTimeout(() => setBlockedCreatorMessage(null), 3000);
  };

  if (!isOpen) return null;

  const content =
    mainSection === 'videos' ? (
      <div
        className={`w-full max-w-lg bg-white text-slate-900 flex flex-col relative ${
          isModal
            ? 'h-[92vh] rounded-3xl overflow-y-auto shadow-2xl border border-pink-100'
            : 'min-h-screen'
        }`}
      >
        <WatchPage
          videos={videos}
          onEarnPoints={onEarnPoints || (() => {})}
          onToggleOffline={onToggleOffline}
          seniorMode={seniorMode}
          watchedVideoIds={watchedVideoIds}
          onCompleteVideo={onCompleteVideo}
          onBackToHome={onClose}
          currentUser={currentUser}
          onOpenNotifications={onOpenNotifications}
          onOpenProfile={onOpenProfile}
          unreadNotificationCount={unreadNotificationCount}
          onOpenLiveCamera={onOpenLiveCamera}
          onOpenAuth={onOpenAuth}
          refreshTrigger={refreshTrigger}
          hasAdFree={hasAdFree}
          onVerifiedRewardedAd={onVerifiedRewardedAd}
          onOpenCommunityUpload={() => {
            setMainSection('vlogs');
            setActiveTab('share');
          }}
        />
      </div>
    ) : (
      <div
        className={`w-full max-w-lg bg-slate-900 text-white flex flex-col relative ${
          isModal
            ? 'h-[92vh] rounded-3xl overflow-hidden shadow-2xl border border-slate-800'
            : 'min-h-screen pb-28 shadow-xl border-x border-slate-800'
        }`}
      >
        {/* Return to Vlogs Feed bar when inside Community Upload view */}
        <div className="p-2.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setMainSection('videos');
            }}
            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 tap-bounce"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Watch Feed</span>
          </button>
          <button
            onClick={() => {
              soundService.playClick();
              onClose();
            }}
            className="w-9 h-9 rounded-2xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white tap-bounce shrink-0"
            title="Back to Home"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 flex flex-col min-h-0">
          {/* =========================================================================
              HEADER BAR FOR VLOGS
             ========================================================================= */}
          <div className="p-3.5 sm:p-4 bg-slate-950/90 backdrop-blur-md border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-pink-500 to-rose-600 flex items-center justify-center text-lg shadow-sm">
              🎬
            </div>
            <div>
              <h2 className="font-black text-sm sm:text-base leading-tight text-white flex items-center gap-1.5">
                <span>{seniorMode ? 'کمیونٹی وی لاگز' : 'Community Vlogs'}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-800/80 flex items-center gap-1">
                  <ShieldCheck className="w-2.5 h-2.5" /> All-Ages Safe
                </span>
              </h2>
              <p className="text-[11px] text-slate-400 font-medium">
                {seniorMode ? 'سیکھیں، بنائیں اور شیئر کریں' : 'Family-friendly native video uploads & creative vlogs'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                soundService.playClick();
                setShowGuidelinesModal(true);
              }}
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white bg-slate-900 border border-slate-800 flex items-center gap-1 tap-bounce"
              title="Community Safety Guidelines"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Rules</span>
            </button>

            {onOpenLiveCamera && (
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onOpenLiveCamera();
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-black bg-white text-rose-600 hover:bg-pink-50 border border-pink-200 flex items-center gap-1.5 tap-bounce shadow-sm"
                title="Open Vlogs Camera"
              >
                <Video className="w-3.5 h-3.5" />
                <span>Record</span>
              </button>
            )}

            <button
              onClick={() => {
                soundService.playClick();
                setActiveTab(activeTab === 'share' ? 'feed' : 'share');
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 tap-bounce transition-all ${
                activeTab === 'share'
                  ? 'bg-slate-800 text-slate-200'
                  : 'bg-gradient-to-r from-rose-600 to-pink-600 hover:brightness-110 text-white shadow-md'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{activeTab === 'share' ? 'Back to Feed' : 'Share Vlog'}</span>
            </button>

            <button
              onClick={() => {
                soundService.playClick();
                onClose();
              }}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white tap-bounce"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Global Block Notice Banner */}
        {blockedCreatorMessage && (
          <div className="bg-amber-950/90 border-b border-amber-800 px-4 py-2 text-xs text-amber-200 flex items-center gap-2 shrink-0 animate-fadeIn">
            <Ban className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{blockedCreatorMessage}</span>
          </div>
        )}
        {actionToast && (
          <div className="bg-emerald-950/95 border-b border-emerald-700/70 px-4 py-2 text-xs text-emerald-200 flex items-center gap-2 shrink-0 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{actionToast}</span>
          </div>
        )}

        {/* =========================================================================
            TABS: FEED / REELS / MY VLOGS
           ========================================================================= */}
        <div className="flex items-center justify-between px-4 py-2 bg-slate-950 border-b border-slate-800/80 text-xs shrink-0 gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            <button
              onClick={() => {
                soundService.playClick();
                setActiveTab('feed');
              }}
              className={`px-3 py-1.5 rounded-xl font-extrabold transition-all tap-bounce whitespace-nowrap ${
                activeTab === 'feed'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {seniorMode ? 'فیڈ' : 'Feed'}
            </button>
            <button
              onClick={() => {
                soundService.playClick();
                setActivePlayingVlog(null);
                setSelectedReelId(null);
                setActiveTab('reels');
              }}
              className={`px-3 py-1.5 rounded-xl font-extrabold transition-all tap-bounce flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'reels'
                  ? 'bg-gradient-to-r from-pink-600 to-rose-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Clapperboard className="w-3.5 h-3.5" />
              <span>{seniorMode ? 'ریلز' : 'Reels'}</span>
              {reelVlogs.length > 0 && (
                <span className="text-[10px] font-mono tabular-nums opacity-85">
                  ({reelVlogs.length})
                </span>
              )}
            </button>
            <button
              onClick={() => {
                soundService.playClick();
                if (!currentUser) {
                  onOpenAuth?.();
                  return;
                }
                setActiveTab('myVlogs');
                loadMySubmittedVlogs();
              }}
              className={`px-3 py-1.5 rounded-xl font-extrabold transition-all tap-bounce flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'myVlogs'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>{seniorMode ? 'میرے وی لاگز' : 'My Vlogs'}</span>
              {myVlogs.length > 0 && (
                <span className="w-4 h-4 rounded-full bg-white/20 text-[10px] font-mono flex items-center justify-center">
                  {myVlogs.length}
                </span>
              )}
            </button>
          </div>

          <div className="text-[11px] text-slate-400 flex items-center gap-1 shrink-0">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">All-Ages Protected</span>
          </div>
        </div>

        {/* =========================================================================
            BODY CONTENT
           ========================================================================= */}
        <div className={`flex-1 overflow-y-auto ${activeTab === 'reels' ? 'p-2 sm:p-3' : 'p-4 space-y-4'}`}>
          {/* =====================================================================
              VIEW 0: REELS (Vertical Snap-Scroll Short Video Feed)
             ===================================================================== */}
          {activeTab === 'reels' && (
            <ReelsViewer
              reels={reelVlogs}
              currentUser={currentUser}
              seniorMode={seniorMode}
              initialReelId={selectedReelId}
              hasAdFree={hasAdFree}
              onReportVlog={(vlog) => setReportingVlog(vlog)}
              onBlockCreator={handleBlockCreator}
              onCreateReel={() => {
                setIsShortVideo(true);
                setActiveTab('share');
              }}
              onOpenCamera={handleLaunchCamera}
              onOpenAuth={onOpenAuth}
              onEarnPoints={onEarnPoints}
            />
          )}
          {/* =====================================================================
              VIEW 1: FEED OF APPROVED VLOGS
             ===================================================================== */}
          {activeTab === 'feed' && (
            <div className="space-y-4">
              {/* Category Filter Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none -mx-1 px-1">
                <button
                  onClick={() => {
                    soundService.playClick();
                    setSelectedCategory('All');
                  }}
                  className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-black transition-all tap-bounce ${
                    selectedCategory === 'All'
                      ? 'bg-pink-600 text-white shadow-xs'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  All Vlogs
                </button>
                {VLOG_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      soundService.playClick();
                      setSelectedCategory(cat.id);
                    }}
                    className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all tap-bounce ${
                      selectedCategory.toLowerCase() === cat.id.toLowerCase()
                        ? 'bg-pink-600 text-white shadow-xs'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.label}</span>
                  </button>
                ))}
              </div>

              {/* Active Playing Video Embed Modal/Overlay */}
              {activePlayingVlog && (
                <div className="bg-slate-950 rounded-3xl p-3 border border-pink-500/40 shadow-xl space-y-3 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between text-xs pb-1">
                    <span className="font-bold text-pink-400 flex items-center gap-1.5 truncate pr-2">
                      <Play className="w-3.5 h-3.5 fill-current shrink-0" /> Now Playing: {activePlayingVlog.title}
                    </span>
                    <button
                      onClick={() => setActivePlayingVlog(null)}
                      className="text-slate-400 hover:text-white px-2 py-0.5 rounded-lg bg-slate-800 shrink-0"
                    >
                      Close Player ✕
                    </button>
                  </div>
                  <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-inner border border-slate-800 flex items-center justify-center relative">
                    {activePlayingVlog.videoType === 'photo' || activePlayingVlog.mediaKind === 'photo' ? (
                      <img
                        src={activePlayingNativeUrl || activePlayingVlog.photoUrls?.[0] || activePlayingVlog.videoUrl || activePlayingVlog.thumbnail}
                        alt={activePlayingVlog.title}
                        className="w-full h-full object-contain bg-black"
                      />
                    ) : activePlayingVlog.videoType === 'carousel' || activePlayingVlog.mediaKind === 'carousel' ? (
                      <img
                        src={activePlayingVlog.photoUrls?.[0] || activePlayingNativeUrl || activePlayingVlog.videoUrl || activePlayingVlog.thumbnail}
                        alt={activePlayingVlog.title}
                        className="w-full h-full object-contain bg-black"
                      />
                    ) : activePlayingVlog.videoType === 'audio' || activePlayingVlog.mediaKind === 'audio' ? (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-4 bg-gradient-to-br from-slate-900 to-slate-950">
                        <span className="text-3xl">🎙️</span>
                        <audio
                          src={activePlayingNativeUrl || activePlayingVlog.audioUrl || activePlayingVlog.videoUrl}
                          controls
                          autoPlay
                          className="w-full max-w-xs"
                        />
                      </div>
                    ) : activePlayingNativeUrl || (activePlayingVlog.videoType && activePlayingVlog.videoType !== 'youtube') ? (() => {
                      const vlogPolicy = resolveVideoPlaybackPolicy(
                        getDataSaverPreferences(),
                        getNetworkProfile(),
                        'direct_file'
                      );
                      const resolvedSrc = activePlayingNativeUrl || activePlayingVlog.videoUrl || '';
                      if (!resolvedSrc) {
                        return (
                          <div className="p-4 text-center text-slate-400 text-xs">
                            Video source is unavailable. Try refreshing the feed.
                          </div>
                        );
                      }
                      return inlineVideoError ? (
                        <div className="p-4 text-center text-slate-300 text-xs space-y-2">
                          <p>{inlineVideoError}</p>
                          <button
                            type="button"
                            onClick={() => {
                              setInlineVideoError(null);
                              setInlineVideoLoading(true);
                              setInlineVideoRetryKey((k) => k + 1);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs"
                          >
                            Retry Video
                          </button>
                        </div>
                      ) : (
                        <>
                          {inlineVideoLoading && (
                            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/50 z-10">
                              <RefreshCw className="w-6 h-6 text-pink-400 animate-spin" />
                            </div>
                          )}
                          <video
                            key={`${activePlayingVlog.id}_${inlineVideoRetryKey}`}
                            ref={activeInlineVideoRef}
                            src={resolvedSrc}
                            poster={activePlayingVlog.thumbnail}
                            controls
                            preload={vlogPolicy.preloadMode}
                            autoPlay={vlogPolicy.shouldAutoplay}
                            playsInline
                            onLoadStart={() => setInlineVideoLoading(true)}
                            onCanPlay={() => setInlineVideoLoading(false)}
                            onLoadedData={() => setInlineVideoLoading(false)}
                            onWaiting={() => setInlineVideoLoading(true)}
                            onPlaying={() => setInlineVideoLoading(false)}
                            onError={() => {
                              setInlineVideoLoading(false);
                              setInlineVideoError('Unable to play this video right now. Check your connection or tap Retry.');
                            }}
                            className="w-full h-full object-contain bg-black"
                          />
                        </>
                      );
                    })() : activePlayingVlog.videoId ? (() => {
                      const ytPolicy = resolveVideoPlaybackPolicy(
                        getDataSaverPreferences(),
                        getNetworkProfile(),
                        'youtube'
                      );
                      return (
                        <iframe
                          src={buildYouTubeEmbedUrl(activePlayingVlog.videoId, ytPolicy)}
                          title={activePlayingVlog.title}
                          className="w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                          onError={() => {
                            setFailedEmbedIds((prev) => ({ ...prev, [activePlayingVlog.id]: true }));
                            setActivePlayingVlog(null);
                          }}
                        />
                      );
                    })() : (
                      <div className="p-4 text-center text-slate-400 text-xs">
                        Video source unavailable or loading
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Vlogs List */}
              {loading ? (
                <div className="py-12 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
                  <RefreshCw className="w-5 h-5 animate-spin text-pink-500" />
                  <span>Loading community vlogs...</span>
                </div>
              ) : displayedVlogs.length === 0 ? (
                <div className="p-8 text-center bg-slate-950/60 rounded-3xl border border-slate-800 space-y-3">
                  <span className="text-4xl block">🌿</span>
                  <h3 className="font-black text-sm text-white">No Vlogs in this Category Yet</h3>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto">
                    Be the first family creator to share an educational video or vlog in this topic!
                  </p>
                  <button
                    onClick={() => {
                      soundService.playClick();
                      setActiveTab('share');
                    }}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold tap-bounce"
                  >
                    Share a Vlog Now
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {displayedVlogs.map((vlog, idx) => {
                    const showNativeAfter =
                      !hasAdFree && (idx + 1) % NATIVE_AD_EVERY_N_ITEMS === 0;
                    return (
                      <React.Fragment key={vlog.id}>
                        {/* Vlog Card */}
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.25) }}
                          className="bg-slate-950 rounded-3xl border border-slate-800/90 overflow-hidden shadow-md hover:border-slate-700 transition-all"
                        >
                          {/* Thumbnail / Play Click Area */}
                          <div
                            onClick={() => {
                              soundService.playClick();
                              setInlineVideoError(null);
                              setInlineVideoLoading(false);
                              setActivePlayingVlog(vlog);
                            }}
                            className="aspect-video w-full relative bg-slate-900 cursor-pointer group"
                          >
                            <img
                              src={vlog.thumbnail || (vlog.videoId ? `https://i.ytimg.com/vi/${vlog.videoId}/hqdefault.jpg` : '')}
                              alt={vlog.title}
                              className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                              loading="lazy"
                              onError={(e) => {
                                const img = e.currentTarget as HTMLImageElement;
                                if (img.dataset.fallbackApplied === '1') return;
                                img.dataset.fallbackApplied = '1';
                                if (vlog.videoId) {
                                  img.src = `https://i.ytimg.com/vi/${vlog.videoId}/mqdefault.jpg`;
                                } else {
                                  const label = (vlog.title || 'JoyEarn').slice(0, 26).replace(/[<>&"]/g, '');
                                  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><rect width="640" height="360" fill="#1e293b"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#f9a8d4" font-family="system-ui,sans-serif" font-size="22" font-weight="700">${label}</text></svg>`;
                                  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
                                }
                              }}
                            />
                            <div className="absolute inset-0 bg-black/35 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                              <div className="w-12 h-12 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                                <Play className="w-5 h-5 fill-current ml-0.5" />
                              </div>
                            </div>
                            {/* Badges */}
                            <div className="absolute bottom-2 right-2 flex items-center gap-1.5">
                              {vlog.duration && (
                                <span className="px-1.5 py-0.5 rounded-md bg-black/80 text-white font-mono text-[10px] font-bold">
                                  {vlog.duration}
                                </span>
                              )}
                              <span className="px-2 py-0.5 rounded-md bg-black/75 text-white font-mono text-[10px] font-bold">
                                {vlog.videoType === 'photo' || vlog.mediaKind === 'photo'
                                  ? 'Photo'
                                  : vlog.videoType === 'carousel' || vlog.mediaKind === 'carousel'
                                  ? 'Carousel'
                                  : vlog.videoType === 'audio' || vlog.mediaKind === 'audio'
                                  ? 'Audio'
                                  : vlog.videoType === 'upload'
                                  ? 'Native Video'
                                  : vlog.videoType === 'recorded'
                                  ? 'Recorded Live'
                                  : 'YouTube'}
                              </span>
                            </div>
                            <div className="absolute top-2 left-2 flex items-center gap-1.5">
                              <span className="px-2.5 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-xs text-[10px] font-bold uppercase tracking-wider text-pink-300 border border-pink-500/30">
                                {vlog.category}
                              </span>
                              {vlog.isShort && (
                                <span className="px-2 py-0.5 rounded-full bg-rose-600 text-[10px] font-bold text-white shadow-xs">
                                  ⚡ Short
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Card Details */}
                          <div className="p-4 space-y-2.5">
                            <div>
                              <h3 className="font-black text-sm text-white line-clamp-2 leading-snug">
                                {vlog.title}
                              </h3>
                              {vlog.description && (
                                <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                                  {vlog.description}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-900 gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                {vlog.creatorPhotoURL ? (
                                  <img
                                    src={vlog.creatorPhotoURL}
                                    alt={vlog.creatorName}
                                    className="w-6 h-6 rounded-full object-cover border border-pink-400/40 shrink-0"
                                    referrerPolicy="no-referrer"
                                  />
                                ) : (
                                  <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-rose-500 to-pink-500 flex items-center justify-center text-[10px] font-black text-white shrink-0">
                                    {(vlog.creatorName || 'V').charAt(0).toUpperCase()}
                                  </div>
                                )}
                                <span className="font-bold text-slate-200 text-[11px] truncate max-w-[110px]">
                                  {vlog.creatorName}
                                </span>
                              </div>

                              {/* Actions: Real Synchronized Like + Comments + Owner Privacy + Reel + Report + Block */}
                              <div className="flex items-center gap-1.5 flex-wrap justify-end shrink-0">
                                <motion.button
                                  type="button"
                                  disabled={likingId === vlog.id}
                                  whileTap={{ scale: 0.92 }}
                                  animate={likedIds.has(vlog.id) ? { scale: [1, 1.12, 1] } : undefined}
                                  transition={{ duration: 0.25 }}
                                  onClick={() => handleToggleLike(vlog)}
                                  className={`px-2 py-1 rounded-full flex items-center gap-1 text-[11px] font-black transition-all tap-bounce ${
                                    likedIds.has(vlog.id)
                                      ? 'bg-rose-600/20 text-rose-400 border border-rose-500/40'
                                      : 'bg-slate-900 text-slate-300 hover:text-rose-400 border border-slate-800'
                                  }`}
                                  title={likedIds.has(vlog.id) ? 'Unlike video' : 'Like video'}
                                >
                                  <Heart
                                    className={`w-3.5 h-3.5 ${likedIds.has(vlog.id) ? 'fill-rose-500 text-rose-500' : ''}`}
                                  />
                                  <span className="tabular-nums">{vlog.likeCount || 0}</span>
                                </motion.button>

                                <button
                                  type="button"
                                  onClick={() => openCommentsDrawer(vlog)}
                                  className={`px-2 py-1 rounded-full flex items-center gap-1 text-[11px] font-black transition-all tap-bounce border ${
                                    vlog.commentPrivacy === 'private'
                                      ? 'bg-slate-900 text-amber-300 border-amber-500/40'
                                      : 'bg-slate-900 text-slate-300 hover:text-pink-300 border-slate-800'
                                  }`}
                                  title={
                                    vlog.commentPrivacy === 'private'
                                      ? 'Comments are private'
                                      : 'View & post comments'
                                  }
                                >
                                  {vlog.commentPrivacy === 'private' ? (
                                    <Lock className="w-3 h-3 text-amber-400" />
                                  ) : (
                                    <MessageCircle className="w-3.5 h-3.5" />
                                  )}
                                  <span className="tabular-nums">{vlog.commentCount || 0}</span>
                                </button>

                                {currentUser?.uid && currentUser.uid === vlog.uid && (
                                  <button
                                    type="button"
                                    disabled={updatingPrivacyId === vlog.id}
                                    onClick={() =>
                                      handleToggleVlogCommentPrivacy(
                                        vlog,
                                        vlog.commentPrivacy === 'private' ? 'public' : 'private'
                                      )
                                    }
                                    className="px-2 py-1 rounded-full bg-slate-900 border border-slate-700 hover:border-pink-500 text-[10px] font-bold text-pink-300 flex items-center gap-1"
                                    title="Toggle Comment Privacy"
                                  >
                                    {vlog.commentPrivacy === 'private' ? (
                                      <Lock className="w-2.5 h-2.5" />
                                    ) : (
                                      <Globe className="w-2.5 h-2.5" />
                                    )}
                                    <span>{vlog.commentPrivacy === 'private' ? 'Private' : 'Public'}</span>
                                  </button>
                                )}

                                {vlog.isShort && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      soundService.playClick();
                                      setSelectedReelId(vlog.id);
                                      setActiveTab('reels');
                                    }}
                                    className="text-[11px] text-pink-400 hover:text-pink-300 flex items-center gap-1 font-bold transition-colors"
                                    title="Open in Reels player"
                                  >
                                    <Clapperboard className="w-3 h-3" />
                                    <span>Reel</span>
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => setReportingVlog(vlog)}
                                  className="text-[11px] text-slate-400 hover:text-rose-400 flex items-center gap-1 font-semibold transition-colors"
                                  title="Report safety concern"
                                >
                                  <Flag className="w-3 h-3" />
                                  <span>Report</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleBlockCreator(vlog.uid, vlog.creatorName)}
                                  className="text-[11px] text-slate-400 hover:text-amber-400 flex items-center gap-1 font-semibold transition-colors"
                                  title="Hide all vlogs from this creator"
                                >
                                  <Ban className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </motion.div>

                        {showNativeAfter && (
                          <AdBannerSlot
                            placement="vlogs"
                            variant="native_card"
                            userEmail={currentUser?.email}
                            hasAdFree={hasAdFree}
                            seniorMode={seniorMode}
                          />
                        )}
                      </React.Fragment>
                    );
                  })}

                  {/* Load More Button */}
                  {visibleCount < filteredVlogs.length && (
                    <div className="pt-2 text-center">
                      <button
                        onClick={() => {
                          soundService.playClick();
                          setVisibleCount((prev) => prev + 10);
                        }}
                        className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-2xl tap-bounce shadow-xs transition-colors"
                      >
                        Load More Vlogs ({filteredVlogs.length - visibleCount} remaining)
                      </button>
                    </div>
                  )}

                  <AdBannerSlot
                    placement="vlogs"
                    variant="adaptive_banner"
                    userEmail={currentUser?.email}
                    hasAdFree={hasAdFree}
                    seniorMode={seniorMode}
                  />
                </div>
              )}
              {displayedVlogs.length === 0 && (
                <AdBannerSlot
                  placement="vlogs"
                  variant="adaptive_banner"
                  userEmail={currentUser?.email}
                  hasAdFree={hasAdFree}
                  seniorMode={seniorMode}
                />
              )}
            </div>
          )}

          {/* =====================================================================
              VIEW 2: CREATE VLOG (Record Video | Choose from Gallery -> Preview -> Title & Description -> Upload Video)
             ===================================================================== */}
          {activeTab === 'share' && (
            <div className="space-y-4">
              {/* Dedicated Gallery Picker Input (NEVER opens Camera) */}
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={handleNativeVideoSelect}
              />

              {/* Video Source Selection / Preview Card */}
              <div className="p-4 bg-slate-950 rounded-3xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-black text-white flex items-center gap-1.5">
                    <Film className="w-4 h-4 text-pink-500" />
                    {seniorMode ? 'نیا وی لاگ بنائیں' : 'Create Vlog'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setShowGuidelinesModal(true);
                    }}
                    className="text-[11px] text-slate-400 hover:text-white font-bold flex items-center gap-1"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Guidelines</span>
                  </button>
                </div>

                {nativeVideoPreviewUrl ? (
                  /* Clean Video Preview Card */
                  <div className="p-3 bg-slate-900/90 rounded-2xl border border-pink-500/40 space-y-2.5 animate-fadeIn">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span className="font-bold text-white text-xs">
                          {videoDuration ? `Video Ready • ${videoDuration}` : 'Video Ready'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleClearNativeVideo}
                        className="text-xs text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1 tap-bounce"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Change Video
                      </button>
                    </div>

                    <div className="aspect-video w-full rounded-xl overflow-hidden bg-black relative border border-slate-800">
                      <video
                        src={nativeVideoPreviewUrl}
                        controls
                        playsInline
                        className="w-full h-full object-contain bg-black"
                      />
                    </div>
                  </div>
                ) : (
                  /* Clean 2-Option Selector: Record Video (Camera) vs Choose from Gallery */
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {onOpenLiveCamera && (
                      <button
                        type="button"
                        disabled={processingVideo}
                        onClick={handleLaunchCamera}
                        className="p-3.5 bg-gradient-to-r from-[#ff1b8d] to-[#ec0078] hover:brightness-105 rounded-2xl flex items-center gap-3 text-left tap-bounce transition-all disabled:opacity-50 shadow-md"
                      >
                        <span className="w-10 h-10 rounded-xl bg-white/20 text-white flex items-center justify-center shrink-0">
                          <Video className="w-5 h-5" />
                        </span>
                        <span className="min-w-0 block">
                          <span className="block font-black text-xs text-white">Record Video</span>
                          <span className="block text-[10px] text-pink-100">Open live camera</span>
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={processingVideo}
                      onClick={() => {
                        soundService.playClick();
                        fileInputRef.current?.click();
                      }}
                      className="p-3.5 bg-slate-900 hover:bg-slate-850 border border-slate-750 hover:border-pink-500/50 rounded-2xl flex items-center gap-3 text-left tap-bounce transition-all disabled:opacity-50"
                    >
                      <span className="w-10 h-10 rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-400 flex items-center justify-center shrink-0">
                        <Upload className="w-5 h-5" />
                      </span>
                      <span className="min-w-0 block">
                        <span className="block font-black text-xs text-white">Choose from Gallery</span>
                        <span className="block text-[10px] text-slate-400">Pick video from device</span>
                      </span>
                    </button>
                  </div>
                )}

                {processingVideo && (
                  <div className="p-3 bg-slate-900 rounded-xl text-center text-xs text-pink-300 flex items-center justify-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-pink-500" />
                    <span>Preparing video preview...</span>
                  </div>
                )}
              </div>

              {/* Simplified Form: Title & Description First */}
              <form onSubmit={handleSubmitVlog} className="space-y-4">
                {/* 1. Title */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label className="font-black text-slate-200">Title *</label>
                    <span className={`text-[10px] font-mono ${vlogTitle.length > 70 ? 'text-amber-400' : 'text-slate-400'}`}>
                      {vlogTitle.length}/80
                    </span>
                  </div>
                  <input
                    type="text"
                    value={vlogTitle}
                    onChange={(e) => setVlogTitle(e.target.value.slice(0, 80))}
                    placeholder="Enter a clear title for your vlog..."
                    maxLength={80}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-pink-500 rounded-2xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none transition-colors"
                    required
                  />
                </div>

                {/* 2. Description */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label className="font-black text-slate-200">Description</label>
                    <span className={`text-[10px] font-mono ${vlogDesc.length > 270 ? 'text-amber-400' : 'text-slate-400'}`}>
                      {vlogDesc.length}/300
                    </span>
                  </div>
                  <textarea
                    value={vlogDesc}
                    onChange={(e) => setVlogDesc(e.target.value.slice(0, 300))}
                    placeholder="Write a short description or caption..."
                    maxLength={300}
                    rows={3}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-pink-500 rounded-2xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none resize-none transition-colors"
                  />
                </div>

                {/* 3. Comment Privacy Control (Video stays Public) */}
                <div className="p-3 rounded-2xl border border-slate-800 bg-slate-950/80 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-black text-slate-200">Comment Privacy</span>
                    <span className="text-[10px] text-emerald-400 font-bold">Vlog stays Public</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setShareCommentPrivacy('public')}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                        shareCommentPrivacy === 'public'
                          ? 'bg-pink-600 text-white border-pink-500'
                          : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>Public Comments</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShareCommentPrivacy('private')}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                        shareCommentPrivacy === 'private'
                          ? 'bg-amber-600 text-white border-amber-500'
                          : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Private (Only Me)</span>
                    </button>
                  </div>
                </div>

                {/* Optional Advanced Options (YouTube Link, Category, Format) */}
                <div className="rounded-2xl border border-slate-800 bg-slate-950/70 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowMoreOptions((prev) => !prev)}
                    className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-slate-300 hover:text-white"
                  >
                    <span>Optional: Category &amp; YouTube Link</span>
                    <span className="text-[10px] text-pink-400">
                      {showMoreOptions ? 'Hide' : `Show (${getSubmissionsCountToday(currentUser?.uid)}/5 today)`}
                    </span>
                  </button>

                  {showMoreOptions && (
                    <div className="px-3.5 pb-3.5 pt-1 space-y-3 border-t border-slate-800/80">
                      {showTutorialTip && (
                        <div className="bg-indigo-950/70 border border-indigo-800/80 rounded-2xl p-3 space-y-1.5 relative">
                          <button
                            type="button"
                            onClick={() => setShowTutorialTip(false)}
                            className="absolute top-2.5 right-2.5 text-indigo-400 hover:text-white text-xs font-bold"
                          >
                            ✕
                          </button>
                          <div className="flex items-center gap-2 text-indigo-300 font-extrabold text-xs">
                            <Info className="w-4 h-4 text-indigo-400" />
                            <span>How to use an optional YouTube link</span>
                          </div>
                          <ol className="text-[11px] text-indigo-200/90 list-decimal list-inside space-y-0.5">
                            <li>Set visibility to Public or Unlisted with embedding enabled.</li>
                            <li>Paste the YouTube URL below if not uploading a video file.</li>
                          </ol>
                        </div>
                      )}

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <label className="font-bold text-slate-300">YouTube Link (Optional)</label>
                          <button
                            type="button"
                            onClick={() => setShowTutorialTip(!showTutorialTip)}
                            className="text-[10px] text-pink-400 hover:text-pink-300 font-bold"
                          >
                            {showTutorialTip ? 'Hide Tip' : 'Tip'}
                          </button>
                        </div>
                        <input
                          type="url"
                          value={youtubeUrl}
                          onChange={(e) => setYoutubeUrl(e.target.value)}
                          placeholder="https://www.youtube.com/watch?v=..."
                          className="w-full bg-slate-900 border border-slate-800 focus:border-pink-500 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none"
                        />
                        {previewVideoId && (
                          <div className="flex items-center gap-2 text-[11px] font-bold text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>YouTube video ready</span>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-slate-300">Category</label>
                          <select
                            value={vlogCat}
                            onChange={(e) => setVlogCat(e.target.value as VlogCategory)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white outline-none"
                          >
                            {VLOG_CATEGORIES.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.icon} {c.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-slate-300">Format</label>
                          <button
                            type="button"
                            onClick={() => setIsShortVideo((prev) => !prev)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white font-bold flex items-center justify-center gap-1"
                          >
                            {isShortVideo ? <Clapperboard className="w-3.5 h-3.5 text-pink-400" /> : <Video className="w-3.5 h-3.5 text-slate-400" />}
                            <span>{isShortVideo ? 'Short Reel' : 'Standard Vlog'}</span>
                          </button>
                        </div>
                      </div>

                      <label className="flex items-start gap-2 cursor-pointer select-none pt-1">
                        <input
                          type="checkbox"
                          checked={hasPermission}
                          onChange={(e) => {
                            setHasPermission(e.target.checked);
                            if (e.target.checked) acceptUgcTerms();
                          }}
                          className="mt-0.5 rounded text-pink-600 focus:ring-0 w-4 h-4 cursor-pointer accent-pink-600 shrink-0"
                        />
                        <span className="text-[11px] text-slate-400 leading-snug">
                          Family-friendly content compliant with{' '}
                          <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-pink-400 underline font-bold">
                            Terms of Use &amp; Community Safety Guidelines
                          </a>
                          . Automated keyword filtering assists moderation and is not 100% accurate.
                        </span>
                      </label>
                    </div>
                  )}
                </div>

                {formError && (
                  <div className="p-3 bg-rose-950/80 border border-rose-800 text-rose-300 rounded-2xl text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                    <span>{formError}</span>
                  </div>
                )}

                {submitting && (
                  <div className="p-3 bg-slate-900/90 border border-pink-500/30 rounded-2xl space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-pink-200">
                      <span>Uploading video to Cloud Storage...</span>
                      <span className="font-mono">{uploadProgress}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-pink-500 to-rose-500 transition-all duration-200 rounded-full"
                        style={{ width: `${Math.max(5, uploadProgress)}%` }}
                      />
                    </div>
                  </div>
                )}

                {submitSuccess ? (
                  <div className="p-3.5 bg-emerald-950/80 border border-emerald-700 text-emerald-300 rounded-2xl text-xs flex items-center justify-center gap-2 font-bold animate-fadeIn">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Your vlog has been uploaded successfully.</span>
                  </div>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting || processingVideo}
                    className="w-full py-3.5 bg-gradient-to-r from-rose-600 to-pink-600 hover:brightness-110 text-white font-black text-xs rounded-2xl shadow-lg tap-bounce transition-all disabled:opacity-50"
                  >
                    {submitting
                      ? `Uploading Video... ${uploadProgress}%`
                      : formError
                      ? 'Retry Upload'
                      : 'Upload Video'}
                  </button>
                )}
              </form>
            </div>
          )}

          {/* =====================================================================
              VIEW 3: MY VLOGS (Creator Status Tracking)
             ===================================================================== */}
          {activeTab === 'myVlogs' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                <span>Your Submissions & Real-Time Approval Status</span>
                <button
                  onClick={loadMySubmittedVlogs}
                  className="text-pink-400 hover:text-pink-300 font-bold flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" /> Refresh
                </button>
              </div>

              {loadingMyVlogs ? (
                <div className="py-8 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-pink-500" />
                  <span>Loading your vlogs...</span>
                </div>
              ) : myVlogs.length === 0 ? (
                <div className="p-8 text-center bg-slate-950/60 rounded-3xl border border-slate-800 space-y-3">
                  <span className="text-4xl block">🎬</span>
                  <h3 className="font-black text-sm text-white">No Vlogs Submitted Yet</h3>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto">
                    Share a wholesome YouTube vlog link to inspire fellow learners and build your creator profile!
                  </p>
                  <button
                    onClick={() => {
                      soundService.playClick();
                      setActiveTab('share');
                    }}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold tap-bounce"
                  >
                    Share Your First Vlog
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {myVlogs.map((item) => (
                    <div
                      key={item.id}
                      className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 flex items-start gap-3"
                    >
                      <div className="w-24 aspect-video rounded-xl overflow-hidden bg-black shrink-0 relative border border-slate-800">
                        <img
                          src={item.thumbnail}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0 space-y-1">
                        <h4 className="font-black text-xs text-white truncate">{item.title}</h4>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400">
                          <span className="uppercase font-bold text-pink-400">
                            {item.isShort ? 'Reel' : 'Vlog'} · {item.category}
                          </span>
                          <span>•</span>
                          <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                        </div>

                        {/* Status & Owner Comment Privacy Control */}
                        <div className="pt-1 flex flex-wrap items-center gap-1.5">
                          {item.status === 'pending' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800">
                              <Clock className="w-2.5 h-2.5" />
                              <span>Pending Review</span>
                            </span>
                          )}
                          {item.status === 'approved' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                              <CheckCircle2 className="w-2.5 h-2.5" />
                              <span>Approved & Public</span>
                            </span>
                          )}
                          {item.status === 'rejected' && (
                            <div className="space-y-1">
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800">
                                <span>✕ Rejected</span>
                              </span>
                              {item.rejectionReason && (
                                <p className="text-[10px] text-rose-300/90 leading-tight">
                                  Reason: {item.rejectionReason}
                                </p>
                              )}
                            </div>
                          )}

                          <button
                            type="button"
                            disabled={updatingPrivacyId === item.id}
                            onClick={() =>
                              handleToggleVlogCommentPrivacy(
                                item,
                                item.commentPrivacy === 'private' ? 'public' : 'private'
                              )
                            }
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition-colors ${
                              item.commentPrivacy === 'private'
                                ? 'bg-amber-950 text-amber-300 border-amber-700 hover:bg-amber-900'
                                : 'bg-slate-900 text-pink-300 border-slate-700 hover:border-pink-500'
                            }`}
                            title="Switch comment privacy anytime without hiding your public vlog"
                          >
                            {item.commentPrivacy === 'private' ? (
                              <Lock className="w-2.5 h-2.5" />
                            ) : (
                              <Globe className="w-2.5 h-2.5" />
                            )}
                            <span>
                              {item.commentPrivacy === 'private'
                                ? 'Private Comments (Tap for Public)'
                                : 'Public Comments (Tap for Private)'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => openCommentsDrawer(item)}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-900 text-slate-300 hover:text-white border border-slate-700"
                          >
                            <MessageCircle className="w-2.5 h-2.5" />
                            <span>Comments ({item.commentCount || 0})</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* =========================================================================
          REPORT MODAL DIALOG
         ========================================================================= */}
      {reportingVlog && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-5 max-w-sm w-full space-y-3.5 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Flag className="w-4 h-4 text-rose-500" />
                <h3 className="font-black text-sm text-white">Report Vlog Content</h3>
              </div>
              <button
                onClick={() => setReportingVlog(null)}
                className="w-6 h-6 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-300">
              Report &ldquo;<span className="text-white font-bold">{reportingVlog.title}</span>&rdquo; by {reportingVlog.creatorName}:
            </p>

            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Select Reason:
              </label>
              {VLOG_REPORT_REASONS.map((r) => (
                <label
                  key={r}
                  onClick={() => setSelectedReportReason(r)}
                  className={`flex items-center gap-2 p-2 rounded-xl border text-xs cursor-pointer transition-all ${
                    selectedReportReason === r
                      ? 'bg-rose-950/60 border-rose-600 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <input
                    type="radio"
                    name="reportReason"
                    checked={selectedReportReason === r}
                    onChange={() => setSelectedReportReason(r)}
                    className="accent-rose-600"
                  />
                  <span className="capitalize">{r}</span>
                </label>
              ))}
            </div>

            {reportSuccessMessage ? (
              <div className="p-2.5 bg-emerald-950 border border-emerald-700 text-emerald-300 rounded-xl text-xs font-bold text-center">
                {reportSuccessMessage}
              </div>
            ) : (
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setReportingVlog(null)}
                  className="flex-1 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-bold tap-bounce"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmReport}
                  className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black tap-bounce"
                >
                  Submit Report
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Comments Drawer Modal with Comment Privacy Enforcement */}
      {commentVlog && (
        <div
          className="fixed inset-0 z-60 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-xs"
          onClick={() => setCommentVlog(null)}
        >
          <div
            className="bg-slate-900 border border-slate-700 rounded-t-3xl sm:rounded-3xl max-w-md w-full max-h-[80vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2 bg-slate-950">
              <div className="min-w-0">
                <h4 className="font-black text-sm text-white truncate">
                  Comments ({commentsMeta?.totalCount ?? commentVlog.commentCount ?? commentsList.length})
                </h4>
                <p className="text-[11px] text-slate-400 truncate">{commentVlog.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setCommentVlog(null)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {currentUser?.uid && currentUser.uid === commentVlog.uid && (
              <div className="px-4 py-2.5 bg-slate-950/70 border-b border-slate-800 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
                  {(commentsMeta?.privacy ?? commentVlog.commentPrivacy) === 'private' ? (
                    <Lock className="w-3.5 h-3.5 text-amber-400" />
                  ) : (
                    <Globe className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                  <span>
                    {(commentsMeta?.privacy ?? commentVlog.commentPrivacy) === 'private'
                      ? 'Private Comments (Only You)'
                      : 'Public Comments'}
                  </span>
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={updatingPrivacyId === commentVlog.id}
                    onClick={() => handleToggleVlogCommentPrivacy(commentVlog, 'public')}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                      (commentsMeta?.privacy ?? commentVlog.commentPrivacy ?? 'public') === 'public'
                        ? 'bg-pink-600 text-white border-pink-500'
                        : 'bg-slate-900 text-slate-300 border-slate-700'
                    }`}
                  >
                    Public
                  </button>
                  <button
                    type="button"
                    disabled={updatingPrivacyId === commentVlog.id}
                    onClick={() => handleToggleVlogCommentPrivacy(commentVlog, 'private')}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                      (commentsMeta?.privacy ?? commentVlog.commentPrivacy) === 'private'
                        ? 'bg-amber-600 text-white border-amber-500'
                        : 'bg-slate-900 text-slate-300 border-slate-700'
                    }`}
                  >
                    Private
                  </button>
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {loadingComments ? (
                <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-400">
                  <Loader2 className="w-4 h-4 animate-spin text-pink-500" />
                  <span>Loading comments...</span>
                </div>
              ) : commentsMeta && !commentsMeta.canView ? (
                <div className="py-8 px-4 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-2">
                  <Lock className="w-6 h-6 text-amber-400 mx-auto" />
                  <p className="text-xs font-black text-white">Comments are private for this vlog.</p>
                  <p className="text-[11px] text-slate-400">
                    Only the vlog owner can read or manage comments here.
                  </p>
                </div>
              ) : commentsList.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  No comments yet. Be the first to share a kind comment!
                </div>
              ) : (
                commentsList.map((c) => {
                  const canDelete =
                    Boolean(currentUser?.uid) &&
                    (currentUser!.uid === c.uid || currentUser!.uid === commentVlog.uid);
                  return (
                    <div key={c.id} className="flex items-start gap-2.5 bg-slate-950/60 p-2.5 rounded-2xl border border-slate-800/80">
                      {c.authorPhotoURL ? (
                        <img
                          src={c.authorPhotoURL}
                          alt={c.authorName}
                          className="w-7 h-7 rounded-full object-cover border border-pink-500/40 shrink-0"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-[11px] font-black text-white shrink-0">
                          {c.authorName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-[11px] min-w-0">
                            <span className="font-bold text-slate-200 truncate">{c.authorName}</span>
                            <span className="text-slate-600">·</span>
                            <span className="text-slate-500 shrink-0">
                              {new Date(c.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => handleDeleteVlogComment(c)}
                                className="text-slate-400 hover:text-rose-400 p-1"
                                title="Delete comment"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                            {currentUser?.uid && currentUser.uid !== c.uid && (
                              <button
                                type="button"
                                onClick={() => handleReportVlogComment(c)}
                                className="text-slate-400 hover:text-amber-400 p-1"
                                title="Report inappropriate comment"
                              >
                                <Flag className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="text-xs text-slate-300 mt-0.5 leading-relaxed break-words">
                          {c.text}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {(!commentsMeta || commentsMeta.canPost) && (
              <form
                onSubmit={handleSubmitVlogComment}
                className="p-3 border-t border-slate-800 bg-slate-950 space-y-2 shrink-0"
              >
                {commentError && (
                  <p className="text-[11px] text-rose-400 font-semibold px-1">{commentError}</p>
                )}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    disabled={submittingComment}
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value.slice(0, 400))}
                    placeholder={
                      currentUser ? 'Add a family-friendly comment...' : 'Sign in to post a comment'
                    }
                    className="flex-1 min-h-[40px] bg-slate-900 border border-slate-700 focus:border-rose-500 rounded-xl px-3 text-xs text-white placeholder-slate-500 outline-none"
                  />
                  <button
                    type="submit"
                    disabled={submittingComment}
                    className="min-h-[40px] px-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-1 disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submittingComment ? '...' : 'Post'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Community Safety Guidelines Modal */}
      <CommunitySafetyModal
        isOpen={showGuidelinesModal}
        onClose={() => setShowGuidelinesModal(false)}
        isSafetyGate={false}
      />

      {/* Camera Safety Gate Modal */}
      <CommunitySafetyModal
        isOpen={showSafetyGateModal}
        onClose={() => setShowSafetyGateModal(false)}
        isSafetyGate={true}
        onAgree={handleConfirmSafetyGateAndOpenCam}
      />
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
        {content}
      </div>
    );
  }

  return content;
};

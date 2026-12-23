import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Upload,
  Heart,
  Plus,
  CheckCircle2,
  Flag,
  Camera,
  Video,
  MessageCircle,
  Lock,
  Globe,
  Send,
  Trash2,
  Loader2,
  Play,
} from 'lucide-react';
import { soundService } from '../services/soundService';
import { useHaptics } from '../hooks/useHaptics';
import { submitContentReport } from '../services/firestoreService';
import { validateSelectedMediaFile } from '../services/cameraPermissionService';
import {
  submitVlog,
  VlogCategory,
  VlogItem,
  ReelComment,
  VlogCommentsFetchResult,
  fetchApprovedVlogsPage,
  fetchVlogLikeCounts,
  toggleVlogLike,
  getVlogComments,
  addVlogComment,
  deleteVlogComment,
  reportVlogComment,
  updateVlogCommentPrivacy,
  reportVlog,
  getPlayableVlogUrl,
} from '../services/vlogService';
import { adMobManager } from '../services/adMobService';
import { AppUser } from '../types';
import { ensureAuthenticatedFirebaseUser } from '../services/googleAuth';

interface VlogShortsModalProps {
  isOpen: boolean;
  onClose: () => void;
  seniorMode?: boolean;
  onOpenLiveCamera?: () => void;
  currentUser?: AppUser | null;
  onOpenAuth?: () => void;
  onVlogPublished?: (vlog: VlogItem) => void;
}

const CATEGORY_MAP: Record<string, VlogCategory> = {
  Science: 'learning',
  Math: 'learning',
  Geography: 'travel',
  Urdu: 'learning',
};

export const VlogShortsModal: React.FC<VlogShortsModalProps> = ({
  isOpen,
  onClose,
  seniorMode = false,
  onOpenLiveCamera,
  currentUser,
  onOpenAuth,
  onVlogPublished,
}) => {
  const [activeTab, setActiveTab] = useState<'feed' | 'upload'>('feed');
  const [feedVlogs, setFeedVlogs] = useState<VlogItem[]>([]);
  const [loadingFeed, setLoadingFeed] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMoreFeed, setHasMoreFeed] = useState(false);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [likingId, setLikingId] = useState<string | null>(null);
  const [playingVlogId, setPlayingVlogId] = useState<string | null>(null);
  const [playingNativeUrl, setPlayingNativeUrl] = useState<string>('');
  const [playingVideoLoading, setPlayingVideoLoading] = useState(false);
  const [playingVideoError, setPlayingVideoError] = useState<string | null>(null);
  const [playingRetryKey, setPlayingRetryKey] = useState(0);

  // Comments Drawer state
  const [commentVlog, setCommentVlog] = useState<VlogItem | null>(null);
  const [commentsList, setCommentsList] = useState<ReelComment[]>([]);
  const [commentsMeta, setCommentsMeta] = useState<VlogCommentsFetchResult | null>(null);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentInput, setCommentInput] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [updatingPrivacyId, setUpdatingPrivacyId] = useState<string | null>(null);

  // Upload Form state
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadCategory, setUploadCategory] = useState('Science');
  const [commentPrivacy, setCommentPrivacy] = useState<'public' | 'private'>('public');
  const [selectedVideoName, setSelectedVideoName] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [reportedIds, setReportedIds] = useState<Record<string, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const likingIdsRef = useRef<Set<string>>(new Set());
  const pendingAuthRetryRef = useRef<boolean>(false);
  const { light, success, warning } = useHaptics();

  const loadFeed = async (forceRefresh = true) => {
    setLoadingFeed(true);
    try {
      const page = await fetchApprovedVlogsPage({ pageSize: 15, forceRefresh });
      setFeedVlogs(page.vlogs);
      setNextCursor(page.nextCursor);
      setHasMoreFeed(page.hasMore);
      if (page.vlogs.length > 0) {
        const { likedIds: liked, counts } = await fetchVlogLikeCounts(
          page.vlogs.map((v) => v.id),
          currentUser?.uid
        );
        setFeedVlogs(
          page.vlogs.map((v) =>
            typeof counts[v.id] === 'number' ? { ...v, likeCount: counts[v.id] } : v
          )
        );
        setLikedIds(liked);
      } else {
        setLikedIds(new Set());
      }
    } finally {
      setLoadingFeed(false);
    }
  };

  const handleLoadMore = async () => {
    if (!hasMoreFeed || !nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const page = await fetchApprovedVlogsPage({
        pageSize: 15,
        cursorCreatedAt: nextCursor,
        forceRefresh: true,
      });
      const existingIds = new Set(feedVlogs.map((v) => v.id));
      const appended = page.vlogs.filter((v) => !existingIds.has(v.id));
      setFeedVlogs((prev) => [...prev, ...appended]);
      setNextCursor(page.nextCursor);
      setHasMoreFeed(page.hasMore);
      if (appended.length > 0) {
        const { likedIds: moreLiked, counts } = await fetchVlogLikeCounts(
          appended.map((v) => v.id),
          currentUser?.uid
        );
        if (Object.keys(counts).length > 0) {
          setFeedVlogs((prev) =>
            prev.map((v) =>
              typeof counts[v.id] === 'number' ? { ...v, likeCount: counts[v.id] } : v
            )
          );
        }
        setLikedIds((prev) => new Set([...prev, ...moreLiked]));
      }
    } finally {
      setLoadingMore(false);
    }
  };

  const cleanupPreview = () => {
    if (previewVideoRef.current) {
      try {
        previewVideoRef.current.pause();
        previewVideoRef.current.removeAttribute('src');
        previewVideoRef.current.load();
      } catch {}
    }
    if (previewUrl && previewUrl.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(previewUrl);
      } catch {}
    }
    setPreviewUrl(null);
  };

  useEffect(() => {
    if (isOpen) {
      void loadFeed(true);
    } else {
      cleanupPreview();
      setPlayingVlogId(null);
      setPlayingNativeUrl('');
      setCommentVlog(null);
      setSelectedFile(null);
      setSelectedVideoName(null);
      setIsUploading(false);
      setUploadProgress(0);
      setUploadError(null);
      setUploadSuccess(false);
    }
    return () => {
      cleanupPreview();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, currentUser?.uid]);

  if (!isOpen) return null;

  const handleStartPlay = async (vlog: VlogItem) => {
    soundService.playClick();
    setPlayingVlogId(vlog.id);
    if (vlog.videoUrl || vlog.nativeMediaId || vlog.videoType !== 'youtube') {
      const url = await getPlayableVlogUrl(vlog);
      setPlayingNativeUrl(url);
    } else {
      setPlayingNativeUrl('');
    }
  };

  const handleReportVlog = async (vlog: VlogItem) => {
    warning();
    setReportedIds((prev) => ({ ...prev, [vlog.id]: true }));
    const res = await reportVlog(vlog.id, 'inappropriate clothing or content', currentUser?.uid);
    if (res.autoHidden) {
      setFeedVlogs((prev) => prev.filter((item) => item.id !== vlog.id));
    }
    await submitContentReport('video', vlog.id, vlog.title, 'Vlog shorts safety report').catch(() => {});
  };

  const handleToggleLike = async (vlog: VlogItem) => {
    if (likingIdsRef.current.has(vlog.id)) return;
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'like vlogs');
    if (!authCheck.ok || !authCheck.user) {
      setUploadError(null);
      onOpenAuth?.();
      return;
    }
    likingIdsRef.current.add(vlog.id);
    soundService.playClick();
    light();
    setLikingId(vlog.id);
    try {
      const res = await toggleVlogLike(vlog.id, authCheck.user.uid);
      if (res.error) {
        warning();
        setUploadError(res.error);
        return;
      }
      setLikedIds((prev) => {
        const next = new Set(prev);
        if (res.liked) next.add(vlog.id);
        else next.delete(vlog.id);
        return next;
      });
      setFeedVlogs((prev) =>
        prev.map((item) =>
          item.id === vlog.id ? { ...item, likeCount: res.likeCount } : item
        )
      );
    } finally {
      likingIdsRef.current.delete(vlog.id);
      setLikingId((curr) => (curr === vlog.id ? null : curr));
    }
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

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentVlog || submittingComment) return;
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'comment');
    if (!authCheck.ok || !authCheck.user) {
      setCommentError(authCheck.error || 'Please sign in to your JoyEarn account to comment.');
      onOpenAuth?.();
      return;
    }
    setSubmittingComment(true);
    setCommentError(null);
    try {
      const res = await addVlogComment({
        vlogId: commentVlog.id,
        uid: authCheck.user.uid,
        authorName: currentUser?.displayName || authCheck.user.displayName || 'JoyEarn Creator',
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
        setFeedVlogs((prev) =>
          prev.map((v) => (v.id === commentVlog.id ? { ...v, commentCount: updatedCount } : v))
        );
        setCommentVlog((curr) => (curr ? { ...curr, commentCount: updatedCount } : curr));
      }
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (comment: ReelComment) => {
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
      setFeedVlogs((prev) =>
        prev.map((v) => (v.id === commentVlog.id ? { ...v, commentCount: updatedCount } : v))
      );
    }
  };

  const handleReportComment = async (comment: ReelComment) => {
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
    }
  };

  const handleToggleCommentPrivacy = async (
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
        return;
      }
      success();
      setFeedVlogs((prev) =>
        prev.map((v) => (v.id === vlog.id ? { ...v, commentPrivacy: nextPrivacy } : v))
      );
      setCommentVlog((curr) =>
        curr && curr.id === vlog.id ? { ...curr, commentPrivacy: nextPrivacy } : curr
      );
      setCommentsMeta((curr) => (curr ? { ...curr, privacy: nextPrivacy } : curr));
    } finally {
      setUpdatingPrivacyId(null);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const validation = validateSelectedMediaFile(file, 'video', 50);
    if (!validation.valid) {
      setUploadError(validation.error || 'Invalid video file.');
      setSelectedVideoName(null);
      setSelectedFile(null);
      cleanupPreview();
      return;
    }
    cleanupPreview();
    setUploadError(null);
    setSelectedFile(file);
    setSelectedVideoName(file.name);
    setPreviewUrl(URL.createObjectURL(file));
    if (!uploadTitle.trim()) {
      setUploadTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ').slice(0, 80));
    }
  };

  const executeUpload = async () => {
    if (isUploading) return;
    if (!uploadTitle.trim() || !selectedFile) {
      setUploadError('Please select a valid video file and enter a title.');
      return;
    }
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'publish a video');
    if (!authCheck.ok || !authCheck.user) {
      pendingAuthRetryRef.current = true;
      setUploadError(authCheck.error || 'Please sign in to your JoyEarn account before publishing a video.');
      onOpenAuth?.();
      return;
    }

    setUploadError(null);
    setIsUploading(true);
    setUploadProgress(5);
    adMobManager.setWorkflowBusy('upload', true);

    try {
      const res = await submitVlog({
        uid: authCheck.user.uid,
        creatorName: currentUser?.displayName || authCheck.user.displayName || 'JoyEarn Creator',
        creatorPhotoURL: currentUser?.photoURL || authCheck.user.photoURL || '',
        title: uploadTitle.trim(),
        description: uploadTitle.trim(),
        category: CATEGORY_MAP[uploadCategory] || 'learning',
        videoType: 'upload',
        videoBlob: selectedFile,
        isShort: true,
        visibility: 'public',
        commentPrivacy,
        fileSizeMb: Number((selectedFile.size / (1024 * 1024)).toFixed(2)),
        onUploadProgress: (pct) => setUploadProgress(pct),
      });

      if (!res.success || !res.vlog) {
        warning();
        setUploadError(res.error || 'Upload failed. Please check your connection and try again.');
        setIsUploading(false);
        return;
      }

      soundService.playFanfare();
      success();
      setUploadProgress(100);
      setUploadSuccess(true);
      setCommentPrivacy('public');
      onVlogPublished?.(res.vlog);
      await loadFeed(true);
      setTimeout(() => {
        setUploadSuccess(false);
        setIsUploading(false);
        cleanupPreview();
        setSelectedFile(null);
        setSelectedVideoName(null);
        setActiveTab('feed');
        setUploadTitle('');
      }, 1200);
    } catch (err: any) {
      warning();
      setUploadError(err?.message || 'Upload failed. Please try again.');
      setIsUploading(false);
    } finally {
      adMobManager.setWorkflowBusy('upload', false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeUpload();
  };

  useEffect(() => {
    if (currentUser?.uid && pendingAuthRetryRef.current && !isUploading && selectedFile && uploadTitle.trim()) {
      pendingAuthRetryRef.current = false;
      void executeUpload();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.uid]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md h-[90vh] bg-slate-900 text-white rounded-3xl overflow-hidden flex flex-col relative shadow-2xl border border-slate-800">
        {/* Header */}
        <div className="p-4 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🎬</span>
            <span className="font-black text-sm text-white">
              {seniorMode ? 'تعلیمی وی لاگز اور مائیکرو ویڈیوز' : 'Educational Vlogs & Shorts'}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {onOpenLiveCamera && (
              <button
                onClick={() => {
                  soundService.playClick();
                  onOpenLiveCamera();
                }}
                className="px-2.5 py-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-90 text-white text-xs font-black rounded-xl flex items-center gap-1 tap-bounce shadow-xs"
                title="Record with Live Camera"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{seniorMode ? 'کیمرہ' : 'Camera'}</span>
              </button>
            )}
            <button
              onClick={() => setActiveTab(activeTab === 'feed' ? 'upload' : 'feed')}
              className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white text-xs font-black rounded-xl flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{activeTab === 'feed' ? 'Upload' : 'Watch'}</span>
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {activeTab === 'feed' && (
            <div className="space-y-4">
              {loadingFeed ? (
                <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs text-slate-400">
                  <Loader2 className="w-5 h-5 animate-spin text-rose-500" />
                  <span>Loading public vlogs...</span>
                </div>
              ) : feedVlogs.length === 0 ? (
                <div className="py-10 text-center space-y-3 bg-slate-950 rounded-2xl border border-slate-800 p-4">
                  <p className="text-xs text-slate-300 font-bold">No public vlogs available yet.</p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('upload')}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
                  >
                    Upload First Vlog
                  </button>
                </div>
              ) : (
                <>
                  {feedVlogs.map((vlog) => {
                    const liked = likedIds.has(vlog.id);
                    const isPlayingHere = playingVlogId === vlog.id;
                    const isNative = Boolean(
                      vlog.videoUrl || vlog.nativeMediaId || vlog.videoType !== 'youtube'
                    );
                    const playableSrc = isPlayingHere
                      ? playingNativeUrl || vlog.videoUrl || ''
                      : '';
                    return (
                      <div
                        key={vlog.id}
                        className="bg-slate-950 rounded-2xl border border-slate-800 p-3.5 space-y-3"
                      >
                        <div className="relative rounded-xl overflow-hidden aspect-video bg-black">
                          {isPlayingHere ? (
                            isNative && playableSrc ? (
                              playingVideoError ? (
                                <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-4 text-center text-xs text-slate-300">
                                  <span>{playingVideoError}</span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setPlayingVideoError(null);
                                      setPlayingVideoLoading(true);
                                      setPlayingRetryKey((k) => k + 1);
                                    }}
                                    className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold"
                                  >
                                    Retry Video
                                  </button>
                                </div>
                              ) : (
                                <>
                                  {playingVideoLoading && (
                                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/50 z-10">
                                      <Loader2 className="w-6 h-6 text-pink-400 animate-spin" />
                                    </div>
                                  )}
                                  <video
                                    key={`${vlog.id}_${playingRetryKey}`}
                                    src={playableSrc}
                                    poster={vlog.thumbnail}
                                    controls
                                    autoPlay
                                    playsInline
                                    onLoadStart={() => setPlayingVideoLoading(true)}
                                    onCanPlay={() => setPlayingVideoLoading(false)}
                                    onLoadedData={() => setPlayingVideoLoading(false)}
                                    onWaiting={() => setPlayingVideoLoading(true)}
                                    onPlaying={() => setPlayingVideoLoading(false)}
                                    onError={() => {
                                      setPlayingVideoLoading(false);
                                      setPlayingVideoError('Unable to play this video right now.');
                                    }}
                                    className="w-full h-full object-contain bg-black"
                                  />
                                </>
                              )
                            ) : vlog.videoId ? (
                              <iframe
                                src={`https://www.youtube-nocookie.com/embed/${vlog.videoId}?autoplay=1&rel=0`}
                                title={vlog.title}
                                className="w-full h-full border-0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                                Loading stream...
                              </div>
                            )
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setPlayingVideoError(null);
                                setPlayingVideoLoading(true);
                                handleStartPlay(vlog);
                              }}
                              className="w-full h-full relative group block text-left"
                            >
                              <img
                                src={vlog.thumbnail}
                                alt={vlog.title}
                                className="w-full h-full object-cover"
                                loading="lazy"
                                onError={(e) => {
                                  const img = e.currentTarget as HTMLImageElement;
                                  if (img.dataset.fallbackApplied === '1') return;
                                  img.dataset.fallbackApplied = '1';
                                  const label = (vlog.title || 'JoyEarn').slice(0, 26).replace(/[<>&"]/g, '');
                                  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><rect width="640" height="360" fill="#1e293b"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#f9a8d4" font-family="system-ui,sans-serif" font-size="22" font-weight="700">${label}</text></svg>`;
                                  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
                                }}
                              />
                              <div className="absolute inset-0 bg-black/35 group-hover:bg-black/20 flex items-center justify-center transition-colors">
                                <div className="w-12 h-12 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg">
                                  <Play className="w-5 h-5 fill-current ml-0.5" />
                                </div>
                              </div>
                              {vlog.duration && (
                                <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-[10px] font-mono text-white">
                                  {vlog.duration}
                                </span>
                              )}
                            </button>
                          )}
                        </div>

                        <div>
                          <h4 className="text-xs font-black text-white line-clamp-2">{vlog.title}</h4>
                          {vlog.description && vlog.description !== vlog.title && (
                            <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">
                              {vlog.description}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            {vlog.creatorPhotoURL ? (
                              <img
                                src={vlog.creatorPhotoURL}
                                alt={vlog.creatorName}
                                className="w-8 h-8 rounded-full object-cover border border-pink-500/40 shrink-0"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-xs font-black text-white shrink-0">
                                {(vlog.creatorName || 'J').charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="text-xs font-black truncate">{vlog.creatorName}</div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleReportVlog(vlog)}
                              className={`text-[11px] flex items-center gap-1 font-bold px-2 py-0.5 rounded-lg border transition-colors ${
                                reportedIds[vlog.id]
                                  ? 'bg-rose-900/60 text-rose-300 border-rose-600'
                                  : 'border-slate-700 text-slate-400 hover:text-rose-400'
                              }`}
                              title="Report video"
                            >
                              <Flag className="w-3 h-3" />
                              <span>{reportedIds[vlog.id] ? 'Reported' : 'Report'}</span>
                            </button>
                            <button
                              type="button"
                              disabled={likingId === vlog.id}
                              onClick={() => handleToggleLike(vlog)}
                              className={`flex items-center gap-1 text-xs font-bold ${
                                liked ? 'text-rose-500' : 'text-slate-400 hover:text-white'
                              }`}
                            >
                              <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
                              <span className="tabular-nums">{vlog.likeCount || 0}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openCommentsDrawer(vlog)}
                              className="flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-white"
                              title="Comments"
                            >
                              {vlog.commentPrivacy === 'private' ? (
                                <Lock className="w-3.5 h-3.5 text-amber-400" />
                              ) : (
                                <MessageCircle className="w-4 h-4" />
                              )}
                              <span className="tabular-nums">{vlog.commentCount || 0}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {hasMoreFeed && (
                    <button
                      type="button"
                      disabled={loadingMore}
                      onClick={handleLoadMore}
                      className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white"
                    >
                      {loadingMore ? 'Loading more...' : 'Load More Vlogs'}
                    </button>
                  )}
                </>
              )}
            </div>
          )}

          {activeTab === 'upload' && (
            <div className="space-y-4">
              {onOpenLiveCamera && (
                <div
                  onClick={() => {
                    soundService.playClick();
                    onOpenLiveCamera();
                  }}
                  className="bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 rounded-2xl p-4 text-center cursor-pointer tap-bounce shadow-md hover:opacity-95 transition-all border border-pink-400/40"
                >
                  <Video className="w-8 h-8 text-white mx-auto mb-1.5 animate-pulse" />
                  <div className="text-xs font-black text-white">
                    {seniorMode ? 'کیمرہ کھولیں اور لائیو ویڈیو بنائیں' : 'Open Camera & Record Live Video'}
                  </div>
                  <div className="text-[10px] text-pink-100 mt-0.5">
                    {seniorMode ? '۶۰ سیکنڈ تک ویڈیو ریکارڈ کریں اور شیئر کریں' : 'Record up to 60s educational vlog with live camera'}
                  </div>
                </div>
              )}

              <form onSubmit={handleUpload} className="space-y-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                {previewUrl && (
                  <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black border border-slate-800">
                    <video
                      ref={previewVideoRef}
                      src={previewUrl}
                      controls
                      playsInline
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full border-2 border-dashed border-slate-700 rounded-2xl p-5 text-center space-y-2 hover:border-rose-500 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Upload className="w-7 h-7 text-rose-500 mx-auto" />
                  <div className="text-xs font-black text-white">
                    {selectedVideoName || 'Select Existing Educational Video File'}
                  </div>
                  <div className="text-[10px] text-slate-400">MP4, WebM, MOV up to 60 seconds (Max 50MB)</div>
                </button>
                {isUploading && (
                  <div className="p-2.5 bg-slate-950 border border-pink-500/40 rounded-xl space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold text-pink-300">
                      <span>Uploading video...</span>
                      <span className="tabular-nums">{uploadProgress}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-rose-500 transition-all duration-200"
                        style={{ width: `${Math.max(4, uploadProgress)}%` }}
                      />
                    </div>
                  </div>
                )}
                {uploadError && (
                  <div className="p-2.5 bg-rose-500/20 border border-rose-500/40 rounded-xl text-xs text-rose-300 font-bold">
                    {uploadError}
                  </div>
                )}

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Vlog Title / Topic</label>
                <input
                  type="text"
                  disabled={isUploading}
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder="e.g., Quick Mental Math or Science Fact"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Category</label>
                <select
                  disabled={isUploading}
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none"
                >
                  <option value="Science">Science & Nature</option>
                  <option value="Math">Math & Logic</option>
                  <option value="Geography">World Geography</option>
                  <option value="Urdu">Urdu Literature & Poetry</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-bold text-slate-300">Comment Privacy</label>
                  <span className="text-[10px] text-emerald-400 font-semibold">Vlog stays Public</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={() => setCommentPrivacy('public')}
                    className={`px-2.5 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                      commentPrivacy === 'public'
                        ? 'bg-rose-600 text-white border-rose-500'
                        : 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Public Comments</span>
                  </button>
                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={() => setCommentPrivacy('private')}
                    className={`px-2.5 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                      commentPrivacy === 'private'
                        ? 'bg-amber-600 text-white border-amber-500'
                        : 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Private (Only Me)</span>
                  </button>
                </div>
              </div>

              {uploadSuccess ? (
                <div className="p-3 bg-emerald-500/20 border border-emerald-500 rounded-xl flex items-center justify-center gap-2 text-xs text-emerald-400 font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Your vlog has been uploaded successfully.</span>
                </div>
              ) : (
                <button
                  type="submit"
                  disabled={isUploading}
                  className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-white font-black text-xs rounded-xl shadow-md transition-colors disabled:opacity-50"
                >
                  {isUploading ? `Uploading ${uploadProgress}%` : uploadError ? 'Retry Upload' : 'Upload Video'}
                </button>
              )}
            </form>
          </div>
        )}
        </div>

        {/* Comments Drawer inside VlogShortsModal */}
        {commentVlog && (
          <div
            className="absolute inset-0 z-50 bg-black/75 backdrop-blur-xs flex flex-col justify-end"
            onClick={() => setCommentVlog(null)}
          >
            <div
              className="bg-slate-900 border-t border-slate-700 rounded-t-3xl max-h-[78%] flex flex-col shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h4 className="text-sm font-black text-white truncate">
                    Comments ({commentsMeta?.totalCount ?? commentVlog.commentCount ?? commentsList.length})
                  </h4>
                  <p className="text-[11px] text-slate-400 truncate">{commentVlog.title}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setCommentVlog(null)}
                  className="w-8 h-8 rounded-full bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {currentUser?.uid && currentUser.uid === commentVlog.uid && (
                <div className="px-4 py-2 bg-slate-950/70 border-b border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
                    {(commentsMeta?.privacy ?? commentVlog.commentPrivacy) === 'private' ? (
                      <Lock className="w-3.5 h-3.5 text-amber-400" />
                    ) : (
                      <Globe className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                    <span>
                      {(commentsMeta?.privacy ?? commentVlog.commentPrivacy) === 'private'
                        ? 'Private (Only You)'
                        : 'Public Comments'}
                    </span>
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={updatingPrivacyId === commentVlog.id}
                      onClick={() => handleToggleCommentPrivacy(commentVlog, 'public')}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold border ${
                        (commentsMeta?.privacy ?? commentVlog.commentPrivacy ?? 'public') === 'public'
                          ? 'bg-rose-600 text-white border-rose-500'
                          : 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      Public
                    </button>
                    <button
                      type="button"
                      disabled={updatingPrivacyId === commentVlog.id}
                      onClick={() => handleToggleCommentPrivacy(commentVlog, 'private')}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold border ${
                        (commentsMeta?.privacy ?? commentVlog.commentPrivacy) === 'private'
                          ? 'bg-amber-600 text-white border-amber-500'
                          : 'bg-slate-800 text-slate-300 border-slate-700'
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
                    <Loader2 className="w-4 h-4 animate-spin text-rose-500" />
                    <span>Loading comments...</span>
                  </div>
                ) : commentsMeta && !commentsMeta.canView ? (
                  <div className="py-8 px-4 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-1.5">
                    <Lock className="w-6 h-6 text-amber-400 mx-auto" />
                    <p className="text-xs font-black text-white">Comments are private for this vlog.</p>
                  </div>
                ) : commentsList.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400">
                    No comments yet. Be the first to comment!
                  </div>
                ) : (
                  commentsList.map((c) => {
                    const canDelete =
                      Boolean(currentUser?.uid) &&
                      (currentUser!.uid === c.uid || currentUser!.uid === commentVlog.uid);
                    return (
                      <div key={c.id} className="flex items-start gap-2.5">
                        {c.authorPhotoURL ? (
                          <img
                            src={c.authorPhotoURL}
                            alt={c.authorName}
                            className="w-7 h-7 rounded-full object-cover shrink-0"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-[11px] font-black text-white shrink-0">
                            {c.authorName.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="font-bold text-slate-200 truncate">{c.authorName}</span>
                            <div className="flex items-center gap-1 shrink-0">
                              {canDelete && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteComment(c)}
                                  className="text-slate-400 hover:text-rose-400 p-0.5"
                                  title="Delete comment"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              )}
                              {currentUser?.uid && currentUser.uid !== c.uid && (
                                <button
                                  type="button"
                                  onClick={() => handleReportComment(c)}
                                  className="text-slate-400 hover:text-amber-400 p-0.5"
                                  title="Report comment"
                                >
                                  <Flag className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>
                          <p className="text-xs text-slate-300 mt-0.5 break-words">{c.text}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {(!commentsMeta || commentsMeta.canPost) && (
                <form
                  onSubmit={handleSubmitComment}
                  className="p-3 border-t border-slate-800 bg-slate-950 space-y-1.5"
                >
                  {commentError && (
                    <p className="text-[11px] text-rose-400 font-semibold">{commentError}</p>
                  )}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      disabled={submittingComment}
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value.slice(0, 400))}
                      placeholder="Write a kind comment..."
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none"
                    />
                    <button
                      type="submit"
                      disabled={submittingComment}
                      className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1 disabled:opacity-50"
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
      </div>
    </div>
  );
};

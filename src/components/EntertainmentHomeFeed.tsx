import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Bell,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  Gift,
  Plus,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Maximize,
  Radio,
  Sparkles,
  Camera,
  Images,
  Check,
  Flag,
  Send,
  Trash2,
  Lock,
  Loader2,
  Coins,
  Crown,
  BookOpen,
  Gamepad2,
  Gift as GiftBox,
  Users,
  Video,
  X,
  RefreshCw,
  ChevronDown,
  AlertCircle,
  Disc3,
  Music2,
} from 'lucide-react';
import { AnimatedNumber } from './AnimatedNumber';
import { AppUser } from '../types';
import type { NotificationItem } from './NotificationManager';
import {
  VlogItem,
  ReelComment,
  VlogCommentsFetchResult,
  PlatformAnnouncement,
  getApprovedVlogs,
  getPlayableVlogUrl,
  toggleVlogLike,
  fetchVlogLikeCounts,
  getVlogComments,
  addVlogComment,
  deleteVlogComment,
  reportVlogComment,
  toggleCommentLike,
  incrementVlogShare,
  toggleFollowCreator,
  getFollowedCreators,
  recordReelWatchReward,
  fetchPlatformAnnouncements,
  reportVlog,
  blockCreator,
} from '../services/vlogService';
import {
  CURATED_FUNNY_CLIPS,
  FunnyEntertainmentCategory,
  inferEntertainmentCategory,
} from '../data/entertainmentCategories';
import {
  getBookmarkedVideoIds,
  loadUserInterestWeights,
  rankVideosForFeed,
  recordUserCategoryInterest,
  toggleBookmarkVideo,
} from '../services/recommendationService';
import { trackVideoViewStart, trackVideoWatchSeconds } from '../services/videoAnalyticsService';
import { FunnyWorldSheet } from './FunnyWorldSheet';
import { SearchDiscoveryModal } from './SearchDiscoveryModal';
import { soundService } from '../services/soundService';
import { useHaptics } from '../hooks/useHaptics';

export type EntertainmentTopTab = 'for_you' | 'following' | 'funny' | 'trending' | 'live';

interface EntertainmentHomeFeedProps {
  currentUser: AppUser | null;
  points: number;
  streakDays: number;
  canClaimDailyChest: boolean;
  onClaimDailyChest: () => void;
  uncompletedTasksCount: number;
  unreadNotificationsCount: number;
  notifications?: NotificationItem[];
  isOwnerLoggedIn: boolean;
  onOpenOwnerConsole: () => void;
  onOpenWallet: () => void;
  onOpenNotifications: () => void;
  onOpenAuth: () => void;
  onOpenCameraStudio: () => void;
  onOpenGalleryUpload: () => void;
  onOpenLiveRooms: () => void;
  onOpenCreatorProfile: (uid: string, name?: string, photo?: string) => void;
  onOpenLearningHub: () => void;
  onOpenGames: () => void;
  onOpenTasks: () => void;
  onOpenVlogsCatalog: () => void;
  onOpenInvite: () => void;
  onOpenSponsorPortal: () => void;
  onOpenActivityStats?: () => void;
  onEarnActivityPoints: (points: number, reason: string) => void;
  anyExternalModalOpen?: boolean;
  refreshTrigger?: number;
  reducedMotion?: boolean;
}

const GIFT_ITEMS = [
  { id: 'rose', emoji: '🌹', label: 'Rose' },
  { id: 'star', emoji: '⭐', label: 'Super Star' },
  { id: 'crown', emoji: '👑', label: 'King Crown' },
  { id: 'confetti', emoji: '🎉', label: 'Laugh Party' },
];

const WATCH_TIME_REWARD_THRESHOLD_SEC = 15;

export const EntertainmentHomeFeed: React.FC<EntertainmentHomeFeedProps> = ({
  currentUser,
  points,
  streakDays,
  canClaimDailyChest,
  onClaimDailyChest,
  uncompletedTasksCount,
  unreadNotificationsCount,
  isOwnerLoggedIn,
  onOpenOwnerConsole,
  onOpenWallet,
  onOpenNotifications,
  onOpenAuth,
  onOpenCameraStudio,
  onOpenGalleryUpload,
  onOpenLiveRooms,
  onOpenCreatorProfile,
  onOpenLearningHub,
  onOpenGames,
  onOpenTasks,
  onOpenVlogsCatalog,
  onOpenInvite,
  onOpenSponsorPortal,
  onOpenActivityStats,
  onEarnActivityPoints,
  anyExternalModalOpen = false,
  refreshTrigger = 0,
  reducedMotion = false,
}) => {
  const { light, success, warning } = useHaptics();
  const uid = currentUser?.uid || 'guest';

  const [topTab, setTopTab] = useState<EntertainmentTopTab>('for_you');
  const [selectedFunnyCategory, setSelectedFunnyCategory] = useState<FunnyEntertainmentCategory | 'All'>('All');
  const [customFeedOverride, setCustomFeedOverride] = useState<VlogItem[] | null>(null);
  const [feedVideos, setFeedVideos] = useState<VlogItem[]>(CURATED_FUNNY_CLIPS);
  const [loadingFeed, setLoadingFeed] = useState(false);

  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [playableUrlMap, setPlayableUrlMap] = useState<Record<string, string>>({});
  const [bufferingIds, setBufferingIds] = useState<Record<string, boolean>>({});
  const [errorVideoIds, setErrorVideoIds] = useState<Record<string, boolean>>({});
  const [pausedByUser, setPausedByUser] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progressByVideo, setProgressByVideo] = useState<Record<string, { current: number; duration: number }>>({});
  const [expandedDescIds, setExpandedDescIds] = useState<Record<string, boolean>>({});

  // Social states
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({});
  const [shareCounts, setShareCounts] = useState<Record<string, number>>({});
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => getBookmarkedVideoIds(uid));
  const [followedCreators, setFollowedCreators] = useState<string[]>(() => getFollowedCreators(uid));
  const [watchedIds, setWatchedIds] = useState<string[]>([]);
  const [interestWeights, setInterestWeights] = useState<Record<string, number>>(() => loadUserInterestWeights(uid));

  // Animations & Overlays
  const [doubleTapHearts, setDoubleTapHearts] = useState<Array<{ id: number; x: number; y: number }>>([]);
  const [giftBursts, setGiftBursts] = useState<Array<{ id: number; emoji: string; label: string }>>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCreateSheetOpen, setIsCreateSheetOpen] = useState(false);
  const [isHubDrawerOpen, setIsHubDrawerOpen] = useState(false);
  const [isGiftPickerOpen, setIsGiftPickerOpen] = useState(false);
  const [announcements, setAnnouncements] = useState<PlatformAnnouncement[]>([]);
  const [dismissedAnnouncementId, setDismissedAnnouncementId] = useState<string | null>(null);

  // Comments Drawer
  const [commentVlog, setCommentVlog] = useState<VlogItem | null>(null);
  const [commentsList, setCommentsList] = useState<ReelComment[]>([]);
  const [commentsMeta, setCommentsMeta] = useState<VlogCommentsFetchResult | null>(null);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentInput, setCommentInput] = useState('');
  const [replyParent, setReplyParent] = useState<ReelComment | null>(null);
  const [commentLikesMap, setCommentLikesMap] = useState<Record<string, { liked: boolean; count: number }>>({});
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);

  // Playback refs & tab visibility
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const videoElementsRef = useRef<Record<string, HTMLVideoElement | null>>({});
  const lastTapAtRef = useRef<number>(0);
  const trackedStartIdsRef = useRef<Set<string>>(new Set());
  const watchSecondsByVideoRef = useRef<Record<string, number>>({});
  const rewardedIdsRef = useRef<Set<string>>(new Set());
  const [documentHidden, setDocumentHidden] = useState(
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false
  );

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  // Refresh followed/bookmarks/interests when user changes
  useEffect(() => {
    setBookmarkedIds(getBookmarkedVideoIds(uid));
    setFollowedCreators(getFollowedCreators(uid));
    setInterestWeights(loadUserInterestWeights(uid));
  }, [uid]);

  // Document background visibility protection — pause immediately when minimized/hidden
  useEffect(() => {
    const onVisChange = () => {
      const hidden = document.visibilityState === 'hidden';
      setDocumentHidden(hidden);
      if (hidden) {
        Object.values(videoElementsRef.current).forEach((el) => {
          if (el && !el.paused) {
            try {
              el.pause();
            } catch {}
          }
        });
      }
    };
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  // Load merged community + curated entertainment feed & announcements
  const loadEntertainmentData = useCallback(async () => {
    setLoadingFeed(true);
    try {
      const [approved, annList] = await Promise.all([
        getApprovedVlogs(true).catch(() => []),
        fetchPlatformAnnouncements().catch(() => []),
      ]);
      const seenIds = new Set<string>();
      const merged: VlogItem[] = [];
      for (const item of [...approved, ...CURATED_FUNNY_CLIPS]) {
        if (!seenIds.has(item.id)) {
          seenIds.add(item.id);
          merged.push(item);
        }
      }
      setFeedVideos(merged);
      setAnnouncements(annList);

      const { likedIds: fetchedLikes, counts } = await fetchVlogLikeCounts(
        merged.slice(0, 60).map((v) => v.id),
        currentUser?.uid
      );
      setLikedIds(fetchedLikes);
      setLikeCounts(counts);
    } finally {
      setLoadingFeed(false);
    }
  }, [currentUser?.uid]);

  useEffect(() => {
    void loadEntertainmentData();
  }, [loadEntertainmentData, refreshTrigger]);

  const tasteProfile = useMemo(
    () => ({
      followedCreators,
      likedIds: Array.from(likedIds),
      bookmarkedIds,
      categoryWeights: interestWeights,
      watchedIds,
    }),
    [followedCreators, likedIds, bookmarkedIds, interestWeights, watchedIds]
  );

  // Ranked slides according to selected Top Nav tab
  const displayedSlides = useMemo(() => {
    if (customFeedOverride && customFeedOverride.length > 0) {
      return customFeedOverride;
    }
    if (topTab === 'following') {
      return rankVideosForFeed(feedVideos, 'following', tasteProfile);
    }
    if (topTab === 'trending') {
      return rankVideosForFeed(feedVideos, 'trending', tasteProfile);
    }
    return rankVideosForFeed(feedVideos, 'for_you', tasteProfile);
  }, [customFeedOverride, feedVideos, tasteProfile, topTab]);

  const isVerticalFeedActive = topTab === 'for_you' || topTab === 'following' || topTab === 'trending' || Boolean(customFeedOverride);
  const currentActiveSlide = displayedSlides[activeSlideIndex] || displayedSlides[0] || null;
  const anyOverlayOpen =
    anyExternalModalOpen || isSearchOpen || isCreateSheetOpen || Boolean(commentVlog) || isGiftPickerOpen;

  // Resolve real playable URL for active + adjacent slides
  useEffect(() => {
    const targets = [
      displayedSlides[activeSlideIndex],
      displayedSlides[activeSlideIndex + 1],
      displayedSlides[activeSlideIndex - 1],
    ].filter(Boolean) as VlogItem[];

    targets.forEach((vid) => {
      if (playableUrlMap[vid.id]) return;
      if (vid.videoUrl && (vid.videoUrl.startsWith('https://') || vid.videoUrl.startsWith('/api/v1/media/'))) {
        setPlayableUrlMap((prev) => ({ ...prev, [vid.id]: vid.videoUrl! }));
        return;
      }
      void getPlayableVlogUrl(vid).then((resolved) => {
        if (resolved) {
          setPlayableUrlMap((prev) => ({ ...prev, [vid.id]: resolved }));
        }
      });
    });
  }, [activeSlideIndex, displayedSlides, playableUrlMap]);

  // Strict Single-Video Playback Enforcer
  useEffect(() => {
    const activeId = currentActiveSlide?.id;
    Object.entries(videoElementsRef.current).forEach(([vidId, videoEl]) => {
      if (!videoEl) return;
      const shouldPlay =
        isVerticalFeedActive &&
        vidId === activeId &&
        !pausedByUser &&
        !documentHidden &&
        !anyOverlayOpen;

      if (shouldPlay) {
        videoEl.muted = isMuted;
        if (videoEl.paused) {
          videoEl.play().catch(() => {
            // Autoplay fallback if unmuted blocked by browser policy
            if (!videoEl.muted) {
              videoEl.muted = true;
              setIsMuted(true);
              videoEl.play().catch(() => {});
            }
          });
        }
      } else {
        if (!videoEl.paused) {
          try {
            videoEl.pause();
          } catch {}
        }
      }
    });
  }, [activeSlideIndex, currentActiveSlide?.id, isVerticalFeedActive, pausedByUser, documentHidden, anyOverlayOpen, isMuted]);

  // Observe active vertical slide on scroll
  useEffect(() => {
    const root = scrollContainerRef.current;
    if (!root || !isVerticalFeedActive) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            const idxAttr = entry.target.getAttribute('data-slide-index');
            if (idxAttr !== null) {
              const nextIdx = Number(idxAttr);
              if (Number.isFinite(nextIdx) && nextIdx !== activeSlideIndex) {
                setActiveSlideIndex(nextIdx);
                setPausedByUser(false);
              }
            }
          }
        }
      },
      { root, threshold: 0.65 }
    );

    const children = root.querySelectorAll('[data-slide-index]');
    children.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [displayedSlides.length, isVerticalFeedActive, activeSlideIndex]);

  // Track genuine view start when active slide settles
  useEffect(() => {
    if (!isVerticalFeedActive || !currentActiveSlide || anyOverlayOpen || documentHidden) return;
    const vid = currentActiveSlide;
    if (!trackedStartIdsRef.current.has(vid.id)) {
      trackedStartIdsRef.current.add(vid.id);
      setWatchedIds((prev) => (prev.includes(vid.id) ? prev : [...prev, vid.id]));
      const cat = inferEntertainmentCategory(vid) || vid.category;
      recordUserCategoryInterest(uid, cat, 1);
      setInterestWeights(loadUserInterestWeights(uid));
      void trackVideoViewStart(vid.id, currentUser?.uid);
    }
  }, [currentActiveSlide, isVerticalFeedActive, anyOverlayOpen, documentHidden, uid, currentUser?.uid]);

  // Handle genuine active watch time & verified Watch Activity reward (>= 15s, no replay abuse)
  const handleTimeUpdate = (vid: VlogItem, videoEl: HTMLVideoElement) => {
    const cur = videoEl.currentTime || 0;
    const dur = videoEl.duration && Number.isFinite(videoEl.duration) ? videoEl.duration : 0;
    setProgressByVideo((prev) => ({
      ...prev,
      [vid.id]: { current: cur, duration: dur },
    }));

    if (videoEl.paused || documentHidden || anyOverlayOpen || vid.id !== currentActiveSlide?.id) {
      return;
    }

    const prevSec = watchSecondsByVideoRef.current[vid.id] || 0;
    const nextSec = prevSec + 0.25;
    watchSecondsByVideoRef.current[vid.id] = nextSec;

    if (
      nextSec >= WATCH_TIME_REWARD_THRESHOLD_SEC &&
      !rewardedIdsRef.current.has(vid.id) &&
      currentUser?.uid &&
      currentUser.uid !== 'guest'
    ) {
      rewardedIdsRef.current.add(vid.id);
      const rewardRes = recordReelWatchReward(vid.id, currentUser.uid);
      if (rewardRes.awarded) {
        onEarnActivityPoints(5, `Watched Video: ${vid.title.slice(0, 36)}`);
        showToast('+5 JoyPoints for watching!');
        void trackVideoWatchSeconds(
          vid.id,
          WATCH_TIME_REWARD_THRESHOLD_SEC,
          currentUser.uid,
          true
        );
      }
    }
  };

  const handleToggleLike = async (vid: VlogItem) => {
    if (!currentUser?.uid || currentUser.uid === 'guest') {
      showToast('Sign in with Google to like videos.');
      onOpenAuth();
      return;
    }
    soundService.playClick();
    light();
    const baseCount = likeCounts[vid.id] ?? vid.likeCount ?? 0;
    const res = await toggleVlogLike(vid.id, currentUser.uid, {
      allowCatalogFallback: true,
      baseCount,
    });
    if (res.error) {
      warning();
      showToast(res.error);
      return;
    }
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (res.liked) next.add(vid.id);
      else next.delete(vid.id);
      return next;
    });
    setLikeCounts((prev) => ({ ...prev, [vid.id]: res.likeCount }));
    if (res.liked) {
      recordUserCategoryInterest(uid, inferEntertainmentCategory(vid) || vid.category, 3);
      setInterestWeights(loadUserInterestWeights(uid));
    }
  };

  const handleTapStage = (e: React.MouseEvent<HTMLDivElement>, vid: VlogItem) => {
    const now = Date.now();
    if (now - lastTapAtRef.current < 290) {
      // Double-tap heart burst + like
      lastTapAtRef.current = 0;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const heartId = Date.now() + Math.random();
      setDoubleTapHearts((prev) => [...prev, { id: heartId, x, y }]);
      window.setTimeout(() => {
        setDoubleTapHearts((prev) => prev.filter((h) => h.id !== heartId));
      }, 850);
      if (!likedIds.has(vid.id)) {
        void handleToggleLike(vid);
      } else {
        light();
      }
      return;
    }
    lastTapAtRef.current = now;
    setPausedByUser((prev) => !prev);
  };

  const handleBookmark = (vid: VlogItem) => {
    soundService.playClick();
    const res = toggleBookmarkVideo(uid, vid.id);
    setBookmarkedIds(res.ids);
    showToast(res.bookmarked ? 'Saved to Favorites' : 'Removed from Favorites');
  };

  const handleFollow = (vid: VlogItem) => {
    if (!currentUser?.uid || currentUser.uid === 'guest') {
      showToast('Sign in with Google to follow creators.');
      onOpenAuth();
      return;
    }
    soundService.playSuccess();
    const res = toggleFollowCreator(vid.uid, currentUser.uid);
    setFollowedCreators(res.creators);
    showToast(res.following ? `Following ${vid.creatorName}` : `Unfollowed ${vid.creatorName}`);
  };

  const handleShare = async (vid: VlogItem) => {
    soundService.playClick();
    const shareUrl = `${window.location.origin}/?vlog=${encodeURIComponent(vid.id)}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: vid.title,
          text: `Watch "${vid.title}" on JoyEarn!`,
          url: shareUrl,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
      }
    } catch {}
    const nextShareCount = await incrementVlogShare(vid.id);
    setShareCounts((prev) => ({ ...prev, [vid.id]: nextShareCount }));
    showToast('Video link copied to share!');
  };

  const handleSendGift = (gift: (typeof GIFT_ITEMS)[number]) => {
    soundService.playSuccess();
    success();
    const burstId = Date.now();
    setGiftBursts((prev) => [...prev, { id: burstId, emoji: gift.emoji, label: gift.label }]);
    setIsGiftPickerOpen(false);
    showToast(`Sent ${gift.emoji} ${gift.label} cheer to creator!`);
    window.setTimeout(() => {
      setGiftBursts((prev) => prev.filter((g) => g.id !== burstId));
    }, 1500);
  };

  const openCommentsFor = async (vid: VlogItem) => {
    soundService.playClick();
    setCommentVlog(vid);
    setReplyParent(null);
    setCommentError(null);
    setLoadingComments(true);
    try {
      const res = await getVlogComments(vid.id, currentUser?.uid, vid);
      setCommentsMeta(res);
      setCommentsList(res.comments);
    } finally {
      setLoadingComments(false);
    }
  };

  const handleSubmitComment = async () => {
    if (!commentVlog) return;
    if (!currentUser?.uid || currentUser.uid === 'guest') {
      setCommentError('Please sign in with Google to comment.');
      onOpenAuth();
      return;
    }
    if (!commentInput.trim()) return;
    setSubmittingComment(true);
    setCommentError(null);
    try {
      const res = await addVlogComment({
        vlogId: commentVlog.id,
        uid: currentUser.uid,
        authorName: currentUser.displayName || currentUser.email?.split('@')[0] || 'JoyEarn Creator',
        authorPhotoURL: currentUser.photoURL || undefined,
        text: commentInput.trim(),
        parentId: replyParent?.id,
        vlogHint: commentVlog,
      });
      if (!res.success || !res.comment) {
        setCommentError(res.error || 'Could not post comment.');
        return;
      }
      setCommentsList((prev) => [res.comment!, ...prev]);
      setCommentInput('');
      setReplyParent(null);
      setFeedVideos((prev) =>
        prev.map((v) => (v.id === commentVlog.id ? { ...v, commentCount: res.commentCount } : v))
      );
      success();
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleLikeComment = async (c: ReelComment) => {
    if (!commentVlog) return;
    const res = await toggleCommentLike(commentVlog.id, c.id, currentUser?.uid);
    setCommentLikesMap((prev) => ({
      ...prev,
      [c.id]: { liked: res.liked, count: res.likeCount },
    }));
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!commentVlog || !currentUser?.uid) return;
    const res = await deleteVlogComment({
      vlogId: commentVlog.id,
      commentId,
      requesterUid: currentUser.uid,
    });
    if (res.success) {
      setCommentsList((prev) => prev.filter((c) => c.id !== commentId));
    }
  };

  const handleReportVideo = async (vid: VlogItem) => {
    warning();
    await reportVlog(vid.id, 'inappropriate clothing or content', currentUser?.uid);
    showToast('Report submitted. Thank you for keeping JoyEarn safe.');
  };

  const handleBlockCreator = (vid: VlogItem) => {
    blockCreator(vid.uid);
    setFeedVideos((prev) => prev.filter((v) => v.uid !== vid.uid));
    showToast(`Blocked ${vid.creatorName}. Videos hidden.`);
  };

  const handleSelectFunnyVideoToPlay = (vlog: VlogItem, list?: VlogItem[]) => {
    const targetList = list && list.length > 0 ? list : [vlog];
    const startIdx = Math.max(0, targetList.findIndex((v) => v.id === vlog.id));
    setCustomFeedOverride(targetList);
    setActiveSlideIndex(startIdx);
    setTopTab('for_you');
    setPausedByUser(false);
    window.setTimeout(() => {
      if (scrollContainerRef.current) {
        const el = scrollContainerRef.current.querySelector(`[data-slide-index="${startIdx}"]`);
        el?.scrollIntoView({ behavior: 'auto' });
      }
    }, 60);
  };

  const activeAnnouncement = announcements.find((a) => a.active && a.id !== dismissedAnnouncementId);

  return (
    <div className="relative w-full h-[calc(100vh-64px)] sm:h-[calc(100vh-68px)] bg-[#020206] text-white overflow-hidden select-none">
      {/* TOP ENTERTAINMENT NAVIGATION BAR */}
      <header className="absolute top-0 inset-x-0 z-30 bg-gradient-to-b from-black/95 via-black/75 to-transparent px-3 pt-2.5 pb-3">
        <div className="flex items-center justify-between gap-2">
          {/* Left: Brand */}
          <motion.button
            type="button"
            whileTap={reducedMotion ? undefined : { scale: 0.95 }}
            onClick={() => {
              setCustomFeedOverride(null);
              setTopTab('for_you');
              setIsHubDrawerOpen((prev) => !prev);
            }}
            className="flex items-center gap-1.5 shrink-0 min-h-[40px] pr-1"
            aria-label="JoyEarn Entertainment Hub"
          >
            <motion.img
              src="/icon.svg"
              alt="JoyEarn"
              animate={reducedMotion ? undefined : { rotate: isHubDrawerOpen ? 12 : 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              className="w-7 h-7 rounded-lg object-cover shadow-md shadow-pink-500/20"
            />
            <span className="font-black text-sm tracking-tight bg-gradient-to-r from-pink-400 via-rose-300 to-purple-400 bg-clip-text text-transparent">
              JoyEarn
            </span>
            <ChevronDown className={`w-3.5 h-3.5 text-pink-400 transition-transform duration-200 ${isHubDrawerOpen ? 'rotate-180' : ''}`} />
          </motion.button>

          {/* Right: Search, Notifications, Coin Balance, Owner Console */}
          <div className="flex items-center gap-1.5">
            {isOwnerLoggedIn && (
              <motion.button
                type="button"
                whileTap={reducedMotion ? undefined : { scale: 0.9 }}
                onClick={onOpenOwnerConsole}
                aria-label="Owner Admin Panel"
                className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300 flex items-center justify-center hover:bg-amber-500/30 transition-colors"
              >
                <Crown className="w-4 h-4" />
              </motion.button>
            )}

            <motion.button
              type="button"
              whileTap={reducedMotion ? undefined : { scale: 0.9 }}
              onClick={() => {
                soundService.playClick();
                setIsSearchOpen(true);
              }}
              aria-label="Search Videos & Creators"
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <Search className="w-4 h-4 text-white" />
            </motion.button>

            <motion.button
              type="button"
              whileTap={reducedMotion ? undefined : { scale: 0.9 }}
              onClick={onOpenNotifications}
              aria-label="Notifications"
              className="relative w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <motion.div
                animate={
                  unreadNotificationsCount > 0 && !reducedMotion
                    ? { rotate: [0, -10, 10, -6, 6, 0] }
                    : { rotate: 0 }
                }
                transition={{
                  duration: 0.65,
                  repeat: unreadNotificationsCount > 0 && !reducedMotion ? Infinity : 0,
                  repeatDelay: 4.5,
                }}
              >
                <Bell className="w-4 h-4 text-white" />
              </motion.div>
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                  {!reducedMotion && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75" />
                  )}
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-pink-500 ring-2 ring-black" />
                </span>
              )}
            </motion.button>

            <motion.button
              type="button"
              whileTap={reducedMotion ? undefined : { scale: 0.93 }}
              onClick={onOpenWallet}
              aria-label="JoyPoints Coin Balance"
              className="relative overflow-hidden h-9 px-2.5 rounded-xl bg-gradient-to-r from-pink-600/35 to-purple-600/35 border border-pink-500/45 flex items-center gap-1.5 text-xs font-black text-amber-300 hover:border-pink-400 transition-colors"
            >
              {!reducedMotion && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-arcade-gold-shine"
                />
              )}
              <Coins className="w-3.5 h-3.5 text-amber-400 shrink-0 relative z-10" />
              <AnimatedNumber
                value={points}
                reducedMotion={reducedMotion}
                className="relative z-10 tabular-nums"
              />
            </motion.button>
          </div>
        </div>

        {/* Feed Mode Tabs: For You · Following · Funny · Trending · Live */}
        <nav className="mt-2 flex items-center justify-between gap-1 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1">
            {(
              [
                { id: 'for_you', label: 'For You' },
                { id: 'following', label: 'Following' },
                { id: 'funny', label: 'Funny' },
                { id: 'trending', label: 'Trending' },
                { id: 'live', label: 'Live' },
              ] as Array<{ id: EntertainmentTopTab; label: string }>
            ).map((tab) => {
              const active = !customFeedOverride && topTab === tab.id;
              return (
                <motion.button
                  key={tab.id}
                  type="button"
                  whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                  onClick={() => {
                    soundService.playClick();
                    setCustomFeedOverride(null);
                    setActiveSlideIndex(0);
                    setPausedByUser(false);
                    if (tab.id === 'live') {
                      onOpenLiveRooms();
                      return;
                    }
                    setTopTab(tab.id);
                  }}
                  className={`relative px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-colors ${
                    active
                      ? 'text-white'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {active &&
                    (reducedMotion ? (
                      <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 shadow-md shadow-pink-600/30" />
                    ) : (
                      <motion.span
                        layoutId="entertainmentTopTabPill"
                        transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 shadow-md shadow-pink-600/30"
                      />
                    ))}
                  <span className="relative z-10 inline-flex items-center">
                    {tab.id === 'live' && (
                      <span
                        className={`inline-block w-1.5 h-1.5 rounded-full bg-rose-400 mr-1.5 ${
                          reducedMotion ? '' : 'animate-pulse'
                        }`}
                      />
                    )}
                    {tab.label}
                  </span>
                </motion.button>
              );
            })}
          </div>

          <motion.button
            type="button"
            whileTap={reducedMotion ? undefined : { scale: 0.92 }}
            whileHover={reducedMotion ? undefined : { scale: 1.03 }}
            onClick={() => {
              soundService.playClick();
              setIsCreateSheetOpen(true);
            }}
            aria-label="Create Video"
            className="relative overflow-hidden px-3 py-1.5 rounded-xl bg-white text-black font-black text-xs flex items-center gap-1 shadow-md hover:bg-pink-50 shrink-0"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>Create</span>
          </motion.button>
        </nav>

        {/* Active Custom Feed Pill */}
        <AnimatePresence>
          {customFeedOverride && (
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="mt-2 flex items-center justify-between bg-pink-600/20 border border-pink-500/40 rounded-xl px-3 py-1.5 text-[11px]"
            >
              <span className="font-bold text-pink-200 truncate">
                Playing curated selection ({customFeedOverride.length} clips)
              </span>
              <motion.button
                type="button"
                whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                onClick={() => {
                  setCustomFeedOverride(null);
                  setActiveSlideIndex(0);
                }}
                className="font-black text-white hover:text-pink-200 ml-2 shrink-0"
              >
                Back to For You
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Platform Announcement */}
        <AnimatePresence>
          {activeAnnouncement && (
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="mt-2 flex items-center justify-between gap-2 bg-purple-950/90 border border-purple-500/40 rounded-xl px-3 py-1.5 text-[11px]"
            >
              <div className="min-w-0">
                <span className="font-black text-pink-300 mr-1.5">{activeAnnouncement.badge || 'Notice'}:</span>
                <span className="text-slate-100 truncate">{activeAnnouncement.title} — {activeAnnouncement.message}</span>
              </div>
              <motion.button
                type="button"
                whileTap={reducedMotion ? undefined : { scale: 0.85 }}
                onClick={() => setDismissedAnnouncementId(activeAnnouncement.id)}
                className="text-slate-400 hover:text-white shrink-0"
                aria-label="Dismiss announcement"
              >
                <X className="w-3.5 h-3.5" />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Collapsible JoyEarn Hub Drawer (Preserves 1-tap access to Chest, Learn A-Z, Games, Vlogs, Invite, Sponsors) */}
      <AnimatePresence>
        {isHubDrawerOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="absolute top-24 inset-x-3 z-40 rounded-3xl bg-[#0d0d17]/95 backdrop-blur-xl border border-pink-500/35 p-4 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-black text-pink-400 uppercase tracking-wider">JoyEarn Creator & Activity Hub</p>
                <p className="text-[11px] text-slate-300">
                  {streakDays}-Day Streak · {uncompletedTasksCount} Quick Tasks ready
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsHubDrawerOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              <motion.button
                type="button"
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: reducedMotion ? 0 : 0.02 }}
                whileTap={reducedMotion ? undefined : { scale: 0.93 }}
                onClick={() => {
                  setIsHubDrawerOpen(false);
                  onClaimDailyChest();
                }}
                className={`p-2.5 rounded-2xl border text-center space-y-1 transition-colors ${
                  canClaimDailyChest
                    ? 'bg-gradient-to-br from-pink-600/30 to-purple-600/30 border-pink-500/50 text-white'
                    : 'bg-white/5 border-white/10 text-slate-300'
                }`}
              >
                <GiftBox className="w-4 h-4 mx-auto text-amber-400" />
                <span className="block text-[10px] font-bold">Daily Chest</span>
              </motion.button>

              <motion.button
                type="button"
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: reducedMotion ? 0 : 0.05 }}
                whileTap={reducedMotion ? undefined : { scale: 0.93 }}
                onClick={() => {
                  setIsHubDrawerOpen(false);
                  onOpenLearningHub();
                }}
                className="p-2.5 rounded-2xl bg-white/5 border border-white/10 hover:border-pink-500/40 text-center space-y-1 transition-colors"
              >
                <BookOpen className="w-4 h-4 mx-auto text-pink-400" />
                <span className="block text-[10px] font-bold">Learn A–Z</span>
              </motion.button>

              <motion.button
                type="button"
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: reducedMotion ? 0 : 0.08 }}
                whileTap={reducedMotion ? undefined : { scale: 0.93 }}
                onClick={() => {
                  setIsHubDrawerOpen(false);
                  onOpenGames();
                }}
                className="p-2.5 rounded-2xl bg-white/5 border border-white/10 hover:border-pink-500/40 text-center space-y-1 transition-colors"
              >
                <Gamepad2 className="w-4 h-4 mx-auto text-purple-400" />
                <span className="block text-[10px] font-bold">11 Games</span>
              </motion.button>

              <motion.button
                type="button"
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: reducedMotion ? 0 : 0.11 }}
                whileTap={reducedMotion ? undefined : { scale: 0.93 }}
                onClick={() => {
                  setIsHubDrawerOpen(false);
                  onOpenVlogsCatalog();
                }}
                className="p-2.5 rounded-2xl bg-white/5 border border-white/10 hover:border-pink-500/40 text-center space-y-1 transition-colors"
              >
                <Video className="w-4 h-4 mx-auto text-rose-400" />
                <span className="block text-[10px] font-bold">All Vlogs</span>
              </motion.button>

              <motion.button
                type="button"
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: reducedMotion ? 0 : 0.14 }}
                whileTap={reducedMotion ? undefined : { scale: 0.93 }}
                onClick={() => {
                  setIsHubDrawerOpen(false);
                  onOpenTasks();
                }}
                className="p-2.5 rounded-2xl bg-white/5 border border-white/10 hover:border-pink-500/40 text-center space-y-1 transition-colors"
              >
                <Sparkles className="w-4 h-4 mx-auto text-cyan-400" />
                <span className="block text-[10px] font-bold">Tasks ({uncompletedTasksCount})</span>
              </motion.button>

              <motion.button
                type="button"
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: reducedMotion ? 0 : 0.17 }}
                whileTap={reducedMotion ? undefined : { scale: 0.93 }}
                onClick={() => {
                  setIsHubDrawerOpen(false);
                  onOpenInvite();
                }}
                className="p-2.5 rounded-2xl bg-white/5 border border-white/10 hover:border-pink-500/40 text-center space-y-1 transition-colors"
              >
                <Users className="w-4 h-4 mx-auto text-emerald-400" />
                <span className="block text-[10px] font-bold">Invite & Earn</span>
              </motion.button>
            </div>

            <div className="flex items-center justify-between text-[11px] pt-1 border-t border-white/10 gap-2 flex-wrap">
              <motion.button
                type="button"
                whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                onClick={() => {
                  setIsHubDrawerOpen(false);
                  onOpenLiveRooms();
                }}
                className="font-bold text-rose-400 flex items-center gap-1"
              >
                <Radio className="w-3.5 h-3.5" /> Live Rooms
              </motion.button>
              {onOpenActivityStats && (
                <motion.button
                  type="button"
                  whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                  onClick={() => {
                    setIsHubDrawerOpen(false);
                    onOpenActivityStats();
                  }}
                  className="font-bold text-pink-300"
                >
                  Earnings &amp; Stats
                </motion.button>
              )}
              <motion.button
                type="button"
                whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                onClick={() => {
                  setIsHubDrawerOpen(false);
                  onOpenSponsorPortal();
                }}
                className="font-bold text-amber-300"
              >
                Sponsors →
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BODY: FUNNY WORLD VS FULL-SCREEN VERTICAL VIDEO FEED */}
      {topTab === 'funny' && !customFeedOverride ? (
        <FunnyWorldSheet
          videos={feedVideos}
          tasteProfile={tasteProfile}
          selectedFunnyCategory={selectedFunnyCategory}
          onSelectCategory={setSelectedFunnyCategory}
          onPlayVideo={handleSelectFunnyVideoToPlay}
          reducedMotion={reducedMotion}
        />
      ) : displayedSlides.length === 0 ? (
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="h-full flex flex-col items-center justify-center p-8 text-center space-y-4"
        >
          <motion.div
            initial={reducedMotion ? false : { scale: 0.85 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            className="w-16 h-16 rounded-3xl bg-gradient-to-br from-pink-600/30 to-purple-600/30 border border-pink-500/40 flex items-center justify-center"
          >
            <Video className="w-8 h-8 text-pink-400" />
          </motion.div>
          <div className="space-y-1">
            <h3 className="text-base font-black text-white">
              {topTab === 'following' ? 'No Creators Followed Yet' : 'Loading Videos...'}
            </h3>
            <p className="text-xs text-slate-400 max-w-xs">
              {topTab === 'following'
                ? 'Follow your favorite funny creators in For You to build your personal feed.'
                : 'Fetching fresh viral and comedy videos for you.'}
            </p>
          </div>
          {topTab === 'following' && (
            <motion.button
              type="button"
              whileTap={reducedMotion ? undefined : { scale: 0.94 }}
              whileHover={reducedMotion ? undefined : { scale: 1.03 }}
              onClick={() => setTopTab('for_you')}
              className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-pink-600 to-purple-600 text-xs font-black text-white shadow-lg shadow-pink-600/25"
            >
              Explore For You
            </motion.button>
          )}
        </motion.div>
      ) : (
        <div
          ref={scrollContainerRef}
          className="h-full w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar"
        >
          {displayedSlides.map((vid, idx) => {
            const isActive = idx === activeSlideIndex;
            const mediaSrc = playableUrlMap[vid.id] || vid.videoUrl || '';
            const isLiked = likedIds.has(vid.id);
            const currentLikeCount = likeCounts[vid.id] ?? vid.likeCount ?? 0;
            const currentShareCount = shareCounts[vid.id] ?? vid.shareCount ?? 0;
            const isBookmarked = bookmarkedIds.includes(vid.id);
            const isFollowing = followedCreators.includes(vid.uid);
            const progress = progressByVideo[vid.id] || { current: 0, duration: 0 };
            const pct = progress.duration > 0 ? Math.min(100, (progress.current / progress.duration) * 100) : 0;
            const entCat = inferEntertainmentCategory(vid);

            return (
              <section
                key={vid.id}
                data-slide-index={idx}
                className="relative w-full h-full snap-start snap-always bg-black flex items-center justify-center overflow-hidden"
              >
                {/* Video Stage */}
                <div
                  onClick={(e) => handleTapStage(e, vid)}
                  className="relative w-full h-full flex items-center justify-center cursor-pointer"
                >
                  {mediaSrc ? (
                    <video
                      ref={(el) => {
                        videoElementsRef.current[vid.id] = el;
                      }}
                      src={mediaSrc}
                      poster={vid.thumbnail}
                      playsInline
                      loop
                      muted={isMuted}
                      preload={Math.abs(idx - activeSlideIndex) <= 1 ? 'metadata' : 'none'}
                      onLoadStart={() =>
                        setBufferingIds((prev) => ({ ...prev, [vid.id]: true }))
                      }
                      onCanPlay={() =>
                        setBufferingIds((prev) => ({ ...prev, [vid.id]: false }))
                      }
                      onPlaying={() =>
                        setBufferingIds((prev) => ({ ...prev, [vid.id]: false }))
                      }
                      onWaiting={() =>
                        setBufferingIds((prev) => ({ ...prev, [vid.id]: true }))
                      }
                      onError={() => {
                        setBufferingIds((prev) => ({ ...prev, [vid.id]: false }));
                        setErrorVideoIds((prev) => ({ ...prev, [vid.id]: true }));
                      }}
                      onTimeUpdate={(e) => handleTimeUpdate(vid, e.currentTarget)}
                      className="w-full h-full object-cover max-w-[540px] mx-auto"
                    />
                  ) : (
                    <img
                      src={vid.thumbnail}
                      alt={vid.title}
                      className="w-full h-full object-cover max-w-[540px] mx-auto opacity-80"
                    />
                  )}

                  {/* Gradient readability vignette */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/45" />

                  {/* Buffering Spinner */}
                  <AnimatePresence>
                    {isActive && bufferingIds[vid.id] && !errorVideoIds[vid.id] && (
                      <motion.div
                        initial={reducedMotion ? false : { opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={reducedMotion ? undefined : { opacity: 0, scale: 0.85 }}
                        className="pointer-events-none absolute inset-0 flex items-center justify-center"
                      >
                        <div className="w-12 h-12 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center border border-pink-500/30">
                          <Loader2 className="w-6 h-6 text-pink-400 animate-spin" />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Stream Error Recovery */}
                  {errorVideoIds[vid.id] && (
                    <motion.div
                      initial={reducedMotion ? false : { opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      onClick={(e) => e.stopPropagation()}
                      className="absolute inset-x-8 rounded-3xl bg-black/85 border border-pink-500/40 p-5 text-center space-y-3"
                    >
                      <AlertCircle className="w-7 h-7 text-pink-400 mx-auto" />
                      <p className="text-xs font-bold text-white">Video stream interrupted</p>
                      <motion.button
                        type="button"
                        whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                        onClick={() => {
                          setErrorVideoIds((prev) => ({ ...prev, [vid.id]: false }));
                          const el = videoElementsRef.current[vid.id];
                          if (el) {
                            el.load();
                            el.play().catch(() => {});
                          }
                        }}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 text-xs font-extrabold inline-flex items-center gap-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Retry Playback
                      </motion.button>
                    </motion.div>
                  )}

                  {/* Paused Indicator */}
                  <AnimatePresence>
                    {isActive && pausedByUser && !errorVideoIds[vid.id] && (
                      <motion.div
                        initial={reducedMotion ? false : { opacity: 0, scale: 0.65 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={reducedMotion ? undefined : { opacity: 0, scale: 1.2 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                        className="pointer-events-none absolute inset-0 flex items-center justify-center"
                      >
                        <div className="w-16 h-16 rounded-full bg-black/55 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-2xl">
                          <Play className="w-8 h-8 text-white fill-white ml-1" />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Double-tap floating hearts */}
                  {!reducedMotion &&
                    doubleTapHearts.map((h) => (
                      <motion.div
                        key={h.id}
                        initial={{ scale: 0.4, opacity: 1, y: 0 }}
                        animate={{ scale: 1.7, opacity: 0, y: -70 }}
                        transition={{ duration: 0.75 }}
                        style={{ left: h.x - 24, top: h.y - 24 }}
                        className="pointer-events-none absolute z-20"
                      >
                        <Heart className="w-12 h-12 text-pink-500 fill-pink-500 drop-shadow-[0_0_16px_rgba(236,0,120,0.8)]" />
                      </motion.div>
                    ))}
                </div>

                {/* RIGHT VERTICAL INTERACTION TOOLBAR (44px+ Touch Targets) */}
                <motion.div
                  initial={false}
                  animate={
                    reducedMotion
                      ? undefined
                      : isActive
                      ? { opacity: 1, x: 0 }
                      : { opacity: 0.65, x: 10 }
                  }
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  className="absolute right-2.5 bottom-20 z-20 flex flex-col items-center gap-3.5"
                >
                  {/* Creator Avatar + Follow */}
                  <div className="relative mb-1">
                    <motion.button
                      type="button"
                      whileTap={reducedMotion ? undefined : { scale: 0.9 }}
                      whileHover={reducedMotion ? undefined : { scale: 1.05 }}
                      onClick={() => onOpenCreatorProfile(vid.uid, vid.creatorName, vid.creatorPhotoURL)}
                      aria-label={`Open ${vid.creatorName} channel`}
                      className="w-12 h-12 rounded-full p-0.5 bg-gradient-to-tr from-pink-500 to-purple-500 overflow-hidden shadow-lg shadow-pink-500/25 block"
                    >
                      {vid.creatorPhotoURL ? (
                        <img
                          src={vid.creatorPhotoURL}
                          alt={vid.creatorName}
                          className="w-full h-full rounded-full object-cover bg-black"
                        />
                      ) : (
                        <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center font-black text-sm text-white">
                          {(vid.creatorName || 'J').charAt(0).toUpperCase()}
                        </div>
                      )}
                    </motion.button>
                    {currentUser?.uid !== vid.uid && (
                      <motion.button
                        type="button"
                        whileTap={reducedMotion ? undefined : { scale: 0.8 }}
                        animate={
                          !isFollowing && isActive && !reducedMotion
                            ? { scale: [1, 1.14, 1] }
                            : { scale: 1 }
                        }
                        transition={{
                          duration: 1.8,
                          repeat: !isFollowing && isActive && !reducedMotion ? Infinity : 0,
                          repeatDelay: 2.2,
                        }}
                        onClick={() => handleFollow(vid)}
                        aria-label={isFollowing ? 'Unfollow Creator' : 'Follow Creator'}
                        className={`-mt-2.5 mx-auto w-6 h-6 rounded-full flex items-center justify-center border-2 border-black shadow-md transition-colors ${
                          isFollowing ? 'bg-emerald-500 text-white' : 'bg-pink-600 text-white'
                        }`}
                      >
                        {isFollowing ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Plus className="w-3.5 h-3.5 stroke-[3]" />}
                      </motion.button>
                    )}
                  </div>

                  {/* Like */}
                  <motion.button
                    type="button"
                    whileTap={reducedMotion ? undefined : { scale: 0.85 }}
                    onClick={() => handleToggleLike(vid)}
                    aria-label="Like Video"
                    className="flex flex-col items-center gap-0.5 min-w-[44px] min-h-[44px] justify-center"
                  >
                    <motion.div
                      animate={
                        isLiked && !reducedMotion
                          ? { scale: [1, 1.28, 0.94, 1.08, 1] }
                          : { scale: 1 }
                      }
                      transition={{ duration: 0.35 }}
                      className={`w-11 h-11 rounded-full backdrop-blur-md flex items-center justify-center transition-colors ${
                        isLiked ? 'bg-pink-600/35 border border-pink-400/60 shadow-lg shadow-pink-600/30' : 'bg-black/45 border border-white/15'
                      }`}
                    >
                      <Heart
                        className={`w-6 h-6 transition-colors ${isLiked ? 'text-pink-500 fill-pink-500' : 'text-white'}`}
                      />
                    </motion.div>
                    <AnimatedNumber
                      value={currentLikeCount}
                      reducedMotion={reducedMotion}
                      durationMs={260}
                      className="text-[11px] font-extrabold text-white drop-shadow tabular-nums"
                    />
                  </motion.button>

                  {/* Comments */}
                  <motion.button
                    type="button"
                    whileTap={reducedMotion ? undefined : { scale: 0.88 }}
                    onClick={() => openCommentsFor(vid)}
                    aria-label="Comments"
                    className="flex flex-col items-center gap-0.5 min-w-[44px] min-h-[44px] justify-center"
                  >
                    <div className="w-11 h-11 rounded-full bg-black/45 backdrop-blur-md border border-white/15 flex items-center justify-center hover:border-white/30 transition-colors">
                      <MessageCircle className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-[11px] font-extrabold text-white drop-shadow tabular-nums">
                      {vid.commentCount || 0}
                    </span>
                  </motion.button>

                  {/* Bookmark / Favorites */}
                  <motion.button
                    type="button"
                    whileTap={reducedMotion ? undefined : { scale: 0.88 }}
                    onClick={() => handleBookmark(vid)}
                    aria-label="Bookmark Video"
                    className="flex flex-col items-center gap-0.5 min-w-[44px] min-h-[44px] justify-center"
                  >
                    <motion.div
                      animate={
                        isBookmarked && !reducedMotion
                          ? { scale: [1, 1.24, 1], rotate: [0, -8, 6, 0] }
                          : { scale: 1, rotate: 0 }
                      }
                      transition={{ duration: 0.3 }}
                      className={`w-11 h-11 rounded-full backdrop-blur-md flex items-center justify-center transition-colors ${
                        isBookmarked ? 'bg-purple-600/40 border border-purple-400/60 shadow-md shadow-purple-500/25' : 'bg-black/45 border border-white/15'
                      }`}
                    >
                      <Bookmark
                        className={`w-5 h-5 ${isBookmarked ? 'text-amber-300 fill-amber-300' : 'text-white'}`}
                      />
                    </motion.div>
                    <span className="text-[10px] font-bold text-slate-200 drop-shadow">Save</span>
                  </motion.button>

                  {/* Share */}
                  <motion.button
                    type="button"
                    whileTap={reducedMotion ? undefined : { scale: 0.88, rotate: -8 }}
                    onClick={() => handleShare(vid)}
                    aria-label="Share Video"
                    className="flex flex-col items-center gap-0.5 min-w-[44px] min-h-[44px] justify-center"
                  >
                    <div className="w-11 h-11 rounded-full bg-black/45 backdrop-blur-md border border-white/15 flex items-center justify-center hover:border-white/30 transition-colors">
                      <Share2 className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-[11px] font-extrabold text-white drop-shadow tabular-nums">
                      {currentShareCount > 0 ? currentShareCount : 'Share'}
                    </span>
                  </motion.button>

                  {/* Gifts */}
                  <motion.button
                    type="button"
                    whileTap={reducedMotion ? undefined : { scale: 0.88 }}
                    animate={
                      isActive && !reducedMotion
                        ? { y: [0, -3, 0] }
                        : { y: 0 }
                    }
                    transition={{
                      duration: 2.2,
                      repeat: isActive && !reducedMotion ? Infinity : 0,
                      ease: 'easeInOut',
                    }}
                    onClick={() => setIsGiftPickerOpen(true)}
                    aria-label="Send Gift"
                    className="flex flex-col items-center gap-0.5 min-w-[44px] min-h-[44px] justify-center"
                  >
                    <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-pink-600/85 to-purple-600/85 border border-pink-400/55 flex items-center justify-center shadow-lg shadow-pink-600/30">
                      <Gift className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-[10px] font-bold text-pink-200 drop-shadow">Gift</span>
                  </motion.button>

                  {/* Spinning Audio / Vinyl Disc */}
                  <motion.div
                    animate={
                      isActive && !pausedByUser && !reducedMotion
                        ? { rotate: 360 }
                        : { rotate: 0 }
                    }
                    transition={
                      isActive && !pausedByUser && !reducedMotion
                        ? { duration: 4.5, repeat: Infinity, ease: 'linear' }
                        : { duration: 0.25 }
                    }
                    className="w-9 h-9 rounded-full bg-gradient-to-tr from-slate-900 via-pink-950 to-slate-800 border-2 border-pink-400/50 flex items-center justify-center shadow-md"
                    aria-hidden="true"
                  >
                    <Disc3 className="w-4 h-4 text-pink-300" />
                  </motion.div>
                </motion.div>

                {/* BOTTOM LEFT METADATA, TAGS, CONTROLS & SEEK BAR */}
                <motion.div
                  initial={false}
                  animate={
                    reducedMotion
                      ? undefined
                      : isActive
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0.6, y: 8 }
                  }
                  transition={{ duration: 0.24, ease: 'easeOut' }}
                  className="absolute left-3 right-16 bottom-4 z-20 space-y-2"
                >
                  {/* Player utility pills + Category badge */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {entCat && (
                      <motion.button
                        type="button"
                        whileTap={reducedMotion ? undefined : { scale: 0.92 }}
                        onClick={() => {
                          setSelectedFunnyCategory(entCat);
                          setTopTab('funny');
                          setCustomFeedOverride(null);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-pink-600/80 to-purple-600/80 text-[10px] font-black text-white backdrop-blur-md"
                      >
                        {entCat}
                      </motion.button>
                    )}

                    <motion.button
                      type="button"
                      whileTap={reducedMotion ? undefined : { scale: 0.92 }}
                      onClick={() => setIsMuted((m) => !m)}
                      aria-label={isMuted ? 'Unmute Audio' : 'Mute Audio'}
                      className="px-2 py-1 rounded-lg bg-black/55 border border-white/15 text-[10px] font-bold text-slate-200 flex items-center gap-1"
                    >
                      {isMuted ? <VolumeX className="w-3.5 h-3.5 text-pink-400" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
                      <span>{isMuted ? 'Muted' : 'Sound'}</span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileTap={reducedMotion ? undefined : { scale: 0.92 }}
                      onClick={() => setPausedByUser((p) => !p)}
                      aria-label={pausedByUser ? 'Play' : 'Pause'}
                      className="px-2 py-1 rounded-lg bg-black/55 border border-white/15 text-[10px] font-bold text-slate-200 flex items-center gap-1"
                    >
                      {pausedByUser ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                    </motion.button>

                    <motion.button
                      type="button"
                      whileTap={reducedMotion ? undefined : { scale: 0.92 }}
                      onClick={() => {
                        const el = videoElementsRef.current[vid.id];
                        if (el && el.requestFullscreen) {
                          el.requestFullscreen().catch(() => {});
                        }
                      }}
                      aria-label="Fullscreen"
                      className="px-2 py-1 rounded-lg bg-black/55 border border-white/15 text-[10px] font-bold text-slate-200 flex items-center"
                    >
                      <Maximize className="w-3 h-3" />
                    </motion.button>

                    <motion.button
                      type="button"
                      whileTap={reducedMotion ? undefined : { scale: 0.92 }}
                      onClick={() => handleReportVideo(vid)}
                      aria-label="Report Video"
                      className="px-2 py-1 rounded-lg bg-black/55 border border-white/15 text-[10px] font-bold text-slate-300 hover:text-rose-400 flex items-center gap-1"
                    >
                      <Flag className="w-3 h-3" />
                    </motion.button>
                  </div>

                  {/* Creator Handle */}
                  <div className="flex items-center gap-2">
                    <motion.button
                      type="button"
                      whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                      onClick={() => onOpenCreatorProfile(vid.uid, vid.creatorName, vid.creatorPhotoURL)}
                      className="text-sm font-black text-white hover:text-pink-300 transition-colors"
                    >
                      @{vid.creatorName.replace(/\s+/g, '').toLowerCase()}
                    </motion.button>
                    {currentUser?.uid && currentUser.uid !== vid.uid && (
                      <motion.button
                        type="button"
                        whileTap={reducedMotion ? undefined : { scale: 0.92 }}
                        onClick={() => handleBlockCreator(vid)}
                        className="text-[10px] text-slate-400 hover:text-rose-400"
                      >
                        Block
                      </motion.button>
                    )}
                  </div>

                  {/* Title & Expandable Description + Hashtags */}
                  <div
                    onClick={() =>
                      setExpandedDescIds((prev) => ({ ...prev, [vid.id]: !prev[vid.id] }))
                    }
                    className="cursor-pointer"
                  >
                    <p className="text-xs sm:text-sm font-bold text-white leading-snug">
                      {vid.title}
                    </p>
                    {vid.description && (
                      <p
                        className={`text-xs text-slate-200/90 mt-0.5 leading-relaxed ${
                          expandedDescIds[vid.id] ? '' : 'line-clamp-2'
                        }`}
                      >
                        {vid.description}
                      </p>
                    )}
                  </div>

                  {Array.isArray(vid.hashtags) && vid.hashtags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {vid.hashtags.slice(0, 5).map((tag) => (
                        <motion.button
                          key={tag}
                          type="button"
                          whileTap={reducedMotion ? undefined : { scale: 0.92 }}
                          onClick={() => setIsSearchOpen(true)}
                          className="text-[11px] font-extrabold text-pink-300 hover:text-pink-200"
                        >
                          {tag.startsWith('#') ? tag : `#${tag}`}
                        </motion.button>
                      ))}
                    </div>
                  )}

                  {/* Original Sound Ticker with Live Equalizer Bars */}
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-pink-200/90">
                    <Music2 className="w-3 h-3 text-pink-400 shrink-0" />
                    <div className="flex items-end gap-[2px] h-3 shrink-0" aria-hidden="true">
                      {[0, 1, 2].map((barIdx) => (
                        <motion.span
                          key={barIdx}
                          className="w-[2px] h-3 rounded-full bg-pink-400 origin-bottom"
                          animate={
                            isActive && !pausedByUser && !reducedMotion
                              ? {
                                  scaleY:
                                    barIdx === 0
                                      ? [0.35, 1, 0.45, 0.85, 0.35]
                                      : barIdx === 1
                                      ? [0.85, 0.35, 1, 0.5, 0.85]
                                      : [0.45, 0.9, 0.3, 1, 0.45],
                                }
                              : { scaleY: 0.4 }
                          }
                          transition={
                            isActive && !pausedByUser && !reducedMotion
                              ? {
                                  duration: 0.85 + barIdx * 0.14,
                                  repeat: Infinity,
                                  ease: 'easeInOut',
                                }
                              : { duration: 0.2 }
                          }
                        />
                      ))}
                    </div>
                    <span className="truncate">Original Sound — JoyEarn</span>
                  </div>

                  {/* Seekable Video Progress Bar */}
                  <div className="pt-0.5 flex items-center gap-2">
                    <input
                      type="range"
                      min={0}
                      max={Math.max(1, Math.round(progress.duration || 30))}
                      value={Math.round(progress.current || 0)}
                      onChange={(e) => {
                        const targetSec = Number(e.target.value);
                        const el = videoElementsRef.current[vid.id];
                        if (el && Number.isFinite(targetSec)) {
                          el.currentTime = targetSec;
                        }
                      }}
                      aria-label="Seek video timeline"
                      className="w-full h-1 accent-pink-500 cursor-pointer bg-white/25 rounded-full"
                    />
                    <span className="text-[10px] font-mono text-slate-300 shrink-0 tabular-nums">
                      {Math.round(pct)}%
                    </span>
                  </div>
                </motion.div>
              </section>
            );
          })}
        </div>
      )}

      {/* Floating Gift Burst Animations */}
      <AnimatePresence>
        {!reducedMotion &&
          giftBursts.map((g) => (
            <motion.div
              key={g.id}
              initial={{ opacity: 0, y: 60, scale: 0.7 }}
              animate={{ opacity: 1, y: -120, scale: 1.3 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.3 }}
              className="pointer-events-none fixed bottom-32 right-8 z-50 px-4 py-2 rounded-2xl bg-gradient-to-r from-pink-600 to-purple-600 text-white font-black text-sm shadow-2xl flex items-center gap-2"
            >
              <span className="text-2xl">{g.emoji}</span>
              <span>{g.label}!</span>
            </motion.div>
          ))}
      </AnimatePresence>

      {/* Toast Pill */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: -12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -10, scale: 0.94 }}
            transition={{ duration: 0.2 }}
            className="fixed top-28 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-2xl bg-black/90 border border-pink-500/50 text-xs font-extrabold text-white shadow-xl"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Gift Picker Bottom Sheet */}
      <AnimatePresence>
        {isGiftPickerOpen && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setIsGiftPickerOpen(false)}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end justify-center p-4"
          >
            <motion.div
              initial={reducedMotion ? false : { y: '100%', opacity: 0.8 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reducedMotion ? undefined : { y: '100%', opacity: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-[#10101c] border border-pink-500/40 p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-white">Send Creator Cheer Gift</h3>
                <button
                  type="button"
                  onClick={() => setIsGiftPickerOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2.5">
                {GIFT_ITEMS.map((g, idx) => (
                  <motion.button
                    key={g.id}
                    type="button"
                    initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: reducedMotion ? 0 : idx * 0.04 }}
                    whileTap={reducedMotion ? undefined : { scale: 0.9 }}
                    onClick={() => handleSendGift(g)}
                    className="p-3 rounded-2xl bg-white/5 hover:bg-pink-600/30 border border-white/10 hover:border-pink-400 text-center space-y-1 transition-colors"
                  >
                    <span className="text-2xl block">{g.emoji}</span>
                    <span className="text-[11px] font-bold text-white block">{g.label}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STRICT CAMERA VS GALLERY CREATE CHOICE SHEET */}
      <AnimatePresence>
        {isCreateSheetOpen && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setIsCreateSheetOpen(false)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end justify-center p-4"
          >
            <motion.div
              initial={reducedMotion ? false : { y: '100%', opacity: 0.85 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reducedMotion ? undefined : { y: '100%', opacity: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-[#11111e] border border-pink-500/40 p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black text-white">Create Entertainment Video</h3>
                  <p className="text-xs text-slate-400">
                    Choose Camera to record fresh clips or Gallery to upload an existing video.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCreateSheetOpen(false)}
                  className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <motion.button
                  type="button"
                  whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                  onClick={() => {
                    soundService.playClick();
                    setIsCreateSheetOpen(false);
                    onOpenCameraStudio();
                  }}
                  className="p-4 rounded-2xl bg-gradient-to-br from-pink-600 to-purple-700 text-white text-left space-y-2 shadow-lg shadow-pink-900/40 min-h-[110px]"
                >
                  <Camera className="w-7 h-7" />
                  <div>
                    <p className="text-sm font-black">Record with Camera</p>
                    <p className="text-[11px] text-pink-100">Live filters, timer & beauty</p>
                  </div>
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                  onClick={() => {
                    soundService.playClick();
                    setIsCreateSheetOpen(false);
                    onOpenGalleryUpload();
                  }}
                  className="p-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-left space-y-2 min-h-[110px]"
                >
                  <Images className="w-7 h-7 text-pink-400" />
                  <div>
                    <p className="text-sm font-black">Choose from Gallery</p>
                    <p className="text-[11px] text-slate-300">Pick MP4/MOV/WebM & trim</p>
                  </div>
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* COMMENTS BOTTOM SHEET WITH NESTED REPLIES, LIKES & REPORTING */}
      <AnimatePresence>
        {commentVlog && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setCommentVlog(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end justify-center"
          >
            <motion.div
              initial={reducedMotion ? false : { y: '100%' }}
              animate={{ y: 0 }}
              exit={reducedMotion ? undefined : { y: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg h-[72vh] rounded-t-3xl bg-[#0e0e18] border-t border-pink-500/40 flex flex-col"
            >
              <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-white">
                    Comments ({commentsList.length})
                  </h3>
                <p className="text-[11px] text-slate-400 truncate max-w-[260px]">
                  {commentVlog.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCommentVlog(null)}
                className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {loadingComments ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="w-6 h-6 text-pink-400 animate-spin" />
                </div>
              ) : commentsMeta && !commentsMeta.canView ? (
                <div className="rounded-2xl bg-white/5 border border-white/10 p-6 text-center space-y-2">
                  <Lock className="w-6 h-6 text-pink-400 mx-auto" />
                  <p className="text-xs font-bold text-slate-200">
                    {commentsMeta.deniedMessage || 'Comments are private for this vlog.'}
                  </p>
                </div>
              ) : commentsList.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-10">
                  No comments yet. Start the conversation!
                </p>
              ) : (
                commentsList
                  .filter((c) => !c.parentId)
                  .map((c) => {
                    const replies = commentsList.filter((r) => r.parentId === c.id);
                    const likeState = commentLikesMap[c.id];
                    const likeCount = likeState?.count ?? c.likeCount ?? 0;
                    const isCommentLiked = likeState?.liked ?? false;
                    return (
                      <div key={c.id} className="space-y-2">
                        <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-pink-300">{c.authorName}</span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => void handleLikeComment(c)}
                                className="text-[11px] flex items-center gap-1 text-slate-300 hover:text-pink-400"
                              >
                                <Heart className={`w-3.5 h-3.5 ${isCommentLiked ? 'fill-pink-500 text-pink-500' : ''}`} />
                                <span>{likeCount}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setReplyParent(c)}
                                className="text-[11px] font-bold text-slate-300 hover:text-white"
                              >
                                Reply
                              </button>
                              {currentUser?.uid && (currentUser.uid === c.uid || currentUser.uid === commentVlog.uid) && (
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteComment(c.id)}
                                  className="text-slate-400 hover:text-rose-400"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                              {currentUser?.uid && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    void reportVlogComment({
                                      vlogId: commentVlog.id,
                                      commentId: c.id,
                                      reporterUid: currentUser.uid,
                                    });
                                    showToast('Comment reported');
                                  }}
                                  className="text-slate-400 hover:text-amber-400"
                                >
                                  <Flag className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>
                          <p className="text-xs text-slate-100 leading-relaxed">{c.text}</p>
                        </div>

                        {replies.length > 0 && (
                          <div className="pl-5 space-y-1.5 border-l-2 border-pink-500/30 ml-2">
                            {replies.map((r) => (
                              <div key={r.id} className="p-2.5 rounded-xl bg-white/5 space-y-1">
                                <span className="text-[11px] font-extrabold text-purple-300">
                                  {r.authorName}
                                </span>
                                <p className="text-xs text-slate-200">{r.text}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })
              )}
            </div>

            {(!commentsMeta || commentsMeta.canPost) && (
              <div className="p-3 border-t border-white/10 space-y-2 bg-black/50">
                {commentError && <p className="text-[11px] text-rose-400 font-bold">{commentError}</p>}
                {replyParent && (
                  <div className="flex items-center justify-between text-[11px] text-pink-300 bg-pink-600/15 px-2.5 py-1 rounded-lg">
                    <span>Replying to {replyParent.authorName}</span>
                    <button type="button" onClick={() => setReplyParent(null)}>
                      Cancel
                    </button>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') void handleSubmitComment();
                    }}
                    placeholder="Add a friendly comment..."
                    className="flex-1 h-11 px-3.5 rounded-2xl bg-white/10 border border-white/15 text-xs text-white placeholder-slate-400 focus:outline-hidden focus:border-pink-500"
                  />
                  <motion.button
                    type="button"
                    whileTap={reducedMotion ? undefined : { scale: 0.92 }}
                    disabled={submittingComment || !commentInput.trim()}
                    onClick={() => void handleSubmitComment()}
                    className="h-11 px-4 rounded-2xl bg-gradient-to-r from-pink-600 to-purple-600 text-white font-black text-xs disabled:opacity-50 flex items-center gap-1"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </motion.button>
                </div>
              </div>
            )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SEARCH & DISCOVERY OVERLAY */}
      <SearchDiscoveryModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        videos={feedVideos}
        followedCreators={followedCreators}
        onToggleFollow={(targetUid) => {
          if (!currentUser?.uid || currentUser.uid === 'guest') {
            onOpenAuth();
            return;
          }
          const res = toggleFollowCreator(targetUid, currentUser.uid);
          setFollowedCreators(res.creators);
        }}
        onSelectVideo={(vid) => handleSelectFunnyVideoToPlay(vid, feedVideos)}
        onOpenCreator={onOpenCreatorProfile}
      />

      {loadingFeed && displayedSlides.length === 0 && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-black/70 text-xs text-slate-300">
          Refreshing feed...
        </div>
      )}
    </div>
  );
};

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
  Play,
  Maximize,
  Radio,
  Sparkles,
  Camera,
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
  MoreHorizontal,
  Compass,
  EyeOff,
  ShieldAlert,
  Captions,
  SlidersHorizontal,
  BadgeCheck,
  User,
} from 'lucide-react';
import { AnimatedNumber } from './AnimatedNumber';
import { AppUser } from '../types';
import type { NotificationItem } from './NotificationManager';
import { MediaPostCarousel } from './MediaPostCarousel';
import { VoicePostPlayer } from './VoicePostPlayer';
import { ensureAuthenticatedFirebaseUser } from '../services/googleAuth';
import {
  VlogItem,
  ReelComment,
  VlogCommentsFetchResult,
  PlatformAnnouncement,
  getApprovedVlogs,
  getPlayableVlogUrl,
  filterValidFeedVideos,
  getVisibleDisplayText,
  isValidPlayableMediaUrl,
  detectVideoHasAudio,
  hasAudioGestureUnlocked,
  markAudioGestureUnlocked,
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
  getHiddenVideoIds,
  hideVideoForUser,
} from '../services/vlogService';
import {
  getLocalUserSocialSettings,
  loadUserSocialSettings,
  subscribeUserSocialSettings,
  toggleRestrictUser,
  submitUserSafetyReport,
  UserSocialSettings,
} from '../services/userSocialSettingsService';
import {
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
import { DirectAdCampaign, ReelsFeedSlotItem } from '../../shared/adPlatformTypes';
import { screenFamilySafeContent } from '../../shared/adPlatformValidation';
import {
  buildReelsFeedWithSponsoredSlots,
  loadActiveDirectCampaigns,
  syncFrequencyConfigFromServer,
} from '../services/adEngineService';
import { SponsoredReelSlide } from './SponsoredReelSlide';

export type EntertainmentTopTab = 'for_you' | 'following' | 'explore' | 'funny' | 'trending' | 'live';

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
  onOpenProfile?: () => void;
  onOpenNotifications: () => void;
  onOpenAuth: () => void;
  onOpenCameraStudio: () => void;
  onOpenGalleryUpload: (file?: File) => void;
  onOpenLiveRooms: () => void;
  onOpenCreatorProfile: (uid: string, name?: string, photo?: string) => void;
  onOpenLearningHub: () => void;
  onOpenGames: () => void;
  onOpenTasks: () => void;
  onOpenVlogsCatalog: () => void;
  onOpenInvite: () => void;
  onOpenSponsorPortal: () => void;
  onOpenAdvertiserPortal?: () => void;
  hasAdFree?: boolean;
  onOpenActivityStats?: () => void;
  onEarnActivityPoints: (points: number, reason: string) => void;
  anyExternalModalOpen?: boolean;
  refreshTrigger?: number;
  reducedMotion?: boolean;
  onOpenDemoTrade?: () => void;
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
  onOpenProfile,
  onOpenNotifications,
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
  onOpenAdvertiserPortal,
  hasAdFree = false,
  onOpenActivityStats,
  onEarnActivityPoints,
  anyExternalModalOpen = false,
  refreshTrigger = 0,
  reducedMotion = false,
  onOpenDemoTrade,
}) => {
  const { light, success, warning } = useHaptics();
  const uid = currentUser?.uid || 'guest';

  const [topTab, setTopTab] = useState<EntertainmentTopTab>('for_you');
  const [selectedFunnyCategory, setSelectedFunnyCategory] = useState<FunnyEntertainmentCategory | 'All'>('All');
  const [customFeedOverride, setCustomFeedOverride] = useState<VlogItem[] | null>(null);
  const [feedVideos, setFeedVideos] = useState<VlogItem[]>([]);
  const [loadingFeed, setLoadingFeed] = useState(false);
  const [directCampaigns, setDirectCampaigns] = useState<DirectAdCampaign[]>([]);
  const [hiddenAdIds, setHiddenAdIds] = useState<string[]>([]);

  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [playableUrlMap, setPlayableUrlMap] = useState<Record<string, string>>({});
  const [bufferingIds, setBufferingIds] = useState<Record<string, boolean>>({});
  const [errorVideoIds, setErrorVideoIds] = useState<Record<string, boolean>>({});
  const [pausedByUser, setPausedByUser] = useState(false);
  const [autoplayFallbackMuted, setAutoplayFallbackMuted] = useState(false);
  const [audioTrackMap, setAudioTrackMap] = useState<Record<string, 'unknown' | 'has_audio' | 'silent'>>({});
  const [progressByVideo, setProgressByVideo] = useState<Record<string, { current: number; duration: number }>>({});
  const [expandedDescIds, setExpandedDescIds] = useState<Record<string, boolean>>({});
  const [videoAspectMap, setVideoAspectMap] = useState<Record<string, 'landscape' | 'portrait'>>({});
  const [aspectFitOverride, setAspectFitOverride] = useState<Record<string, 'contain' | 'cover'>>({});
  const [hiddenVideoIds, setHiddenVideoIds] = useState<string[]>(() => getHiddenVideoIds());
  const [socialSettings, setSocialSettings] = useState<UserSocialSettings>(() =>
    getLocalUserSocialSettings(uid)
  );
  const [moreOptionsVlog, setMoreOptionsVlog] = useState<VlogItem | null>(null);
  const [reportTargetVlog, setReportTargetVlog] = useState<VlogItem | null>(null);
  const [reportReasonChoice, setReportReasonChoice] = useState<string>('Inappropriate or not family-friendly');
  const [pullOffsetPx, setPullOffsetPx] = useState(0);
  const [refreshCycleNonce, setRefreshCycleNonce] = useState(0);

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
  const userGestureUnlockedRef = useRef<boolean>(hasAudioGestureUnlocked());
  const bufferingWatchdogRef = useRef<number | null>(null);
  const trackedStartIdsRef = useRef<Set<string>>(new Set());
  const seenSlideIdsRef = useRef<Set<string>>(new Set());
  const touchPullStartYRef = useRef<number | null>(null);
  const watchSecondsByVideoRef = useRef<Record<string, number>>({});
  const rewardedIdsRef = useRef<Set<string>>(new Set());
  const likingIdsRef = useRef<Set<string>>(new Set());
  const reelsGalleryInputRef = useRef<HTMLInputElement | null>(null);
  const [documentHidden, setDocumentHidden] = useState(
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false
  );

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  // Refresh followed/bookmarks/interests & social settings when user changes
  useEffect(() => {
    setBookmarkedIds(getBookmarkedVideoIds(uid));
    setFollowedCreators(getFollowedCreators(uid));
    setInterestWeights(loadUserInterestWeights(uid));
    setHiddenVideoIds(getHiddenVideoIds());
    setSocialSettings(getLocalUserSocialSettings(uid));
    void loadUserSocialSettings(uid).then((res) => setSocialSettings(res.settings));
    return subscribeUserSocialSettings((next) => setSocialSettings(next));
  }, [uid]);

  // Document background visibility protection & media release on unmount
  useEffect(() => {
    const onVisChange = () => {
      const hidden = document.visibilityState === 'hidden';
      setDocumentHidden(hidden);
      if (hidden) {
        Object.values(videoElementsRef.current).forEach((el) => {
          if (el) {
            try {
              el.muted = true;
              if (!el.paused) el.pause();
            } catch {}
          }
        });
      }
    };
    const onUnlockGesture = () => {
      markAudioGestureUnlocked();
      userGestureUnlockedRef.current = true;
      setAutoplayFallbackMuted(false);
    };
    document.addEventListener('visibilitychange', onVisChange);
    window.addEventListener('pointerdown', onUnlockGesture, { passive: true });
    window.addEventListener('keydown', onUnlockGesture, { passive: true });

    const videosMap = videoElementsRef.current;
    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
      window.removeEventListener('pointerdown', onUnlockGesture);
      window.removeEventListener('keydown', onUnlockGesture);
      if (bufferingWatchdogRef.current !== null) {
        window.clearTimeout(bufferingWatchdogRef.current);
      }
      Object.values(videosMap).forEach((el) => {
        if (el) {
          try {
            el.pause();
            el.muted = true;
            el.removeAttribute('src');
            el.load();
          } catch {}
        }
      });
    };
  }, []);

  // Load merged community + curated entertainment feed, announcements & approved direct campaigns
  const loadEntertainmentData = useCallback(async () => {
    setLoadingFeed(true);
    try {
      const [approved, annList, campaigns] = await Promise.all([
        getApprovedVlogs(true).catch(() => []),
        fetchPlatformAnnouncements().catch(() => []),
        loadActiveDirectCampaigns().catch(() => [] as DirectAdCampaign[]),
        syncFrequencyConfigFromServer().catch(() => null),
      ]);
      const merged = filterValidFeedVideos(approved, {
        requireDirectStream: true,
      });
      setFeedVideos(merged);
      setAnnouncements(annList);
      setDirectCampaigns(campaigns);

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

  const handleRefreshFeed = useCallback(async () => {
    soundService.playClick();
    setErrorVideoIds({});
    setCustomFeedOverride(null);
    setActiveSlideIndex(0);
    setPausedByUser(!socialSettings.autoplayVideos);
    setRefreshCycleNonce((n) => n + 1);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
    await loadEntertainmentData();
    showToast('Feed refreshed with fresh reels');
  }, [loadEntertainmentData, showToast, socialSettings.autoplayVideos]);

  const effectiveReducedMotion = Boolean(reducedMotion || socialSettings.reducedAnimations);

  const playableFeedVideos = useMemo(() => {
    const valid = filterValidFeedVideos(feedVideos, {
      requireDirectStream: true,
      failedIds: errorVideoIds,
    });
    const hiddenSet = new Set(hiddenVideoIds);
    const restrictedSet = new Set(socialSettings.restrictedUids || []);
    const hiddenCats = new Set((socialSettings.hiddenCategories || []).map((c) => c.toLowerCase()));
    const keywords = (socialSettings.hiddenKeywords || []).map((k) => k.toLowerCase()).filter(Boolean);

    return valid.filter((v) => {
      if (hiddenSet.has(v.id)) return false;
      if (restrictedSet.has(v.uid)) return false;
      const cat = (v.entertainmentCategory || inferEntertainmentCategory(v) || v.category || '').toLowerCase();
      if (cat && hiddenCats.has(cat)) return false;
      if (keywords.length > 0) {
        const haystack = `${v.title} ${v.description || ''} ${(v.hashtags || []).join(' ')} ${cat}`.toLowerCase();
        if (keywords.some((kw) => haystack.includes(kw))) return false;
      }
      const safetyCheck = screenFamilySafeContent(
        [v.title, v.description, ...(v.hashtags || []), v.captionsText, v.audioTrack],
        { strictSafeMode: socialSettings.strictSafeMode }
      );
      if (!safetyCheck.isSafe) return false;
      return true;
    });
  }, [feedVideos, errorVideoIds, hiddenVideoIds, socialSettings]);

  // Ranked slides according to selected Top Nav tab + social content preferences + session unseen priority
  const displayedSlides = useMemo(() => {
    if (customFeedOverride && customFeedOverride.length > 0) {
      return filterValidFeedVideos(customFeedOverride, {
        requireDirectStream: true,
        failedIds: errorVideoIds,
      });
    }
    let ranked: VlogItem[];
    if (topTab === 'following') {
      ranked = rankVideosForFeed(playableFeedVideos, 'following', tasteProfile);
      if (socialSettings.followingFeedMode === 'recommended') {
        const baseOrder = rankVideosForFeed(ranked, 'for_you', tasteProfile);
        ranked = baseOrder;
      }
    } else if (topTab === 'trending') {
      ranked = rankVideosForFeed(playableFeedVideos, 'trending', tasteProfile);
    } else {
      ranked = rankVideosForFeed(playableFeedVideos, 'for_you', tasteProfile);
      if (socialSettings.recommendationMode !== 'balanced') {
        const mode = socialSettings.recommendationMode;
        ranked = [...ranked].sort((a, b) => {
          const scoreBoost = (v: VlogItem) => {
            const c = `${v.category} ${v.entertainmentCategory || ''} ${v.title}`.toLowerCase();
            if (mode === 'educational' && (c.includes('learn') || c.includes('study') || c.includes('edu') || c.includes('science'))) return 1;
            if (mode === 'comedy' && (c.includes('funny') || c.includes('comedy') || c.includes('prank') || c.includes('meme'))) return 1;
            if (mode === 'family' && (c.includes('family') || c.includes('craft') || c.includes('animal') || c.includes('food'))) return 1;
            return 0;
          };
          return scoreBoost(b) - scoreBoost(a);
        });
      }
    }

    // Prioritize unseen clips on refresh/reopen without deleting seen clips
    if (refreshCycleNonce > 0 && ranked.length > 1) {
      const unseen = ranked.filter((v) => !seenSlideIdsRef.current.has(v.id));
      const seen = ranked.filter((v) => seenSlideIdsRef.current.has(v.id));
      if (unseen.length > 0) {
        ranked = [...unseen, ...seen];
      }
    }

    return filterValidFeedVideos(ranked, {
      requireDirectStream: true,
      failedIds: errorVideoIds,
    });
  }, [
    customFeedOverride,
    playableFeedVideos,
    tasteProfile,
    topTab,
    errorVideoIds,
    socialSettings.followingFeedMode,
    socialSettings.recommendationMode,
    refreshCycleNonce,
  ]);

  const isVerticalFeedActive =
    topTab === 'for_you' || topTab === 'following' || topTab === 'trending' || Boolean(customFeedOverride);

  const feedSlots = useMemo<ReelsFeedSlotItem<VlogItem>[]>(() => {
    const visibleCampaigns = directCampaigns.filter((c) => !hiddenAdIds.includes(c.id));
    if (customFeedOverride || topTab === 'funny' || topTab === 'explore' || topTab === 'live') {
      return displayedSlides.map((item, organicIndex) => ({
        kind: 'organic' as const,
        key: `org_${item.id}`,
        item,
        organicIndex,
      }));
    }
    return buildReelsFeedWithSponsoredSlots(displayedSlides, visibleCampaigns, {
      userEmail: currentUser?.email,
      hasAdFree,
    });
  }, [displayedSlides, directCampaigns, hiddenAdIds, customFeedOverride, topTab, currentUser?.email, hasAdFree]);

  // Keep activeSlideIndex within bounds when broken/errored clips or hidden ads are filtered out
  useEffect(() => {
    if (feedSlots.length > 0 && activeSlideIndex >= feedSlots.length) {
      setActiveSlideIndex(Math.max(0, feedSlots.length - 1));
    }
  }, [feedSlots.length, activeSlideIndex]);

  const currentActiveSlot = feedSlots[activeSlideIndex] || feedSlots[0] || null;
  const currentActiveSlide = currentActiveSlot?.kind === 'organic' ? currentActiveSlot.item : null;
  const anyOverlayOpen =
    anyExternalModalOpen ||
    isSearchOpen ||
    isCreateSheetOpen ||
    Boolean(commentVlog) ||
    isGiftPickerOpen ||
    Boolean(moreOptionsVlog) ||
    Boolean(reportTargetVlog);

  // Resolve real playable URL for active + adjacent organic slides; filter unresolvable entries cleanly
  useEffect(() => {
    const targets = [
      feedSlots[activeSlideIndex],
      feedSlots[activeSlideIndex + 1],
      feedSlots[activeSlideIndex - 1],
    ]
      .filter((s): s is Extract<ReelsFeedSlotItem<VlogItem>, { kind: 'organic' }> => Boolean(s && s.kind === 'organic'))
      .map((s) => s.item);

    targets.forEach((vid) => {
      if (playableUrlMap[vid.id]) return;
      if (isValidPlayableMediaUrl(vid.videoUrl)) {
        setPlayableUrlMap((prev) => ({ ...prev, [vid.id]: vid.videoUrl!.trim() }));
        return;
      }
      void getPlayableVlogUrl(vid).then((resolved) => {
        if (isValidPlayableMediaUrl(resolved)) {
          setPlayableUrlMap((prev) => ({ ...prev, [vid.id]: resolved }));
        } else {
          setErrorVideoIds((prev) => ({ ...prev, [vid.id]: true }));
        }
      });
    });
  }, [activeSlideIndex, feedSlots, playableUrlMap]);

  // Loading stall watchdog so broken streams never spin infinitely on a black screen
  useEffect(() => {
    if (bufferingWatchdogRef.current !== null) {
      window.clearTimeout(bufferingWatchdogRef.current);
      bufferingWatchdogRef.current = null;
    }
    if (
      !isVerticalFeedActive ||
      !currentActiveSlide ||
      !bufferingIds[currentActiveSlide.id] ||
      errorVideoIds[currentActiveSlide.id] ||
      pausedByUser ||
      anyOverlayOpen ||
      documentHidden
    ) {
      return;
    }
    const stalledId = currentActiveSlide.id;
    bufferingWatchdogRef.current = window.setTimeout(() => {
      setBufferingIds((prev) => ({ ...prev, [stalledId]: false }));
      setErrorVideoIds((prev) => ({ ...prev, [stalledId]: true }));
    }, 12000);
    return () => {
      if (bufferingWatchdogRef.current !== null) {
        window.clearTimeout(bufferingWatchdogRef.current);
        bufferingWatchdogRef.current = null;
      }
    };
  }, [
    isVerticalFeedActive,
    currentActiveSlide?.id,
    bufferingIds,
    errorVideoIds,
    pausedByUser,
    anyOverlayOpen,
    documentHidden,
  ]);

  // Strict Single-Video Playback & Real Audio Enforcer (never permanently locks audio muted)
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
        if (hasAudioGestureUnlocked()) {
          userGestureUnlockedRef.current = true;
        }
        const shouldMuteNow =
          !socialSettings.startWithSound ||
          (autoplayFallbackMuted && !userGestureUnlockedRef.current);
        videoEl.muted = shouldMuteNow;
        videoEl.volume = 1;
        if (videoEl.paused) {
          videoEl.play().catch(() => {
            // Autoplay fallback ONLY for initial locked autoplay — unlocked on first tap/interaction
            if (!videoEl.muted) {
              videoEl.muted = true;
              setAutoplayFallbackMuted(true);
              videoEl.play().catch(() => {});
            }
          });
        }
      } else {
        try {
          videoEl.muted = true;
          if (!videoEl.paused) {
            videoEl.pause();
          }
        } catch {}
      }
    });
  }, [
    activeSlideIndex,
    currentActiveSlide?.id,
    isVerticalFeedActive,
    pausedByUser,
    documentHidden,
    anyOverlayOpen,
    autoplayFallbackMuted,
    socialSettings.startWithSound,
  ]);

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
                setPausedByUser(!socialSettings.autoplayVideos);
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
  }, [feedSlots.length, isVerticalFeedActive, activeSlideIndex, socialSettings.autoplayVideos]);

  // Track genuine view start & session seen IDs when active slide settles
  useEffect(() => {
    if (!isVerticalFeedActive || !currentActiveSlide || anyOverlayOpen || documentHidden) return;
    const vid = currentActiveSlide;
    seenSlideIdsRef.current.add(vid.id);
    if (!trackedStartIdsRef.current.has(vid.id)) {
      trackedStartIdsRef.current.add(vid.id);
      setWatchedIds((prev) => (prev.includes(vid.id) ? prev : [...prev, vid.id]));
      const cat = inferEntertainmentCategory(vid) || vid.category;
      recordUserCategoryInterest(uid, cat, 1);
      setInterestWeights(loadUserInterestWeights(uid));
      void trackVideoViewStart(vid.id, currentUser?.uid);
    }
  }, [currentActiveSlide, isVerticalFeedActive, anyOverlayOpen, documentHidden, uid, currentUser?.uid]);

  const inspectAudioTrack = useCallback((vidId: string, videoEl: HTMLVideoElement | null) => {
    const detected = detectVideoHasAudio(videoEl);
    if (detected === null) return;
    const nextStatus = detected ? 'has_audio' : 'silent';
    setAudioTrackMap((prev) => (prev[vidId] === nextStatus ? prev : { ...prev, [vidId]: nextStatus }));
  }, []);

  // Handle genuine active watch time & verified Watch Activity reward (>= 15s, no replay abuse)
  const handleTimeUpdate = (vid: VlogItem, videoEl: HTMLVideoElement) => {
    const cur = videoEl.currentTime || 0;
    const dur = videoEl.duration && Number.isFinite(videoEl.duration) ? videoEl.duration : 0;
    inspectAudioTrack(vid.id, videoEl);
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
    if (likingIdsRef.current.has(vid.id)) return;
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'like videos');
    if (!authCheck.ok || !authCheck.user) {
      showToast(
        authCheck.error || 'Please sign in to like posts.'
      );
      return;
    }
    const activeUid = authCheck.user.uid;
    likingIdsRef.current.add(vid.id);
    soundService.playClick();
    light();
    try {
      const res = await toggleVlogLike(vid.id, activeUid);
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
    } finally {
      likingIdsRef.current.delete(vid.id);
    }
  };

  const handleTapStage = (e: React.MouseEvent<HTMLDivElement>, vid: VlogItem) => {
    userGestureUnlockedRef.current = true;
    setAutoplayFallbackMuted(false);
    const activeEl = videoElementsRef.current[vid.id];
    if (activeEl && activeEl.muted) {
      activeEl.muted = false;
      activeEl.volume = 1;
    }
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

  const handleFollow = async (vid: VlogItem) => {
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'follow creators');
    if (!authCheck.ok || !authCheck.user) {
      showToast(
        authCheck.error || 'Unable to update follow status right now. Please check your connection and try again.'
      );
      return;
    }
    soundService.playSuccess();
    const res = toggleFollowCreator(vid.uid, authCheck.user.uid);
    setFollowedCreators(res.creators);
    showToast(res.following ? `Following ${vid.creatorName}` : `Unfollowed ${vid.creatorName}`);
  };

  const handleShare = async (vid: VlogItem) => {
    soundService.playClick();
    const shareUrl = `${window.location.origin}/?vlog=${encodeURIComponent(vid.id)}`;
    let shared = false;
    try {
      if (navigator.share) {
        await navigator.share({
          title: vid.title,
          text: `Watch "${vid.title}" on JoyEarn!`,
          url: shareUrl,
        });
        shared = true;
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        shared = true;
      }
    } catch {}
    if (!shared) return;
    const nextShareCount = await incrementVlogShare(vid.id);
    if (typeof nextShareCount === 'number') {
      setShareCounts((prev) => ({ ...prev, [vid.id]: nextShareCount }));
    }
    showToast('Link ready to share.');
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
      const nextLikeState: Record<string, { liked: boolean; count: number }> = {};
      res.comments.forEach((c) => {
        nextLikeState[c.id] = {
          liked: Boolean(c.likedByMe),
          count: Math.max(0, Number(c.likeCount || 0)),
        };
      });
      setCommentLikesMap(nextLikeState);
      if (res.canView && !res.deniedMessage) {
        setFeedVideos((prev) =>
          prev.map((v) => (v.id === vid.id ? { ...v, commentCount: res.totalCount } : v))
        );
      }
    } finally {
      setLoadingComments(false);
    }
  };

  const handleSubmitComment = async () => {
    if (!commentVlog || submittingComment) return;
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'comment');
    if (!authCheck.ok || !authCheck.user) {
      setCommentError(
        authCheck.error || 'Please sign in to post a comment.'
      );
      return;
    }
    const activeUid = authCheck.user.uid;
    if (!commentInput.trim()) return;
    setSubmittingComment(true);
    setCommentError(null);
    try {
      const res = await addVlogComment({
        vlogId: commentVlog.id,
        uid: activeUid,
        authorName: currentUser?.displayName || authCheck.user.displayName || authCheck.user.email?.split('@')[0] || 'JoyEarn Creator',
        authorPhotoURL: currentUser?.photoURL || authCheck.user.photoURL || undefined,
        text: commentInput.trim(),
        parentId: replyParent?.id,
        vlogHint: commentVlog,
      });
      if (!res.success || !res.comment) {
        setCommentError(res.error || 'Could not post comment.');
        return;
      }
      setCommentsList((prev) => [res.comment!, ...prev]);
      setCommentLikesMap((prev) => ({
        ...prev,
        [res.comment!.id]: { liked: false, count: Math.max(0, Number(res.comment!.likeCount || 0)) },
      }));
      setCommentInput('');
      setReplyParent(null);
      if (typeof res.commentCount === 'number') {
        const confirmed = res.commentCount;
        setCommentsMeta((prev) => (prev ? { ...prev, totalCount: confirmed } : prev));
        setFeedVideos((prev) =>
          prev.map((v) => (v.id === commentVlog.id ? { ...v, commentCount: confirmed } : v))
        );
      }
      success();
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleLikeComment = async (c: ReelComment) => {
    if (!commentVlog) return;
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'like comments');
    if (!authCheck.ok || !authCheck.user) {
      showToast(authCheck.error || 'Please sign in to like comments.');
      return;
    }
    const res = await toggleCommentLike(commentVlog.id, c.id, authCheck.user.uid);
    if (res.error) {
      showToast(res.error);
      return;
    }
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
    if (!res.success) {
      setCommentError(res.error || 'Could not delete comment.');
      return;
    }
    setCommentsList((prev) => prev.filter((c) => c.id !== commentId));
    if (typeof res.commentCount === 'number') {
      const confirmed = res.commentCount;
      setCommentsMeta((prev) => (prev ? { ...prev, totalCount: confirmed } : prev));
      setFeedVideos((prev) =>
        prev.map((v) => (v.id === commentVlog.id ? { ...v, commentCount: confirmed } : v))
      );
    }
  };

  const handleReportVideo = async (vid: VlogItem, reason = 'inappropriate clothing or content') => {
    warning();
    await Promise.all([
      reportVlog(vid.id, reason as any, currentUser?.uid),
      submitUserSafetyReport({
        targetType: 'vlog',
        targetId: vid.id,
        targetUid: vid.uid,
        targetName: vid.creatorName,
        reporterUid: currentUser?.uid || 'guest',
        reason,
        details: `Reported video "${vid.title}" from Reels`,
      }),
    ]);
    hideVideoForUser(vid.id);
    setHiddenVideoIds(getHiddenVideoIds());
    setReportTargetVlog(null);
    setMoreOptionsVlog(null);
    showToast('Report submitted and video hidden. Thank you for keeping JoyEarn safe.');
  };

  const handleHideVideo = (vid: VlogItem) => {
    soundService.playClick();
    const nextHidden = hideVideoForUser(vid.id);
    setHiddenVideoIds(nextHidden);
    setMoreOptionsVlog(null);
    showToast('Hidden from your feed. We will show fewer reels like this.');
  };

  const handleRestrictCreator = async (vid: VlogItem) => {
    soundService.playClick();
    const updated = await toggleRestrictUser(currentUser?.uid, vid.uid, true);
    setSocialSettings((prev) => ({ ...prev, restrictedUids: updated }));
    setMoreOptionsVlog(null);
    showToast(`Restricted ${vid.creatorName}. Their reels and comments are hidden.`);
  };

  const handleBlockCreator = (vid: VlogItem) => {
    blockCreator(vid.uid);
    setFeedVideos((prev) => prev.filter((v) => v.uid !== vid.uid));
    setMoreOptionsVlog(null);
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
    <div className="relative w-full h-[calc(100dvh-56px)] sm:h-[calc(100dvh-58px)] [@media(max-height:480px)]:h-[calc(100dvh-46px)] bg-black text-white overflow-hidden select-none">
      {/* CLEAN SINGLE-ROW TIKTOK-STYLE REELS HEADER */}
      <header className="absolute top-0 inset-x-0 z-30 bg-gradient-to-b from-black/80 via-black/35 to-transparent pt-[env(safe-area-inset-top)] pointer-events-none">
        <div className="max-w-4xl mx-auto h-12 sm:h-14 [@media(max-height:480px)]:h-10 px-3 sm:px-5 flex items-center justify-between gap-2 pointer-events-auto">
          {/* Left: Compact Hub Menu, Optional Owner Console */}
          <div className="flex items-center gap-1.5 shrink-0">
            <motion.button
              type="button"
              whileTap={reducedMotion ? undefined : { scale: 0.94 }}
              onClick={() => {
                setCustomFeedOverride(null);
                setIsHubDrawerOpen((prev) => !prev);
              }}
              className="h-9 px-1.5 rounded-full hover:bg-white/10 flex items-center gap-1 transition-colors"
              aria-label="JoyEarn Entertainment Hub"
            >
              <img
                src="/icon.svg"
                alt="JoyEarn"
                className="w-6 h-6 rounded-md object-cover"
              />
              <ChevronDown
                className={`w-3.5 h-3.5 text-white/80 transition-transform duration-200 ${
                  isHubDrawerOpen ? 'rotate-180 text-pink-400' : ''
                }`}
              />
            </motion.button>

            {isOwnerLoggedIn && (
              <motion.button
                type="button"
                whileTap={reducedMotion ? undefined : { scale: 0.9 }}
                onClick={onOpenOwnerConsole}
                aria-label="Owner Admin Panel"
                className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center hover:bg-amber-500/30 transition-colors"
              >
                <Crown className="w-4 h-4" />
              </motion.button>
            )}
          </div>

          {/* Center: Pure Typography Feed Tabs (For You · Following · Explore) */}
          <nav
            aria-label="Reels Feeds"
            className="flex items-center justify-center gap-4 sm:gap-7 overflow-x-auto no-scrollbar"
          >
            {(
              [
                { id: 'for_you', label: 'For You' },
                { id: 'following', label: 'Following' },
                { id: 'explore', label: 'Explore' },
              ] as Array<{ id: EntertainmentTopTab; label: string }>
            ).map((tab) => {
              const isExploreActive =
                tab.id === 'explore' &&
                !customFeedOverride &&
                (topTab === 'explore' || topTab === 'funny' || topTab === 'trending');
              const active = (!customFeedOverride && topTab === tab.id) || isExploreActive;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    if (active && tab.id === 'for_you') {
                      void handleRefreshFeed();
                      return;
                    }
                    soundService.playClick();
                    setCustomFeedOverride(null);
                    setActiveSlideIndex(0);
                    setPausedByUser(!socialSettings.autoplayVideos);
                    setTopTab(tab.id);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-2 px-1 text-[14px] sm:text-[15px] whitespace-nowrap transition-colors tracking-tight ${
                    active
                      ? 'text-white font-extrabold drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]'
                      : 'text-white/65 hover:text-white/95 font-semibold drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {active &&
                    (effectiveReducedMotion ? (
                      <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-6 h-[3px] rounded-full bg-pink-500" />
                    ) : (
                      <motion.span
                        layoutId="entertainmentTopTabUnderline"
                        transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                        className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-6 h-[3px] rounded-full bg-pink-500 shadow-[0_0_8px_rgba(236,72,153,0.7)]"
                      />
                    ))}
                </button>
              );
            })}
          </nav>

          {/* Right: Clean Search & Profile/Settings */}
          <div className="flex items-center gap-1 shrink-0">
            <motion.button
              type="button"
              whileTap={effectiveReducedMotion ? undefined : { scale: 0.9 }}
              onClick={() => {
                soundService.playClick();
                setIsSearchOpen(true);
              }}
              aria-label="Search Videos & Creators"
              className="w-9 h-9 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors"
            >
              <Search className="w-5 h-5 text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]" />
            </motion.button>

            <motion.button
              type="button"
              whileTap={effectiveReducedMotion ? undefined : { scale: 0.9 }}
              onClick={() => {
                soundService.playClick();
                if (onOpenProfile) {
                  onOpenProfile();
                } else {
                  setIsHubDrawerOpen(true);
                }
              }}
              aria-label="Profile and Settings"
              className="w-9 h-9 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors relative"
            >
              {currentUser?.photoURL ? (
                <img
                  src={currentUser.photoURL}
                  alt={currentUser.displayName || 'Profile'}
                  className="w-7 h-7 rounded-full object-cover ring-1 ring-white/50"
                />
              ) : (
                <User className="w-5 h-5 text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]" />
              )}
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-pink-500 ring-2 ring-black" />
              )}
            </motion.button>
          </div>
        </div>

        {/* Active Custom Feed Indicator */}
        <AnimatePresence>
          {customFeedOverride && (
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="max-w-md mx-auto mt-1 flex items-center justify-between bg-black/75 backdrop-blur-md border border-pink-500/35 rounded-xl px-3 py-1 text-[11px] pointer-events-auto"
            >
              <span className="font-bold text-pink-200 truncate">
                Curated playlist ({customFeedOverride.length} reels)
              </span>
              <button
                type="button"
                onClick={() => {
                  setCustomFeedOverride(null);
                  setActiveSlideIndex(0);
                }}
                className="font-black text-white hover:text-pink-300 ml-2 shrink-0"
              >
                Back to For You
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Platform Announcement */}
        <AnimatePresence>
          {activeAnnouncement && (
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="max-w-lg mx-auto mt-1 flex items-center justify-between gap-2 bg-black/75 backdrop-blur-md border border-white/15 rounded-xl px-3 py-1 text-[11px] pointer-events-auto"
            >
              <div className="min-w-0 truncate">
                <span className="font-black text-pink-400 mr-1.5">{activeAnnouncement.badge || 'Notice'}:</span>
                <span className="text-slate-100">{activeAnnouncement.title} — {activeAnnouncement.message}</span>
              </div>
              <button
                type="button"
                onClick={() => setDismissedAnnouncementId(activeAnnouncement.id)}
                className="text-slate-400 hover:text-white shrink-0"
                aria-label="Dismiss announcement"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Collapsible JoyEarn Hub Drawer (1-tap access to Notifications, Wallet, Chest, Learn A-Z, Games, Vlogs, Invite, Sponsors) */}
      <AnimatePresence>
        {isHubDrawerOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="absolute top-14 left-3 right-3 max-w-lg mx-auto z-40 rounded-3xl bg-[#0d0d17]/95 backdrop-blur-xl border border-pink-500/35 p-4 shadow-2xl space-y-3"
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

            <div className="flex items-center justify-between text-[11px] pt-2 border-t border-white/10 gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  setIsHubDrawerOpen(false);
                  onOpenWallet();
                }}
                className="font-bold text-amber-300 flex items-center gap-1"
              >
                <Coins className="w-3.5 h-3.5" />
                <AnimatedNumber value={points} reducedMotion={effectiveReducedMotion} className="tabular-nums" /> JP
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsHubDrawerOpen(false);
                  onOpenNotifications();
                }}
                className="font-bold text-slate-200 flex items-center gap-1"
              >
                <Bell className="w-3.5 h-3.5 text-pink-400" /> Alerts
                {unreadNotificationsCount > 0 ? ` (${unreadNotificationsCount})` : ''}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsHubDrawerOpen(false);
                  onOpenLiveRooms();
                }}
                className="font-bold text-rose-400 flex items-center gap-1"
              >
                <Radio className="w-3.5 h-3.5" /> Live
              </button>
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setIsHubDrawerOpen(false);
                  setIsCreateSheetOpen(true);
                }}
                className="font-bold text-pink-300"
              >
                Upload
              </button>
              {onOpenActivityStats && (
                <button
                  type="button"
                  onClick={() => {
                    setIsHubDrawerOpen(false);
                    onOpenActivityStats();
                  }}
                  className="font-bold text-pink-300"
                >
                  Stats
                </button>
              )}
              {onOpenDemoTrade && (
                <button
                  type="button"
                  onClick={() => {
                    setIsHubDrawerOpen(false);
                    onOpenDemoTrade();
                  }}
                  className="font-bold text-fuchsia-300 flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" /> Trade Demo
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setIsHubDrawerOpen(false);
                  if (onOpenAdvertiserPortal) {
                    onOpenAdvertiserPortal();
                  } else {
                    onOpenSponsorPortal();
                  }
                }}
                className="font-bold text-emerald-300"
              >
                {onOpenAdvertiserPortal ? 'Advertise →' : 'Sponsors →'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BODY: EXPLORE HUB / FUNNY WORLD VS FULL-SCREEN VERTICAL VIDEO FEED */}
      {(topTab === 'explore' || topTab === 'funny') && !customFeedOverride ? (
        <div className="h-full overflow-y-auto pt-14 sm:pt-16 pb-20 max-w-5xl mx-auto">
          <div className="px-3 sm:px-5 pb-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setTopTab('trending');
                setActiveSlideIndex(0);
              }}
              className="px-3 py-1.5 rounded-full bg-pink-600 hover:bg-pink-500 text-xs font-extrabold text-white inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Play Trending Reels</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onOpenLiveRooms();
              }}
              className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-xs font-bold text-rose-200 inline-flex items-center gap-1"
            >
              <Radio className="w-3.5 h-3.5 text-rose-400" />
              <span>Live Rooms</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setIsSearchOpen(true);
              }}
              className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-xs font-bold text-white inline-flex items-center gap-1"
            >
              <Compass className="w-3.5 h-3.5 text-pink-400" />
              <span>Search Creators</span>
            </button>
            <button
              type="button"
              onClick={onOpenVlogsCatalog}
              className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-xs font-bold text-slate-200 inline-flex items-center gap-1"
            >
              <Video className="w-3.5 h-3.5" />
              <span>All Vlogs</span>
            </button>
          </div>
          <FunnyWorldSheet
            videos={playableFeedVideos}
            tasteProfile={tasteProfile}
            selectedFunnyCategory={selectedFunnyCategory}
            onSelectCategory={setSelectedFunnyCategory}
            onPlayVideo={handleSelectFunnyVideoToPlay}
            reducedMotion={effectiveReducedMotion}
          />
        </div>
      ) : feedSlots.length === 0 ? (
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
            {loadingFeed ? (
              <Loader2 className="w-8 h-8 text-pink-400 animate-spin" />
            ) : (
              <Video className="w-8 h-8 text-pink-400" />
            )}
          </motion.div>
          <div className="space-y-1">
            <h3 className="text-base font-black text-white">
              {topTab === 'following'
                ? 'No Creators Followed Yet'
                : loadingFeed
                ? 'Loading Reels...'
                : Object.keys(errorVideoIds).length > 0
                ? 'Unavailable Videos Filtered Out'
                : 'No Community Reels Yet'}
            </h3>
            <p className="text-xs text-slate-400 max-w-xs">
              {topTab === 'following'
                ? 'Follow creators in For You to build your personal feed.'
                : loadingFeed
                ? 'Checking for genuine community uploads.'
                : 'Be the first to share a real video or Reel with JoyEarn!'}
            </p>
          </div>
          {topTab === 'following' ? (
            <motion.button
              type="button"
              whileTap={reducedMotion ? undefined : { scale: 0.94 }}
              whileHover={reducedMotion ? undefined : { scale: 1.03 }}
              onClick={() => setTopTab('for_you')}
              className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-pink-600 to-purple-600 text-xs font-black text-white shadow-lg shadow-pink-600/25"
            >
              Explore For You
            </motion.button>
          ) : (
            !loadingFeed && (
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <motion.button
                  type="button"
                  whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                  onClick={() => onOpenCameraStudio()}
                  className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-pink-500/40 text-xs font-black text-white inline-flex items-center gap-1.5"
                >
                  <Camera className="w-3.5 h-3.5 text-pink-400" /> Record Reel
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                  onClick={() => {
                    setErrorVideoIds({});
                    setCustomFeedOverride(null);
                    setActiveSlideIndex(0);
                    void loadEntertainmentData();
                  }}
                  className="px-3.5 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-slate-200 inline-flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Refresh
                </motion.button>
              </div>
            )
          )}
        </motion.div>
      ) : (
        <div
          ref={scrollContainerRef}
          onTouchStart={(e) => {
            if (scrollContainerRef.current && scrollContainerRef.current.scrollTop <= 2) {
              touchPullStartYRef.current = e.touches[0]?.clientY ?? null;
            } else {
              touchPullStartYRef.current = null;
            }
          }}
          onTouchMove={(e) => {
            if (touchPullStartYRef.current === null) return;
            const curY = e.touches[0]?.clientY ?? touchPullStartYRef.current;
            const delta = curY - touchPullStartYRef.current;
            if (delta > 8 && scrollContainerRef.current && scrollContainerRef.current.scrollTop <= 2) {
              setPullOffsetPx(Math.min(72, Math.round(delta * 0.45)));
            } else {
              setPullOffsetPx(0);
            }
          }}
          onTouchEnd={() => {
            if (pullOffsetPx >= 48) {
              void handleRefreshFeed();
            }
            touchPullStartYRef.current = null;
            setPullOffsetPx(0);
          }}
          className="h-full w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar relative"
        >
          {pullOffsetPx > 12 && (
            <div
              className="pointer-events-none sticky top-20 z-30 flex justify-center"
              style={{ transform: `translateY(${Math.min(20, pullOffsetPx / 3)}px)` }}
            >
              <span className="px-3 py-1 rounded-full bg-black/80 border border-pink-500/40 text-[11px] font-bold text-pink-200 inline-flex items-center gap-1.5 shadow-lg">
                <RefreshCw className={`w-3 h-3 ${pullOffsetPx >= 48 ? 'animate-spin text-pink-400' : ''}`} />
                {pullOffsetPx >= 48 ? 'Release to refresh feed' : 'Pull down to refresh'}
              </span>
            </div>
          )}
          {feedSlots.map((slot, idx) => {
            if (slot.kind === 'sponsored') {
              const isSponsoredActive =
                idx === activeSlideIndex && isVerticalFeedActive && !anyOverlayOpen && !documentHidden;
              return (
                <section
                  key={slot.key}
                  data-slide-index={idx}
                  className="relative w-full h-full snap-start snap-always bg-black flex items-center justify-center overflow-hidden"
                >
                  <SponsoredReelSlide
                    campaign={slot.campaign}
                    isActive={isSponsoredActive}
                    isMuted={
                      !socialSettings.startWithSound ||
                      (autoplayFallbackMuted && !userGestureUnlockedRef.current)
                    }
                    onToggleMute={() => {
                      userGestureUnlockedRef.current = true;
                      setAutoplayFallbackMuted((prev) => !prev);
                    }}
                    viewerUid={currentUser?.uid}
                    onHideAd={(cid) => {
                      setHiddenAdIds((prev) => (prev.includes(cid) ? prev : [...prev, cid]));
                      showToast('Sponsored reel hidden.');
                    }}
                    onOpenAdvertiserPortal={onOpenAdvertiserPortal || onOpenSponsorPortal}
                  />
                </section>
              );
            }

            const vid = slot.item;
            const isActive = idx === activeSlideIndex;
            const candidateSrc = playableUrlMap[vid.id] || vid.videoUrl || '';
            const mediaSrc = isValidPlayableMediaUrl(candidateSrc) ? candidateSrc : '';
            const isLiked = likedIds.has(vid.id);
            const currentLikeCount = likeCounts[vid.id] ?? vid.likeCount ?? 0;
            const currentShareCount = shareCounts[vid.id] ?? vid.shareCount ?? 0;
            const isFollowing = followedCreators.includes(vid.uid);
            const progress = progressByVideo[vid.id] || { current: 0, duration: 0 };
            const pct = progress.duration > 0 ? Math.min(100, (progress.current / progress.duration) * 100) : 0;
            const audioTrackStatus = audioTrackMap[vid.id] || 'unknown';
            const isNearSlide = Math.abs(idx - activeSlideIndex) <= 2;
            const detectedOrientation = videoAspectMap[vid.id] || 'portrait';
            const resolvedFit =
              aspectFitOverride[vid.id] || (detectedOrientation === 'landscape' ? 'contain' : 'cover');
            const objectFitClass = resolvedFit === 'contain' ? 'object-contain' : 'object-cover';

            return (
              <section
                key={vid.id}
                data-slide-index={idx}
                className="relative w-full h-full snap-start snap-always bg-black flex items-center justify-center overflow-hidden"
              >
                {/* Centered TikTok Theater Stage Container */}
                <div
                  className={`relative w-full h-full mx-auto flex items-center justify-center ${
                    detectedOrientation === 'landscape' ? 'md:max-w-[780px]' : 'md:max-w-[480px]'
                  }`}
                >
                  {/* Video Stage (Adaptive Landscape Contain vs Portrait Cover) */}
                  <div
                    onClick={(e) => handleTapStage(e, vid)}
                    className="relative w-full h-full flex items-center justify-center cursor-pointer"
                  >
                    {(() => {
                      const postKind =
                        vid.mediaKind ||
                        (vid.videoType === 'carousel'
                          ? 'carousel'
                          : vid.videoType === 'photo'
                            ? 'photo'
                            : vid.videoType === 'audio'
                              ? 'audio'
                              : 'video');
                      const photoList =
                        Array.isArray(vid.photoUrls) && vid.photoUrls.length > 0
                          ? vid.photoUrls
                          : mediaSrc
                            ? [mediaSrc]
                            : vid.thumbnail
                              ? [vid.thumbnail]
                              : [];
                      const isMuted =
                        !socialSettings.startWithSound ||
                        (autoplayFallbackMuted && !userGestureUnlockedRef.current);

                      if (postKind === 'carousel' || postKind === 'photo') {
                        return <MediaPostCarousel photoUrls={photoList} alt={vid.title} />;
                      }

                      if (postKind === 'audio') {
                        return (
                          <VoicePostPlayer
                            audioUrl={vid.audioUrl || mediaSrc}
                            title={vid.title}
                            creatorName={vid.creatorName}
                            durationLabel={vid.audioDuration || vid.duration}
                            isActive={isActive}
                            isMuted={isMuted}
                          />
                        );
                      }

                      if (mediaSrc && isNearSlide) {
                        return (
                          <>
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
                              onLoadedMetadata={(e) => {
                                const vEl = e.currentTarget;
                                if (typeof vid.videoVolume === 'number') {
                                  vEl.volume = Math.max(0, Math.min(1, vid.videoVolume / 100));
                                }
                                if (vEl.videoWidth > 0 && vEl.videoHeight > 0) {
                                  const orientation: 'landscape' | 'portrait' =
                                    vEl.videoWidth > vEl.videoHeight * 1.08 ? 'landscape' : 'portrait';
                                  setVideoAspectMap((prev) =>
                                    prev[vid.id] === orientation ? prev : { ...prev, [vid.id]: orientation }
                                  );
                                }
                              }}
                              onLoadedData={(e) => {
                                setBufferingIds((prev) => ({ ...prev, [vid.id]: false }));
                                inspectAudioTrack(vid.id, e.currentTarget);
                              }}
                              onCanPlay={() =>
                                setBufferingIds((prev) => ({ ...prev, [vid.id]: false }))
                              }
                              onPlaying={(e) => {
                                setBufferingIds((prev) => ({ ...prev, [vid.id]: false }));
                                inspectAudioTrack(vid.id, e.currentTarget);
                              }}
                              onWaiting={() =>
                                setBufferingIds((prev) => ({ ...prev, [vid.id]: true }))
                              }
                              onError={() => {
                                setBufferingIds((prev) => ({ ...prev, [vid.id]: false }));
                                setErrorVideoIds((prev) => ({ ...prev, [vid.id]: true }));
                              }}
                              onTimeUpdate={(e) => handleTimeUpdate(vid, e.currentTarget)}
                              className={`w-full h-full ${objectFitClass} transition-all`}
                            />
                            {vid.audioUrl && isActive && !pausedByUser && (
                              <audio
                                src={vid.audioUrl}
                                autoPlay
                                loop
                                muted={isMuted}
                                ref={(el) => {
                                  if (el && typeof vid.voiceVolume === 'number') {
                                    el.volume = Math.max(0, Math.min(1, vid.voiceVolume / 100));
                                  }
                                }}
                                className="hidden"
                              />
                            )}
                          </>
                        );
                      }

                      return (
                        <img
                          src={vid.thumbnail}
                          alt={vid.title}
                          className={`w-full h-full ${objectFitClass} opacity-85`}
                        />
                      );
                    })()}

                    {/* Clean Edge Scrims for Legibility */}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/35" />

                    {/* Accessible Captions Overlay when enabled */}
                    {socialSettings.captionsEnabled && vid.captionsText && (
                      <div className="pointer-events-none absolute bottom-32 left-4 right-16 z-20 flex justify-center">
                        <span className="px-3 py-1.5 rounded-xl bg-black/80 text-xs font-semibold text-white text-center shadow-lg max-w-sm inline-flex items-center gap-1.5">
                          <Captions className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                          <span>{vid.captionsText}</span>
                        </span>
                      </div>
                    )}

                    {/* Buffering Spinner */}
                    <AnimatePresence>
                      {isActive && bufferingIds[vid.id] && !errorVideoIds[vid.id] && (
                        <motion.div
                          initial={reducedMotion ? false : { opacity: 0, scale: 0.85 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={reducedMotion ? undefined : { opacity: 0, scale: 0.85 }}
                          className="pointer-events-none absolute inset-0 flex items-center justify-center"
                        >
                          <div className="w-12 h-12 rounded-full bg-black/55 backdrop-blur-md flex items-center justify-center">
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
                          className="px-4 py-2 rounded-xl bg-pink-600 text-xs font-extrabold inline-flex items-center gap-1.5"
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
                          <div className="w-16 h-16 rounded-full bg-black/45 backdrop-blur-xs flex items-center justify-center shadow-2xl">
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

                  {/* CLEAN RIGHT ACTION RAIL (Creator + Like + Comment + Share + More + Disc) */}
                  <motion.div
                    initial={false}
                    animate={
                      reducedMotion
                        ? undefined
                        : isActive
                        ? { opacity: 1, x: 0 }
                        : { opacity: 0.65, x: 8 }
                    }
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className="absolute right-2.5 bottom-5 [@media(max-height:480px)]:bottom-2.5 z-20 flex flex-col items-center gap-3.5 [@media(max-height:480px)]:gap-1"
                  >
                    {/* Creator Avatar + Follow */}
                    <div className="relative mb-1 [@media(max-height:480px)]:mb-0">
                      <motion.button
                        type="button"
                        whileTap={reducedMotion ? undefined : { scale: 0.9 }}
                        onClick={() => onOpenCreatorProfile(vid.uid, vid.creatorName, vid.creatorPhotoURL)}
                        aria-label={`Open ${vid.creatorName} channel`}
                        className="w-11 h-11 [@media(max-height:480px)]:w-9 [@media(max-height:480px)]:h-9 rounded-full ring-2 ring-white overflow-hidden shadow-lg block bg-slate-900"
                      >
                        {vid.creatorPhotoURL ? (
                          <img
                            src={vid.creatorPhotoURL}
                            alt={vid.creatorName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-slate-900 flex items-center justify-center font-black text-sm text-white">
                            {(vid.creatorName || 'J').charAt(0).toUpperCase()}
                          </div>
                        )}
                      </motion.button>
                      {currentUser?.uid !== vid.uid && (
                        <motion.button
                          type="button"
                          whileTap={reducedMotion ? undefined : { scale: 0.8 }}
                          onClick={() => handleFollow(vid)}
                          aria-label={isFollowing ? 'Unfollow Creator' : 'Follow Creator'}
                          className={`-mt-2.5 mx-auto w-5 h-5 rounded-full flex items-center justify-center shadow-md transition-colors ${
                            isFollowing ? 'bg-emerald-500 text-white' : 'bg-pink-500 text-white'
                          }`}
                        >
                          {isFollowing ? (
                            <Check className="w-3 h-3 stroke-[3]" />
                          ) : (
                            <Plus className="w-3 h-3 stroke-[3]" />
                          )}
                        </motion.button>
                      )}
                    </div>

                    {/* Like */}
                    <motion.button
                      type="button"
                      whileTap={reducedMotion ? undefined : { scale: 0.85 }}
                      onClick={() => handleToggleLike(vid)}
                      aria-label="Like Video"
                      className="flex flex-col items-center gap-0.5 min-w-[44px] min-h-[44px] [@media(max-height:480px)]:min-h-[34px] justify-center"
                    >
                      <motion.div
                        animate={
                          isLiked && !reducedMotion
                            ? { scale: [1, 1.28, 0.94, 1.08, 1] }
                            : { scale: 1 }
                        }
                        transition={{ duration: 0.35 }}
                      >
                        <Heart
                          className={`w-7 h-7 [@media(max-height:480px)]:w-5 [@media(max-height:480px)]:h-5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)] transition-colors ${
                            isLiked ? 'text-pink-500 fill-pink-500' : 'text-white fill-white/10'
                          }`}
                        />
                      </motion.div>
                      <AnimatedNumber
                        value={currentLikeCount}
                        reducedMotion={reducedMotion}
                        durationMs={260}
                        className="text-[11px] font-bold text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] tabular-nums"
                      />
                    </motion.button>

                    {/* Comments */}
                    <motion.button
                      type="button"
                      whileTap={reducedMotion ? undefined : { scale: 0.88 }}
                      onClick={() => openCommentsFor(vid)}
                      aria-label="Comments"
                      className="flex flex-col items-center gap-0.5 min-w-[44px] min-h-[44px] [@media(max-height:480px)]:min-h-[34px] justify-center"
                    >
                      <MessageCircle className="w-7 h-7 [@media(max-height:480px)]:w-5 [@media(max-height:480px)]:h-5 text-white fill-white/10 drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]" />
                      <span className="text-[11px] font-bold text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] tabular-nums">
                        {vid.commentCount || 0}
                      </span>
                    </motion.button>

                    {/* Share */}
                    <motion.button
                      type="button"
                      whileTap={reducedMotion ? undefined : { scale: 0.88 }}
                      onClick={() => handleShare(vid)}
                      aria-label="Share Video"
                      className="flex flex-col items-center gap-0.5 min-w-[44px] min-h-[44px] [@media(max-height:480px)]:min-h-[34px] justify-center"
                    >
                      <Share2 className="w-6 h-6 [@media(max-height:480px)]:w-5 [@media(max-height:480px)]:h-5 text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]" />
                      <span className="text-[11px] font-bold text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] tabular-nums">
                        {currentShareCount > 0 ? currentShareCount : 'Share'}
                      </span>
                    </motion.button>

                    {/* More Options (··· — houses Save, Gift, Fit/Fill, Fullscreen, Hide, Report, Restrict, Block) */}
                    <motion.button
                      type="button"
                      whileTap={effectiveReducedMotion ? undefined : { scale: 0.88 }}
                      onClick={() => {
                        soundService.playClick();
                        setMoreOptionsVlog(vid);
                      }}
                      aria-label="More Video Options"
                      className="flex flex-col items-center justify-center min-w-[44px] min-h-[38px] [@media(max-height:480px)]:min-h-[30px]"
                    >
                      <MoreHorizontal className="w-6 h-6 [@media(max-height:480px)]:w-5 [@media(max-height:480px)]:h-5 text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]" />
                    </motion.button>

                    {/* Compact Spinning Audio / Vinyl Disc */}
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
                      className="hidden [@media(min-height:481px)]:flex w-9 h-9 rounded-full bg-gradient-to-tr from-slate-900 via-zinc-800 to-slate-950 ring-2 ring-white/25 items-center justify-center shadow-lg"
                      aria-hidden="true"
                    >
                      <Disc3 className="w-4 h-4 text-pink-400" />
                    </motion.div>
                  </motion.div>

                  {/* CLEAN BOTTOM-LEFT METADATA (Handle, Caption, Hashtags, Sound Label) */}
                  <motion.div
                    initial={false}
                    animate={
                      reducedMotion
                        ? undefined
                        : isActive
                        ? { opacity: 1, y: 0 }
                        : { opacity: 0.65, y: 6 }
                    }
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className="absolute left-3.5 right-16 bottom-3.5 [@media(max-height:480px)]:bottom-2.5 [@media(max-height:480px)]:max-w-[62%] z-20 space-y-1 [@media(max-height:480px)]:space-y-0.5"
                  >
                    {/* Creator Handle & Conditional Verified Badge */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenCreatorProfile(vid.uid, vid.creatorName, vid.creatorPhotoURL)}
                        className="text-[15px] font-extrabold text-white hover:text-pink-300 transition-colors inline-flex items-center gap-1 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]"
                      >
                        <span>@{vid.creatorName.replace(/\s+/g, '').toLowerCase()}</span>
                        {((vid as any).verifiedCreator || (vid as any).verifiedAdPartner) && (
                          <BadgeCheck className="w-4 h-4 text-pink-400 shrink-0" aria-label="Verified Creator" />
                        )}
                      </button>
                    </div>

                    {/* Title & Expandable Description */}
                    {(() => {
                      const visibleTitle = getVisibleDisplayText(vid.title);
                      const visibleDesc = getVisibleDisplayText(vid.description);
                      const showDesc =
                        Boolean(visibleDesc) &&
                        visibleDesc.trim().toLowerCase() !== visibleTitle.trim().toLowerCase() &&
                        Boolean(expandedDescIds[vid.id]);
                      if (!visibleTitle && !showDesc) return null;
                      return (
                        <div
                          onClick={() =>
                            setExpandedDescIds((prev) => ({ ...prev, [vid.id]: !prev[vid.id] }))
                          }
                          className="cursor-pointer"
                        >
                          <p className="text-[13px] font-medium text-white/95 leading-snug drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] line-clamp-2 [@media(max-height:480px)]:line-clamp-1">
                            {visibleTitle}
                            {showDesc ? (visibleTitle ? ` — ${visibleDesc}` : visibleDesc) : ''}
                          </p>
                        </div>
                      );
                    })()}

                    {/* Clean Inline Hashtags */}
                    {Array.isArray(vid.hashtags) && vid.hashtags.length > 0 && (
                      <div className="flex flex-wrap gap-x-2 gap-y-0.5 [@media(max-height:480px)]:hidden">
                        {vid.hashtags.slice(0, 4).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => setIsSearchOpen(true)}
                            className="text-[12px] font-bold text-white/90 hover:text-pink-300 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]"
                          >
                            {tag.startsWith('#') ? tag : `#${tag}`}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Audio Track (only when genuinely provided by the creator) */}
                    {vid.audioTrack && vid.audioTrack.trim().length > 0 && (
                      <div className="flex items-center gap-1.5 text-[12px] font-medium text-white/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                        <Music2 className="w-3.5 h-3.5 text-white shrink-0" />
                        <div className="flex items-end gap-[2px] h-3 shrink-0" aria-hidden="true">
                          {[0, 1, 2].map((barIdx) => (
                            <motion.span
                              key={barIdx}
                              className="w-[2px] h-2.5 rounded-full bg-pink-400 origin-bottom"
                              animate={
                                isActive && !pausedByUser && !reducedMotion && audioTrackStatus !== 'silent'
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
                                isActive && !pausedByUser && !reducedMotion && audioTrackStatus !== 'silent'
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
                        <span className="truncate">{vid.audioTrack.trim()}</span>
                      </div>
                    )}
                  </motion.div>

                  {/* Thin TikTok-Style Bottom Video Progress Scrubber */}
                  <div className="absolute bottom-0 inset-x-0 z-20 h-3 flex items-end group">
                    <div className="w-full h-[2.5px] group-hover:h-1 bg-white/20 overflow-hidden transition-all">
                      <div
                        className="h-full bg-gradient-to-r from-pink-500 to-rose-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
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
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>
                </div>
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
                    Open the live camera to record fresh clips.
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

              <div className="grid grid-cols-1 gap-3">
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
                    <p className="text-sm font-black">Record Video</p>
                    <p className="text-[11px] text-pink-100">Open camera &amp; record</p>
                  </div>
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dedicated Gallery File Picker for Reels (strictly Gallery, never intercepts Record Video) */}
      <input
        ref={reelsGalleryInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm,video/3gpp,video/x-matroska,image/*,video/*"
        className="hidden"
        onChange={(e) => {
          const inputEl = e.currentTarget || e.target;
          const files = inputEl.files ? Array.from(inputEl.files) : [];
          inputEl.value = '';
          const file = files[0];
          if (!file) return;
          onOpenGalleryUpload(file);
        }}
      />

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
        videos={playableFeedVideos}
        followedCreators={followedCreators}
        onToggleFollow={(targetUid) => {
          void ensureAuthenticatedFirebaseUser(currentUser?.uid, 'follow creators').then((authCheck) => {
            if (!authCheck.ok || !authCheck.user) {
              showToast(authCheck.error || 'Unable to update follow status right now.');
              return;
            }
            const res = toggleFollowCreator(targetUid, authCheck.user.uid);
            setFollowedCreators(res.creators);
          });
        }}
        onSelectVideo={(vid) => handleSelectFunnyVideoToPlay(vid, playableFeedVideos)}
        onOpenCreator={onOpenCreatorProfile}
      />

      {loadingFeed && displayedSlides.length === 0 && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-black/70 text-xs text-slate-300">
          Refreshing feed...
        </div>
      )}

      {/* MORE OPTIONS BOTTOM SHEET (Save, Cheer Gift, Fit/Fill, Fullscreen, Refresh, Hide, Report, Restrict, Block) */}
      <AnimatePresence>
        {moreOptionsVlog && (
          <motion.div
            initial={effectiveReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={effectiveReducedMotion ? undefined : { opacity: 0 }}
            onClick={() => setMoreOptionsVlog(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end justify-center p-4"
          >
            <motion.div
              initial={effectiveReducedMotion ? false : { y: '100%' }}
              animate={{ y: 0 }}
              exit={effectiveReducedMotion ? undefined : { y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[82dvh] overflow-y-auto rounded-3xl bg-[#10101c] border border-white/15 p-5 space-y-2 text-left"
            >
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <div className="min-w-0">
                  <h3 className="text-sm font-black text-white truncate">{moreOptionsVlog.title}</h3>
                  <p className="text-[11px] text-slate-400 truncate">by {moreOptionsVlog.creatorName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setMoreOptionsVlog(null)}
                  className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white"
                  aria-label="Close options"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  handleBookmark(moreOptionsVlog);
                  setMoreOptionsVlog(null);
                }}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 text-xs font-bold text-white flex items-center gap-2.5"
              >
                <Bookmark className="w-4 h-4 text-amber-300" />
                <span>
                  {bookmarkedIds.includes(moreOptionsVlog.id) ? 'Remove from Saved' : 'Save to Favorites'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMoreOptionsVlog(null);
                  setIsGiftPickerOpen(true);
                }}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 text-xs font-bold text-pink-200 flex items-center gap-2.5"
              >
                <Gift className="w-4 h-4 text-pink-400" />
                <span>Send Cheer Gift</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const currentFit =
                    aspectFitOverride[moreOptionsVlog.id] ||
                    ((videoAspectMap[moreOptionsVlog.id] || 'portrait') === 'landscape' ? 'contain' : 'cover');
                  setAspectFitOverride((prev) => ({
                    ...prev,
                    [moreOptionsVlog.id]: currentFit === 'contain' ? 'cover' : 'contain',
                  }));
                  setMoreOptionsVlog(null);
                }}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 text-xs font-bold text-white flex items-center gap-2.5"
              >
                <SlidersHorizontal className="w-4 h-4 text-purple-300" />
                <span>
                  Frame Mode:{' '}
                  {(aspectFitOverride[moreOptionsVlog.id] ||
                    ((videoAspectMap[moreOptionsVlog.id] || 'portrait') === 'landscape' ? 'contain' : 'cover')) ===
                  'contain'
                    ? 'Switch to Fullscreen Fill'
                    : 'Fit Full Frame'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const el = videoElementsRef.current[moreOptionsVlog.id];
                  if (el && el.requestFullscreen) {
                    el.requestFullscreen().catch(() => {});
                  }
                  setMoreOptionsVlog(null);
                }}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 text-xs font-bold text-white flex items-center gap-2.5"
              >
                <Maximize className="w-4 h-4 text-slate-300" />
                <span>Fullscreen Video</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMoreOptionsVlog(null);
                  void handleRefreshFeed();
                }}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 text-xs font-bold text-white flex items-center gap-2.5"
              >
                <RefreshCw className="w-4 h-4 text-emerald-300" />
                <span>Refresh Reels Feed</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  void handleShare(moreOptionsVlog);
                  setMoreOptionsVlog(null);
                }}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 text-xs font-bold text-white flex items-center gap-2.5"
              >
                <Share2 className="w-4 h-4 text-sky-300" />
                <span>Copy Link &amp; Share</span>
              </button>

              <button
                type="button"
                onClick={() => handleHideVideo(moreOptionsVlog)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-200 flex items-center gap-2.5"
              >
                <EyeOff className="w-4 h-4 text-slate-300" />
                <span>Not Interested / Hide Video</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const target = moreOptionsVlog;
                  setMoreOptionsVlog(null);
                  setReportTargetVlog(target);
                }}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 text-xs font-bold text-amber-200 flex items-center gap-2.5"
              >
                <Flag className="w-4 h-4 text-amber-400" />
                <span>Report Video</span>
              </button>

              {currentUser?.uid !== moreOptionsVlog.uid && (
                <>
                  <button
                    type="button"
                    onClick={() => void handleRestrictCreator(moreOptionsVlog)}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-200 flex items-center gap-2.5"
                  >
                    <ShieldAlert className="w-4 h-4 text-purple-300" />
                    <span>Restrict Creator ({moreOptionsVlog.creatorName})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBlockCreator(moreOptionsVlog)}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-rose-500/15 hover:bg-rose-500/25 text-xs font-bold text-rose-300 flex items-center gap-2.5"
                  >
                    <Lock className="w-4 h-4 text-rose-400" />
                    <span>Block Creator</span>
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* REPORT VIDEO SAFETY REASON MODAL */}
      <AnimatePresence>
        {reportTargetVlog && (
          <motion.div
            initial={effectiveReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={effectiveReducedMotion ? undefined : { opacity: 0 }}
            onClick={() => setReportTargetVlog(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-end sm:items-center justify-center p-4"
          >
            <motion.div
              initial={effectiveReducedMotion ? false : { y: 24, opacity: 0.9 }}
              animate={{ y: 0, opacity: 1 }}
              exit={effectiveReducedMotion ? undefined : { y: 24, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-[#10101c] border border-amber-500/35 p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                  <Flag className="w-4 h-4 text-amber-400" />
                  <span>Report Video for Family Safety</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setReportTargetVlog(null)}
                  className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-1.5">
                {[
                  'Inappropriate or not family-friendly',
                  'Spam, scam, or misleading information',
                  'Harassment, bullying, or hate speech',
                  'Copyright or unauthorized re-upload',
                  'Other safety concern',
                ].map((r) => (
                  <label
                    key={r}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs cursor-pointer ${
                      reportReasonChoice === r
                        ? 'border-pink-500 bg-pink-600/20 text-white'
                        : 'border-white/10 bg-white/5 text-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="reel-report-reason"
                      checked={reportReasonChoice === r}
                      onChange={() => setReportReasonChoice(r)}
                      className="accent-pink-500"
                    />
                    <span>{r}</span>
                  </label>
                ))}
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setReportTargetVlog(null)}
                  className="flex-1 py-2.5 rounded-xl bg-white/10 text-xs font-bold text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void handleReportVideo(reportTargetVlog, reportReasonChoice)}
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-black text-white"
                >
                  Submit Report &amp; Hide
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

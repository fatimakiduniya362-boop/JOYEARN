import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Heart,
  MessageCircle,
  Bookmark,
  Share2,
  Play,
  Pause,
  ChevronUp,
  ChevronDown,
  Flag,
  Ban,
  Camera,
  Plus,
  Send,
  X,
  CheckCircle2,
  Sparkles,
  Music2,
  ExternalLink,
  Lock,
  Globe,
  Trash2,
  Loader2,
} from 'lucide-react';
import { AppUser } from '../types';
import { ensureAuthenticatedFirebaseUser } from '../services/googleAuth';
import {
  VlogItem,
  ReelComment,
  VlogCommentsFetchResult,
  getPlayableVlogUrl,
  filterValidFeedVideos,
  getVisibleDisplayText,
  isValidPlayableMediaUrl,
  detectVideoHasAudio,
  hasAudioGestureUnlocked,
  markAudioGestureUnlocked,
  toggleVlogLike,
  fetchVlogLikeCounts,
  getSavedReelIds,
  toggleReelSave,
  syncSavedItemsFromServer,
  toggleSavedItemOnServer,
  getVlogComments,
  addVlogComment,
  deleteVlogComment,
  reportVlogComment,
  updateVlogCommentPrivacy,
  getReelsRewardedToday,
  recordReelWatchReward,
  getFollowedCreators,
  toggleFollowCreator,
  MAX_DAILY_REEL_WATCH_REWARDS,
  REEL_WATCH_BONUS_POINTS,
} from '../services/vlogService';
import { soundService } from '../services/soundService';
import { useHaptics } from '../hooks/useHaptics';
import {
  getDataSaverPreferences,
  getNetworkProfile,
  resolveVideoPlaybackPolicy,
  buildYouTubeEmbedUrl,
} from '../services/dataSaverService';
import { DirectAdCampaign, ReelsFeedSlotItem } from '../../shared/adPlatformTypes';
import {
  buildReelsFeedWithSponsoredSlots,
  loadActiveDirectCampaigns,
  syncFrequencyConfigFromServer,
} from '../services/adEngineService';
import { SponsoredReelSlide } from './SponsoredReelSlide';
import { trackVideoViewStart } from '../services/videoAnalyticsService';

interface ReelsViewerProps {
  reels: VlogItem[];
  currentUser: AppUser | null;
  seniorMode?: boolean;
  initialReelId?: string | null;
  hasAdFree?: boolean;
  onReportVlog: (vlog: VlogItem) => void;
  onBlockCreator: (uid: string, creatorName: string) => void;
  onCreateReel: () => void;
  onOpenCamera?: () => void;
  onOpenAuth?: () => void;
  onOpenAdvertiserPortal?: () => void;
  onEarnPoints?: (points: number, reason: string) => void;
}

export const ReelsViewer: React.FC<ReelsViewerProps> = ({
  reels,
  currentUser,
  seniorMode = false,
  initialReelId = null,
  hasAdFree = false,
  onReportVlog,
  onBlockCreator,
  onCreateReel,
  onOpenCamera,
  onOpenAuth,
  onOpenAdvertiserPortal,
  onEarnPoints,
}) => {
  const { light, success, warning } = useHaptics();
  const uid = currentUser?.uid || null;

  const [reelFilter, setReelFilter] = useState<'all' | 'saved'>('all');
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [directCampaigns, setDirectCampaigns] = useState<DirectAdCampaign[]>([]);
  const [hiddenAdIds, setHiddenAdIds] = useState<string[]>([]);
  const [autoplayFallbackMuted, setAutoplayFallbackMuted] = useState<boolean>(false);
  const [pausedMap, setPausedMap] = useState<Record<string, boolean>>({});
  const [expandedDescMap, setExpandedDescMap] = useState<Record<string, boolean>>({});
  const [nativeUrlMap, setNativeUrlMap] = useState<Record<string, string>>({});
  const [videoProgressMap, setVideoProgressMap] = useState<Record<string, { current: number; duration: number }>>({});
  const [failedEmbedMap, setFailedEmbedMap] = useState<Record<string, boolean>>({});
  const [errorReelIds, setErrorReelIds] = useState<Record<string, boolean>>({});
  const [documentHidden, setDocumentHidden] = useState<boolean>(
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false
  );

  // Persistent engagement states
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({});
  const [savedIds, setSavedIds] = useState<string[]>(() => getSavedReelIds(uid));
  const [rewardedTodayIds, setRewardedTodayIds] = useState<string[]>(() => getReelsRewardedToday(uid));
  const [followedCreators, setFollowedCreators] = useState<string[]>(() => getFollowedCreators(uid));

  // Comments bottom sheet state (Firestore-backed with user-controlled privacy)
  const [commentReel, setCommentReel] = useState<VlogItem | null>(null);
  const [commentsList, setCommentsList] = useState<ReelComment[]>([]);
  const [commentsMeta, setCommentsMeta] = useState<VlogCommentsFetchResult | null>(null);
  const [loadingComments, setLoadingComments] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [updatingCommentPrivacy, setUpdatingCommentPrivacy] = useState(false);
  const [commentCountMap, setCommentCountMap] = useState<Record<string, number>>({});
  const [commentPrivacyMap, setCommentPrivacyMap] = useState<Record<string, 'public' | 'private'>>({});
  const [commentInput, setCommentInput] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);

  // Micro-feedback overlays
  const [doubleTapHeartId, setDoubleTapHeartId] = useState<string | null>(null);
  const [tapPlayFeedbackId, setTapPlayFeedbackId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [watchSecondsOnActive, setWatchSecondsOnActive] = useState<number>(0);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const lastTapRef = useRef<{ id: string; time: number } | null>(null);
  const likingIdsRef = useRef<Set<string>>(new Set());
  const audioTrackMapRef = useRef<Record<string, 'has_audio' | 'silent'>>({});
  const userGestureUnlockedRef = useRef<boolean>(hasAudioGestureUnlocked());

  // Sync user engagement states when account changes
  useEffect(() => {
    let active = true;
    const localSaved = getSavedReelIds(uid);
    setLikedIds([]);
    setSavedIds(localSaved);
    setRewardedTodayIds(getReelsRewardedToday(uid));
    setFollowedCreators(getFollowedCreators(uid));

    if (uid && uid !== 'guest') {
      void syncSavedItemsFromServer('saved', uid, localSaved).then((synced) => {
        if (active) setSavedIds(synced);
      });
    }
    return () => {
      active = false;
    };
  }, [uid]);

  // Seed initial like counts, comment counts, and privacy map from real post payload
  useEffect(() => {
    const nextCounts: Record<string, number> = {};
    const nextCommentCounts: Record<string, number> = {};
    const nextPrivacy: Record<string, 'public' | 'private'> = {};
    reels.forEach((r) => {
      nextCounts[r.id] = Math.max(0, Number(r.likeCount || 0));
      nextCommentCounts[r.id] = Math.max(0, Number(r.commentCount || 0));
      nextPrivacy[r.id] = r.commentPrivacy === 'private' ? 'private' : 'public';
    });
    setLikeCounts(nextCounts);
    setCommentCountMap((prev) => ({ ...nextCommentCounts, ...prev }));
    setCommentPrivacyMap((prev) => ({ ...nextPrivacy, ...prev }));
  }, [reels]);

  useEffect(() => {
    let active = true;
    void Promise.all([loadActiveDirectCampaigns(), syncFrequencyConfigFromServer()]).then(([campaigns]) => {
      if (active) setDirectCampaigns(campaigns);
    });
    return () => {
      active = false;
    };
  }, []);

  const visibleReels = useMemo(() => {
    const valid = filterValidFeedVideos(reels, {
      requireDirectStream: false,
      failedIds: errorReelIds,
    });
    if (reelFilter === 'saved') {
      return valid.filter((r) => savedIds.includes(r.id));
    }
    return valid;
  }, [reels, reelFilter, savedIds, errorReelIds]);

  const reelSlots = useMemo<ReelsFeedSlotItem<VlogItem>[]>(() => {
    if (reelFilter === 'saved') {
      return visibleReels.map((item, organicIndex) => ({
        kind: 'organic' as const,
        key: `org_${item.id}`,
        item,
        organicIndex,
      }));
    }
    const visibleCampaigns = directCampaigns.filter((c) => !hiddenAdIds.includes(c.id));
    return buildReelsFeedWithSponsoredSlots(visibleReels, visibleCampaigns, {
      userEmail: currentUser?.email,
      hasAdFree,
      userLanguage: seniorMode ? 'Urdu' : 'both',
    });
  }, [visibleReels, reelFilter, directCampaigns, hiddenAdIds, currentUser?.email, hasAdFree, seniorMode]);

  // Clamp active index when filter changes or sponsored slot is hidden
  useEffect(() => {
    if (reelSlots.length > 0 && activeIndex >= reelSlots.length) {
      setActiveIndex(Math.max(0, reelSlots.length - 1));
    }
  }, [reelSlots.length, activeIndex]);

  // Jump to initialReelId if passed from Feed
  useEffect(() => {
    if (!initialReelId || reelSlots.length === 0) return;
    const idx = reelSlots.findIndex((s) => s.kind === 'organic' && s.item.id === initialReelId);
    if (idx >= 0) {
      setActiveIndex(idx);
      setTimeout(() => {
        slideRefs.current[idx]?.scrollIntoView({ behavior: 'instant' as ScrollBehavior });
      }, 40);
    }
  }, [initialReelId, reelSlots]);

  const activeSlot = reelSlots[activeIndex] || null;
  const activeReel = activeSlot?.kind === 'organic' ? activeSlot.item : null;

  // Resolve native playable URL for active + adjacent organic reels
  useEffect(() => {
    const indices = [activeIndex - 1, activeIndex, activeIndex + 1].filter(
      (i) => i >= 0 && i < reelSlots.length
    );
    indices.forEach((i) => {
      const slot = reelSlots[i];
      if (!slot || slot.kind !== 'organic') return;
      const reel = slot.item;
      const isNative =
        reel.videoType === 'upload' ||
        reel.videoType === 'recorded' ||
        Boolean(reel.nativeMediaId) ||
        !reel.videoId;

      if (isNative && !nativeUrlMap[reel.id]) {
        if (isValidPlayableMediaUrl(reel.videoUrl)) {
          setNativeUrlMap((prev) => ({ ...prev, [reel.id]: reel.videoUrl!.trim() }));
          return;
        }
        getPlayableVlogUrl(reel).then((url) => {
          if (isValidPlayableMediaUrl(url)) {
            setNativeUrlMap((prev) => (prev[reel.id] ? prev : { ...prev, [reel.id]: url }));
          } else if (!reel.videoId) {
            setErrorReelIds((prev) => ({ ...prev, [reel.id]: true }));
          }
        });
      }
    });
  }, [activeIndex, reelSlots, nativeUrlMap]);

  // Observe visible reel slide cleanly on vertical snap scroll
  useEffect(() => {
    const root = containerRef.current;
    if (!root || reelSlots.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.65) {
            const idxAttr = entry.target.getAttribute('data-reel-index');
            if (idxAttr !== null) {
              const idx = parseInt(idxAttr, 10);
              if (!Number.isNaN(idx)) {
                setActiveIndex(idx);
              }
            }
          }
        });
      },
      { root, threshold: 0.65 }
    );

    slideRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [reelSlots]);

  // Autoplay / pause organic native video elements based on activeIndex, background visibility & pausedMap
  useEffect(() => {
    reelSlots.forEach((slot, idx) => {
      if (slot.kind !== 'organic') return;
      const reel = slot.item;
      const vid = videoRefs.current[reel.id];
      if (!vid) return;
      const shouldPlay = idx === activeIndex && !pausedMap[reel.id] && !commentReel && !documentHidden;
      if (shouldPlay) {
        if (hasAudioGestureUnlocked()) {
          userGestureUnlockedRef.current = true;
        }
        const shouldMuteNow = autoplayFallbackMuted && !userGestureUnlockedRef.current;
        vid.muted = shouldMuteNow;
        vid.volume = 1;
        vid.play().catch(() => {
          // Temporary autoplay policy fallback until next tap/gesture unlocks audio
          if (!vid.muted) {
            vid.muted = true;
            setAutoplayFallbackMuted(true);
            vid.play().catch(() => {});
          }
        });
      } else {
        try {
          vid.muted = true;
          if (!vid.paused) vid.pause();
        } catch {}
      }
    });
  }, [activeIndex, pausedMap, autoplayFallbackMuted, reelSlots, commentReel, documentHidden]);

  useEffect(() => {
    const onVisChange = () => {
      const hidden = document.visibilityState === 'hidden';
      setDocumentHidden(hidden);
      if (hidden) {
        Object.values(videoRefs.current).forEach((vid) => {
          if (vid) {
            try {
              vid.muted = true;
              if (!vid.paused) vid.pause();
            } catch {}
          }
        });
      }
    };
    const onUnlock = () => {
      markAudioGestureUnlocked();
      userGestureUnlockedRef.current = true;
      setAutoplayFallbackMuted(false);
    };
    document.addEventListener('visibilitychange', onVisChange);
    window.addEventListener('pointerdown', onUnlock, { passive: true });
    window.addEventListener('keydown', onUnlock, { passive: true });

    const videosMap = videoRefs.current;
    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
      window.removeEventListener('pointerdown', onUnlock);
      window.removeEventListener('keydown', onUnlock);
      Object.values(videosMap).forEach((vid) => {
        if (vid) {
          try {
            vid.pause();
            vid.muted = true;
            vid.removeAttribute('src');
            vid.load();
          } catch {}
        }
      });
    };
  }, []);

  // Watch activity 5s progress tracker + deduplicated view start per active reel
  useEffect(() => {
    setWatchSecondsOnActive(0);
    if (!activeReel || pausedMap[activeReel.id] || commentReel || documentHidden) return;
    void trackVideoViewStart(activeReel.id, uid);
    if (rewardedTodayIds.includes(activeReel.id)) return;
    if (rewardedTodayIds.length >= MAX_DAILY_REEL_WATCH_REWARDS) return;

    const interval = window.setInterval(() => {
      setWatchSecondsOnActive((prev) => {
        const next = prev + 1;
        if (next >= 5) {
          window.clearInterval(interval);
          const res = recordReelWatchReward(activeReel.id, uid);
          if (res.awarded) {
            setRewardedTodayIds((curr) => (curr.includes(activeReel.id) ? curr : [...curr, activeReel.id]));
            onEarnPoints?.(REEL_WATCH_BONUS_POINTS, `Watched Reel: ${activeReel.title}`);
            showToast(
              seniorMode
                ? `+${REEL_WATCH_BONUS_POINTS} ایکٹیویٹی XP ملے!`
                : `+${REEL_WATCH_BONUS_POINTS} Activity XP earned!`
            );
          }
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [activeReel?.id, pausedMap, commentReel, rewardedTodayIds, uid]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const scrollToIndex = (targetIdx: number) => {
    const clamped = Math.max(0, Math.min(reelSlots.length - 1, targetIdx));
    soundService.playClick();
    slideRefs.current[clamped]?.scrollIntoView({ behavior: 'smooth' });
    setActiveIndex(clamped);
  };

  useEffect(() => {
    let active = true;
    if (visibleReels.length > 0) {
      fetchVlogLikeCounts(
        visibleReels.map((r) => r.id),
        uid
      ).then(({ likedIds: serverLiked, counts }) => {
        if (!active) return;
        if (uid && uid !== 'guest') {
          setLikedIds(Array.from(serverLiked));
        } else {
          setLikedIds([]);
        }
        if (Object.keys(counts).length > 0) {
          setLikeCounts((prev) => ({ ...prev, ...counts }));
        }
      });
    }
    return () => {
      active = false;
    };
  }, [uid, visibleReels]);

  const handleToggleLike = async (reel: VlogItem) => {
    if (likingIdsRef.current.has(reel.id)) return;
    light();
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'like videos');
    if (!authCheck.ok || !authCheck.user) {
      showToast(authCheck.error || 'Please sign in to like posts.');
      onOpenAuth?.();
      return;
    }
    likingIdsRef.current.add(reel.id);
    try {
      const cloudRes = await toggleVlogLike(reel.id, authCheck.user.uid);
      if (!cloudRes.error) {
        setLikedIds((prev) =>
          cloudRes.liked ? Array.from(new Set([...prev, reel.id])) : prev.filter((id) => id !== reel.id)
        );
        setLikeCounts((prev) => ({ ...prev, [reel.id]: cloudRes.likeCount }));
      } else {
        showToast(cloudRes.error);
      }
    } finally {
      likingIdsRef.current.delete(reel.id);
    }
  };

  const handleToggleSave = (reel: VlogItem) => {
    soundService.playClick();
    const saved = toggleReelSave(reel.id, uid);
    setSavedIds((prev) =>
      saved ? Array.from(new Set([...prev, reel.id])) : prev.filter((id) => id !== reel.id)
    );
    showToast(
      saved
        ? seniorMode ? 'ریل محفوظ ہوگئی' : 'Saved to your Reels'
        : seniorMode ? 'محفوظ فہرست سے ہٹایا گیا' : 'Removed from Saved Reels'
    );
    if (uid && uid !== 'guest') {
      void toggleSavedItemOnServer(reel.id, 'saved', saved, uid).then((res) => {
        if (res?.savedIds) {
          setSavedIds(res.savedIds);
        }
      });
    }
  };

  const handleShareReel = async (reel: VlogItem) => {
    soundService.playClick();
    const shareText = `Watch "${reel.title}" by ${reel.creatorName} on JoyEarn Reels!`;
    const shareUrl = reel.videoId
      ? `https://youtu.be/${reel.videoId}`
      : typeof window !== 'undefined'
      ? window.location.href
      : '';

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: reel.title, text: shareText, url: shareUrl });
        return;
      } catch {}
    }

    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`.trim());
      showToast(seniorMode ? 'لنک کاپی ہوگیا!' : 'Reel link copied to clipboard!');
    } catch {
      showToast(seniorMode ? 'شیئر کے لیے تیار' : 'Ready to share!');
    }
  };

  const handleVideoSurfaceTap = (reel: VlogItem) => {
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
      // Double tap -> Like
      lastTapRef.current = null;
      if (!likedIds.includes(reel.id)) {
        handleToggleLike(reel);
      } else {
        light();
      }
      setDoubleTapHeartId(reel.id);
      window.setTimeout(() => {
        setDoubleTapHeartId((curr) => (curr === reel.id ? null : curr));
      }, 650);
      return;
    }

    lastTapRef.current = { id: reel.id, time: now };

    // Toggle play/pause on single tap (for native videos)
    setPausedMap((prev) => ({ ...prev, [reel.id]: !prev[reel.id] }));
    setTapPlayFeedbackId(reel.id);
    window.setTimeout(() => {
      setTapPlayFeedbackId((curr) => (curr === reel.id ? null : curr));
    }, 550);
  };

  const openCommentsForReel = async (reel: VlogItem) => {
    soundService.playClick();
    setCommentError(null);
    setCommentInput('');
    setCommentsList([]);
    setCommentsMeta(null);
    setCommentReel(reel);
    setLoadingComments(true);
    try {
      const res = await getVlogComments(reel.id, uid, reel);
      setCommentsMeta(res);
      setCommentsList(res.comments);
      setCommentPrivacyMap((prev) => ({ ...prev, [reel.id]: res.privacy }));
      setCommentCountMap((prev) => ({ ...prev, [reel.id]: res.totalCount }));
    } finally {
      setLoadingComments(false);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentReel || submittingComment) return;

    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'post a comment');
    if (!authCheck.ok || !authCheck.user) {
      setCommentError(authCheck.error || 'Please sign in to your JoyEarn account to post a comment.');
      onOpenAuth?.();
      return;
    }

    setSubmittingComment(true);
    setCommentError(null);
    try {
      const res = await addVlogComment({
        vlogId: commentReel.id,
        uid: authCheck.user.uid,
        authorName: currentUser?.displayName || authCheck.user.displayName || 'Community Learner',
        authorPhotoURL: currentUser?.photoURL || authCheck.user.photoURL || '',
        text: commentInput,
        vlogHint: commentReel,
      });

      if (!res.success || !res.comment) {
        warning();
        setCommentError(res.error || 'Could not post comment.');
        return;
      }

      success();
      setCommentInput('');
      if (typeof res.commentCount === 'number') {
        const nextCount = res.commentCount;
        setCommentsMeta((prev) => (prev ? { ...prev, totalCount: nextCount } : prev));
        setCommentCountMap((prev) => ({ ...prev, [commentReel.id]: nextCount }));
      }
      setCommentsList((prev) => [res.comment!, ...prev]);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteReelComment = async (comment: ReelComment) => {
    if (!commentReel) return;
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'delete comments');
    if (!authCheck.ok || !authCheck.user) return;
    soundService.playClick();
    const res = await deleteVlogComment({
      vlogId: commentReel.id,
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
      const nextCount = res.commentCount;
      setCommentsMeta((prev) => (prev ? { ...prev, totalCount: nextCount } : prev));
      setCommentCountMap((prev) => ({ ...prev, [commentReel.id]: nextCount }));
    }
    showToast('Comment deleted.');
  };

  const handleReportReelComment = async (comment: ReelComment) => {
    if (!commentReel) return;
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'report comments');
    if (!authCheck.ok || !authCheck.user) {
      onOpenAuth?.();
      return;
    }
    soundService.playClick();
    const res = await reportVlogComment({
      vlogId: commentReel.id,
      commentId: comment.id,
      reporterUid: authCheck.user.uid,
      reason: 'offensive language',
    });
    if (res.autoHidden) {
      setCommentsList((prev) => prev.filter((c) => c.id !== comment.id));
      showToast('Comment hidden after multiple reports.');
    } else {
      showToast('Comment reported for review.');
    }
  };

  const handleToggleReelCommentPrivacy = async (nextPrivacy: 'public' | 'private') => {
    if (!commentReel || updatingCommentPrivacy) return;
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'update comment privacy');
    if (!authCheck.ok || !authCheck.user) return;
    if (commentReel.uid !== authCheck.user.uid) return;
    soundService.playClick();
    setUpdatingCommentPrivacy(true);
    try {
      const res = await updateVlogCommentPrivacy({
        vlogId: commentReel.id,
        ownerUid: authCheck.user.uid,
        commentPrivacy: nextPrivacy,
      });
      if (!res.success) {
        warning();
        setCommentError(res.error || 'Could not update comment privacy.');
        return;
      }
      success();
      setCommentReel((curr) => (curr ? { ...curr, commentPrivacy: nextPrivacy } : curr));
      setCommentPrivacyMap((prev) => ({ ...prev, [commentReel.id]: nextPrivacy }));
      setCommentsMeta((prev) => (prev ? { ...prev, privacy: nextPrivacy } : prev));
      showToast(
        nextPrivacy === 'private'
          ? 'Comments set to Private (Reel stays Public).'
          : 'Comments set to Public.'
      );
    } finally {
      setUpdatingCommentPrivacy(false);
    }
  };

  const formatSeconds = (secs: number) => {
    if (!Number.isFinite(secs) || secs < 0) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div
      className="relative w-full h-[calc(100vh-225px)] min-h-[490px] max-h-[700px] bg-black rounded-3xl overflow-hidden border border-slate-800 shadow-2xl select-none"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          scrollToIndex(activeIndex + 1);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          scrollToIndex(activeIndex - 1);
        }
      }}
    >
      {/* Top Overlay Controls (Compact, Clean Scrim) */}
      <div className="absolute top-0 left-0 right-0 z-30 p-3 bg-gradient-to-b from-black/80 via-black/40 to-transparent flex items-center justify-between gap-2 pointer-events-none">
        {/* Filter Tabs: All Reels / Saved */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-black/55 backdrop-blur-md border border-white/10 pointer-events-auto">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setReelFilter('all');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors min-h-[34px] ${
              reelFilter === 'all'
                ? 'bg-rose-600 text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {seniorMode ? 'تمام ریلز' : 'All Reels'} ({reels.length})
          </button>
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setReelFilter('saved');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors min-h-[34px] ${
              reelFilter === 'saved'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {seniorMode ? 'محفوظ' : 'Saved'} ({savedIds.filter((id) => reels.some((r) => r.id === id)).length})
          </button>
        </div>

        {/* Right Top Actions: Camera & Post Reel */}
        <div className="flex items-center gap-1.5 pointer-events-auto shrink-0">
          {onOpenCamera && (
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onOpenCamera();
              }}
              className="min-h-[36px] min-w-[36px] px-2.5 py-1.5 rounded-xl bg-black/60 hover:bg-black/80 text-white border border-white/15 flex items-center justify-center gap-1 text-xs font-bold whitespace-nowrap transition-colors"
              title="Record a 60s Reel with Camera Studio"
            >
              <Camera className="w-3.5 h-3.5 text-rose-400" />
              <span className="hidden sm:inline">{seniorMode ? 'کیمرہ' : 'Record'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onCreateReel();
            }}
            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white flex items-center gap-1 text-xs font-bold whitespace-nowrap shadow-md transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{seniorMode ? 'ریل بنائیں' : 'Post Reel'}</span>
          </button>
        </div>
      </div>

      {/* Inline Toast Feedback */}
      {toastMessage && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-40 px-3.5 py-2 rounded-xl bg-slate-950/95 border border-emerald-500/40 text-emerald-300 text-xs font-bold shadow-xl flex items-center gap-1.5 whitespace-nowrap animate-fadeIn">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Empty State */}
      {visibleReels.length === 0 ? (
        <div className="h-full w-full flex flex-col items-center justify-center text-center p-6 space-y-4 bg-slate-950">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-3xl">
            🎞️
          </div>
          <div className="space-y-1.5 max-w-xs">
            <h3 className="text-base font-black text-white">
              {reelFilter === 'saved'
                ? seniorMode ? 'کوئی محفوظ ریل نہیں' : 'No Saved Reels Yet'
                : seniorMode ? 'ابھی کوئی ریل موجود نہیں' : 'No Community Reels Yet'}
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              {reelFilter === 'saved'
                ? 'Tap the Bookmark button while watching any Reel to save it for quick offline access.'
                : 'Be the first creator to record a 60-second Reel or upload a short clip!'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {reelFilter === 'saved' ? (
              <button
                type="button"
                onClick={() => setReelFilter('all')}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold"
              >
                Browse All Reels
              </button>
            ) : Object.keys(errorReelIds).length > 0 ? (
              <button
                type="button"
                onClick={() => setErrorReelIds({})}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
              >
                Retry Filtered Reels
              </button>
            ) : (
              <button
                type="button"
                onClick={onCreateReel}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Create First Reel</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Vertical Snap-Scroll Reels Container */
        <div
          ref={containerRef}
          className="h-full w-full overflow-y-auto snap-y snap-mandatory scroll-smooth scrollbar-none"
        >
          {reelSlots.map((slot, idx) => {
            if (slot.kind === 'sponsored') {
              const isSponsoredActive = idx === activeIndex && !commentReel && !documentHidden;
              return (
                <div
                  key={slot.key}
                  data-reel-index={idx}
                  ref={(el) => {
                    slideRefs.current[idx] = el;
                  }}
                  className="relative w-full h-full min-h-[490px] snap-start snap-always bg-slate-950 flex items-center justify-center overflow-hidden"
                >
                  <SponsoredReelSlide
                    campaign={slot.campaign}
                    isActive={isSponsoredActive}
                    isMuted={autoplayFallbackMuted && !userGestureUnlockedRef.current}
                    onToggleMute={() => {
                      userGestureUnlockedRef.current = true;
                      setAutoplayFallbackMuted((prev) => !prev);
                    }}
                    viewerUid={currentUser?.uid}
                    onHideAd={(cid) => {
                      setHiddenAdIds((prev) => (prev.includes(cid) ? prev : [...prev, cid]));
                      showToast(seniorMode ? 'اسپانسرڈ ریل چھپائی گئی' : 'Sponsored reel hidden.');
                    }}
                    onOpenAdvertiserPortal={onOpenAdvertiserPortal}
                  />
                </div>
              );
            }

            const reel = slot.item;
            const isActive = idx === activeIndex;
            const isNear = Math.abs(idx - activeIndex) <= 1;
            const isLiked = likedIds.includes(reel.id);
            const isSaved = savedIds.includes(reel.id);
            const isPaused = Boolean(pausedMap[reel.id]);
            const isNative =
              reel.videoType === 'upload' ||
              reel.videoType === 'recorded' ||
              Boolean(reel.nativeMediaId) ||
              !reel.videoId;
            const nativeSrc = nativeUrlMap[reel.id] || reel.videoUrl;
            const progress = videoProgressMap[reel.id];
            const progressPct =
              progress && progress.duration > 0
                ? Math.min(100, (progress.current / progress.duration) * 100)
                : 0;
            const totalLikes = likeCounts[reel.id] ?? (reel.likeCount || 0);
            const commentCount = commentCountMap[reel.id] ?? reel.commentCount ?? 0;
            const isPrivateComments = (commentPrivacyMap[reel.id] ?? reel.commentPrivacy) === 'private';
            const isRewarded = rewardedTodayIds.includes(reel.id);
            const canEarnReward =
              !isRewarded && rewardedTodayIds.length < MAX_DAILY_REEL_WATCH_REWARDS;

            return (
              <div
                key={reel.id}
                data-reel-index={idx}
                ref={(el) => {
                  slideRefs.current[idx] = el;
                }}
                className="relative w-full h-full min-h-[490px] snap-start snap-always bg-slate-950 flex items-center justify-center overflow-hidden"
              >
                {/* Background blurred poster for visual richness around aspect ratios */}
                {reel.thumbnail && (
                  <img
                    src={reel.thumbnail}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover opacity-25 blur-2xl scale-110 pointer-events-none"
                  />
                )}

                {/* Main Video / Embed Layer */}
                {isNative && nativeSrc && isNear ? (
                  <video
                    ref={(el) => {
                      videoRefs.current[reel.id] = el;
                    }}
                    src={nativeSrc}
                    poster={reel.thumbnail}
                    playsInline
                    loop
                    muted={autoplayFallbackMuted && !userGestureUnlockedRef.current}
                    preload={
                      resolveVideoPlaybackPolicy(getDataSaverPreferences(), getNetworkProfile(), 'direct_file').preloadMode === 'none'
                        ? 'none'
                        : isNear
                          ? 'metadata'
                          : 'none'
                    }
                    onClick={() => handleVideoSurfaceTap(reel)}
                    onLoadedMetadata={(e) => {
                      const detected = detectVideoHasAudio(e.currentTarget);
                      if (detected !== null) {
                        audioTrackMapRef.current[reel.id] = detected ? 'has_audio' : 'silent';
                      }
                    }}
                    onError={() => {
                      setErrorReelIds((prev) => ({ ...prev, [reel.id]: true }));
                    }}
                    onTimeUpdate={(e) => {
                      const vid = e.currentTarget;
                      const detected = detectVideoHasAudio(vid);
                      if (detected !== null) {
                        audioTrackMapRef.current[reel.id] = detected ? 'has_audio' : 'silent';
                      }
                      setVideoProgressMap((prev) => ({
                        ...prev,
                        [reel.id]: {
                          current: vid.currentTime || 0,
                          duration: vid.duration || 0,
                        },
                      }));
                    }}
                    className="relative z-10 w-full h-full object-contain bg-black cursor-pointer"
                  />
                ) : reel.videoId && isNear && !failedEmbedMap[reel.id] ? (() => {
                  const reelYtPolicy = resolveVideoPlaybackPolicy(
                    getDataSaverPreferences(),
                    getNetworkProfile(),
                    'youtube'
                  );
                  return (
                    <div className="relative z-10 w-full h-full flex items-center justify-center bg-black">
                      <iframe
                        src={buildYouTubeEmbedUrl(reel.videoId, {
                          ...reelYtPolicy,
                          shouldAutoplay: reelYtPolicy.shouldAutoplay && isActive && !isPaused,
                        }, { mute: autoplayFallbackMuted && !userGestureUnlockedRef.current, loop: true })}
                        title={reel.title}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        onError={() =>
                          setFailedEmbedMap((prev) => ({ ...prev, [reel.id]: true }))
                        }
                      />
                    </div>
                  );
                })() : (
                  /* Thumbnail Poster Fallback */
                  <div
                    onClick={() => handleVideoSurfaceTap(reel)}
                    className="relative z-10 w-full h-full flex items-center justify-center bg-slate-950 cursor-pointer"
                  >
                    {reel.thumbnail ? (
                      <img
                        src={reel.thumbnail}
                        alt={reel.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center p-6 space-y-2">
                        <Play className="w-10 h-10 text-rose-400 mx-auto" />
                        <p className="text-xs text-slate-300 font-semibold">{reel.title}</p>
                      </div>
                    )}
                    {reel.videoId && failedEmbedMap[reel.id] && (
                      <a
                        href={`https://www.youtube.com/watch?v=${reel.videoId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="absolute z-20 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>Open Video on YouTube</span>
                      </a>
                    )}
                  </div>
                )}

                {/* Double-Tap Heart Animation */}
                {doubleTapHeartId === reel.id && (
                  <div className="absolute inset-0 z-25 flex items-center justify-center pointer-events-none animate-ping">
                    <Heart className="w-20 h-20 text-rose-500 fill-rose-500 drop-shadow-2xl" />
                  </div>
                )}

                {/* Single-Tap Play/Pause Indicator */}
                {isNative && (tapPlayFeedbackId === reel.id || isPaused) && (
                  <button
                    type="button"
                    onClick={() => handleVideoSurfaceTap(reel)}
                    className="absolute inset-0 z-20 flex items-center justify-center bg-black/20 transition-opacity"
                    aria-label={isPaused ? 'Play reel' : 'Pause reel'}
                  >
                    <div className="w-14 h-14 rounded-full bg-black/65 backdrop-blur-sm border border-white/20 text-white flex items-center justify-center">
                      {isPaused ? (
                        <Play className="w-6 h-6 fill-current ml-0.5" />
                      ) : (
                        <Pause className="w-6 h-6" />
                      )}
                    </div>
                  </button>
                )}

                {/* Bottom Measured Scrim + Creator & Metadata */}
                <div className="absolute bottom-0 left-0 right-0 z-20 p-4 pr-16 bg-gradient-to-t from-black/90 via-black/55 to-transparent pointer-events-none">
                  <div className="space-y-2 pointer-events-auto">
                    {/* Watch-to-Earn Compact Indicator */}
                    {(canEarnReward || isRewarded) && (
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-300 tabular-nums">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        {isRewarded ? (
                          <span>+{REEL_WATCH_BONUS_POINTS} JP Claimed</span>
                        ) : (
                          <span>
                            Watch {Math.max(0, 5 - watchSecondsOnActive)}s for +{REEL_WATCH_BONUS_POINTS} JP
                          </span>
                        )}
                        <span className="text-slate-400">·</span>
                        <span className="text-slate-300">
                          {rewardedTodayIds.length}/{MAX_DAILY_REEL_WATCH_REWARDS} today
                        </span>
                      </div>
                    )}

                    {/* Creator Row & Clean Unboxed Metadata */}
                    <div className="flex items-center gap-2.5">
                      {reel.creatorPhotoURL ? (
                        <img
                          src={reel.creatorPhotoURL}
                          alt={reel.creatorName}
                          className="w-9 h-9 rounded-full object-cover shrink-0 border border-white/30"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-rose-500 to-pink-600 flex items-center justify-center text-xs font-black text-white shrink-0 border border-white/25">
                          {reel.creatorName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-black text-white truncate">
                          {reel.creatorName}
                        </div>
                      </div>
                      {(() => {
                        const creatorKey =
                          reel.uid && reel.uid !== 'system_curated' ? reel.uid : reel.creatorName;
                        const isFollowing = followedCreators.includes(creatorKey);
                        return (
                          <button
                            type="button"
                            onClick={() => {
                              soundService.playClick();
                              const res = toggleFollowCreator(creatorKey, uid);
                              setFollowedCreators(res.creators);
                              showToast(
                                res.following
                                  ? `Following ${reel.creatorName}`
                                  : `Unfollowed ${reel.creatorName}`
                              );
                            }}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold shrink-0 transition-colors ${
                              isFollowing
                                ? 'bg-white/20 text-white border border-white/30'
                                : 'bg-[#ec0078] text-white'
                            }`}
                          >
                            {isFollowing ? 'Following' : 'Follow'}
                          </button>
                        );
                      })()}
                    </div>

                    {/* Title & Expandable Description */}
                    {(() => {
                      const visibleTitle = getVisibleDisplayText(reel.title);
                      const visibleDesc = getVisibleDisplayText(reel.description);
                      const showDesc =
                        Boolean(visibleDesc) &&
                        visibleDesc.trim().toLowerCase() !== visibleTitle.trim().toLowerCase();
                      if (!visibleTitle && !showDesc) return null;
                      return (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedDescMap((prev) => ({ ...prev, [reel.id]: !prev[reel.id] }))
                          }
                          className="text-left block w-full"
                        >
                          {visibleTitle && (
                            <span className="block text-sm font-black text-white leading-snug">
                              {visibleTitle}
                            </span>
                          )}
                          {showDesc && (
                            <span
                              className={`block text-xs text-slate-200/90 leading-relaxed ${
                                visibleTitle ? 'mt-1' : ''
                              } ${expandedDescMap[reel.id] ? '' : 'line-clamp-2'}`}
                            >
                              {visibleDesc}
                            </span>
                          )}
                        </button>
                      );
                    })()}

                    {/* Audio Track (only when genuinely provided by the creator) */}
                    {reel.audioTrack && reel.audioTrack.trim().length > 0 && (
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-300 truncate">
                        <Music2 className="w-3 h-3 text-pink-400 shrink-0" />
                        <span className="truncate">{reel.audioTrack.trim()}</span>
                      </div>
                    )}

                    {/* Native Video Interactive Progress Bar */}
                    {isNative && nativeSrc && (
                      <div className="pt-1 flex items-center gap-2">
                        <input
                          type="range"
                          min={0}
                          max={progress?.duration || 100}
                          step={0.1}
                          value={progress?.current || 0}
                          onChange={(e) => {
                            const vid = videoRefs.current[reel.id];
                            const val = parseFloat(e.target.value);
                            if (vid && Number.isFinite(val)) {
                              vid.currentTime = val;
                            }
                          }}
                          aria-label="Seek video progress"
                          className="w-full h-1 accent-rose-500 cursor-pointer"
                        />
                        {progress && progress.duration > 0 && (
                          <span className="text-[10px] font-mono tabular-nums text-slate-300 shrink-0">
                            {formatSeconds(progress.current)}/{formatSeconds(progress.duration)}
                          </span>
                        )}
                      </div>
                    )}
                    {/* Subtle thin progress bar if native video duration loaded */}
                    {!isNative && progressPct > 0 && (
                      <div className="w-full h-0.5 bg-white/20 rounded-full overflow-hidden">
                        <div className="h-full bg-rose-500" style={{ width: `${progressPct}%` }} />
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Thumb-Zone Vertical Action Rail (44px+ touch targets) */}
                <div className="absolute right-2.5 bottom-16 z-30 flex flex-col items-center gap-2">
                  {/* Up / Down Reel Stepper (especially handy on desktop/trackpads) */}
                  <div className="flex flex-col items-center gap-1 mb-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => scrollToIndex(idx - 1)}
                      className="min-w-[40px] min-h-[40px] rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/15 flex items-center justify-center disabled:opacity-30 transition-colors"
                      title="Previous Reel"
                      aria-label="Previous Reel"
                    >
                      <ChevronUp className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx >= reelSlots.length - 1}
                      onClick={() => scrollToIndex(idx + 1)}
                      className="min-w-[40px] min-h-[40px] rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/15 flex items-center justify-center disabled:opacity-30 transition-colors"
                      title="Next Reel"
                      aria-label="Next Reel"
                    >
                      <ChevronDown className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Like */}
                  <button
                    type="button"
                    onClick={() => handleToggleLike(reel)}
                    className="min-w-[44px] min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-white transition-transform active:scale-90"
                    aria-label={isLiked ? 'Unlike reel' : 'Like reel'}
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-sm border ${
                        isLiked
                          ? 'bg-rose-600/90 border-rose-400 text-white'
                          : 'bg-black/55 border-white/15 text-white hover:bg-black/75'
                      }`}
                    >
                      <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                    </div>
                    <span className="text-[11px] font-bold tabular-nums drop-shadow">
                      {totalLikes}
                    </span>
                  </button>

                  {/* Comments */}
                  <button
                    type="button"
                    onClick={() => openCommentsForReel(reel)}
                    className="min-w-[44px] min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-white transition-transform active:scale-90"
                    aria-label="Open reel comments"
                  >
                    <div className="w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 border border-white/15 backdrop-blur-sm flex items-center justify-center relative">
                      <MessageCircle className="w-5 h-5" />
                      {isPrivateComments && (
                        <Lock className="w-3 h-3 text-amber-400 absolute -top-0.5 -right-0.5 bg-slate-950 rounded-full p-0.5" />
                      )}
                    </div>
                    <span className="text-[11px] font-bold tabular-nums drop-shadow">
                      {commentCount}
                    </span>
                  </button>

                  {/* Save / Bookmark */}
                  <button
                    type="button"
                    onClick={() => handleToggleSave(reel)}
                    className="min-w-[44px] min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-white transition-transform active:scale-90"
                    aria-label={isSaved ? 'Remove saved reel' : 'Save reel'}
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-sm border ${
                        isSaved
                          ? 'bg-amber-500/90 border-amber-300 text-slate-950'
                          : 'bg-black/55 border-white/15 text-white hover:bg-black/75'
                      }`}
                    >
                      <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
                    </div>
                    <span className="text-[10px] font-bold drop-shadow">
                      {isSaved ? 'Saved' : 'Save'}
                    </span>
                  </button>

                  {/* Share */}
                  <button
                    type="button"
                    onClick={() => handleShareReel(reel)}
                    className="min-w-[44px] min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-white transition-transform active:scale-90"
                    aria-label="Share reel"
                  >
                    <div className="w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 border border-white/15 backdrop-blur-sm flex items-center justify-center">
                      <Share2 className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold drop-shadow">Share</span>
                  </button>

                  {/* Safety Report & Block */}
                  <div className="flex items-center gap-1 pt-0.5">
                    <button
                      type="button"
                      onClick={() => onReportVlog(reel)}
                      className="w-8 h-8 rounded-full bg-black/55 hover:bg-rose-950/90 border border-white/15 text-slate-300 hover:text-rose-300 flex items-center justify-center"
                      title="Report Reel"
                      aria-label="Report Reel"
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onBlockCreator(reel.uid, reel.creatorName)}
                      className="w-8 h-8 rounded-full bg-black/55 hover:bg-amber-950/90 border border-white/15 text-slate-300 hover:text-amber-300 flex items-center justify-center"
                      title="Block Creator"
                      aria-label="Block Creator"
                    >
                      <Ban className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Slide-Up Comments Bottom Sheet Drawer */}
      {commentReel && (
        <div
          className="absolute inset-0 z-40 bg-black/60 backdrop-blur-xs flex flex-col justify-end"
          onClick={() => setCommentReel(null)}
        >
          <div
            className="bg-slate-900 border-t border-slate-700 rounded-t-3xl max-h-[75%] flex flex-col shadow-2xl animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Grab Handle */}
            <div className="w-10 h-1.5 bg-slate-700 rounded-full mx-auto mt-3 mb-1 shrink-0" />

            {/* Header */}
            <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between shrink-0">
              <div>
                <h4 className="text-sm font-black text-white">
                  {seniorMode ? 'تبصرے' : 'Reel Comments'} ({commentsMeta?.totalCount ?? commentCountMap[commentReel.id] ?? commentsList.length})
                </h4>
                <p className="text-[11px] text-slate-400 truncate max-w-[240px]">
                  {commentReel.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCommentReel(null)}
                className="min-w-[40px] min-h-[40px] rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center"
                aria-label="Close comments"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Owner Comment Privacy Bar */}
            {uid && uid === commentReel.uid && (
              <div className="px-4 py-2 bg-slate-950/70 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0">
                <span className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
                  {(commentsMeta?.privacy ?? commentReel.commentPrivacy) === 'private' ? (
                    <Lock className="w-3.5 h-3.5 text-amber-400" />
                  ) : (
                    <Globe className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                  <span>
                    {(commentsMeta?.privacy ?? commentReel.commentPrivacy) === 'private'
                      ? 'Private (Only You)'
                      : 'Public Comments'}
                  </span>
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={updatingCommentPrivacy}
                    onClick={() => handleToggleReelCommentPrivacy('public')}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                      (commentsMeta?.privacy ?? commentReel.commentPrivacy ?? 'public') === 'public'
                        ? 'bg-rose-600 text-white border-rose-500'
                        : 'bg-slate-900 text-slate-300 border-slate-700'
                    }`}
                  >
                    Public
                  </button>
                  <button
                    type="button"
                    disabled={updatingCommentPrivacy}
                    onClick={() => handleToggleReelCommentPrivacy('private')}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                      (commentsMeta?.privacy ?? commentReel.commentPrivacy) === 'private'
                        ? 'bg-amber-600 text-white border-amber-500'
                        : 'bg-slate-900 text-slate-300 border-slate-700'
                    }`}
                  >
                    Private
                  </button>
                </div>
              </div>
            )}

            {/* Comments List */}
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
                  <p className="text-[11px] text-slate-400">
                    Only the vlog owner can read or manage comments here.
                  </p>
                </div>
              ) : commentsList.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  No comments yet. Share a friendly, encouraging comment!
                </div>
              ) : (
                commentsList.map((c) => {
                  const canDelete = Boolean(uid) && (uid === c.uid || uid === commentReel.uid);
                  return (
                    <div key={c.id} className="flex items-start gap-2.5">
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
                            <span aria-hidden="true" className="text-slate-600">·</span>
                            <span className="text-slate-500 shrink-0">
                              {new Date(c.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => handleDeleteReelComment(c)}
                                className="text-slate-400 hover:text-rose-400 p-1"
                                title="Delete comment"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                            {uid && uid !== c.uid && (
                              <button
                                type="button"
                                onClick={() => handleReportReelComment(c)}
                                className="text-slate-400 hover:text-amber-400 p-1"
                                title="Report comment"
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

            {/* Comment Composer */}
            {(!commentsMeta || commentsMeta.canPost) && (
              <form
                onSubmit={handleSubmitComment}
                className="p-3 border-t border-slate-800 bg-slate-950 space-y-2 shrink-0"
              >
                {commentError && (
                  <p className="text-[11px] text-rose-400 font-semibold px-1">
                    {commentError}
                  </p>
                )}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    disabled={submittingComment}
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value.slice(0, 400))}
                    placeholder={
                      currentUser
                        ? 'Add a family-friendly comment...'
                        : 'Sign in to post a comment'
                    }
                    className="flex-1 min-h-[42px] bg-slate-900 border border-slate-700 focus:border-rose-500 rounded-xl px-3 text-xs text-white placeholder-slate-500 outline-none"
                  />
                  <button
                    type="submit"
                    disabled={submittingComment}
                    className="min-h-[42px] min-w-[44px] px-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-1 transition-colors disabled:opacity-50"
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
  );
};

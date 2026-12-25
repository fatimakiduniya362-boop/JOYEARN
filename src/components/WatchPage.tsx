import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Play,
  Pause,
  Search,
  Bell,
  MoreVertical,
  ArrowLeft,
  Volume2,
  VolumeX,
  Maximize,
  Bookmark,
  BookmarkCheck,
  Share2,
  Flag,
  Heart,
  X,
  CheckCircle2,
  Loader2,
  RefreshCw,
  User,
  Sparkles,
  Film,
  Video as VideoIcon,
  Camera,
  Images,
  MessageCircle,
  Send,
  UserPlus,
  UserCheck,
  Clock,
  Lock,
  Globe,
  Trash2,
  BarChart3,
  ShieldCheck,
  CornerDownRight,
  ListVideo,
  Plus,
  Copyright,
  ExternalLink,
  EyeOff,
} from 'lucide-react';
import { AppUser, VideoContent } from '../types';
import { ensureAuthenticatedFirebaseUser, isLegacyLocalProfileUid } from '../services/googleAuth';
import { createCategoryPosterDataUrl } from '../utils/posterSvg';
import {
  WATCH_PAGE_VIDEOS,
  DEFAULT_FALLBACK_VIDEO_STREAM,
} from '../data/watchVideosData';
import { getMergedVideos, extractYouTubeId } from '../services/videoAdminService';
import {
  fetchApprovedVlogsPage,
  getPlayableVlogUrl,
  isValidPlayableMediaUrl,
  isValidYouTubeVideoId,
  reportVlog,
  getVisibleDisplayText,
  toggleVlogLike,
  fetchVlogLikeCounts,
  syncSavedItemsFromServer,
  toggleSavedItemOnServer,
  getVlogComments,
  addVlogComment,
  deleteVlogComment,
  reportVlogComment,
  updateVlogCommentPrivacy,
  getFollowedCreators,
  toggleFollowCreator,
  fetchSocialNotifications,
  markSocialNotificationsRead,
  PlatformNotificationItem,
  ReelComment,
  VlogCommentsFetchResult,
  VLOG_REPORT_REASONS,
  VlogItem,
  VlogReportReason,
} from '../services/vlogService';
import { GalleryUploadModal } from './GalleryUploadModal';
import { CreatorChannelModal } from './CreatorChannelModal';
import { CreatorDashboardModal } from './CreatorDashboardModal';
import { SafetyModerationModal, getSafeModeEnabled } from './SafetyModerationModal';
import { playlistService } from '../services/playlistService';
import { StudioDraft } from '../services/vlogStudioService';
import { recordDailyFeatureActivity } from '../services/smartTasksAndStatsService';
import {
  getResumePosition,
  getTrackedVideoViewCount,
  getWatchHistory,
  getWatchLaterIds,
  recordWatchHistory,
  saveResumePosition,
  toggleWatchLater,
  trackVideoViewStart,
  trackVideoWatchSeconds,
} from '../services/videoAnalyticsService';
import {
  getDataSaverPreferences,
  getNetworkProfile,
  resolveVideoPlaybackPolicy,
  buildYouTubeEmbedUrl,
} from '../services/dataSaverService';
import { soundService } from '../services/soundService';
import { useHaptics } from '../hooks/useHaptics';
import { AdBannerSlot } from './AdBannerSlot';
import { adMobManager } from '../services/adMobService';
import {
  AdMobRewardedModal,
  type VerifiedRewardedAdCallbackPayload,
} from './AdMobRewardedModal';
import { DirectAdCampaign } from '../../shared/adPlatformTypes';
import { validateSponsorDestinationUrl } from '../../shared/adPlatformValidation';
import {
  loadActiveDirectCampaigns,
  selectEligibleCampaigns,
  syncFrequencyConfigFromServer,
  trackAdTelemetry,
} from '../services/adEngineService';
import { submitAdModerationReport } from '../services/advertiserPortalService';
import { SponsoredStoriesStrip } from './SponsoredStoriesStrip';

const DirectNativeFeedCard: React.FC<{
  campaign: DirectAdCampaign;
  viewerUid?: string | null;
  onHideAd: (campaignId: string) => void;
}> = ({ campaign, viewerUid, onHideAd }) => {
  const trackedRef = useRef(false);
  const urlCheck = validateSponsorDestinationUrl(campaign.destinationUrl);
  const safeHref = urlCheck.valid ? urlCheck.normalizedUrl : '#';

  useEffect(() => {
    if (!trackedRef.current) {
      trackedRef.current = true;
      void trackAdTelemetry({
        campaignId: campaign.id,
        network: 'direct_sponsor',
        placement: 'feed_native',
        eventType: 'impression',
        viewerUid,
      });
    }
  }, [campaign.id, viewerUid]);

  return (
    <aside
      aria-label="Sponsored post"
      className="rounded-2xl border border-amber-300/80 bg-gradient-to-br from-amber-50/90 via-white to-pink-50/70 p-3.5 shadow-xs space-y-2.5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {campaign.brandLogoUrl ? (
            <img
              src={campaign.brandLogoUrl}
              alt={campaign.companyName}
              className="w-8 h-8 rounded-full object-cover border border-amber-300 shrink-0"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center shrink-0">
              {campaign.companyName.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-xs font-black text-slate-900 truncate">{campaign.companyName}</p>
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-amber-800">
              <span className="px-1.5 py-0.2 rounded bg-amber-200 border border-amber-300 uppercase">
                Sponsored • Ad
              </span>
              <span>Partner Campaign</span>
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={async () => {
            void trackAdTelemetry({
              campaignId: campaign.id,
              network: 'direct_sponsor',
              placement: 'feed_native',
              eventType: 'hide',
              viewerUid,
            });
            await submitAdModerationReport({
              campaignId: campaign.id,
              advertiserName: campaign.companyName,
              reporterUid: viewerUid || 'anonymous',
              placement: 'feed_native',
              action: 'hide',
              reason: 'Hidden from Watch feed',
            });
            onHideAd(campaign.id);
          }}
          className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px] font-bold flex items-center gap-1 shrink-0"
          aria-label="Hide sponsored card"
        >
          <EyeOff className="w-3 h-3" />
          <span>Hide</span>
        </button>
      </div>

      {campaign.creativeUrl && campaign.creativeType === 'image' && (
        <div className="w-full aspect-video rounded-xl overflow-hidden bg-slate-100">
          <img
            src={campaign.creativeUrl}
            alt={campaign.headline}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
      )}

      <div className="space-y-1">
        <h4 className="text-sm font-black text-slate-900 leading-snug">{campaign.headline}</h4>
        {campaign.caption && (
          <p className="text-xs text-slate-600 line-clamp-2">{campaign.caption}</p>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 pt-0.5">
        <span className="text-[10px] text-slate-500 font-medium">
          Zero JP/USD rewards for ad clicks
        </span>
        {urlCheck.valid && (
          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              void trackAdTelemetry({
                campaignId: campaign.id,
                network: 'direct_sponsor',
                placement: 'feed_native',
                eventType: 'click',
                viewerUid,
              });
            }}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#ec0078] to-rose-600 text-white text-xs font-black inline-flex items-center gap-1.5 shadow-xs"
          >
            <span>{campaign.ctaLabel || 'Learn More'}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </aside>
  );
};

export const VLOG_FEED_CATEGORIES = [
  'All',
  'Vlogs',
  'Travel',
  'Lifestyle',
  'Entertainment',
] as const;

export type VlogFeedCategory = (typeof VLOG_FEED_CATEGORIES)[number];
export type DiscoveryFeedMode = 'for_you' | 'latest' | 'trending' | 'recommended' | 'following';
export type LibraryFilterMode = 'none' | 'history' | 'watch_later' | 'continue' | 'playlists';

export interface WatchFeedVideo {
  id: string;
  title: string;
  creator: string;
  creatorUid?: string;
  creatorAvatar?: string;
  category: Exclude<VlogFeedCategory, 'All'>;
  viewsLabel: string;
  viewCount?: number;
  uploadedAtLabel: string;
  duration: string;
  thumbnail: string;
  summary?: string;
  hashtags?: string[];
  captionsText?: string;
  points: number;
  videoType: 'native' | 'youtube';
  mediaUrl?: string;
  fallbackMediaUrl?: string;
  youtubeId?: string;
  likeCount?: number;
  commentCount?: number;
  commentPrivacy?: 'public' | 'private';
  vlogRef?: VlogItem;
}

const SAVED_PLAYLIST_KEY = 'joyearn_saved_vlogs_playlist';
const REPORTED_VIDEOS_KEY = 'joyearn_reported_watch_videos';
const DEFAULT_THUMBNAIL_FALLBACK = createCategoryPosterDataUrl({
  label: 'JoyEarn Entertainment',
  sublabel: 'Creator Video Showcase',
});

// Featured real playable videos matching the exact JoyEarn Vlogs feed experience
export const FEATURED_VLOG_FEED_VIDEOS: WatchFeedVideo[] = [
  {
    id: 'featured_travel_northern_areas',
    title: 'My First Travel Vlog | Beautiful Northern Areas ❤️',
    creator: 'JoyEarn Vlogs',
    category: 'Travel',
    viewsLabel: '0 views',
    viewCount: 0,
    uploadedAtLabel: '1 day ago',
    duration: '12:45',
    thumbnail: createCategoryPosterDataUrl({ label: 'Mini Vlogs', sublabel: 'Northern Areas Travel Vlog' }),
    summary:
      'A scenic mountain lake adventure through lush valleys, crisp alpine trails, and peaceful northern vistas.',
    points: 25,
    videoType: 'native',
    mediaUrl:
      'https://upload.wikimedia.org/wikipedia/commons/4/46/4K_Nature_Cinematography_recorded_with_Nikon_D5300.webm',
    fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
  },
  {
    id: 'featured_lifestyle_daily_routine',
    title: 'My Daily Routine | Study, Work & Fun ✨',
    creator: 'JoyEarn Vlogs',
    category: 'Lifestyle',
    viewsLabel: '0 views',
    viewCount: 0,
    uploadedAtLabel: '3 days ago',
    duration: '15:20',
    thumbnail: createCategoryPosterDataUrl({ label: 'Creative Activities', sublabel: 'Daily Study & Fun Routine' }),
    summary:
      'Cozy desk setup, productive study sessions, creative breaks, and evening wind-down inspiration.',
    points: 25,
    videoType: 'native',
    mediaUrl:
      'https://upload.wikimedia.org/wikipedia/commons/8/83/11Fountains_-_Sloten.webm',
    fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
  },
  {
    id: 'featured_vlogs_family_day',
    title: 'A Day with Family | Happiness Vlog ❤️',
    creator: 'JoyEarn Vlogs',
    category: 'Vlogs',
    viewsLabel: '0 views',
    viewCount: 0,
    uploadedAtLabel: '5 days ago',
    duration: '14:12',
    thumbnail: createCategoryPosterDataUrl({ label: 'Family Fun', sublabel: 'Happiness Family Vlog' }),
    summary:
      'Warm family picnic in the sunny park, laughter, nature walks, and joyful everyday memories.',
    points: 25,
    videoType: 'native',
    mediaUrl:
      'https://upload.wikimedia.org/wikipedia/commons/2/26/Bees_on_flowers.webm',
    fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
  },
  {
    id: 'featured_entertainment_animation',
    title: 'Forest Friends Adventure | Family Fun Short 🎬',
    creator: 'JoyEarn Entertainment',
    category: 'Entertainment',
    viewsLabel: '0 views',
    viewCount: 0,
    uploadedAtLabel: '1 week ago',
    duration: '09:56',
    thumbnail: createCategoryPosterDataUrl({ label: 'Viral Short Clips', sublabel: 'Forest Friends Comedy Short' }),
    summary:
      'Heartwarming open-source animated short packed with lighthearted comedy and wholesome adventure.',
    points: 30,
    videoType: 'native',
    mediaUrl:
      'https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c0/Big_Buck_Bunny_4K.webm/Big_Buck_Bunny_4K.webm.480p.vp9.webm',
    fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
  },
];

export function mapToFeedCategory(
  rawCategory?: string,
  title?: string
): Exclude<VlogFeedCategory, 'All'> {
  const combined = `${rawCategory || ''} ${title || ''}`.toLowerCase();
  if (
    combined.includes('travel') ||
    combined.includes('nature') ||
    combined.includes('outdoor') ||
    combined.includes('northern') ||
    combined.includes('wildlife') ||
    combined.includes('savannah') ||
    combined.includes('wetland') ||
    combined.includes('canal')
  ) {
    return 'Travel';
  }
  if (
    combined.includes('vlog') ||
    combined.includes('family') ||
    combined.includes('home and family') ||
    combined.includes('art and craft') ||
    combined.includes('handmade') ||
    combined.includes('farm')
  ) {
    return 'Vlogs';
  }
  if (
    combined.includes('lifestyle') ||
    combined.includes('routine') ||
    combined.includes('diy') ||
    combined.includes('garden') ||
    combined.includes('cooking') ||
    combined.includes('health') ||
    combined.includes('study') ||
    combined.includes('learning') ||
    combined.includes('educational')
  ) {
    return 'Lifestyle';
  }
  if (
    combined.includes('entertainment') ||
    combined.includes('funny') ||
    combined.includes('wholesome') ||
    combined.includes('creative') ||
    combined.includes('bunny') ||
    combined.includes('animated') ||
    combined.includes('drawing') ||
    combined.includes('painting') ||
    combined.includes('paper')
  ) {
    return 'Entertainment';
  }
  return 'Vlogs';
}

function formatRelativeDate(iso?: string, fallbackIndex = 0): string {
  if (iso) {
    const parsed = Date.parse(iso);
    if (!Number.isNaN(parsed)) {
      const diffMs = Date.now() - parsed;
      const diffDays = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
      if (diffDays === 0) return 'Today';
      if (diffDays === 1) return '1 day ago';
      if (diffDays < 7) return `${diffDays} days ago`;
      const weeks = Math.floor(diffDays / 7);
      if (weeks === 1) return '1 week ago';
      if (weeks < 5) return `${weeks} weeks ago`;
      const months = Math.floor(diffDays / 30);
      return months <= 1 ? '1 month ago' : `${months} months ago`;
    }
  }
  const presets = ['2 days ago', '4 days ago', '6 days ago', '1 week ago', '2 weeks ago'];
  return presets[fallbackIndex % presets.length];
}

function formatRealViewsLabel(viewCount?: number): string {
  const safe = typeof viewCount === 'number' && Number.isFinite(viewCount) ? Math.max(0, Math.floor(viewCount)) : 0;
  if (safe === 1) return '1 view';
  if (safe >= 1_000_000) return `${(safe / 1_000_000).toFixed(1).replace(/\.0$/, '')}M views`;
  if (safe >= 1_000) return `${(safe / 1_000).toFixed(1).replace(/\.0$/, '')}K views`;
  return `${safe} views`;
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

interface WatchPageProps {
  videos?: VideoContent[];
  onEarnPoints: (points: number, reason: string) => void | Promise<unknown>;
  onToggleOffline?: (videoId: string) => void;
  seniorMode?: boolean;
  watchedVideoIds?: string[];
  onCompleteVideo?: (videoId: string) => void;
  onBackToHome?: () => void;
  currentUser?: AppUser | null;
  onOpenNotifications?: () => void;
  onOpenProfile?: () => void;
  unreadNotificationCount?: number;
  onOpenCommunityUpload?: () => void;
  onOpenLiveCamera?: () => void;
  onOpenAuth?: () => void;
  refreshTrigger?: number;
  hasAdFree?: boolean;
  onVerifiedRewardedAd?: (verified: VerifiedRewardedAdCallbackPayload) => void;
}

export const WatchPage: React.FC<WatchPageProps> = ({
  videos: propVideos,
  onEarnPoints,
  seniorMode = false,
  watchedVideoIds = [],
  onCompleteVideo,
  currentUser = null,
  onOpenNotifications,
  onOpenProfile,
  unreadNotificationCount = 0,
  onOpenLiveCamera,
  onOpenAuth,
  refreshTrigger = 0,
  hasAdFree = false,
  onVerifiedRewardedAd,
}) => {
  const { light, success } = useHaptics();

  // Feed state
  const [selectedCategory, setSelectedCategory] = useState<VlogFeedCategory>('All');
  const [discoveryMode, setDiscoveryMode] = useState<DiscoveryFeedMode>('for_you');
  const [libraryFilter, setLibraryFilter] = useState<LibraryFilterMode>('none');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [directCampaigns, setDirectCampaigns] = useState<DirectAdCampaign[]>([]);
  const [hiddenAdIds, setHiddenAdIds] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    void Promise.all([loadActiveDirectCampaigns(), syncFrequencyConfigFromServer()]).then(([list]) => {
      if (active) setDirectCampaigns(list);
    });
    return () => {
      active = false;
    };
  }, [refreshTrigger]);

  const visibleDirectCampaigns = useMemo(
    () => directCampaigns.filter((c) => !hiddenAdIds.includes(c.id)),
    [directCampaigns, hiddenAdIds]
  );

  const eligibleNativeFeedAds = useMemo(
    () =>
      selectEligibleCampaigns(visibleDirectCampaigns, {
        placement: 'feed_native',
        userEmail: currentUser?.email,
        hasAdFree,
        userLanguage: seniorMode ? 'Urdu' : 'both',
      }),
    [visibleDirectCampaigns, currentUser?.email, hasAdFree, seniorMode]
  );
  const [mediaNotice, setMediaNotice] = useState<string | null>(null);
  const [localRefreshBump, setLocalRefreshBump] = useState(0);
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [createChoiceOpen, setCreateChoiceOpen] = useState(false);
  const [pendingGalleryFile, setPendingGalleryFile] = useState<File | null>(null);
  const [pendingDraft, setPendingDraft] = useState<StudioDraft | null>(null);
  const galleryPickerInputRef = useRef<HTMLInputElement | null>(null);

  // Modals & Drawers (Channel, Creator Dashboard, Safety, Playlists, Social Notifications)
  const [channelTarget, setChannelTarget] = useState<{
    uid: string;
    name: string;
    avatar?: string;
  } | null>(null);
  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [safetyModalState, setSafetyModalState] = useState<{
    open: boolean;
    tab: 'guidelines' | 'copyright' | 'blocked' | 'appeals';
    vlogId?: string;
    vlogTitle?: string;
  }>({ open: false, tab: 'guidelines' });
  const [socialActivityOpen, setSocialActivityOpen] = useState(false);
  const [socialNotifications, setSocialNotifications] = useState<PlatformNotificationItem[]>([]);
  const [socialUnreadCount, setSocialUnreadCount] = useState(0);
  const [playlistSheetVideo, setPlaylistSheetVideo] = useState<WatchFeedVideo | null>(null);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [customPlaylists, setCustomPlaylists] = useState(() => playlistService.getPlaylists());
  const [watchLaterIds, setWatchLaterIds] = useState<string[]>(() =>
    getWatchLaterIds(currentUser?.uid)
  );
  const [safeModeEnabled, setSafeModeEnabled] = useState<boolean>(() => getSafeModeEnabled());

  // Player Preferences (Quality, Captions, Autoplay Next)
  const [playbackQuality, setPlaybackQuality] = useState<'auto' | '720p' | '480p'>('auto');
  const [captionsEnabled, setCaptionsEnabled] = useState<boolean>(true);
  const [autoplayNext, setAutoplayNext] = useState<boolean>(true);
  const lastAnalyticsTickRef = useRef<number>(0);

  // STRICT SEPARATION: Camera button ALWAYS opens the real Live Camera Studio (never Gallery)
  const handleTopCameraClick = useCallback(() => {
    soundService.playClick();
    light();
    setMediaNotice(null);
    if (onOpenLiveCamera) {
      onOpenLiveCamera();
      return;
    }
    setMediaNotice('Live Camera Studio is currently unavailable.');
  }, [light, onOpenLiveCamera]);

  // STRICT SEPARATION: Gallery button ALWAYS opens real system video picker -> 1-tap GalleryUploadModal
  const handleTopGalleryClick = useCallback(() => {
    soundService.playClick();
    light();
    setMediaNotice(null);
    setPendingDraft(null);
    if (!galleryPickerInputRef.current) {
      setPendingGalleryFile(null);
      setGalleryModalOpen(true);
      return;
    }
    galleryPickerInputRef.current.value = '';
    galleryPickerInputRef.current.click();
  }, [light]);

  const handleGalleryFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setMediaNotice(null);
    setPendingDraft(null);
    setPendingGalleryFile(file);
    setGalleryModalOpen(true);
  }, []);

  const [catalogVideos, setCatalogVideos] = useState<VideoContent[]>(WATCH_PAGE_VIDEOS);
  const [communityVlogs, setCommunityVlogs] = useState<VlogItem[]>([]);
  const [loadingFeed, setLoadingFeed] = useState(true);
  const [loadingMoreVlogs, setLoadingMoreVlogs] = useState(false);
  const [feedCursor, setFeedCursor] = useState<string | null>(null);
  const [hasMoreRemoteVlogs, setHasMoreRemoteVlogs] = useState(false);
  const [visibleFeedLimit, setVisibleFeedLimit] = useState(12);
  const [viewsVersion, setViewsVersion] = useState(0);
  const [watchPerkModalOpen, setWatchPerkModalOpen] = useState(false);
  const [watchPerkUnlocked, setWatchPerkUnlocked] = useState(false);

  // Active in-app player state
  const [activeVideo, setActiveVideo] = useState<WatchFeedVideo | null>(null);
  const [resolvedNativeUrl, setResolvedNativeUrl] = useState<string | null>(null);
  const [isBuffering, setIsBuffering] = useState(false);
  const [playerError, setPlayerError] = useState<string | null>(null);
  const [usedFallbackStream, setUsedFallbackStream] = useState(false);

  // Native player controls state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const savedScrollTopRef = useRef<number>(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [durationSec, setDurationSec] = useState(0);

  // Watch reward tracking (preserves existing JoyEarn verified watch points)
  const [watchProgressSec, setWatchProgressSec] = useState(0);
  const [rewardClaimedIds, setRewardClaimedIds] = useState<Record<string, boolean>>({});
  const [rewardPendingIds, setRewardPendingIds] = useState<Record<string, boolean>>({});
  const claimingVideoIdsRef = useRef<Set<string>>(new Set());
  const REQUIRED_WATCH_SECONDS = 15;

  // User interactions: saved playlist (isolated per account UID), likes, 3-dot menu, report modal, toast
  const savedPlaylistStorageKey = currentUser?.uid
    ? `${SAVED_PLAYLIST_KEY}_${currentUser.uid}`
    : SAVED_PLAYLIST_KEY;
  const readSavedPlaylistIds = (key: string): string[] => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
      }
      return [];
    } catch {
      return [];
    }
  };
  const [savedIds, setSavedIds] = useState<string[]>(() => readSavedPlaylistIds(savedPlaylistStorageKey));
  useEffect(() => {
    let active = true;
    const uid = currentUser?.uid || null;
    let localIds = readSavedPlaylistIds(savedPlaylistStorageKey);

    // Non-destructively carry over legacy un-scoped playlist entries to the first authenticated
    // account on this device only, keeping the legacy key untouched and never exposing it to a 2nd account.
    if (uid) {
      try {
        const claimedKey = `${SAVED_PLAYLIST_KEY}_legacy_claimed_by`;
        const claimedBy = localStorage.getItem(claimedKey);
        if (!claimedBy) {
          const legacyIds = readSavedPlaylistIds(SAVED_PLAYLIST_KEY);
          if (legacyIds.length > 0) {
            localIds = Array.from(new Set([...localIds, ...legacyIds]));
            localStorage.setItem(savedPlaylistStorageKey, JSON.stringify(localIds));
            localStorage.setItem(claimedKey, uid);
          }
        }
      } catch {}
    }

    setSavedIds(localIds);

    if (uid) {
      void syncSavedItemsFromServer('playlist', uid, localIds).then((synced) => {
        if (active) setSavedIds(synced);
      });
    }
    return () => {
      active = false;
    };
  }, [savedPlaylistStorageKey, currentUser?.uid]);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [catalogLikeCounts, setCatalogLikeCounts] = useState<Record<string, number>>({});
  const likingIdsRef = useRef<Set<string>>(new Set());
  const [openMenuVideoId, setOpenMenuVideoId] = useState<string | null>(null);
  const [reportingVideo, setReportingVideo] = useState<WatchFeedVideo | null>(null);
  const [selectedReportReason, setSelectedReportReason] = useState<VlogReportReason>(
    VLOG_REPORT_REASONS[0]
  );
  const [submittingReport, setSubmittingReport] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [followedCreators, setFollowedCreators] = useState<string[]>(() =>
    getFollowedCreators(currentUser?.uid)
  );
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [quickCommentsVideo, setQuickCommentsVideo] = useState<WatchFeedVideo | null>(null);
  const [videoComments, setVideoComments] = useState<ReelComment[]>([]);
  const [commentsMeta, setCommentsMeta] = useState<VlogCommentsFetchResult | null>(null);
  const [loadingComments, setLoadingComments] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [updatingCommentPrivacy, setUpdatingCommentPrivacy] = useState(false);
  const [commentInput, setCommentInput] = useState('');
  const [replyingToComment, setReplyingToComment] = useState<ReelComment | null>(null);
  const [commentError, setCommentError] = useState<string | null>(null);
  const [catalogCommentCounts, setCatalogCommentCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    setFollowedCreators(getFollowedCreators(currentUser?.uid));
    setWatchLaterIds(getWatchLaterIds(currentUser?.uid));
    if (currentUser?.uid && currentUser.uid !== 'guest') {
      fetchSocialNotifications()
        .then((res) => {
          setSocialNotifications(res.notifications);
          setSocialUnreadCount(res.unreadCount);
        })
        .catch(() => {});
    } else {
      setSocialNotifications([]);
      setSocialUnreadCount(0);
    }
  }, [currentUser?.uid]);

  // Synchronize per-user Firestore + server liked IDs and live like counts whenever account or feed changes
  useEffect(() => {
    let active = true;
    const uid = currentUser?.uid;
    const communityIds = communityVlogs.map((v) => v.id);
    const catalogAndFeaturedIds = [
      ...FEATURED_VLOG_FEED_VIDEOS.map((f) => f.id),
      ...catalogVideos.map((v) => v.id),
    ];
    const allRawIds = Array.from(new Set([...communityIds, ...catalogAndFeaturedIds]));

    if (allRawIds.length === 0) {
      setLikedIds([]);
      return;
    }

    fetchVlogLikeCounts(allRawIds, uid).then(({ likedIds: serverLikedSet, counts }) => {
      if (!active) return;
      if (Object.keys(counts).length > 0) {
        setCatalogLikeCounts((prev) => ({ ...prev, ...counts }));
      }
      if (uid && uid !== 'guest') {
        const communitySet = new Set(communityIds);
        const mappedLiked = Array.from(serverLikedSet).map((rawId) =>
          communitySet.has(rawId) ? `vlog_${rawId}` : rawId
        );
        setLikedIds(Array.from(new Set(mappedLiked)));
      } else {
        setLikedIds([]);
      }
    });

    return () => {
      active = false;
    };
  }, [currentUser?.uid, communityVlogs, catalogVideos]);

  const loadCommentsForTarget = useCallback(
    async (video: WatchFeedVideo) => {
      const targetId = video.vlogRef?.id || video.id;
      setLoadingComments(true);
      setCommentError(null);
      try {
        const res = await getVlogComments(targetId, currentUser?.uid, video.vlogRef || null);
        setCommentsMeta(res);
        setVideoComments(res.comments);
        if (video.vlogRef && res.canView && !res.deniedMessage) {
          setCommunityVlogs((prev) =>
            prev.map((v) =>
              v.id === video.vlogRef!.id
                ? { ...v, commentPrivacy: res.privacy, commentCount: res.totalCount }
                : v
            )
          );
        }
      } catch {
        setCommentsMeta({
          privacy: video.commentPrivacy || 'public',
          canView: true,
          canPost: false,
          comments: [],
          ownerUid: video.vlogRef?.uid || '',
          totalCount: 0,
          deniedMessage: 'Could not load comments right now.',
        });
        setVideoComments([]);
      } finally {
        setLoadingComments(false);
      }
    },
    [currentUser?.uid]
  );

  useEffect(() => {
    const target = activeVideo || quickCommentsVideo;
    if (!target) {
      if (!activeVideo) {
        setCommentsOpen(false);
        setVideoComments([]);
        setCommentsMeta(null);
        setCommentInput('');
        setCommentError(null);
      }
      return;
    }
    setCommentInput('');
    setCommentError(null);
    void loadCommentsForTarget(target);
  }, [activeVideo, quickCommentsVideo, loadCommentsForTarget]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  // Close 3-dot dropdown on outside click
  useEffect(() => {
    if (!openMenuVideoId) return;
    const closeMenu = () => setOpenMenuVideoId(null);
    window.addEventListener('click', closeMenu);
    return () => window.removeEventListener('click', closeMenu);
  }, [openMenuVideoId]);

  // Load real merged videos + first page of approved public community vlogs
  useEffect(() => {
    let active = true;
    setLoadingFeed(true);
    const shouldForceRefresh = true;

    Promise.allSettled([
      getMergedVideos(),
      fetchApprovedVlogsPage({ pageSize: 20, forceRefresh: shouldForceRefresh }),
    ]).then(([mergedRes, vlogsRes]) => {
      if (!active) return;

      if (
        mergedRes.status === 'fulfilled' &&
        Array.isArray(mergedRes.value) &&
        mergedRes.value.length > 0
      ) {
        const merged = [...WATCH_PAGE_VIDEOS];
        const existingIds = new Set(merged.map((v) => v.id));
        mergedRes.value.forEach((v) => {
          if (!existingIds.has(v.id)) {
            merged.push(v);
            existingIds.add(v.id);
          }
        });
        setCatalogVideos(merged);
      } else if (propVideos && propVideos.length > 0) {
        const merged = [...WATCH_PAGE_VIDEOS];
        const existingIds = new Set(merged.map((v) => v.id));
        propVideos.forEach((v) => {
          if (!existingIds.has(v.id)) {
            merged.push(v);
            existingIds.add(v.id);
          }
        });
        setCatalogVideos(merged);
      }

      if (vlogsRes.status === 'fulfilled' && vlogsRes.value) {
        setCommunityVlogs(vlogsRes.value.vlogs);
        setFeedCursor(vlogsRes.value.nextCursor);
        setHasMoreRemoteVlogs(vlogsRes.value.hasMore);
      }
      setLoadingFeed(false);
    });

    return () => {
      active = false;
    };
  }, [propVideos, refreshTrigger, localRefreshBump]);

  const handleLoadMoreFeed = useCallback(async () => {
    soundService.playClick();
    setVisibleFeedLimit((prev) => prev + 10);
    if (!hasMoreRemoteVlogs || loadingMoreVlogs || !feedCursor) return;
    setLoadingMoreVlogs(true);
    try {
      const nextPage = await fetchApprovedVlogsPage({ pageSize: 20, cursorCreatedAt: feedCursor });
      if (nextPage.vlogs.length > 0) {
        setCommunityVlogs((prev) => {
          const seen = new Set(prev.map((v) => v.id));
          return [...prev, ...nextPage.vlogs.filter((v) => !seen.has(v.id))];
        });
      }
      setFeedCursor(nextPage.nextCursor);
      setHasMoreRemoteVlogs(nextPage.hasMore);
    } finally {
      setLoadingMoreVlogs(false);
    }
  }, [feedCursor, hasMoreRemoteVlogs, loadingMoreVlogs]);

  // Build unified playable feed across All / Vlogs / Travel / Lifestyle / Entertainment
  // Newly uploaded community vlogs appear FIRST at the top before featured & catalog videos
  const unifiedFeed: WatchFeedVideo[] = useMemo(() => {
    const items: WatchFeedVideo[] = [];
    const seenIds = new Set<string>();

    // 1. Add approved public community vlogs (newest first) so newly uploaded vlogs surface at top
    communityVlogs.forEach((vlog, idx) => {
      if (
        vlog.status !== 'approved' ||
        vlog.visibility === 'private' ||
        vlog.visibility === 'unlisted' ||
        (safeModeEnabled && (vlog.reportCount || 0) >= 3)
      ) {
        return;
      }
      const id = `vlog_${vlog.id}`;
      if (seenIds.has(id)) return;
      const ytId = vlog.videoId ? extractYouTubeId(vlog.videoId) || vlog.videoId : undefined;
      const validYt = isValidYouTubeVideoId(ytId);
      const validDirect = isValidPlayableMediaUrl(vlog.videoUrl) || Boolean(vlog.nativeMediaId);
      if (!validYt && !validDirect) {
        return;
      }
      const isYoutube = vlog.videoType === 'youtube' || (validYt && !validDirect);
      const trackedViews = Math.max(
        typeof vlog.viewCount === 'number' ? vlog.viewCount : 0,
        getTrackedVideoViewCount(vlog.id)
      );
      items.push({
        id,
        title: vlog.title,
        creator: vlog.creatorName || 'JoyEarn Creator',
        creatorUid: vlog.uid,
        creatorAvatar: vlog.creatorPhotoURL,
        category: mapToFeedCategory(vlog.category, vlog.title),
        viewsLabel: formatRealViewsLabel(trackedViews),
        viewCount: trackedViews,
        uploadedAtLabel: formatRelativeDate(vlog.createdAt, idx),
        duration: vlog.duration || '08:30',
        thumbnail: vlog.thumbnail || DEFAULT_THUMBNAIL_FALLBACK,
        summary: vlog.description,
        hashtags: vlog.hashtags || [],
        captionsText: vlog.captionsText,
        points: 25,
        videoType: isYoutube ? 'youtube' : 'native',
        mediaUrl: isValidPlayableMediaUrl(vlog.videoUrl) ? vlog.videoUrl : DEFAULT_FALLBACK_VIDEO_STREAM,
        fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
        youtubeId: isYoutube ? ytId : undefined,
        likeCount: vlog.likeCount || 0,
        commentCount: vlog.commentCount || 0,
        commentPrivacy: vlog.commentPrivacy === 'private' ? 'private' : 'public',
        vlogRef: vlog,
      });
      seenIds.add(id);
    });

    // 2. Add curated featured vlogs below fresh community uploads
    FEATURED_VLOG_FEED_VIDEOS.forEach((featured) => {
      if (seenIds.has(featured.id)) return;
      const realViews = Math.max(featured.viewCount || 0, getTrackedVideoViewCount(featured.id));
      items.push({
        ...featured,
        viewCount: realViews,
        viewsLabel: formatRealViewsLabel(realViews),
      });
      seenIds.add(featured.id);
    });

    // 3. Add merged catalog videos
    catalogVideos.forEach((vid, idx) => {
      if (seenIds.has(vid.id)) return;
      const ytId =
        vid.videoType === 'embed' || (!vid.mediaUrl && vid.videoUrl?.includes('youtu'))
          ? extractYouTubeId(vid.videoUrl || vid.mediaUrl || '') || undefined
          : undefined;
      const validYt = isValidYouTubeVideoId(ytId);
      const rawUrl = vid.mediaUrl || vid.videoUrl;
      const validDirect = isValidPlayableMediaUrl(rawUrl);
      if (!validYt && !validDirect) {
        return;
      }
      const isYoutube = validYt && vid.videoType !== 'native';
      const realViews = Math.max(
        typeof (vid as any).viewCount === 'number' ? (vid as any).viewCount : 0,
        getTrackedVideoViewCount(vid.id)
      );
      items.push({
        id: vid.id,
        title: vid.title,
        creator: vid.author || 'JoyEarn Vlogs',
        creatorUid: 'joyearn_official',
        category: mapToFeedCategory(vid.category, vid.title),
        viewsLabel: formatRealViewsLabel(realViews),
        viewCount: realViews,
        uploadedAtLabel: formatRelativeDate(undefined, idx),
        duration: vid.duration || '04:15',
        thumbnail: vid.thumbnail || DEFAULT_THUMBNAIL_FALLBACK,
        summary: vid.summary,
        points: vid.points || 25,
        videoType: isYoutube ? 'youtube' : 'native',
        mediaUrl: validDirect ? rawUrl : DEFAULT_FALLBACK_VIDEO_STREAM,
        fallbackMediaUrl: vid.fallbackMediaUrl || DEFAULT_FALLBACK_VIDEO_STREAM,
        youtubeId: ytId,
        likeCount: Math.max(0, Number(catalogLikeCounts[vid.id] || 0)),
        commentCount: Math.max(0, Number(catalogCommentCounts[vid.id] || 0)),
        commentPrivacy: 'public',
      });
      seenIds.add(vid.id);
    });

    return items;
  }, [communityVlogs, catalogVideos, catalogLikeCounts, catalogCommentCounts, safeModeEnabled, viewsVersion]);

  // Filtered & sorted list by category, library filter, discovery mode, and live search (#hashtag / @creator / title)
  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const historyEntries = libraryFilter === 'history' || libraryFilter === 'continue'
      ? getWatchHistory(currentUser?.uid)
      : [];
    const historyIds = new Set(historyEntries.map((h) => h.id));
    const continueIds = new Set(
      historyEntries
        .filter((h) => h.progressSeconds > 3 && (h.durationSeconds === 0 || h.progressSeconds < h.durationSeconds - 3))
        .map((h) => h.id)
    );
    const playlistVideoIds = new Set(customPlaylists.flatMap((p) => p.videoIds));

    let list = unifiedFeed.filter((video) => {
      if (selectedCategory !== 'All' && video.category !== selectedCategory) {
        return false;
      }
      if (libraryFilter === 'history' && !historyIds.has(video.id)) return false;
      if (libraryFilter === 'continue' && !continueIds.has(video.id)) return false;
      if (libraryFilter === 'watch_later' && !watchLaterIds.includes(video.id)) return false;
      if (libraryFilter === 'playlists' && !playlistVideoIds.has(video.id) && !savedIds.includes(video.id)) {
        return false;
      }
      if (discoveryMode === 'following') {
        const key = video.creatorUid && video.creatorUid !== 'system_curated' ? video.creatorUid : video.creator;
        if (!followedCreators.includes(key) && !followedCreators.includes(video.creator)) {
          return false;
        }
      }
      if (!q) return true;
      const cleanQ = q.replace(/^[@#]/, '');
      const hashtagMatch = (video.hashtags || []).some((h) => h.toLowerCase().includes(cleanQ));
      return (
        video.title.toLowerCase().includes(q) ||
        video.creator.toLowerCase().includes(cleanQ) ||
        video.category.toLowerCase().includes(cleanQ) ||
        (video.summary || '').toLowerCase().includes(cleanQ) ||
        hashtagMatch
      );
    });

    if (discoveryMode === 'latest') {
      list = [...list].sort((a, b) =>
        (b.vlogRef?.createdAt || '').localeCompare(a.vlogRef?.createdAt || '')
      );
    } else if (discoveryMode === 'trending') {
      list = [...list].sort(
        (a, b) =>
          (b.likeCount || 0) * 3 + (b.viewCount || 0) - ((a.likeCount || 0) * 3 + (a.viewCount || 0))
      );
    } else if (discoveryMode === 'recommended') {
      const watchedSet = new Set(watchedVideoIds);
      list = [...list].sort((a, b) => Number(watchedSet.has(a.id)) - Number(watchedSet.has(b.id)));
    }

    return list;
  }, [
    unifiedFeed,
    selectedCategory,
    searchQuery,
    discoveryMode,
    libraryFilter,
    currentUser?.uid,
    watchLaterIds,
    customPlaylists,
    savedIds,
    followedCreators,
    watchedVideoIds,
  ]);

  const paginatedFeedVideos = useMemo(() => {
    return filteredVideos.slice(0, visibleFeedLimit);
  }, [filteredVideos, visibleFeedLimit]);

  // Open dedicated in-app player & preserve feed scroll position + track real analytics + restore resume position
  const handleSelectVideo = useCallback(
    async (video: WatchFeedVideo) => {
      soundService.playClick();
      light();
      savedScrollTopRef.current = window.scrollY || 0;
      setOpenMenuVideoId(null);
      setActiveVideo(video);
      setPlayerError(null);
      setUsedFallbackStream(false);
      setCurrentTime(0);
      setDurationSec(0);
      setWatchProgressSec(0);
      setIsPlaying(false);
      setIsBuffering(video.videoType === 'native');
      lastAnalyticsTickRef.current = Date.now();

      recordWatchHistory(
        {
          id: video.id,
          vlogId: video.vlogRef?.id,
          title: video.title,
          creatorName: video.creator,
          thumbnail: video.thumbnail,
          duration: video.duration,
          progressSeconds: getResumePosition(video.id, currentUser?.uid),
          durationSeconds: 0,
        },
        currentUser?.uid
      );
      const analyticsTargetId = video.vlogRef?.id || video.id;
      if (analyticsTargetId) {
        void trackVideoViewStart(analyticsTargetId, currentUser?.uid).then(() => {
          setViewsVersion((v) => v + 1);
        });
      }

      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

      if (video.videoType === 'native') {
        if (video.vlogRef) {
          const playable = await getPlayableVlogUrl(video.vlogRef);
          setResolvedNativeUrl(playable || video.mediaUrl || DEFAULT_FALLBACK_VIDEO_STREAM);
        } else {
          setResolvedNativeUrl(video.mediaUrl || DEFAULT_FALLBACK_VIDEO_STREAM);
        }
      } else {
        setResolvedNativeUrl(null);
      }
    },
    [light, currentUser?.uid]
  );

  // Return to feed & restore exact scroll position
  const handleBackToFeed = useCallback(() => {
    soundService.playClick();
    const shouldShowAd =
      !hasAdFree &&
      Boolean(
        activeVideo &&
          (watchedVideoIds.includes(activeVideo.id) || Boolean(rewardClaimedIds[activeVideo.id]))
      ) &&
      adMobManager.shouldTriggerAdAfterFeature('watch', currentUser?.email);
    if (videoRef.current) {
      try {
        videoRef.current.pause();
        videoRef.current.removeAttribute('src');
        videoRef.current.load();
      } catch {}
    }
    setActiveVideo(null);
    setResolvedNativeUrl(null);
    setIsPlaying(false);
    setPlayerError(null);
    requestAnimationFrame(() => {
      window.scrollTo({ top: savedScrollTopRef.current, behavior: 'instant' as ScrollBehavior });
    });
    if (shouldShowAd) {
      void adMobManager.showNativeInterstitial(currentUser?.email);
    }
  }, [activeVideo, currentUser?.email, hasAdFree, rewardClaimedIds, watchedVideoIds]);

  useEffect(() => {
    return () => {
      if (videoRef.current) {
        try {
          videoRef.current.pause();
          videoRef.current.removeAttribute('src');
          videoRef.current.load();
        } catch {}
      }
    };
  }, []);

  // Verified watch activity tracker (marks claimed STRICTLY after ledger verification outcome)
  useEffect(() => {
    if (!activeVideo) return;
    const alreadyHandled =
      watchedVideoIds.includes(activeVideo.id) ||
      Boolean(rewardClaimedIds[activeVideo.id]) ||
      Boolean(rewardPendingIds[activeVideo.id]) ||
      claimingVideoIdsRef.current.has(activeVideo.id);
    if (alreadyHandled) return;

    const shouldTick = activeVideo.videoType === 'youtube' || isPlaying;
    if (!shouldTick) return;

    const resolveOutcomeStatus = (res: unknown): 'committed' | 'queued_offline' | 'duplicate' | 'rejected' => {
      if (typeof res === 'string') {
        if (res === 'queued_offline' || res === 'duplicate' || res === 'rejected' || res === 'committed') {
          return res;
        }
      }
      if (res && typeof res === 'object' && 'status' in res) {
        const st = (res as { status?: string }).status;
        if (st === 'queued_offline' || st === 'duplicate' || st === 'rejected' || st === 'committed') {
          return st;
        }
      }
      return 'committed';
    };

    const timer = setInterval(() => {
      setWatchProgressSec((prev) => {
        const next = prev + 1;
        if (next >= REQUIRED_WATCH_SECONDS) {
          clearInterval(timer);
          const vidId = activeVideo.id;
          const vidPoints = activeVideo.points;
          const vidTitle = activeVideo.title;
          if (!claimingVideoIdsRef.current.has(vidId)) {
            claimingVideoIdsRef.current.add(vidId);
            void Promise.resolve(onEarnPoints(vidPoints, `Watched: ${vidTitle}`))
              .then((outcome) => {
                const status = resolveOutcomeStatus(outcome);
                if (status === 'queued_offline') {
                  setRewardPendingIds((map) => ({ ...map, [vidId]: true }));
                } else if (status === 'rejected') {
                  showToast('Unable to verify watch reward right now.');
                } else {
                  setRewardPendingIds((map) => {
                    if (!map[vidId]) return map;
                    const nextMap = { ...map };
                    delete nextMap[vidId];
                    return nextMap;
                  });
                  setRewardClaimedIds((map) => ({ ...map, [vidId]: true }));
                  onCompleteVideo?.(vidId);
                  success();
                  showToast(`+${vidPoints} JoyPoints verified & earned!`);
                }
              })
              .finally(() => {
                claimingVideoIdsRef.current.delete(vidId);
              });
          }
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [
    activeVideo,
    isPlaying,
    watchedVideoIds,
    rewardClaimedIds,
    rewardPendingIds,
    onEarnPoints,
    onCompleteVideo,
    success,
    showToast,
  ]);

  // Native video player controls
  const togglePlayPause = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {
        setPlayerError('Tap play again to start playback.');
      });
    } else {
      el.pause();
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setIsMuted(el.muted);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = videoRef.current;
    const nextTime = Number(e.target.value);
    if (el && Number.isFinite(nextTime)) {
      el.currentTime = nextTime;
      setCurrentTime(nextTime);
    }
  };

  const handleFullscreen = () => {
    const target = playerContainerRef.current || videoRef.current;
    if (!target) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
      try {
        (screen.orientation as any)?.unlock?.();
      } catch {}
    } else if (target.requestFullscreen) {
      target
        .requestFullscreen()
        .then(() => {
          try {
            (screen.orientation as any)?.lock?.('landscape')?.catch?.(() => {});
          } catch {}
        })
        .catch(() => {});
    }
  };

  const handleVideoError = () => {
    if (!activeVideo) return;
    if (!usedFallbackStream && activeVideo.fallbackMediaUrl && resolvedNativeUrl !== activeVideo.fallbackMediaUrl) {
      setUsedFallbackStream(true);
      setResolvedNativeUrl(activeVideo.fallbackMediaUrl);
      setIsBuffering(true);
      return;
    }
    setIsBuffering(false);
    setPlayerError('Unable to load this video stream right now. Please check your connection and tap Retry.');
  };

  // Three-dot menu & player actions
  const toggleSavePlaylist = (video: WatchFeedVideo) => {
    soundService.playClick();
    light();
    const exists = savedIds.includes(video.id);
    const nextSaved = !exists;
    setSavedIds((prev) => {
      const next = nextSaved
        ? Array.from(new Set([video.id, ...prev]))
        : prev.filter((id) => id !== video.id);
      try {
        localStorage.setItem(savedPlaylistStorageKey, JSON.stringify(next));
      } catch {}
      return next;
    });
    showToast(exists ? 'Removed from your playlist' : 'Saved to your playlist');
    setOpenMenuVideoId(null);
    if (currentUser?.uid) {
      void toggleSavedItemOnServer(video.id, 'playlist', nextSaved, currentUser.uid).then((res) => {
        if (res?.savedIds) {
          setSavedIds(res.savedIds);
        }
      });
    }
  };

  const toggleLikeVideo = async (video: WatchFeedVideo) => {
    soundService.playClick();
    light();
    if (likingIdsRef.current.has(video.id)) return;

    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'like videos');
    if (!authCheck.ok || !authCheck.user) {
      showToast(authCheck.error || 'Please sign in to your JoyEarn account to like videos.');
      onOpenAuth?.();
      return;
    }

    const rawTargetId = video.vlogRef?.id || video.id;
    const baseCount =
      video.vlogRef?.likeCount ??
      catalogLikeCounts[rawTargetId] ??
      video.likeCount ??
      0;

    likingIdsRef.current.add(video.id);
    try {
      const res = await toggleVlogLike(rawTargetId, authCheck.user.uid, {
        allowCatalogFallback: true,
        baseCount,
      });
      if (res.error) {
        showToast(res.error);
        return;
      }

      setLikedIds((prev) => {
        const next = res.liked
          ? Array.from(new Set([...prev, video.id]))
          : prev.filter((id) => id !== video.id);
        return next;
      });
      setCatalogLikeCounts((prev) => ({
        ...prev,
        [rawTargetId]: res.likeCount,
      }));
      if (video.vlogRef) {
        setCommunityVlogs((prev) =>
          prev.map((v) =>
            v.id === video.vlogRef!.id ? { ...v, likeCount: res.likeCount } : v
          )
        );
      }
      setActiveVideo((curr) =>
        curr && curr.id === video.id
          ? {
              ...curr,
              likeCount: res.likeCount,
              vlogRef: curr.vlogRef
                ? { ...curr.vlogRef, likeCount: res.likeCount }
                : curr.vlogRef,
            }
          : curr
      );
      if (res.liked) {
        recordDailyFeatureActivity(authCheck.user.uid, 'feature_vlog_engage');
      }
    } finally {
      likingIdsRef.current.delete(video.id);
    }
  };

  const handleToggleFollow = (video: WatchFeedVideo) => {
    soundService.playClick();
    light();
    const creatorKey = video.vlogRef?.uid && video.vlogRef.uid !== 'system_curated'
      ? video.vlogRef.uid
      : video.creator;
    const res = toggleFollowCreator(creatorKey, currentUser?.uid);
    setFollowedCreators(res.creators);
    showToast(res.following ? `Following ${video.creator}` : `Unfollowed ${video.creator}`);
  };

  const handleSubmitComment = async (e: React.FormEvent, overrideTarget?: WatchFeedVideo | null) => {
    e.preventDefault();
    const targetVideo = overrideTarget || activeVideo || quickCommentsVideo;
    if (!targetVideo || submittingComment) return;
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'comment');
    if (!authCheck.ok || !authCheck.user) {
      setCommentError(authCheck.error || 'Please sign in to your JoyEarn account to comment.');
      onOpenAuth?.();
      return;
    }

    setSubmittingComment(true);
    setCommentError(null);
    try {
      const targetId = targetVideo.vlogRef?.id || targetVideo.id;
      const res = await addVlogComment({
        vlogId: targetId,
        uid: authCheck.user.uid,
        authorName: currentUser?.displayName || authCheck.user.displayName || 'JoyEarn Learner',
        authorPhotoURL: currentUser?.photoURL || authCheck.user.photoURL || '',
        text: commentInput,
        parentId: replyingToComment?.id,
        vlogHint: targetVideo.vlogRef || null,
      });

      if (!res.success || !res.comment) {
        setCommentError(res.error || 'Could not post comment.');
        return;
      }

      soundService.playClick();
      setCommentInput('');
      setReplyingToComment(null);
      setVideoComments((prev) => [res.comment!, ...prev]);
      if (typeof res.commentCount === 'number') {
        const nextCount = res.commentCount;
        if (targetVideo.vlogRef) {
          setCommunityVlogs((prev) =>
            prev.map((v) =>
              v.id === targetVideo.vlogRef!.id ? { ...v, commentCount: nextCount } : v
            )
          );
        } else {
          setCatalogCommentCounts((prev) => ({ ...prev, [targetVideo.id]: nextCount }));
        }
      }
      recordDailyFeatureActivity(authCheck.user.uid, 'feature_vlog_engage');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (comment: ReelComment, targetVideo: WatchFeedVideo) => {
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'delete comments');
    if (!authCheck.ok || !authCheck.user) return;
    soundService.playClick();
    const res = await deleteVlogComment({
      vlogId: targetVideo.vlogRef?.id || targetVideo.id,
      commentId: comment.id,
      requesterUid: authCheck.user.uid,
    });
    if (!res.success) {
      showToast(res.error || 'Could not delete comment.');
      return;
    }
    setVideoComments((prev) => prev.filter((c) => c.id !== comment.id));
    if (typeof res.commentCount === 'number') {
      const nextCount = res.commentCount;
      if (targetVideo.vlogRef) {
        setCommunityVlogs((prev) =>
          prev.map((v) =>
            v.id === targetVideo.vlogRef!.id ? { ...v, commentCount: nextCount } : v
          )
        );
      } else {
        setCatalogCommentCounts((prev) => ({ ...prev, [targetVideo.id]: nextCount }));
      }
    }
    showToast('Comment deleted.');
  };

  const handleReportComment = async (comment: ReelComment, targetVideo: WatchFeedVideo) => {
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'report comments');
    if (!authCheck.ok || !authCheck.user) {
      showToast(authCheck.error || 'Please sign in to your JoyEarn account to report comments.');
      onOpenAuth?.();
      return;
    }
    soundService.playClick();
    const res = await reportVlogComment({
      vlogId: targetVideo.vlogRef?.id || targetVideo.id,
      commentId: comment.id,
      reporterUid: authCheck.user.uid,
      reason: 'offensive language',
    });
    if (res.autoHidden) {
      setVideoComments((prev) => prev.filter((c) => c.id !== comment.id));
      showToast('Comment hidden after multiple safety reports.');
    } else {
      showToast('Comment reported for safety review.');
    }
  };

  const handleToggleCommentPrivacy = async (
    targetVideo: WatchFeedVideo,
    nextPrivacy: 'public' | 'private'
  ) => {
    if (!targetVideo.vlogRef || !currentUser?.uid || updatingCommentPrivacy) return;
    if (targetVideo.vlogRef.uid !== currentUser.uid) return;
    setUpdatingCommentPrivacy(true);
    try {
      const res = await updateVlogCommentPrivacy({
        vlogId: targetVideo.vlogRef.id,
        ownerUid: currentUser.uid,
        commentPrivacy: nextPrivacy,
      });
      if (!res.success) {
        showToast(res.error || 'Could not update comment privacy.');
        return;
      }
      setCommunityVlogs((prev) =>
        prev.map((v) =>
          v.id === targetVideo.vlogRef!.id ? { ...v, commentPrivacy: nextPrivacy } : v
        )
      );
      setActiveVideo((curr) =>
        curr && curr.id === targetVideo.id
          ? {
              ...curr,
              commentPrivacy: nextPrivacy,
              vlogRef: curr.vlogRef ? { ...curr.vlogRef, commentPrivacy: nextPrivacy } : curr.vlogRef,
            }
          : curr
      );
      setQuickCommentsVideo((curr) =>
        curr && curr.id === targetVideo.id
          ? {
              ...curr,
              commentPrivacy: nextPrivacy,
              vlogRef: curr.vlogRef ? { ...curr.vlogRef, commentPrivacy: nextPrivacy } : curr.vlogRef,
            }
          : curr
      );
      setCommentsMeta((prev) => (prev ? { ...prev, privacy: nextPrivacy } : prev));
      showToast(
        nextPrivacy === 'private'
          ? 'Comments set to Private (Only you can view comments; vlog stays Public).'
          : 'Comments set to Public.'
      );
    } finally {
      setUpdatingCommentPrivacy(false);
    }
  };

  const handleShareVideo = async (video: WatchFeedVideo) => {
    soundService.playClick();
    setOpenMenuVideoId(null);
    const shareText = `Watch "${video.title}" by ${video.creator} on JoyEarn!`;
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: video.title, text: shareText, url: shareUrl });
        showToast('Shared successfully');
        return;
      } catch {
        // User cancelled or share unsupported — fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      showToast('Video link copied to clipboard');
    } catch {
      showToast('Ready to share: ' + video.title);
    }
  };

  const handleSubmitReport = async () => {
    if (!reportingVideo) return;
    setSubmittingReport(true);
    try {
      if (reportingVideo.vlogRef) {
        await reportVlog(
          reportingVideo.vlogRef.id,
          selectedReportReason,
          currentUser?.uid || 'guest_user'
        );
      } else {
        const raw = localStorage.getItem(REPORTED_VIDEOS_KEY);
        const list = raw ? JSON.parse(raw) : [];
        list.push({
          videoId: reportingVideo.id,
          reason: selectedReportReason,
          reportedAt: new Date().toISOString(),
        });
        localStorage.setItem(REPORTED_VIDEOS_KEY, JSON.stringify(list));
      }
      showToast('Report submitted. Thank you for keeping JoyEarn safe.');
    } catch {
      showToast('Report saved for review.');
    } finally {
      setSubmittingReport(false);
      setReportingVideo(null);
    }
  };

  // Up-next videos when inside the player
  const upNextVideos = useMemo(() => {
    if (!activeVideo) return [];
    const sameCategory = unifiedFeed.filter(
      (v) => v.id !== activeVideo.id && v.category === activeVideo.category
    );
    const others = unifiedFeed.filter(
      (v) => v.id !== activeVideo.id && v.category !== activeVideo.category
    );
    return [...sameCategory, ...others].slice(0, 6);
  }, [activeVideo, unifiedFeed]);

  // Privacy-enhanced YouTube embed URL (respects Data Saver)
  const youtubeEmbedSrc = useMemo(() => {
    if (!activeVideo || activeVideo.videoType !== 'youtube' || !activeVideo.youtubeId) {
      return null;
    }
    const policy = resolveVideoPlaybackPolicy(getDataSaverPreferences(), getNetworkProfile());
    return buildYouTubeEmbedUrl(activeVideo.youtubeId, policy);
  }, [activeVideo]);

  const userInitial = (currentUser?.displayName || currentUser?.email || 'J')
    .charAt(0)
    .toUpperCase();

  // ============================================================================
  // DEDICATED IN-APP VIDEO PLAYER VIEW
  // ============================================================================
  if (activeVideo) {
    const isLiked = likedIds.includes(activeVideo.id);
    const isRewarded =
      watchedVideoIds.includes(activeVideo.id) || Boolean(rewardClaimedIds[activeVideo.id]);
    const isRewardPending = !isRewarded && Boolean(rewardPendingIds[activeVideo.id]);
    const rewardPct = isRewarded
      ? 100
      : isRewardPending
      ? 100
      : Math.min(100, Math.round((watchProgressSec / REQUIRED_WATCH_SECONDS) * 100));

    return (
      <div className="min-h-screen bg-white text-slate-900 pb-24 max-w-lg mx-auto w-full">
        {/* Sticky Player Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-pink-100 px-4 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleBackToFeed}
            className="flex items-center gap-2 text-slate-900 hover:text-[#ec0078] font-bold text-sm tap-bounce"
            aria-label="Back to Vlogs feed"
          >
            <span className="w-9 h-9 rounded-full bg-pink-50 flex items-center justify-center text-[#ec0078]">
              <ArrowLeft className="w-5 h-5" />
            </span>
            <span>Back</span>
          </button>

          <span className="text-sm font-black text-slate-900 truncate">JoyEarn</span>

          <button
            type="button"
            onClick={() => handleShareVideo(activeVideo)}
            className="w-9 h-9 rounded-full bg-pink-50 hover:bg-pink-100 flex items-center justify-center text-slate-800 tap-bounce"
            aria-label="Share video"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </header>

        {/* 16:9 In-App Video Player Stage */}
        <div
          ref={playerContainerRef}
          className="relative w-full aspect-video bg-black overflow-hidden"
        >
          {activeVideo.videoType === 'youtube' && youtubeEmbedSrc ? (
            <iframe
              src={youtubeEmbedSrc}
              title={activeVideo.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : (
            <>
              <video
                ref={videoRef}
                key={resolvedNativeUrl || activeVideo.id}
                src={resolvedNativeUrl || DEFAULT_FALLBACK_VIDEO_STREAM}
                poster={activeVideo.thumbnail}
                playsInline
                autoPlay
                className={`w-full h-full object-contain bg-black ${
                  playbackQuality === '480p' ? 'contrast-100' : ''
                }`}
                onClick={togglePlayPause}
                onPlay={() => {
                  setIsPlaying(true);
                  setIsBuffering(false);
                  setPlayerError(null);
                }}
                onPause={() => setIsPlaying(false)}
                onWaiting={() => setIsBuffering(true)}
                onCanPlay={() => setIsBuffering(false)}
                onLoadedMetadata={(e) => {
                  const target = e.currentTarget;
                  if (Number.isFinite(target.duration)) {
                    setDurationSec(target.duration);
                    const resumePos = getResumePosition(activeVideo.id, currentUser?.uid);
                    if (resumePos > 2 && resumePos < target.duration - 2) {
                      target.currentTime = resumePos;
                      setCurrentTime(resumePos);
                    }
                  }
                }}
                onTimeUpdate={(e) => {
                  const ct = e.currentTarget.currentTime;
                  const dur = e.currentTarget.duration || 0;
                  setCurrentTime(ct);
                  saveResumePosition(activeVideo.id, ct, dur, currentUser?.uid);
                  const now = Date.now();
                  if (activeVideo.vlogRef?.id && now - lastAnalyticsTickRef.current >= 5000) {
                    lastAnalyticsTickRef.current = now;
                    void trackVideoWatchSeconds(activeVideo.vlogRef.id, 5, currentUser?.uid, false);
                  }
                }}
                onEnded={() => {
                  if (activeVideo.vlogRef?.id) {
                    void trackVideoWatchSeconds(activeVideo.vlogRef.id, 2, currentUser?.uid, true);
                  }
                  if (autoplayNext && upNextVideos.length > 0) {
                    void handleSelectVideo(upNextVideos[0]);
                  }
                }}
                onError={handleVideoError}
              />

              {/* Captions / Subtitles Overlay */}
              {captionsEnabled && (activeVideo.captionsText || activeVideo.summary) && (
                <div className="pointer-events-none absolute bottom-14 inset-x-4 text-center">
                  <span className="inline-block bg-black/75 text-white text-xs font-semibold px-3 py-1 rounded-lg max-w-full line-clamp-2">
                    {activeVideo.captionsText || activeVideo.summary}
                  </span>
                </div>
              )}

              {/* Buffering Overlay */}
              {isBuffering && !playerError && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/35 pointer-events-none">
                  <Loader2 className="w-10 h-10 text-white animate-spin" />
                </div>
              )}

              {/* Error Fallback Overlay */}
              {playerError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 text-white p-5 text-center gap-3">
                  <p className="text-sm font-semibold max-w-xs">{playerError}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setPlayerError(null);
                      setIsBuffering(true);
                      if (videoRef.current) {
                        videoRef.current.load();
                        videoRef.current.play().catch(() => {});
                      }
                    }}
                    className="px-4 py-2 rounded-full bg-[#ec0078] text-white text-xs font-bold flex items-center gap-1.5 tap-bounce"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Retry Playback</span>
                  </button>
                </div>
              )}

              {/* Custom Bottom Controls Bar */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3 pt-6 pb-2.5 flex flex-col gap-1.5">
                <input
                  type="range"
                  min={0}
                  max={durationSec || 100}
                  step={0.1}
                  value={Math.min(currentTime, durationSec || 100)}
                  onChange={handleSeek}
                  aria-label="Seek video progress"
                  className="w-full h-1.5 accent-[#ec0078] cursor-pointer rounded-lg"
                />
                <div className="flex items-center justify-between text-white gap-1">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={togglePlayPause}
                      className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
                      aria-label={isPlaying ? 'Pause' : 'Play'}
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4 fill-white" />
                      ) : (
                        <Play className="w-4 h-4 fill-white ml-0.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={toggleMute}
                      className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
                      aria-label={isMuted ? 'Unmute' : 'Mute'}
                    >
                      {isMuted ? (
                        <VolumeX className="w-4 h-4" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </button>
                    <span className="text-[11px] font-semibold tabular-nums text-white/90">
                      {formatSeconds(currentTime)} / {durationSec > 0 ? formatSeconds(durationSec) : activeVideo.duration}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCaptionsEnabled((p) => !p)}
                      aria-label="Toggle captions"
                      title="Toggle captions"
                      className={`px-2 py-1 rounded text-[10px] font-black border ${
                        captionsEnabled
                          ? 'bg-[#ec0078] border-[#ec0078] text-white'
                          : 'bg-white/15 border-white/20 text-white/80'
                      }`}
                    >
                      CC
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPlaybackQuality((q) =>
                          q === 'auto' ? '720p' : q === '720p' ? '480p' : 'auto'
                        )
                      }
                      aria-label="Select video quality"
                      title="Video Quality"
                      className="px-2 py-1 rounded bg-white/15 hover:bg-white/25 text-[10px] font-bold uppercase"
                    >
                      {playbackQuality}
                    </button>
                    <button
                      type="button"
                      onClick={handleFullscreen}
                      className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
                      aria-label="Fullscreen Landscape"
                      title="Fullscreen"
                    >
                      <Maximize className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Video Info & Controls */}
        <div className="px-4 pt-4 pb-3 space-y-3 border-b border-pink-100">
          <h1 className="text-[17px] font-bold text-slate-900 leading-snug">
            {activeVideo.title}
          </h1>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() =>
                setChannelTarget({
                  uid: activeVideo.creatorUid || activeVideo.creator,
                  name: activeVideo.creator,
                  avatar: activeVideo.creatorAvatar,
                })
              }
              className="flex items-center gap-2.5 min-w-0 text-left hover:opacity-90"
            >
              {activeVideo.creatorAvatar ? (
                <img
                  src={activeVideo.creatorAvatar}
                  alt={activeVideo.creator}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-pink-200 shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-[#ec0078] flex items-center justify-center shrink-0 shadow-xs">
                  <Play className="w-4 h-4 text-white fill-white ml-0.5" />
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate hover:text-[#ec0078]">
                  {activeVideo.creator}
                </p>
                <p className="text-xs text-slate-500">
                  {activeVideo.viewsLabel} • {activeVideo.uploadedAtLabel}
                </p>
              </div>
            </button>

            {(() => {
              const creatorKey =
                activeVideo.vlogRef?.uid && activeVideo.vlogRef.uid !== 'system_curated'
                  ? activeVideo.vlogRef.uid
                  : activeVideo.creator;
              const isFollowing = followedCreators.includes(creatorKey);
              return (
                <button
                  type="button"
                  onClick={() => handleToggleFollow(activeVideo)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 shrink-0 transition-colors tap-bounce ${
                    isFollowing
                      ? 'bg-pink-50 text-[#ec0078] border border-pink-200'
                      : 'bg-[#ec0078] text-white shadow-xs'
                  }`}
                >
                  {isFollowing ? (
                    <UserCheck className="w-3.5 h-3.5" />
                  ) : (
                    <UserPlus className="w-3.5 h-3.5" />
                  )}
                  <span>{isFollowing ? 'Following' : 'Follow'}</span>
                </button>
              );
            })()}
          </div>

          {/* Clickable Hashtags */}
          {activeVideo.hashtags && activeVideo.hashtags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {activeVideo.hashtags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setSearchQuery(tag);
                    setSearchOpen(true);
                    handleBackToFeed();
                  }}
                  className="text-[11px] font-bold text-[#ec0078] hover:underline"
                >
                  {tag}
                </button>
              ))}
            </div>
          )}

          {/* Action Chips */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
            <button
              type="button"
              onClick={() => toggleLikeVideo(activeVideo)}
              className={`px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors ${
                isLiked
                  ? 'bg-[#ec0078] text-white'
                  : 'bg-[#fce7f3] text-[#831843] hover:bg-[#fbcfe8]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-white' : ''}`} />
              <span>
                {isLiked ? 'Liked' : 'Like'} ({activeVideo.vlogRef?.likeCount ?? activeVideo.likeCount ?? 0})
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setCommentsOpen((prev) => !prev);
              }}
              className={`px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors ${
                commentsOpen
                  ? 'bg-[#ec0078] text-white'
                  : 'bg-[#fce7f3] text-[#831843] hover:bg-[#fbcfe8]'
              }`}
            >
              {(commentsMeta?.privacy ?? activeVideo.commentPrivacy) === 'private' ? (
                <Lock className="w-3.5 h-3.5" />
              ) : (
                <MessageCircle className="w-3.5 h-3.5" />
              )}
              <span>
                Comments ({Math.max(videoComments.length, activeVideo.vlogRef?.commentCount ?? activeVideo.commentCount ?? 0)})
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                const res = toggleWatchLater(activeVideo.id, currentUser?.uid);
                setWatchLaterIds(res.ids);
                showToast(res.saved ? 'Added to Watch Later' : 'Removed from Watch Later');
              }}
              className={`px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors ${
                watchLaterIds.includes(activeVideo.id)
                  ? 'bg-[#ec0078] text-white'
                  : 'bg-[#fce7f3] text-[#831843] hover:bg-[#fbcfe8]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{watchLaterIds.includes(activeVideo.id) ? 'Watch Later ✓' : 'Watch Later'}</span>
            </button>

            <button
              type="button"
              onClick={() => setPlaylistSheetVideo(activeVideo)}
              className="px-3.5 py-2 rounded-full text-xs font-bold bg-[#fce7f3] text-[#831843] hover:bg-[#fbcfe8] flex items-center gap-1.5 shrink-0"
            >
              <ListVideo className="w-3.5 h-3.5" />
              <span>Playlist</span>
            </button>

            <button
              type="button"
              onClick={() => handleShareVideo(activeVideo)}
              className="px-3.5 py-2 rounded-full text-xs font-bold bg-[#fce7f3] text-[#831843] hover:bg-[#fbcfe8] flex items-center gap-1.5 shrink-0"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setReportingVideo(activeVideo);
              }}
              className="px-3.5 py-2 rounded-full text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 flex items-center gap-1.5 shrink-0"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Report</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setSafetyModalState({
                  open: true,
                  tab: 'copyright',
                  vlogId: activeVideo.vlogRef?.id || activeVideo.id,
                  vlogTitle: activeVideo.title,
                })
              }
              className="px-3.5 py-2 rounded-full text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 flex items-center gap-1.5 shrink-0"
            >
              <Copyright className="w-3.5 h-3.5" />
              <span>Copyright</span>
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
            <span>Autoplay Next Video</span>
            <button
              type="button"
              onClick={() => setAutoplayNext((p) => !p)}
              className={`px-2.5 py-0.5 rounded-full font-bold ${
                autoplayNext ? 'bg-[#ec0078] text-white' : 'bg-slate-200 text-slate-600'
              }`}
            >
              {autoplayNext ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* Expandable Safe Comments Panel with User-Controlled Privacy & Nested Replies */}
          {commentsOpen && (() => {
            const isOwner = Boolean(
              currentUser?.uid &&
                currentUser.uid !== 'guest' &&
                activeVideo.vlogRef?.uid === currentUser.uid
            );
            const currentPrivacy = commentsMeta?.privacy ?? activeVideo.commentPrivacy ?? 'public';
            const canView = commentsMeta ? commentsMeta.canView : currentPrivacy === 'public' || isOwner;
            const canPost = commentsMeta ? commentsMeta.canPost : currentPrivacy === 'public' || isOwner;
            const topLevelComments = videoComments.filter((c) => !c.parentId);
            const repliesByParent = videoComments.reduce<Record<string, ReelComment[]>>((acc, c) => {
              if (c.parentId) {
                acc[c.parentId] = acc[c.parentId] || [];
                acc[c.parentId].push(c);
              }
              return acc;
            }, {});

            return (
              <div className="rounded-2xl bg-pink-50/60 border border-pink-100 p-3.5 space-y-3">
                {/* Owner Privacy Control Bar */}
                {isOwner && activeVideo.vlogRef && (
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-pink-200/70">
                    <span className="text-[11px] font-bold text-[#831843] flex items-center gap-1">
                      {currentPrivacy === 'private' ? (
                        <Lock className="w-3.5 h-3.5" />
                      ) : (
                        <Globe className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {currentPrivacy === 'private' ? 'Private Comments (Only You)' : 'Public Comments'}
                      </span>
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={updatingCommentPrivacy}
                        onClick={() => handleToggleCommentPrivacy(activeVideo, 'public')}
                        className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold border ${
                          currentPrivacy === 'public'
                            ? 'bg-[#ec0078] text-white border-[#ec0078]'
                            : 'bg-white text-slate-700 border-pink-200'
                        }`}
                      >
                        Public
                      </button>
                      <button
                        type="button"
                        disabled={updatingCommentPrivacy}
                        onClick={() => handleToggleCommentPrivacy(activeVideo, 'private')}
                        className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold border ${
                          currentPrivacy === 'private'
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-pink-200'
                        }`}
                      >
                        Private
                      </button>
                    </div>
                  </div>
                )}

                {loadingComments ? (
                  <div className="py-4 flex items-center justify-center gap-2 text-xs text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin text-[#ec0078]" />
                    <span>Loading comments...</span>
                  </div>
                ) : !canView ? (
                  <div className="bg-white rounded-xl border border-pink-200 p-4 text-center space-y-1.5">
                    <Lock className="w-5 h-5 text-[#ec0078] mx-auto" />
                    <p className="text-xs font-bold text-slate-900">
                      Comments are private for this vlog.
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Only the vlog owner can view comments on this video.
                    </p>
                  </div>
                ) : (
                  <>
                    {canPost && (
                      <form onSubmit={(e) => handleSubmitComment(e, activeVideo)} className="space-y-1.5">
                        {replyingToComment && (
                          <div className="flex items-center justify-between text-[11px] font-bold text-[#831843] bg-white px-2.5 py-1 rounded-lg border border-pink-200">
                            <span>Replying to @{replyingToComment.authorName}</span>
                            <button
                              type="button"
                              onClick={() => setReplyingToComment(null)}
                              className="text-slate-500 hover:text-rose-600"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            maxLength={400}
                            disabled={submittingComment}
                            value={commentInput}
                            onChange={(e) => setCommentInput(e.target.value)}
                            placeholder="Write a kind comment (tag @name to mention)..."
                            className="flex-1 rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#ec0078]"
                          />
                          <button
                            type="submit"
                            disabled={submittingComment}
                            className="px-3 py-2 rounded-xl bg-[#ec0078] text-white text-xs font-bold flex items-center gap-1 shrink-0 disabled:opacity-50"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>{submittingComment ? 'Posting...' : 'Post'}</span>
                          </button>
                        </div>
                      </form>
                    )}
                    {commentError && (
                      <p className="text-[11px] font-semibold text-rose-600">{commentError}</p>
                    )}
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {topLevelComments.length === 0 ? (
                        <p className="text-xs text-slate-500">Be the first to leave a comment!</p>
                      ) : (
                        topLevelComments.map((c) => {
                          const canDelete = Boolean(
                            currentUser?.uid && (c.uid === currentUser.uid || isOwner)
                          );
                          const childReplies = repliesByParent[c.id] || [];
                          return (
                            <div key={c.id} className="space-y-1.5">
                              <div className="bg-white rounded-xl px-3 py-2 border border-pink-100/80 flex items-start gap-2.5">
                                {c.authorPhotoURL ? (
                                  <img
                                    src={c.authorPhotoURL}
                                    alt={c.authorName}
                                    className="w-7 h-7 rounded-full object-cover shrink-0 border border-pink-200"
                                  />
                                ) : (
                                  <div className="w-7 h-7 rounded-full bg-pink-100 text-[#ec0078] flex items-center justify-center text-[11px] font-black shrink-0">
                                    {(c.authorName || 'J').charAt(0).toUpperCase()}
                                  </div>
                                )}
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between gap-2">
                                    <p className="text-[11px] font-extrabold text-[#831843] truncate">
                                      {c.authorName}
                                    </p>
                                    <div className="flex items-center gap-1.5 shrink-0">
                                      {canPost && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setReplyingToComment(c);
                                            const handle = c.authorName.replace(/\s+/g, '');
                                            if (!commentInput.includes(`@${handle}`)) {
                                              setCommentInput(`@${handle} `);
                                            }
                                          }}
                                          className="text-[10.5px] font-bold text-[#ec0078] hover:underline flex items-center gap-0.5"
                                        >
                                          <CornerDownRight className="w-3 h-3" />
                                          <span>Reply</span>
                                        </button>
                                      )}
                                      {canDelete && (
                                        <button
                                          type="button"
                                          onClick={() => handleDeleteComment(c, activeVideo)}
                                          aria-label="Delete comment"
                                          title="Delete comment"
                                          className="text-slate-400 hover:text-rose-600 p-0.5"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      )}
                                      {currentUser?.uid !== c.uid && (
                                        <button
                                          type="button"
                                          onClick={() => handleReportComment(c, activeVideo)}
                                          aria-label="Report comment"
                                          title="Report comment"
                                          className="text-slate-400 hover:text-amber-600 p-0.5"
                                        >
                                          <Flag className="w-3 h-3" />
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                  <p className="text-xs text-slate-700 mt-0.5 break-words">{c.text}</p>
                                </div>
                              </div>

                              {childReplies.map((reply) => (
                                <div
                                  key={reply.id}
                                  className="ml-6 bg-white/90 rounded-xl px-3 py-2 border border-pink-100 flex items-start gap-2"
                                >
                                  <CornerDownRight className="w-3.5 h-3.5 text-[#ec0078] shrink-0 mt-0.5" />
                                  <div className="flex-1 min-w-0">
                                    <p className="text-[11px] font-extrabold text-[#831843]">
                                      {reply.authorName}
                                    </p>
                                    <p className="text-xs text-slate-700 break-words">{reply.text}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })()}

          {/* Preserved Watch Reward Progress Pill (Strictly synchronized with verification outcome) */}
          <div
            className={`rounded-2xl border px-3.5 py-2.5 ${
              isRewardPending
                ? 'bg-amber-50/90 border-amber-200'
                : 'bg-pink-50/80 border-pink-100'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-bold mb-1.5">
              <span className={`${isRewardPending ? 'text-amber-900' : 'text-[#831843]'} flex items-center gap-1.5`}>
                {isRewarded ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : isRewardPending ? (
                  <Clock className="w-4 h-4 text-amber-600" />
                ) : (
                  <Sparkles className="w-4 h-4 text-[#ec0078]" />
                )}
                <span>
                  {isRewarded
                    ? `Reward Claimed (+${activeVideo.points} Pts)`
                    : isRewardPending
                    ? `Reward Pending Verification (+${activeVideo.points} Pts)`
                    : `Keep watching to earn +${activeVideo.points} Pts`}
                </span>
              </span>
              <span
                className={`tabular-nums ${
                  isRewardPending ? 'text-amber-700' : isRewarded ? 'text-emerald-700' : 'text-[#ec0078]'
                }`}
              >
                {isRewardPending ? 'Pending' : `${rewardPct}%`}
              </span>
            </div>
            <div
              className={`w-full h-1.5 rounded-full overflow-hidden ${
                isRewardPending ? 'bg-amber-200/70' : 'bg-pink-200/70'
              }`}
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isRewarded ? 'bg-emerald-500' : isRewardPending ? 'bg-amber-500' : 'bg-[#ec0078]'
                }`}
                style={{ width: `${rewardPct}%` }}
              />
            </div>
          </div>

          {activeVideo.summary && (
            <p className="text-xs text-slate-600 leading-relaxed">{activeVideo.summary}</p>
          )}
        </div>

        {/* Up Next Feed */}
        <div className="px-4 pt-4">
          <h2 className="text-sm font-extrabold text-slate-900 mb-3">Up Next</h2>
          <div className="space-y-4">
            {upNextVideos.map((vid) => (
              <button
                key={vid.id}
                type="button"
                onClick={() => handleSelectVideo(vid)}
                className="w-full flex items-start gap-3 text-left group tap-bounce"
              >
                <div className="relative w-36 aspect-video rounded-xl overflow-hidden bg-slate-100 shrink-0">
                  <img
                    src={vid.thumbnail}
                    alt={vid.title}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = DEFAULT_THUMBNAIL_FALLBACK;
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-1.5 right-1.5 bg-black/75 text-white text-[10px] font-bold px-1.5 py-0.5 rounded tabular-nums">
                    {vid.duration}
                  </span>
                </div>
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="text-[13.5px] font-bold text-slate-900 line-clamp-2 leading-snug">
                    {vid.title}
                  </p>
                  <p className="text-[11.5px] text-slate-500 mt-1 truncate">
                    {vid.creator} • {vid.viewsLabel}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Report Modal */}
        {reportingVideo && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
            <div className="bg-white rounded-3xl w-full max-w-md p-5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base text-slate-900">Report Video</h3>
                <button
                  type="button"
                  onClick={() => setReportingVideo(null)}
                  className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-slate-500 line-clamp-1">{reportingVideo.title}</p>
              <div className="space-y-2">
                {VLOG_REPORT_REASONS.map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => setSelectedReportReason(reason)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors capitalize ${
                      selectedReportReason === reason
                        ? 'border-[#ec0078] bg-pink-50 text-[#831843]'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {reason}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={submittingReport}
                onClick={handleSubmitReport}
                className="w-full py-3 rounded-full bg-[#ec0078] text-white font-bold text-sm hover:bg-[#d1006a] disabled:opacity-60"
              >
                {submittingReport ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </div>
        )}

        {/* Toast Feedback */}
        {toastMessage && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-lg whitespace-nowrap">
            {toastMessage}
          </div>
        )}
      </div>
    );
  }

  // ============================================================================
  // MAIN WATCH / VLOGS FEED (EXACT MATCH TO ATTACHED REFERENCE DESIGN)
  // ============================================================================
  return (
    <div className="min-h-screen bg-white text-slate-900 pb-28 max-w-lg mx-auto w-full">
      {/* Sticky Pink-and-White Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md">
        <div className="px-4 pt-3.5 pb-2.5 flex items-center justify-between">
          {/* Left: JoyEarn Pink Play Icon + Wordmark */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[11px] bg-gradient-to-br from-[#ff1b8d] to-[#d9006c] flex items-center justify-center shadow-sm">
              <Play className="w-[18px] h-[18px] text-white fill-white ml-0.5" />
            </div>
            <span className="text-[22px] font-extrabold tracking-tight text-[#ec0078] leading-none">
              JoyEarn
            </span>
          </div>

          {/* Right: Animated Camera & Gallery Shortcuts + Search, Bell, Profile */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Dedicated Real System Video Gallery Picker (NEVER opens Camera) */}
            <input
              ref={galleryPickerInputRef}
              type="file"
              accept="video/mp4,video/quicktime,video/webm,video/3gpp,video/x-matroska,video/*"
              onChange={handleGalleryFileChange}
              className="hidden"
              aria-hidden="true"
              tabIndex={-1}
            />

            {/* Compact Animated Camera Shortcut */}
            <button
              type="button"
              onClick={handleTopCameraClick}
              aria-label="Open device camera to record video"
              title="Record Video with Camera"
              className="animate-vlogs-float group inline-flex flex-col items-center justify-center px-2 py-1 rounded-xl bg-gradient-to-br from-[#ff1b8d] to-[#ec0078] text-white shadow-[0_3px_12px_rgba(236,0,120,0.32)] hover:shadow-[0_4px_16px_rgba(236,0,120,0.45)] hover:scale-105 active:scale-90 transition-all duration-150 shrink-0"
            >
              <Camera className="w-3.5 h-3.5 text-white" strokeWidth={2.3} />
              <span className="text-[9px] font-extrabold leading-none mt-0.5 tracking-tight">
                {seniorMode ? 'کیمرہ' : 'Camera'}
              </span>
            </button>

            {/* Compact Animated Gallery Shortcut */}
            <button
              type="button"
              onClick={handleTopGalleryClick}
              aria-label="Open device video gallery picker"
              title="Select Video from Gallery"
              className="animate-vlogs-float-delayed group inline-flex flex-col items-center justify-center px-2 py-1 rounded-xl bg-gradient-to-br from-[#fff0f7] to-[#fce7f3] text-[#ec0078] border border-pink-300/90 shadow-[0_2px_10px_rgba(236,0,120,0.16)] hover:border-[#ec0078] hover:scale-105 active:scale-90 transition-all duration-150 shrink-0"
            >
              <Images className="w-3.5 h-3.5 text-[#ec0078]" strokeWidth={2.3} />
              <span className="text-[9px] font-extrabold leading-none mt-0.5 tracking-tight">
                {seniorMode ? 'گیلری' : 'Gallery'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setSearchOpen((prev) => {
                  if (prev) setSearchQuery('');
                  return !prev;
                });
              }}
              aria-label="Search videos"
              className={`p-1.5 rounded-full transition-colors tap-bounce ${
                searchOpen ? 'bg-pink-100 text-[#ec0078]' : 'text-slate-900 hover:bg-pink-50'
              }`}
            >
              <Search className="w-[20px] h-[20px]" strokeWidth={2.2} />
            </button>

            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                if (currentUser?.uid && currentUser.uid !== 'guest') {
                  setSocialActivityOpen(true);
                  void markSocialNotificationsRead();
                  setSocialUnreadCount(0);
                }
                onOpenNotifications?.();
              }}
              aria-label="Notifications"
              className="relative p-1.5 rounded-full text-slate-900 hover:bg-pink-50 transition-colors tap-bounce"
            >
              <Bell className="w-[20px] h-[20px]" strokeWidth={2.2} />
              {(unreadNotificationCount + socialUnreadCount) > 0 && (
                <span className="absolute top-0 right-0 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-black leading-none flex items-center justify-center border-2 border-white tabular-nums">
                  {unreadNotificationCount + socialUnreadCount > 9
                    ? '9+'
                    : unreadNotificationCount + socialUnreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onOpenProfile?.();
              }}
              aria-label="User profile"
              className="w-8 h-8 rounded-full overflow-hidden ring-2 ring-pink-200 bg-gradient-to-br from-pink-100 to-rose-200 flex items-center justify-center shrink-0 tap-bounce"
            >
              {currentUser?.photoURL ? (
                <img
                  src={currentUser.photoURL}
                  alt={currentUser.displayName || 'Profile'}
                  className="w-full h-full object-cover"
                />
              ) : currentUser?.displayName ? (
                <span className="text-xs font-extrabold text-[#ec0078]">{userInitial}</span>
              ) : (
                <User className="w-4 h-4 text-[#ec0078]" />
              )}
            </button>
          </div>
        </div>

        {/* Honest Camera Permission / Hardware Feedback Notice */}
        {mediaNotice && (
          <div className="mx-4 mb-2 px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start justify-between gap-2">
            <span>{mediaNotice}</span>
            <button
              type="button"
              onClick={() => setMediaNotice(null)}
              aria-label="Dismiss notice"
              className="p-0.5 text-rose-500 hover:text-rose-700 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Expandable Search Input Bar (supports title, @creator, #hashtag) */}
        {searchOpen && (
          <div className="px-4 pb-2.5">
            <div className="flex items-center gap-2 bg-pink-50/90 border border-pink-200 rounded-full px-3.5 py-2">
              <Search className="w-4 h-4 text-[#ec0078] shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search titles, @creators, or #hashtags..."
                className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-rose-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="p-0.5 rounded-full text-rose-500 hover:bg-pink-100"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Discovery Feed Tabs + Studio / Safety Shortcuts */}
        <div className="px-4 pb-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'for_you', label: 'For You' },
              { id: 'latest', label: 'Latest' },
              { id: 'trending', label: 'Trending' },
              { id: 'recommended', label: 'Recommended' },
              { id: 'following', label: 'Following' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                soundService.playClick();
                setDiscoveryMode(tab.id);
                setLibraryFilter('none');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-extrabold whitespace-nowrap shrink-0 transition-colors ${
                discoveryMode === tab.id && libraryFilter === 'none'
                  ? 'bg-pink-100 text-[#ec0078]'
                  : 'text-slate-600 hover:text-[#ec0078]'
              }`}
            >
              {tab.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setDashboardOpen(true);
            }}
            className="ml-auto px-2.5 py-1 rounded-lg bg-[#ec0078]/10 text-[#ec0078] text-xs font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Studio</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setSafetyModalState({ open: true, tab: 'guidelines' });
            }}
            className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#ec0078]" />
            <span>Safety</span>
          </button>
        </div>

        {/* Horizontally Scrollable Category + Personal Library Bar */}
        <div className="px-4 pb-3 pt-0.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              light();
              setCreateChoiceOpen(true);
            }}
            className="px-4 py-2 rounded-full text-[13.5px] whitespace-nowrap shrink-0 tap-bounce bg-gradient-to-r from-[#ec0078] to-pink-500 text-white font-extrabold shadow-xs inline-flex items-center gap-1.5"
          >
            <VideoIcon className="w-3.5 h-3.5" />
            <span>{seniorMode ? 'وی لاگ بنائیں' : 'Create Vlog'}</span>
          </button>
          {VLOG_FEED_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category && libraryFilter === 'none';
            return (
              <button
                key={category}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  light();
                  setLibraryFilter('none');
                  setSelectedCategory(category);
                }}
                className={`px-5 py-2 rounded-full text-[13.5px] whitespace-nowrap transition-all shrink-0 tap-bounce ${
                  isActive
                    ? 'bg-[#ec0078] text-white font-bold shadow-xs'
                    : 'bg-[#fce7f3] text-[#831843] font-semibold hover:bg-[#fbcfe8]'
                }`}
              >
                {category}
              </button>
            );
          })}

          {(
            [
              { id: 'continue', label: 'Continue Watching' },
              { id: 'history', label: 'History' },
              { id: 'watch_later', label: 'Watch Later' },
              { id: 'playlists', label: 'Playlists' },
            ] as const
          ).map((lib) => (
            <button
              key={lib.id}
              type="button"
              onClick={() => {
                soundService.playClick();
                setLibraryFilter((prev) => (prev === lib.id ? 'none' : lib.id));
              }}
              className={`px-3.5 py-2 rounded-full text-xs whitespace-nowrap shrink-0 font-bold border transition-colors ${
                libraryFilter === lib.id
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-pink-200 hover:bg-pink-50'
              }`}
            >
              {lib.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Vertical Video Feed */}
      <main className="px-4 pt-1 space-y-5">
        <SponsoredStoriesStrip
          campaigns={visibleDirectCampaigns}
          viewerUid={currentUser?.uid}
          userEmail={currentUser?.email}
          hasAdFree={hasAdFree}
          userLanguage={seniorMode ? 'Urdu' : 'both'}
          onHideAd={(cid) => setHiddenAdIds((prev) => (prev.includes(cid) ? prev : [...prev, cid]))}
        />
        {loadingFeed && unifiedFeed.length === 0 ? (
          <div className="space-y-5">
            {[1, 2, 3].map((n) => (
              <div key={n} className="animate-pulse space-y-2.5">
                <div className="w-full aspect-video rounded-2xl bg-pink-50" />
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-pink-100 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-pink-50 rounded w-3/4" />
                    <div className="h-3 bg-slate-100 rounded w-1/2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredVideos.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-pink-50 text-[#ec0078] flex items-center justify-center mx-auto">
              <Film className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-900">No videos found</h3>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              {searchQuery
                ? `No results for "${searchQuery}". Try another keyword or clear your search.`
                : `No videos available in ${selectedCategory} right now.`}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="px-5 py-2 rounded-full bg-[#ec0078] text-white text-xs font-bold tap-bounce"
            >
              Show All Videos
            </button>
          </div>
        ) : (
          <>
          {paginatedFeedVideos.map((video, idx) => {
            const isMenuOpen = openMenuVideoId === video.id;
            const isSaved = savedIds.includes(video.id);
            const isLiked = likedIds.includes(video.id);
            const likeCount = video.vlogRef?.likeCount ?? video.likeCount ?? 0;
            const commentCount = video.vlogRef?.commentCount ?? video.commentCount ?? 0;
            const isPrivateComments =
              (video.vlogRef?.commentPrivacy ?? video.commentPrivacy) === 'private';
            const isOwner = Boolean(
              currentUser?.uid &&
                currentUser.uid !== 'guest' &&
                video.vlogRef?.uid === currentUser.uid
            );
            const nativeSpacing = Math.max(2, adMobManager.getConfig().nativeAdEveryNItems || 4);
            const showNativeAfter = (idx + 1) % nativeSpacing === 0;

            return (
              <React.Fragment key={video.id}>
              <article className="relative">
                {/* Large Rounded 16:9 Thumbnail Card */}
                <button
                  type="button"
                  onClick={() => handleSelectVideo(video)}
                  className="block w-full text-left group focus:outline-none"
                >
                  <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-100 shadow-xs">
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = DEFAULT_THUMBNAIL_FALLBACK;
                      }}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />

                    {/* Top-Right Duration Badge */}
                    <span className="absolute top-2.5 right-2.5 bg-black/75 backdrop-blur-xs text-white text-[11px] font-bold px-2 py-0.5 rounded-md tabular-nums">
                      {video.duration}
                    </span>

                    {/* Centered Circular Play Button Overlay */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-black/60 backdrop-blur-xs border border-white/25 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                        <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                      </div>
                    </div>
                  </div>
                </button>

                {/* Video Metadata Row Below Thumbnail */}
                <div className="flex items-start gap-3 mt-2.5">
                  {/* Left Creator Avatar (Opens Creator Channel) */}
                  <button
                    type="button"
                    onClick={() =>
                      setChannelTarget({
                        uid: video.creatorUid || video.creator,
                        name: video.creator,
                        avatar: video.creatorAvatar,
                      })
                    }
                    className="w-10 h-10 rounded-full bg-[#ec0078] flex items-center justify-center shrink-0 mt-0.5 shadow-xs overflow-hidden"
                    aria-label={`View ${video.creator} channel`}
                  >
                    {video.creatorAvatar ? (
                      <img
                        src={video.creatorAvatar}
                        alt={video.creator}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Play className="w-4 h-4 text-white fill-white ml-0.5" />
                    )}
                  </button>

                  {/* Bold Title + Description + Muted Metadata */}
                  <div className="flex-1 min-w-0 text-left">
                    <button
                      type="button"
                      onClick={() => handleSelectVideo(video)}
                      className="block w-full text-left"
                    >
                      {(() => {
                        const visibleTitle = getVisibleDisplayText(video.title);
                        const visibleSummary = getVisibleDisplayText(video.summary);
                        const showSummary =
                          Boolean(visibleSummary) &&
                          visibleSummary.trim().toLowerCase() !== visibleTitle.trim().toLowerCase();
                        return (
                          <>
                            {visibleTitle && (
                              <span className="block text-[15px] font-bold text-slate-900 leading-[1.3] line-clamp-2">
                                {visibleTitle}
                              </span>
                            )}
                            {showSummary && (
                              <span
                                className={`block text-xs text-slate-600 line-clamp-2 leading-snug ${
                                  visibleTitle ? 'mt-0.5' : ''
                                }`}
                              >
                                {visibleSummary}
                              </span>
                            )}
                          </>
                        );
                      })()}
                    </button>
                    <p className="text-[12px] text-slate-500 mt-1 truncate">
                      <button
                        type="button"
                        onClick={() =>
                          setChannelTarget({
                            uid: video.creatorUid || video.creator,
                            name: video.creator,
                            avatar: video.creatorAvatar,
                          })
                        }
                        className="font-semibold text-slate-700 hover:text-[#ec0078]"
                      >
                        {video.creator}
                      </button>
                      {' '}• {video.viewsLabel} • {video.uploadedAtLabel}
                    </p>
                    {video.hashtags && video.hashtags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {video.hashtags.slice(0, 4).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => {
                              setSearchQuery(tag);
                              setSearchOpen(true);
                            }}
                            className="text-[11px] font-bold text-[#ec0078] hover:underline"
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Three-Dot Action Menu */}
                  <div className="relative shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        soundService.playClick();
                        setOpenMenuVideoId(isMenuOpen ? null : video.id);
                      }}
                      aria-label="Video options"
                      className="p-1.5 rounded-full text-slate-700 hover:bg-pink-50 transition-colors"
                    >
                      <MoreVertical className="w-5 h-5" />
                    </button>

                    {isMenuOpen && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute right-0 top-9 z-40 w-52 bg-white rounded-2xl shadow-xl border border-pink-100 py-1.5 overflow-hidden"
                      >
                        {isOwner && video.vlogRef && (
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuVideoId(null);
                              void handleToggleCommentPrivacy(
                                video,
                                isPrivateComments ? 'public' : 'private'
                              );
                            }}
                            className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-[#831843] hover:bg-pink-50 flex items-center gap-2.5"
                          >
                            {isPrivateComments ? (
                              <Globe className="w-4 h-4 text-[#ec0078]" />
                            ) : (
                              <Lock className="w-4 h-4 text-[#ec0078]" />
                            )}
                            <span>
                              {isPrivateComments ? 'Make Comments Public' : 'Make Comments Private'}
                            </span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => toggleSavePlaylist(video)}
                          className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-slate-800 hover:bg-pink-50 flex items-center gap-2.5"
                        >
                          {isSaved ? (
                            <BookmarkCheck className="w-4 h-4 text-[#ec0078]" />
                          ) : (
                            <Bookmark className="w-4 h-4 text-slate-600" />
                          )}
                          <span>{isSaved ? 'Saved in Playlist' : 'Add to Playlist'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleShareVideo(video)}
                          className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-slate-800 hover:bg-pink-50 flex items-center gap-2.5"
                        >
                          <Share2 className="w-4 h-4 text-slate-600" />
                          <span>Share</span>
                        </button>

                        {onOpenLiveCamera && (
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuVideoId(null);
                              onOpenLiveCamera();
                            }}
                            className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-slate-800 hover:bg-pink-50 flex items-center gap-2.5"
                          >
                            <VideoIcon className="w-4 h-4 text-[#ec0078]" />
                            <span>Record Video (Camera)</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuVideoId(null);
                            setReportingVideo(video);
                          }}
                          className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2.5"
                        >
                          <Flag className="w-4 h-4" />
                          <span>Report Video</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Synchronized Feed Engagement Bar (Like, Comments, Owner Privacy Status) */}
                <div className="flex items-center justify-between gap-2 mt-2 pl-[52px]">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleLikeVideo(video)}
                      aria-label={isLiked ? 'Unlike vlog' : 'Like vlog'}
                      className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 transition-colors tap-bounce ${
                        isLiked
                          ? 'bg-[#ec0078] text-white'
                          : 'bg-pink-50 text-[#831843] hover:bg-pink-100'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-white' : ''}`} />
                      <span className="tabular-nums">{likeCount}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setQuickCommentsVideo(video);
                      }}
                      aria-label="Open vlog comments"
                      className="px-3 py-1 rounded-full text-xs font-bold bg-pink-50 text-[#831843] hover:bg-pink-100 flex items-center gap-1.5 transition-colors tap-bounce"
                    >
                      {isPrivateComments ? (
                        <Lock className="w-3.5 h-3.5" />
                      ) : (
                        <MessageCircle className="w-3.5 h-3.5" />
                      )}
                      <span className="tabular-nums">{commentCount}</span>
                    </button>
                  </div>

                  {isPrivateComments && (
                    <span className="text-[10.5px] font-bold text-slate-500 flex items-center gap-1">
                      <Lock className="w-3 h-3 text-[#ec0078]" />
                      <span>{isOwner ? 'Comments: Private' : 'Private comments'}</span>
                    </span>
                  )}
                </div>
              </article>
              {showNativeAfter && (
                eligibleNativeFeedAds.length > 0 ? (
                  <DirectNativeFeedCard
                    campaign={
                      eligibleNativeFeedAds[
                        (Math.floor((idx + 1) / nativeSpacing) - 1) % eligibleNativeFeedAds.length
                      ]
                    }
                    viewerUid={currentUser?.uid}
                    onHideAd={(cid) =>
                      setHiddenAdIds((prev) => (prev.includes(cid) ? prev : [...prev, cid]))
                    }
                  />
                ) : (
                  <AdBannerSlot
                    placement="vlogs"
                    variant="native_card"
                    userEmail={currentUser?.email}
                    hasAdFree={hasAdFree}
                    seniorMode={seniorMode}
                  />
                )
              )}
              </React.Fragment>
            );
          })}

          {(visibleFeedLimit < filteredVideos.length || hasMoreRemoteVlogs) && (
            <div className="pt-1 text-center">
              <button
                type="button"
                disabled={loadingMoreVlogs}
                onClick={handleLoadMoreFeed}
                className="w-full py-3 rounded-2xl bg-pink-50 hover:bg-pink-100 border border-pink-200 text-[#831843] text-xs font-extrabold transition-colors tap-bounce disabled:opacity-60"
              >
                {loadingMoreVlogs ? 'Loading more vlogs...' : 'Load More Vlogs'}
              </button>
            </div>
          )}
          </>
        )}

        {!hasAdFree && (
          <div className="rounded-3xl border border-pink-200 bg-gradient-to-r from-pink-50 via-rose-50 to-amber-50 p-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-black text-[#831843] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#ec0078]" />
                <span>
                  {seniorMode ? 'کری ایٹر سپورٹ پرک (اختیاری)' : 'Optional Creator Support & Fan Boost'}
                </span>
              </p>
              <p className="text-[11px] text-slate-600 mt-0.5">
                {watchPerkUnlocked
                  ? 'Fan Boost Badge unlocked for this session (Non-Cash Perk • 0 wallet pts).'
                  : 'Watch an optional short ad to unlock the Fan Boost badge (Non-cash perk, 0 wallet points).'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setWatchPerkModalOpen(true);
              }}
              className="shrink-0 px-3 py-2 rounded-2xl bg-[#ec0078] hover:bg-[#d1006a] text-white text-[11px] font-black shadow-xs tap-bounce"
            >
              {watchPerkUnlocked ? 'Boost Active ✓' : 'Watch Ad'}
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
      </main>

      {/* Quick Feed Comments Bottom Sheet Drawer */}
      {quickCommentsVideo && (() => {
        const isOwner = Boolean(
          currentUser?.uid &&
            currentUser.uid !== 'guest' &&
            quickCommentsVideo.vlogRef?.uid === currentUser.uid
        );
        const currentPrivacy =
          commentsMeta?.privacy ?? quickCommentsVideo.commentPrivacy ?? 'public';
        const canView = commentsMeta ? commentsMeta.canView : currentPrivacy === 'public' || isOwner;
        const canPost = commentsMeta ? commentsMeta.canPost : currentPrivacy === 'public' || isOwner;

        return (
          <div
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setQuickCommentsVideo(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-md max-h-[80vh] flex flex-col shadow-2xl border border-pink-100 overflow-hidden"
            >
              <div className="px-4 py-3.5 border-b border-pink-100 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-extrabold text-sm text-slate-900 truncate">
                    Comments ({Math.max(videoComments.length, quickCommentsVideo.vlogRef?.commentCount ?? quickCommentsVideo.commentCount ?? 0)})
                  </h3>
                  <p className="text-[11px] text-slate-500 truncate">{quickCommentsVideo.title}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setQuickCommentsVideo(null)}
                  aria-label="Close comments"
                  className="p-1.5 rounded-full hover:bg-pink-50 text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {isOwner && quickCommentsVideo.vlogRef && (
                <div className="px-4 py-2.5 bg-pink-50/70 border-b border-pink-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#831843] flex items-center gap-1">
                    {currentPrivacy === 'private' ? (
                      <Lock className="w-3.5 h-3.5" />
                    ) : (
                      <Globe className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {currentPrivacy === 'private' ? 'Private Comments (Only Me)' : 'Public Comments'}
                    </span>
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={updatingCommentPrivacy}
                      onClick={() => handleToggleCommentPrivacy(quickCommentsVideo, 'public')}
                      className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold border ${
                        currentPrivacy === 'public'
                          ? 'bg-[#ec0078] text-white border-[#ec0078]'
                          : 'bg-white text-slate-700 border-pink-200'
                      }`}
                    >
                      Public
                    </button>
                    <button
                      type="button"
                      disabled={updatingCommentPrivacy}
                      onClick={() => handleToggleCommentPrivacy(quickCommentsVideo, 'private')}
                      className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold border ${
                        currentPrivacy === 'private'
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-pink-200'
                      }`}
                    >
                      Private
                    </button>
                  </div>
                </div>
              )}

              <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                {loadingComments ? (
                  <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin text-[#ec0078]" />
                    <span>Loading comments...</span>
                  </div>
                ) : !canView ? (
                  <div className="py-8 text-center space-y-2">
                    <div className="w-12 h-12 rounded-full bg-pink-50 text-[#ec0078] flex items-center justify-center mx-auto">
                      <Lock className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-bold text-slate-900">
                      Comments are private for this vlog.
                    </p>
                    <p className="text-xs text-slate-500 max-w-xs mx-auto">
                      The vlog owner has set comments to private.
                    </p>
                  </div>
                ) : videoComments.length === 0 ? (
                  <p className="py-8 text-center text-xs text-slate-500">
                    No comments yet. Be the first to share a kind comment!
                  </p>
                ) : (
                  videoComments.map((c) => {
                    const canDelete = Boolean(
                      currentUser?.uid && (c.uid === currentUser.uid || isOwner)
                    );
                    return (
                      <div
                        key={c.id}
                        className="bg-pink-50/40 rounded-2xl px-3 py-2.5 border border-pink-100 flex items-start gap-2.5"
                      >
                        {c.authorPhotoURL ? (
                          <img
                            src={c.authorPhotoURL}
                            alt={c.authorName}
                            className="w-8 h-8 rounded-full object-cover shrink-0 border border-pink-200"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-pink-100 text-[#ec0078] flex items-center justify-center text-xs font-black shrink-0">
                            {(c.authorName || 'J').charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-extrabold text-[#831843] truncate">
                              {c.authorName}
                            </p>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {canDelete && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteComment(c, quickCommentsVideo)}
                                  aria-label="Delete comment"
                                  className="text-slate-400 hover:text-rose-600 p-0.5"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                              {currentUser?.uid !== c.uid && (
                                <button
                                  type="button"
                                  onClick={() => handleReportComment(c, quickCommentsVideo)}
                                  aria-label="Report comment"
                                  className="text-slate-400 hover:text-amber-600 p-0.5"
                                >
                                  <Flag className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                          <p className="text-xs text-slate-700 mt-0.5 break-words">{c.text}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {canView && canPost && (
                <form
                  onSubmit={(e) => handleSubmitComment(e, quickCommentsVideo)}
                  className="p-3 border-t border-pink-100 bg-white space-y-1.5"
                >
                  {commentError && (
                    <p className="text-[11px] font-semibold text-rose-600 px-1">{commentError}</p>
                  )}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      maxLength={400}
                      disabled={submittingComment}
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      placeholder="Write a kind comment..."
                      className="flex-1 rounded-xl border border-pink-200 bg-pink-50/40 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#ec0078]"
                    />
                    <button
                      type="submit"
                      disabled={submittingComment}
                      className="px-3.5 py-2 rounded-xl bg-[#ec0078] text-white text-xs font-bold flex items-center gap-1 shrink-0 disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{submittingComment ? 'Posting...' : 'Post'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        );
      })()}

      {/* Report Video Modal */}
      {reportingVideo && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900">Report Video</h3>
              <button
                type="button"
                onClick={() => setReportingVideo(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500 line-clamp-1">{reportingVideo.title}</p>
            <div className="space-y-2">
              {VLOG_REPORT_REASONS.map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setSelectedReportReason(reason)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors capitalize ${
                    selectedReportReason === reason
                      ? 'border-[#ec0078] bg-pink-50 text-[#831843]'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {reason}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={submittingReport}
              onClick={handleSubmitReport}
              className="w-full py-3 rounded-full bg-[#ec0078] text-white font-bold text-sm hover:bg-[#d1006a] disabled:opacity-60"
            >
              {submittingReport ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        </div>
      )}

      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-lg whitespace-nowrap">
          {toastMessage}
        </div>
      )}

      {/* Clean 2-Option Create Vlog Sheet (Strict Camera vs Gallery Separation) */}
      {createChoiceOpen && (
        <div
          className="fixed inset-0 z-[95] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-4"
          onClick={() => setCreateChoiceOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl border border-pink-100 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-slate-900">
                  {seniorMode ? 'نیا وی لاگ بنائیں' : 'Create Vlog'}
                </h3>
                <p className="text-xs text-slate-500">
                  {seniorMode ? 'کیمرہ یا گیلری منتخب کریں' : 'Choose how to add your video'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreateChoiceOpen(false)}
                aria-label="Close Create Vlog"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <button
                type="button"
                onClick={() => {
                  setCreateChoiceOpen(false);
                  handleTopCameraClick();
                }}
                className="w-full p-4 rounded-2xl bg-gradient-to-r from-[#ff1b8d] to-[#ec0078] text-white font-black text-sm flex items-center gap-3.5 shadow-md tap-bounce text-left"
              >
                <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                  <Camera className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="font-black text-sm">
                    {seniorMode ? 'ویڈیو ریکارڈ کریں' : 'Record Video'}
                  </div>
                  <div className="text-[11px] font-medium text-pink-100">
                    Open live device camera &amp; record now
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCreateChoiceOpen(false);
                  handleTopGalleryClick();
                }}
                className="w-full p-4 rounded-2xl bg-pink-50 hover:bg-pink-100 border-2 border-pink-200 text-slate-900 font-black text-sm flex items-center gap-3.5 tap-bounce text-left"
              >
                <div className="w-11 h-11 rounded-xl bg-[#ec0078]/10 text-[#ec0078] flex items-center justify-center shrink-0">
                  <Images className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-black text-sm text-slate-900">
                    {seniorMode ? 'گیلری سے منتخب کریں' : 'Choose from Gallery'}
                  </div>
                  <div className="text-[11px] font-medium text-slate-500">
                    Pick an existing video from your device
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1-Tap TikTok/YouTube-Style Gallery Upload Flow */}
      <GalleryUploadModal
        isOpen={galleryModalOpen}
        onClose={() => {
          setGalleryModalOpen(false);
          setPendingGalleryFile(null);
          setPendingDraft(null);
        }}
        currentUser={currentUser}
        initialFile={pendingGalleryFile}
        initialDraft={pendingDraft}
        onRequireAuth={onOpenAuth}
        onPublished={(vlog) => {
          setCommunityVlogs((prev) => [vlog, ...prev.filter((v) => v.id !== vlog.id)]);
          setLocalRefreshBump((n) => n + 1);
          showToast('Your vlog has been uploaded successfully.');
        }}
      />

      {/* Creator Channel Page Modal */}
      {channelTarget && (
        <CreatorChannelModal
          isOpen={Boolean(channelTarget)}
          creatorUid={channelTarget.uid}
          creatorNameFallback={channelTarget.name}
          creatorAvatarFallback={channelTarget.avatar}
          currentUser={currentUser}
          onClose={() => setChannelTarget(null)}
          onFollowChanged={() => setFollowedCreators(getFollowedCreators(currentUser?.uid))}
          onBlockedCreator={() => {
            setLocalRefreshBump((n) => n + 1);
            showToast('Creator blocked and hidden from feeds.');
          }}
          onSelectVlog={(vlog) => {
            const matched = unifiedFeed.find((item) => item.vlogRef?.id === vlog.id);
            if (matched) {
              void handleSelectVideo(matched);
            }
          }}
          seniorMode={seniorMode}
        />
      )}

      {/* Creator Studio Dashboard Modal */}
      <CreatorDashboardModal
        isOpen={dashboardOpen}
        onClose={() => setDashboardOpen(false)}
        currentUser={currentUser}
        onOpenCamera={handleTopCameraClick}
        onOpenUpload={handleTopGalleryClick}
        onResumeDraft={(draft) => {
          setPendingDraft(draft);
          setPendingGalleryFile(null);
          setGalleryModalOpen(true);
        }}
        onOpenMyChannel={() => {
          if (currentUser?.uid && currentUser.uid !== 'guest') {
            setChannelTarget({
              uid: currentUser.uid,
              name: currentUser.displayName || 'My Channel',
              avatar: currentUser.photoURL || undefined,
            });
          }
        }}
        onOpenAppeal={(vlogId, vlogTitle) => {
          setSafetyModalState({ open: true, tab: 'appeals', vlogId, vlogTitle });
        }}
        onFeedMutated={() => setLocalRefreshBump((n) => n + 1)}
        onRequireAuth={onOpenAuth}
        seniorMode={seniorMode}
      />

      {/* Safety, Copyright, Blocked Creators & Appeals Modal */}
      <SafetyModerationModal
        isOpen={safetyModalState.open}
        onClose={() => setSafetyModalState((s) => ({ ...s, open: false }))}
        currentUser={currentUser}
        initialTab={safetyModalState.tab}
        initialVlogId={safetyModalState.vlogId}
        initialVlogTitle={safetyModalState.vlogTitle}
        onUnblockedCreator={() => setLocalRefreshBump((n) => n + 1)}
        onSafeModeChange={(enabled) => setSafeModeEnabled(enabled)}
        onRequireAuth={onOpenAuth}
        seniorMode={seniorMode}
      />

      {/* Playlist Picker Sheet */}
      {playlistSheetVideo && (
        <div
          className="fixed inset-0 z-[105] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-4"
          onClick={() => setPlaylistSheetVideo(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white rounded-3xl p-4 shadow-2xl border border-pink-100 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900">Save to Playlist</h3>
              <button
                type="button"
                onClick={() => setPlaylistSheetVideo(null)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {customPlaylists.map((pl) => {
                const inPl = playlistService.isVideoInPlaylist(pl, playlistSheetVideo.id);
                return (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() => {
                      const res = playlistService.toggleVideoInPlaylist(pl.id, playlistSheetVideo.id);
                      setCustomPlaylists(res.updated);
                      showToast(res.isAdded ? `Saved to ${pl.name}` : `Removed from ${pl.name}`);
                    }}
                    className={`w-full px-3 py-2.5 rounded-xl border text-left text-xs font-bold flex items-center justify-between ${
                      inPl
                        ? 'bg-pink-50 border-[#ec0078] text-[#831843]'
                        : 'bg-white border-slate-200 text-slate-800'
                    }`}
                  >
                    <span>
                      {pl.emoji} {pl.name}
                    </span>
                    <span className="text-[11px]">{inPl ? '✓ Saved' : 'Add'}</span>
                  </button>
                );
              })}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newPlaylistName.trim()) return;
                playlistService.createPlaylist(newPlaylistName, '🎬', playlistSheetVideo.id);
                setCustomPlaylists(playlistService.getPlaylists());
                setNewPlaylistName('');
                showToast('Playlist created & video saved!');
              }}
              className="flex items-center gap-2 pt-1"
            >
              <input
                type="text"
                maxLength={40}
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                placeholder="New playlist name..."
                className="flex-1 rounded-xl border border-pink-200 px-3 py-2 text-xs outline-hidden focus:border-[#ec0078]"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-xl bg-[#ec0078] text-white text-xs font-black flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Social Activity Notifications Sheet */}
      {socialActivityOpen && (
        <div
          className="fixed inset-0 z-[105] bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-4"
          onClick={() => setSocialActivityOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-3xl p-4 shadow-2xl border border-pink-100 max-h-[75vh] flex flex-col space-y-3"
          >
            <div className="flex items-center justify-between border-b border-pink-100 pb-2.5">
              <h3 className="text-sm font-black text-slate-900">Creator &amp; Video Activity</h3>
              <button
                type="button"
                onClick={() => setSocialActivityOpen(false)}
                className="p-1.5 rounded-full hover:bg-pink-50 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2">
              {socialNotifications.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-500">
                  No new comments, replies, mentions, or follower notifications yet.
                </p>
              ) : (
                socialNotifications.map((n) => (
                  <div
                    key={n.id}
                    className="p-3 rounded-2xl border border-pink-100 bg-pink-50/40 space-y-0.5"
                  >
                    <p className="text-xs font-extrabold text-[#831843]">{n.title}</p>
                    <p className="text-xs text-slate-700">{n.message}</p>
                    <p className="text-[10px] text-slate-400">
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <AdMobRewardedModal
        isOpen={watchPerkModalOpen}
        onClose={() => setWatchPerkModalOpen(false)}
        onRewardEarned={(_pts, verified) => {
          if (verified?.sdkVerified && verified.adStatus === 'reward_earned') {
            onVerifiedRewardedAd?.(verified);
          }
          setWatchPerkUnlocked(true);
          setWatchPerkModalOpen(false);
          showToast(
            seniorMode
              ? 'فین بوسٹ پرک فعال ہو گیا! (غیر نقدی)'
              : 'Fan Boost Creator Perk unlocked for this session!'
          );
        }}
        baseRewardPoints={0}
        perkLabel={seniorMode ? 'فین بوسٹ بیج (غیر نقدی پرک)' : 'Fan Boost Creator Badge (Non-Cash Perk)'}
        format="rewarded"
        placement="watch_feed_perk"
        userUid={isLegacyLocalProfileUid(currentUser?.uid) ? undefined : currentUser?.uid}
        seniorMode={seniorMode}
      />
    </div>
  );
};

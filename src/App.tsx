import { darkModeService } from './services/darkModeService';
import { crashlytics } from './services/crashlytics';
import { useState, useEffect, useRef, useMemo, useCallback, lazy, Suspense } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';

import { ThemeKey, VideoContent, QuizItem, SponsoredTask, TransactionRecord, ReferralUser, WithdrawalRequest } from './types';
import { THEMES, INITIAL_VIDEOS, INITIAL_QUIZZES, INITIAL_TASKS, INITIAL_TRANSACTIONS, INITIAL_REFERRALS } from './data/mockData';
import { getTodayUnlockedVideos } from './utils/dailyRotation';
import { EntertainmentHomeFeed } from './components/EntertainmentHomeFeed';
import { MandatoryTaskId } from './utils/dailyTasksConfig';
import { isDailyQuizCompletedToday } from './utils/dailyQuizStatus';
import { JOYEARN_OWNER_EMAIL as ADMIN_EMAIL } from '../shared/adPlatformValidation';

// Lightweight always-needed shell & notification components
import { NotificationManager } from './components/NotificationManager';
import {
  consumeNativePendingDeepLink,
  fetchServerNotifications,
  registerWebPushServiceWorkerSafe,
  subscribeServerUnreadCount,
  syncNativeFcmTokenIfAvailable,
  type PushDeepLinkPayload,
} from './services/pushNotificationService';
import { AndroidBottomNav } from './components/AndroidBottomNav';
import { AppUser } from './types';
import { ConfettiEffect } from './components/ConfettiEffect';
import { appSettingsService, FullAppSettings } from './services/appSettingsService';
import { syncFrequencyConfigFromServer } from './services/adEngineService';

// Lazy-loaded heavy tabs, modals, games & owner tools (split out of initial startup bundle)
const JoyEarnTradingView = lazy(() => import('./components/JoyEarnTradingView').then((m) => ({ default: m.JoyEarnTradingView })));
const GalleryUploadModal = lazy(() => import('./components/GalleryUploadModal').then((m) => ({ default: m.GalleryUploadModal })));
const ProfilePage = lazy(() => import('./components/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const CreatorChannelModal = lazy(() => import('./components/CreatorChannelModal').then((m) => ({ default: m.CreatorChannelModal })));
const DailyTasksCard = lazy(() => import('./components/DailyTasksCard').then((m) => ({ default: m.DailyTasksCard })));
const MiniGames = lazy(() => import('./components/MiniGames').then((m) => ({ default: m.MiniGames })));
const KidsZone = lazy(() => import('./components/KidsZone').then((m) => ({ default: m.KidsZone })));
const VirtualGarden = lazy(() => import('./components/VirtualGarden').then((m) => ({ default: m.VirtualGarden })));
const WalletPage = lazy(() => import('./components/WalletPage').then((m) => ({ default: m.WalletPage })));
const LearnPage = lazy(() => import('./components/LearnPage').then((m) => ({ default: m.LearnPage })));
const GamesPage = lazy(() => import('./components/GamesPage').then((m) => ({ default: m.GamesPage })));
const TasksPage = lazy(() => import('./components/TasksPage').then((m) => ({ default: m.TasksPage })));
const InviteModal = lazy(() => import('./components/InviteModal').then((m) => ({ default: m.InviteModal })));
const OfflineModal = lazy(() => import('./components/OfflineModal').then((m) => ({ default: m.OfflineModal })));
const DailyChestModal = lazy(() => import('./components/DailyChestModal').then((m) => ({ default: m.DailyChestModal })));
const ThemeSelectorModal = lazy(() => import('./components/ThemeSelectorModal').then((m) => ({ default: m.ThemeSelectorModal })));
const NotificationCenterModal = lazy(() => import('./components/NotificationCenterModal').then((m) => ({ default: m.NotificationCenterModal })));
const LuckyWheelModal = lazy(() => import('./components/LuckyWheelModal').then((m) => ({ default: m.LuckyWheelModal })));
const GoogleAuthModal = lazy(() => import('./components/GoogleAuthModal').then((m) => ({ default: m.GoogleAuthModal })));
const SettingsModal = lazy(() => import('./components/SettingsModal').then((m) => ({ default: m.SettingsModal })));
const PrivacyPolicyModal = lazy(() => import('./components/PrivacyPolicyModal').then((m) => ({ default: m.PrivacyPolicyModal })));
const AppRateModal = lazy(() => import('./components/AppRateModal').then((m) => ({ default: m.AppRateModal })));
const AndroidOAuthBridgePage = lazy(() => import('./components/AndroidOAuthBridgePage').then((m) => ({ default: m.AndroidOAuthBridgePage })));
const PersonalDashboardModal = lazy(() => import('./components/PersonalDashboardModal').then((m) => ({ default: m.PersonalDashboardModal })));
const StreakLeaderboardModal = lazy(() => import('./components/StreakLeaderboardModal').then((m) => ({ default: m.StreakLeaderboardModal })));
const AdminWithdrawalModal = lazy(() => import('./components/AdminWithdrawalModal').then((m) => ({ default: m.AdminWithdrawalModal })));
const SponsorSection = lazy(() => import('./components/SponsorSection').then((m) => ({ default: m.SponsorSection })));
const DailyGoalsCalendarModal = lazy(() => import('./components/DailyGoalsCalendarModal').then((m) => ({ default: m.DailyGoalsCalendarModal })));
const SponsorAdvertiseModal = lazy(() => import('./components/SponsorAdvertiseModal').then((m) => ({ default: m.SponsorAdvertiseModal })));
const AdvertiserPortalModal = lazy(() => import('./components/AdvertiserPortalModal').then((m) => ({ default: m.AdvertiserPortalModal })));
import {
  syncUserDataToCloud,
  deleteUserDataFromFirestore,
  recordTaskCompletionInFirestore,
  recordAdRewardVerificationInFirestore,
  loadUserWithdrawals,
  flushOfflineWriteQueue,
  isFirestoreServiceUnavailableBlocked,
} from './services/firestoreService';
import { executeServerAccountErasure } from './services/taskMarketplaceService';
import {
  commitAtomicPointsTransaction,
  commitTaskRewardPoints,
  commitActivityXp,
  loadVerifiedUserBalance,
  generatePointsTxId,
  readLocalPointsVault,
  PointsLedgerEntry,
  PointsCommitStatus,
} from './services/pointsLedgerService';
import type { VerifiedRewardedAdCallbackPayload } from './components/AdMobRewardedModal';
import { safeLog } from './utils/safeLogger';
import {
  captureIncomingReferralFromUrl,
  ensureUserReferralCodeRegistered,
  processVerifiedReferralSignup,
  reconcileAndCreditPendingReferrals,
  VerifiedReferralRecord,
} from './services/referralService';
import { getLocalDateKey } from './services/learningStreakService';
import {
  registerCurrentSession,
  watchCurrentSessionRevocation,
  markCurrentSessionSignedOut,
} from './services/accountSecurityService';
const LiveStreamModal = lazy(() => import('./components/LiveStreamModal').then((m) => ({ default: m.LiveStreamModal })));
const CommunityChatModal = lazy(() => import('./components/CommunityChatModal').then((m) => ({ default: m.CommunityChatModal })));
const ShopMarketModal = lazy(() => import('./components/ShopMarketModal').then((m) => ({ default: m.ShopMarketModal })));
const CreatorAgencyModal = lazy(() => import('./components/CreatorAgencyModal').then((m) => ({ default: m.CreatorAgencyModal })));
const VlogsSection = lazy(() => import('./components/VlogsSection').then((m) => ({ default: m.VlogsSection })));
const AdMobInterstitialModal = lazy(() => import('./components/AdMobInterstitialModal').then((m) => ({ default: m.AdMobInterstitialModal })));
import { AdBannerSlot } from './components/AdBannerSlot';
import { adMobManager } from './services/adMobService';
const LudoGame = lazy(() => import('./components/LudoGame').then((m) => ({ default: m.LudoGame })));
import { useImmersiveMode } from './hooks/useImmersiveMode';
import { soundService } from './services/soundService';
import { hapticService } from './services/haptics';
import {
  auth,
  initAuth,
  logout,
  deleteCurrentAuthUser,
  getLastSavedProfile,
  clearSessionKeepEmailHint,
  checkRedirectResult,
  ensureAuthenticatedFirebaseUser,
  ensureGuestOrAuthenticatedSession,
  isLegacyLocalProfileUid,
  saveLastProfile,
  setupNativeGoogleAuthBridge,
  waitForAuthReady,
} from './services/googleAuth';
import {
  loadUserSocialSettings,
  saveUserSocialSettings,
  applyAccessibilityPreferencesToDocument,
  getLocalUserSocialSettings,
} from './services/userSocialSettingsService';
import type { EngagementModalTab } from './components/EngagementHubCard';
const EngagementHubCard = lazy(() => import('./components/EngagementHubCard').then((m) => ({ default: m.EngagementHubCard })));
const EngagementModals = lazy(() => import('./components/EngagementModals').then((m) => ({ default: m.EngagementModals })));
const UpdateNotificationModal = lazy(() => import('./components/UpdateNotificationModal').then((m) => ({ default: m.UpdateNotificationModal })));
import {
  AppUpdateEvaluation,
  checkForAppUpdate,
  dismissOptionalUpdateVersion,
  subscribeAppUpdateChanges,
} from './services/appUpdateService';
const CameraStudioModal = lazy(() => import('./components/CameraStudioModal').then((m) => ({ default: m.CameraStudioModal })));
import { VoicePlaybackBar } from './components/VoicePlaybackBar';
import { submitVlog, VlogCategory } from './services/vlogService';
const DailyMissionsCard = lazy(() => import('./components/DailyMissionsCard').then((m) => ({ default: m.DailyMissionsCard })));
const DailyMissionsModal = lazy(() => import('./components/DailyMissionsModal').then((m) => ({ default: m.DailyMissionsModal })));
import { DailyMissionId } from './services/dailyMissionsService';
import { connectivityService, ConnectivitySnapshot } from './services/connectivityService';
import { OPTIONAL_NOTIFICATIONS_TEMPORARILY_PAUSED } from './services/notificationPreferencesService';
const BlockBlastGameModal = lazy(() => import('./components/BlockBlastGameModal').then((m) => ({ default: m.BlockBlastGameModal })));
const MessyRoomGameModal = lazy(() => import('./components/MessyRoomGameModal').then((m) => ({ default: m.MessyRoomGameModal })));
const CannonBlastGameModal = lazy(() => import('./components/CannonBlastGameModal').then((m) => ({ default: m.CannonBlastGameModal })));
const TreasureMazeGameModal = lazy(() => import('./components/TreasureMazeGameModal').then((m) => ({ default: m.TreasureMazeGameModal })));
const CarRacingGameModal = lazy(() => import('./components/CarRacingGameModal').then((m) => ({ default: m.CarRacingGameModal })));
const CandyBallRushGameModal = lazy(() => import('./components/CandyBallRushGameModal').then((m) => ({ default: m.CandyBallRushGameModal })));
const PastPapersScreen = lazy(() => import('./components/PastPapersScreen').then((m) => ({ default: m.PastPapersScreen })));
const SavedPapersScreen = lazy(() => import('./components/SavedPapersScreen').then((m) => ({ default: m.SavedPapersScreen })));
import { useMotionPreferences } from './utils/motionPreferences';
import { RewardCelebrationOverlay, RewardCelebrationPayload } from './components/RewardCelebrationOverlay';
const EarningDashboardsSection = lazy(() => import('./components/EarningDashboardsSection').then((m) => ({ default: m.EarningDashboardsSection })));
import { fetchWeeklyLeaderboard, WeeklyLeaderboardEntry } from './services/engagementService';
import {
  buildJoyEarnActivityTasks,
  computeDailyStats,
  computeWeeklyStats,
  computeLifetimeStats,
  getDailyFeatureActivities,
  getPrivacySafeWeeklyLeaderboard,
  claimWeeklyRewardBonus,
  TaskDefinition,
} from './services/smartTasksAndStatsService';
import {
  buildUnifiedGameTasks,
  claimGameTaskReward,
  recordGameTaskEvent,
  syncGameTaskProgressFromCloud,
  GameId,
  GameProgressEvent,
  GameTaskItem,
} from './services/gameTasksService';

export type NavTab = 'home' | 'past_papers' | 'watch' | 'vlogs' | 'games' | 'tasks' | 'wallet' | 'saved_papers' | 'profile';

export type ActiveModalType =
  | null
  | 'watch'
  | 'learn'
  | 'play'
  | 'ludo'
  | 'block_blast'
  | 'messy_room'
  | 'cannon_blast'
  | 'treasure_maze'
  | 'car_racing'
  | 'candy_ball_rush'
  | 'tasks'
  | 'invite'
  | 'wallet'
  | 'offline'
  | 'kids'
  | 'garden'
  | 'chest'
  | 'themes'
  | 'notifications'
  | 'wheel'
  | 'auth'
  | 'settings'
  | 'privacy'
  | 'dashboard'
  | 'livestream'
  | 'community'
  | 'shop'
  | 'agency'
  | 'vlogs'
  | 'camera'
  | 'dailyGoalsCalendar'
  | 'trade';

export default function App() {
  // Theme state
  const [currentThemeKey, setCurrentThemeKey] = useState<ThemeKey>('spring_flower');
  const theme = THEMES.find((t) => t.id === currentThemeKey) || THEMES[0];

  // Global Dark Mode state with live localStorage persistence
  const [isDarkMode, setIsDarkMode] = useState(() => darkModeService.getIsDark());

  useEffect(() => {
    const unsub = darkModeService.subscribe((dark) => {
      setIsDarkMode(dark);
    });
    return unsub;
  }, []);

  const handleToggleDarkMode = () => {
    const next = darkModeService.toggle();
    setIsDarkMode(next);
  };

  // Global motion preference (OS prefers-reduced-motion + user toggle + hidden tab pause)
  const { reducedMotion } = useMotionPreferences();

  // Helper to run non-critical startup tasks after first paint without blocking Home feed render
  const scheduleIdleTask = useCallback((task: () => void, timeoutMs = 1500) => {
    if (typeof window === 'undefined') return () => {};
    const w = window as any;
    if (typeof w.requestIdleCallback === 'function') {
      const id = w.requestIdleCallback(task, { timeout: timeoutMs });
      return () => {
        if (typeof w.cancelIdleCallback === 'function') w.cancelIdleCallback(id);
      };
    }
    const timer = window.setTimeout(task, Math.min(timeoutMs, 600));
    return () => window.clearTimeout(timer);
  }, []);

  // Register AdMob verification persistence, defer native preload & non-destructive version marker until after first paint
  useEffect(() => {
    adMobManager.registerVerificationPersistence(recordAdRewardVerificationInFirestore);
    const initialCached = getLastSavedProfile();
    if (initialCached?.uid) {
      adMobManager.setActiveUserUid(initialCached.uid);
    }

    const cancelIdleAdInit = scheduleIdleTask(() => {
      const status = adMobManager.initializeAdMob();
      if (status === 'native_bridge_ready') {
        adMobManager.preloadAllFormats();
      }
    }, 1200);

    const CURRENT_DATA_VERSION_KEY = 'joyearn_data_version';
    const TARGET_DATA_VERSION = 'v4.1.0_preserve_balances';
    try {
      const currentVer = localStorage.getItem(CURRENT_DATA_VERSION_KEY);
      if (currentVer !== TARGET_DATA_VERSION) {
        localStorage.setItem(CURRENT_DATA_VERSION_KEY, TARGET_DATA_VERSION);
      }
    } catch {}

    const launchAppOpenTimer = setTimeout(() => {
      const sdk = adMobManager.getSdkStatus();
      const userEmail = localStorage.getItem('joyearn_user_email');
      const hasAdFreeLocal = localStorage.getItem('joyearn_ad_free_unlocked') === 'true';
      if (
        currentUserRef.current &&
        sdk === 'native_bridge_ready' &&
        !hasAdFreeLocal &&
        !adMobManager.isOwnerAdExempt(userEmail) &&
        !adMobManager.isWorkflowBusy()
      ) {
        void adMobManager.showNativeAppOpen(userEmail);
      }
    }, 2800);

    return () => {
      cancelIdleAdInit();
      clearTimeout(launchAppOpenTimer);
    };
  }, [scheduleIdleTask]);

  // User state
  const [userName, setUserName] = useState(() => localStorage.getItem('joyearn_userName') || 'Guest');
  const [guestSessionUid, setGuestSessionUid] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => {
    try {
      const cached = getLastSavedProfile();
      if (cached && !isLegacyLocalProfileUid(cached.uid)) {
        return {
          uid: cached.uid,
          displayName: cached.displayName || 'Learner',
          email: cached.email || null,
          photoURL: cached.photoURL || null,
          confirmationEmailSent: cached.confirmationEmailSent || false,
        };
      }
      const savedRaw = localStorage.getItem('joyearn_app_user');
      if (savedRaw) {
        const parsed = JSON.parse(savedRaw);
        if (parsed?.uid && !isLegacyLocalProfileUid(parsed.uid)) return parsed;
      }
      const stableUid = localStorage.getItem('joyearn_stable_device_uid');
      if (stableUid && !isLegacyLocalProfileUid(stableUid)) {
        return {
          uid: stableUid,
          displayName: localStorage.getItem('joyearn_userName') || 'Learner',
          email: localStorage.getItem('joyearn_user_email') || null,
          photoURL: null,
          confirmationEmailSent: localStorage.getItem(`joyearn_email_sent_${stableUid}`) === 'true',
        };
      }
      return null;
    } catch {
      return null;
    }
  });

  // Helper to read persisted JoyPoints & progress snapshot for a user (never resets saved earnings)
  const readSavedPointsSnapshot = (uid: string | null | undefined, todayStr: string) => {
    const safeUid = uid || 'guest';
    let savedPoints = 0;
    let hasExplicitPoints = false;
    let savedToday = 0;
    let savedTotal = 0;
    let savedStreak = 0;
    let savedActivityXp = 0;
    let savedConvertedDollars = 0;
    let savedApprovedDollars = 0;

    try {
      const legacyOwnerUid = localStorage.getItem('joyearn_points_owner_uid');
      const canUseUnscopedLegacy = !uid || !legacyOwnerUid || legacyOwnerUid === uid;

      const cloudRaw = uid ? localStorage.getItem(`joyearn_cloud_user_${uid}`) : null;
      const cloudObj = cloudRaw ? JSON.parse(cloudRaw) : null;

      const uidPtsRaw = uid ? localStorage.getItem(`joyearn_points_${uid}`) : null;
      const globalPtsRaw = canUseUnscopedLegacy ? localStorage.getItem('joyearn_points') : null;

      if (uidPtsRaw !== null && !Number.isNaN(parseInt(uidPtsRaw, 10))) {
        savedPoints = Math.max(0, parseInt(uidPtsRaw, 10));
        hasExplicitPoints = true;
      } else if (cloudObj && typeof cloudObj.points === 'number') {
        savedPoints = Math.max(0, cloudObj.points);
        hasExplicitPoints = true;
      } else if (globalPtsRaw !== null && !Number.isNaN(parseInt(globalPtsRaw, 10))) {
        savedPoints = Math.max(0, parseInt(globalPtsRaw, 10));
        hasExplicitPoints = true;
      }

      const lastDate =
        (uid ? localStorage.getItem(`joyearn_last_points_date_${uid}`) : null) ||
        (canUseUnscopedLegacy ? localStorage.getItem('joyearn_last_points_date') : null);
      if (lastDate === todayStr) {
        const uidTodayRaw = uid ? localStorage.getItem(`joyearn_today_points_${uid}`) : null;
        const globalTodayRaw = canUseUnscopedLegacy ? localStorage.getItem('joyearn_today_points') : null;
        const rawToday = uidTodayRaw ?? globalTodayRaw;
        if (rawToday !== null && !Number.isNaN(parseInt(rawToday, 10))) {
          savedToday = Math.max(0, parseInt(rawToday, 10));
        } else if (cloudObj && cloudObj.lastActiveDate === todayStr && typeof cloudObj.todayPoints === 'number') {
          savedToday = Math.max(0, cloudObj.todayPoints);
        }
      }

      const uidLifetimeRaw = uid ? localStorage.getItem(`joyearn_lifetime_points_${uid}`) : null;
      const globalLifetimeRaw = canUseUnscopedLegacy ? localStorage.getItem('joyearn_lifetime_points') : null;
      const rawLifetime = uidLifetimeRaw ?? globalLifetimeRaw;
      if (rawLifetime !== null && !Number.isNaN(parseInt(rawLifetime, 10))) {
        savedTotal = Math.max(savedPoints, parseInt(rawLifetime, 10));
      } else if (cloudObj && typeof cloudObj.totalEarned === 'number') {
        savedTotal = Math.max(savedPoints, cloudObj.totalEarned);
      } else {
        savedTotal = savedPoints;
      }

      const uidStreakRaw = uid ? localStorage.getItem(`joyearn_streak_days_${uid}`) : null;
      const globalStreakRaw = canUseUnscopedLegacy ? localStorage.getItem('joyearn_streak_days') : null;
      const rawStreak = uidStreakRaw ?? globalStreakRaw;
      if (rawStreak !== null && !Number.isNaN(parseInt(rawStreak, 10))) {
        savedStreak = Math.max(0, parseInt(rawStreak, 10));
      } else if (cloudObj && typeof cloudObj.streakDays === 'number') {
        savedStreak = Math.max(0, cloudObj.streakDays);
      }

      const uidUsdRaw = uid ? localStorage.getItem(`joyearn_approved_balance_usd_${uid}`) : null;
      const globalUsdRaw = canUseUnscopedLegacy ? localStorage.getItem('joyearn_approved_balance_usd') : null;
      const rawUsd = uidUsdRaw ?? globalUsdRaw;
      if (rawUsd !== null && !Number.isNaN(parseFloat(rawUsd))) {
        savedApprovedDollars = Math.max(0, parseFloat(rawUsd));
      } else if (cloudObj && typeof cloudObj.approvedBalanceUSD === 'number' && Number.isFinite(cloudObj.approvedBalanceUSD)) {
        savedApprovedDollars = Math.max(0, cloudObj.approvedBalanceUSD);
      } else if (cloudObj && typeof cloudObj.convertedDollarBalance === 'number' && Number.isFinite(cloudObj.convertedDollarBalance)) {
        savedApprovedDollars = Math.max(0, cloudObj.convertedDollarBalance);
      }

      // Also merge the authoritative local points vault so verified lifetime points NEVER drop to 0
      const vaultSnap = readLocalPointsVault(uid || undefined);
      if (vaultSnap.points > savedPoints) {
        savedPoints = vaultSnap.points;
        hasExplicitPoints = true;
      }
      if (vaultSnap.totalEarned > savedTotal) {
        savedTotal = Math.max(savedPoints, vaultSnap.totalEarned);
      }
      if (vaultSnap.todayDateKey === todayStr && vaultSnap.todayPoints > savedToday) {
        savedToday = vaultSnap.todayPoints;
      }
      if (vaultSnap.streakDays > savedStreak) {
        savedStreak = vaultSnap.streakDays;
      }
      savedActivityXp = vaultSnap.activityXp || 0;
      savedConvertedDollars = vaultSnap.convertedDollarBalance || 0;
      savedApprovedDollars = Math.max(savedApprovedDollars, vaultSnap.approvedBalanceUSD || 0, savedConvertedDollars);
    } catch {}

    return {
      uid: safeUid,
      points: savedPoints,
      hasExplicitPoints,
      todayPoints: savedToday,
      totalEarned: Math.max(savedTotal, savedPoints),
      streakDays: savedStreak,
      activityXp: typeof savedActivityXp === 'number' ? savedActivityXp : 0,
      convertedDollarBalance: typeof savedConvertedDollars === 'number' ? savedConvertedDollars : 0,
      approvedBalanceUSD: typeof savedApprovedDollars === 'number' ? savedApprovedDollars : 0,
    };
  };

  const persistLocalPointsSnapshot = (
    uid: string | null | undefined,
    snapshot: {
      points: number;
      todayPoints: number;
      totalEarned: number;
      streakDays: number;
      approvedBalanceUSD?: number;
      transactions?: TransactionRecord[];
    }
  ) => {
    const todayStr = getLocalDateKey();
    try {
      if (uid) {
        localStorage.setItem('joyearn_points_owner_uid', uid);
      }
      localStorage.setItem('joyearn_points', String(snapshot.points));
      localStorage.setItem('joyearn_today_points', String(snapshot.todayPoints));
      localStorage.setItem('joyearn_last_points_date', todayStr);
      localStorage.setItem('joyearn_lifetime_points', String(snapshot.totalEarned));
      localStorage.setItem('joyearn_streak_days', String(snapshot.streakDays));
      if (typeof snapshot.approvedBalanceUSD === 'number' && Number.isFinite(snapshot.approvedBalanceUSD)) {
        localStorage.setItem('joyearn_approved_balance_usd', String(Math.max(0, snapshot.approvedBalanceUSD)));
      }
      if (snapshot.transactions) {
        localStorage.setItem('joyearn_transactions', JSON.stringify(snapshot.transactions));
      }
      if (uid) {
        localStorage.setItem(`joyearn_points_${uid}`, String(snapshot.points));
        localStorage.setItem(`joyearn_today_points_${uid}`, String(snapshot.todayPoints));
        localStorage.setItem(`joyearn_last_points_date_${uid}`, todayStr);
        localStorage.setItem(`joyearn_lifetime_points_${uid}`, String(snapshot.totalEarned));
        localStorage.setItem(`joyearn_streak_days_${uid}`, String(snapshot.streakDays));
        if (typeof snapshot.approvedBalanceUSD === 'number' && Number.isFinite(snapshot.approvedBalanceUSD)) {
          localStorage.setItem(`joyearn_approved_balance_usd_${uid}`, String(Math.max(0, snapshot.approvedBalanceUSD)));
        }
        if (snapshot.transactions) {
          localStorage.setItem(`joyearn_transactions_${uid}`, JSON.stringify(snapshot.transactions));
        }
      }
    } catch {}
  };

  const initialUid =
    currentUser?.uid ||
    (typeof window !== 'undefined' ? localStorage.getItem('joyearn_stable_device_uid') : null);
  const initialTodayStr = getLocalDateKey();
  const initialSnapshot = readSavedPointsSnapshot(initialUid, initialTodayStr);

  // Open directly to the original Home screen immediately without a blocking auth splash;
  // existing Firebase sessions still hydrate transparently in the background.
  const [authReady, setAuthReady] = useState(true);
  const [serverBusyNotice, setServerBusyNotice] = useState<string | null>(null);

  // Restore saved JoyPoints immediately on startup so points never reset on page refresh
  const [points, setPoints] = useState<number>(initialSnapshot.points);

  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  const [totalJoyPointsEarned, setTotalJoyPointsEarned] = useState<number>(initialSnapshot.totalEarned);
  const [todayPoints, setTodayPoints] = useState<number>(initialSnapshot.todayPoints);
  const [streakDays, setStreakDays] = useState<number>(initialSnapshot.streakDays);
  const [activityXp, setActivityXp] = useState<number>(initialSnapshot.activityXp);
  const [convertedDollarBalance, setConvertedDollarBalance] = useState<number>(initialSnapshot.convertedDollarBalance);
  const [approvedBalanceUSD, setApprovedBalanceUSD] = useState<number>(initialSnapshot.approvedBalanceUSD);
  const [appUpdateEval, setAppUpdateEval] = useState<AppUpdateEvaluation | null>(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState<boolean>(false);

  // Synchronous refs to keep consecutive earn/spend operations and auth restores consistent
  const pointsRef = useRef<number>(points);
  const todayPointsRef = useRef<number>(todayPoints);
  const totalEarnedRef = useRef<number>(totalJoyPointsEarned);
  const streakDaysRef = useRef<number>(streakDays);
  const activityXpRef = useRef<number>(activityXp);
  const convertedDollarRef = useRef<number>(convertedDollarBalance);
  const approvedBalanceUsdRef = useRef<number>(approvedBalanceUSD);
  const currentUserRef = useRef<AppUser | null>(currentUser);

  useEffect(() => {
    pointsRef.current = points;
  }, [points]);
  useEffect(() => {
    todayPointsRef.current = todayPoints;
  }, [todayPoints]);
  useEffect(() => {
    totalEarnedRef.current = totalJoyPointsEarned;
  }, [totalJoyPointsEarned]);
  useEffect(() => {
    streakDaysRef.current = streakDays;
  }, [streakDays]);
  useEffect(() => {
    activityXpRef.current = activityXp;
  }, [activityXp]);
  useEffect(() => {
    convertedDollarRef.current = convertedDollarBalance;
  }, [convertedDollarBalance]);
  useEffect(() => {
    approvedBalanceUsdRef.current = approvedBalanceUSD;
  }, [approvedBalanceUSD]);
  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

  // Claimed Milestone Badges
  const [claimedMilestones, setClaimedMilestones] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('joyearn_claimed_milestones');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const handleClaimMilestone = (milestoneId: string, pointsAward: number, title: string) => {
    if (claimedMilestones.includes(milestoneId)) return;
    setClaimedMilestones((prev) => {
      if (prev.includes(milestoneId)) return prev;
      const next = [...prev, milestoneId];
      try {
        localStorage.setItem('joyearn_claimed_milestones', JSON.stringify(next));
      } catch {}
      return next;
    });
    void handleAwardTaskPoints(
      Math.min(500, Math.max(1, pointsAward)),
      `Milestone Award: ${title} 🏆`,
      `milestone_${milestoneId}`,
      `task_milestone_${milestoneId}`
    );
  };
  const [claimedChestToday, setClaimedChestToday] = useState(false);
  const [hasSpunWheelToday, setHasSpunWheelToday] = useState(false);
  const [seniorMode, setSeniorMode] = useState(false);

  // Multi-layer Connectivity Detector (separates actual internet from Firebase availability)
  const [, setConnectivityState] = useState<ConnectivitySnapshot>(() =>
    connectivityService.getSnapshot()
  );

  useEffect(() => {
    return connectivityService.subscribe(setConnectivityState);
  }, []);

  // Exactly 5 Mandatory Daily Tasks State (Resets daily at local midnight)
  const [completedDailyTaskIds, setCompletedDailyTaskIds] = useState<MandatoryTaskId[]>(() => {
    const todayStr = getLocalDateKey();
    try {
      const savedDate = localStorage.getItem('joyearn_mandatory_tasks_date');
      if (savedDate === todayStr) {
        const saved = localStorage.getItem('joyearn_mandatory_tasks_today');
        return saved ? JSON.parse(saved) : [];
      }
    } catch {}
    return [];
  });

  const markMandatoryTaskDone = async (taskId: MandatoryTaskId) => {
    const todayStr = getLocalDateKey();
    setCompletedDailyTaskIds((prev) => {
      if (prev.includes(taskId)) return prev;
      const next = [...prev, taskId];
      try {
        localStorage.setItem('joyearn_mandatory_tasks_date', todayStr);
        localStorage.setItem('joyearn_mandatory_tasks_today', JSON.stringify(next));
      } catch {}
      return next;
    });

    const uid = currentUser?.uid || 'guest';
    await recordTaskCompletionInFirestore(uid, taskId, todayStr);
  };

  // Global Language state ('en' | 'ur')
  const [language, setLanguage] = useState<'en' | 'ur'>(() => {
    try {
      const saved = localStorage.getItem('joyearn_app_language');
      if (saved === 'ur' || saved === 'en') return saved;
    } catch {}
    return 'en';
  });
  const isUrdu = language === 'ur';
  const effectiveUrdu = isUrdu || seniorMode;

  // Apply credited referral Activity XP (non-cash engagement XP — NEVER inflates eligible points or USD)
  const applyCreditedReferralRewards = (creditedPoints: number, creditedRecords: VerifiedReferralRecord[]) => {
    if (creditedPoints <= 0 || creditedRecords.length === 0) return;
    activityXpRef.current += creditedPoints;
    setActivityXp((prev) => prev + creditedPoints);
    setTransactions((prev) => {
      const existingIds = new Set(prev.map((t) => t.id));
      const newTxs: TransactionRecord[] = creditedRecords
        .filter((r) => !existingIds.has(r.txId))
        .map((r) => ({
          id: r.txId,
          title: `Invite Friend Activity XP (${r.referredName})`,
          date: 'Today',
          points: r.rewardPoints,
          type: 'earn',
          status: 'Completed',
        }));
      return newTxs.length > 0 ? [...newTxs, ...prev] : prev;
    });
  };

  // Capture incoming ?ref= link on first load
  useEffect(() => {
    captureIncomingReferralFromUrl();
  }, []);

  // Register user's unique referral link, verify incoming referral signup, and auto-credit +50 permanent points
  useEffect(() => {
    if (!currentUser?.uid || currentUser.uid === 'guest' || currentUser.uid === 'local') return;
    let cancelled = false;
    (async () => {
      try {
        await ensureUserReferralCodeRegistered(currentUser);
        await processVerifiedReferralSignup(currentUser);
        const creditResult = await reconcileAndCreditPendingReferrals(currentUser);
        if (!cancelled && creditResult.newlyCreditedPoints > 0) {
          applyCreditedReferralRewards(creditResult.newlyCreditedPoints, creditResult.creditedRecords);
          soundService.playCoin();
        }
      } catch (err) {
        safeLog('Auth', 'warn', 'Referral sync warning', {
          code: (err as any)?.code || 'unknown',
        });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [currentUser?.uid]);

  // Initialize Auth, Lucky wheel, & anti-cheat daily resets (daily counters ONLY — NEVER resets lifetime points)
  useEffect(() => {
    const todayStr = getLocalDateKey();

    // Mandatory tasks reset at local midnight
    const savedMandatoryDate = localStorage.getItem('joyearn_mandatory_tasks_date');
    if (savedMandatoryDate !== todayStr) {
      localStorage.setItem('joyearn_mandatory_tasks_date', todayStr);
      localStorage.setItem('joyearn_mandatory_tasks_today', JSON.stringify([]));
      setCompletedDailyTaskIds([]);
    }

    // Anti-cheat: Check daily points ceiling reset (resets ONLY today's counter — NEVER touches saved points or USD)
    const startupUid = currentUserRef.current?.uid || localStorage.getItem('joyearn_stable_device_uid');
    const lastPointsDate =
      (startupUid ? localStorage.getItem(`joyearn_last_points_date_${startupUid}`) : null) ||
      localStorage.getItem('joyearn_last_points_date');
    if (lastPointsDate !== todayStr) {
      localStorage.setItem('joyearn_last_points_date', todayStr);
      localStorage.setItem('joyearn_today_points', '0');
      if (startupUid) {
        localStorage.setItem(`joyearn_last_points_date_${startupUid}`, todayStr);
        localStorage.setItem(`joyearn_today_points_${startupUid}`, '0');
      }
      todayPointsRef.current = 0;
      setTodayPoints(0);
    } else {
      const savedToday =
        (startupUid ? localStorage.getItem(`joyearn_today_points_${startupUid}`) : null) ||
        localStorage.getItem('joyearn_today_points');
      if (savedToday) {
        const parsed = parseInt(savedToday, 10) || 0;
        todayPointsRef.current = parsed;
        setTodayPoints(parsed);
      }
    }

    // Anti-cheat: Lucky wheel spin once per day
    const lastWheelSpin = localStorage.getItem('joyearn_lucky_wheel_last_spin');
    if (lastWheelSpin === todayStr) {
      setHasSpunWheelToday(true);
      setCompletedDailyTaskIds((prev) => prev.includes('daily_wheel') ? prev : [...prev, 'daily_wheel']);
    }

    // Anti-cheat: One daily chest bonus per day
    const lastChestClaim = localStorage.getItem('joyearn_daily_chest_last_claimed');
    if (lastChestClaim === todayStr) {
      setClaimedChestToday(true);
      setCompletedDailyTaskIds((prev) => prev.includes('daily_chest') ? prev : [...prev, 'daily_chest']);
    }

    // Daily quiz check
    if (isDailyQuizCompletedToday()) {
      setCompletedDailyTaskIds((prev) => prev.includes('daily_quiz') ? prev : [...prev, 'daily_quiz']);
    }

    setupNativeGoogleAuthBridge();

    // Startup reliability guard: never hang indefinitely on splash on slow mobile connections.
    // Wait for redirect sign-in result before treating initial null auth state as signed out.
    let authSettled = false;
    let redirectSettled = false;
    let redirectResolvedUser = false;

    const handleNativeAuthCompleted = (ev: Event) => {
      const user = (ev as CustomEvent<{ user?: any }>)?.detail?.user;
      if (user?.uid) {
        redirectResolvedUser = true;
        authSettled = true;
        clearTimeout(startupGuardTimer);
        setAuthReady(true);
        adMobManager.setActiveUserUid(user.uid);
        setHasCompletedFirstOpen(true);
        try {
          localStorage.setItem('joyearn_has_completed_onboarding', 'true');
        } catch {}
        handleUserChange({
          uid: user.uid,
          displayName: user.displayName,
          email: user.email,
          photoURL: user.photoURL,
          confirmationEmailSent: localStorage.getItem(`joyearn_email_sent_${user.uid}`) === 'true',
        });
        if (activeModalRef.current !== 'auth') {
          setActiveTab('home');
        }
      }
    };
    window.addEventListener('joyearn_native_auth_completed', handleNativeAuthCompleted);

    const redirectPromise = checkRedirectResult()
      .then((res) => {
        if (res?.user) {
          redirectResolvedUser = true;
          const isEmailSent = localStorage.getItem(`joyearn_email_sent_${res.user.uid}`) === 'true';
          const redirectedUser: AppUser = {
            uid: res.user.uid,
            displayName: res.user.displayName,
            email: res.user.email,
            photoURL: res.user.photoURL,
            confirmationEmailSent: isEmailSent,
          };
          authSettled = true;
          clearTimeout(startupGuardTimer);
          adMobManager.setActiveUserUid(res.user.uid);
          setHasCompletedFirstOpen(true);
          try {
            localStorage.setItem('joyearn_has_completed_onboarding', 'true');
          } catch {}
          handleUserChange(redirectedUser);
          setActiveTab('home');
          setAuthReady(true);
        }
      })
      .catch(() => {})
      .finally(() => {
        redirectSettled = true;
      });

    const startupGuardTimer = setTimeout(() => {
      if (!authSettled && !redirectResolvedUser) {
        const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
        const activeFirebaseUser = auth.currentUser;
        if (activeFirebaseUser && !currentUserRef.current) {
          const restoredUser: AppUser = {
            uid: activeFirebaseUser.uid,
            displayName: activeFirebaseUser.displayName,
            email: activeFirebaseUser.email,
            photoURL: activeFirebaseUser.photoURL,
            confirmationEmailSent: localStorage.getItem(`joyearn_email_sent_${activeFirebaseUser.uid}`) === 'true',
          };
          currentUserRef.current = restoredUser;
          setCurrentUser(restoredUser);
          if (activeFirebaseUser.displayName) {
            setUserName(activeFirebaseUser.displayName.split(' ')[0]);
          }
        } else if (isOffline) {
          const saved = getLastSavedProfile();
          if (saved && saved.uid && !isLegacyLocalProfileUid(saved.uid) && !currentUserRef.current) {
            const fallbackUser: AppUser = {
              uid: saved.uid,
              displayName: saved.displayName,
              email: saved.email,
              photoURL: saved.photoURL,
              confirmationEmailSent: saved.confirmationEmailSent,
            };
            currentUserRef.current = fallbackUser;
            setCurrentUser(fallbackUser);
            if (saved.displayName) {
              setUserName(saved.displayName.split(' ')[0]);
            }
          }
        } else {
          // Do not wipe saved profile snapshots before onAuthStateChanged confirms signed-out state;
          // slow mobile networks can finish persistence hydration shortly after 4.5s.
          currentUserRef.current = null;
          setCurrentUser(null);
          adMobManager.setActiveUserUid(null);
        }
        setAuthReady(true);
      }
    }, 4500);

    let unsubSessionWatcher: (() => void) | null = null;
    let lastSyncedUid: string | null = null;
    const unsubscribe = initAuth(
      (user) => {
        redirectResolvedUser = true;
        authSettled = true;
        clearTimeout(startupGuardTimer);
        setAuthReady(true);
        const isEmailSent = localStorage.getItem(`joyearn_email_sent_${user.uid}`) === 'true';
        const nextUser: AppUser = {
          uid: user.uid,
          displayName: user.displayName,
          email: user.email,
          photoURL: user.photoURL,
          confirmationEmailSent: isEmailSent
        };
        currentUserRef.current = nextUser;
        setCurrentUser(nextUser);
        adMobManager.setActiveUserUid(user.uid);
        if (user.displayName) {
          setUserName(user.displayName.split(' ')[0]);
        }

        const shouldRunStartupSync = lastSyncedUid !== user.uid;
        lastSyncedUid = user.uid;
        if (!shouldRunStartupSync) {
          return;
        }

        // Register current device session & watch for remote sign-out when Firestore service is available
        if (!isFirestoreServiceUnavailableBlocked()) {
          void registerCurrentSession(user.uid);
          void loadUserSocialSettings(user.uid).then(({ settings }) => {
            applyAccessibilityPreferencesToDocument(settings);
            if (settings.textSize === 'senior') {
              setSeniorMode(true);
            }
            if (settings.accountStatus === 'deactivated') {
              void saveUserSocialSettings(user.uid, { accountStatus: 'active' });
            }
          });
          void syncGameTaskProgressFromCloud(user.uid).then(() => {
            setGameProgressVersion((v) => v + 1);
          });
          if (unsubSessionWatcher) {
            unsubSessionWatcher();
            unsubSessionWatcher = null;
          }
          unsubSessionWatcher = watchCurrentSessionRevocation(user.uid, () => {
            lastSyncedUid = null;
            logout();
            handleUserChange(null);
            showToast('This device was signed out from another session.', 'info');
          });
        }

        // Replay any offline queued reward writes before restoring verified balance from Firestore.
        // CRITICAL: Never treat a failed/offline cloud request as a 0-point account!
        flushOfflineWriteQueue()
          .catch(() => {})
          .then(() => loadVerifiedUserBalance(user.uid))
          .then((verified) => {
          const localSnap = readSavedPointsSnapshot(user.uid, getLocalDateKey());

          if (verified.syncStatus === 'verified' || verified.syncStatus === 'reconciled') {
            const realPoints = verified.pointsResetMigrationId
              ? verified.points
              : Math.max(verified.points, localSnap.hasExplicitPoints ? localSnap.points : 0);
            const realStreak = Math.max(verified.streakDays, localSnap.streakDays, streakDaysRef.current);
            const realToday = verified.pointsResetMigrationId
              ? verified.todayPoints
              : Math.max(verified.todayPoints, localSnap.todayPoints);
            const realTotal = Math.max(verified.totalEarned, localSnap.totalEarned, realPoints);

            pointsRef.current = realPoints;
            streakDaysRef.current = realStreak;
            todayPointsRef.current = realToday;
            totalEarnedRef.current = realTotal;

            setPoints(realPoints);
            setStreakDays(realStreak);
            setTodayPoints(realToday);
            setTotalJoyPointsEarned(realTotal);

            const mappedTxs: TransactionRecord[] = verified.transactions.map((t) => ({
              id: t.txId,
              title: t.reason,
              type: t.points >= 0 ? 'earn' : 'perk',
              points: t.points,
              date: t.createdAt ? new Date(t.createdAt).toLocaleDateString() : 'Verified',
              status: t.status === 'pending_sync' ? 'Pending' : 'Completed',
            }));
            if (mappedTxs.length > 0) {
              setTransactions(mappedTxs);
            }

            const vaultAfterSync = readLocalPointsVault(user.uid);
            const realConvertedUsd = Math.max(vaultAfterSync.convertedDollarBalance, localSnap.convertedDollarBalance);
            const realApprovedUsd = Math.max(
              verified.approvedBalanceUSD || 0,
              vaultAfterSync.approvedBalanceUSD || 0,
              localSnap.approvedBalanceUSD || 0,
              realConvertedUsd
            );
            activityXpRef.current = vaultAfterSync.activityXp;
            convertedDollarRef.current = realConvertedUsd;
            approvedBalanceUsdRef.current = realApprovedUsd;
            setActivityXp(vaultAfterSync.activityXp);
            setConvertedDollarBalance(realConvertedUsd);
            setApprovedBalanceUSD(realApprovedUsd);

            persistLocalPointsSnapshot(user.uid, {
              points: realPoints,
              todayPoints: realToday,
              totalEarned: realTotal,
              streakDays: realStreak,
              approvedBalanceUSD: realApprovedUsd,
              transactions: mappedTxs.length > 0 ? mappedTxs : undefined,
            });
          } else if (verified.syncStatus === 'cached_unverified') {
            // Backend temporarily unavailable: keep last verified balance, NEVER overwrite cloud with 0!
            const preservedPoints = Math.max(verified.points, localSnap.points, pointsRef.current);
            const preservedStreak = Math.max(verified.streakDays, localSnap.streakDays, streakDaysRef.current);
            const preservedToday = Math.max(verified.todayPoints, localSnap.todayPoints, todayPointsRef.current);
            const preservedTotal = Math.max(verified.totalEarned, localSnap.totalEarned, totalEarnedRef.current, preservedPoints);
            const preservedActivityXp = Math.max(localSnap.activityXp, activityXpRef.current);
            const preservedConvertedUsd = Math.max(localSnap.convertedDollarBalance, convertedDollarRef.current);
            const preservedApprovedUsd = Math.max(
              verified.approvedBalanceUSD || 0,
              localSnap.approvedBalanceUSD || 0,
              approvedBalanceUsdRef.current,
              preservedConvertedUsd
            );

            pointsRef.current = preservedPoints;
            streakDaysRef.current = preservedStreak;
            todayPointsRef.current = preservedToday;
            totalEarnedRef.current = preservedTotal;
            activityXpRef.current = preservedActivityXp;
            convertedDollarRef.current = preservedConvertedUsd;
            approvedBalanceUsdRef.current = preservedApprovedUsd;

            setPoints(preservedPoints);
            setStreakDays(preservedStreak);
            setTodayPoints(preservedToday);
            setTotalJoyPointsEarned(preservedTotal);
            setActivityXp(preservedActivityXp);
            setConvertedDollarBalance(preservedConvertedUsd);
            setApprovedBalanceUSD(preservedApprovedUsd);
          } else {
            // Brand-new Firestore account: preserve any local points & USD balance saved on this device
            const preservedPoints = Math.max(localSnap.points, pointsRef.current);
            const preservedStreak = Math.max(localSnap.streakDays, streakDaysRef.current);
            const preservedToday = Math.max(localSnap.todayPoints, todayPointsRef.current);
            const preservedTotal = Math.max(localSnap.totalEarned, totalEarnedRef.current, preservedPoints);
            const preservedActivityXp = Math.max(localSnap.activityXp, activityXpRef.current);
            const preservedConvertedUsd = Math.max(localSnap.convertedDollarBalance, convertedDollarRef.current);
            const preservedApprovedUsd = Math.max(
              localSnap.approvedBalanceUSD || 0,
              approvedBalanceUsdRef.current,
              preservedConvertedUsd
            );

            pointsRef.current = preservedPoints;
            streakDaysRef.current = preservedStreak;
            todayPointsRef.current = preservedToday;
            totalEarnedRef.current = preservedTotal;
            activityXpRef.current = preservedActivityXp;
            convertedDollarRef.current = preservedConvertedUsd;
            approvedBalanceUsdRef.current = preservedApprovedUsd;

            setPoints(preservedPoints);
            setStreakDays(preservedStreak);
            setTodayPoints(preservedToday);
            setTotalJoyPointsEarned(preservedTotal);
            setActivityXp(preservedActivityXp);
            setConvertedDollarBalance(preservedConvertedUsd);
            setApprovedBalanceUSD(preservedApprovedUsd);

            persistLocalPointsSnapshot(user.uid, {
              points: preservedPoints,
              todayPoints: preservedToday,
              totalEarned: preservedTotal,
              streakDays: preservedStreak,
              approvedBalanceUSD: preservedApprovedUsd,
            });

            if (user.email || user.displayName || preservedStreak > 0) {
              syncUserDataToCloud(user.uid, {
                points: 0,
                streakDays: Math.min(1, preservedStreak),
                todayPoints: 0,
                totalEarned: 0,
                approvedBalanceUSD: 0,
                email: user.email,
                displayName: user.displayName,
                lastActiveDate: getLocalDateKey(),
              }).catch(() => {});
            }
          }
        }).catch(() => {
          // Never sign out or reset points on network/Firestore error
        });
      },
      async () => {
        await waitForAuthReady(2500);
        if (!redirectSettled) {
          await redirectPromise;
        }
        if (redirectResolvedUser || auth.currentUser) {
          return;
        }
        authSettled = true;
        clearTimeout(startupGuardTimer);
        // Firebase onAuthStateChanged has fired and confirmed no active Firebase session.
        setAuthReady(true);
        const cached = getLastSavedProfile();
        const isOfflineWithRealCachedUid =
          typeof navigator !== 'undefined' &&
          navigator.onLine === false &&
          Boolean(cached?.uid && !isLegacyLocalProfileUid(cached.uid));

        if (!isOfflineWithRealCachedUid) {
          lastSyncedUid = null;
          // Clear expired session markers while preserving email/name hint & all per-UID points/USD vaults
          clearSessionKeepEmailHint();
          currentUserRef.current = null;
          setCurrentUser(null);
          adMobManager.setActiveUserUid(null);
          // Non-blocking persistent server-verified guest identity (never pops up a login wall)
          void ensureGuestOrAuthenticatedSession().then((guestRes) => {
            if (guestRes.ok && guestRes.uid) {
              setGuestSessionUid(guestRes.uid);
            }
          });
        }
      }
    );

    return () => {
      window.removeEventListener('joyearn_native_auth_completed', handleNativeAuthCompleted);
      clearTimeout(startupGuardTimer);
      if (unsubSessionWatcher) {
        unsubSessionWatcher();
        unsubSessionWatcher = null;
      }
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // Listen for Firestore server quota / busy notification (normalized string guard prevents React Error #31)
  useEffect(() => {
    const handleServerBusy = (e: any) => {
      const rawDetail = e?.detail;
      const msg =
        typeof rawDetail === 'string'
          ? rawDetail
          : rawDetail && typeof rawDetail.message === 'string'
          ? rawDetail.message
          : 'The server is busy right now. Your progress is saved on your device and will sync later.';
      setServerBusyNotice(msg);
      setTimeout(() => {
        setServerBusyNotice(null);
      }, 7000);
    };
    window.addEventListener('joyearn_server_busy', handleServerBusy);
    return () => window.removeEventListener('joyearn_server_busy', handleServerBusy);
  }, []);

  // Listen for essential Account Security new-login alerts (non-sensitive, separate from promo notifications)
  const shownSecurityKeysRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    const handleSecurityAlert = (e: Event) => {
      const detail = (e as CustomEvent<{ title?: string; body?: string; message?: string; dedupeKey?: string }>)?.detail;
      const dedupeKey = typeof detail?.dedupeKey === 'string' ? detail.dedupeKey.trim() : '';
      if (dedupeKey) {
        if (shownSecurityKeysRef.current.has(dedupeKey)) return;
        shownSecurityKeysRef.current.add(dedupeKey);
      }
      const msg =
        (typeof detail?.body === 'string' && detail.body.trim()) ||
        (typeof detail?.message === 'string' && detail.message.trim()) ||
        'A new device signed in to your JoyEarn account. Review active sessions in Settings.';
      showToast(msg, 'info');
    };
    window.addEventListener('joyearn_security_alert', handleSecurityAlert);
    return () => window.removeEventListener('joyearn_security_alert', handleSecurityAlert);
  }, []);

  const handleCheckAppUpdates = async (manualTrigger: boolean = false) => {
    try {
      const evaluation = await checkForAppUpdate({ forceServer: manualTrigger });
      setAppUpdateEval(evaluation);
      if (evaluation.shouldPromptModal) {
        setIsUpdateModalOpen(true);
      } else if (manualTrigger) {
        showToast(
          evaluation.hasUpdate
            ? `New JoyEarn Update Available: v${evaluation.latestVersion}`
            : `JoyEarn v${evaluation.currentVersion} is up to date.`,
          evaluation.hasUpdate ? 'info' : 'success'
        );
      }
    } catch {
      if (manualTrigger) {
        showToast('Unable to check for updates right now. Continuing normally.', 'info');
      }
    }
  };

  useEffect(() => {
    let mounted = true;
    void checkForAppUpdate().then((evaluation) => {
      if (!mounted) return;
      setAppUpdateEval(evaluation);
      if (evaluation.shouldPromptModal && evaluation.isMandatory) {
        setIsUpdateModalOpen(true);
      }
    });

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void checkForAppUpdate().then((evaluation) => {
          if (!mounted) return;
          setAppUpdateEval(evaluation);
          if (evaluation.shouldPromptModal && evaluation.isMandatory) {
            setIsUpdateModalOpen(true);
          }
        });
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    const unsubUpdates = subscribeAppUpdateChanges(() => {
      void checkForAppUpdate().then((evaluation) => {
        if (!mounted) return;
        setAppUpdateEval(evaluation);
        if (evaluation.shouldPromptModal && evaluation.isMandatory) {
          setIsUpdateModalOpen(true);
        }
      });
    });

    return () => {
      mounted = false;
      document.removeEventListener('visibilitychange', handleVisibility);
      unsubUpdates();
    };
  }, []);

  const handleLanguageChange = (lang: 'en' | 'ur') => {
    setLanguage(lang);
    setSeniorMode(lang === 'ur');
    try {
      localStorage.setItem('joyearn_app_language', lang);
    } catch {}
  };

  const handleWheelSpinCompleted = () => {
    const todayStr = getLocalDateKey();
    localStorage.setItem('joyearn_lucky_wheel_last_spin', todayStr);
    setHasSpunWheelToday(true);
    markMandatoryTaskDone('daily_wheel');
    recordGameTaskEvent(currentUserRef.current?.uid, { gameId: 'lucky_wheel', type: 'spin' });
    setGameProgressVersion((v) => v + 1);
  };

  const handleUserChange = (user: AppUser | null) => {
    const prevUid = currentUserRef.current?.uid || null;
    currentUserRef.current = user;
    setCurrentUser(user);
    if (user) {
      try {
        localStorage.setItem('joyearn_app_user', JSON.stringify(user));
        if (user.uid) {
          localStorage.setItem('joyearn_points_owner_uid', user.uid);
        }
      } catch {}
      if (user.displayName) {
        setUserName(user.displayName.split(' ')[0]);
      }
      if (user.confirmationEmailSent && user.uid) {
        localStorage.setItem(`joyearn_email_sent_${user.uid}`, 'true');
      }
      if (user.uid) {
        const sameOrPreLogin = !prevUid || prevUid === user.uid || isLegacyLocalProfileUid(prevUid);
        const todayStr = getLocalDateKey();
        const snap = readSavedPointsSnapshot(user.uid, todayStr);
        const vaultSnapForUser = readLocalPointsVault(user.uid);

        const restoredPoints = sameOrPreLogin ? Math.max(snap.points, pointsRef.current) : snap.points;
        const restoredToday = sameOrPreLogin ? Math.max(snap.todayPoints, todayPointsRef.current) : snap.todayPoints;
        const restoredTotal = sameOrPreLogin
          ? Math.max(snap.totalEarned, totalEarnedRef.current, restoredPoints)
          : Math.max(snap.totalEarned, restoredPoints);
        const restoredStreak = sameOrPreLogin ? Math.max(snap.streakDays, streakDaysRef.current) : snap.streakDays;
        const restoredXp = sameOrPreLogin
          ? Math.max(activityXpRef.current, vaultSnapForUser.activityXp)
          : vaultSnapForUser.activityXp;
        const restoredConvertedUsd = sameOrPreLogin
          ? Math.max(convertedDollarRef.current, vaultSnapForUser.convertedDollarBalance)
          : vaultSnapForUser.convertedDollarBalance;
        const restoredApprovedUsd = sameOrPreLogin
          ? Math.max(approvedBalanceUsdRef.current, snap.approvedBalanceUSD, vaultSnapForUser.approvedBalanceUSD, restoredConvertedUsd)
          : Math.max(snap.approvedBalanceUSD, vaultSnapForUser.approvedBalanceUSD, restoredConvertedUsd);

        pointsRef.current = restoredPoints;
        todayPointsRef.current = restoredToday;
        totalEarnedRef.current = restoredTotal;
        streakDaysRef.current = restoredStreak;
        activityXpRef.current = restoredXp;
        convertedDollarRef.current = restoredConvertedUsd;
        approvedBalanceUsdRef.current = restoredApprovedUsd;

        setPoints(restoredPoints);
        setTodayPoints(restoredToday);
        setTotalJoyPointsEarned(restoredTotal);
        setStreakDays(restoredStreak);
        setActivityXp(restoredXp);
        setConvertedDollarBalance(restoredConvertedUsd);
        setApprovedBalanceUSD(restoredApprovedUsd);

        try {
          const uidTxRaw = localStorage.getItem(`joyearn_transactions_${user.uid}`);
          if (uidTxRaw) {
            const parsedTx = JSON.parse(uidTxRaw);
            if (Array.isArray(parsedTx)) {
              setTransactions(parsedTx);
            }
          } else if (!sameOrPreLogin) {
            setTransactions([]);
          }
          const doneIdsRaw = localStorage.getItem(`joyearn_completed_community_tasks_${user.uid}`);
          if (doneIdsRaw) {
            const doneIds = JSON.parse(doneIdsRaw);
            if (Array.isArray(doneIds)) {
              setTasks(INITIAL_TASKS.map((t) => (doneIds.includes(t.id) ? { ...t, completed: true } : t)));
            }
          } else if (!sameOrPreLogin) {
            setTasks(INITIAL_TASKS);
          }
        } catch {}
      }
    } else {
      // Logout: clear active session display pointers ONLY — NEVER erase per-UID vaults, cloud snapshots, or withdrawal history
      try {
        localStorage.removeItem('joyearn_app_user');
        localStorage.removeItem('joyearn_points_owner_uid');
        localStorage.removeItem('joyearn_points');
        localStorage.removeItem('joyearn_today_points');
        localStorage.removeItem('joyearn_last_points_date');
        localStorage.removeItem('joyearn_lifetime_points');
        localStorage.removeItem('joyearn_streak_days');
        localStorage.removeItem('joyearn_transactions');
        localStorage.removeItem('joyearn_approved_balance_usd');
      } catch {}
      pointsRef.current = 0;
      todayPointsRef.current = 0;
      totalEarnedRef.current = 0;
      streakDaysRef.current = 0;
      activityXpRef.current = 0;
      convertedDollarRef.current = 0;
      approvedBalanceUsdRef.current = 0;
      setPoints(0);
      setTodayPoints(0);
      setTotalJoyPointsEarned(0);
      setStreakDays(0);
      setActivityXp(0);
      setConvertedDollarBalance(0);
      setApprovedBalanceUSD(0);
      setTransactions([]);
      setTasks(INITIAL_TASKS);
    }
  };

  // Monetization & Ad Free state
  const [hasAdFree] = useState<boolean>(() => {
    return typeof window !== 'undefined' ? localStorage.getItem('joyearn_has_ad_free') === 'true' : false;
  });

  // Content state (Rotates daily from 190+ video curriculum and 1,000 question bank)
  const [videos, setVideos] = useState<VideoContent[]>(() => {
    try {
      const unlocked = getTodayUnlockedVideos();
      return unlocked.length > 0 ? unlocked : INITIAL_VIDEOS;
    } catch {
      return INITIAL_VIDEOS;
    }
  });
  const [quizzes, setQuizzes] = useState<QuizItem[]>(INITIAL_QUIZZES);
  const fullQuizLoadedRef = useRef(false);
  const [tasks, setTasks] = useState<SponsoredTask[]>(() => {
    try {
      const savedIdsRaw = localStorage.getItem(`joyearn_completed_community_tasks_${initialUid || 'local'}`);
      const doneIds = savedIdsRaw ? (JSON.parse(savedIdsRaw) as string[]) : [];
      if (Array.isArray(doneIds) && doneIds.length > 0) {
        return INITIAL_TASKS.map((t) => (doneIds.includes(t.id) ? { ...t, completed: true } : t));
      }
    } catch {}
    return INITIAL_TASKS;
  });
  const [transactions, setTransactions] = useState<TransactionRecord[]>(() => {
    try {
      const uid = initialUid;
      const saved =
        (uid ? localStorage.getItem(`joyearn_transactions_${uid}`) : null) ||
        localStorage.getItem('joyearn_transactions');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return INITIAL_TRANSACTIONS;
  });
  const [referrals] = useState<ReferralUser[]>(INITIAL_REFERRALS);
  const [completedQuizIds, setCompletedQuizIds] = useState<string[]>([]);
  const [watchedVideoIds, setWatchedVideoIds] = useState<string[]>([]);
  const [gamesCompletedCount, setGamesCompletedCount] = useState<number>(0);
  const [dailyFeatureVersion, setDailyFeatureVersion] = useState<number>(0);

  useEffect(() => {
    const onFeatureUpdated = () => setDailyFeatureVersion((v) => v + 1);
    window.addEventListener('joyearn_feature_activity_updated', onFeatureUpdated);
    return () => window.removeEventListener('joyearn_feature_activity_updated', onFeatureUpdated);
  }, []);

  // Active primary bottom navigation tab & navigation history
  const [activeTab, setActiveTab] = useState<NavTab>('past_papers');
  const [vlogsInitialTab, setVlogsInitialTab] = useState<'videos' | 'vlogs'>('videos');
  const [learnNavTarget, setLearnNavTarget] = useState<{
    section: 'alphabet' | 'numbers' | 'bioscience' | 'offline' | 'daily_quiz' | 'quizzes';
    view: 'browse' | 'daily_quiz' | 'lesson_quiz';
    reqId: number;
  }>({ section: 'alphabet', view: 'browse', reqId: 0 });
  // Active modal
  const [activeModal, setActiveModal] = useState<ActiveModalType>(null);
  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.location.pathname === '/delete-account' &&
      currentUser?.uid &&
      !isLegacyLocalProfileUid(currentUser.uid)
    ) {
      setActiveModal('settings');
    }
  }, [currentUser?.uid]);
  const [engagementModal, setEngagementModal] = useState<EngagementModalTab>(null);
  const [isCameraStudioOpen, setIsCameraStudioOpen] = useState(false);
  const [isGalleryUploadOpen, setIsGalleryUploadOpen] = useState(false);
  const [pendingReelsGalleryFile, setPendingReelsGalleryFile] = useState<File | null>(null);
  const [activeCreatorProfile, setActiveCreatorProfile] = useState<{
    uid: string;
    name?: string;
    photo?: string;
  } | null>(null);
  const [showHomeStatsSheet, setShowHomeStatsSheet] = useState(false);
  const [vlogsRefreshTrigger, setVlogsRefreshTrigger] = useState(0);
  const [activeDailyMission, setActiveDailyMission] = useState<DailyMissionId | null>(null);
  const [missionsRefreshKey, setMissionsRefreshKey] = useState(0);
  const [appToast, setAppToast] = useState<{ message: string; tone: 'info' | 'warn' | 'success' } | null>(null);
  const appToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [activeRewardCelebration, setActiveRewardCelebration] = useState<RewardCelebrationPayload | null>(null);
  const inFlightTxKeysRef = useRef<Set<string>>(new Set());
  const [userWithdrawals, setUserWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [weeklyLeaderboardRaw, setWeeklyLeaderboardRaw] = useState<WeeklyLeaderboardEntry[]>([]);
  const [claimingWeeklyBonus, setClaimingWeeklyBonus] = useState(false);

  useEffect(() => {
    adMobManager.setWorkflowBusy('camera', isCameraStudioOpen);
    return () => adMobManager.setWorkflowBusy('camera', false);
  }, [isCameraStudioOpen]);

  useEffect(() => {
    adMobManager.setWorkflowBusy('wallet', activeTab === 'wallet' || activeModal === 'wallet');
    return () => adMobManager.setWorkflowBusy('wallet', false);
  }, [activeTab, activeModal]);

  const appResumeStateRef = useRef({ hasAdFree, isCameraStudioOpen });
  useEffect(() => {
    appResumeStateRef.current = { hasAdFree, isCameraStudioOpen };
  }, [hasAdFree, isCameraStudioOpen]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    let wasHidden = false;
    const handleAppVisibility = () => {
      if (document.visibilityState !== 'visible') {
        wasHidden = true;
        return;
      }
      if (!wasHidden) return;
      wasHidden = false;
      adMobManager.syncNativeDiagnostics();
      adMobManager.preloadAllFormats();
      const { hasAdFree: adFreeNow, isCameraStudioOpen: camOpenNow } = appResumeStateRef.current;
      const emailNow = currentUserRef.current?.email || null;
      if (
        adMobManager.getSdkStatus() === 'native_bridge_ready' &&
        !adFreeNow &&
        !camOpenNow &&
        !adMobManager.isOwnerAdExempt(emailNow) &&
        !adMobManager.isWorkflowBusy()
      ) {
        void adMobManager.showNativeAppOpen(emailNow);
      }
    };
    document.addEventListener('visibilitychange', handleAppVisibility);
    return () => document.removeEventListener('visibilitychange', handleAppVisibility);
  }, []);

  useEffect(() => {
    const uid = currentUser?.uid;
    if (uid && uid !== 'guest') {
      loadUserWithdrawals(uid, false)
        .then((list) => setUserWithdrawals(list))
        .catch(() => {});
      try {
        const savedIdsRaw = localStorage.getItem(`joyearn_completed_community_tasks_${uid}`);
        const doneIds = savedIdsRaw ? (JSON.parse(savedIdsRaw) as string[]) : [];
        if (Array.isArray(doneIds) && doneIds.length > 0) {
          setTasks((prev) => prev.map((t) => (doneIds.includes(t.id) ? { ...t, completed: true } : t)));
        }
      } catch {}
    }
    const cancelLeaderboard = scheduleIdleTask(() => {
      fetchWeeklyLeaderboard(false)
        .then((res) => setWeeklyLeaderboardRaw(res.entries || []))
        .catch(() => {});
    }, 1800);
    return cancelLeaderboard;
  }, [currentUser?.uid, scheduleIdleTask]);

  const handlePublishCameraVlog = async (
    vlog: {
      title: string;
      description?: string;
      category: string;
      entertainmentCategory?: string;
      videoUrl: string;
      duration: string;
      thumbnailUrl?: string;
      videoBlob?: Blob;
      vlogId?: string;
      existingUploadedVideoUrl?: string;
      existingStoragePath?: string;
      commentPrivacy?: 'public' | 'private';
      visibility?: 'public' | 'private' | 'unlisted';
      hashtags?: string[];
      captionsText?: string;
      uploadController?: import('./services/platformApiService').ChunkedUploadController;
      onUploadStatusChange?: (
        status: 'uploading' | 'paused' | 'processing' | 'ready' | 'cancelled' | 'error'
      ) => void;
    },
    onProgress?: (percent: number) => void
  ): Promise<{
    success: boolean;
    error?: string;
    authRequired?: boolean;
    vlogId?: string;
    uploadedVideoUrl?: string;
    storagePath?: string;
  }> => {
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'publish video');
    if (!authCheck.ok || !authCheck.user) {
      return {
        success: false,
        authRequired: true,
        error: authCheck.error || 'Unable to verify guest session before publishing your video.',
      };
    }
    const verifiedUid = authCheck.user.uid;
    adMobManager.setWorkflowBusy('upload', true);
    try {
      const res = await submitVlog({
        uid: verifiedUid,
        creatorName: currentUser?.displayName || authCheck.user.displayName || userName || 'JoyEarn Creator',
        creatorPhotoURL: currentUser?.photoURL || authCheck.user.photoURL || '',
        title: vlog.title,
        description: vlog.description || vlog.title,
        category: (vlog.category as VlogCategory) || 'other',
        entertainmentCategory: vlog.entertainmentCategory,
        hashtags: vlog.hashtags,
        captionsText: vlog.captionsText,
        vlogId: vlog.vlogId,
        existingUploadedVideoUrl: vlog.existingUploadedVideoUrl,
        existingStoragePath: vlog.existingStoragePath,
        videoType: 'recorded',
        videoBlob: vlog.videoBlob,
        thumbnailUrl: vlog.thumbnailUrl,
        duration: vlog.duration,
        isShort: true,
        visibility: vlog.visibility || 'public',
        commentPrivacy: vlog.commentPrivacy === 'private' ? 'private' : 'public',
        uploadController: vlog.uploadController,
        onUploadProgress: onProgress,
        onUploadStatusChange: vlog.onUploadStatusChange,
      });
      if (res.success && res.vlog) {
        const rewardPts = Math.max(20, appSettings.points?.vlogPublishPoints || 50);
        void handleAwardTaskPoints(
          rewardPts,
          `Published Community Vlog: ${vlog.title}`,
          'vlog_publish',
          `task_vlog_${res.vlog.id}`
        );
        if (activeTab !== 'home') {
          setVlogsInitialTab('videos');
          setActiveTab('vlogs');
        }
        setVlogsRefreshTrigger((n) => n + 1);
        showToast('Your vlog has been uploaded successfully.', 'success');
        return {
          success: true,
          vlogId: res.vlog.id,
          uploadedVideoUrl: res.vlog.videoUrl,
        };
      }
      return {
        success: false,
        error: res.error || 'Could not publish video.',
        authRequired: res.authRequired,
        vlogId: res.vlogId,
        uploadedVideoUrl: res.uploadedVideoUrl,
        storagePath: res.storagePath,
      };
    } finally {
      adMobManager.setWorkflowBusy('upload', false);
    }
  };

  const showToast = useCallback((message: string, tone: 'info' | 'warn' | 'success' = 'info') => {
    setAppToast({ message, tone });
    if (appToastTimerRef.current) clearTimeout(appToastTimerRef.current);
    appToastTimerRef.current = setTimeout(() => setAppToast(null), 4000);
  }, []);

  const tabScrollPositions = useRef<Record<string, number>>({});
  const tabHistoryRef = useRef<NavTab[]>(['past_papers']);
  const activeTabRef = useRef<NavTab>('past_papers');
  const activeModalRef = useRef<ActiveModalType | null>(null);

  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  useEffect(() => {
    activeModalRef.current = activeModal;
  }, [activeModal]);

  const [appSettings, setAppSettings] = useState<FullAppSettings>(() => appSettingsService.getSettings());

  useEffect(() => {
    appSettingsService.initRealtimeSync();
    const unsub = appSettingsService.subscribe((settings) => {
      setAppSettings(settings);
    });
    return unsub;
  }, []);

  // Global Back navigation handler (browser history, Android hardware back, and gesture back)
  useEffect(() => {
    const handlePopState = () => {
      // 1. If an active modal is open, close the modal first
      if (activeModalRef.current !== null) {
        setActiveModal(null);
        return;
      }
      // 2. If tab history has depth, return to the previous tab
      if (tabHistoryRef.current.length > 1) {
        tabHistoryRef.current.pop();
        const prevTab = tabHistoryRef.current[tabHistoryRef.current.length - 1] || 'past_papers';
        setActiveTab(prevTab);
        // Scroll restoration
        requestAnimationFrame(() => {
          const savedPos = tabScrollPositions.current[prevTab];
          if (typeof savedPos === 'number' && savedPos > 0) {
            window.scrollTo({ top: savedPos, behavior: 'instant' });
          } else {
            window.scrollTo({ top: 0, behavior: 'instant' });
          }
        });
      } else if (activeTabRef.current !== 'past_papers') {
        setActiveTab('past_papers');
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const [showFeatureExitInterstitial, setShowFeatureExitInterstitial] = useState(false);
  const [gameProgressVersion, setGameProgressVersion] = useState(0);
  const [miniGameInitialTab, setMiniGameInitialTab] = useState<'menu' | 'ludo' | 'match' | 'puzzle' | 'memory'>('menu');
  const [claimingGameTaskId, setClaimingGameTaskId] = useState<string | null>(null);

  // Closing modals never forces an unexpected fullscreen ad
  const handleCloseFeatureModal = (_featureName: string) => {
    setActiveModal(null);
  };

  const openModalWithHistory = useCallback((modal: ActiveModalType) => {
    try {
      window.history.pushState({ modal }, '', '');
    } catch {}
    setActiveModal(modal);
  }, []);

  const handleOpenLearn = useCallback(
    (
      section: 'alphabet' | 'numbers' | 'bioscience' | 'offline' | 'daily_quiz' | 'quizzes' = 'alphabet',
      view: 'browse' | 'daily_quiz' | 'lesson_quiz' = section === 'daily_quiz' ? 'daily_quiz' : 'browse'
    ) => {
      setLearnNavTarget((prev) => ({ section, view, reqId: prev.reqId + 1 }));
      openModalWithHistory('learn');
    },
    [openModalWithHistory]
  );

  const handleSelectTab = useCallback((tab: NavTab, initialSubTab?: 'videos' | 'vlogs') => {
    soundService.playClick();
    let targetTab: NavTab = tab;
    if (tab === 'watch') {
      setVlogsInitialTab('videos');
      targetTab = 'vlogs';
    } else if (tab === 'vlogs') {
      if (initialSubTab) {
        setVlogsInitialTab(initialSubTab);
      }
    }

    const currentTab = activeTabRef.current;
    if (targetTab === currentTab) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    // Switching tabs NEVER forces an unexpected interstitial ad
    tabScrollPositions.current[currentTab] = window.scrollY;
    tabHistoryRef.current.push(targetTab);
    try {
      window.history.pushState({ tab: targetTab }, '', '');
    } catch {}
    activeTabRef.current = targetTab;
    setActiveTab(targetTab);
    // Restore previous scroll position if returning, or open at top position
    requestAnimationFrame(() => {
      const savedPos = tabScrollPositions.current[targetTab];
      if (typeof savedPos === 'number' && savedPos > 0) {
        window.scrollTo({ top: savedPos, behavior: 'instant' });
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    });
  }, []);

  const [showDailyGoalsCalendarModal, setShowDailyGoalsCalendarModal] = useState(false);
  const [showAdvertiseModal, setShowAdvertiseModal] = useState(false);
  const [showAdvertiserPortalModal, setShowAdvertiserPortalModal] = useState(false);

  useEffect(() => {
    return scheduleIdleTask(() => {
      void syncFrequencyConfigFromServer();
    }, 1500);
  }, [scheduleIdleTask]);

  useEffect(() => {
    const handleOpenAdModal = () => setShowAdvertiseModal(true);
    window.addEventListener('joyearn-open-advertise', handleOpenAdModal);
    return () => window.removeEventListener('joyearn-open-advertise', handleOpenAdModal);
  }, []);

  // Immersive Sticky Mode hook
  const { isImmersive, toggleImmersive } = useImmersiveMode();

  // First-launch state: shows dedicated Google Sign-in screen on install/first open
  const [, setHasCompletedFirstOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('joyearn_has_completed_onboarding') === 'true';
    }
    return false;
  });

  // Play Store In-App Rate dialog state (Opened manually from Settings)
  const [showRateModal, setShowRateModal] = useState(false);
  const [showStreakLeaderboard, setShowStreakLeaderboard] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);

  // Exclusive Owner Identification: ONLY joyearnlearner@gmail.com or active owner email
  const isOwnerLoggedIn = Boolean(
    currentUser?.email && (
      currentUser.email.trim().toLowerCase() === (appSettings.general?.ownerEmail || ADMIN_EMAIL).trim().toLowerCase() ||
      currentUser.email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase()
    )
  );

  // Android Native UI preference
  const [androidFrameMode, setAndroidFrameMode] = useState(false);

  // Uncompleted tasks count & unread notification bell badge state
  const uncompletedTasksCount = tasks.filter((t) => !t.completed).length;
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem('joyearn_notifications_enabled') !== 'false';
    } catch {
      return true;
    }
  });
  const [unreadNotifCount, setUnreadNotifCount] = useState<number>(0);
  const [serverUnreadCount, setServerUnreadCount] = useState<number>(0);
  const [notifAcknowledgedDate, setNotifAcknowledgedDate] = useState<string>(() => {
    try {
      return localStorage.getItem('joyearn_notif_last_viewed_date') || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    const onSettingChange = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (typeof detail === 'boolean') {
        setNotificationsEnabled(detail);
      }
    };
    window.addEventListener('joyearn_notifications_setting_changed', onSettingChange);
    return () => window.removeEventListener('joyearn_notifications_setting_changed', onSettingChange);
  }, []);

  // Subscribe to real server unread counts and sync push SW / native FCM token & deep links
  useEffect(() => {
    const unsub = subscribeServerUnreadCount((count) => {
      setServerUnreadCount(count);
    });
    const cancelPushSw = scheduleIdleTask(() => {
      void registerWebPushServiceWorkerSafe();
    }, 2200);

    const applyDeepLink = (payload: PushDeepLinkPayload | null | undefined) => {
      if (!payload || typeof payload !== 'object') return;
      if (payload.postId) {
        setActiveTab('home');
        setVlogsRefreshTrigger((n) => n + 1);
        return;
      }
      if (payload.targetType === 'announcement') {
        setActiveModal('notifications');
        return;
      }
      if (payload.targetType === 'profile') {
        setActiveTab('profile');
        return;
      }
      if (payload.targetType === 'wallet') {
        setActiveTab('wallet');
        return;
      }
      if (payload.targetType === 'settings') {
        setActiveModal('settings');
      }
    };

    try {
      const params = new URLSearchParams(window.location.search);
      const postParam = params.get('post');
      const annParam = params.get('announcement');
      const tabParam = params.get('tab');
      if (postParam) {
        applyDeepLink({ postId: postParam, targetType: 'post' });
      } else if (annParam) {
        applyDeepLink({ targetType: 'announcement', targetId: annParam });
      } else if (tabParam === 'profile' || tabParam === 'wallet' || tabParam === 'tasks' || tabParam === 'games') {
        setActiveTab(tabParam as NavTab);
      }
    } catch {}

    const pendingNative = consumeNativePendingDeepLink();
    if (pendingNative) {
      applyDeepLink(pendingNative);
    }

    const prevHandler = (window as any).__joyearnOnPushDeepLink;
    (window as any).__joyearnOnPushDeepLink = (raw: string | PushDeepLinkPayload) => {
      if (typeof prevHandler === 'function') prevHandler(raw);
      try {
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        applyDeepLink(parsed as PushDeepLinkPayload);
      } catch {}
    };

    const onSwMessage = (ev: MessageEvent) => {
      const data = ev?.data;
      if (data?.type === 'JOYEARN_PUSH_DEEP_LINK' && data?.url) {
        try {
          const url = new URL(data.url, window.location.origin);
          const postParam = url.searchParams.get('post');
          const annParam = url.searchParams.get('announcement');
          const tabParam = url.searchParams.get('tab');
          if (postParam) {
            applyDeepLink({ postId: postParam, targetType: 'post' });
          } else if (annParam) {
            applyDeepLink({ targetType: 'announcement', targetId: annParam });
          } else if (tabParam === 'profile' || tabParam === 'wallet' || tabParam === 'tasks') {
            setActiveTab(tabParam as NavTab);
          }
        } catch {}
      }
    };
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', onSwMessage);
    }

    return () => {
      cancelPushSw();
      unsub();
      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', onSwMessage);
      }
      if ((window as any).__joyearnOnPushDeepLink && typeof prevHandler !== 'undefined') {
        (window as any).__joyearnOnPushDeepLink = prevHandler;
      }
    };
  }, [scheduleIdleTask]);

  useEffect(() => {
    if (activeModal !== 'learn' || fullQuizLoadedRef.current) return;
    fullQuizLoadedRef.current = true;
    import('./data/quizDatabase')
      .then((mod) => {
        if (Array.isArray(mod.ALL_QUIZZES) && mod.ALL_QUIZZES.length > 0) {
          setQuizzes(mod.ALL_QUIZZES);
        }
      })
      .catch(() => {
        fullQuizLoadedRef.current = false;
      });
  }, [activeModal]);

  useEffect(() => {
    const activeUid = currentUser?.uid || guestSessionUid;
    if (!activeUid) return;
    let cancelled = false;
    void fetchServerNotifications('all').then((res) => {
      if (!cancelled && res.ok) {
        setServerUnreadCount(res.unreadCount);
      }
    });
    void syncNativeFcmTokenIfAvailable();
    return () => {
      cancelled = true;
    };
  }, [currentUser?.uid, guestSessionUid]);

  const todayNotifDate = getLocalDateKey();
  const pendingActionCount =
    notifAcknowledgedDate === todayNotifDate
      ? 0
      : (!claimedChestToday ? 1 : 0) + (uncompletedTasksCount > 0 ? 1 : 0);
  const hasPendingAppUpdateAlert = Boolean(
    appUpdateEval?.hasUpdate && !appUpdateEval.isDismissedForCurrentVersion
  );
  const totalBellBadgeCount =
    serverUnreadCount +
    (OPTIONAL_NOTIFICATIONS_TEMPORARILY_PAUSED
      ? 0
      : notificationsEnabled
      ? Math.max(unreadNotifCount, pendingActionCount)
      : 0) +
    (hasPendingAppUpdateAlert ? 1 : 0);

  // Commits persistent JoyPoints upon verified completion of tasks, check-ins, quizzes, games, or vlogs.
  // Never requires an ad, never alters eligible ad USD points, and celebrates ONLY on 'committed'.
  const handleAwardTaskPoints = useCallback(async (
    amount: number,
    reason: string,
    activityRef: string = 'task',
    deterministicTxId?: string
  ): Promise<PointsCommitStatus | undefined> => {
    const cleanAmount = Math.max(0, Math.round(amount));
    if (cleanAmount <= 0 || cleanAmount > 500) return 'rejected';

    const todayStr = getLocalDateKey();
    const txId = deterministicTxId || generatePointsTxId(`task_${activityRef}`, todayStr);
    if (inFlightTxKeysRef.current.has(txId)) return 'duplicate';
    inFlightTxKeysRef.current.add(txId);

    const userObj = currentUserRef.current;
    const curStreak = streakDaysRef.current;

    try {
      const res = await commitTaskRewardPoints({
        uid: userObj?.uid,
        txId,
        pointsDelta: cleanAmount,
        reason,
        activityRef,
        email: userObj?.email || null,
        displayName: userObj?.displayName || null,
        streakDays: curStreak,
      });

      if (res.status === 'duplicate' || res.status === 'rejected') {
        return res.status;
      }

      if (res.status === 'queued_offline') {
        const queuedTx: TransactionRecord = {
          id: res.txId,
          title: reason,
          type: 'earn',
          points: cleanAmount,
          date: 'Pending Verification',
          status: 'Pending',
        };
        setTransactions((prev) => [queuedTx, ...prev.filter((t) => t.id !== res.txId)].slice(0, 150));
        return 'queued_offline';
      }

      // Confirmed commit ('committed'): update authoritative UI balances and trigger celebration
      const nextPoints = Math.max(pointsRef.current, res.balance);
      const nextTotal = Math.max(totalEarnedRef.current, res.totalEarned, nextPoints);
      const nextToday = todayPointsRef.current + cleanAmount;

      pointsRef.current = nextPoints;
      totalEarnedRef.current = nextTotal;
      todayPointsRef.current = nextToday;

      setPoints(nextPoints);
      setTotalJoyPointsEarned(nextTotal);
      setTodayPoints(nextToday);
      hapticService.success();

      const newTx: TransactionRecord = {
        id: res.txId,
        title: reason,
        type: 'earn',
        points: cleanAmount,
        date: 'Just now',
        status: 'Completed',
      };

      setTransactions((prev) => {
        const nextTxList = [newTx, ...prev.filter((t) => t.id !== res.txId)].slice(0, 150);
        persistLocalPointsSnapshot(userObj?.uid, {
          points: nextPoints,
          todayPoints: nextToday,
          totalEarned: nextTotal,
          streakDays: curStreak,
          approvedBalanceUSD: approvedBalanceUsdRef.current,
          transactions: nextTxList,
        });
        return nextTxList;
      });

      setActiveRewardCelebration({
        id: `${res.txId}_committed`,
        status: 'committed',
        points: cleanAmount,
        reason,
        txId: res.txId,
      });
      return 'committed';
    } finally {
      inFlightTxKeysRef.current.delete(txId);
    }
  }, []);

  // Preserved Activity XP helper for any legacy caller needing non-wallet engagement telemetry
  const handleRecordActivityXp = (xpDelta: number, reason: string) => {
    const cleanXp = Math.max(0, Math.round(xpDelta));
    if (cleanXp <= 0) return;

    const todayStr = getLocalDateKey();
    const txId = generatePointsTxId(`xp_${reason}`, todayStr);
    const userObj = currentUserRef.current;

    const nextXp = activityXpRef.current + cleanXp;
    activityXpRef.current = nextXp;
    setActivityXp(nextXp);

    void commitActivityXp({
      uid: userObj?.uid,
      txId,
      xpDelta: cleanXp,
      reason,
      activityRef: reason,
    }).then((res) => {
      if (typeof res.activityXp === 'number' && res.activityXp > activityXpRef.current) {
        activityXpRef.current = res.activityXp;
        setActivityXp(res.activityXp);
      }
    });
  };

  // Routes non-ad activities (quizzes, videos, games, wheel, quests) to persistent task rewards
  const handleEarnPoints = useCallback((earnedPoints: number, reason: string, deterministicTxId?: string): Promise<PointsCommitStatus | undefined> => {
    const refSlug = reason.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 32) || 'task';
    return handleAwardTaskPoints(earnedPoints, reason, refSlug, deterministicTxId);
  }, [handleAwardTaskPoints]);

  // NON-CASH PERK AUDIT: Logs SDK-verified Rewarded Ad completion for in-app perks ONLY (0 wallet points / $0.00)
  const handleEarnVerifiedRewardedPoint = async (verified: VerifiedRewardedAdCallbackPayload) => {
    if (!verified?.sdkVerified || verified.adStatus !== 'reward_earned' || !verified.txId) {
      safeLog('Wallet', 'warn', 'Blocked unverified rewarded perk attempt', {
        placement: verified?.placement || 'unknown',
      });
      return;
    }

    const userObj = currentUserRef.current;
    if (userObj?.uid) {
      await recordAdRewardVerificationInFirestore({
        userId: userObj.uid,
        txId: verified.txId,
        format: verified.format,
        placement: verified.placement,
        perkType: 'in_app_perk',
        perkAmount: 1,
        sdkVerified: true,
      });

      const firebaseUser = auth.currentUser;
      if (firebaseUser) {
        void firebaseUser
          .getIdToken()
          .then((idToken) =>
            adMobManager.verifyRewardedAdSSV({
              txId: verified.txId,
              userUid: userObj.uid,
              placement: verified.placement,
              format: verified.format,
              authToken: idToken,
            })
          )
          .catch(() => {});
      }
    }

    hapticService.success();
    crashlytics.log('Verified rewarded ad unlocked non-cash in-app perk (0 wallet points / $0.00)');
  };

  // Shared helper for spending/deducting points with atomic ledger persistence
  const handleSpendPoints = (
    deductAmount: number,
    reason: string,
    txStatus: 'Completed' | 'Pending' = 'Completed'
  ): boolean => {
    if (deductAmount <= 0 || pointsRef.current < deductAmount) return false;
    const todayStr = getLocalDateKey();
    const nextPoints = Math.max(0, pointsRef.current - deductAmount);
    const txId = generatePointsTxId(`spend_${reason}`, todayStr);
    pointsRef.current = nextPoints;

    soundService.playClick();
    setPoints(nextPoints);

    const newTx: TransactionRecord = {
      id: txId,
      title: reason,
      type: 'perk',
      points: -deductAmount,
      date: 'Just now',
      status: txStatus,
    };

    const userObj = currentUserRef.current;
    setTransactions((prev) => {
      const nextTxList = [newTx, ...prev].slice(0, 150);
      persistLocalPointsSnapshot(userObj?.uid, {
        points: nextPoints,
        todayPoints: todayPointsRef.current,
        totalEarned: totalEarnedRef.current,
        streakDays: streakDaysRef.current,
        approvedBalanceUSD: approvedBalanceUsdRef.current,
        transactions: nextTxList,
      });
      return nextTxList;
    });

    void commitAtomicPointsTransaction({
      uid: userObj?.uid,
      txId,
      pointsDelta: -deductAmount,
      reason,
      activityRef: `spend_${reason}`,
      email: userObj?.email || null,
      displayName: userObj?.displayName || null,
      streakDays: streakDaysRef.current,
    });

    return true;
  };

  // Deduct points for withdrawals or perks
  const handleDeductPoints = (deductAmount: number, reason: string) => {
    handleSpendPoints(deductAmount, reason, 'Pending');
  };

  // Sync React state after submitWithdrawalRequestToCloud already updated Firestore atomically
  const handleWithdrawalSubmitted = (cashAmount: number, pointsDeducted: number, trackingId: string) => {
    const nextPoints = Math.max(0, pointsRef.current - pointsDeducted);
    const nextUsd = Math.max(0, +(convertedDollarRef.current - cashAmount).toFixed(2));
    const nextApprovedUsd = Math.max(0, +(approvedBalanceUsdRef.current - cashAmount).toFixed(2));
    pointsRef.current = nextPoints;
    convertedDollarRef.current = nextUsd;
    approvedBalanceUsdRef.current = nextApprovedUsd;
    setPoints(nextPoints);
    setConvertedDollarBalance(nextUsd);
    setApprovedBalanceUSD(nextApprovedUsd);

    const newTx: TransactionRecord = {
      id: trackingId,
      title: `Withdrawal Submitted ($${cashAmount.toFixed(2)} USD)`,
      type: 'perk',
      points: -pointsDeducted,
      date: 'Just now',
      status: 'Pending',
    };

    const userObj = currentUserRef.current;
    setTransactions((prev) => {
      const nextTxList = [newTx, ...prev.filter((t) => t.id !== trackingId)].slice(0, 150);
      persistLocalPointsSnapshot(userObj?.uid, {
        points: nextPoints,
        todayPoints: todayPointsRef.current,
        totalEarned: totalEarnedRef.current,
        streakDays: streakDaysRef.current,
        approvedBalanceUSD: nextApprovedUsd,
        transactions: nextTxList,
      });
      return nextTxList;
    });
  };

  // Clear Non-essential cached offline video records & cache keys
  const handleClearAppCache = () => {
    soundService.playClick();
    crashlytics.log('User manually cleared offline cache');
    setVideos((prev) => prev.map((v) => ({ ...v, isOffline: false })));
    try {
      localStorage.removeItem('joyearn_cached_queries');
      localStorage.removeItem('joyearn_temp_media_keys');
    } catch {
      // Ignore
    }
  };

  // Toggle offline video bookmark
  const handleToggleOffline = (videoId: string) => {
    setVideos((prev) =>
      prev.map((v) => (v.id === videoId ? { ...v, isOffline: !v.isOffline } : v))
    );
  };

  // Safe post-task AdMob interstitial monetization (non-blocking; respects cooldown, owner exemption & workflowBusy)
  const triggerPostTaskAd = (taskId: string) => {
    if (isOwnerLoggedIn || hasAdFree || isCameraStudioOpen || adMobManager.isWorkflowBusy()) {
      return;
    }
    const eligibility = adMobManager.onTaskCompletedMonetization(taskId, currentUser?.email);
    if (eligibility.shouldShowInterstitial) {
      setTimeout(() => {
        if (!adMobManager.isWorkflowBusy()) {
          setShowFeatureExitInterstitial(true);
        }
      }, 1200);
    }
  };

  // Complete a task (persistent JoyPoints via verified ledger; 0 forced ads)
  const handleCompleteTask = (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.completed) return;

    setTasks((prev) => {
      const next = prev.map((t) => (t.id === taskId ? { ...t, completed: true } : t));
      try {
        const doneIds = next.filter((t) => t.completed).map((t) => t.id);
        localStorage.setItem(
          `joyearn_completed_community_tasks_${currentUserRef.current?.uid || 'local'}`,
          JSON.stringify(doneIds)
        );
      } catch {}
      return next;
    });
    void handleAwardTaskPoints(
      task.points,
      `Completed: ${task.title}`,
      `community_${taskId}`,
      `task_community_${taskId}`
    );
  };

  // Claim Daily Chest (persistent JoyPoints & streak increment; once per day, 0 ads)
  const handleClaimChest = (earnedPoints: number, seed: string) => {
    void seed;
    const todayStr = getLocalDateKey();
    if (claimedChestToday) {
      soundService.playClick();
      showToast('You have already claimed your daily bonus today! Return tomorrow for the next bonus.', 'info');
      return;
    }
    setClaimedChestToday(true);
    try {
      localStorage.setItem('joyearn_daily_chest_last_claimed', todayStr);
    } catch {}
    const nextStreak = streakDaysRef.current + 1;
    streakDaysRef.current = nextStreak;
    setStreakDays(nextStreak);
    hapticService.heavy();
    markMandatoryTaskDone('daily_chest');
    void handleAwardTaskPoints(
      earnedPoints,
      `Daily Streak Chest (Day ${nextStreak})`,
      'daily_chest',
      `task_chest_${todayStr}`
    );
  };

  // Logout handler
  const handleLogout = () => {
    const uid = currentUserRef.current?.uid;
    if (uid) {
      void markCurrentSessionSignedOut(uid);
    }
    logout();
    handleUserChange(null);
    applyAccessibilityPreferencesToDocument(getLocalUserSocialSettings(null));
    soundService.playClick();
  };

  const handleUpdateUserProfile = (updates: { displayName?: string; photoURL?: string | null }) => {
    const cur = currentUserRef.current;
    if (!cur) return;
    const nextUser: AppUser = {
      ...cur,
      ...(updates.displayName !== undefined ? { displayName: updates.displayName } : {}),
      ...(updates.photoURL !== undefined ? { photoURL: updates.photoURL } : {}),
    };
    currentUserRef.current = nextUser;
    setCurrentUser(nextUser);
    if (nextUser.displayName) {
      setUserName(nextUser.displayName.split(' ')[0]);
    }
    saveLastProfile({
      uid: nextUser.uid,
      displayName: nextUser.displayName,
      email: nextUser.email,
      photoURL: nextUser.photoURL,
      confirmationEmailSent: nextUser.confirmationEmailSent,
    });
  };

  // Account Deletion handler (Google Play Policy Mandatory Requirement)
  const handleDeleteAccount = async () => {
    try {
      const uid = currentUser?.uid || (currentUser as any)?.id;
      await executeServerAccountErasure().catch(() => {});
      if (uid) {
        await deleteUserDataFromFirestore(uid);
      }
      await deleteCurrentAuthUser();
    } catch (e) {
      safeLog('Auth', 'warn', 'Account deletion cleanup warning', {
        code: (e as any)?.code || 'unknown',
      });
    }
    logout();
    if (typeof window !== 'undefined') {
      localStorage.clear();
    }
    pointsRef.current = 0;
    todayPointsRef.current = 0;
    totalEarnedRef.current = 0;
    streakDaysRef.current = 0;
    activityXpRef.current = 0;
    convertedDollarRef.current = 0;
    approvedBalanceUsdRef.current = 0;
    currentUserRef.current = null;
    setCurrentUser(null);
    setPoints(0);
    setTodayPoints(0);
    setTotalJoyPointsEarned(0);
    setStreakDays(0);
    setActivityXp(0);
    setConvertedDollarBalance(0);
    setApprovedBalanceUSD(0);
    soundService.playClick();
    showToast('Your account and personal data have been permanently deleted per Google Play Policy.', 'info');
  };

  // Completed activity counters
  const completedTasksCount = tasks.filter((t) => t.completed).length;
  const completedQuizzesCount = completedQuizIds.length;
  const watchedVideosCount = watchedVideoIds.length;
  const offlineVideosCount = videos.filter((v) => v.isOffline).length;

  // Total completed user activities across quizzes, tasks, videos, games, chest & wheel
  const totalActivitiesCompleted =
    completedTasksCount +
    completedQuizzesCount +
    watchedVideosCount +
    gamesCompletedCount +
    (claimedChestToday ? 1 : 0) +
    (hasSpunWheelToday ? 1 : 0);

  // Daily Goal: Target of 5 completed activities for dashboard & calendar modals
  const dailyGoalTarget = 5;
  const dailyGoalCount = Math.min(dailyGoalTarget, totalActivitiesCompleted);

  // Lightweight Confetti Trigger & State
  const [showConfetti, setShowConfetti] = useState(false);
  const handleTriggerConfetti = () => {
    setShowConfetti(true);
  };

  // Trigger Confetti effect when user hits daily goal of 5 completed activities
  const prevActivitiesCountRef = useRef(totalActivitiesCompleted);
  useEffect(() => {
    if (prevActivitiesCountRef.current < 5 && totalActivitiesCompleted >= 5) {
      soundService.playDailyGoalCheer();
      soundService.playStreakFlame();
      setShowConfetti(true);
    }
    prevActivitiesCountRef.current = totalActivitiesCompleted;
  }, [totalActivitiesCompleted]);

  // Compute verified Daily / Weekly / Lifetime analytics, structured Activity Tasks, and privacy-safe leaderboard
  // IMPORTANT: All Hooks MUST stay strictly above any conditional early returns to satisfy Rules of Hooks.
  const vaultSnapshotForStats = useMemo(
    () => readLocalPointsVault(currentUser?.uid),
    [currentUser?.uid, points, transactions.length]
  );

  const ledgerEntriesForStats: PointsLedgerEntry[] = useMemo(() => {
    const merged: PointsLedgerEntry[] = [];
    const seen = new Set<string>();
    for (const entry of [...vaultSnapshotForStats.pendingTxs, ...vaultSnapshotForStats.verifiedTxs]) {
      if (!entry?.txId || seen.has(entry.txId)) continue;
      seen.add(entry.txId);
      merged.push(entry);
    }
    return merged;
  }, [vaultSnapshotForStats]);

  const dailyStats = useMemo(
    () =>
      computeDailyStats({
        transactions: ledgerEntriesForStats,
        todayPointsState: todayPoints,
        todayCompletedTaskIds: completedDailyTaskIds,
      }),
    [ledgerEntriesForStats, todayPoints, completedDailyTaskIds]
  );

  const weeklyStats = useMemo(
    () =>
      computeWeeklyStats({
        uid: currentUser?.uid,
        transactions: ledgerEntriesForStats,
      }),
    [currentUser?.uid, ledgerEntriesForStats]
  );

  const lifetimeStats = useMemo(
    () =>
      computeLifetimeStats({
        availablePoints: points,
        totalEarnedFromVault: Math.max(totalJoyPointsEarned, vaultSnapshotForStats.totalEarned),
        eligiblePoints: vaultSnapshotForStats.totalEligiblePointsEarned,
        streakDays,
        transactions: ledgerEntriesForStats,
        withdrawals: userWithdrawals,
      }),
    [points, totalJoyPointsEarned, vaultSnapshotForStats, streakDays, ledgerEntriesForStats, userWithdrawals]
  );

  const dailyFeatureIds = useMemo(
    () => getDailyFeatureActivities(currentUser?.uid),
    [currentUser?.uid, dailyFeatureVersion]
  );

  const activityTasks = useMemo(
    () =>
      buildJoyEarnActivityTasks({
        transactions: ledgerEntriesForStats,
        todayCompletedIds: completedDailyTaskIds,
        checkedInToday: completedDailyTaskIds.includes('daily_checkin'),
        dailyFeatureIds,
        engagementStats: {
          quizzesCompletedToday: completedQuizIds.length,
          videosWatchedToday: watchedVideoIds.length,
          gamesPlayedToday: gamesCompletedCount,
        },
      }),
    [
      ledgerEntriesForStats,
      completedDailyTaskIds,
      dailyFeatureIds,
      completedQuizIds.length,
      watchedVideoIds.length,
      gamesCompletedCount,
    ]
  );

  const handleGameProgressEvent = useCallback((event: GameProgressEvent) => {
    recordGameTaskEvent(currentUserRef.current?.uid, event);
    if (
      event.type === 'win' ||
      event.type === 'level_win' ||
      event.type === 'round_complete' ||
      event.type === 'puzzle_complete' ||
      event.type === 'spin' ||
      event.type === 'maze_completed' ||
      (event.type === 'move' && event.linesCleared > 0)
    ) {
      setGamesCompletedCount((c) => c + 1);
    }
    setGameProgressVersion((v) => v + 1);
  }, []);

  const handleLaunchGameFromTask = useCallback((gameId: GameId) => {
    soundService.playClick();
    if (gameId === 'ludo') {
      setActiveModal('ludo');
    } else if (gameId === 'block_blast') {
      setActiveModal('block_blast');
    } else if (gameId === 'messy_room') {
      setActiveModal('messy_room');
    } else if (gameId === 'cannon_blast') {
      setActiveModal('cannon_blast');
    } else if (gameId === 'treasure_maze') {
      setActiveModal('treasure_maze');
    } else if (gameId === 'lucky_wheel') {
      setActiveModal('wheel');
    } else if (gameId === 'garden_match') {
      setMiniGameInitialTab('match');
      setActiveModal('play');
    } else if (gameId === 'animal_puzzle') {
      setMiniGameInitialTab('puzzle');
      setActiveModal('play');
    } else if (gameId === 'rainbow_memory') {
      setMiniGameInitialTab('memory');
      setActiveModal('play');
    } else {
      setMiniGameInitialTab('menu');
      setActiveModal('play');
    }
  }, []);

  const handleClaimGameTask = useCallback(async (taskId: string) => {
    if (claimingGameTaskId) return;
    setClaimingGameTaskId(taskId);
    try {
      const userObj = currentUserRef.current;
      const curStreak = streakDaysRef.current;
      const res = await claimGameTaskReward({
        uid: userObj?.uid,
        taskId,
        email: userObj?.email || null,
        displayName: userObj?.displayName || userName,
        streakDays: curStreak,
      });

      if (res.status === 'committed') {
        const delta = Math.max(0, res.balance - pointsRef.current);
        const nextPoints = Math.max(pointsRef.current, res.balance);
        const nextTotal = Math.max(totalEarnedRef.current, res.totalEarned, nextPoints);
        const nextToday = todayPointsRef.current + (res.entry?.points || delta);

        pointsRef.current = nextPoints;
        totalEarnedRef.current = nextTotal;
        todayPointsRef.current = nextToday;

        setPoints(nextPoints);
        setTotalJoyPointsEarned(nextTotal);
        setTodayPoints(nextToday);
        hapticService.success();

        const newTx: TransactionRecord = {
          id: res.txId,
          title: res.entry?.reason || `Completed Game Task`,
          type: 'earn',
          points: res.entry?.points || delta,
          date: 'Just now',
          status: 'Completed',
        };
        setTransactions((prev) => {
          const nextTxList = [newTx, ...prev.filter((t) => t.id !== res.txId)].slice(0, 150);
          persistLocalPointsSnapshot(userObj?.uid, {
            points: nextPoints,
            todayPoints: nextToday,
            totalEarned: nextTotal,
            streakDays: curStreak,
            approvedBalanceUSD: approvedBalanceUsdRef.current,
            transactions: nextTxList,
          });
          return nextTxList;
        });

        setActiveRewardCelebration({
          id: `${res.txId}_game`,
          status: 'committed',
          points: res.entry?.points || delta,
          reason: res.entry?.reason || 'Verified Game Task Reward',
          txId: res.txId,
        });
      } else if (res.status === 'queued_offline') {
        const pts = res.entry?.points || 20;
        const queuedTx: TransactionRecord = {
          id: res.txId,
          title: res.entry?.reason || 'Game Task Reward',
          type: 'earn',
          points: pts,
          date: 'Pending Verification',
          status: 'Pending',
        };
        setTransactions((prev) => [queuedTx, ...prev.filter((t) => t.id !== res.txId)].slice(0, 150));
        showToast('Saved offline — pending verification once online.', 'info');
      } else {
        showToast(res.reason || 'Complete the required game goal before claiming.', 'info');
      }
      setGameProgressVersion((v) => v + 1);
    } finally {
      setClaimingGameTaskId(null);
    }
  }, [claimingGameTaskId, userName]);

  const unifiedGameTasks: GameTaskItem[] = useMemo(
    () =>
      buildUnifiedGameTasks({
        uid: currentUser?.uid,
        ledgerEntries: ledgerEntriesForStats,
        seniorMode: effectiveUrdu,
      }),
    [currentUser?.uid, ledgerEntriesForStats, effectiveUrdu, gameProgressVersion]
  );

  const privacySafeLeaderboardRows = useMemo(
    () =>
      getPrivacySafeWeeklyLeaderboard({
        currentUserDisplayName: currentUser?.displayName || userName,
        currentUserWeeklyPoints: weeklyStats.earnedThisWeek,
        currentUserStreak: streakDays,
        rawRows: weeklyLeaderboardRaw.map((row) => ({
          displayName: row.firstName,
          points: row.weeklyPoints,
          streakDays: 0,
        })),
      }),
    [currentUser?.displayName, userName, weeklyStats.earnedThisWeek, streakDays, weeklyLeaderboardRaw]
  );

  const handleClaimWeeklyBonus = async () => {
    if (claimingWeeklyBonus || !weeklyStats.weeklyBonusEligible) return;
    setClaimingWeeklyBonus(true);
    try {
      const res = await claimWeeklyRewardBonus({
        uid: currentUser?.uid,
        weekKey: weeklyStats.weekKey,
        verifiedTasksThisWeek: weeklyStats.tasksCompletedThisWeek,
        email: currentUser?.email || null,
        displayName: currentUser?.displayName || userName,
      });
      if (res.status === 'committed') {
        const nextPoints = Math.max(pointsRef.current, res.balance);
        const nextTotal = Math.max(totalEarnedRef.current, res.totalEarned, nextPoints);
        const nextToday = todayPointsRef.current + weeklyStats.weeklyBonusPoints;
        pointsRef.current = nextPoints;
        totalEarnedRef.current = nextTotal;
        todayPointsRef.current = nextToday;
        setPoints(nextPoints);
        setTotalJoyPointsEarned(nextTotal);
        setTodayPoints(nextToday);
        setTransactions((prev) => [
          {
            id: res.txId,
            title: `Weekly Consistency Target Bonus (${weeklyStats.weekKey})`,
            type: 'earn',
            points: weeklyStats.weeklyBonusPoints,
            date: 'Just now',
            status: 'Completed',
          },
          ...prev.filter((t) => t.id !== res.txId),
        ]);
        setActiveRewardCelebration({
          id: `${res.txId}_weekly`,
          status: 'committed',
          points: weeklyStats.weeklyBonusPoints,
          reason: `Weekly Consistency Bonus (${weeklyStats.weekKey})`,
          txId: res.txId,
        });
      } else if (res.status === 'queued_offline') {
        showToast('Weekly bonus saved offline — pending verification once online.', 'info');
      } else {
        showToast(res.reason || 'Complete the weekly target to claim.', 'info');
      }
    } finally {
      setClaimingWeeklyBonus(false);
    }
  };

  const handleNotifOpenChest = useCallback(() => setActiveModal('chest'), []);
  const handleNotifOpenTasks = useCallback(() => {
    setActiveModal(null);
    handleSelectTab('tasks');
  }, [handleSelectTab]);
  const handleNotifOpenLearn = useCallback(() => {
    handleOpenLearn('daily_quiz', 'daily_quiz');
  }, [handleOpenLearn]);
  const handleNotifClose = useCallback(() => setActiveModal(null), []);
  const handleOpenUpdateModal = useCallback(() => setIsUpdateModalOpen(true), []);

  const isAndroidOAuthBridge =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('joyearn_oauth') === 'android';

  const lazyScreenFallback = (
    <div className="min-h-[60vh] w-full flex flex-col items-center justify-center p-6">
      <div className="w-7 h-7 border-2 border-pink-500 border-t-transparent rounded-full animate-spin" />
      <p className="mt-3 text-xs font-semibold text-slate-500 dark:text-slate-400">Loading...</p>
    </div>
  );

  if (isAndroidOAuthBridge) {
    return (
      <Suspense fallback={lazyScreenFallback}>
        <AndroidOAuthBridgePage />
      </Suspense>
    );
  }

  // AUTHENTICATION SPLASH: While authReady is false, show a full-screen splash with the JoyEarn logo and a spinner, never the login screen
  if (!authReady) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#090812] text-white p-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-[24px] bg-gradient-to-br from-pink-500 via-rose-500 to-purple-600 p-[1px] shadow-[0_14px_34px_-6px_rgba(236,72,153,0.45)] animate-float">
          <div className="flex h-full w-full items-center justify-center rounded-[23px] bg-[#130f22]/90">
            <svg className="h-10 w-10" viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="joyearn-splash-logo" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#F472B6" />
                  <stop offset="52%" stopColor="#EC4899" />
                  <stop offset="100%" stopColor="#A855F7" />
                </linearGradient>
              </defs>
              <path
                d="M24 6C26.2 13.6 31.4 18.8 39 21C31.4 23.2 26.2 28.4 24 36C21.8 28.4 16.6 23.2 9 21C16.6 18.8 21.8 13.6 24 6Z"
                fill="url(#joyearn-splash-logo)"
              />
              <path
                d="M24 13.5C25.2 17.5 27.9 20.2 31.9 21.4C27.9 22.6 25.2 25.3 24 29.3C22.8 25.3 20.1 22.6 16.1 21.4C20.1 20.2 22.8 17.5 24 13.5Z"
                fill="#FFF7FB"
              />
            </svg>
          </div>
        </div>
        <h1 className="font-display font-extrabold text-2xl mt-4 tracking-tight">
          Joy<span className="bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">Earn</span>
        </h1>
        <div className="flex items-center gap-2.5 mt-5 px-4 py-2 rounded-full bg-white/[0.06] border border-white/10">
          <div className="w-3.5 h-3.5 border-2 border-pink-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-semibold text-slate-200">Starting JoyEarn...</span>
        </div>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
    <div
      className={`min-h-screen ${
        activeTab === 'home'
          ? 'bg-black text-white'
          : isDarkMode
          ? 'bg-slate-950 text-slate-100'
          : `bg-gradient-to-br ${theme.gradient} text-slate-800`
      } transition-colors duration-500 flex flex-col items-center justify-start`}
    >
      {/* Responsive Full-Bleed Reels Theater on Home vs Centered Mobile Shell on Tool Tabs */}
      <div
        className={`w-full ${
          activeTab === 'home' && !androidFrameMode ? '' : 'max-w-md'
        } min-h-screen flex flex-col shadow-2xl relative ${
          activeTab === 'home'
            ? 'bg-black text-white'
            : isDarkMode
            ? 'bg-slate-900 text-slate-100'
            : 'bg-white/80 text-slate-800'
        } ${
          androidFrameMode
            ? 'max-w-md border-[12px] border-slate-950 rounded-[48px] overflow-hidden my-4 ring-8 ring-slate-800/30 shadow-2xl'
            : activeTab === 'home'
            ? ''
            : 'border-x border-slate-200/50'
        }`}
      >
        {/* Firestore Server Quota / Busy Banner */}
        {serverBusyNotice && (
          <div className="mx-3 mt-3 p-3 bg-amber-500/95 text-slate-950 text-xs font-black rounded-2xl shadow-lg border border-amber-400 flex items-center justify-between gap-2 z-50 animate-bounce">
            <div className="flex items-center gap-2">
              <span className="text-base">⏳</span>
              <span>{serverBusyNotice}</span>
            </div>
            <button
              onClick={() => setServerBusyNotice(null)}
              className="text-slate-900 hover:text-black font-black text-sm px-1.5"
            >
              ✕
            </button>
          </div>
        )}
        {/* HOME ENTERTAINMENT VERTICAL FEED (TikTok / YouTube Shorts Experience) */}
        {activeTab === 'home' && (
          <EntertainmentHomeFeed
            currentUser={currentUser}
            points={points}
            streakDays={streakDays}
            canClaimDailyChest={!claimedChestToday}
            onClaimDailyChest={() => setActiveModal('chest')}
            uncompletedTasksCount={uncompletedTasksCount}
            unreadNotificationsCount={totalBellBadgeCount}
            isOwnerLoggedIn={isOwnerLoggedIn}
            onOpenOwnerConsole={() => setShowAdminModal(true)}
            onOpenWallet={() => handleSelectTab('wallet')}
            onOpenNotifications={() => {
              const today = getLocalDateKey();
              setNotifAcknowledgedDate(today);
              try {
                localStorage.setItem('joyearn_notif_last_viewed_date', today);
              } catch {}
              setActiveModal('notifications');
            }}
            onOpenAuth={() => setActiveModal('auth')}
            onOpenCameraStudio={() => setIsCameraStudioOpen(true)}
            onOpenGalleryUpload={(file) => {
              setPendingReelsGalleryFile(file || null);
              setIsGalleryUploadOpen(true);
            }}
            onOpenLiveRooms={() => openModalWithHistory('livestream')}
            onOpenCreatorProfile={(uid, name, photo) => setActiveCreatorProfile({ uid, name, photo })}
            onOpenLearningHub={() => handleOpenLearn('daily_quiz', 'browse')}
            onOpenGames={() => handleSelectTab('games')}
            onOpenTasks={() => handleSelectTab('tasks')}
            onOpenVlogsCatalog={() => handleSelectTab('vlogs', 'videos')}
            onOpenInvite={() => setActiveModal('invite')}
            onOpenSponsorPortal={() => setShowAdvertiseModal(true)}
            onOpenAdvertiserPortal={() => setShowAdvertiserPortalModal(true)}
            hasAdFree={hasAdFree}
            onOpenProfile={() => handleSelectTab('profile')}
            onOpenActivityStats={() => setShowHomeStatsSheet(true)}
            onEarnActivityPoints={(pts, reason) => {
              void handleEarnPoints(pts, reason);
            }}
            anyExternalModalOpen={
              activeModal !== null ||
              isCameraStudioOpen ||
              isGalleryUploadOpen ||
              activeCreatorProfile !== null ||
              showAdminModal ||
              showAdvertiseModal ||
              showAdvertiserPortalModal ||
              showHomeStatsSheet ||
              engagementModal !== null ||
              activeDailyMission !== null ||
              activeTab !== 'home'
            }
            refreshTrigger={vlogsRefreshTrigger}
            reducedMotion={reducedMotion}
            onOpenDemoTrade={() => openModalWithHistory('trade')}
          />
        )}
        {activeTab === 'home' && !isCameraStudioOpen && !isGalleryUploadOpen && activeModal !== 'wallet' && activeModal !== 'livestream' && activeModal !== 'trade' && (
          <AdBannerSlot
            placement="home"
            variant="adaptive_banner"
            reserveNativeSpace={false}
            userEmail={currentUser?.email}
            hasAdFree={hasAdFree}
            seniorMode={effectiveUrdu}
          />
        )}

        {/* DEDICATED VIDEOS & COMMUNITY VLOGS PAGE (Two Tabs: "Videos" & "Vlogs") */}
        <Suspense fallback={lazyScreenFallback}>
        {activeTab === 'past_papers' && (
          <PastPapersScreen
            userUid={currentUser?.uid}
            seniorMode={effectiveUrdu}
          />
        )}
        {activeTab === 'saved_papers' && (
          <SavedPapersScreen
            userUid={currentUser?.uid}
            seniorMode={effectiveUrdu}
            onBrowsePapers={() => handleSelectTab('past_papers')}
          />
        )}
        {activeTab === 'vlogs' && (
          <div className="pb-24">
            <VlogsSection
              isOpen={true}
              onClose={() => handleSelectTab('home')}
              currentUser={currentUser}
              seniorMode={effectiveUrdu}
              onOpenLiveCamera={() => setIsCameraStudioOpen(true)}
              onOpenAuth={() => setActiveModal('auth')}
              initialTab={vlogsInitialTab}
              videos={videos}
              onEarnPoints={handleEarnPoints}
              onToggleOffline={handleToggleOffline}
              watchedVideoIds={watchedVideoIds}
              onCompleteVideo={(videoId) => {
                setWatchedVideoIds((prev) => (prev.includes(videoId) ? prev : [...prev, videoId]));
                markMandatoryTaskDone('daily_video');
              }}
              isModal={false}
              refreshTrigger={vlogsRefreshTrigger}
              onOpenNotifications={() => {
                const today = getLocalDateKey();
                setNotifAcknowledgedDate(today);
                try {
                  localStorage.setItem('joyearn_notif_last_viewed_date', today);
                } catch {}
                setActiveModal('notifications');
              }}
              onOpenProfile={() => handleSelectTab('profile')}
              unreadNotificationCount={totalBellBadgeCount}
              hasAdFree={hasAdFree}
              onVerifiedRewardedAd={handleEarnVerifiedRewardedPoint}
            />
          </div>
        )}

        {/* DEDICATED JOYEARN GAMES DIRECTORY PAGE */}
        {activeTab === 'games' && (
          <GamesPage
            seniorMode={effectiveUrdu}
            userUid={currentUser?.uid || 'local'}
            userEmail={currentUser?.email}
            currentUser={currentUser}
            points={points}
            hasAdFree={hasAdFree}
            reducedMotion={reducedMotion}
            onBackToHome={() => handleSelectTab('home')}
            onOpenWallet={() => handleSelectTab('wallet')}
            onOpenNotifications={() => {
              const today = getLocalDateKey();
              setNotifAcknowledgedDate(today);
              try {
                localStorage.setItem('joyearn_notif_last_viewed_date', today);
              } catch {}
              setActiveModal('notifications');
            }}
            onOpenProfile={() => handleSelectTab('profile')}
            unreadNotificationCount={totalBellBadgeCount}
            gameProgressVersion={gameProgressVersion}
            gameTasks={unifiedGameTasks}
            onClaimGameTask={(taskId) => {
              void handleClaimGameTask(taskId);
            }}
            claimingGameTaskId={claimingGameTaskId}
            onLaunchStandaloneGame={(target) => {
              openModalWithHistory(target);
            }}
            onLaunchMiniGame={(miniTab) => {
              setMiniGameInitialTab(miniTab);
              openModalWithHistory('play');
            }}
          />
        )}

        {/* DEDICATED VERIFIED TASKS PAGE */}
        {activeTab === 'tasks' && (
          <div className="pb-28">
            <TasksPage
              tasks={tasks}
              onCompleteTask={handleCompleteTask}
              onEarnPoints={handleEarnPoints}
              seniorMode={effectiveUrdu}
              completedDailyTaskIds={completedDailyTaskIds}
              onDailyTaskAction={(actionKey) => {
                const todayKey = getLocalDateKey();
                const checkinReward = Math.max(10, appSettings.points?.dailyCheckinPoints || 50);
                if (actionKey === 'checkin') {
                  markMandatoryTaskDone('daily_checkin');
                  void handleAwardTaskPoints(
                    checkinReward,
                    'Daily Attendance Check-in 📅',
                    'daily_checkin',
                    `task_checkin_${todayKey}`
                  );
                } else if (actionKey === 'learn') {
                  handleOpenLearn('daily_quiz', 'daily_quiz');
                } else if (actionKey === 'watch') {
                  handleSelectTab('vlogs', 'videos');
                } else if (actionKey === 'wheel') {
                  setActiveModal('wheel');
                } else if (actionKey === 'chest') {
                  setActiveModal('chest');
                }
              }}
              streakDays={streakDays}
              todayPoints={todayPoints}
              onBackToHome={() => handleSelectTab('home')}
              currentUser={currentUser}
              onOpenNotifications={() => {
                const today = getLocalDateKey();
                setNotifAcknowledgedDate(today);
                try {
                  localStorage.setItem('joyearn_notif_last_viewed_date', today);
                } catch {}
                setActiveModal('notifications');
              }}
              onOpenProfile={() => handleSelectTab('profile')}
              unreadNotificationCount={totalBellBadgeCount}
              onOpenInvite={() => setActiveModal('invite')}
              onTaskMonetization={triggerPostTaskAd}
              activityTasks={activityTasks}
              gameTasks={unifiedGameTasks}
              onLaunchGame={handleLaunchGameFromTask}
              onClaimGameTask={(taskId) => {
                void handleClaimGameTask(taskId);
              }}
              claimingGameTaskId={claimingGameTaskId}
              rewardHistoryTransactions={transactions}
              ledgerEntries={ledgerEntriesForStats}
              reducedMotion={reducedMotion}
              hasAdFree={hasAdFree}
              onVerifiedRewardedAd={handleEarnVerifiedRewardedPoint}
              onLaunchActivityTask={(task: TaskDefinition) => {
                if (task.actionTab === 'learn') {
                  handleOpenLearn('daily_quiz', 'daily_quiz');
                } else if (task.actionTab === 'learn_alphabet') {
                  handleOpenLearn('alphabet', 'browse');
                } else if (task.actionTab === 'learn_numbers') {
                  handleOpenLearn('numbers', 'browse');
                } else if (task.actionTab === 'learn_bioscience') {
                  handleOpenLearn('bioscience', 'browse');
                } else if (task.actionTab === 'learn_offline') {
                  handleOpenLearn('offline', 'browse');
                } else if (task.actionTab === 'daily_mission') {
                  setActiveDailyMission('quick_quiz');
                } else if (task.actionTab === 'garden') {
                  openModalWithHistory('garden');
                } else if (task.actionTab === 'kids') {
                  openModalWithHistory('kids');
                } else if (task.actionTab === 'watch') {
                  handleSelectTab('vlogs', 'videos');
                } else if (task.actionTab === 'vlogs') {
                  handleSelectTab('vlogs', 'vlogs');
                } else if (task.actionTab === 'games') {
                  handleSelectTab('games');
                } else if (task.actionTab === 'home') {
                  const todayKey = getLocalDateKey();
                  const checkinReward = Math.max(10, appSettings.points?.dailyCheckinPoints || 50);
                  markMandatoryTaskDone('daily_checkin');
                  void handleAwardTaskPoints(
                    checkinReward,
                    'Daily Attendance Check-in 📅',
                    'daily_checkin',
                    `task_checkin_${todayKey}`
                  );
                } else if (task.verificationMethod === 'weekly_target') {
                  void handleClaimWeeklyBonus();
                }
              }}
            />
          </div>
        )}

        {/* DEDICATED WALLET & VERIFIED EARNINGS PAGE */}
        {activeTab === 'wallet' && (
          <WalletPage
            points={points}
            todayPoints={todayPoints}
            totalJoyPointsEarned={totalJoyPointsEarned}
            activityXp={activityXp}
            convertedDollarBalance={convertedDollarBalance}
            approvedBalanceUSD={approvedBalanceUSD}
            completedTasksCount={completedTasksCount}
            transactions={transactions}
            onEarnPoints={handleRecordActivityXp}
            onVerifiedRewardedAd={handleEarnVerifiedRewardedPoint}
            onDeductPoints={handleDeductPoints}
            onSpendPoints={(amt, reason) => handleSpendPoints(amt, reason, 'Completed')}
            onWithdrawalSubmitted={handleWithdrawalSubmitted}
            seniorMode={effectiveUrdu}
            currentUser={currentUser}
            onOpenAdminPortal={() => setShowAdminModal(true)}
            onBackToHome={() => handleSelectTab('home')}
            onOpenNotifications={() => {
              const today = getLocalDateKey();
              setNotifAcknowledgedDate(today);
              try {
                localStorage.setItem('joyearn_notif_last_viewed_date', today);
              } catch {}
              setActiveModal('notifications');
            }}
            onOpenProfile={() => handleSelectTab('profile')}
            unreadNotificationCount={totalBellBadgeCount}
            onOpenTasks={() => handleSelectTab('tasks')}
          />
        )}

        {/* DEDICATED PROFILE PAGE (Login-Free Guest + Account Profile, Photo/Video Uploads & Own Post Controls) */}
        {activeTab === 'profile' && (
          <ProfilePage
            currentUser={currentUser}
            guestSessionUid={guestSessionUid}
            onOpenSettings={() => setActiveModal('settings')}
            onOpenGalleryUpload={(file) => {
              setPendingReelsGalleryFile(file || null);
              setIsGalleryUploadOpen(true);
            }}
            onOpenCameraStudio={() => setIsCameraStudioOpen(true)}
            onOpenAuth={() => setActiveModal('auth')}
            onPostMutated={() => setVlogsRefreshTrigger((n) => n + 1)}
            onProfilePrefsChanged={(prefs) => {
              if (prefs.displayName) setUserName(prefs.displayName.split(' ')[0]);
            }}
            refreshTrigger={vlogsRefreshTrigger}
            seniorMode={effectiveUrdu}
          />
        )}

        {/* ACTIVE MODAL OVERLAYS (Non-tab dialogues) */}

        {/* Preserved Full Learn Educational Center Overlay (Alphabet A-Z, 1-100, Bioscience, Quizzes) */}
        {activeModal === 'learn' && (
          <div className="fixed inset-0 z-50 bg-slate-50 dark:bg-slate-950 overflow-y-auto">
            <LearnPage
              quizzes={quizzes}
              onEarnPoints={handleEarnPoints}
              onVerifiedRewardedAd={handleEarnVerifiedRewardedPoint}
              seniorMode={effectiveUrdu}
              completedQuizIds={completedQuizIds}
              onCompleteQuiz={(quizId) => {
                setCompletedQuizIds((prev) => (prev.includes(quizId) ? prev : [...prev, quizId]));
                if (isDailyQuizCompletedToday()) {
                  markMandatoryTaskDone('daily_quiz');
                }
              }}
              onDailyQuizCompleted={() => {
                soundService.playStreakFlame();
                soundService.playFanfare();
                hapticService.heavy();
                markMandatoryTaskDone('daily_quiz');
              }}
              streakDays={streakDays}
              onBackToHome={() => setActiveModal(null)}
              initialSection={learnNavTarget.section}
              initialView={learnNavTarget.view}
              navigationTrigger={learnNavTarget.reqId}
              userName={userName}
              userUid={currentUser?.uid || 'local'}
              totalPoints={totalJoyPointsEarned}
              onTriggerConfetti={handleTriggerConfetti}
              currentUser={currentUser}
              onOpenNotifications={() => {
                const today = getLocalDateKey();
                setNotifAcknowledgedDate(today);
                try {
                  localStorage.setItem('joyearn_notif_last_viewed_date', today);
                } catch {}
                setActiveModal('notifications');
              }}
              onOpenProfile={() => setActiveModal('settings')}
              unreadNotificationCount={totalBellBadgeCount}
              hasAdFree={hasAdFree}
            />
          </div>
        )}

        {activeModal === 'play' && (
          <MiniGames
            onEarnPoints={(pts, reason) => {
              setGamesCompletedCount((c) => Math.min(3, c + 1));
              handleEarnPoints(pts, reason);
            }}
            onClose={() => {
              setMiniGameInitialTab('menu');
              setActiveModal(null);
            }}
            seniorMode={effectiveUrdu}
            userEmail={currentUser?.email}
            hasAdFree={hasAdFree}
            initialTab={miniGameInitialTab}
            onGameProgressEvent={handleGameProgressEvent}
          />
        )}

        {/* JoyLudo Royal Modal */}
        {activeModal === 'ludo' && (
          <LudoGame
            onEarnPoints={(pts, reason) => {
              setGamesCompletedCount((c) => Math.min(3, c + 1));
              handleEarnPoints(pts, reason);
            }}
            onClose={() => handleCloseFeatureModal('play')}
            seniorMode={effectiveUrdu}
            onTriggerConfetti={handleTriggerConfetti}
            userEmail={currentUser?.email}
            hasAdFree={hasAdFree}
            onGameProgressEvent={handleGameProgressEvent}
          />
        )}

        {/* Block Blast Puzzle Modal */}
        {activeModal === 'block_blast' && (
          <BlockBlastGameModal
            isOpen={true}
            onClose={() => setActiveModal(null)}
            userUid={currentUser?.uid}
            userEmail={currentUser?.email}
            userName={userName}
            userPoints={points}
            reducedMotion={reducedMotion}
            defaultUrdu={effectiveUrdu}
            onVerifiedRewardedAd={handleEarnVerifiedRewardedPoint}
            onGameProgressEvent={handleGameProgressEvent}
          />
        )}

        {/* Messy Room – Find & Sort Modal */}
        {activeModal === 'messy_room' && (
          <MessyRoomGameModal
            isOpen={true}
            onClose={() => setActiveModal(null)}
            userUid={currentUser?.uid}
            userEmail={currentUser?.email}
            userName={userName}
            onVerifiedRewardedAd={handleEarnVerifiedRewardedPoint}
            onGameProgressEvent={handleGameProgressEvent}
          />
        )}

        {/* Cannon Blast 3D Physics Game Modal */}
        {activeModal === 'cannon_blast' && (
          <CannonBlastGameModal
            isOpen={true}
            onClose={() => setActiveModal(null)}
            userUid={currentUser?.uid}
            userEmail={currentUser?.email}
            onVerifiedRewardedAd={handleEarnVerifiedRewardedPoint}
            onGameProgressEvent={handleGameProgressEvent}
          />
        )}

        {/* Treasure Maze Escape Modal */}
        {activeModal === 'treasure_maze' && (
          <TreasureMazeGameModal
            isOpen={true}
            onClose={() => setActiveModal(null)}
            userUid={currentUser?.uid}
            userEmail={currentUser?.email}
            userName={userName}
            hasAdFree={hasAdFree}
            reducedMotion={reducedMotion}
            gameTasks={unifiedGameTasks}
            onClaimGameTask={(taskId) => {
              void handleClaimGameTask(taskId);
            }}
            onGameProgressEvent={handleGameProgressEvent}
            onNonCashRewardGranted={() => setGameProgressVersion((v) => v + 1)}
            onVerifiedRewardedAd={handleEarnVerifiedRewardedPoint}
          />
        )}

        {/* JoyEarn Car Racing Modal */}
        {activeModal === 'car_racing' && (
          <CarRacingGameModal
            isOpen={true}
            onClose={() => setActiveModal(null)}
            userUid={currentUser?.uid}
            reducedMotion={reducedMotion}
          />
        )}

        {/* Candy Ball Rush 3D Modal */}
        {activeModal === 'candy_ball_rush' && (
          <CandyBallRushGameModal
            isOpen={true}
            onClose={() => setActiveModal(null)}
            userUid={currentUser?.uid}
            reducedMotion={reducedMotion}
          />
        )}

        {activeModal === 'invite' && (
          <InviteModal
            referrals={referrals}
            currentUser={currentUser}
            onReferralPointsCredited={applyCreditedReferralRewards}
            onClose={() => setActiveModal(null)}
            seniorMode={effectiveUrdu}
          />
        )}

        {activeModal === 'offline' && (
          <OfflineModal
            videos={videos}
            onToggleOffline={handleToggleOffline}
            onClose={() => setActiveModal(null)}
            seniorMode={effectiveUrdu}
          />
        )}

        {activeModal === 'kids' && (
          <KidsZone onClose={() => handleCloseFeatureModal('kids')} seniorMode={effectiveUrdu} uid={currentUser?.uid} />
        )}

        {activeModal === 'garden' && (
          <VirtualGarden onClose={() => handleCloseFeatureModal('garden')} seniorMode={effectiveUrdu} uid={currentUser?.uid} />
        )}

        {activeModal === 'chest' && (
          <DailyChestModal
            streak={streakDays}
            claimedToday={claimedChestToday}
            onClaimDaily={handleClaimChest}
            onClose={() => handleCloseFeatureModal('chest')}
            userUid={currentUser?.uid}
          />
        )}

        {activeModal === 'themes' && (
          <ThemeSelectorModal
            currentTheme={currentThemeKey}
            onSelectTheme={setCurrentThemeKey}
            onClose={() => setActiveModal(null)}
          />
        )}



        {/* Lucky Wheel Modal */}
        {activeModal === 'wheel' && (
          <LuckyWheelModal
            onEarnPoints={handleEarnPoints}
            onVerifiedRewardedAd={handleEarnVerifiedRewardedPoint}
            onClose={() => handleCloseFeatureModal('wheel')}
            seniorMode={effectiveUrdu}
            hasSpunToday={hasSpunWheelToday}
            onSpinCompleted={handleWheelSpinCompleted}
            onTriggerJackpotConfetti={handleTriggerConfetti}
            userUid={currentUser?.uid}
          />
        )}

        {/* Personal Dashboard Modal */}
        {activeModal === 'dashboard' && (
          <PersonalDashboardModal
            onClose={() => setActiveModal(null)}
            currentPoints={points}
            userName={userName}
            userAvatar={theme.mascot}
            userEmail={currentUser?.email || undefined}
            userUid={currentUser?.uid || undefined}
            seniorMode={effectiveUrdu}
            completedActivitiesCount={dailyGoalCount}
            streakDays={streakDays}
            hasAdFree={hasAdFree}
            onOpenLearn={() => {
              handleOpenLearn('daily_quiz', 'browse');
            }}
            onOpenWatch={() => {
              setActiveModal(null);
              handleSelectTab('vlogs', 'videos');
            }}
            onOpenWallet={() => {
              setActiveModal(null);
              handleSelectTab('wallet');
            }}
            onTriggerConfetti={handleTriggerConfetti}
            onClaimMilestone={handleClaimMilestone}
            claimedMilestoneIds={claimedMilestones}
            onUpdateUserName={(name: string) => {
              setUserName(name);
              localStorage.setItem('joyearn_userName', name);
            }}
            transactions={transactions}
          />
        )}

        {/* Live Stream Modal */}
        {activeModal === 'livestream' && (
          <LiveStreamModal
            isOpen={true}
            onClose={() => setActiveModal(null)}
            userPoints={points}
            currentUser={currentUser}
            onOpenAuth={() => setActiveModal('auth')}
            onSpendPoints={(amt) => handleSpendPoints(amt, 'Sent Live Stream Gift 🎁', 'Completed')}
            seniorMode={effectiveUrdu}
          />
        )}

        {/* Community Chat Lounge */}
        {activeModal === 'community' && (
          <CommunityChatModal
            isOpen={true}
            onClose={() => setActiveModal(null)}
            seniorMode={effectiveUrdu}
          />
        )}

        {/* JoyMarket & Shop Modal */}
        {activeModal === 'shop' && (
          <ShopMarketModal
            isOpen={true}
            onClose={() => handleCloseFeatureModal('shop')}
            userPoints={points}
            onPurchaseItem={(cost) => handleSpendPoints(cost, 'JoyMarket Shop Purchase 🛍️', 'Completed')}
            seniorMode={effectiveUrdu}
            userEmail={currentUser?.email}
            hasAdFree={hasAdFree}
          />
        )}

        {/* Creator & Educator Agency Modal */}
        {activeModal === 'agency' && (
          <CreatorAgencyModal
            isOpen={true}
            onClose={() => setActiveModal(null)}
            seniorMode={effectiveUrdu}
          />
        )}

        {/* Community Vlogs Modal */}
        {activeModal === 'vlogs' && (
            <VlogsSection
            isOpen={true}
            onClose={() => handleCloseFeatureModal('vlogs')}
            currentUser={currentUser}
            seniorMode={effectiveUrdu}
            onOpenLiveCamera={() => setIsCameraStudioOpen(true)}
            onOpenAuth={() => setActiveModal('auth')}
            initialTab={vlogsInitialTab}
            videos={videos}
            onEarnPoints={handleEarnPoints}
            onToggleOffline={handleToggleOffline}
            watchedVideoIds={watchedVideoIds}
            onCompleteVideo={(videoId) => {
              setWatchedVideoIds((prev) => (prev.includes(videoId) ? prev : [...prev, videoId]));
              markMandatoryTaskDone('daily_video');
            }}
            isModal={true}
            refreshTrigger={vlogsRefreshTrigger}
            onOpenNotifications={() => {
              const today = getLocalDateKey();
              setNotifAcknowledgedDate(today);
              try {
                localStorage.setItem('joyearn_notif_last_viewed_date', today);
              } catch {}
              setActiveModal('notifications');
            }}
            onOpenProfile={() => setActiveModal('settings')}
            unreadNotificationCount={totalBellBadgeCount}
            hasAdFree={hasAdFree}
            onVerifiedRewardedAd={handleEarnVerifiedRewardedPoint}
          />
        )}



        {/* Google Authentication & Email Confirmation Modal */}
        {activeModal === 'auth' && (
          <GoogleAuthModal
            currentUser={currentUser}
            onUserChange={handleUserChange}
            onAwardWelcomeBonus={() => {}}
            onClose={() => setActiveModal(null)}
            onAuthSuccess={() => setActiveModal(null)}
            seniorMode={effectiveUrdu}
            currentPoints={points}
            streakDays={streakDays}
          />
        )}

        {/* Settings Modal */}
        {activeModal === 'settings' && (
          <SettingsModal
            onClose={() => setActiveModal(null)}
            seniorMode={seniorMode}
            onToggleSeniorMode={() => {
              const next = !seniorMode;
              setSeniorMode(next);
              void saveUserSocialSettings(currentUser?.uid, {
                textSize: next ? 'senior' : 'normal',
              });
            }}
            language={language}
            onLanguageChange={handleLanguageChange}
            isDarkMode={isDarkMode}
            onToggleDarkMode={handleToggleDarkMode}
            onOpenThemeSelector={() => setActiveModal('themes')}
            onOpenPrivacyPolicy={() => setActiveModal('privacy')}
            onOpenAuthModal={() => setActiveModal('auth')}
            onOpenRateApp={() => setShowRateModal(true)}
            currentUser={currentUser}
            onClearCache={handleClearAppCache}
            isImmersive={isImmersive}
            onToggleImmersive={toggleImmersive}
            androidFrameMode={androidFrameMode}
            onToggleAndroidFrame={() => setAndroidFrameMode(!androidFrameMode)}
            currentPoints={points}
            totalJoyPointsEarned={totalJoyPointsEarned}
            totalActivitiesCompleted={totalActivitiesCompleted}
            totalOfflineVideosSaved={offlineVideosCount}
            onLogout={handleLogout}
            onDeleteAccount={handleDeleteAccount}
            onUpdateProfile={handleUpdateUserProfile}
            onOpenAdmin={() => setShowAdminModal(true)}
            onOpenAdvertiseModal={() => setShowAdvertiseModal(true)}
            appUpdateEval={appUpdateEval}
            onCheckAppUpdates={() => handleCheckAppUpdates(true)}
            onOpenAppUpdateModal={() => setIsUpdateModalOpen(true)}
          />
        )}

        {/* Privacy Policy & Data Safety Modal */}
        {activeModal === 'privacy' && (
          <PrivacyPolicyModal
            onClose={() => setActiveModal(null)}
            seniorMode={effectiveUrdu}
          />
        )}

        {/* Play Store App Rating Modal (Opened manually from Settings) */}
        {showRateModal && (
          <AppRateModal
            onClose={() => setShowRateModal(false)}
            seniorMode={effectiveUrdu}
            completedActivitiesCount={totalActivitiesCompleted}
          />
        )}

        {/* JoyEarn Reference-Locked Animated Demo Trading View */}
        {activeModal === 'trade' && (
          <JoyEarnTradingView
            currentUser={currentUser}
            unreadNotificationCount={totalBellBadgeCount}
            walletDotActive={uncompletedTasksCount > 0 || !claimedChestToday}
            reducedMotion={reducedMotion}
            onCloseToHome={() => {
              setActiveModal(null);
              handleSelectTab('home');
            }}
            onOpenRewards={() => {
              setActiveModal(null);
              handleSelectTab('tasks');
            }}
            onOpenWallet={() => {
              setActiveModal(null);
              handleSelectTab('wallet');
            }}
            onOpenSettings={() => {
              setActiveModal('settings');
            }}
            onOpenNotifications={() => {
              const today = getLocalDateKey();
              setNotifAcknowledgedDate(today);
              try {
                localStorage.setItem('joyearn_notif_last_viewed_date', today);
              } catch {}
              setActiveModal('notifications');
            }}
          />
        )}

        </Suspense>

        {/* Dedicated In-App Notification Center & Settings */}
        {activeModal === 'notifications' && (
          <Suspense fallback={null}>
            <NotificationCenterModal
              isOpen={true}
              onClose={handleNotifClose}
              onNavigatePost={() => {
                handleSelectTab('home');
                setVlogsRefreshTrigger((n) => n + 1);
              }}
              onNavigateTab={(tab) => handleSelectTab(tab)}
              onUnreadCountChange={setServerUnreadCount}
              seniorMode={effectiveUrdu}
            />
          </Suspense>
        )}

        {/* Local Notification System & In-App Update Alerts (preserved mounted) */}
        <NotificationManager
          claimedChestToday={claimedChestToday}
          uncompletedTasksCount={uncompletedTasksCount}
          onOpenChest={handleNotifOpenChest}
          onOpenTasks={handleNotifOpenTasks}
          onOpenLearn={handleNotifOpenLearn}
          seniorMode={effectiveUrdu}
          isOpen={false}
          onClose={handleNotifClose}
          onUnreadCountChange={setUnreadNotifCount}
          streakDays={streakDays}
          userUid={currentUser?.uid}
          isLearningSessionActive={activeModal === 'learn'}
          appUpdateEval={appUpdateEval}
          onOpenAppUpdateModal={handleOpenUpdateModal}
        />
      </div>

      {/* FIXED TIKTOK-STYLE DARK REELS / MATERIAL BOTTOM NAVIGATION BAR */}
      {activeTab !== 'games' && activeModal !== 'trade' && (
        <div className="fixed bottom-0 left-0 right-0 z-40">
          <div className="max-w-md mx-auto">
            <VoicePlaybackBar />
          </div>
          <div
            className={`backdrop-blur-md border-t shadow-2xl transition-colors ${
              activeTab === 'home'
                ? 'bg-black/95 border-white/10'
                : 'bg-white/95 dark:bg-slate-900/95 border-pink-100 dark:border-slate-800'
            }`}
          >
            <div className={activeTab === 'home' && !androidFrameMode ? 'max-w-lg mx-auto' : 'max-w-md mx-auto'}>
              <AndroidBottomNav
                activeTab={activeTab}
                onSelectTab={(tab) => {
                  if (tab === 'vlogs') {
                    handleSelectTab('vlogs', 'videos');
                    return;
                  }
                  handleSelectTab(tab as NavTab);
                }}
                seniorMode={effectiveUrdu}
                uncompletedTasksCount={uncompletedTasksCount}
                reducedMotion={reducedMotion}
                darkMode={activeTab === 'home'}
              />
            </div>
          </div>
        </div>
      )}

      {/* Vlogs In-App Video Camera Modal (Strict Camera Only) */}
      {isCameraStudioOpen && (
        <Suspense fallback={null}>
          <CameraStudioModal
            isOpen={true}
            onClose={() => setIsCameraStudioOpen(false)}
            seniorMode={effectiveUrdu}
            onEarnPoints={handleEarnPoints}
            currentUser={currentUser}
            initialMode="video"
            onRequireAuth={() => setActiveModal('auth')}
            onPublishVlog={handlePublishCameraVlog}
          />
        </Suspense>
      )}

      {/* Gallery Photo & Video Upload Modal (Strict Gallery Upload Only) */}
      {isGalleryUploadOpen && (
        <Suspense fallback={null}>
          <GalleryUploadModal
            isOpen={true}
            onClose={() => {
              setIsGalleryUploadOpen(false);
              setPendingReelsGalleryFile(null);
            }}
            initialFile={pendingReelsGalleryFile}
            currentUser={currentUser}
            onRequireAuth={() => setActiveModal('auth')}
            onPublished={(uploaded) => {
              setVlogsRefreshTrigger((n) => n + 1);
              const rewardPts = Math.max(20, appSettings.points?.vlogPublishPoints || 50);
              void handleAwardTaskPoints(
                rewardPts,
                `Uploaded Gallery Video: ${uploaded.title}`,
                'vlog_publish',
                `task_vlog_${uploaded.id}`
              );
            }}
          />
        </Suspense>
      )}

      {/* Creator Channel & Follow Profile Modal */}
      {activeCreatorProfile !== null && (
        <Suspense fallback={null}>
          <CreatorChannelModal
            isOpen={true}
            creatorUid={activeCreatorProfile.uid}
            creatorNameFallback={activeCreatorProfile.name}
            creatorAvatarFallback={activeCreatorProfile.photo}
            currentUser={currentUser}
            onClose={() => setActiveCreatorProfile(null)}
            onSelectVlog={() => {
              setActiveCreatorProfile(null);
              handleSelectTab('vlogs', 'videos');
            }}
            onFollowChanged={() => setVlogsRefreshTrigger((n) => n + 1)}
            onBlockedCreator={() => setVlogsRefreshTrigger((n) => n + 1)}
            seniorMode={effectiveUrdu}
            reducedMotion={reducedMotion}
          />
        </Suspense>
      )}

      {/* Slide-Up Earnings & Daily Goals Dashboard Sheet (Opened from Entertainment Home Hub) */}
      <AnimatePresence>
        {showHomeStatsSheet && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setShowHomeStatsSheet(false)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end justify-center"
          >
            <motion.div
              initial={reducedMotion ? false : { y: '100%' }}
              animate={{ y: 0 }}
              exit={reducedMotion ? undefined : { y: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[88vh] bg-white rounded-t-3xl overflow-hidden flex flex-col shadow-2xl border-t border-pink-200"
            >
            <div className="px-4 py-3.5 bg-gradient-to-r from-[#ec0078] to-purple-600 text-white flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-sm font-black">My JoyEarn Earnings, Tasks &amp; Progress</h3>
                <p className="text-[11px] text-pink-100">Daily streak, verified ledger stats &amp; goals</p>
              </div>
              <button
                type="button"
                onClick={() => setShowHomeStatsSheet(false)}
                aria-label="Close earnings dashboard"
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-slate-900">
              <Suspense fallback={<div className="py-8 text-center text-xs font-semibold text-slate-400">Loading stats...</div>}>
              <DailyTasksCard
                completedTaskIds={completedDailyTaskIds}
                onTaskAction={(actionKey) => {
                  const todayKey = getLocalDateKey();
                  const checkinReward = Math.max(10, appSettings.points?.dailyCheckinPoints || 50);
                  setShowHomeStatsSheet(false);
                  if (actionKey === 'checkin') {
                    markMandatoryTaskDone('daily_checkin');
                    void handleAwardTaskPoints(
                      checkinReward,
                      'Daily Check-in 📅',
                      'daily_checkin',
                      `task_checkin_${todayKey}`
                    );
                  } else if (actionKey === 'learn') {
                    handleOpenLearn('daily_quiz', 'daily_quiz');
                  } else if (actionKey === 'watch') {
                    handleSelectTab('vlogs', 'videos');
                  } else if (actionKey === 'wheel') {
                    setActiveModal('wheel');
                  } else if (actionKey === 'chest') {
                    setActiveModal('chest');
                  }
                }}
                streakDays={streakDays}
                todayPoints={todayPoints}
                seniorMode={effectiveUrdu}
                userId={currentUser?.uid}
                onCheckInCompleted={() => {
                  const todayKey = getLocalDateKey();
                  const checkinReward = Math.max(10, appSettings.points?.dailyCheckinPoints || 50);
                  markMandatoryTaskDone('daily_checkin');
                  void handleAwardTaskPoints(
                    checkinReward,
                    'Daily Check-in 📅',
                    'daily_checkin',
                    `task_checkin_${todayKey}`
                  );
                }}
              />
              <EarningDashboardsSection
                dailyStats={dailyStats}
                weeklyStats={weeklyStats}
                lifetimeStats={lifetimeStats}
                leaderboardRows={privacySafeLeaderboardRows}
                reducedMotion={reducedMotion}
                isUrdu={effectiveUrdu}
                onClaimWeeklyBonus={handleClaimWeeklyBonus}
                claimingWeeklyBonus={claimingWeeklyBonus}
              />
              <DailyMissionsCard
                uid={currentUser?.uid || 'local'}
                streakDays={streakDays}
                refreshKey={missionsRefreshKey}
                onOpenMission={(id) => {
                  setShowHomeStatsSheet(false);
                  setActiveDailyMission(id);
                }}
                onOpenLeaderboard={() => {
                  setShowHomeStatsSheet(false);
                  setEngagementModal('weekly');
                }}
              />
              <EngagementHubCard
                uid={currentUser?.uid || 'local'}
                totalPoints={totalJoyPointsEarned}
                streakDays={streakDays}
                quizzesCompletedCount={completedQuizIds.length}
                seniorMode={effectiveUrdu}
                onOpenModal={(tab) => {
                  setShowHomeStatsSheet(false);
                  setEngagementModal(tab);
                }}
                onOpenLearn={() => {
                  setShowHomeStatsSheet(false);
                  handleOpenLearn('daily_quiz', 'browse');
                }}
              />
              {appSettings.features.enableSponsorsSection && (
                <SponsorSection
                  seniorMode={effectiveUrdu}
                  onOpenAdvertiseModal={() => {
                    setShowHomeStatsSheet(false);
                    setShowAdvertiseModal(true);
                  }}
                  onOpenAdvertiserPortal={() => {
                    setShowHomeStatsSheet(false);
                    setShowAdvertiserPortalModal(true);
                  }}
                />
              )}
              </Suspense>
              <AdBannerSlot
                placement="home"
                variant="adaptive_banner"
                userEmail={currentUser?.email}
                hasAdFree={hasAdFree}
                seniorMode={effectiveUrdu}
              />
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Daily Fun Missions (Quiz Battle, Picture Puzzle, Brain Challenge) Modal */}
      {activeDailyMission !== null && (
        <Suspense fallback={null}>
          <DailyMissionsModal
            isOpen={true}
            missionId={activeDailyMission}
            onClose={() => setActiveDailyMission(null)}
            uid={currentUser?.uid || 'local'}
            displayName={currentUser?.displayName || userName}
            onEarnPoints={handleEarnPoints}
            onMissionUpdated={() => setMissionsRefreshKey((k) => k + 1)}
            userEmail={currentUser?.email}
            hasAdFree={hasAdFree}
          />
        </Suspense>
      )}

      {/* Standalone Streak Leaderboard Modal */}
      {showStreakLeaderboard && (
        <Suspense fallback={null}>
          <StreakLeaderboardModal
            isOpen={true}
            onClose={() => setShowStreakLeaderboard(false)}
            userStreak={streakDays}
            userName={userName}
            userPoints={points}
            seniorMode={effectiveUrdu}
          />
        </Suspense>
      )}

      {/* 7-Day Daily Goals Calendar View Modal */}
      {(showDailyGoalsCalendarModal || activeModal === 'dailyGoalsCalendar') && (
        <Suspense fallback={null}>
          <DailyGoalsCalendarModal
            isOpen={true}
            onClose={() => {
              setShowDailyGoalsCalendarModal(false);
              if (activeModal === 'dailyGoalsCalendar') setActiveModal(null);
            }}
            streakDays={streakDays}
            todayActivitiesCount={dailyGoalCount}
            seniorMode={effectiveUrdu}
          />
        </Suspense>
      )}

      {/* Hidden Admin Withdrawal Portal (Opened only by ADMIN_EMAIL) */}
      {showAdminModal && (
        <Suspense fallback={null}>
          <AdminWithdrawalModal
            isOpen={true}
            onClose={() => setShowAdminModal(false)}
            currentUserEmail={currentUser?.email}
            seniorMode={effectiveUrdu}
          />
        </Suspense>
      )}

      {/* App Update Prompt Modal (Optional vs Critical) */}
      {appUpdateEval && isUpdateModalOpen && (
        <Suspense fallback={null}>
          <UpdateNotificationModal
            isOpen={true}
            evaluation={appUpdateEval}
            seniorMode={effectiveUrdu}
            onDismissOptional={(version) => {
              dismissOptionalUpdateVersion(version);
              setAppUpdateEval((prev) =>
                prev ? { ...prev, isDismissedForCurrentVersion: true, shouldPromptModal: false } : prev
              );
              setIsUpdateModalOpen(false);
            }}
            onClose={() => {
              if (!appUpdateEval.isMandatory) {
                setIsUpdateModalOpen(false);
              }
            }}
          />
        </Suspense>
      )}

      {/* Sponsor Advertise With Us Modal */}
      {showAdvertiseModal && (
        <Suspense fallback={null}>
          <SponsorAdvertiseModal
            isOpen={true}
            onClose={() => setShowAdvertiseModal(false)}
            currentUser={currentUser}
            seniorMode={effectiveUrdu}
            onOpenAdvertiserPortal={() => {
              setShowAdvertiseModal(false);
              setShowAdvertiserPortalModal(true);
            }}
          />
        </Suspense>
      )}

      {/* Self-Serve Advertiser & Direct Sponsorship Portal Modal */}
      {showAdvertiserPortalModal && (
        <Suspense fallback={null}>
          <AdvertiserPortalModal
            isOpen={true}
            onClose={() => setShowAdvertiserPortalModal(false)}
            userUid={currentUser?.uid || 'guest'}
            userEmail={currentUser?.email}
            userName={currentUser?.displayName || userName}
          />
        </Suspense>
      )}

      {/* Policy-Safe Interstitial on Returning to Home from Features (Suppressed in Owner Ad-Free Mode) */}
      {showFeatureExitInterstitial && !isOwnerLoggedIn && !hasAdFree && (
        <Suspense fallback={null}>
          <AdMobInterstitialModal
            isOpen={true}
            onClose={() => setShowFeatureExitInterstitial(false)}
            seniorMode={effectiveUrdu}
            userEmail={currentUser?.email}
          />
        </Suspense>
      )}

      {/* Engagement Hub Modals (Levels/Shield, Knowledge Album, 30-Day Courses, Weekly Challenge, Event Quizzes) */}
      {engagementModal !== null && (
        <Suspense fallback={null}>
          <EngagementModals
            activeModal={engagementModal}
            onClose={() => setEngagementModal(null)}
            uid={currentUser?.uid || 'local'}
            userName={userName}
            totalPoints={totalJoyPointsEarned}
            streakDays={streakDays}
            quizzesCompletedCount={completedQuizIds.length}
            onEarnPoints={handleEarnPoints}
            onTriggerConfetti={handleTriggerConfetti}
            seniorMode={effectiveUrdu}
          />
        </Suspense>
      )}

      {/* Lightweight Canvas Confetti Effect */}
      <ConfettiEffect
        trigger={showConfetti}
        onComplete={() => setShowConfetti(false)}
      />

      {/* Verified Reward Feedback Overlay (Celebrates ONLY when status === 'committed') */}
      <RewardCelebrationOverlay
        reward={activeRewardCelebration}
        reducedMotion={reducedMotion}
        onDismiss={() => setActiveRewardCelebration(null)}
      />

      {/* Global Non-Blocking Toast Banner */}
      {appToast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] max-w-md w-[92%] animate-fadeIn">
          <div
            className={`px-4 py-3 rounded-2xl shadow-xl border text-xs font-bold flex items-center justify-between gap-3 backdrop-blur-md ${
              appToast.tone === 'warn'
                ? 'bg-amber-950/95 border-amber-500 text-amber-100'
                : appToast.tone === 'success'
                ? 'bg-emerald-950/95 border-emerald-500 text-emerald-100'
                : 'bg-slate-900/95 border-slate-700 text-white'
            }`}
          >
            <span className="leading-snug">{appToast.message}</span>
            <button
              type="button"
              onClick={() => setAppToast(null)}
              className="text-white/70 hover:text-white font-black text-xs shrink-0"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
    </MotionConfig>
  );
}

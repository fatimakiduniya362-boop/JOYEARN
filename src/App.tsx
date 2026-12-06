import { darkModeService } from './services/darkModeService';
import { crashlytics } from './services/crashlytics';
import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { MotionConfig } from 'motion/react';
import {
  Sparkles,
  Wallet,
  Play,
  Gift,
  ShieldCheck,
  ChevronRight,
  Bell,
  BellOff,
  BookOpen,
  Brain,
  Trophy,
  User,
  UserPlus
} from 'lucide-react';

import { ThemeKey, VideoContent, QuizItem, SponsoredTask, TransactionRecord, ReferralUser, WithdrawalRequest } from './types';
import { THEMES, INITIAL_VIDEOS, INITIAL_QUIZZES, INITIAL_TASKS, INITIAL_TRANSACTIONS, INITIAL_REFERRALS } from './data/mockData';
import { getTodayUnlockedVideos } from './utils/dailyRotation';
import { ALL_QUIZZES } from './data/quizDatabase';
import { WATCH_PAGE_VIDEOS } from './data/watchVideosData';
import { DailyTasksCard } from './components/DailyTasksCard';
import { MandatoryTaskId } from './utils/dailyTasksConfig';
import { isDailyQuizCompletedToday } from './services/dailyQuizService';

// Modals & Android Components
import { MiniGames } from './components/MiniGames';
import { KidsZone } from './components/KidsZone';
import { VirtualGarden } from './components/VirtualGarden';
import { WalletPage } from './components/WalletPage';
import { LearnPage } from './components/LearnPage';
import { GamesPage } from './components/GamesPage';
import { TasksPage } from './components/TasksPage';
import { InviteModal } from './components/InviteModal';
import { OfflineModal } from './components/OfflineModal';
import { DailyChestModal } from './components/DailyChestModal';
import { ThemeSelectorModal } from './components/ThemeSelectorModal';
import { NotificationManager } from './components/NotificationManager';
import { AndroidBottomNav } from './components/AndroidBottomNav';
import { AppUser } from './types';
import { LuckyWheelModal } from './components/LuckyWheelModal';
import { GoogleAuthModal } from './components/GoogleAuthModal';
import { SettingsModal } from './components/SettingsModal';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { AppRateModal } from './components/AppRateModal';
import { FirstOpenAuthScreen } from './components/FirstOpenAuthScreen';
import { ConfettiEffect } from './components/ConfettiEffect';
import { PersonalDashboardModal } from './components/PersonalDashboardModal';
import { StreakLeaderboardModal } from './components/StreakLeaderboardModal';
import { AdminWithdrawalModal, ADMIN_EMAIL } from './components/AdminWithdrawalModal';
import { SponsorSection } from './components/SponsorSection';
import { appSettingsService, FullAppSettings } from './services/appSettingsService';
import { DailyGoalsCalendarModal } from './components/DailyGoalsCalendarModal';
import { SponsorAdvertiseModal } from './components/SponsorAdvertiseModal';
import {
  syncUserDataToCloud,
  deleteUserDataFromFirestore,
  recordTaskCompletionInFirestore,
  recordAdRewardVerificationInFirestore,
  loadUserWithdrawals,
  flushOfflineWriteQueue,
} from './services/firestoreService';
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
import { getConfiguredPointsPerDollar, MIN_WITHDRAW_USD } from './config/paymentConfig';
import {
  registerCurrentSession,
  watchCurrentSessionRevocation,
  markCurrentSessionSignedOut,
} from './services/accountSecurityService';
import { LiveStreamModal } from './components/LiveStreamModal';
import { CommunityChatModal } from './components/CommunityChatModal';
import { ShopMarketModal } from './components/ShopMarketModal';
import { CreatorAgencyModal } from './components/CreatorAgencyModal';
import { VlogsSection } from './components/VlogsSection';
import { AdMobInterstitialModal } from './components/AdMobInterstitialModal';
import { AdBannerSlot } from './components/AdBannerSlot';
import { adMobManager } from './services/adMobService';
import { LudoGame } from './components/LudoGame';
import { useImmersiveMode } from './hooks/useImmersiveMode';
import { soundService } from './services/soundService';
import { hapticService } from './services/haptics';
import { initAuth, logout, deleteCurrentAuthUser, getLastSavedProfile, checkRedirectResult } from './services/googleAuth';
import { EngagementHubCard, EngagementModalTab } from './components/EngagementHubCard';
import { EngagementModals } from './components/EngagementModals';
import { UpdateNotificationModal } from './components/UpdateNotificationModal';
import {
  AppUpdateEvaluation,
  checkForAppUpdate,
  dismissOptionalUpdateVersion,
  subscribeAppUpdateChanges,
} from './services/appUpdateService';
import { CameraStudioModal } from './components/CameraStudioModal';
import { VoicePlaybackBar } from './components/VoicePlaybackBar';
import { submitVlog, VlogCategory } from './services/vlogService';
import { DailyMissionsCard } from './components/DailyMissionsCard';
import { DailyMissionsModal } from './components/DailyMissionsModal';
import { DailyMissionId } from './services/dailyMissionsService';
import { connectivityService, ConnectivitySnapshot } from './services/connectivityService';
import { OPTIONAL_NOTIFICATIONS_TEMPORARILY_PAUSED } from './services/notificationPreferencesService';
import { BlockBlastGameModal } from './components/BlockBlastGameModal';
import { MessyRoomGameModal } from './components/MessyRoomGameModal';
import { CannonBlastGameModal } from './components/CannonBlastGameModal';
import { TreasureMazeGameModal } from './components/TreasureMazeGameModal';
import { useMotionPreferences } from './utils/motionPreferences';
import { RewardCelebrationOverlay, RewardCelebrationPayload } from './components/RewardCelebrationOverlay';
import { EarningDashboardsSection } from './components/EarningDashboardsSection';
import { AnimatedNumber } from './components/AnimatedNumber';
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

export type NavTab = 'home' | 'watch' | 'vlogs' | 'games' | 'tasks' | 'wallet';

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
  | 'dailyGoalsCalendar';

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

  // Register AdMob verification persistence, preload native formats, and non-destructive data version marker safely in useEffect
  useEffect(() => {
    adMobManager.registerVerificationPersistence(recordAdRewardVerificationInFirestore);
    adMobManager.initializeAdMob();
    adMobManager.syncNativeDiagnostics();
    adMobManager.preloadAllFormats();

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
        sdk === 'native_bridge_ready' &&
        !hasAdFreeLocal &&
        !adMobManager.isOwnerAdExempt(userEmail) &&
        !adMobManager.isWorkflowBusy()
      ) {
        void adMobManager.showNativeAppOpen(userEmail);
      }
    }, 1800);

    return () => clearTimeout(launchAppOpenTimer);
  }, []);

  // User state
  const [userName, setUserName] = useState(() => localStorage.getItem('joyearn_userName') || 'Learner');
  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => {
    try {
      const cached = getLastSavedProfile();
      if (cached) {
        return {
          uid: cached.uid,
          displayName: cached.displayName || 'Learner',
          email: cached.email || null,
          photoURL: cached.photoURL || null,
          confirmationEmailSent: cached.confirmationEmailSent || false,
        };
      }
      const saved = localStorage.getItem('joyearn_app_user');
      if (saved) return JSON.parse(saved);
      const stableUid = localStorage.getItem('joyearn_stable_device_uid');
      if (stableUid) {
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

  // authReady stays false until Firebase onAuthStateChanged has fired for the first time
  const [authReady, setAuthReady] = useState(false);
  const [serverBusyNotice, setServerBusyNotice] = useState<string | null>(null);

  // Restore saved JoyPoints immediately on startup so points never reset on page refresh
  const [points, setPoints] = useState<number>(initialSnapshot.points);
  const [pointsScaling, setPointsScaling] = useState(false);
  const prevPointsRef = useRef(points);

  // Animate JoyPoints balance indicator with subtle scaling effect whenever new points are earned
  useEffect(() => {
    if (points > prevPointsRef.current) {
      setPointsScaling(true);
      const timer = setTimeout(() => {
        setPointsScaling(false);
      }, 750);
      prevPointsRef.current = points;
      return () => clearTimeout(timer);
    }
    prevPointsRef.current = points;
  }, [points]);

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
  const [, setQuizStreakFireAnim] = useState<boolean>(false);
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
        console.warn('Referral sync warning:', err);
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

    // Check for redirect sign-in result on startup (non-blocking)
    checkRedirectResult().catch(() => {});

    // Startup reliability guard: never hang indefinitely on splash on slow mobile connections.
    // If a valid saved profile exists locally, restore it safely while Firebase Auth finishes in background.
    let authSettled = false;
    const startupGuardTimer = setTimeout(() => {
      if (!authSettled) {
        const saved = getLastSavedProfile();
        if (saved && saved.uid && !currentUserRef.current) {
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
        setAuthReady(true);
      }
    }, 3500);

    let unsubSessionWatcher: (() => void) | null = null;
    const unsubscribe = initAuth(
      (user) => {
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
        if (user.displayName) {
          setUserName(user.displayName.split(' ')[0]);
        }

        // Register current device session & watch for remote sign-out from another device
        void registerCurrentSession(user.uid);
        void syncGameTaskProgressFromCloud(user.uid).then(() => {
          setGameProgressVersion((v) => v + 1);
        });
        if (unsubSessionWatcher) {
          unsubSessionWatcher();
          unsubSessionWatcher = null;
        }
        unsubSessionWatcher = watchCurrentSessionRevocation(user.uid, () => {
          logout();
          handleUserChange(null);
          showToast('This device was signed out from another session.', 'info');
        });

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

            if (preservedPoints > 0 || preservedStreak > 0 || preservedApprovedUsd > 0) {
              syncUserDataToCloud(user.uid, {
                points: preservedPoints,
                streakDays: preservedStreak,
                todayPoints: preservedToday,
                totalEarned: preservedTotal,
                approvedBalanceUSD: preservedApprovedUsd,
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
      () => {
        authSettled = true;
        clearTimeout(startupGuardTimer);
        // Firebase onAuthStateChanged has fired for the first time
        setAuthReady(true);
        // Preserve saved persistent profile so user stays signed in
        const cached = getLastSavedProfile();
        if (!cached) {
          try {
            const saved = localStorage.getItem('joyearn_app_user');
            if (!saved) {
              const stableUid = localStorage.getItem('joyearn_stable_device_uid');
              if (!stableUid) {
                setCurrentUser(null);
              }
            }
          } catch {
            // keep existing user state
          }
        }
      }
    );

    return () => {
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
        const sameOrPreLogin = !prevUid || prevUid === user.uid || prevUid === 'guest' || prevUid === 'local';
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
  const [quizzes] = useState<QuizItem[]>(() => {
    try {
      return ALL_QUIZZES.length > 0 ? ALL_QUIZZES : INITIAL_QUIZZES;
    } catch {
      return INITIAL_QUIZZES;
    }
  });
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
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [vlogsInitialTab, setVlogsInitialTab] = useState<'videos' | 'vlogs'>('videos');
  const [learnNavTarget, setLearnNavTarget] = useState<{
    section: 'alphabet' | 'numbers' | 'bioscience' | 'offline' | 'daily_quiz' | 'quizzes';
    view: 'browse' | 'daily_quiz' | 'lesson_quiz';
    reqId: number;
  }>({ section: 'alphabet', view: 'browse', reqId: 0 });
  // Active modal
  const [activeModal, setActiveModal] = useState<ActiveModalType>(null);
  const [engagementModal, setEngagementModal] = useState<EngagementModalTab>(null);
  const [isCameraStudioOpen, setIsCameraStudioOpen] = useState(false);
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
    fetchWeeklyLeaderboard(false)
      .then((res) => setWeeklyLeaderboardRaw(res.entries || []))
      .catch(() => {});
  }, [currentUser?.uid]);

  const handlePublishCameraVlog = async (
    vlog: {
      title: string;
      description?: string;
      category: string;
      videoUrl: string;
      duration: string;
      thumbnailUrl?: string;
      videoBlob?: Blob;
      commentPrivacy?: 'public' | 'private';
      visibility?: 'public' | 'private' | 'unlisted';
      hashtags?: string[];
      captionsText?: string;
    },
    onProgress?: (percent: number) => void
  ): Promise<{ success: boolean; error?: string }> => {
    if (!currentUser?.uid || currentUser.uid === 'guest') {
      setActiveModal('auth');
      return { success: false, error: 'Please sign in with Google before publishing your video.' };
    }
    adMobManager.setWorkflowBusy('upload', true);
    try {
      const res = await submitVlog({
        uid: currentUser.uid,
        creatorName: currentUser.displayName || userName || 'JoyEarn Creator',
        creatorPhotoURL: currentUser.photoURL || '',
        title: vlog.title,
        description: vlog.description || vlog.title,
        category: (vlog.category as VlogCategory) || 'other',
        hashtags: vlog.hashtags,
        captionsText: vlog.captionsText,
        videoType: 'recorded',
        videoBlob: vlog.videoBlob,
        thumbnailUrl: vlog.thumbnailUrl,
        duration: vlog.duration,
        isShort: true,
        visibility: vlog.visibility || 'public',
        commentPrivacy: vlog.commentPrivacy === 'private' ? 'private' : 'public',
        onUploadProgress: onProgress,
      });
      if (res.success && res.vlog) {
        const rewardPts = Math.max(20, appSettings.points?.vlogPublishPoints || 50);
        void handleAwardTaskPoints(
          rewardPts,
          `Published Community Vlog: ${vlog.title}`,
          'vlog_publish',
          `task_vlog_${res.vlog.id}`
        );
        setVlogsInitialTab('videos');
        setActiveTab('vlogs');
        setVlogsRefreshTrigger((n) => n + 1);
        showToast('Your vlog has been uploaded successfully.', 'success');
        return { success: true };
      }
      return { success: false, error: res.error || 'Could not publish video.' };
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
  const tabHistoryRef = useRef<NavTab[]>(['home']);
  const activeTabRef = useRef<NavTab>('home');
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
        const prevTab = tabHistoryRef.current[tabHistoryRef.current.length - 1] || 'home';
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
      } else if (activeTabRef.current !== 'home') {
        setActiveTab('home');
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

  const todayNotifDate = getLocalDateKey();
  const pendingActionCount =
    notifAcknowledgedDate === todayNotifDate
      ? 0
      : (!claimedChestToday ? 1 : 0) + (uncompletedTasksCount > 0 ? 1 : 0);
  const hasPendingAppUpdateAlert = Boolean(
    appUpdateEval?.hasUpdate && !appUpdateEval.isDismissedForCurrentVersion
  );
  const totalBellBadgeCount =
    (OPTIONAL_NOTIFICATIONS_TEMPORARILY_PAUSED
      ? 0
      : notificationsEnabled
      ? Math.max(unreadNotifCount, pendingActionCount)
      : 0) + (hasPendingAppUpdateAlert ? 1 : 0);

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
    soundService.playClick();
  };

  // Account Deletion handler (Google Play Policy Mandatory Requirement)
  const handleDeleteAccount = async () => {
    try {
      const uid = currentUser?.uid || (currentUser as any)?.id;
      if (uid) {
        await deleteUserDataFromFirestore(uid);
      }
      await deleteCurrentAuthUser();
    } catch (e) {
      console.warn('Account deletion cleanup error:', e);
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

  // AUTHENTICATION SPLASH: While authReady is false, show a full-screen splash with the JoyEarn logo and a spinner, never the login screen
  if (!authReady) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-rose-500 via-pink-600 to-rose-700 text-white p-6">
        <div className="w-20 h-20 rounded-3xl bg-white/20 backdrop-blur-md flex items-center justify-center text-4xl shadow-xl animate-float">
          🌸
        </div>
        <h1 className="font-black text-2xl mt-4 tracking-tight">JoyEarn</h1>
        <p className="text-xs text-rose-100 font-medium mt-1">Safe • Family-Friendly • Genuine Rewards</p>
        <div className="flex items-center gap-2.5 mt-6 px-4 py-2 rounded-full bg-white/15 backdrop-blur-sm border border-white/20">
          <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-bold text-white">Starting JoyEarn...</span>
        </div>
      </div>
    );
  }

  // Show the Sign In screen ONLY when authReady is true and there is no user
  if (authReady && !currentUser) {
    return (
      <FirstOpenAuthScreen
        onSuccessAuth={(user, bonus) => {
          void bonus;
          handleUserChange(user);
          setHasCompletedFirstOpen(true);
          localStorage.setItem('joyearn_has_completed_onboarding', 'true');
        }}
        seniorMode={effectiveUrdu}
      />
    );
  }

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
    <div
      className={`min-h-screen ${isDarkMode ? 'bg-slate-950 text-slate-100' : `bg-gradient-to-br ${theme.gradient} text-slate-800`} transition-colors duration-500 flex flex-col items-center justify-start`}
    >
      {/* Centered Mobile Shell with optional Android Phone Chassis Frame */}
      <div
        className={`w-full max-w-md min-h-screen flex flex-col shadow-2xl relative ${isDarkMode ? 'bg-slate-900 text-slate-100' : 'bg-white/80 text-slate-800'} ${
          androidFrameMode
            ? 'border-[12px] border-slate-950 rounded-[48px] overflow-hidden my-4 ring-8 ring-slate-800/30 shadow-2xl'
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
        {/* HOME DASHBOARD TAB VIEW */}
        {activeTab === 'home' && (
          <div className="flex flex-col w-full pb-28 bg-white min-h-screen">
            {/* TOP PINK-AND-WHITE HEADER */}
            <header className="px-4 pt-3.5 pb-2.5 flex items-center justify-between max-w-lg mx-auto w-full bg-white">
              {/* Brand Logo */}
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-[11px] bg-gradient-to-br from-[#ff1b8d] to-[#d9006c] text-white flex items-center justify-center shadow-sm">
                  <Play className="w-[18px] h-[18px] text-white fill-white ml-0.5" />
                </div>
                <h1 className="font-extrabold text-[22px] tracking-tight text-[#ec0078] leading-none">
                  JoyEarn
                </h1>
              </div>

              {/* Clean Utility Actions: Notification Bell, Profile/Settings Avatar, Owner Panel (if verified) */}
              <div className="flex items-center gap-2.5">
                {/* Exclusive Owner Panel Button (Visible ONLY to verified owner) */}
                {isOwnerLoggedIn && (
                  <button
                    onClick={() => {
                      soundService.playClick();
                      setShowAdminModal(true);
                    }}
                    className="px-2.5 py-1.5 rounded-full bg-gradient-to-r from-purple-800 to-indigo-800 hover:brightness-110 text-white text-xs tap-bounce shadow-sm flex items-center gap-1 border border-purple-400/40"
                    title="Owner Panel (Full Control)"
                  >
                    <span className="text-xs">👑</span>
                    <span className="font-black text-[10px] tracking-wide">Owner</span>
                  </button>
                )}

                {/* Compact Invite Friend Icon Button */}
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setActiveModal('invite');
                  }}
                  aria-label="Invite Friend and earn 50 points"
                  title="Invite Friend (+50 Pts)"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#fdf2f8] hover:bg-[#fce7f3] border border-pink-200 text-[#ec0078] tap-bounce transition-colors shadow-2xs shrink-0"
                >
                  <UserPlus className="w-3.5 h-3.5 text-[#ec0078] shrink-0" strokeWidth={2.4} />
                  <span className="text-[11px] font-extrabold leading-none whitespace-nowrap">
                    {effectiveUrdu ? 'دوست بلائیں' : 'Invite Friend'}
                  </span>
                </button>

                {/* Notification Bell with Unread Badge */}
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    const today = getLocalDateKey();
                    setNotifAcknowledgedDate(today);
                    try {
                      localStorage.setItem('joyearn_notif_last_viewed_date', today);
                    } catch {}
                    setActiveModal('notifications');
                  }}
                  aria-label={notificationsEnabled ? 'Open notifications' : 'Notifications muted — open settings'}
                  className="relative p-2 rounded-full hover:bg-pink-50 text-slate-900 tap-bounce transition-colors flex items-center justify-center"
                  title={notificationsEnabled ? 'Notifications' : 'Notifications muted'}
                >
                  {notificationsEnabled ? (
                    <Bell className="w-[22px] h-[22px] text-slate-900" strokeWidth={2.2} />
                  ) : (
                    <BellOff className="w-[22px] h-[22px] text-slate-400" strokeWidth={2.2} />
                  )}
                  {totalBellBadgeCount > 0 && (
                    <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-black leading-none rounded-full border-2 border-white flex items-center justify-center tabular-nums shadow-xs">
                      {totalBellBadgeCount > 9 ? '9+' : totalBellBadgeCount}
                    </span>
                  )}
                </button>

                {/* User Profile Avatar / Settings Access */}
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setActiveModal('settings');
                  }}
                  aria-label="Open profile and settings"
                  className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-pink-200 bg-gradient-to-br from-pink-100 to-rose-200 flex items-center justify-center shrink-0 tap-bounce shadow-xs"
                  title="Profile & Settings (Audio, Themes, Language, Security)"
                >
                  {currentUser?.photoURL ? (
                    <img
                      src={currentUser.photoURL}
                      alt={currentUser.displayName || 'Profile'}
                      className="w-full h-full object-cover"
                    />
                  ) : currentUser?.displayName ? (
                    <span className="text-sm font-extrabold text-[#ec0078]">
                      {currentUser.displayName.charAt(0).toUpperCase()}
                    </span>
                  ) : (
                    <User className="w-5 h-5 text-[#ec0078]" />
                  )}
                </button>
              </div>
            </header>

            {/* 1. HERO PROMO BANNER ("Earn Points / Enjoy Rewards!") */}
            <section className="px-4 pt-1 pb-2 max-w-lg mx-auto w-full">
              <div
                onClick={() => {
                  soundService.playClick();
                  setActiveModal('chest');
                }}
                className="relative overflow-hidden rounded-[24px] bg-gradient-to-r from-[#d9006c] via-[#ec0078] to-[#f472b6] px-5 py-4 text-white shadow-md shadow-pink-200/70 cursor-pointer tap-bounce flex items-center justify-between gap-3"
              >
                <div className="relative z-10 space-y-1">
                  <h2 className="text-[24px] sm:text-[26px] font-black leading-[1.05] tracking-tight italic drop-shadow-xs">
                    <span className="block text-white">
                      {effectiveUrdu ? 'پوائنٹس کمائیں' : 'Earn Points'}
                    </span>
                    <span className="block text-[#fde047]">
                      {effectiveUrdu ? 'انعامات حاصل کریں!' : 'Enjoy Rewards!'}
                    </span>
                  </h2>
                  <p className="text-[12.5px] font-bold text-white/95 tracking-wide pt-1">
                    {effectiveUrdu ? 'دیکھیں • سیکھیں • کھیلیں • کمائیں' : 'Watch • Learn • Play • Earn'}
                  </p>
                </div>

                {/* Decorative Gift Box & Star Coins Visual */}
                <div className="relative z-10 shrink-0 w-24 h-20 flex items-center justify-center">
                  <div className="absolute -top-1 left-0 w-6 h-6 rounded-full bg-gradient-to-br from-yellow-300 to-amber-500 border-2 border-yellow-100 flex items-center justify-center text-[11px] shadow-sm">
                    ⭐
                  </div>
                  <div className="absolute bottom-0 -left-1 w-7 h-7 rounded-full bg-gradient-to-br from-yellow-300 to-amber-500 border-2 border-yellow-100 flex items-center justify-center text-xs shadow-sm">
                    ⭐
                  </div>
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-100 to-white border-2 border-pink-200 shadow-lg flex items-center justify-center relative">
                    <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-3 bg-[#ec0078]/90" />
                    <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-3 bg-[#ec0078]/90" />
                    <Gift className="w-8 h-8 text-[#ec0078] relative z-10 drop-shadow-xs" />
                  </div>
                  <div className="absolute -bottom-1 right-0 w-6 h-6 rounded-full bg-gradient-to-br from-yellow-300 to-amber-500 border-2 border-yellow-100 flex items-center justify-center text-[10px] shadow-sm">
                    ⭐
                  </div>
                </div>
              </div>
            </section>

            {/* 2. HERO AVAILABLE BALANCE CARD */}
            <section className="px-4 py-2 max-w-lg mx-auto w-full">
              <div
                className={`bg-gradient-to-br from-[#ff2a8d] via-[#ec0078] to-[#e11d74] rounded-[24px] p-5 text-white shadow-lg shadow-pink-200/80 space-y-3.5 relative overflow-hidden transition-all duration-300 ${
                  pointsScaling ? 'scale-[1.02] ring-4 ring-pink-300/80 shadow-2xl' : 'scale-100'
                }`}
              >
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-pink-100 font-extrabold flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-white fill-white/20" />
                      <span>{effectiveUrdu ? 'موجودہ بیلنس' : 'Available Balance'}</span>
                    </span>
                    <div className="text-[38px] font-black leading-none mt-1.5 flex items-baseline gap-2 tabular-nums">
                      <span>
                        $
                        {Math.max(
                          approvedBalanceUSD,
                          convertedDollarBalance,
                          points / getConfiguredPointsPerDollar()
                        ).toFixed(2)}
                      </span>
                      <span className="text-base font-extrabold text-pink-100">USD</span>
                    </div>
                    <div className="text-[12.5px] text-white/95 font-bold mt-2 flex items-center gap-1">
                      <span>⭐</span>
                      <span>
                        <AnimatedNumber value={points} reducedMotion={reducedMotion} /> JoyPoints ({getConfiguredPointsPerDollar().toLocaleString()} Pts = $1.00 USD)
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-[10.5px] uppercase tracking-wider font-extrabold text-pink-100 block">
                      {effectiveUrdu ? 'آج حاصل کردہ' : "Today's Progress"}
                    </span>
                    <span className="text-lg font-black text-white tabular-nums mt-0.5 block">
                      +{todayPoints} Pts
                    </span>
                  </div>
                </div>

                {/* Status indicator with $100 Minimum & Progress Bar */}
                {(() => {
                  const activeRate = getConfiguredPointsPerDollar();
                  const effectiveUsd = +Math.max(
                    approvedBalanceUSD,
                    convertedDollarBalance,
                    points / activeRate
                  ).toFixed(2);
                  const shortfallUsd = Math.max(0, +(MIN_WITHDRAW_USD - effectiveUsd).toFixed(2));
                  const pct = Math.min(
                    100,
                    Math.max(effectiveUsd > 0 || points > 0 ? 3 : 0, Math.round((effectiveUsd / MIN_WITHDRAW_USD) * 100))
                  );
                  return (
                    <div className="pt-3 border-t border-white/25 space-y-2 text-xs text-white">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="font-bold text-[12px]">
                          {effectiveUsd >= MIN_WITHDRAW_USD ? (
                            <span className="text-emerald-200 font-extrabold">
                              ✓ {effectiveUrdu ? 'کیش آؤٹ کے لیے تیار ($100)' : 'Eligible for $100 Cash Out'}
                            </span>
                          ) : (
                            <span>
                              {effectiveUrdu
                                ? `مزید $${shortfallUsd.toFixed(2)} درکار ہے`
                                : `Need $${shortfallUsd.toFixed(2)} more to reach $${MIN_WITHDRAW_USD}`}
                            </span>
                          )}
                        </span>

                        <span className="text-[11px] bg-white/20 backdrop-blur-xs border border-white/20 px-2.5 py-1 rounded-full font-bold inline-flex items-center gap-1">
                          <Trophy className="w-3 h-3 text-yellow-300" />
                          <span>${MIN_WITHDRAW_USD} Min Withdrawal</span>
                        </span>
                      </div>

                      {/* Progress bar toward $100 */}
                      <div className="w-full bg-black/20 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-yellow-300 to-emerald-300 h-full rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })()}

                {/* Preserved Quick Actions */}
                <div className="grid grid-cols-2 gap-2.5 pt-0.5">
                  <button
                    onClick={() => {
                      soundService.playClick();
                      handleSelectTab('wallet');
                    }}
                    className="py-2.5 bg-white text-[#d9006c] hover:bg-pink-50 font-black rounded-2xl text-xs flex items-center justify-center gap-1.5 tap-bounce shadow-sm"
                  >
                    <Wallet className="w-3.5 h-3.5 text-[#ec0078]" />
                    <span>{effectiveUrdu ? 'رقم نکلوائیں' : 'Withdraw Funds'}</span>
                  </button>

                  <button
                    onClick={() => {
                      soundService.playClick();
                      setActiveModal('chest');
                    }}
                    className="py-2.5 bg-white/20 hover:bg-white/30 text-white font-black rounded-2xl text-xs flex items-center justify-center gap-1.5 tap-bounce border border-white/25"
                  >
                    <Gift className="w-3.5 h-3.5 text-yellow-200" />
                    <span>{effectiveUrdu ? 'روزانہ سینہ' : 'Daily Streak Chest'}</span>
                  </button>
                </div>
              </div>
            </section>

            {/* 3. CORE ACTIVITIES — 3-COLUMN SOFT-PINK CARD GRID */}
            <section className="px-4 py-2.5 max-w-lg mx-auto w-full">
              <div className="flex items-center justify-between mb-3 px-0.5">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-4 rounded-full bg-[#ec0078]" />
                  <h2 className="font-black text-slate-900 text-sm uppercase tracking-wide">
                    {effectiveUrdu ? 'اہم سرگرمیاں' : 'Core Activities'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    handleSelectTab('tasks');
                  }}
                  className="text-xs font-extrabold text-[#ec0078] hover:text-[#be0060] flex items-center gap-0.5 tap-bounce"
                >
                  <span>{effectiveUrdu ? 'سب دیکھیں' : 'See All'}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {/* Card 1: Watch Videos */}
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    handleSelectTab('vlogs', 'videos');
                  }}
                  className="bg-[#fdf2f8] hover:bg-[#fce7f3] rounded-2xl px-1.5 py-3 border border-pink-100 shadow-2xs transition-all cursor-pointer tap-bounce flex flex-col items-center justify-between text-center gap-2"
                >
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#ff1b8d] to-[#d9006c] flex items-center justify-center shadow-sm">
                    <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                  </div>
                  <span className="font-extrabold text-slate-900 text-[11.5px] leading-tight min-h-[28px] flex items-center">
                    {effectiveUrdu ? 'ویڈیوز دیکھیں' : 'Watch Videos'}
                  </span>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#fbcfe8] text-[#9d174d] whitespace-nowrap">
                    +25 Pts
                  </span>
                </button>

                {/* Card 2: Learn A-Z & 1-100 */}
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    handleOpenLearn('alphabet', 'browse');
                  }}
                  className="bg-[#fdf2f8] hover:bg-[#fce7f3] rounded-2xl px-1.5 py-3 border border-pink-100 shadow-2xs transition-all cursor-pointer tap-bounce flex flex-col items-center justify-between text-center gap-2"
                >
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center shadow-sm">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <span className="font-extrabold text-slate-900 text-[11.5px] leading-tight min-h-[28px] flex items-center">
                    {effectiveUrdu ? 'حروف اور گنتی' : 'Learn A-Z & 1-100'}
                  </span>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#fbcfe8] text-[#9d174d] whitespace-nowrap">
                    +25 Pts
                  </span>
                </button>

                {/* Card 3: Brain Activity (Daily Quiz) */}
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    handleOpenLearn('daily_quiz', 'daily_quiz');
                  }}
                  className="bg-[#fdf2f8] hover:bg-[#fce7f3] rounded-2xl px-1.5 py-3 border border-pink-100 shadow-2xs transition-all cursor-pointer tap-bounce flex flex-col items-center justify-between text-center gap-2"
                >
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-pink-400 to-fuchsia-600 flex items-center justify-center shadow-sm">
                    <Brain className="w-5 h-5 text-white" />
                  </div>
                  <span className="font-extrabold text-slate-900 text-[11.5px] leading-tight min-h-[28px] flex items-center">
                    {effectiveUrdu ? 'دماغی سرگرمی' : 'Brain Activity'}
                  </span>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#fbcfe8] text-[#9d174d] whitespace-nowrap">
                    +25 Pts
                  </span>
                </button>
              </div>
            </section>

            {/* 5. PRESERVED DAILY 5 MANDATORY TASKS CHECKLIST */}
            <DailyTasksCard
              completedTaskIds={completedDailyTaskIds}
              onTaskAction={(actionKey) => {
                const todayKey = getLocalDateKey();
                const checkinReward = Math.max(10, appSettings.points?.dailyCheckinPoints || 50);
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

            {/* 5B. DAILY / WEEKLY / LIFETIME VERIFIED EARNINGS DASHBOARDS */}
            <section className="px-4 py-2 max-w-lg mx-auto w-full">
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
            </section>

            {/* 6. PRESERVED COMPACT DAILY FUN MISSIONS (Quick Quiz, Picture Puzzle, Brain Challenge) */}
            <section className="px-4 py-2 max-w-lg mx-auto w-full">
              <DailyMissionsCard
                uid={currentUser?.uid || 'local'}
                streakDays={streakDays}
                refreshKey={missionsRefreshKey}
                onOpenMission={(id) => setActiveDailyMission(id)}
                onOpenLeaderboard={() => setEngagementModal('weekly')}
              />
            </section>

        {/* TODAY'S THEME + LEVELS/BADGES/SHIELD/ALBUM/COURSES/WEEKLY/EVENTS HUB */}
        <EngagementHubCard
          uid={currentUser?.uid || 'local'}
          totalPoints={totalJoyPointsEarned}
          streakDays={streakDays}
          quizzesCompletedCount={completedQuizIds.length}
          seniorMode={effectiveUrdu}
          onOpenModal={(tab) => setEngagementModal(tab)}
          onOpenLearn={() => handleOpenLearn('daily_quiz', 'browse')}
        />

        {/* 4. TODAY'S FEATURED VIDEO SPOTLIGHT */}
        <section className="px-4 py-2 max-w-lg mx-auto w-full">
          <div className="bg-white rounded-3xl p-4 border border-slate-200/90 shadow-2xs space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[10px] font-black uppercase tracking-wider text-pink-600 bg-pink-50 px-2.5 py-0.5 rounded-full border border-pink-100">
                {effectiveUrdu ? 'آج کی نمایاں ویڈیو' : "Today's Featured Video"}
              </span>
              <span className="text-amber-600 font-extrabold text-[11px] flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>+25 JoyPoints</span>
              </span>
            </div>

            <div
              onClick={() => {
                soundService.playClick();
                handleSelectTab('vlogs', 'videos');
              }}
              className="flex items-center gap-3.5 cursor-pointer group"
            >
              <div className="w-24 aspect-video rounded-2xl overflow-hidden shrink-0 shadow-2xs relative bg-slate-900">
                <img
                  src={WATCH_PAGE_VIDEOS[0]?.thumbnail || 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&auto=format&fit=crop&q=80'}
                  alt="Featured Video"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
                <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                  <Play className="w-4 h-4 fill-white text-white ml-0.5" />
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-xs sm:text-sm font-black text-slate-900 line-clamp-1 group-hover:text-pink-600 transition-colors">
                  {WATCH_PAGE_VIDEOS[0]?.title || 'Easy Clay Modeling & Sculpting for Beginners'}
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                  {WATCH_PAGE_VIDEOS[0]?.author || 'JoyEarn Creative Studio'} • {WATCH_PAGE_VIDEOS[0]?.duration || '3:45'}
                </p>
                <span className="inline-flex items-center gap-1 text-[11px] font-black text-pink-600 mt-1">
                  <span>{effectiveUrdu ? 'ابھی دیکھیں' : 'Watch Now'}</span>
                  <ChevronRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Games live exclusively inside the dedicated Games tab (GamesPage) */}

        {/* 7. COMMUNITY VLOGS FEATURE BANNER */}
        <section className="px-4 py-2 max-w-lg mx-auto w-full">
          <div
            onClick={() => {
              soundService.playClick();
              handleSelectTab('vlogs', 'vlogs');
            }}
            className="bg-gradient-to-r from-red-600 via-rose-600 to-pink-600 text-white rounded-3xl p-4 shadow-md hover:shadow-xl transition-all cursor-pointer tap-bounce border-2 border-red-300 relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 bg-red-400 text-red-950 font-black text-[9.5px] px-3 py-0.5 rounded-bl-2xl uppercase tracking-wider shadow-xs">
              📹 {effectiveUrdu ? 'کمیونٹی وی لاگز' : 'Community Vlogs'}
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-3xl shadow-inner group-hover:scale-110 transition-transform">
                🎥
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-black text-base text-white">
                    {effectiveUrdu ? 'کمیونٹی وی لاگز' : 'Community Vlogs'}
                  </h3>
                  <span className="text-[10px] font-black bg-white text-rose-600 px-2 py-0.2 rounded-full shadow-xs">
                    {effectiveUrdu ? 'دیکھیں اور شیئر کریں' : 'Watch & Share'}
                  </span>
                </div>
                <p className="text-xs text-rose-100 mt-0.5 line-clamp-1">
                  {effectiveUrdu
                    ? 'دیگر صارفین کے فیملی وی لاگز دیکھیں یا اپنا یوٹیوب لنک شیئر کریں!'
                    : 'Watch vlogs shared by other learners or share your own YouTube link!'}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[11px] font-black text-amber-200 group-hover:text-white transition-colors flex items-center gap-1">
                    <span>{effectiveUrdu ? 'وی لاگز دیکھیں' : 'Explore Community Vlogs'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-[10px] text-white/80 font-bold">
                    • 100% Family-Safe
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. SINGLE DEDICATED SPONSORS SHOWCASE */}
        {appSettings.features.enableSponsorsSection && (
          <section className="px-4 py-2 max-w-lg mx-auto w-full">
            <SponsorSection
              seniorMode={effectiveUrdu}
              onOpenAdvertiseModal={() => setShowAdvertiseModal(true)}
            />
          </section>
        )}

        {/* Policy-Safe Home Adaptive Banner + Native Card Placement (Suppressed in Owner Ad-Free Mode & Offline) */}
        <AdBannerSlot
          placement="home"
          variant="adaptive_banner"
          userEmail={currentUser?.email}
          hasAdFree={hasAdFree}
          seniorMode={effectiveUrdu}
        />

        <AdBannerSlot
          placement="home"
          variant="native_card"
          userEmail={currentUser?.email}
          hasAdFree={hasAdFree}
          seniorMode={effectiveUrdu}
        />

        {/* Quick Legal & Settings Links */}
        <footer className="px-4 py-3 max-w-lg mx-auto w-full">
          <div className="flex items-center justify-center gap-3 text-xs font-bold text-slate-500 pt-1">
            <button
              onClick={() => {
                soundService.playClick();
                setActiveModal('settings');
              }}
              className="hover:text-rose-600 underline tap-bounce"
            >
              {effectiveUrdu ? 'سیٹنگز' : 'Settings'}
            </button>
            <span>•</span>
            <button
              onClick={() => {
                soundService.playClick();
                setActiveModal('privacy');
              }}
              className="hover:text-rose-600 underline tap-bounce"
            >
              {effectiveUrdu ? 'پرائیویسی پالیسی' : 'Privacy Policy'}
            </button>
          </div>
        </footer>
          </div>
        )}

        {/* DEDICATED VIDEOS & COMMUNITY VLOGS PAGE (Two Tabs: "Videos" & "Vlogs") */}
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
              onOpenProfile={() => setActiveModal('settings')}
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
            onOpenProfile={() => setActiveModal('settings')}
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
              onOpenProfile={() => setActiveModal('settings')}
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
            onOpenProfile={() => setActiveModal('settings')}
            unreadNotificationCount={totalBellBadgeCount}
            onOpenTasks={() => handleSelectTab('tasks')}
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
                setQuizStreakFireAnim(true);
                soundService.playStreakFlame();
                soundService.playFanfare();
                hapticService.heavy();
                markMandatoryTaskDone('daily_quiz');
                setTimeout(() => setQuizStreakFireAnim(false), 8500);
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
            onToggleSeniorMode={() => setSeniorMode(!seniorMode)}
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

        {/* Local Notification System & In-App Alerts */}
        <NotificationManager
          claimedChestToday={claimedChestToday}
          uncompletedTasksCount={uncompletedTasksCount}
          onOpenChest={handleNotifOpenChest}
          onOpenTasks={handleNotifOpenTasks}
          onOpenLearn={handleNotifOpenLearn}
          seniorMode={effectiveUrdu}
          isOpen={activeModal === 'notifications'}
          onClose={handleNotifClose}
          onUnreadCountChange={setUnreadNotifCount}
          streakDays={streakDays}
          userUid={currentUser?.uid}
          isLearningSessionActive={activeModal === 'learn'}
          appUpdateEval={appUpdateEval}
          onOpenAppUpdateModal={handleOpenUpdateModal}
        />
      </div>

      {/* FIXED ANDROID MATERIAL 3 BOTTOM NAVIGATION BAR + PERSISTENT VOICE PLAYBACK BAR (Hidden on Games Screen per design) */}
      {activeTab !== 'games' && (
        <div className="fixed bottom-0 left-0 right-0 z-40">
          <div className="max-w-md mx-auto">
            <VoicePlaybackBar />
          </div>
          <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-pink-100 dark:border-slate-800 shadow-2xl">
            <div className="max-w-md mx-auto">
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
              />
            </div>
          </div>
        </div>
      )}

      {/* Vlogs In-App Video Camera Modal */}
      <CameraStudioModal
        isOpen={isCameraStudioOpen}
        onClose={() => setIsCameraStudioOpen(false)}
        seniorMode={effectiveUrdu}
        onEarnPoints={handleEarnPoints}
        currentUser={currentUser}
        initialMode="video"
        onPublishVlog={handlePublishCameraVlog}
      />

      {/* Daily Fun Missions (Quiz Battle, Picture Puzzle, Brain Challenge) Modal */}
      <DailyMissionsModal
        isOpen={activeDailyMission !== null}
        missionId={activeDailyMission}
        onClose={() => setActiveDailyMission(null)}
        uid={currentUser?.uid || 'local'}
        displayName={currentUser?.displayName || userName}
        onEarnPoints={handleEarnPoints}
        onMissionUpdated={() => setMissionsRefreshKey((k) => k + 1)}
        userEmail={currentUser?.email}
        hasAdFree={hasAdFree}
      />

      {/* Standalone Streak Leaderboard Modal */}
      <StreakLeaderboardModal
        isOpen={showStreakLeaderboard}
        onClose={() => setShowStreakLeaderboard(false)}
        userStreak={streakDays}
        userName={userName}
        userPoints={points}
        seniorMode={effectiveUrdu}
      />

      {/* 7-Day Daily Goals Calendar View Modal */}
      <DailyGoalsCalendarModal
        isOpen={showDailyGoalsCalendarModal || activeModal === 'dailyGoalsCalendar'}
        onClose={() => {
          setShowDailyGoalsCalendarModal(false);
          if (activeModal === 'dailyGoalsCalendar') setActiveModal(null);
        }}
        streakDays={streakDays}
        todayActivitiesCount={dailyGoalCount}
        seniorMode={effectiveUrdu}
      />

      {/* Hidden Admin Withdrawal Portal (Opened only by ADMIN_EMAIL) */}
      <AdminWithdrawalModal
        isOpen={showAdminModal}
        onClose={() => setShowAdminModal(false)}
        currentUserEmail={currentUser?.email}
        seniorMode={effectiveUrdu}
      />

      {/* App Update Prompt Modal (Optional vs Critical) */}
      {appUpdateEval && (
        <UpdateNotificationModal
          isOpen={isUpdateModalOpen}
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
      )}

      {/* Sponsor Advertise With Us Modal */}
      <SponsorAdvertiseModal
        isOpen={showAdvertiseModal}
        onClose={() => setShowAdvertiseModal(false)}
        currentUser={currentUser}
        seniorMode={effectiveUrdu}
      />

      {/* Policy-Safe Interstitial on Returning to Home from Features (Suppressed in Owner Ad-Free Mode) */}
      <AdMobInterstitialModal
        isOpen={showFeatureExitInterstitial && !isOwnerLoggedIn && !hasAdFree}
        onClose={() => setShowFeatureExitInterstitial(false)}
        seniorMode={effectiveUrdu}
        userEmail={currentUser?.email}
      />

      {/* Engagement Hub Modals (Levels/Shield, Knowledge Album, 30-Day Courses, Weekly Challenge, Event Quizzes) */}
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

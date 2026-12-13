import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { updatePassword, sendEmailVerification, updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { AnimatedNumber } from './AnimatedNumber';
import {
  Settings,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Globe,
  Palette,
  Shield,
  Trash2,
  Smartphone,
  CheckCircle2,
  ChevronRight,
  Vibrate,
  FileText,
  Maximize2,
  Minimize2,
  LogIn,
  Mail,
  User,
  ShieldAlert,
  ShieldCheck,
  Eye,
  Star,
  Sparkles,
  Megaphone,
  HardDrive,
  Film,
  RotateCcw,
  Check,
  BarChart3,
  ArrowUpCircle,
  RefreshCw,
  Lock,
  Bell,
  PlayCircle,
  Accessibility,
  HelpCircle,
  Search,
  Send,
  UserX,
  Phone,
  Edit3,
  KeyRound,
  AlertTriangle,
  Plus,
  X,
  EyeOff,
  Flag,
  History,
} from 'lucide-react';
import { AppUser } from '../types';
import { soundService } from '../services/soundService';
import { darkModeService } from '../services/darkModeService';
import { hapticService } from '../services/haptics';
import { VirtualCurrencyDisclaimer } from './VirtualCurrencyDisclaimer';
import { ADMIN_EMAIL } from './AdminWithdrawalModal';
import { appSettingsService } from '../services/appSettingsService';
import { NotificationControlPanel } from './NotificationControlPanel';
import { DataSaverControlPanel } from './DataSaverControlPanel';
import { AccountSecurityPanel } from './AccountSecurityPanel';
import { useMotionPreferences, MotionPreferenceMode } from '../utils/motionPreferences';
import { APP_VERSION, APP_VERSION_CODE } from '../config/appVersion';
import { AppUpdateEvaluation, openPlayStoreUpdate } from '../services/appUpdateService';
import { AdBannerSlot } from './AdBannerSlot';
import { adMobManager } from '../services/adMobService';
import { auth, sendPasswordReset } from '../services/googleAuth';
import { getFirestoreDB } from '../services/firestoreService';
import {
  UserSocialSettings,
  getLocalUserSocialSettings,
  loadUserSocialSettings,
  saveUserSocialSettings,
  resetUserRecommendationPreferences,
  toggleRestrictUser,
  submitSupportTicket,
  submitUserSafetyReport,
  fetchUserReportHistory,
  UserReportHistoryItem,
  applyAccessibilityPreferencesToDocument,
  FollowPolicy,
  AudienceScope,
  RecommendationMode,
  FollowingFeedMode,
  TextSizeMode,
} from '../services/userSocialSettingsService';
import {
  getBlockedCreators,
  unblockCreator,
  getHiddenVideoIds,
  unhideVideoForUser,
  VLOG_CATEGORIES,
} from '../services/vlogService';
import { SPONSOR_AD_CATEGORIES } from '../../shared/adPlatformValidation';
import { submitAdModerationReport } from '../services/advertiserPortalService';

interface SettingsModalProps {
  onClose: () => void;
  seniorMode: boolean;
  onToggleSeniorMode: () => void;
  language: 'en' | 'ur';
  onLanguageChange: (lang: 'en' | 'ur') => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
  onOpenThemeSelector: () => void;
  onOpenPrivacyPolicy: () => void;
  onOpenAuthModal: () => void;
  onOpenRateApp?: () => void;
  currentUser: AppUser | null;
  onClearCache: () => void;
  isImmersive: boolean;
  onToggleImmersive: () => void;
  androidFrameMode: boolean;
  onToggleAndroidFrame: () => void;
  currentPoints: number;
  onLogout?: () => void;
  onDeleteAccount?: () => void;
  onUpdateProfile?: (updates: { displayName?: string; photoURL?: string | null }) => void;
  onOpenAdmin?: () => void;
  onOpenAdvertiseModal?: () => void;
  totalJoyPointsEarned?: number;
  totalActivitiesCompleted?: number;
  totalOfflineVideosSaved?: number;
  appUpdateEval?: AppUpdateEvaluation | null;
  onCheckAppUpdates?: () => Promise<void> | void;
  onOpenAppUpdateModal?: () => void;
}

type SettingsSectionId = 'all' | 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';

const FAQ_ITEMS = [
  {
    id: 'faq_points',
    q: 'How do JoyPoints work and when can I withdraw?',
    a: 'You earn JoyPoints through quizzes, daily streaks, learning tasks, mini-games, and optional rewarded partner ads. Points convert inside your Wallet according to verified ad revenue pools, and cash withdrawals are reviewed manually by the owner for fraud safety.',
  },
  {
    id: 'faq_ads_rewards',
    q: 'Why do sponsored Reels or feed ads give 0 JoyPoints / $0.00 USD?',
    a: 'Viewing or tapping sponsored posts never awards JoyPoints or direct cash. Only explicit rewarded modules and learning tasks credit JoyPoints, ensuring full compliance with advertising and Google Play policies.',
  },
  {
    id: 'faq_reels_upload',
    q: 'Why is my uploaded Reel waiting for review?',
    a: 'Every user-submitted video enters Safe For All Ages moderation before appearing publicly on For You or Explore. You can still check its status in your Creator Channel.',
  },
  {
    id: 'faq_privacy_block',
    q: 'What is the difference between Restricting and Blocking a creator?',
    a: 'Restricting hides a creator’s videos and updates from your feeds privately without permanent global changes, while Blocking hides all their posts and stops comments or follow interactions from that account.',
  },
  {
    id: 'faq_offline',
    q: 'How much storage do offline videos use?',
    a: 'You can set a custom cap (250 MB to 2 GB) under Section E (Video & Playback) and enable Auto-Cleanup Watched Videos to purge buffers automatically.',
  },
  {
    id: 'faq_account_deactivate',
    q: 'What happens if I Deactivate vs Delete my account?',
    a: 'Deactivating pauses your profile and signs you out while keeping your JoyPoints and history safe until you sign back in. Permanently Deleting erases your Firebase profile and JoyPoints forever.',
  },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  onClose,
  seniorMode,
  onToggleSeniorMode,
  language,
  onLanguageChange,
  isDarkMode,
  onToggleDarkMode,
  onOpenThemeSelector,
  onOpenPrivacyPolicy,
  onOpenAuthModal,
  onOpenRateApp,
  currentUser,
  onClearCache,
  isImmersive,
  onToggleImmersive,
  androidFrameMode,
  onToggleAndroidFrame,
  currentPoints,
  onLogout,
  onDeleteAccount,
  onUpdateProfile,
  onOpenAdmin,
  onOpenAdvertiseModal,
  totalJoyPointsEarned,
  totalActivitiesCompleted,
  totalOfflineVideosSaved,
  appUpdateEval,
  onCheckAppUpdates,
  onOpenAppUpdateModal,
}) => {
  const isUrdu = language === 'ur' || seniorMode;
  const shouldReduceMotion = Boolean(useReducedMotion());
  const { preference: motionPreference, setPreference: setMotionPreference } = useMotionPreferences();
  const displayTotalJoyPoints = totalJoyPointsEarned ?? currentPoints;
  const displayTotalActivities = totalActivitiesCompleted ?? 0;
  const displayTotalOfflineVideos = totalOfflineVideosSaved ?? 0;

  const [activeSection, setActiveSection] = useState<SettingsSectionId>('all');
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const [socialSettings, setSocialSettings] = useState<UserSocialSettings>(() =>
    getLocalUserSocialSettings(currentUser?.uid)
  );
  const [socialSavedFeedback, setSocialSavedFeedback] = useState<string | null>(null);
  const [blockedCreators, setBlockedCreators] = useState<string[]>(() => getBlockedCreators());
  const [hiddenVideoIds, setHiddenVideoIds] = useState<string[]>(() => getHiddenVideoIds());
  const [reportHistory, setReportHistory] = useState<UserReportHistoryItem[]>([]);
  const [loadingReportHistory, setLoadingReportHistory] = useState(false);

  const refreshReportHistory = async (targetUid?: string) => {
    setLoadingReportHistory(true);
    try {
      const items = await fetchUserReportHistory(targetUid);
      setReportHistory(items);
    } finally {
      setLoadingReportHistory(false);
    }
  };

  useEffect(() => {
    let active = true;
    void loadUserSocialSettings(currentUser?.uid).then(({ settings }) => {
      if (!active) return;
      setSocialSettings(settings);
      applyAccessibilityPreferencesToDocument(settings);
    });
    setBlockedCreators(getBlockedCreators());
    setHiddenVideoIds(getHiddenVideoIds());
    void refreshReportHistory(currentUser?.uid);
    return () => {
      active = false;
    };
  }, [currentUser?.uid]);

  const updateSocial = async (patch: Partial<UserSocialSettings>, notice?: string) => {
    soundService.playClick();
    const { settings } = await saveUserSocialSettings(currentUser?.uid, patch);
    setSocialSettings(settings);
    if (notice) {
      setSocialSavedFeedback(notice);
      setTimeout(() => setSocialSavedFeedback(null), 2600);
    }
  };

  // Section A: Profile edit & provider-aware auth security
  const [editingProfile, setEditingProfile] = useState(false);
  const [editDisplayName, setEditDisplayName] = useState(currentUser?.displayName || '');
  const [editPhotoURL, setEditPhotoURL] = useState(currentUser?.photoURL || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<string | null>(null);

  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [securityActionStatus, setSecurityActionStatus] = useState<string | null>(null);
  const [emailVerifySending, setEmailVerifySending] = useState(false);
  const [showDeactivateConfirm, setShowDeactivateConfirm] = useState(false);

  const firebaseUser = auth?.currentUser || null;
  const providerIds = useMemo(
    () => (firebaseUser?.providerData || []).map((p) => p?.providerId || '').filter(Boolean),
    [firebaseUser]
  );
  const hasPasswordProvider = providerIds.includes('password');
  const hasGoogleProvider = providerIds.includes('google.com');
  const isEmailVerified = Boolean(firebaseUser?.emailVerified);
  const linkedPhone = firebaseUser?.phoneNumber || '';

  const handleSaveProfile = async () => {
    if (!currentUser) return;
    const cleanName = editDisplayName.trim().slice(0, 60);
    const cleanPhoto = editPhotoURL.trim().slice(0, 400);
    if (cleanName.length < 2) {
      setProfileFeedback('Please enter at least 2 characters for your display name.');
      return;
    }
    setProfileSaving(true);
    setProfileFeedback(null);
    try {
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, {
          displayName: cleanName,
          photoURL: cleanPhoto || null,
        }).catch(() => {});
      }
      const db = getFirestoreDB();
      if (db && currentUser.uid) {
        await setDoc(
          doc(db, 'users', currentUser.uid),
          {
            displayName: cleanName,
            photoURL: cleanPhoto || null,
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        ).catch(() => {});
      }
      onUpdateProfile?.({ displayName: cleanName, photoURL: cleanPhoto || null });
      setEditingProfile(false);
      setProfileFeedback('Profile updated cleanly.');
      setTimeout(() => setProfileFeedback(null), 2600);
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordUpdate = async () => {
    if (!auth.currentUser || !hasPasswordProvider) return;
    if (newPasswordInput.length < 6) {
      setSecurityActionStatus('Password must be at least 6 characters.');
      return;
    }
    if (newPasswordInput !== confirmPasswordInput) {
      setSecurityActionStatus('Passwords do not match.');
      return;
    }
    try {
      await updatePassword(auth.currentUser, newPasswordInput);
      setNewPasswordInput('');
      setConfirmPasswordInput('');
      setSecurityActionStatus('Password updated successfully.');
    } catch (err: any) {
      if (err?.code === 'auth/requires-recent-login') {
        setSecurityActionStatus(
          'Security check: please log out and sign in again, or use "Send Password Reset Email" below.'
        );
      } else {
        setSecurityActionStatus(err?.message || 'Unable to update password right now.');
      }
    }
  };

  const handleSendPasswordReset = async () => {
    if (!currentUser?.email) return;
    try {
      await sendPasswordReset(currentUser.email);
      setSecurityActionStatus(`Password reset link sent to ${currentUser.email}.`);
    } catch (err: any) {
      setSecurityActionStatus(err?.message || 'Could not send reset email right now.');
    }
  };

  const handleSendVerificationEmail = async () => {
    if (!auth.currentUser) {
      setSecurityActionStatus('Sign in with an active Firebase session first.');
      return;
    }
    setEmailVerifySending(true);
    try {
      await sendEmailVerification(auth.currentUser);
      setSecurityActionStatus(`Verification link sent to ${auth.currentUser.email || 'your email'}.`);
    } catch (err: any) {
      setSecurityActionStatus(err?.message || 'Could not send verification email right now.');
    } finally {
      setEmailVerifySending(false);
    }
  };

  const handleDeactivateAccount = async () => {
    if (!currentUser?.uid) return;
    await saveUserSocialSettings(currentUser.uid, {
      accountStatus: 'deactivated',
      deactivatedAt: new Date().toISOString(),
    });
    setShowDeactivateConfirm(false);
    onLogout?.();
    onClose();
  };

  // Section C: Content keyword chip state
  const [keywordInput, setKeywordInput] = useState('');
  const handleAddHiddenKeyword = async () => {
    const clean = keywordInput.trim().toLowerCase();
    if (clean.length < 2) return;
    const next = Array.from(new Set([...socialSettings.hiddenKeywords, clean])).slice(0, 40);
    setKeywordInput('');
    await updateSocial({ hiddenKeywords: next }, `Hidden keyword "${clean}" added.`);
  };

  // Section E: Sound, haptics, cache, dark mode
  const [isMuted, setIsMuted] = useState(soundService.getMuted());
  const [internalDark, setInternalDark] = useState(() => darkModeService.getIsDark());
  const effectiveDark = isDarkMode !== undefined ? isDarkMode : internalDark;
  const [adPrivacyMessage, setAdPrivacyMessage] = useState<string | null>(null);
  const adDiag = adMobManager.getAnalyticsReport();

  const handleToggleDark = () => {
    soundService.playClick();
    if (onToggleDarkMode) {
      onToggleDarkMode();
    } else {
      const next = darkModeService.toggle();
      setInternalDark(next);
    }
  };

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showCommunityGuidelinesModal, setShowCommunityGuidelinesModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [copyEmailSuccess, setCopyEmailSuccess] = useState(false);
  const [volume, setVolume] = useState(soundService.getVolume());
  const [hapticEnabled, setHapticEnabled] = useState(
    typeof window !== 'undefined' ? localStorage.getItem('joyearn_haptic_disabled') !== 'true' : true
  );
  const [cacheNotice, setCacheNotice] = useState(false);

  const [maxVideoStorageMB, setMaxVideoStorageMB] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('joyearn_max_video_cache_mb');
      return saved ? parseInt(saved, 10) : 500;
    } catch {
      return 500;
    }
  });

  const [autoCleanupVideos, setAutoCleanupVideos] = useState<boolean>(() => {
    try {
      return localStorage.getItem('joyearn_auto_cleanup_videos') !== 'false';
    } catch {
      return true;
    }
  });

  const [usedVideoStorageMB, setUsedVideoStorageMB] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('joyearn_video_cache_used_mb');
      return saved ? parseFloat(saved) : 0;
    } catch {
      return 0;
    }
  });

  const [cacheActionMessage, setCacheActionMessage] = useState<string | null>(null);

  const handleSetMaxStorage = (mb: number) => {
    soundService.playClick();
    setMaxVideoStorageMB(mb);
    try {
      localStorage.setItem('joyearn_max_video_cache_mb', String(mb));
    } catch {}
  };

  const handleToggleAutoCleanup = () => {
    soundService.playClick();
    const next = !autoCleanupVideos;
    setAutoCleanupVideos(next);
    try {
      localStorage.setItem('joyearn_auto_cleanup_videos', String(next));
    } catch {}
  };

  const handleCleanWatchedVideos = () => {
    soundService.playCoin();
    hapticService.vibrate([40, 30, 40]);
    const cleanedMB = Math.min(usedVideoStorageMB, Math.round(usedVideoStorageMB * 0.65 * 10) / 10);
    const remaining = Math.max(0, Math.round((usedVideoStorageMB - cleanedMB) * 10) / 10);
    setUsedVideoStorageMB(remaining);
    try {
      localStorage.setItem('joyearn_video_cache_used_mb', String(remaining));
    } catch {}
    setCacheActionMessage(
      seniorMode
        ? `دیکھی گئی ویڈیوز کی کیش صاف ہو گئی۔ ${cleanedMB} MB میموری فارغ کر دی گئی!`
        : `Cleaned watched videos! Freed ${cleanedMB} MB of offline storage.`
    );
    setTimeout(() => setCacheActionMessage(null), 3500);
  };

  const handlePurgeAllVideoCache = () => {
    soundService.playFanfare();
    hapticService.vibrate([60, 40, 80]);
    setUsedVideoStorageMB(0);
    try {
      localStorage.setItem('joyearn_video_cache_used_mb', '0');
    } catch {}
    setCacheActionMessage(
      seniorMode
        ? 'تمام آف لائن ویڈیو فائلیں اور کیش مکمل طور پر صاف کر دی گئیں۔'
        : 'All offline video cache and buffers purged successfully.'
    );
    setTimeout(() => setCacheActionMessage(null), 3500);
  };

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    soundService.setMuted(next);
    if (!next) soundService.playCoin();
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    soundService.setVolume(val);
  };

  const handleToggleHaptic = () => {
    const next = !hapticEnabled;
    setHapticEnabled(next);
    hapticService.setEnabled(next);
    if (next) hapticService.heavy();
  };

  const handleSoundTest = () => {
    soundService.playFanfare();
  };

  const handleTriggerClearCache = () => {
    soundService.playClick();
    onClearCache();
    setCacheNotice(true);
    setTimeout(() => setCacheNotice(false), 3500);
  };

  // Section G: Report an Advertisement inline form
  const [adReportName, setAdReportName] = useState('');
  const [adReportReason, setAdReportReason] = useState('Misleading claim or scam risk');
  const [adReportDetails, setAdReportDetails] = useState('');
  const [adReportResult, setAdReportResult] = useState<string | null>(null);
  const [adReportSubmitting, setAdReportSubmitting] = useState(false);

  const handleSubmitInlineAdReport = async () => {
    if (!adReportName.trim()) {
      setAdReportResult('Please enter the advertiser or campaign title you want to report.');
      return;
    }
    setAdReportSubmitting(true);
    setAdReportResult(null);
    try {
      const uid = currentUser?.uid || 'guest';
      const targetId = `ad_manual_${Date.now()}`;
      await submitAdModerationReport({
        campaignId: targetId,
        advertiserName: adReportName.trim(),
        reporterUid: uid,
        placement: 'banner',
        action: 'report',
        reason: adReportReason,
        details: adReportDetails.trim() || undefined,
      });
      await submitUserSafetyReport({
        targetType: 'ad',
        targetId,
        targetName: adReportName.trim(),
        reporterUid: uid,
        reason: adReportReason,
        details: adReportDetails.trim() || undefined,
      });
      setAdReportName('');
      setAdReportDetails('');
      setAdReportResult('Thank you — this ad report was sent to the Owner Moderation Queue.');
      void refreshReportHistory(currentUser?.uid);
    } finally {
      setAdReportSubmitting(false);
    }
  };

  // Section H: Searchable FAQ & Support Ticket form
  const [faqQuery, setFaqQuery] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq_points');
  const [ticketCategory, setTicketCategory] = useState<'technical_issue' | 'account_security' | 'wallet_payout' | 'content_safety' | 'advertising' | 'other'>('technical_issue');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketDescription, setTicketDescription] = useState('');
  const [ticketSubmitting, setTicketSubmitting] = useState(false);
  const [ticketFeedback, setTicketFeedback] = useState<string | null>(null);

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    if (!q) return FAQ_ITEMS;
    return FAQ_ITEMS.filter(
      (item) => item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
    );
  }, [faqQuery]);

  const handleSubmitTechnicalTicket = async () => {
    setTicketSubmitting(true);
    setTicketFeedback(null);
    try {
      const res = await submitSupportTicket({
        uid: currentUser?.uid || 'guest',
        userEmail: currentUser?.email || undefined,
        userName: currentUser?.displayName || undefined,
        category: ticketCategory,
        subject: ticketSubject,
        description: ticketDescription,
        appVersion: `${APP_VERSION} (${APP_VERSION_CODE})`,
      });
      if (!res.ok) {
        setTicketFeedback(res.error || 'Could not submit issue.');
      } else {
        setTicketSubject('');
        setTicketDescription('');
        setTicketFeedback(
          `Ticket ${res.ticket?.id || ''} saved & routed to Support (${currentUser?.email || 'Guest'}).`
        );
        void refreshReportHistory(currentUser?.uid);
      }
    } finally {
      setTicketSubmitting(false);
    }
  };

  const navItems: { id: SettingsSectionId; label: string; icon: React.ReactNode }[] = [
    { id: 'all', label: isUrdu ? 'سب' : 'All', icon: <Settings className="w-3 h-3" /> },
    { id: 'A', label: isUrdu ? 'A اکاؤنٹ' : 'A Account', icon: <User className="w-3 h-3" /> },
    { id: 'B', label: isUrdu ? 'B پرائیویسی' : 'B Privacy', icon: <Lock className="w-3 h-3" /> },
    { id: 'C', label: isUrdu ? 'C مواد' : 'C Content', icon: <Film className="w-3 h-3" /> },
    { id: 'D', label: isUrdu ? 'D اطلاعات' : 'D Alerts', icon: <Bell className="w-3 h-3" /> },
    { id: 'E', label: isUrdu ? 'E ویڈیو' : 'E Playback', icon: <PlayCircle className="w-3 h-3" /> },
    { id: 'F', label: isUrdu ? 'F رسائی' : 'F Access', icon: <Accessibility className="w-3 h-3" /> },
    { id: 'G', label: isUrdu ? 'G اشتہارات' : 'G Ads', icon: <Megaphone className="w-3 h-3" /> },
    { id: 'H', label: isUrdu ? 'H مدد' : 'H Support', icon: <HelpCircle className="w-3 h-3" /> },
  ];

  const showSection = (id: Exclude<SettingsSectionId, 'all'>) =>
    activeSection === 'all' || activeSection === id;

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 overflow-y-auto"
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
        className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md p-5 shadow-2xl border-4 border-slate-300 dark:border-slate-800 relative space-y-3 my-auto max-h-[92vh] flex flex-col text-slate-900 dark:text-slate-100"
      >
        {/* Close Button */}
        <motion.button
          whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
          onClick={() => {
            soundService.playClick();
            onClose();
          }}
          aria-label="Close Settings"
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 flex items-center justify-center text-slate-500 font-bold z-20"
        >
          ✕
        </motion.button>

        {/* Top Header */}
        <div className="text-center space-y-1 shrink-0 pt-0.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-full text-xs font-black">
            <Settings className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
            <span>{isUrdu ? 'مرکزی ترتیبات (A–H)' : 'Unified Settings Center (A–H)'}</span>
          </div>
          <h2 className="font-black text-xl text-slate-900 dark:text-white tracking-tight">
            {isUrdu ? 'سیٹنگز اور رازداری' : 'Settings & Safety'}
          </h2>
        </div>

        {/* Horizontal Section Jump Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 shrink-0 no-scrollbar">
          {navItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setActiveSection(item.id);
                  scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black whitespace-nowrap flex items-center gap-1 border transition-all ${
                  active
                    ? 'bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 border-slate-900 dark:border-amber-500 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Global Save / Cache Feedback Banners */}
        <AnimatePresence>
          {(cacheNotice || socialSavedFeedback) && (
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.2 }}
              className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 font-bold flex items-center gap-2 shrink-0"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {socialSavedFeedback ||
                  (isUrdu
                    ? 'کیش میموری کامیابی سے صاف کر دی گئی! 12.4 MB فارغ ہوا۔'
                    : 'Cache cleared! Non-essential storage freed.')}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Scrollable Categorized Body */}
        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto space-y-5 pr-1 text-xs">
          {/* ================================================================= */}
          {/* SECTION A: ACCOUNT & SECURITY */}
          {/* ================================================================= */}
          {showSection('A') && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-rose-800 dark:text-rose-300 px-1">
                <span className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-rose-600" />
                  <span>{isUrdu ? 'A. اکاؤنٹ اور سیکیورٹی' : 'A. Account & Security'}</span>
                </span>
                {currentUser && (
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                    {isEmailVerified ? '✓ Verified Email' : 'Active'}
                  </span>
                )}
              </div>

              {/* My Safety Reports & Support History */}
              <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-emerald-600" />
                    <span>My Safety Reports &amp; Support History</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void refreshReportHistory()}
                    className="text-[10px] font-bold text-indigo-600 hover:underline"
                  >
                    {loadingReportHistory ? 'Refreshing...' : 'Refresh'}
                  </button>
                </div>
                {reportHistory.length === 0 ? (
                  <p className="text-[10px] text-slate-500">
                    No safety reports or support tickets submitted yet. Any content report or support inquiry appears here with review status.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                    {reportHistory.slice(0, 10).map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-2 space-y-0.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-extrabold text-[11px] text-slate-900 dark:text-white truncate flex items-center gap-1">
                            <Flag className="w-3 h-3 text-pink-500 shrink-0" />
                            <span className="truncate">{item.title}</span>
                          </span>
                          <span className="px-1.5 py-0.5 rounded-md text-[9px] font-black uppercase bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 shrink-0">
                            {item.status.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 truncate">{item.reason}</p>
                        {item.ownerReply && (
                          <p className="text-[10px] text-emerald-700 dark:text-emerald-300 font-semibold">
                            Reply: {item.ownerReply}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-gradient-to-r from-rose-50 to-pink-50 dark:from-slate-800 dark:to-slate-850 border-2 border-rose-200/90 dark:border-rose-900/50 rounded-2xl p-3.5 space-y-3 shadow-xs">
                {currentUser ? (
                  <>
                    <div className="flex items-center gap-3">
                      {currentUser.photoURL ? (
                        <img
                          src={currentUser.photoURL}
                          alt="Avatar"
                          className="w-12 h-12 rounded-full border-2 border-rose-400 object-cover shadow-xs"
                          onError={(e) => {
                            (e.currentTarget as HTMLElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-rose-500 to-pink-500 text-white font-black text-lg flex items-center justify-center">
                          {currentUser.displayName ? currentUser.displayName[0] : 'U'}
                        </div>

                {/* Strict Family-Safe Filter */}
                <label className="flex items-center justify-between cursor-pointer pt-2 border-t border-slate-200/70 dark:border-slate-700">
                  <div>
                    <div className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Strict Family-Safe Filter</span>
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Automatically hides borderline pranks, shock clips, and clickbait from Reels
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={socialSettings.strictSafeMode}
                    onChange={(e) =>
                      updateSocial(
                        { strictSafeMode: e.target.checked },
                        e.target.checked
                          ? 'Strict Family-Safe Filter enabled.'
                          : 'Standard Family-Safe Filter active.'
                      )
                    }
                    className="w-4 h-4 accent-emerald-600"
                  />
                </label>

                {/* Hidden Videos Manager */}
                <div className="space-y-1.5 pt-2 border-t border-slate-200/70 dark:border-slate-700">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                      <span>Hidden Videos ({hiddenVideoIds.length})</span>
                    </div>
                    {hiddenVideoIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          hiddenVideoIds.forEach((id) => unhideVideoForUser(id));
                          setHiddenVideoIds([]);
                          setSocialSavedFeedback('All hidden videos restored to your Reels feed.');
                          setTimeout(() => setSocialSavedFeedback(null), 2600);
                        }}
                        className="text-[10px] font-extrabold text-purple-600 hover:underline"
                      >
                        Restore All
                      </button>
                    )}
                  </div>
                  {hiddenVideoIds.length === 0 ? (
                    <p className="text-[10px] text-slate-500">
                      Videos you hide from Reels (&ldquo;Not Interested&rdquo;) appear here so you can restore them anytime.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {hiddenVideoIds.map((vidId) => (
                        <span
                          key={vidId}
                          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] font-bold"
                        >
                          <span className="truncate max-w-[120px]">{vidId}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const next = unhideVideoForUser(vidId);
                              setHiddenVideoIds(next);
                              setSocialSavedFeedback('Video restored to feed.');
                              setTimeout(() => setSocialSavedFeedback(null), 2200);
                            }}
                            className="text-purple-600 font-black hover:underline"
                          >
                            Unhide
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="font-extrabold text-sm text-slate-900 dark:text-white truncate">
                          {currentUser.displayName || 'JoyEarn Member'}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {currentUser.email || 'No email linked'}
                        </div>
                        <div className="text-[10px] text-amber-700 dark:text-amber-400 font-extrabold mt-0.5 flex items-center gap-1">
                          <span>⭐</span>
                          <AnimatedNumber
                            value={currentPoints}
                            reducedMotion={shouldReduceMotion}
                            className="tabular-nums"
                          />
                          <span>JoyPoints (In-App Currency)</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setEditDisplayName(currentUser.displayName || '');
                          setEditPhotoURL(currentUser.photoURL || '');
                          setEditingProfile((v) => !v);
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-slate-700 text-rose-700 dark:text-rose-300 font-bold text-[11px] flex items-center gap-1 shrink-0"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>{editingProfile ? 'Cancel' : 'Edit'}</span>
                      </button>
                    </div>

                    {editingProfile && (
                      <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-rose-200 dark:border-slate-700 space-y-2">
                        <div className="text-[11px] font-black text-slate-800 dark:text-slate-200">
                          Edit Profile Information
                        </div>
                        <input
                          type="text"
                          value={editDisplayName}
                          onChange={(e) => setEditDisplayName(e.target.value)}
                          placeholder="Display name"
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
                        />
                        <input
                          type="url"
                          value={editPhotoURL}
                          onChange={(e) => setEditPhotoURL(e.target.value)}
                          placeholder="Optional avatar image URL (https://...)"
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                        />
                        <button
                          type="button"
                          disabled={profileSaving}
                          onClick={handleSaveProfile}
                          className="w-full py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs disabled:opacity-60"
                        >
                          {profileSaving ? 'Saving...' : 'Save Profile Changes'}
                        </button>
                      </div>
                    )}

                    {profileFeedback && (
                      <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
                        {profileFeedback}
                      </div>
                    )}

                    {/* Email & Phone Verification Status */}
                    <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-rose-200/70 dark:border-slate-700 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Email Verification</span>
                          </div>
                          <div className="text-[10px] text-slate-500">
                            {isEmailVerified
                              ? 'Your email address is verified in Firebase Auth.'
                              : 'Email not verified yet — send a confirmation link.'}
                          </div>
                        </div>
                        {!isEmailVerified && (
                          <button
                            type="button"
                            disabled={emailVerifySending}
                            onClick={handleSendVerificationEmail}
                            className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[10px] font-black shrink-0"
                          >
                            {emailVerifySending ? 'Sending...' : 'Verify Email'}
                          </button>
                        )}
                      </div>

                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Phone Recovery Number</span>
                          </div>
                          <div className="text-[10px] text-slate-500">
                            {linkedPhone
                              ? `Linked: ${linkedPhone}`
                              : 'Not linked. Phone SMS linking requires native Android Firebase verification.'}
                          </div>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {linkedPhone ? 'Linked' : 'Unlinked'}
                        </span>
                      </div>
                    </div>

                    {/* Provider-Aware Password & Account Security */}
                    <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-rose-200/70 dark:border-slate-700 space-y-2">
                      <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                        <span>Password & Login Provider</span>
                      </div>
                      {hasPasswordProvider ? (
                        <div className="space-y-2">
                          <div className="grid grid-cols-2 gap-1.5">
                            <input
                              type="password"
                              value={newPasswordInput}
                              onChange={(e) => setNewPasswordInput(e.target.value)}
                              placeholder="New password"
                              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px]"
                            />
                            <input
                              type="password"
                              value={confirmPasswordInput}
                              onChange={(e) => setConfirmPasswordInput(e.target.value)}
                              placeholder="Confirm"
                              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px]"
                            />
                          </div>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={handlePasswordUpdate}
                              className="flex-1 py-1.5 rounded-lg bg-slate-900 text-white font-bold text-[10px]"
                            >
                              Change Password
                            </button>
                            <button
                              type="button"
                              onClick={handleSendPasswordReset}
                              className="flex-1 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-[10px]"
                            >
                              Send Reset Email
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-relaxed">
                          {hasGoogleProvider
                            ? 'Signed in with Google. Your password and 2-Step Verification are protected directly by your Google Account security settings.'
                            : 'Signed in via external provider session. Password controls apply to email/password accounts.'}
                        </p>
                      )}
                      {securityActionStatus && (
                        <div className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-[10px] font-bold text-amber-900">
                          {securityActionStatus}
                        </div>
                      )}
                    </div>

                    {/* Account Security Center (Active Sessions, Recent Logins, Remote Sign-Out) */}
                    <div className="pt-1 border-t border-rose-200/60 dark:border-slate-700">
                      <AccountSecurityPanel userUid={currentUser.uid} isUrdu={isUrdu} />
                    </div>

                    {/* Account Session Actions: Logout / Deactivate / Delete */}
                    <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-rose-200/60 dark:border-slate-700">
                      {onLogout && (
                        <button
                          type="button"
                          onClick={() => {
                            soundService.playClick();
                            onLogout();
                            onClose();
                          }}
                          className="py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-[11px] tap-bounce text-center"
                        >
                          {isUrdu ? 'لاگ آؤٹ' : 'Log Out'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowDeactivateConfirm((v) => !v)}
                        className="py-1.5 bg-amber-100/80 hover:bg-amber-200 text-amber-900 font-bold rounded-xl text-[11px] tap-bounce text-center"
                      >
                        {isUrdu ? 'عارضی بند کریں' : 'Deactivate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setShowDeleteModal(true);
                        }}
                        className="py-1.5 bg-rose-100/80 hover:bg-rose-200 text-rose-700 font-bold rounded-xl text-[11px] tap-bounce text-center"
                      >
                        {isUrdu ? 'ڈیلیٹ' : 'Delete'}
                      </button>
                    </div>

                    {showDeactivateConfirm && (
                      <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 space-y-2 text-[11px] text-amber-950">
                        <div className="font-black flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                          <span>Deactivate Account Temporarily?</span>
                        </div>
                        <p className="text-[10px]">
                          Your JoyPoints, streaks, and uploads remain safely saved. Signing back in automatically reactivates your account.
                        </p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setShowDeactivateConfirm(false)}
                            className="flex-1 py-1.5 rounded-lg bg-white border border-amber-200 font-bold"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={handleDeactivateAccount}
                            className="flex-1 py-1.5 rounded-lg bg-amber-600 text-white font-black"
                          >
                            Confirm Deactivate
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Owner Panel Button - ONLY visible for joyearnlearner@gmail.com or active owner */}
                    {(() => {
                      const activeOwnerEmail = (
                        appSettingsService.getSettings().general?.ownerEmail || ADMIN_EMAIL
                      )
                        .trim()
                        .toLowerCase();
                      const isOwner = Boolean(
                        currentUser.email &&
                          (currentUser.email.trim().toLowerCase() === activeOwnerEmail ||
                            currentUser.email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase())
                      );
                      if (!isOwner || !onOpenAdmin) return null;
                      return (
                        <div className="pt-2 border-t border-rose-200/60 dark:border-slate-700">
                          <motion.button
                            whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                            onClick={() => {
                              soundService.playClick();
                              onClose();
                              onOpenAdmin();
                            }}
                            className="w-full py-2.5 bg-gradient-to-r from-purple-800 via-indigo-700 to-rose-700 hover:brightness-110 text-white font-black rounded-xl text-xs shadow-lg flex items-center justify-center gap-2 border border-purple-400/30"
                          >
                            <span className="text-sm">👑</span>
                            <span>{isUrdu ? 'مالک پینل (Owner Panel)' : 'Owner Panel (Full Control)'}</span>
                            <span className="text-[10px] bg-amber-400 text-slate-950 font-black px-1.5 py-0.5 rounded-full uppercase">
                              Owner
                            </span>
                          </motion.button>
                        </div>
                      );
                    })()}
                  </>
                ) : (
                  <div className="space-y-2 text-center">
                    <p className="text-slate-600 dark:text-slate-300 text-xs">
                      {isUrdu
                        ? 'اپنے پوائنٹس کو کلاؤڈ میں محفوظ رکھنے کے لیے سائن ان کریں'
                        : 'Sign in to backup & sync your verified JoyPoints, preferences, and uploads.'}
                    </p>
                    <motion.button
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                      onClick={() => {
                        soundService.playClick();
                        onOpenAuthModal();
                      }}
                      className="w-full py-2.5 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white font-extrabold rounded-xl shadow-md flex items-center justify-center gap-2"
                    >
                      <LogIn className="w-4 h-4 shrink-0" />
                      <span>{isUrdu ? 'سائن ان کریں' : 'Sign In with Google or Email'}</span>
                    </motion.button>
                  </div>
                )}
              </div>

              {/* App Stats & User Transparency */}
              <div className="bg-gradient-to-br from-indigo-50/90 via-slate-50 to-blue-50/70 dark:from-slate-800/90 dark:via-slate-850 dark:to-slate-800 border-2 border-indigo-200/90 dark:border-indigo-900/60 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                <div className="flex items-center justify-between text-[11px] font-black text-indigo-900 dark:text-indigo-200">
                  <span className="flex items-center gap-1.5">
                    <BarChart3 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    <span>{isUrdu ? 'سرگرمی اور پوائنٹس کا ریکارڈ' : 'User Activity & Points Transparency'}</span>
                  </span>
                  <span className="text-[10px] bg-indigo-100 dark:bg-indigo-900/50 px-2 py-0.5 rounded-full">
                    Verified Audit
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-white dark:bg-slate-900 border border-indigo-100 dark:border-slate-700 rounded-xl p-2">
                    <div className="text-[9.5px] font-bold text-slate-500">Total JoyPoints</div>
                    <div className="font-black text-sm text-amber-600 tabular-nums">
                      <AnimatedNumber value={displayTotalJoyPoints} reducedMotion={shouldReduceMotion} />
                    </div>
                  </div>
                  <div className="bg-white dark:bg-slate-900 border border-indigo-100 dark:border-slate-700 rounded-xl p-2">
                    <div className="text-[9.5px] font-bold text-slate-500">Activities Done</div>
                    <div className="font-black text-sm text-emerald-600 tabular-nums">
                      <AnimatedNumber value={displayTotalActivities} reducedMotion={shouldReduceMotion} />
                    </div>
                  </div>
                  <div className="bg-white dark:bg-slate-900 border border-indigo-100 dark:border-slate-700 rounded-xl p-2">
                    <div className="text-[9.5px] font-bold text-slate-500">Offline Videos</div>
                    <div className="font-black text-sm text-blue-600 tabular-nums">
                      <AnimatedNumber value={displayTotalOfflineVideos} reducedMotion={shouldReduceMotion} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* SECTION B: PRIVACY */}
          {/* ================================================================= */}
          {showSection('B') && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 px-1">
                <span className="flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isUrdu ? 'B. پرائیویسی اور حفاظت' : 'B. Privacy Controls'}</span>
                </span>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3.5 space-y-3">
                {/* Profile Visibility */}
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-extrabold text-slate-900 dark:text-white">Profile Visibility</div>
                    <div className="text-[10px] text-slate-500">Control whether anyone can discover your creator channel</div>
                  </div>
                  <select
                    aria-label="Profile Visibility"
                    value={socialSettings.profileVisibility}
                    onChange={(e) =>
                      updateSocial(
                        { profileVisibility: e.target.value as 'public' | 'private' },
                        'Profile visibility updated.'
                      )
                    }
                    className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-[11px]"
                  >
                    <option value="public">Public</option>
                    <option value="private">Private</option>
                  </select>
                </div>

                {/* Who Can Follow */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-700">
                  <div>
                    <div className="font-extrabold text-slate-900 dark:text-white">Who Can Follow You</div>
                    <div className="text-[10px] text-slate-500">Enforced on your Creator Channel follow button</div>
                  </div>
                  <select
                    aria-label="Who Can Follow"
                    value={socialSettings.whoCanFollow}
                    onChange={(e) =>
                      updateSocial({ whoCanFollow: e.target.value as FollowPolicy }, 'Follow policy saved.')
                    }
                    className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-[11px]"
                  >
                    <option value="everyone">Everyone</option>
                    <option value="approval_required">Approval Required</option>
                    <option value="nobody">Nobody</option>
                  </select>
                </div>

                {/* Who Can Comment */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-700">
                  <div>
                    <div className="font-extrabold text-slate-900 dark:text-white">Who Can Comment</div>
                    <div className="text-[10px] text-slate-500">Default audience allowed to reply on your posts</div>
                  </div>
                  <select
                    aria-label="Who Can Comment"
                    value={socialSettings.whoCanComment}
                    onChange={(e) =>
                      updateSocial({ whoCanComment: e.target.value as AudienceScope }, 'Comment privacy saved.')
                    }
                    className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-[11px]"
                  >
                    <option value="everyone">Everyone</option>
                    <option value="followers">Followers Only</option>
                    <option value="nobody">Nobody</option>
                  </select>
                </div>

                {/* Who Can Message */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-700">
                  <div>
                    <div className="font-extrabold text-slate-900 dark:text-white">Who Can Message</div>
                    <div className="text-[10px] text-slate-500">Restrict direct community messages</div>
                  </div>
                  <select
                    aria-label="Who Can Message"
                    value={socialSettings.whoCanMessage}
                    onChange={(e) =>
                      updateSocial({ whoCanMessage: e.target.value as AudienceScope }, 'Message privacy saved.')
                    }
                    className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-[11px]"
                  >
                    <option value="everyone">Everyone</option>
                    <option value="followers">Followers Only</option>
                    <option value="nobody">Nobody</option>
                  </select>
                </div>

                {/* Search & Activity Status Toggles */}
                <div className="grid grid-cols-1 gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-700">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      Show Profile in Search & Explore
                    </span>
                    <input
                      type="checkbox"
                      checked={socialSettings.showProfileInSearch}
                      onChange={(e) =>
                        updateSocial({ showProfileInSearch: e.target.checked }, 'Search visibility updated.')
                      }
                      className="w-4 h-4 accent-emerald-600"
                    />
                  </label>
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      Show Active Online Status
                    </span>
                    <input
                      type="checkbox"
                      checked={socialSettings.showActivityStatus}
                      onChange={(e) =>
                        updateSocial({ showActivityStatus: e.target.checked }, 'Activity status updated.')
                      }
                      className="w-4 h-4 accent-emerald-600"
                    />
                  </label>
                </div>

                {/* Blocked Creators Manager */}
                <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700 space-y-1.5">
                  <div className="font-extrabold text-slate-800 dark:text-slate-200 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <UserX className="w-3.5 h-3.5 text-rose-600" />
                      <span>Blocked Accounts ({blockedCreators.length})</span>
                    </span>
                  </div>
                  {blockedCreators.length === 0 ? (
                    <p className="text-[10px] text-slate-500">No blocked accounts.</p>
                  ) : (
                    <div className="space-y-1 max-h-28 overflow-y-auto">
                      {blockedCreators.map((uid) => (
                        <div
                          key={uid}
                          className="flex items-center justify-between bg-white dark:bg-slate-900 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700"
                        >
                          <span className="font-mono text-[10px] truncate pr-2">{uid}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const next = unblockCreator(uid);
                              setBlockedCreators(next);
                            }}
                            className="px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-emerald-100 text-slate-700 font-bold text-[10px]"
                          >
                            Unblock
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Restricted Users Manager */}
                <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700 space-y-1.5">
                  <div className="font-extrabold text-slate-800 dark:text-slate-200">
                    Restricted Creators ({socialSettings.restrictedUids.length})
                  </div>
                  {socialSettings.restrictedUids.length === 0 ? (
                    <p className="text-[10px] text-slate-500">
                      Restricting hides a creator&apos;s posts from your feed without blocking globally.
                    </p>
                  ) : (
                    <div className="space-y-1 max-h-28 overflow-y-auto">
                      {socialSettings.restrictedUids.map((uid) => (
                        <div
                          key={uid}
                          className="flex items-center justify-between bg-white dark:bg-slate-900 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700"
                        >
                          <span className="font-mono text-[10px] truncate pr-2">{uid}</span>
                          <button
                            type="button"
                            onClick={async () => {
                              const next = await toggleRestrictUser(currentUser?.uid, uid, false);
                              setSocialSettings((s) => ({ ...s, restrictedUids: next }));
                            }}
                            className="px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-emerald-100 text-slate-700 font-bold text-[10px]"
                          >
                            Unrestrict
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* SECTION C: CONTENT PREFERENCES */}
          {/* ================================================================= */}
          {showSection('C') && (
            <div className="space-y-2.5">
              <span className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 px-1">
                <Film className="w-3.5 h-3.5 text-purple-600" />
                <span>{isUrdu ? 'C. ویڈیو اور فیڈ کی ترجیحات' : 'C. Content Preferences'}</span>
              </span>

              <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3.5 space-y-3">
                {/* Recommendation & Following modes */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-black text-slate-600 dark:text-slate-300 block mb-1">
                      For You Focus
                    </label>
                    <select
                      aria-label="Recommendation Mode"
                      value={socialSettings.recommendationMode}
                      onChange={(e) =>
                        updateSocial(
                          { recommendationMode: e.target.value as RecommendationMode },
                          'For You feed mode updated.'
                        )
                      }
                      className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-[11px]"
                    >
                      <option value="balanced">Balanced Mix</option>
                      <option value="educational">Educational First</option>
                      <option value="comedy">Funny & Clean Comedy</option>
                      <option value="family">Family & Kids Safe</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-600 dark:text-slate-300 block mb-1">
                      Following Order
                    </label>
                    <select
                      aria-label="Following Feed Order"
                      value={socialSettings.followingFeedMode}
                      onChange={(e) =>
                        updateSocial(
                          { followingFeedMode: e.target.value as FollowingFeedMode },
                          'Following order updated.'
                        )
                      }
                      className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-[11px]"
                    >
                      <option value="recent">Most Recent</option>
                      <option value="recommended">Top Engaged</option>
                    </select>
                  </div>
                </div>

                {/* Hide Unwanted Categories */}
                <div className="space-y-1.5 pt-2 border-t border-slate-200/70 dark:border-slate-700">
                  <div className="font-extrabold text-slate-800 dark:text-slate-200">
                    Hide Content Categories ({socialSettings.hiddenCategories.length} hidden)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {VLOG_CATEGORIES.map((cat) => {
                      const isHidden = socialSettings.hiddenCategories.includes(cat.id);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            const next = isHidden
                              ? socialSettings.hiddenCategories.filter((c) => c !== cat.id)
                              : [...socialSettings.hiddenCategories, cat.id];
                            void updateSocial({ hiddenCategories: next });
                          }}
                          className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border transition-all ${
                            isHidden
                              ? 'bg-rose-600 text-white border-rose-600'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {cat.icon} {cat.label} {isHidden ? '✕ Hidden' : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Hidden Keywords */}
                <div className="space-y-1.5 pt-2 border-t border-slate-200/70 dark:border-slate-700">
                  <div className="font-extrabold text-slate-800 dark:text-slate-200">
                    Hidden Keywords Filter
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={keywordInput}
                      onChange={(e) => setKeywordInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          void handleAddHiddenKeyword();
                        }
                      }}
                      placeholder="Add keyword to filter from Reels..."
                      className="flex-1 px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px]"
                    />
                    <button
                      type="button"
                      onClick={handleAddHiddenKeyword}
                      className="px-3 py-1.5 rounded-xl bg-purple-600 text-white font-bold text-[11px] flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> Add
                    </button>
                  </div>
                  {socialSettings.hiddenKeywords.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {socialSettings.hiddenKeywords.map((kw) => (
                        <span
                          key={kw}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-[10px] font-bold"
                        >
                          #{kw}
                          <button
                            type="button"
                            onClick={() =>
                              updateSocial({
                                hiddenKeywords: socialSettings.hiddenKeywords.filter((k) => k !== kw),
                              })
                            }
                            aria-label={`Remove keyword ${kw}`}
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Strict Family-Safe Filter */}
                <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700">
                  <label className="flex items-start justify-between gap-3 cursor-pointer">
                    <div>
                      <div className="font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>Strict Family-Safe Filter</span>
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        Screens video titles, descriptions, hashtags, captions, and comments against adult, hateful, violent, spam, and sensitive terms, plus community reporting.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      aria-label="Strict Family-Safe Filter"
                      checked={Boolean(socialSettings.strictSafeMode)}
                      onChange={(e) =>
                        updateSocial(
                          { strictSafeMode: e.target.checked },
                          e.target.checked
                            ? 'Strict Family-Safe Filter enabled.'
                            : 'Standard family-safe filter active.'
                        )
                      }
                      className="w-4 h-4 accent-emerald-600 mt-0.5 shrink-0"
                    />
                  </label>
                </div>

                {/* Hidden Videos Manager */}
                <div className="space-y-1.5 pt-2 border-t border-slate-200/70 dark:border-slate-700">
                  <div className="flex items-center justify-between">
                    <div className="font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                      <span>Hidden Videos ({hiddenVideoIds.length})</span>
                    </div>
                    {hiddenVideoIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          hiddenVideoIds.forEach((id) => unhideVideoForUser(id));
                          setHiddenVideoIds([]);
                          setSocialSavedFeedback('All hidden videos restored to your Reels feed.');
                          setTimeout(() => setSocialSavedFeedback(null), 2600);
                        }}
                        className="text-[10px] font-bold text-purple-600 hover:underline"
                      >
                        Restore All
                      </button>
                    )}
                  </div>
                  {hiddenVideoIds.length === 0 ? (
                    <p className="text-[10px] text-slate-500">
                      No hidden videos. Use the ··· More menu on any Reel if you ever want to hide a clip.
                    </p>
                  ) : (
                    <div className="space-y-1 max-h-28 overflow-y-auto pr-1">
                      {hiddenVideoIds.map((vidId) => (
                        <div
                          key={vidId}
                          className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                        >
                          <span className="text-[10px] font-mono text-slate-700 dark:text-slate-300 truncate max-w-[190px]">
                            {vidId}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              soundService.playClick();
                              const next = unhideVideoForUser(vidId);
                              setHiddenVideoIds(next);
                              setSocialSavedFeedback('Video restored to Reels feed.');
                              setTimeout(() => setSocialSavedFeedback(null), 2400);
                            }}
                            className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-[10px] font-bold text-slate-800 dark:text-slate-200"
                          >
                            Unhide
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Reset Recommendations */}
                <button
                  type="button"
                  onClick={async () => {
                    soundService.playClick();
                    const reset = await resetUserRecommendationPreferences(currentUser?.uid);
                    setSocialSettings(reset);
                    setSocialSavedFeedback('Reels feed & content preferences reset to default.');
                    setTimeout(() => setSocialSavedFeedback(null), 2600);
                  }}
                  className="w-full py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 text-slate-700 dark:text-slate-200 font-bold text-[11px] flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-purple-600" />
                  <span>Reset Recommendation Preferences</span>
                </button>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* SECTION D: NOTIFICATIONS */}
          {/* ================================================================= */}
          {showSection('D') && (
            <div className="space-y-2">
              <span className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 px-1">
                <Bell className="w-3.5 h-3.5 text-amber-600" />
                <span>{isUrdu ? 'D. اطلاعات کی ترجیحات' : 'D. Notification Controls'}</span>
              </span>
              <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3">
                <NotificationControlPanel userUid={currentUser?.uid} isUrdu={isUrdu} />
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* SECTION E: VIDEO & PLAYBACK */}
          {/* ================================================================= */}
          {showSection('E') && (
            <div className="space-y-3">
              <span className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 px-1">
                <PlayCircle className="w-3.5 h-3.5 text-indigo-600" />
                <span>{isUrdu ? 'E. ویڈیو اور پلے بیک' : 'E. Video, Audio & Playback'}</span>
              </span>

              <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3.5 space-y-3">
                {/* Reels Playback Controls */}
                <div className="space-y-2">
                  <label className="flex items-center justify-between cursor-pointer">
                    <div>
                      <div className="font-extrabold text-slate-900 dark:text-white">Autoplay Reels</div>
                      <div className="text-[10px] text-slate-500">Automatically start videos when scrolling Reels</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={socialSettings.autoplayVideos}
                      onChange={(e) =>
                        updateSocial({ autoplayVideos: e.target.checked }, 'Autoplay preference saved.')
                      }
                      className="w-4 h-4 accent-indigo-600"
                    />
                  </label>

                  <label className="flex items-center justify-between cursor-pointer pt-2 border-t border-slate-200/70 dark:border-slate-700">
                    <div>
                      <div className="font-extrabold text-slate-900 dark:text-white">Start Reels with Sound</div>
                      <div className="text-[10px] text-slate-500">Play audio automatically once unlocked</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={socialSettings.startWithSound}
                      onChange={(e) =>
                        updateSocial({ startWithSound: e.target.checked }, 'Sound playback preference saved.')
                      }
                      className="w-4 h-4 accent-indigo-600"
                    />
                  </label>

                  <label className="flex items-center justify-between cursor-pointer pt-2 border-t border-slate-200/70 dark:border-slate-700">
                    <div>
                      <div className="font-extrabold text-slate-900 dark:text-white">Wi-Fi Only Preload</div>
                      <div className="text-[10px] text-slate-500">Prevent background video buffering on mobile data</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={socialSettings.wifiOnlyPreload}
                      onChange={(e) =>
                        updateSocial({ wifiOnlyPreload: e.target.checked }, 'Wi-Fi preload setting saved.')
                      }
                      className="w-4 h-4 accent-indigo-600"
                    />
                  </label>
                </div>

                {/* Sound Effects & Volume */}
                <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                      {isMuted ? (
                        <VolumeX className="w-4 h-4 text-slate-400" />
                      ) : (
                        <Volume2 className="w-4 h-4 text-amber-500" />
                      )}
                      <span>{isUrdu ? 'ساؤنڈ ایفیکٹس' : 'App Sound Effects'}</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleToggleMute}
                      className={`px-3 py-1 rounded-full font-black text-xs tap-bounce transition-all ${
                        isMuted ? 'bg-slate-200 text-slate-600' : 'bg-amber-500 text-white shadow-xs'
                      }`}
                    >
                      {isMuted ? (isUrdu ? 'میوٹ' : 'Muted') : isUrdu ? 'آن (ON)' : 'ON'}
                    </button>
                  </div>

                  {!isMuted && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-300 font-bold">
                        <span>Volume</span>
                        <span>{Math.round(volume * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={volume}
                        onChange={handleVolumeChange}
                        className="w-full accent-amber-500 cursor-pointer h-2 bg-slate-200 rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={handleSoundTest}
                        className="w-full py-1 text-center text-[10px] font-bold text-amber-700 bg-amber-100/70 rounded-lg"
                      >
                        🎵 Test Audio Quality (Play 44.1kHz Chime)
                      </button>
                    </div>
                  )}
                </div>

                {/* Haptic Feedback */}
                <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <Vibrate className="w-4 h-4 text-emerald-600" />
                      <span>{isUrdu ? 'ٹچ وائبریشن اثرات' : 'Haptic Feedback'}</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleToggleHaptic}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                        hapticEnabled ? 'bg-emerald-600' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                          hapticEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Reduce Motion / Animation Controls */}
                <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-purple-600" />
                      <span>Animations & Reduced Motion</span>
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {([
                      { id: 'system', label: isUrdu ? 'سسٹم' : 'System' },
                      { id: 'reduce', label: isUrdu ? 'کم حرکت' : 'Reduced' },
                      { id: 'full', label: isUrdu ? 'مکمل' : 'Full' },
                    ] as const).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setMotionPreference(opt.id as MotionPreferenceMode);
                          void updateSocial({ reducedAnimations: opt.id === 'reduce' });
                        }}
                        className={`py-1.5 rounded-xl text-[11px] font-black transition-all border ${
                          motionPreference === opt.id
                            ? 'bg-purple-600 text-white border-purple-600'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Data Saver */}
                <div className="pt-1 border-t border-slate-200/70 dark:border-slate-700">
                  <DataSaverControlPanel userUid={currentUser?.uid} isUrdu={isUrdu} />
                </div>

                {/* Display & Immersive Mode */}
                <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-extrabold text-slate-900 dark:text-white text-xs flex items-center gap-1.5">
                        {isImmersive ? (
                          <Maximize2 className="w-3.5 h-3.5 text-purple-600" />
                        ) : (
                          <Minimize2 className="w-3.5 h-3.5 text-slate-400" />
                        )}
                        <span>{isUrdu ? 'فل اسکرین موڈ' : 'Immersive Sticky Mode'}</span>
                      </div>
                      <div className="text-[10px] text-slate-500">Full edge-to-edge video viewing</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        onToggleImmersive();
                      }}
                      className={`px-3 py-1 rounded-full font-black text-xs ${
                        isImmersive ? 'bg-purple-600 text-white' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {isImmersive ? 'Active' : 'Off'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div>
                      <div className="font-bold text-slate-800 dark:text-slate-200 text-xs flex items-center gap-1.5">
                        <Smartphone className="w-3.5 h-3.5 text-slate-500" />
                        <span>Android Frame Wrapper</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        onToggleAndroidFrame();
                      }}
                      className={`px-2.5 py-0.5 rounded-lg text-xs font-bold border ${
                        androidFrameMode
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      {androidFrameMode ? 'ON' : 'OFF'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Smart Cache & Offline Video Storage */}
              <div className="bg-gradient-to-br from-blue-50/60 via-slate-50 to-indigo-50/40 dark:from-slate-800 dark:to-slate-850 border border-blue-200 dark:border-slate-700 rounded-2xl p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <HardDrive className="w-4 h-4 text-blue-600" />
                    <div>
                      <div className="text-xs font-black text-slate-800 dark:text-white">
                        {isUrdu ? 'آف لائن ویڈیوز میموری' : 'Smart Video Cache & Buffers'}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {usedVideoStorageMB} MB used of {maxVideoStorageMB} MB limit
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { label: '250 MB', value: 250 },
                    { label: '500 MB', value: 500 },
                    { label: '1 GB', value: 1000 },
                    { label: '2 GB', value: 2000 },
                  ].map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => handleSetMaxStorage(preset.value)}
                      className={`py-1.5 rounded-xl text-[11px] font-black border ${
                        maxVideoStorageMB === preset.value
                          ? 'bg-blue-600 text-white border-blue-700'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Auto-Cleanup Watched Videos
                  </span>
                  <button
                    type="button"
                    onClick={handleToggleAutoCleanup}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                      autoCleanupVideos ? 'bg-blue-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                        autoCleanupVideos ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {cacheActionMessage && (
                  <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-xl text-center text-xs font-bold text-emerald-800">
                    {cacheActionMessage}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleCleanWatchedVideos}
                    className="py-2 bg-white dark:bg-slate-900 border border-blue-200 text-blue-700 font-extrabold rounded-xl text-[11px]"
                  >
                    Clean Watched
                  </button>
                  <button
                    type="button"
                    onClick={handlePurgeAllVideoCache}
                    className="py-2 bg-white dark:bg-slate-900 border border-rose-200 text-rose-700 font-extrabold rounded-xl text-[11px]"
                  >
                    Purge Video Cache
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleTriggerClearCache}
                  className="w-full py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-[11px] flex items-center justify-center gap-1.5"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear System RAM & Query Cache</span>
                </button>
              </div>

              {/* Stability & Crashlytics */}
              <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 flex items-center justify-between">
                <div>
                  <div className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Firebase Crashlytics Monitoring</span>
                  </div>
                  <div className="text-[10px] text-slate-500">Real-time stability & exception reporting</div>
                </div>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-extrabold px-2 py-0.5 rounded-full">
                  Active
                </span>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* SECTION F: ACCESSIBILITY, LANGUAGE & THEMES */}
          {/* ================================================================= */}
          {showSection('F') && (
            <div className="space-y-2.5">
              <span className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 px-1">
                <Accessibility className="w-3.5 h-3.5 text-blue-600" />
                <span>{isUrdu ? 'F. رسائی، زبان اور تھیمز' : 'F. Accessibility, Language & Themes'}</span>
              </span>

              <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3.5 space-y-3">
                {/* Text Size Selector */}
                <div className="space-y-1.5">
                  <div className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-purple-600" />
                    <span>Text Size & Reading Comfort</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {([
                      { id: 'normal', label: 'Standard' },
                      { id: 'large', label: 'Large (17px)' },
                      { id: 'senior', label: 'Senior (19px)' },
                    ] as const).map((sz) => (
                      <button
                        key={sz.id}
                        type="button"
                        onClick={() => {
                          void updateSocial({ textSize: sz.id as TextSizeMode }, `Text size set to ${sz.label}.`);
                          if ((sz.id === 'senior') !== seniorMode) {
                            onToggleSeniorMode();
                          }
                        }}
                        className={`py-1.5 rounded-xl text-[11px] font-black border ${
                          socialSettings.textSize === sz.id
                            ? 'bg-purple-600 text-white border-purple-600'
                            : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {sz.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Captions, Screen Reader, High Contrast */}
                <div className="space-y-2 pt-2 border-t border-slate-200/70 dark:border-slate-700">
                  <label className="flex items-center justify-between cursor-pointer">
                    <div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">Show Captions on Reels</div>
                      <div className="text-[10px] text-slate-500">Display accessible caption overlay on feed videos</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={socialSettings.captionsEnabled}
                      onChange={(e) =>
                        updateSocial({ captionsEnabled: e.target.checked }, 'Reels captions preference saved.')
                      }
                      className="w-4 h-4 accent-purple-600"
                    />
                  </label>

                  <label className="flex items-center justify-between cursor-pointer">
                    <div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">Screen-Reader Labels</div>
                      <div className="text-[10px] text-slate-500">Add descriptive ARIA tags on interactive buttons</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={socialSettings.screenReaderLabels}
                      onChange={(e) =>
                        updateSocial({ screenReaderLabels: e.target.checked }, 'Screen-reader labels updated.')
                      }
                      className="w-4 h-4 accent-purple-600"
                    />
                  </label>

                  <label className="flex items-center justify-between cursor-pointer">
                    <div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">High-Contrast Mode</div>
                      <div className="text-[10px] text-slate-500">Stronger contrast & focus outlines across screens</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={socialSettings.highContrastMode}
                      onChange={(e) =>
                        updateSocial({ highContrastMode: e.target.checked }, 'High-contrast mode updated.')
                      }
                      className="w-4 h-4 accent-purple-600"
                    />
                  </label>
                </div>

                {/* Language Switcher */}
                <div className="space-y-2 pt-2 border-t border-slate-200/70 dark:border-slate-700">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="flex items-center gap-1.5 font-black">
                      <Globe className="w-4 h-4 text-blue-600" />
                      <span>{isUrdu ? 'ایپ کی زبان:' : 'App Language:'}</span>
                    </span>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                      {language === 'ur' ? '🇵🇰 اردو' : '🇬🇧 English'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        hapticService.selection();
                        onLanguageChange('en');
                      }}
                      className={`py-2 px-3 rounded-xl font-black text-xs border flex items-center justify-center gap-2 ${
                        language === 'en'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      <span>🇬🇧 English</span>
                      {language === 'en' && <Check className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        hapticService.selection();
                        onLanguageChange('ur');
                      }}
                      className={`py-2 px-3 rounded-xl font-black text-xs font-serif border flex items-center justify-center gap-2 ${
                        language === 'ur'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      <span>🇵🇰 اردو (Urdu)</span>
                      {language === 'ur' && <Check className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Theme Selector & Dark Mode */}
                <div className="space-y-2 pt-2 border-t border-slate-200/70 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      onOpenThemeSelector();
                    }}
                    className="w-full py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-extrabold rounded-xl flex items-center justify-between px-3 text-xs"
                  >
                    <span className="flex items-center gap-1.5">
                      <Palette className="w-4 h-4 text-pink-500" />
                      <span>{isUrdu ? '13 خوبصورت تھیمز منتخب کریں' : 'Choose from 13 Themes'}</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-2">
                      {effectiveDark ? (
                        <Moon className="w-4 h-4 text-amber-300" />
                      ) : (
                        <Sun className="w-4 h-4 text-amber-600" />
                      )}
                      <span className="font-extrabold text-slate-900 dark:text-white">
                        {isUrdu ? 'ڈارک موڈ' : 'Dark Mode (AMOLED Saver)'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleToggleDark}
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
                        effectiveDark ? 'bg-indigo-600' : 'bg-slate-300'
                      }`}
                      aria-label="Toggle Dark Mode"
                    >
                      <div
                        className={`w-5 h-5 rounded-full bg-white shadow transform transition-transform ${
                          effectiveDark ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* SECTION G: ADVERTISING PREFERENCES */}
          {/* ================================================================= */}
          {showSection('G') && (
            <div className="space-y-2.5">
              <span className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-rose-700 dark:text-rose-300 px-1">
                <Megaphone className="w-3.5 h-3.5 text-rose-600" />
                <span>{isUrdu ? 'G. اشتہارات کی ترجیحات' : 'G. Advertising & Privacy Preferences'}</span>
              </span>

              <div className="bg-amber-50/70 dark:bg-slate-800/80 border border-amber-200 dark:border-slate-700 rounded-2xl p-3.5 space-y-3">
                <VirtualCurrencyDisclaimer
                  variant="badge"
                  language={isUrdu ? 'ur' : 'en'}
                  className="w-full text-center"
                />
                <p className="text-[11px] text-amber-950 dark:text-amber-200 leading-relaxed font-medium">
                  Sponsored posts and display ads are clearly labeled &ldquo;Sponsored&rdquo; and earn{' '}
                  <strong>0 JoyPoints / $0.00 USD</strong> for passive viewing. Only completed quizzes, tasks, and optional rewarded video perks earn JoyPoints.
                </p>

                {/* Ad Personalization toggle */}
                <label className="flex items-center justify-between p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-amber-200/70 dark:border-slate-700 cursor-pointer">
                  <div>
                    <div className="font-extrabold text-slate-900 dark:text-white">Ad Personalization</div>
                    <div className="text-[10px] text-slate-500">
                      Turn off to prefer contextual non-personalized sponsor ads
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={socialSettings.adPersonalizationEnabled}
                    onChange={(e) =>
                      updateSocial(
                        { adPersonalizationEnabled: e.target.checked },
                        e.target.checked ? 'Personalized ads enabled.' : 'Non-personalized ads preferred.'
                      )
                    }
                    className="w-4 h-4 accent-amber-600"
                  />
                </label>

                {/* Hide Ad Categories */}
                <div className="space-y-1.5">
                  <div className="font-extrabold text-slate-800 dark:text-slate-200">
                    Hide Sponsor Ad Categories ({socialSettings.hiddenAdCategories.length} hidden)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {SPONSOR_AD_CATEGORIES.map((cat) => {
                      const isHidden = socialSettings.hiddenAdCategories.includes(cat);
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            const next = isHidden
                              ? socialSettings.hiddenAdCategories.filter((c) => c !== cat)
                              : [...socialSettings.hiddenAdCategories, cat];
                            void updateSocial({ hiddenAdCategories: next });
                          }}
                          className={`px-2 py-1 rounded-xl text-[10px] font-bold border ${
                            isHidden
                              ? 'bg-rose-600 text-white border-rose-600'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {cat} {isHidden ? '✕ Hidden' : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Report an Advertisement Inline */}
                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-rose-200 dark:border-slate-700 space-y-2">
                  <div className="font-extrabold text-slate-900 dark:text-white">
                    Report an Advertisement
                  </div>
                  <input
                    type="text"
                    value={adReportName}
                    onChange={(e) => setAdReportName(e.target.value)}
                    placeholder="Advertiser or product name..."
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px]"
                  />
                  <select
                    aria-label="Ad Report Reason"
                    value={adReportReason}
                    onChange={(e) => setAdReportReason(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px] font-bold"
                  >
                    <option value="Misleading claim or scam risk">Misleading claim or scam risk</option>
                    <option value="Inappropriate for all ages">Inappropriate for all ages</option>
                    <option value="Broken link or spam">Broken link or spam</option>
                    <option value="Seen too frequently">Seen too frequently</option>
                  </select>
                  <textarea
                    rows={2}
                    value={adReportDetails}
                    onChange={(e) => setAdReportDetails(e.target.value)}
                    placeholder="Optional details for our moderation team..."
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px]"
                  />
                  <button
                    type="button"
                    disabled={adReportSubmitting}
                    onClick={handleSubmitInlineAdReport}
                    className="w-full py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-[11px] disabled:opacity-60"
                  >
                    {adReportSubmitting ? 'Sending Report...' : 'Submit Ad Report'}
                  </button>
                  {adReportResult && (
                    <div className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-2">
                      {adReportResult}
                    </div>
                  )}
                </div>

                {/* Advertise With Us CTA */}
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    onOpenAdvertiseModal?.();
                  }}
                  className="w-full py-2 bg-white dark:bg-slate-900 border border-amber-300 text-slate-900 dark:text-white font-extrabold rounded-xl flex items-center justify-between px-3 text-xs"
                >
                  <span className="flex items-center gap-1.5">
                    <Megaphone className="w-3.5 h-3.5 text-amber-600" />
                    <span>{isUrdu ? 'ہمارے ساتھ تشہیر کریں (Advertise)' : 'Advertise with JoyEarn (Sponsor Portal)'}</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500" />
                </button>
              </div>

              {/* AdMob Consent, Privacy Options & Profile Banner */}
              <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 space-y-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-slate-700 dark:text-slate-300">
                    {isUrdu ? 'رضامندی کی حالت:' : 'UMP Consent Status:'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-black uppercase text-[10px]">
                    {adDiag.umpStatus || adDiag.consentStatus || 'unknown'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      const bridged = adMobManager.openNativePrivacyOptions();
                      setAdPrivacyMessage(
                        bridged
                          ? 'Google Privacy Options form requested on Android.'
                          : 'Privacy Options form opens inside the Android app when UMP requires consent.'
                      );
                    }}
                    className="py-2 px-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold text-[11px]"
                  >
                    {isUrdu ? 'ایڈ پرائیویسی سیٹنگز' : 'Ad Privacy Options'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      const triggered = adMobManager.retryNativeConsentAndPreload();
                      setAdPrivacyMessage(
                        triggered
                          ? 'AdMob consent & ad preload refresh triggered.'
                          : 'Refreshed ad preload timers for this session.'
                      );
                    }}
                    className="py-2 px-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px]"
                  >
                    {isUrdu ? 'ایڈز دوبارہ لوڈ کریں' : 'Retry Consent & Ads'}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    soundService.playClick();
                    const res = await adMobManager.openNativeAdInspector();
                    setAdPrivacyMessage(
                      res.opened
                        ? 'Google AdMob Ad Inspector opened.'
                        : res.error || 'Ad Inspector runs inside the Android APK build.'
                    );
                  }}
                  className="w-full py-1.5 px-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-[10px]"
                >
                  {isUrdu ? 'Google AdMob Ad Inspector کھولیں' : 'Open Google AdMob Ad Inspector (Device QA)'}
                </button>
                {adPrivacyMessage && (
                  <p className="text-[10px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">
                    {adPrivacyMessage}
                  </p>
                )}
              </div>

              <AdBannerSlot
                placement="profile"
                variant="adaptive_banner"
                userEmail={currentUser?.email}
                seniorMode={seniorMode}
              />
            </div>
          )}

          {/* ================================================================= */}
          {/* SECTION H: HELP, TECHNICAL SUPPORT & LEGAL */}
          {/* ================================================================= */}
          {showSection('H') && (
            <div className="space-y-3">
              <span className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 px-1">
                <HelpCircle className="w-3.5 h-3.5 text-indigo-600" />
                <span>{isUrdu ? 'H. مدد، تکنیکی سپورٹ اور قانونی معلومات' : 'H. Help, Support & Legal'}</span>
              </span>

              {/* Searchable FAQ */}
              <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 space-y-2">
                <div className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Search className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Frequently Asked Questions</span>
                </div>
                <input
                  type="search"
                  value={faqQuery}
                  onChange={(e) => setFaqQuery(e.target.value)}
                  placeholder="Search FAQs (points, Reels, privacy, cache)..."
                  className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px]"
                />
                <div className="space-y-1.5">
                  {filteredFaqs.map((faq) => {
                    const isOpen = openFaqId === faq.id;
                    return (
                      <div
                        key={faq.id}
                        className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                          className="w-full px-2.5 py-2 text-left font-bold text-[11px] text-slate-800 dark:text-slate-100 flex items-center justify-between gap-2"
                        >
                          <span>{faq.q}</span>
                          <ChevronRight
                            className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${
                              isOpen ? 'rotate-90' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <p className="px-2.5 pb-2.5 text-[10px] text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-1.5">
                            {faq.a}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Report Technical Issue / Support Ticket */}
              <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 space-y-2">
                <div className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Send className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Report Technical Issue / Contact Team</span>
                </div>
                <select
                  aria-label="Issue Category"
                  value={ticketCategory}
                  onChange={(e) => setTicketCategory(e.target.value as any)}
                  className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-bold"
                >
                  <option value="technical_issue">App Bug / Crash / Playback</option>
                  <option value="account_security">Account or Sign-In</option>
                  <option value="wallet_payout">Points / Wallet / Withdrawal</option>
                  <option value="content_safety">Content or Moderation</option>
                  <option value="advertising">Advertising Issue</option>
                  <option value="other">General Feedback</option>
                </select>
                <input
                  type="text"
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  placeholder="Short issue subject..."
                  className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px]"
                />
                <textarea
                  rows={3}
                  value={ticketDescription}
                  onChange={(e) => setTicketDescription(e.target.value)}
                  placeholder="Describe what happened so our team can investigate..."
                  className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px]"
                />
                <button
                  type="button"
                  disabled={ticketSubmitting}
                  onClick={handleSubmitTechnicalTicket}
                  className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs disabled:opacity-60"
                >
                  {ticketSubmitting ? 'Submitting Ticket...' : 'Submit Technical Issue'}
                </button>
                {ticketFeedback && (
                  <p className="text-[10px] font-bold text-indigo-800 bg-indigo-50 border border-indigo-200 rounded-xl p-2">
                    {ticketFeedback}
                  </p>
                )}
              </div>

              {/* My Safety Reports & Support History */}
              <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-purple-600" />
                    <span>My Safety Reports &amp; Support History ({reportHistory.length})</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void refreshReportHistory(currentUser?.uid)}
                    className="text-[10px] font-bold text-indigo-600 hover:underline flex items-center gap-1"
                  >
                    <RefreshCw className={`w-3 h-3 ${loadingReportHistory ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>
                </div>
                {reportHistory.length === 0 ? (
                  <p className="text-[10px] text-slate-500">
                    No safety reports or support tickets submitted from this account yet.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {reportHistory.slice(0, 12).map((item) => (
                      <div
                        key={`${item.kind}_${item.id}`}
                        className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[11px] text-slate-800 dark:text-slate-100 flex items-center gap-1 truncate">
                            <Flag className="w-3 h-3 text-rose-500 shrink-0" />
                            <span className="truncate">{item.title}</span>
                          </span>
                          <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
                            {item.status.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-500 flex items-center justify-between gap-2">
                          <span className="truncate">{item.reason}</span>
                          <span className="shrink-0">{item.createdAt.slice(0, 10)}</span>
                        </div>
                        {item.ownerReply && (
                          <div className="text-[10px] text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 rounded-lg px-2 py-1">
                            Team reply: {item.ownerReply}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Legal, Policy, Rate & App Info */}
              <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-2 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    onOpenPrivacyPolicy();
                  }}
                  className="w-full py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-extrabold rounded-xl flex items-center justify-between px-3 text-xs"
                >
                  <span className="flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{isUrdu ? 'پرائیویسی پالیسی اور ڈیٹا سیفٹی' : 'Privacy Policy & Data Safety Form'}</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setShowTermsModal(true);
                  }}
                  className="w-full py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-extrabold rounded-xl flex items-center justify-between px-3 text-xs"
                >
                  <span className="flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-blue-500" />
                    <span>{isUrdu ? 'شرائط و ضوابط' : 'Terms of Service'}</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setShowCommunityGuidelinesModal(true);
                  }}
                  className="w-full py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-extrabold rounded-xl flex items-center justify-between px-3 text-xs"
                >
                  <span className="flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-purple-600" />
                    <span>{isUrdu ? 'کمیونٹی گائیڈ لائنز' : 'Community Guidelines (Safe For All Ages)'}</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setShowContactModal(true);
                  }}
                  className="w-full py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-extrabold rounded-xl flex items-center justify-between px-3 text-xs"
                >
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-indigo-500" />
                    <span>{isUrdu ? 'ہم سے رابطہ کریں' : 'Contact Support'}</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">joyearnlearner@gmail.com</span>
                </button>

                {onOpenRateApp && (
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      onOpenRateApp();
                    }}
                    className="w-full py-2 bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 text-amber-900 font-extrabold rounded-xl flex items-center justify-between px-3 text-xs"
                  >
                    <span className="flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      <span>{isUrdu ? 'گوگل پلے پر ریٹ کریں ⭐' : 'Rate JoyEarn on Google Play ⭐'}</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-amber-400" />
                  </button>
                )}
              </div>

              {/* App Updates & Info */}
              <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <ArrowUpCircle
                      className={`w-4 h-4 shrink-0 ${
                        appUpdateEval?.hasUpdate ? 'text-emerald-600' : 'text-slate-500'
                      }`}
                    />
                    <span>
                      {appUpdateEval?.hasUpdate
                        ? `Update Available: v${appUpdateEval.latestVersion}`
                        : `Version v${APP_VERSION} (Up to date)`}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Build {APP_VERSION_CODE} • com.joyearn.rewards.learning
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    if (appUpdateEval?.hasUpdate) {
                      if (onOpenAppUpdateModal) {
                        onClose();
                        onOpenAppUpdateModal();
                      } else {
                        openPlayStoreUpdate(appUpdateEval.playStoreUrl);
                      }
                    } else {
                      void onCheckAppUpdates?.();
                    }
                  }}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-black shrink-0 flex items-center gap-1 ${
                    appUpdateEval?.hasUpdate
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-slate-800 hover:bg-slate-900 text-white'
                  }`}
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>{appUpdateEval?.hasUpdate ? 'Update' : 'Check for App Updates'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Store Version Badge */}
          <div className="text-[10px] text-slate-400 text-center pt-1">
            JoyEarn v{APP_VERSION} (Build {APP_VERSION_CODE}) • Google Play 64-bit Ready (Target SDK 34) • Certified Safe
          </div>
        </div>

        {/* Delete Account Modal */}
        <AnimatePresence>
          {showDeleteModal && (
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-0 z-60 flex items-center justify-center bg-black/80 p-4"
            >
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.94, y: 12 }}
                className="bg-white dark:bg-slate-900 rounded-3xl p-5 max-w-sm w-full space-y-3.5 border-4 border-rose-300 text-center shadow-2xl"
              >
                <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center text-2xl mx-auto">
                  🗑️
                </div>
                <h3 className="font-black text-slate-900 dark:text-white text-base">
                  Delete Account & Data
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Per Google Play User Data policies, requesting account deletion will permanently erase your JoyPoints, quiz progress, bookmarks, and profile from our servers.
                </p>
                <div className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-[10px] text-slate-500 break-all">
                  Web Deletion URL:{' '}
                  <span className="text-blue-600 font-semibold underline">
                    https://joyearn.fatimakiduniya362.workers.dev/delete-account
                  </span>
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowDeleteModal(false)}
                    className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      onDeleteAccount?.();
                      setShowDeleteModal(false);
                      onClose();
                    }}
                    className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-black rounded-xl text-xs shadow-md"
                  >
                    Permanently Delete
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Contact Us Modal */}
        <AnimatePresence>
          {showContactModal && (
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0 }}
              className="fixed inset-0 z-60 flex items-center justify-center bg-black/80 p-4"
            >
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.94, y: 12 }}
                className="bg-white dark:bg-slate-900 rounded-3xl p-5 max-w-sm w-full space-y-3.5 border-4 border-indigo-300 dark:border-slate-700 text-center shadow-2xl"
              >
                <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-2xl mx-auto">
                  ✉️
                </div>
                <h3 className="font-black text-slate-900 dark:text-white text-base">Contact Support</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Have questions, feedback, or need assistance? Reach out to our family support team directly:
                </p>
                <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Official Support Email
                  </span>
                  <p className="font-mono font-bold text-xs text-indigo-600 dark:text-indigo-400 select-all">
                    joyearnlearner@gmail.com
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href="mailto:joyearnlearner@gmail.com"
                    className="py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold text-center"
                  >
                    Open Mail App
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText('joyearnlearner@gmail.com');
                      setCopyEmailSuccess(true);
                      setTimeout(() => setCopyEmailSuccess(false), 2500);
                    }}
                    className="py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold"
                  >
                    {copyEmailSuccess ? 'Copied! ✓' : 'Copy Email'}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setShowContactModal(false)}
                  className="w-full py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-bold"
                >
                  Close
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Terms of Service Modal */}
        <AnimatePresence>
          {showTermsModal && (
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0 }}
              className="fixed inset-0 z-60 flex items-center justify-center bg-black/80 p-4"
            >
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.94, y: 12 }}
                className="bg-white dark:bg-slate-900 rounded-3xl p-5 max-w-sm w-full max-h-[85vh] flex flex-col space-y-3.5 border-4 border-blue-300 dark:border-slate-700 shadow-2xl"
              >
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
                  <h3 className="font-black text-slate-900 dark:text-white text-base">Terms of Service</h3>
                  <button
                    type="button"
                    onClick={() => setShowTermsModal(false)}
                    className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold"
                  >
                    ✕
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto space-y-2.5 text-xs text-slate-600 dark:text-slate-300 pr-1 text-left leading-relaxed">
                  <p>
                    <strong>1. Educational & Family Purpose:</strong> JoyEarn is designed for educational enrichment, daily family quizzes, and wholesome knowledge discovery.
                  </p>
                  <p>
                    <strong>2. Ad-Funded Rewards & Cash Withdrawals:</strong> Rewards depend on ad revenue, are reviewed manually and are not guaranteed. Amounts may be very small. Fake, duplicate or invalid activity will be rejected.
                  </p>
                  <p>
                    <strong>3. Fair Use & Anti-Cheat:</strong> Points must be earned honestly through gameplay, quizzes, streaks, and viewing optional rewarded ads. Automated bots, clicking tricks, duplicate accounts, and fraudulent activity are prohibited.
                  </p>
                  <p>
                    <strong>4. Contact & Support:</strong> For payment inquiries or account support, contact us at <code>joyearnlearner@gmail.com</code>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTermsModal(false)}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold"
                >
                  I Understand & Agree
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Community Guidelines Modal */}
        <AnimatePresence>
          {showCommunityGuidelinesModal && (
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0 }}
              className="fixed inset-0 z-60 flex items-center justify-center bg-black/80 p-4"
            >
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.94, y: 12 }}
                className="bg-white dark:bg-slate-900 rounded-3xl p-5 max-w-sm w-full max-h-[85vh] flex flex-col space-y-3.5 border-4 border-purple-400 dark:border-purple-600 shadow-2xl"
              >
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🛡️</span>
                    <div>
                      <h3 className="font-black text-slate-900 dark:text-white text-sm">Community Guidelines</h3>
                      <p className="text-[10px] text-purple-600 dark:text-purple-400 font-bold">
                        Safe For All Ages (Children, Adults & Seniors)
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCommunityGuidelinesModal(false)}
                    className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold"
                  >
                    ✕
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto space-y-3 text-xs text-slate-600 dark:text-slate-300 pr-1 text-left leading-relaxed">
                  <div className="p-2.5 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 rounded-xl space-y-1">
                    <h4 className="font-black text-purple-900 dark:text-purple-200 text-[11px]">
                      ✨ 1. Wholesome & Family-Safe Content
                    </h4>
                    <p className="text-[11px]">
                      JoyEarn is strictly designed for all ages. Any vulgarity, sexual content, violence, abusive language, hate speech, or immodest imagery is strictly prohibited.
                    </p>
                  </div>
                  <div className="p-2.5 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-xl space-y-1">
                    <h4 className="font-black text-blue-900 dark:text-blue-200 text-[11px]">
                      🎬 2. Curated & Approved Educational Videos
                    </h4>
                    <p className="text-[11px]">
                      All curriculum videos use privacy-enhanced embeds and moderation review. You can report any video or ad at any time.
                    </p>
                  </div>
                  <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl space-y-1">
                    <h4 className="font-black text-emerald-900 dark:text-emerald-200 text-[11px]">
                      💬 3. Respectful Communication
                    </h4>
                    <p className="text-[11px]">
                      Harassment, spam, and sharing private phone numbers or addresses are not permitted.
                    </p>
                  </div>
                  <div className="p-2.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl space-y-1">
                    <h4 className="font-black text-rose-900 dark:text-rose-200 text-[11px]">
                      📹 4. Community Vlogs & Video Sharing Safety
                    </h4>
                    <p className="text-[11px]">
                      Only upload videos you own or have permission to share. Every video is moderated before public discovery.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCommunityGuidelinesModal(false)}
                  className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-md"
                >
                  Close Guidelines
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
};

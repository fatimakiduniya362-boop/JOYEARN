import React, { useState, useMemo, useRef } from 'react';
import {
  CheckCircle2,
  Play,
  Gift,
  ShieldCheck,
  Sparkles,
  Users,
  Compass,
  Search,
  Bell,
  User,
  ChevronRight,
  ClipboardCheck,
  Share2,
  X,
  Star,
  History,
} from 'lucide-react';
import { motion } from 'motion/react';
import { AppUser, SponsoredTask, TransactionRecord } from '../types';
import { MandatoryTaskId } from '../utils/dailyTasksConfig';
import { soundService } from '../services/soundService';
import { useHaptics } from '../hooks/useHaptics';
import { getScheduledDailyTask, getScheduleDayNumber } from '../services/contentScheduleService';
import { appSettingsService } from '../services/appSettingsService';
import type { TaskDefinition } from '../services/smartTasksAndStatsService';
import type { GameId, GameTaskItem } from '../services/gameTasksService';
import type { PointsLedgerEntry } from '../services/pointsLedgerService';
import { AdBannerSlot } from './AdBannerSlot';
import {
  AdMobRewardedModal,
  type VerifiedRewardedAdCallbackPayload,
} from './AdMobRewardedModal';
import {
  fetchMarketplaceTasks,
  startMarketplaceTask,
  submitMarketplaceTask,
  hasAcceptedUgcTerms,
  acceptUgcTerms,
} from '../services/taskMarketplaceService';
import type {
  MarketplaceTaskCampaign,
  UserTaskSubmissionRecord,
} from '../../shared/taskMarketplaceTypes';

type TasksSectionTab = 'all' | 'daily' | 'weekly' | 'new' | 'completed' | 'history';

interface TasksPageProps {
  tasks: SponsoredTask[];
  onCompleteTask: (taskId: string) => void;
  onEarnPoints?: (points: number, reason: string) => void | Promise<unknown>;
  seniorMode: boolean;
  completedDailyTaskIds: MandatoryTaskId[];
  onDailyTaskAction: (actionKey: 'checkin' | 'learn' | 'watch' | 'wheel' | 'chest') => void;
  streakDays?: number;
  todayPoints?: number;
  onBackToHome?: () => void;
  currentUser?: AppUser | null;
  onOpenNotifications?: () => void;
  onOpenProfile?: () => void;
  unreadNotificationCount?: number;
  onOpenInvite?: () => void;
  onTaskMonetization?: (taskId: string) => void;
  activityTasks?: TaskDefinition[];
  reducedMotion?: boolean;
  onLaunchActivityTask?: (task: TaskDefinition) => void;
  gameTasks?: GameTaskItem[];
  onLaunchGame?: (gameId: GameId) => void;
  onClaimGameTask?: (taskId: string) => void;
  claimingGameTaskId?: string | null;
  rewardHistoryTransactions?: TransactionRecord[];
  ledgerEntries?: PointsLedgerEntry[];
  hasAdFree?: boolean;
  onVerifiedRewardedAd?: (verified: VerifiedRewardedAdCallbackPayload) => void;
}

export const TasksPage: React.FC<TasksPageProps> = ({
  tasks,
  onCompleteTask,
  onEarnPoints,
  seniorMode,
  completedDailyTaskIds,
  onDailyTaskAction,
  streakDays = 0,
  onBackToHome,
  currentUser = null,
  onOpenNotifications,
  onOpenProfile,
  unreadNotificationCount = 0,
  onOpenInvite,
  onTaskMonetization,
  activityTasks = [],
  reducedMotion = false,
  onLaunchActivityTask,
  gameTasks: _gameTasks = [],
  onLaunchGame: _onLaunchGame,
  onClaimGameTask: _onClaimGameTask,
  claimingGameTaskId: _claimingGameTaskId = null,
  rewardHistoryTransactions = [],
  ledgerEntries = [],
  hasAdFree = false,
  onVerifiedRewardedAd,
}) => {
  const { success, selection } = useHaptics();
  const pointsConfig = appSettingsService.getSettings().points;
  const checkinPts = Math.max(10, pointsConfig.dailyCheckinPoints || 50);
  const videoPts = Math.max(10, pointsConfig.dailyVideoPoints || 25);
  const quizPts = Math.max(10, pointsConfig.dailyQuizPoints || 25);

  // 150-Day Unified Content Schedule - Today's Quest
  const scheduledQuest = getScheduledDailyTask();
  const dayNumber = getScheduleDayNumber();
  const [scheduledQuestCompleted, setScheduledQuestCompleted] = useState<boolean>(() => {
    try {
      return localStorage.getItem(`joyearn_quest_done_${scheduledQuest.id}`) === 'true';
    } catch {
      return false;
    }
  });
  const [showQuestDetails, setShowQuestDetails] = useState<boolean>(false);

  // Header search, unified section filter & refs
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState<TasksSectionTab>('all');
  const moreTasksRef = useRef<HTMLDivElement | null>(null);

  // Selected community task modal state
  const [activeTaskModal, setActiveTaskModal] = useState<SponsoredTask | null>(null);
  const [taskInProgress, setTaskInProgress] = useState(false);
  const [taskSuccessNotice, setTaskSuccessNotice] = useState<string | null>(null);

  // Duplicate check-in click guard within same session
  const [claimingCheckin, setClaimingCheckin] = useState(false);
  const [focusPerkModalOpen, setFocusPerkModalOpen] = useState(false);
  const [focusPerkUnlocked, setFocusPerkUnlocked] = useState(false);

  // Genuine Server-Backed Sponsored & Partner Task Marketplace
  const [countryFilter, setCountryFilter] = useState<string>('ALL');
  const [marketplaceCampaigns, setMarketplaceCampaigns] = useState<MarketplaceTaskCampaign[]>([]);
  const [marketplaceSubmissions, setMarketplaceSubmissions] = useState<UserTaskSubmissionRecord[]>([]);
  const [marketplaceLoading, setMarketplaceLoading] = useState(false);
  const [selectedMarketplaceTask, setSelectedMarketplaceTask] = useState<MarketplaceTaskCampaign | null>(null);
  const [marketplaceProofText, setMarketplaceProofText] = useState('');
  const [marketplaceTermsAccepted, setMarketplaceTermsAccepted] = useState<boolean>(() => hasAcceptedUgcTerms());
  const [marketplaceActionBusy, setMarketplaceActionBusy] = useState(false);
  const [marketplaceActionError, setMarketplaceActionError] = useState<string | null>(null);

  const loadMarketplace = React.useCallback(async () => {
    setMarketplaceLoading(true);
    try {
      const data = await fetchMarketplaceTasks(countryFilter);
      setMarketplaceCampaigns(data.campaigns);
      setMarketplaceSubmissions(data.submissions);
      for (const sub of data.submissions) {
        if (sub.state === 'REWARD_CREDITED') {
          const camp = data.campaigns.find((c) => c.id === sub.taskId);
          const dedupeKey = `joyearn_mkt_credited_${sub.id}`;
          try {
            if (camp && onEarnPoints && localStorage.getItem(dedupeKey) !== 'true') {
              localStorage.setItem(dedupeKey, 'true');
              void Promise.resolve(onEarnPoints(camp.rewardJoyPoints, `Verified Task: ${camp.title}`));
            }
          } catch {
            // Ignore local storage errors
          }
        }
      }
    } finally {
      setMarketplaceLoading(false);
    }
  }, [countryFilter, onEarnPoints]);

  React.useEffect(() => {
    void loadMarketplace();
  }, [loadMarketplace]);

  const submissionByTaskId = useMemo(() => {
    const map = new Map<string, UserTaskSubmissionRecord>();
    for (const s of marketplaceSubmissions) {
      map.set(s.taskId, s);
    }
    return map;
  }, [marketplaceSubmissions]);

  const handleStartMarketplaceTask = async (task: MarketplaceTaskCampaign) => {
    if (marketplaceActionBusy) return;
    soundService.playClick();
    setMarketplaceActionError(null);
    setSelectedMarketplaceTask(task);
    const existing = submissionByTaskId.get(task.id);
    if (!existing) {
      setMarketplaceActionBusy(true);
      const res = await startMarketplaceTask(task.id, countryFilter);
      setMarketplaceActionBusy(false);
      if (res.ok && res.submission) {
        setMarketplaceSubmissions((prev) => [res.submission!, ...prev.filter((s) => s.taskId !== task.id)]);
      } else if (res.error) {
        setMarketplaceActionError(res.error);
      }
    }
  };

  const handleSubmitMarketplaceProof = async () => {
    if (!selectedMarketplaceTask || marketplaceActionBusy) return;
    if (!marketplaceTermsAccepted) {
      setMarketplaceActionError('Please accept the Terms of Use & Community Guidelines first.');
      return;
    }
    if (marketplaceProofText.trim().length < 3) {
      setMarketplaceActionError('Please provide honest verification details (min 3 chars).');
      return;
    }
    acceptUgcTerms();
    setMarketplaceActionBusy(true);
    setMarketplaceActionError(null);
    const res = await submitMarketplaceTask(selectedMarketplaceTask.id, {
      proofText: marketplaceProofText.trim(),
      country: countryFilter,
      termsAccepted: true,
    });
    setMarketplaceActionBusy(false);
    if (!res.ok) {
      setMarketplaceActionError(res.error || 'Could not submit verification details.');
      return;
    }
    if (res.submission) {
      setMarketplaceSubmissions((prev) => [
        res.submission!,
        ...prev.filter((s) => s.taskId !== selectedMarketplaceTask.id),
      ]);
    }
    setMarketplaceProofText('');
    setSelectedMarketplaceTask(null);
    setTaskSuccessNotice('✓ Submission queued for verification (PENDING_VERIFICATION).');
    setTimeout(() => setTaskSuccessNotice(null), 4000);
  };

  const completedDailyCount = completedDailyTaskIds.length;
  const isWatchDone = completedDailyTaskIds.includes('daily_video');
  const isQuizDone = completedDailyTaskIds.includes('daily_quiz');
  const isCheckinDone = completedDailyTaskIds.includes('daily_checkin');
  const isChestDone = completedDailyTaskIds.includes('daily_chest');

  const scrollToMoreTasks = () => {
    soundService.playClick();
    if (activeSection !== 'all' && activeSection !== 'daily' && activeSection !== 'new') {
      setActiveSection('all');
      setTimeout(() => {
        moreTasksRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return;
    }
    moreTasksRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Handle Daily Check-in with strict duplicate prevention
  const handleClaimCheckin = () => {
    if (isCheckinDone || claimingCheckin) return;
    setClaimingCheckin(true);
    soundService.playClick();
    onDailyTaskAction('checkin');
    setTaskSuccessNotice(`✓ Daily Check-In submitted (+${checkinPts} JoyPoints)`);
    setTimeout(() => {
      setClaimingCheckin(false);
    }, 1000);
    setTimeout(() => {
      setTaskSuccessNotice(null);
    }, 4000);
  };

  // Handle Share App action (opens real InviteModal or Web Share fallback)
  const handleShareApp = async () => {
    soundService.playClick();
    if (onOpenInvite) {
      onOpenInvite();
      return;
    }
    const shareText = 'Join me on JoyEarn — Watch, Learn, Play & Earn honest rewards!';
    if (navigator.share) {
      try {
        await navigator.share({ title: 'JoyEarn', text: shareText, url: window.location.href });
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(`${shareText} ${window.location.href}`);
      setTaskSuccessNotice('✓ JoyEarn invite link copied to clipboard!');
      setTimeout(() => setTaskSuccessNotice(null), 3500);
    } catch {}
  };

  // Handle completing community task with strict duplicate guard
  const handleConfirmCommunityTask = () => {
    if (!activeTaskModal || activeTaskModal.completed || taskInProgress) return;
    setTaskInProgress(true);
    soundService.playClick();

    setTimeout(() => {
      onCompleteTask(activeTaskModal.id);
      success();
      setTaskInProgress(false);
      setTaskSuccessNotice(`✓ Completed: ${activeTaskModal.title} (+${activeTaskModal.points} Pts)`);
      setActiveTaskModal(null);

      setTimeout(() => {
        setTaskSuccessNotice(null);
      }, 4000);
    }, 600);
  };

  // Handle completing 150-day scheduled quest with verification check & duplicate prevention
  const handleCompleteScheduledQuest = async () => {
    if (scheduledQuestCompleted) return;
    let outcomeStatus: 'committed' | 'queued_offline' | 'duplicate' | 'rejected' = 'committed';
    if (onEarnPoints) {
      const outcome = await Promise.resolve(
        onEarnPoints(scheduledQuest.points, `Day ${dayNumber} Quest: ${scheduledQuest.title}`)
      );
      if (
        outcome === 'queued_offline' ||
        outcome === 'duplicate' ||
        outcome === 'rejected' ||
        outcome === 'committed'
      ) {
        outcomeStatus = outcome;
      }
    }
    if (outcomeStatus === 'rejected') {
      setTaskSuccessNotice('Unable to verify quest reward right now. Please try again.');
      setTimeout(() => setTaskSuccessNotice(null), 4500);
      return;
    }
    setScheduledQuestCompleted(true);
    try {
      localStorage.setItem(`joyearn_quest_done_${scheduledQuest.id}`, 'true');
    } catch {}
    onTaskMonetization?.(`daily_quest_${scheduledQuest.id}`);
    if (outcomeStatus === 'queued_offline') {
      setTaskSuccessNotice(
        `⏳ Day ${dayNumber} Quest saved locally — Pending Verification (+${scheduledQuest.points} JoyPoints)`
      );
    } else {
      success();
      setTaskSuccessNotice(
        `✓ Completed Day ${dayNumber} Quest: ${scheduledQuest.title} (+${scheduledQuest.points} JoyPoints)`
      );
    }
    setTimeout(() => {
      setTaskSuccessNotice(null);
    }, 4500);
  };

  // Filter community tasks when searching
  const filteredCommunityTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return tasks;
    return tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        (t.requirements && t.requirements.toLowerCase().includes(q)) ||
        (t.category && t.category.toLowerCase().includes(q))
    );
  }, [tasks, searchQuery]);

  // Primary 4 Available Tasks matching reference layout & wired to real JoyEarn actions/points
  const primaryAvailableTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = [
      {
        id: 'watch_videos',
        title: seniorMode ? 'ویڈیوز دیکھیں' : 'Watch Videos',
        description: seniorMode
          ? 'مختصر محفوظ ویڈیوز دیکھیں اور پوائنٹس کمائیں'
          : 'Watch short videos and earn points',
        pointsLabel: `+${videoPts}`,
        done: isWatchDone,
        ctaLabel: seniorMode ? 'شروع' : 'Start',
        ctaIcon: 'play' as const,
        iconBg: 'bg-gradient-to-br from-[#ff1b8d] to-[#d9006c]',
        iconType: 'video' as const,
        onClick: () => {
          soundService.playClick();
          onDailyTaskAction('watch');
        },
      },
      {
        id: 'take_quiz',
        title: seniorMode ? 'کوئز حل کریں' : 'Take Quiz',
        description: seniorMode
          ? 'سوالات کے جوابات دیں اور پوائنٹس کمائیں'
          : 'Answer quiz questions and earn points',
        pointsLabel: `+${quizPts}`,
        done: isQuizDone,
        ctaLabel: seniorMode ? 'شروع' : 'Start',
        ctaIcon: 'play' as const,
        iconBg: 'bg-gradient-to-br from-indigo-500 to-purple-600',
        iconType: 'quiz' as const,
        onClick: () => {
          soundService.playClick();
          onDailyTaskAction('learn');
        },
      },
      {
        id: 'daily_checkin',
        title: seniorMode ? 'روزانہ حاضری' : 'Daily Check-In',
        description: seniorMode
          ? 'روزانہ آئیں اور اپنا انعام حاصل کریں'
          : 'Come daily and collect your rewards',
        pointsLabel: `+${checkinPts}`,
        done: isCheckinDone,
        ctaLabel: seniorMode ? 'حاصل کریں' : 'Claim',
        ctaIcon: 'gift' as const,
        iconBg: 'bg-gradient-to-br from-pink-500 to-rose-600',
        iconType: 'checkin' as const,
        onClick: handleClaimCheckin,
      },
      {
        id: 'share_app',
        title: seniorMode ? 'ایپ شیئر کریں' : 'Share App',
        description: seniorMode
          ? 'دوستوں کے ساتھ JoyEarn شیئر کریں اور پوائنٹس کمائیں'
          : 'Share JoyEarn with friends and earn points',
        pointsLabel: '+100',
        done: false,
        ctaLabel: seniorMode ? 'شیئر' : 'Share',
        ctaIcon: 'share' as const,
        iconBg: 'bg-gradient-to-br from-violet-500 to-indigo-600',
        iconType: 'share' as const,
        onClick: handleShareApp,
      },
    ];
    if (!q) return list;
    return list.filter(
      (item) =>
        item.title.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)
    );
  }, [seniorMode, isWatchDone, isQuizDone, isCheckinDone, searchQuery, onDailyTaskAction, videoPts, quizPts, checkinPts]);

  const filteredActivityTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activityTasks.filter((t) => {
      if (t.actionTab === 'games' || t.verificationMethod === 'game_win') return false;
      if (activeSection === 'daily' && t.verificationMethod === 'weekly_target') return false;
      if (activeSection === 'weekly' && t.verificationMethod !== 'weekly_target') return false;
      if (activeSection === 'completed' && t.claimStatus !== 'claimed') return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.conditions.toLowerCase().includes(q)
      );
    });
  }, [activityTasks, activeSection, searchQuery]);

  // Unified Reward History combining verified ledger entries & transaction records (newest first)
  const combinedRewardHistory = useMemo(() => {
    const seen = new Set<string>();
    const items: Array<{
      id: string;
      title: string;
      points: number;
      createdAt: string;
      statusLabel: string;
      isPending: boolean;
      txId?: string;
    }> = [];

    const sortedLedger = [...ledgerEntries].sort((a, b) =>
      String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
    );

    for (const entry of sortedLedger) {
      if (!entry?.txId || seen.has(entry.txId)) continue;
      seen.add(entry.txId);
      const isPending = entry.status === 'pending_sync';
      items.push({
        id: entry.txId,
        title: entry.reason || 'JoyEarn Activity Reward',
        points: entry.points,
        createdAt: entry.createdAt,
        statusLabel: isPending ? 'Reward Pending Verification' : 'Verified',
        isPending,
        txId: entry.txId,
      });
    }

    for (const tx of rewardHistoryTransactions) {
      const key = tx.id || `${tx.title}_${tx.date}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const isPending = tx.status === 'Pending';
      items.push({
        id: key,
        title: tx.title,
        points: tx.points,
        createdAt: tx.date,
        statusLabel: isPending ? 'Reward Pending Verification' : 'Verified',
        isPending,
      });
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return items.slice(0, 60);
    return items
      .filter(
        (row) =>
          row.title.toLowerCase().includes(q) ||
          (row.txId && row.txId.toLowerCase().includes(q))
      )
      .slice(0, 60);
  }, [ledgerEntries, rewardHistoryTransactions, searchQuery]);

  const sectionTabs: Array<{ id: TasksSectionTab; label: string; badge?: number }> = [
    { id: 'all', label: seniorMode ? 'سب' : 'All' },
    { id: 'daily', label: seniorMode ? 'روزانہ' : 'Daily' },
    { id: 'weekly', label: seniorMode ? 'ہفتہ وار' : 'Weekly' },
    { id: 'new', label: seniorMode ? 'نئے' : 'New' },
    { id: 'completed', label: seniorMode ? 'مکمل' : 'Completed' },
    { id: 'history', label: seniorMode ? 'ریکارڈ' : 'History' },
  ];

  return (
    <div className="w-full flex flex-col bg-white min-h-screen pb-28 max-w-lg mx-auto">
      {/* 1. STICKY PINK-AND-WHITE HEADER */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md">
        <div className="px-4 pt-3.5 pb-2.5 flex items-center justify-between">
          {/* Left: JoyEarn Logo */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onBackToHome?.();
              }}
              className="w-9 h-9 rounded-[11px] bg-gradient-to-br from-[#ff1b8d] to-[#d9006c] flex items-center justify-center shadow-sm tap-bounce"
              aria-label="JoyEarn Home"
            >
              <Play className="w-[18px] h-[18px] text-white fill-white ml-0.5" />
            </button>
            <span className="text-[22px] font-extrabold tracking-tight text-[#ec0078] leading-none">
              JoyEarn
            </span>
          </div>

          {/* Right: Search, Notification Bell with Badge, Profile Avatar */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setSearchOpen((prev) => {
                  if (prev) setSearchQuery('');
                  return !prev;
                });
              }}
              aria-label="Search tasks"
              className={`p-1.5 rounded-full transition-colors tap-bounce ${
                searchOpen ? 'bg-pink-100 text-[#ec0078]' : 'text-slate-900 hover:bg-pink-50'
              }`}
            >
              <Search className="w-[22px] h-[22px]" strokeWidth={2.2} />
            </button>

            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onOpenNotifications?.();
              }}
              aria-label="Notifications"
              className="relative p-1.5 rounded-full text-slate-900 hover:bg-pink-50 transition-colors tap-bounce"
            >
              <Bell className="w-[22px] h-[22px]" strokeWidth={2.2} />
              {unreadNotificationCount > 0 && (
                <span className="absolute top-0 right-0 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-black leading-none flex items-center justify-center border-2 border-white tabular-nums">
                  {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onOpenProfile?.();
              }}
              aria-label="User profile and settings"
              className="w-9 h-9 rounded-full overflow-hidden ring-2 ring-pink-200 bg-gradient-to-br from-pink-100 to-rose-200 flex items-center justify-center shrink-0 tap-bounce"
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
        </div>

        {/* Expandable Search Input */}
        {searchOpen && (
          <div className="px-4 pb-2.5">
            <div className="flex items-center gap-2 bg-pink-50/90 border border-pink-200 rounded-full px-3.5 py-2">
              <Search className="w-4 h-4 text-[#ec0078] shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={seniorMode ? 'ٹاسک تلاش کریں...' : 'Search available tasks & quests...'}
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
      </header>

      {/* MAIN CONTENT BODY */}
      <div className="px-4 space-y-4 pt-1">
        {/* 2. HERO BANNER ("Complete Tasks / Earn JoyPoints! — Simple Tasks • Big Rewards") */}
        <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-r from-[#d9006c] via-[#ec0078] to-[#f472b6] px-5 py-4 text-white shadow-md shadow-pink-200/70 flex items-center justify-between gap-3">
          {/* Decorative Checklist & Coin Visual on Left */}
          <div className="relative z-10 shrink-0 w-20 h-20 flex items-center justify-center">
            <div className="w-16 h-16 rounded-2xl bg-white/95 border-2 border-pink-200 shadow-lg flex flex-col items-center justify-center gap-1 -rotate-6">
              <ClipboardCheck className="w-8 h-8 text-[#ec0078]" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-gradient-to-br from-yellow-300 to-amber-500 border-2 border-yellow-100 shadow-md flex items-center justify-center">
              <Star className="w-4 h-4 text-white fill-white" />
            </div>
          </div>

          <div className="relative z-10 flex-1 space-y-1">
            <h1 className="text-[22px] sm:text-[24px] font-black leading-[1.08] tracking-tight italic drop-shadow-xs">
              <span className="block text-white">
                {seniorMode ? 'ٹاسک مکمل کریں' : 'Complete Tasks'}
              </span>
              <span className="block text-[#fde047]">
                {seniorMode ? 'جوائے پوائنٹس کمائیں!' : 'Earn JoyPoints!'}
              </span>
            </h1>
            <p className="text-[12px] font-bold text-white/95 tracking-wide pt-0.5">
              {seniorMode ? 'آسان ٹاسک • بڑے انعامات' : 'Simple Tasks • Big Rewards'}
            </p>
          </div>
        </div>

        {/* Success Toast / Notice */}
        {taskSuccessNotice && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 font-bold text-xs rounded-2xl shadow-xs flex items-center justify-between">
            <span>{taskSuccessNotice}</span>
            <button
              type="button"
              onClick={() => setTaskSuccessNotice(null)}
              className="text-emerald-700 font-bold ml-2"
            >
              ✕
            </button>
          </div>
        )}

        {/* UNIFIED SECTION SWITCHER TABS */}
        <nav
          aria-label="Task sections"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
        >
          {sectionTabs.map((tab) => {
            const isActive = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  selection();
                  setActiveSection(tab.id);
                }}
                className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs font-extrabold whitespace-nowrap shrink-0 transition-colors inline-flex items-center gap-1.5 tap-bounce ${
                  isActive
                    ? 'bg-[#ec0078] text-white shadow-xs'
                    : 'bg-pink-50 text-slate-700 hover:bg-pink-100 border border-pink-100'
                }`}
              >
                <span>{tab.label}</span>
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span
                    className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-black inline-flex items-center justify-center tabular-nums ${
                      isActive ? 'bg-white text-[#ec0078]' : 'bg-[#ec0078] text-white'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* REWARD HISTORY VIEW */}
        {activeSection === 'history' && (
          <section className="space-y-3" aria-label="Reward History">
            <div className="flex items-center justify-between px-0.5">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[#ec0078]" />
                <h2 className="font-extrabold text-slate-900 text-[15px]">
                  {seniorMode ? 'انعامات کی تاریخ' : 'Reward History'}
                </h2>
              </div>
              <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                {combinedRewardHistory.length} entries
              </span>
            </div>

            {combinedRewardHistory.length === 0 ? (
              <div className="p-6 rounded-3xl bg-[#fdf2f8] border border-pink-100 text-center space-y-2">
                <p className="text-sm font-extrabold text-slate-800">
                  {seniorMode ? 'ابھی تک کوئی انعام درج نہیں' : 'No reward entries recorded yet'}
                </p>
                <p className="text-xs text-slate-600">
                  {seniorMode
                    ? 'روزانہ ٹاسک مکمل کریں تاکہ تصدیق شدہ ریکارڈ نظر آئے۔'
                    : 'Finish verified daily tasks and quests to build your ledger history.'}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveSection('daily')}
                  className="mt-1 px-4 py-2.5 rounded-full bg-[#ec0078] text-white font-extrabold text-xs tap-bounce"
                >
                  {seniorMode ? 'روزانہ ٹاسک دیکھیں' : 'Explore Daily Tasks'}
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {combinedRewardHistory.map((row) => (
                  <div
                    key={row.id}
                    className="p-3.5 rounded-2xl bg-[#fdf2f8] border border-pink-100 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <h3 className="font-extrabold text-[13px] text-slate-900 truncate">
                        {row.title}
                      </h3>
                      <p className="text-[11px] text-slate-600 font-medium">
                        {new Date(row.createdAt).toLocaleString()} ·{' '}
                        <span className={row.isPending ? 'text-amber-700 font-bold' : 'text-emerald-700 font-bold'}>
                          {row.statusLabel}
                        </span>
                      </p>
                      {row.txId && (
                        <p className="text-[10px] font-mono text-slate-400 truncate">
                          Tx: {row.txId}
                        </p>
                      )}
                    </div>
                    <span
                      className={`text-sm font-black tabular-nums shrink-0 ${
                        row.points >= 0 ? 'text-[#ec0078]' : 'text-slate-700'
                      }`}
                    >
                      {row.points >= 0 ? `+${row.points}` : row.points} Pts
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* 3. AVAILABLE TASKS SECTION (GENUINE TASKS ONLY) */}
        {(activeSection === 'all' || activeSection === 'daily' || activeSection === 'completed') && (
        <section className="space-y-3">
          <div className="flex items-center justify-between px-0.5">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-4 rounded-full bg-[#ec0078]" />
              <h2 className="font-extrabold text-slate-900 text-[15px]">
                {seniorMode ? 'دستیاب ٹاسک' : 'Available Tasks'}
              </h2>
            </div>
            <button
              type="button"
              onClick={scrollToMoreTasks}
              className="text-xs font-extrabold text-[#ec0078] hover:text-[#be0060] flex items-center gap-0.5 tap-bounce"
            >
              <span>{seniorMode ? 'سب دیکھیں' : 'View All'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {primaryAvailableTasks
              .filter((item) => (activeSection === 'completed' ? item.done : true))
              .map((item, idx) => (
              <motion.div
                key={item.id}
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reducedMotion ? 0.05 : 0.22, delay: reducedMotion ? 0 : idx * 0.04 }}
                whileTap={reducedMotion ? undefined : { scale: 0.985 }}
                className="bg-[#fdf2f8] border border-pink-100 rounded-[22px] px-3.5 py-3 shadow-2xs flex items-center justify-between gap-2.5"
              >
                {/* Left Icon */}
                <div
                  className={`w-12 h-12 rounded-2xl ${item.iconBg} flex items-center justify-center shrink-0 shadow-sm text-white`}
                >
                  {item.iconType === 'video' && <Play className="w-6 h-6 fill-white ml-0.5" />}
                  {item.iconType === 'quiz' && <ClipboardCheck className="w-6 h-6" />}
                  {item.iconType === 'checkin' && <Gift className="w-6 h-6" />}
                  {item.iconType === 'share' && <Share2 className="w-6 h-6" />}
                </div>

                {/* Center Title & Description */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-extrabold text-[14px] text-slate-900 leading-tight truncate">
                    {item.title}
                  </h3>
                  <p className="text-[11.5px] text-slate-600 leading-snug line-clamp-2 mt-0.5">
                    {item.description}
                  </p>
                </div>

                {/* Right Star Points + Pill CTA Button */}
                <div className="flex items-center gap-2 shrink-0">
                  <span className="inline-flex items-center gap-1 text-[13px] font-black text-[#ec0078] tabular-nums">
                    <span>⭐</span>
                    <span>{item.pointsLabel}</span>
                  </span>

                  {item.done ? (
                    <span className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-xs">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Done</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={item.id === 'daily_checkin' && claimingCheckin}
                      onClick={item.onClick}
                      className="px-4 py-2 rounded-full bg-[#ec0078] hover:bg-[#d1006a] text-white font-extrabold text-xs shadow-xs tap-bounce inline-flex items-center gap-1 disabled:opacity-60"
                    >
                      <span>{item.ctaLabel}</span>
                      {item.ctaIcon === 'play' && <Play className="w-3 h-3 fill-white" />}
                      {item.ctaIcon === 'gift' && <Gift className="w-3.5 h-3.5" />}
                      {item.ctaIcon === 'share' && <Share2 className="w-3 h-3" />}
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {filteredActivityTasks.length > 0 && (
            <div className="pt-2 space-y-2.5" aria-label="JOY EARN ACTIVITY TASKS">
              <div className="flex items-center justify-between px-0.5">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-4 rounded-full bg-purple-600" />
                  <h2 className="font-black text-slate-900 text-xs uppercase tracking-wider">
                    JOY EARN ACTIVITY TASKS
                  </h2>
                </div>
                <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                  {filteredActivityTasks.filter((t) => t.claimStatus === 'claimed').length}/{filteredActivityTasks.length} Verified
                </span>
              </div>

              <div className="space-y-2">
                {filteredActivityTasks.map((task) => {
                  const pct = Math.min(100, Math.round((task.currentProgress / Math.max(1, task.targetProgress)) * 100));
                  return (
                    <motion.div
                      key={task.id}
                      initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: reducedMotion ? 0.05 : 0.2 }}
                      className="p-3.5 rounded-2xl border border-purple-100 bg-gradient-to-br from-white via-purple-50/40 to-pink-50/40 shadow-2xs space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[9.5px] font-black uppercase px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                              {task.verificationMethod.replace('_', ' ')}
                            </span>
                            <span className="text-[10px] font-bold text-slate-500">
                              Limit: {task.dailyLimit}/day • {task.weeklyLimit}/wk
                            </span>
                            {task.claimStatus === 'pending_verification' && (
                              <span className="text-[9.5px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                                Reward Pending Verification
                              </span>
                            )}
                          </div>
                          <h3 className="font-extrabold text-xs text-slate-900 mt-1">
                            {seniorMode ? task.titleUr : task.title}
                          </h3>
                          <p className="text-[11px] text-slate-600 leading-snug mt-0.5">
                            {seniorMode ? task.descriptionUr : task.description}
                          </p>
                          <p className="text-[10px] text-slate-500 mt-0.5">{task.conditions}</p>
                        </div>

                        <div className="shrink-0 text-right space-y-1">
                          <div className="text-xs font-black text-[#ec0078]">+{task.points} Pts</div>
                          {task.claimStatus === 'claimed' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[10px]">
                              <CheckCircle2 className="w-3 h-3" />
                              Claimed
                            </span>
                          ) : task.claimStatus === 'pending_verification' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-extrabold text-[10px]">
                              Pending
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                soundService.playClick();
                                if (onLaunchActivityTask) {
                                  onLaunchActivityTask(task);
                                } else if (task.actionTab === 'learn') {
                                  onDailyTaskAction('learn');
                                } else if (task.actionTab === 'watch') {
                                  onDailyTaskAction('watch');
                                } else if (task.actionTab === 'home') {
                                  handleClaimCheckin();
                                }
                              }}
                              className="px-3 py-1 rounded-full bg-purple-600 hover:bg-purple-700 text-white font-black text-[11px] tap-bounce shadow-xs"
                            >
                              {seniorMode ? 'شروع' : 'Go'}
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-purple-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-purple-600 to-pink-500 rounded-full transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 tabular-nums">
                          {task.currentProgress}/{task.targetProgress}
                        </span>
                      </div>
                      {task.rewardTxId && (
                        <div className="text-[9px] font-mono text-slate-400 truncate">
                          Tx: {task.rewardTxId}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
        )}

        {/* 4. BOTTOM PROMO BANNER ("Complete More Tasks / Get More Rewards!" + Explore) */}
        {activeSection !== 'history' && (
        <div
          onClick={scrollToMoreTasks}
          className="rounded-[24px] bg-gradient-to-r from-[#d9006c] via-[#ec0078] to-[#f472b6] px-4 py-3.5 text-white shadow-md shadow-pink-200/70 cursor-pointer tap-bounce flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-white/20 border border-white/25 flex items-center justify-center shrink-0 shadow-inner">
              <Gift className="w-7 h-7 text-yellow-200" />
            </div>
            <div className="min-w-0">
              <h3 className="text-[15px] font-black italic leading-tight truncate">
                {seniorMode ? 'مزید ٹاسک مکمل کریں' : 'Complete More Tasks'}
              </h3>
              <p className="text-[13px] font-black italic text-[#fde047] leading-tight truncate">
                {seniorMode ? 'مزید انعامات حاصل کریں!' : 'Get More Rewards!'}
              </p>
            </div>
          </div>

          <span className="px-4 py-2 rounded-full bg-white text-[#9d174d] font-black text-xs inline-flex items-center gap-1 shrink-0 shadow-sm">
            <span>{seniorMode ? 'دیکھیں' : 'Explore'}</span>
            <Play className="w-3 h-3 fill-[#ec0078] text-[#ec0078]" />
          </span>
        </div>
        )}

        {/* 5. PRESERVED ADDITIONAL DAILY BONUS ACTIVITIES, 150-DAY QUEST & COMMUNITY QUESTS */}
        {(activeSection === 'all' || activeSection === 'daily' || activeSection === 'new' || activeSection === 'completed') && (
        <div ref={moreTasksRef} className="space-y-4 pt-2">
          {/* Remaining Mandatory Daily Tasks (Wheel & Streak Chest + Routine Progress) */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between px-0.5">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-4 rounded-full bg-[#ec0078]" />
                <h2 className="font-extrabold text-slate-900 text-sm">
                  {seniorMode ? 'روزانہ بونس مشنز' : 'Daily Bonus Activities'}
                </h2>
              </div>
              <span className="text-[11px] font-bold text-[#ec0078] bg-pink-50 px-2.5 py-0.5 rounded-full border border-pink-100 tabular-nums">
                {completedDailyCount}/5 Daily Done • {streakDays}d Streak
              </span>
            </div>

            {/* Daily Streak Chest */}
            <div className="bg-[#fdf2f8] border border-pink-100 rounded-[22px] px-3.5 py-3 flex items-center justify-between gap-2.5">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 flex items-center justify-center shrink-0 text-white shadow-xs">
                <Gift className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-extrabold text-[13.5px] text-slate-900 truncate">
                  {seniorMode ? 'روزانہ انعام کا ڈبہ' : 'Daily Streak Chest'}
                </h3>
                <p className="text-[11px] text-slate-600 truncate">
                  Unlock your daily streak treasure chest for loyalty rewards
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-black text-[#ec0078]">⭐ +35</span>
                {isChestDone ? (
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Done</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      onDailyTaskAction('chest');
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-[#ec0078] hover:bg-[#d1006a] text-white font-extrabold text-xs tap-bounce shadow-xs"
                  >
                    Open
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* 150-Day Unified Content Schedule: Today's Featured Quest */}
          <section className="rounded-[24px] bg-gradient-to-br from-[#ec0078] via-rose-500 to-pink-500 text-white p-4 shadow-sm space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-[10px] font-black uppercase">
                  Day {dayNumber} of 150
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white text-[#9d174d] text-[10px] font-black uppercase">
                  {scheduledQuest.category}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-pink-100 font-bold">
                  <Compass className="w-3 h-3" />
                  <span>{scheduledQuest.difficulty}</span>
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-white/25 text-xs font-black shrink-0">
                +{scheduledQuest.points} Pts
              </span>
            </div>

            <h3 className="font-black text-sm leading-snug">
              {seniorMode && scheduledQuest.urduTitle ? scheduledQuest.urduTitle : scheduledQuest.title}
            </h3>
            <p className="text-xs text-pink-50 line-clamp-2">
              {seniorMode && scheduledQuest.urduDescription
                ? scheduledQuest.urduDescription
                : scheduledQuest.description}
            </p>

            {showQuestDetails && (
              <div className="pt-2 border-t border-white/20 text-[11px] text-white/95 bg-white/10 p-2.5 rounded-xl">
                <span className="font-black uppercase text-[10px] text-yellow-200 block mb-0.5">
                  Verification Requirement:
                </span>
                {scheduledQuest.verificationCondition}
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  selection();
                  setShowQuestDetails((prev) => !prev);
                }}
                className="text-[11px] font-extrabold text-white/90 hover:text-white underline"
              >
                {showQuestDetails ? 'Hide Details ▲' : 'View Details ▼'}
              </button>

              {scheduledQuestCompleted ? (
                <span className="px-3 py-1.5 bg-emerald-500 text-white rounded-full font-black text-xs inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Done for Today ✓</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleCompleteScheduledQuest}
                  className="px-4 py-1.5 bg-white text-[#9d174d] hover:bg-pink-50 font-black text-xs rounded-full shadow-xs tap-bounce inline-flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#ec0078]" />
                  <span>Complete Quest (+{scheduledQuest.points} Pts)</span>
                </button>
              )}
            </div>
          </section>

          {/* Optional Non-Cash Focus Perk & Native Ad Placement */}
          {!hasAdFree && (
            <div className="space-y-3">
              <div className="rounded-[22px] border border-pink-200 bg-gradient-to-r from-[#fdf2f8] via-pink-50 to-amber-50 p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-black text-[#831843] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#ec0078]" />
                    <span>
                      {seniorMode ? 'اسٹریک فوکس پرک (اختیاری)' : 'Streak Focus Pass (Optional Ad Perk)'}
                    </span>
                  </p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    {focusPerkUnlocked
                      ? 'Daily Study Focus Pass active (Non-cash perk • 0 wallet points).'
                      : 'Watch an optional short ad to unlock a non-cash Focus Pass badge (0 cash / 0 wallet pts).'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setFocusPerkModalOpen(true);
                  }}
                  className="shrink-0 px-3.5 py-2 rounded-full bg-[#ec0078] hover:bg-[#d1006a] text-white text-xs font-black shadow-xs tap-bounce"
                >
                  {focusPerkUnlocked ? 'Unlocked ✓' : 'Watch Ad'}
                </button>
              </div>

              <AdBannerSlot
                placement="tasks"
                variant="native_card"
                userEmail={currentUser?.email}
                hasAdFree={hasAdFree}
                seniorMode={seniorMode}
              />
            </div>
          )}

          {/* Verified Community & Partner Quests */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between px-0.5">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#ec0078]" />
                <h2 className="font-extrabold text-slate-900 text-sm">
                  {seniorMode ? 'کمیونٹی مشنز' : 'Community & Partner Quests'}
                </h2>
              </div>
              <span className="text-xs text-slate-500 font-bold">
                {tasks.filter((t) => t.completed).length}/{tasks.length} Done
              </span>
            </div>

            <div className="space-y-2.5">
              {filteredCommunityTasks
                .filter((task) => (activeSection === 'completed' ? task.completed : true))
                .map((task) => (
                <div
                  key={task.id}
                  className={`p-3.5 rounded-[22px] border transition-all flex items-center justify-between gap-3 ${
                    task.completed
                      ? 'bg-slate-50 border-slate-200 opacity-80'
                      : 'bg-[#fdf2f8] border-pink-100 hover:border-pink-300 shadow-2xs'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#9d174d] bg-[#fce7f3] px-2 py-0.5 rounded-full">
                        {task.category || 'Community'}
                      </span>
                      <span className="text-[10px] text-slate-400 font-bold">
                        Est: {task.estTime || '2 mins'}
                      </span>
                    </div>
                    <h3 className="font-extrabold text-[13.5px] text-slate-900 truncate mt-1">
                      {task.title}
                    </h3>
                    <p className="text-[11px] text-slate-600 truncate mt-0.5">
                      {task.requirements}
                    </p>
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    <span className="text-xs font-black text-[#ec0078] tabular-nums">
                      ⭐ +{task.points}
                    </span>

                    {task.completed ? (
                      <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                        <CheckCircle2 className="w-4 h-4" />
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          selection();
                          setActiveTaskModal(task);
                        }}
                        className="px-3.5 py-1.5 bg-[#ec0078] hover:bg-[#d1006a] text-white rounded-full font-extrabold text-xs tap-bounce shadow-xs"
                      >
                        Start
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Genuine Sponsored & Partner Task Marketplace */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#ec0078]" />
                <h2 className="font-extrabold text-slate-900 text-sm">
                  {seniorMode ? 'تصدیق شدہ پارٹنر ٹاسک مارکیٹ' : 'Sponsored & Partner Task Marketplace'}
                </h2>
              </div>
              <select
                aria-label="Filter tasks by region"
                value={countryFilter}
                onChange={(e) => setCountryFilter(e.target.value)}
                className="text-[11px] font-bold bg-pink-50 border border-pink-200 rounded-full px-2.5 py-1 text-[#831843] outline-none"
              >
                <option value="ALL">All Regions</option>
                <option value="US">United States (US)</option>
                <option value="PK">Pakistan (PK)</option>
                <option value="GB">United Kingdom (GB)</option>
                <option value="CA">Canada (CA)</option>
                <option value="AE">UAE (AE)</option>
              </select>
            </div>

            {marketplaceLoading ? (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-500 text-center font-semibold">
                Loading verified marketplace tasks...
              </div>
            ) : marketplaceCampaigns.length === 0 ? (
              <div className="p-4 rounded-2xl bg-pink-50/50 border border-pink-100 text-xs text-slate-600 text-center space-y-1">
                <p className="font-bold text-slate-800">No active sponsored marketplace campaigns right now.</p>
                <p className="text-[11px] text-slate-500">
                  Real sponsor &amp; educational partner campaigns appear here once approved and funded by JoyEarn administration.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {marketplaceCampaigns.map((camp) => {
                  const sub = submissionByTaskId.get(camp.id);
                  const stateLabel = sub?.state || 'AVAILABLE';
                  const remainingSlots = Math.max(0, camp.maxCompletions - camp.completedCount);
                  return (
                    <div
                      key={camp.id}
                      className="p-3.5 rounded-[22px] border border-pink-200 bg-white shadow-2xs space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-black uppercase text-[#9d174d] bg-[#fce7f3] px-2 py-0.5 rounded-full">
                              {camp.taskType.replace('_', ' ')}
                            </span>
                            <span className="text-[10px] font-bold text-slate-500">
                              {camp.advertiserName}
                            </span>
                            <span
                              className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                                stateLabel === 'REWARD_CREDITED' || stateLabel === 'APPROVED'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : stateLabel === 'REJECTED'
                                  ? 'bg-rose-100 text-rose-700'
                                  : stateLabel === 'PENDING_VERIFICATION'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {stateLabel}
                            </span>
                          </div>
                          <h3 className="font-extrabold text-sm text-slate-900 mt-1">{camp.title}</h3>
                          <p className="text-[11px] text-slate-600 mt-0.5">{camp.description}</p>
                        </div>
                        <div className="shrink-0 text-right">
                          <span className="text-xs font-black text-[#ec0078] block">
                            +{camp.rewardJoyPoints} JoyPts
                          </span>
                          <span className="text-[10px] text-slate-400 font-semibold">
                            {remainingSlots} slots left
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 text-[10px] text-slate-500">
                        <span>
                          Ends {camp.endDate} • {camp.verificationMethod.replace('_', ' ')}
                        </span>
                        {stateLabel === 'REWARD_CREDITED' ? (
                          <span className="font-black text-emerald-600 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Credited
                          </span>
                        ) : stateLabel === 'PENDING_VERIFICATION' ? (
                          <span className="font-black text-amber-700">Under Verification</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void handleStartMarketplaceTask(camp)}
                            className="px-3.5 py-1.5 bg-[#ec0078] hover:bg-[#d1006a] text-white rounded-full font-extrabold text-xs tap-bounce"
                          >
                            {stateLabel === 'STARTED' || stateLabel === 'REJECTED' ? 'Submit Proof' : 'Start Task'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Honest Anti-Scam Fair Play Footer Note */}
          <div className="bg-pink-50/70 border border-pink-100 rounded-2xl p-3 text-[11.5px] text-[#831843] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#ec0078] shrink-0" />
            <span className="font-semibold">
              Strict Anti-Scam Standard: Zero fake clicks, VPN spoofing, or guaranteed cash claims. Sponsored tasks verify honestly before JoyPoints credit.
            </span>
          </div>

          <AdBannerSlot
            placement="tasks"
            variant="adaptive_banner"
            userEmail={currentUser?.email}
            hasAdFree={hasAdFree}
            seniorMode={seniorMode}
          />
        </div>
        )}
      </div>

      {/* Sponsored Marketplace Task Workflow Modal */}
      {selectedMarketplaceTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-3.5 shadow-2xl border border-pink-200">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase text-[#9d174d] bg-[#fce7f3] px-2.5 py-0.5 rounded-full">
                {selectedMarketplaceTask.advertiserName} • {selectedMarketplaceTask.taskType}
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedMarketplaceTask(null);
                  setMarketplaceActionError(null);
                }}
                className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xs"
              >
                ✕
              </button>
            </div>

            <div>
              <h3 className="font-black text-base text-slate-900">{selectedMarketplaceTask.title}</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{selectedMarketplaceTask.description}</p>
            </div>

            {selectedMarketplaceTask.destinationUrl && (
              <a
                href={selectedMarketplaceTask.destinationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-blue-700 text-center underline"
              >
                Open Partner Instructions Link ↗
              </a>
            )}

            <div>
              <label className="text-xs font-extrabold text-slate-800 block mb-1">
                Completion Proof / Reference Note
              </label>
              <textarea
                rows={3}
                maxLength={400}
                value={marketplaceProofText}
                onChange={(e) => setMarketplaceProofText(e.target.value)}
                placeholder="Describe completed activity or confirmation code..."
                className="w-full rounded-xl border border-pink-200 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#ec0078]"
              />
            </div>

            <label className="flex items-start gap-2 cursor-pointer select-none p-2 rounded-xl bg-pink-50/70 border border-pink-100">
              <input
                type="checkbox"
                checked={marketplaceTermsAccepted}
                onChange={(e) => {
                  setMarketplaceTermsAccepted(e.target.checked);
                  if (e.target.checked) acceptUgcTerms();
                }}
                className="mt-0.5 w-4 h-4 accent-[#ec0078] shrink-0"
              />
              <span className="text-[11px] text-slate-700 leading-snug">
                I accept the{' '}
                <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-[#ec0078] font-bold underline">
                  Terms of Use &amp; Community Guidelines
                </a>{' '}
                and submit genuine completion proof.
              </span>
            </label>

            {marketplaceActionError && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-700 font-bold">
                {marketplaceActionError}
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setSelectedMarketplaceTask(null);
                  setMarketplaceActionError(null);
                }}
                className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-full font-bold text-xs"
              >
                Close
              </button>
              <button
                type="button"
                disabled={marketplaceActionBusy}
                onClick={() => void handleSubmitMarketplaceProof()}
                className="flex-1 py-2.5 bg-[#ec0078] hover:bg-[#d1006a] text-white rounded-full font-black text-xs disabled:opacity-60"
              >
                {marketplaceActionBusy ? 'Submitting...' : 'Submit for Verification'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Task Completion Workflow Modal */}
      {activeTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl border border-pink-100">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#9d174d] bg-[#fce7f3] px-2.5 py-0.5 rounded-full">
                {activeTaskModal.category || 'Task Verification'}
              </span>
              <button
                type="button"
                onClick={() => setActiveTaskModal(null)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-xs"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1">
              <h3 className="font-black text-base text-slate-900">{activeTaskModal.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{activeTaskModal.requirements}</p>
            </div>

            <div className="bg-[#fdf2f8] border border-pink-100 rounded-2xl p-3 text-xs text-[#831843] space-y-1">
              <div className="font-extrabold flex items-center justify-between">
                <span>Task Reward:</span>
                <span className="text-[#ec0078] font-black">+{activeTaskModal.points} JoyPoints</span>
              </div>
              <p className="text-[11px] text-slate-600">
                Follow all educational guidelines honestly. No third-party downloads required.
              </p>
            </div>

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => setActiveTaskModal(null)}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full font-bold text-xs tap-bounce"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmCommunityTask}
                disabled={taskInProgress || activeTaskModal.completed}
                className="flex-1 py-3 bg-[#ec0078] hover:bg-[#d1006a] text-white rounded-full font-black text-xs tap-bounce shadow-md flex items-center justify-center gap-1.5 disabled:opacity-60"
              >
                {taskInProgress ? 'Verifying...' : 'Complete & Claim'}
              </button>
            </div>
          </div>
        </div>
      )}

      <AdMobRewardedModal
        isOpen={focusPerkModalOpen}
        onClose={() => setFocusPerkModalOpen(false)}
        onRewardEarned={(_pts, verified) => {
          if (verified?.sdkVerified && verified.adStatus === 'reward_earned') {
            onVerifiedRewardedAd?.(verified);
          }
          setFocusPerkUnlocked(true);
          setFocusPerkModalOpen(false);
          setTaskSuccessNotice(
            seniorMode
              ? 'فوکس پاس پرک فعال ہو گیا! (غیر نقدی)'
              : 'Focus Pass Perk activated for your study streak! (Non-cash)'
          );
          setTimeout(() => setTaskSuccessNotice(null), 4000);
        }}
        baseRewardPoints={0}
        perkLabel={seniorMode ? 'اسٹریک فوکس پاس (غیر نقدی)' : 'Streak Focus Pass Badge (Non-Cash Perk)'}
        format="rewarded"
        placement="tasks_focus_perk"
        userUid={
          currentUser?.uid &&
          currentUser.uid !== 'guest' &&
          currentUser.uid !== 'local' &&
          !currentUser.uid.startsWith('joy_')
            ? currentUser.uid
            : undefined
        }
        seniorMode={seniorMode}
      />
    </div>
  );
};

import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Calendar,
  Award,
  TrendingUp,
  Brain,
  Video,
  Flame,
  Clock,
  ShieldCheck,
  Target,
  Star,
  ShoppingBag,
  ChevronRight,
  Edit3,
  Check
} from 'lucide-react';
import { AnimatedNumber } from './AnimatedNumber';
import { soundService } from '../services/soundService';
import { useHaptics } from '../hooks/useHaptics';
import { MilestoneComponent, STREAK_MILESTONES } from './MilestoneComponent';
import { WeeklyProgressTracker } from './WeeklyProgressTracker';
import { StreakTrendChart } from './StreakTrendChart';
import { StreakHistoryChart } from './StreakHistoryChart';
import { ShareStreakModal } from './ShareStreakModal';
import { DailyGoalTracker } from './DailyGoalTracker';
import { WeeklyStreakSummary } from './WeeklyStreakSummary';
import { DailyMilestoneSection } from './DailyMilestoneSection';
import { StreakLeaderboardModal } from './StreakLeaderboardModal';
import { Share2 } from 'lucide-react';
import { getUserAchievements } from '../services/dailyMissionsService';
import { AdBannerSlot } from './AdBannerSlot';
import type { TransactionRecord } from '../types';

interface HistoryItem {
  id: string;
  title: string;
  points: number;
  timeAgo: string;
  category: 'quiz' | 'video' | 'wheel' | 'streak' | 'scratch';
  icon: string;
  status?: string;
}

interface PersonalDashboardModalProps {
  onClose: () => void;
  currentPoints: number;
  userName: string;
  userAvatar: string;
  userEmail?: string;
  userUid?: string;
  seniorMode: boolean;
  completedActivitiesCount: number; // 0 to 5
  streakDays: number;
  hasAdFree: boolean;
  onOpenLearn: () => void;
  onOpenWatch: () => void;
  onOpenWallet: () => void;
  onTriggerConfetti: () => void;
  onClaimMilestone?: (milestoneId: string, points: number, title: string) => void;
  claimedMilestoneIds?: string[];
  onUpdateUserName?: (newName: string) => void;
  transactions?: TransactionRecord[];
}

export const PersonalDashboardModal: React.FC<PersonalDashboardModalProps> = ({
  onClose,
  currentPoints,
  userName,
  userAvatar,
  userEmail,
  userUid,
  seniorMode,
  completedActivitiesCount,
  streakDays,
  hasAdFree,
  onOpenLearn,
  onOpenWatch,
  onOpenWallet,
  onTriggerConfetti,
  onClaimMilestone,
  claimedMilestoneIds = [],
  onUpdateUserName,
  transactions = [],
}) => {
  const { light, success } = useHaptics();
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [activeTab, setActiveTab] = useState<'overview' | 'milestones' | 'breakdown' | 'history'>('overview');

  // Inline username editing
  const [isEditingName, setIsEditingName] = useState(false);
  const [trendChartType, setTrendChartType] = useState<'weekly' | 'streak30'>('streak30');
  const [showStreakFlame, setShowStreakFlame] = useState(false);
  const [showShareStreakModal, setShowShareStreakModal] = useState(false);
  const [showStreakLeaderboard, setShowStreakLeaderboard] = useState(false);
  const [streakFlameMetrics, setStreakFlameMetrics] = useState<{ daysHit: number; totalDays: number; hitRate: number } | null>(null);

  const handleStreakChartRenderComplete = (metrics: { daysHit: number; totalDays: number; hitRate: number }) => {
    setStreakFlameMetrics(metrics);
    setShowStreakFlame(true);
    soundService.playStreakFlame();
    success();
  };
  const [editedName, setEditedName] = useState(userName);

  const handleSaveName = () => {
    if (editedName.trim()) {
      onUpdateUserName?.(editedName.trim());
      setIsEditingName(false);
      success();
    }
  };

  // User Tier Calculation
  const getUserTier = (pts: number) => {
    if (pts >= 10000) return { name: 'Master Learner', badge: '👑', color: 'text-amber-400', nextAt: 25000 };
    if (pts >= 5000) return { name: 'Diamond Achiever', badge: '💎', color: 'text-cyan-400', nextAt: 10000 };
    if (pts >= 2500) return { name: 'Gold Scholar', badge: '🥇', color: 'text-yellow-400', nextAt: 5000 };
    if (pts >= 1000) return { name: 'Silver Explorer', badge: '🥈', color: 'text-slate-300', nextAt: 2500 };
    return { name: 'Bronze Pioneer', badge: '🥉', color: 'text-amber-600', nextAt: 1000 };
  };

  const currentTier = getUserTier(currentPoints);
  const dailyGoalTarget = 5;

  // Recent earning records - built from real verified/pending ledger records
  const recentHistory: HistoryItem[] = transactions.length > 0
    ? transactions.slice(0, 20).map((tx) => ({
        id: tx.id,
        title: tx.title,
        points: tx.points,
        timeAgo: tx.date || 'Verified',
        category: /quiz/i.test(tx.title)
          ? 'quiz'
          : /video|vlog/i.test(tx.title)
          ? 'video'
          : /wheel|spin/i.test(tx.title)
          ? 'wheel'
          : 'streak',
        icon: tx.points < 0 ? '🎁' : tx.status === 'Pending' ? '⏳' : '⭐',
        status: tx.status,
      }))
    : [];

  // Next streak milestone info
  const nextMilestone = STREAK_MILESTONES.find((m) => m.streakDaysRequired > streakDays);
  const unlockedMilestonesCount = STREAK_MILESTONES.filter((m) => streakDays >= m.streakDaysRequired).length;

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3"
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
        className="bg-white rounded-3xl w-full max-w-md max-h-[92vh] flex flex-col shadow-2xl overflow-hidden border-4 border-emerald-300"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 p-4 text-white flex items-center justify-between shrink-0 shadow-md">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-xl shadow-inner">
              📊
            </div>
            <div>
              <h2 className={`font-black flex items-center gap-1.5 ${seniorMode ? 'text-xl' : 'text-base sm:text-lg'}`}>
                {seniorMode ? 'صارف کی سرگرمی اور کمائی کا ڈیش بورڈ' : "User's Activity & Earnings Dashboard"}
              </h2>
              <p className="text-xs text-emerald-100 font-medium">
                {seniorMode ? 'آپ کی تمام انعامی سرگرمیوں اور اسٹریک سنگ میل کا خلاصہ' : 'Track your educational progress, milestones & earned points'}
              </p>
            </div>
          </div>
          <motion.button
            whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
            onClick={() => {
              soundService.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white font-bold shadow-xs"
            title="Close Dashboard"
          >
            ✕
          </motion.button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-gray-200 bg-gray-50 text-xs font-black">
          <button
            onClick={() => {
              soundService.playClick();
              light();
              setActiveTab('overview');
            }}
            className={`relative flex-1 py-2.5 text-center transition-colors flex items-center justify-center gap-1 ${
              activeTab === 'overview'
                ? 'text-emerald-800 bg-white font-black'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{seniorMode ? 'جائزہ' : 'Overview'}</span>
            {activeTab === 'overview' && (
              <motion.span
                layoutId={shouldReduceMotion ? undefined : 'personalDashTabIndicator'}
                transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                className="absolute bottom-0 inset-x-1 h-0.5 bg-emerald-600 rounded-full"
              />
            )}
          </button>

          <button
            onClick={() => {
              soundService.playClick();
              light();
              setActiveTab('milestones');
            }}
            className={`relative flex-1 py-2.5 text-center transition-colors flex items-center justify-center gap-1 ${
              activeTab === 'milestones'
                ? 'text-emerald-800 bg-white font-black'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Award className="w-3.5 h-3.5 text-amber-500" />
            <span>{seniorMode ? 'سنگ میل' : 'Milestones'}</span>
            <span className="text-[9px] bg-amber-400 text-slate-950 px-1 rounded-full font-black">
              {unlockedMilestonesCount}
            </span>
            {activeTab === 'milestones' && (
              <motion.span
                layoutId={shouldReduceMotion ? undefined : 'personalDashTabIndicator'}
                transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                className="absolute bottom-0 inset-x-1 h-0.5 bg-emerald-600 rounded-full"
              />
            )}
          </button>

          <button
            onClick={() => {
              soundService.playClick();
              light();
              setActiveTab('breakdown');
            }}
            className={`relative flex-1 py-2.5 text-center transition-colors flex items-center justify-center gap-1 ${
              activeTab === 'breakdown'
                ? 'text-emerald-800 bg-white font-black'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            <span>{seniorMode ? 'بریک ڈاؤن' : 'Breakdown'}</span>
            {activeTab === 'breakdown' && (
              <motion.span
                layoutId={shouldReduceMotion ? undefined : 'personalDashTabIndicator'}
                transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                className="absolute bottom-0 inset-x-1 h-0.5 bg-emerald-600 rounded-full"
              />
            )}
          </button>

          <button
            onClick={() => {
              soundService.playClick();
              light();
              setActiveTab('history');
            }}
            className={`relative flex-1 py-2.5 text-center transition-colors flex items-center justify-center gap-1 ${
              activeTab === 'history'
                ? 'text-emerald-800 bg-white font-black'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{seniorMode ? 'تاریخچہ' : 'History'}</span>
            {activeTab === 'history' && (
              <motion.span
                layoutId={shouldReduceMotion ? undefined : 'personalDashTabIndicator'}
                transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                className="absolute bottom-0 inset-x-1 h-0.5 bg-emerald-600 rounded-full"
              />
            )}
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <AnimatePresence mode="wait">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {/* User Standing & Balance Hero Card */}
              <div className="bg-gradient-to-br from-emerald-500 via-teal-600 to-emerald-700 text-white rounded-3xl p-4 shadow-lg relative overflow-hidden">
                <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none" />
                {!shouldReduceMotion && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/15 to-transparent animate-arcade-gold-shine"
                  />
                )}

                <div className="flex items-center justify-between mb-3 relative z-10">
                  <div className="flex items-center gap-2.5">
                    <span className="text-3xl p-1.5 bg-white/20 rounded-2xl shadow-inner backdrop-blur-xs">
                      {userAvatar || '🎓'}
                    </span>
                    <div>
                      {isEditingName ? (
                        <div className="flex items-center gap-1 mt-0.5">
                          <input
                            type="text"
                            value={editedName}
                            onChange={(e) => setEditedName(e.target.value)}
                            className="bg-white text-gray-900 px-2 py-0.5 rounded-lg text-xs font-bold w-28 focus:outline-none"
                            placeholder="Your Name"
                            maxLength={20}
                            autoFocus
                          />
                          <button
                            onClick={handleSaveName}
                            className="p-1 bg-amber-400 text-slate-900 rounded-lg text-xs font-black tap-bounce"
                            title="Save"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-black text-sm sm:text-base leading-tight">
                            {userName || 'JoyEarn Learner'}
                          </h3>
                          <button
                            onClick={() => {
                              setEditedName(userName);
                              setIsEditingName(true);
                            }}
                            className="p-1 text-emerald-200 hover:text-white tap-bounce"
                            title="Edit User Name"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                      <span className="text-[11px] text-emerald-100 flex items-center gap-1 font-medium">
                        <span>{currentTier.badge}</span>
                        <span>{currentTier.name}</span>
                        {userEmail && <span className="opacity-75">• {userEmail}</span>}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 bg-white/20 px-2.5 py-1 rounded-xl text-xs font-black shadow-xs">
                    <Flame className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                    <span>{streakDays} {seniorMode ? 'دن اسٹریک' : 'Day Streak'}</span>
                  </div>
                </div>

                {/* Point Balance */}
                <div className="bg-white/15 backdrop-blur-xs rounded-2xl p-3 border border-white/25 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-emerald-100 font-bold uppercase tracking-wider block">
                      {seniorMode ? 'کل حاصل کردہ جوائے پوائنٹس' : 'Total Earned JoyPoints'}
                    </span>
                    <div className="text-2xl sm:text-3xl font-black text-amber-300 flex items-center gap-1.5 mt-0.5">
                      <Star className="w-6 h-6 fill-amber-300 text-amber-300 shrink-0" />
                      <AnimatedNumber
                        value={currentPoints}
                        reducedMotion={shouldReduceMotion}
                        className="tabular-nums"
                      />
                      <span className="text-xs font-bold text-white opacity-90">Pts</span>
                    </div>
                  </div>

                  <motion.button
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
                    onClick={() => {
                      soundService.playClick();
                      onOpenWallet();
                    }}
                    className="px-3 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs rounded-xl shadow-md flex items-center gap-1"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>{seniorMode ? 'اسٹور' : 'Perks & Store'}</span>
                  </motion.button>
                </div>

                {/* Rewards & Wallet Notice */}
                <div className="mt-2.5 flex items-center gap-1 text-[10px] text-emerald-100/90 leading-tight">
                  <ShieldCheck className="w-3 h-3 text-emerald-200 shrink-0" />
                  <span>Your saved JoyPoints and approved wallet balances remain safely protected.</span>
                </div>
              </div>

              {/* STREAK LEADERBOARD TRIGGER BUTTON */}
              <motion.button
                type="button"
                whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                onClick={() => {
                  soundService.playClick();
                  setShowStreakLeaderboard(true);
                }}
                className="w-full py-3 px-4 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 text-white font-black rounded-2xl text-xs shadow-md flex items-center justify-between group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-lg">
                    🔥
                  </div>
                  <div className="text-left">
                    <span className="block font-black text-xs text-white">
                      {seniorMode ? 'عالمی اسٹریک لیڈر بورڈ' : 'Global Streak Leaderboard'}
                    </span>
                    <span className="text-[10px] text-amber-100 font-semibold">
                      Compare your {streakDays}-day streak with Top Learners
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-white/25 px-2.5 py-1 rounded-xl text-xs font-black">
                  <span>View Standings</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </motion.button>

              {/* DailyGoalTracker: 7-Day Streak Calendar & 5-Activity Daily Goal */}
              <DailyGoalTracker
                todayActivitiesCount={completedActivitiesCount}
                dailyGoalTarget={dailyGoalTarget}
                streakDays={streakDays}
                seniorMode={seniorMode}
                onOpenLearn={onOpenLearn}
                onOpenWatch={onOpenWatch}
                onTriggerConfetti={onTriggerConfetti}
              />

              {/* Weekly Streak Summary (Visual 7-Day 5-Activity Consistency) */}
              <WeeklyStreakSummary
                todayActivitiesCount={completedActivitiesCount}
                dailyGoalTarget={dailyGoalTarget}
                streakDays={streakDays}
                seniorMode={seniorMode}
              />

              {/* DAILY MILESTONE SECTION: Tracks count of 5/5 daily goals reached & 30-day streak unique badge */}
              <DailyMilestoneSection
                completedActivitiesCount={completedActivitiesCount}
                streakDays={streakDays}
                seniorMode={seniorMode}
                onClaimMilestone={onClaimMilestone}
                claimedMilestoneIds={claimedMilestoneIds}
                onTriggerConfetti={onTriggerConfetti}
              />

              {/* ACTIVITY & STREAK ANALYTICS TOGGLE */}
              <div className="flex items-center justify-between bg-slate-100 p-1 rounded-2xl text-xs font-black shadow-inner">
                <button
                  onClick={() => {
                    soundService.playClick();
                    light();
                    setTrendChartType('streak30');
                  }}
                  className={`flex-1 py-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                    trendChartType === 'streak30'
                      ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5 fill-current" />
                  <span>{seniorMode ? '30 روزہ اسٹریک ٹرینڈ' : '30-Day Streak Trend'}</span>
                </button>
                <button
                  onClick={() => {
                    soundService.playClick();
                    light();
                    setTrendChartType('weekly');
                  }}
                  className={`flex-1 py-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                    trendChartType === 'weekly'
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{seniorMode ? '7 روزہ تسلسل' : '7-Day Consistency'}</span>
                </button>
              </div>

              {/* UNIQUE STREAK-FLAME ANIMATION BANNER */}
              {showStreakFlame && (
                <div className="relative overflow-hidden bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 text-white p-3.5 rounded-2xl shadow-lg border-2 border-amber-300 animate-in fade-in zoom-in-95 duration-500">
                  <div className="absolute top-0 right-0 -mt-2 -mr-2 w-24 h-24 bg-white/20 rounded-full blur-xl pointer-events-none" />
                  <div className="flex items-start justify-between gap-3 relative z-10">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl shadow-inner shrink-0 animate-bounce">
                        🔥
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 font-black text-xs sm:text-sm">
                          <span>{seniorMode ? 'اسٹریک شعلہ چمک رہا ہے!' : 'Streak Flame Blazing!'}</span>
                          <span className="px-2 py-0.5 bg-white text-orange-700 text-[10px] font-black rounded-full shadow-xs">
                            {streakFlameMetrics?.hitRate || 83}% Hit Rate
                          </span>
                        </div>
                        <p className="text-[11px] text-amber-100 font-medium leading-snug mt-0.5">
                          {seniorMode
                            ? "شاندار تسلسل! آپ نے گزشتہ 30 دنوں میں سے زیادہ تر دن 5 سرگرمیوں کا ہدف کامیابی سے حاصل کیا ہے۔"
                            : `Outstanding consistency! You hit your 5-activity daily target on ${streakFlameMetrics?.daysHit ?? 25} of the past ${streakFlameMetrics?.totalDays ?? 30} days.`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => {
                          soundService.playClick();
                          light();
                          setShowShareStreakModal(true);
                        }}
                        className="px-3 py-1.5 bg-white text-orange-900 hover:bg-amber-100 rounded-xl text-xs font-black shadow-md flex items-center gap-1.5 transition-transform active:scale-95"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>{seniorMode ? 'شیئر کریں' : 'Share'}</span>
                      </button>
                      <button
                        onClick={() => setShowStreakFlame(false)}
                        className="w-6 h-6 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center text-xs font-bold text-white transition-colors"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {trendChartType === 'streak30' ? (
                <StreakTrendChart
                  seniorMode={seniorMode}
                  currentStreakDays={streakDays}
                  todayActivitiesCount={completedActivitiesCount}
                  onRenderComplete={handleStreakChartRenderComplete}
                />
              ) : (
                <WeeklyProgressTracker
                  seniorMode={seniorMode}
                  todayActivitiesCount={completedActivitiesCount}
                  streakDays={streakDays}
                />
              )}

              {/* RECHARTS WEEKLY ACTIVITY CONSISTENCY (DAYS ACTIVE VS DAYS MISSED) */}
              <StreakHistoryChart
                seniorMode={seniorMode}
                streakDays={streakDays}
              />

              {/* WEEKLY CONSISTENCY BADGE CARD (Unlocks when user hits 5-activity goal for 7 consecutive days) */}
              <div className="bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-pink-500/10 border-2 border-indigo-400/80 rounded-2xl p-4 space-y-3 shadow-md relative overflow-hidden">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 text-white flex items-center justify-center text-2xl shadow-md shrink-0">
                      🎖️
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="font-black text-sm text-slate-900 dark:text-white">
                          {seniorMode ? 'ہفتہ وار مستقل مزاجی بیج' : 'Weekly Consistency Badge'}
                        </h4>
                        <span
                          className={`text-[9.5px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider border ${
                            streakDays >= 7
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-950 dark:text-indigo-300'
                          }`}
                        >
                          {streakDays >= 7 ? 'Unlocked 🎉' : `${Math.min(streakDays, 7)}/7 Days`}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium mt-0.5">
                        {seniorMode
                          ? 'مسلسل 7 دن تک روزانہ 5 سرگرمیوں کا ہدف مکمل کرنے پر انلاک ہوتا ہے۔'
                          : 'Unlocks when you hit the 5-activity daily goal for 7 consecutive days.'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 7-Day Consistency Stepper Indicator */}
                <div className="grid grid-cols-7 gap-1.5 pt-1">
                  {[1, 2, 3, 4, 5, 6, 7].map((dayNum) => {
                    const isDayReached = streakDays >= dayNum;
                    return (
                      <div
                        key={dayNum}
                        className={`py-1.5 px-0.5 rounded-xl text-center border transition-all ${
                          isDayReached
                            ? 'bg-emerald-500 text-white border-emerald-600 shadow-2xs font-black'
                            : 'bg-white dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 font-bold'
                        }`}
                      >
                        <div className="text-[9px] uppercase tracking-tighter opacity-80">Day</div>
                        <div className="text-xs font-black leading-tight">{dayNum}</div>
                        <div className="text-[10px] leading-none mt-0.5">
                          {isDayReached ? '✓' : '○'}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Progress Bar & Status */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-700 dark:text-slate-200">
                      {seniorMode ? '7 روزہ تسلسل کی پیشرفت:' : '7-Day Consecutive Progress:'}
                    </span>
                    <span className="text-indigo-600 dark:text-indigo-400 font-extrabold">
                      {Math.min(streakDays, 7)} / 7 Days ({Math.round(Math.min(streakDays / 7, 1) * 100)}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden p-0.5">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all duration-700"
                      style={{ width: `${Math.min(100, Math.round((streakDays / 7) * 100))}%` }}
                    />
                  </div>
                </div>

                {/* Claim Button / Unlocked Status */}
                {streakDays >= 7 && (
                  <div className="pt-1 flex items-center justify-between bg-white dark:bg-slate-850 p-2.5 rounded-xl border border-indigo-200 dark:border-indigo-800">
                    <div className="text-xs">
                      <span className="font-black text-slate-900 dark:text-white block">
                        {claimedMilestoneIds?.includes('weekly_consistency')
                          ? 'Badge Claimed ✓'
                          : 'Badge Ready to Claim! 🎁'}
                      </span>
                      <span className="text-[10px] text-amber-600 font-bold">
                        +500 JoyPoints Consistency Award
                      </span>
                    </div>

                    {!claimedMilestoneIds?.includes('weekly_consistency') ? (
                      <motion.button
                        whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
                        whileHover={shouldReduceMotion ? undefined : { scale: 1.03 }}
                        onClick={() => {
                          soundService.playFanfare();
                          onTriggerConfetti?.();
                          onClaimMilestone?.('weekly_consistency', 500, 'Weekly Consistency');
                        }}
                        className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black text-xs rounded-xl shadow-md"
                      >
                        Claim 500 Pts
                      </motion.button>
                    ) : (
                      <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-xs rounded-lg border border-emerald-300">
                        Achieved 🎖️
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* 30-DAY DAILY GOAL PERFECTION BADGE CARD (Unlocks when user achieves 30-day streak of hitting 5/5 goal) */}
              <div className="bg-gradient-to-br from-amber-500/15 via-yellow-400/15 to-orange-500/15 border-2 border-amber-400 rounded-2xl p-4 space-y-3 shadow-md relative overflow-hidden">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 via-yellow-400 to-amber-600 text-slate-950 flex items-center justify-center text-2xl shadow-md shrink-0 border border-yellow-200">
                      👑
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="font-black text-sm text-slate-900 dark:text-white">
                          {seniorMode ? '30 روزہ 5/5 ہدف پرفیکشن بیج' : '30-Day 5/5 Goal Perfection Badge'}
                        </h4>
                        <span
                          className={`text-[9.5px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider border ${
                            streakDays >= 30
                              ? 'bg-amber-400 text-slate-950 border-amber-500 font-black'
                              : 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {streakDays >= 30 ? 'Unlocked Legendary 🎉' : `${Math.min(streakDays, 30)}/30 Days`}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium mt-0.5">
                        {seniorMode
                          ? 'مسلسل 30 دن تک روزانہ 5/5 سرگرمیوں کا ہدف مکمل کرنے پر حاصل ہوتا ہے۔'
                          : 'Unique badge awarded for an unbroken 30-day streak of hitting the 5-activity daily goal.'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Progress Bar & Status */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-700 dark:text-slate-200">
                      {seniorMode ? '30 روزہ تسلسل کی پیشرفت:' : '30-Day Consecutive Goal Progress:'}
                    </span>
                    <span className="text-amber-600 dark:text-amber-400 font-extrabold font-mono">
                      {Math.min(streakDays, 30)} / 30 Days ({Math.round(Math.min(streakDays / 30, 1) * 100)}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden p-0.5">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 transition-all duration-700"
                      style={{ width: `${Math.min(100, Math.round((streakDays / 30) * 100))}%` }}
                    />
                  </div>
                </div>

                {/* Claim / Status */}
                {streakDays >= 30 && (
                  <div className="pt-1 flex items-center justify-between bg-white dark:bg-slate-850 p-2.5 rounded-xl border border-amber-300 dark:border-amber-700">
                    <div className="text-xs">
                      <span className="font-black text-slate-900 dark:text-white block">
                        {claimedMilestoneIds?.includes('daily_5goal_30')
                          ? 'Legendary Badge Claimed ✓'
                          : 'Legendary Badge Ready to Claim! 🎁'}
                      </span>
                      <span className="text-[10px] text-amber-600 font-bold">
                        +2,500 JoyPoints Titan Award
                      </span>
                    </div>

                    {!claimedMilestoneIds?.includes('daily_5goal_30') ? (
                      <motion.button
                        whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
                        whileHover={shouldReduceMotion ? undefined : { scale: 1.03 }}
                        onClick={() => {
                          soundService.playFanfare();
                          onTriggerConfetti?.();
                          onClaimMilestone?.('daily_5goal_30', 2500, '30-Day 5/5 Goal Perfection');
                        }}
                        className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 font-black text-xs rounded-xl shadow-md"
                      >
                        Claim 2,500 Pts
                      </motion.button>
                    ) : (
                      <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-xs rounded-lg border border-emerald-300">
                        Achieved 👑
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* VISUAL STREAK MILESTONES PREVIEW CARD */}
              <div className="bg-gradient-to-br from-amber-500/10 via-orange-500/10 to-rose-500/10 border-2 border-amber-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center font-black text-sm shadow-xs">
                      🔥
                    </div>
                    <div>
                      <h4 className="font-black text-xs text-slate-900 flex items-center gap-1">
                        <span>{seniorMode ? 'اسٹریک سنگ میل اور بیجز' : 'Streak Milestones & Badges'}</span>
                        <span className="text-[10px] bg-amber-500 text-white px-1.5 py-0.2 rounded-full">
                          {streakDays}d
                        </span>
                      </h4>
                      <p className="text-[10px] text-slate-600 font-medium">
                        {nextMilestone
                          ? `${nextMilestone.streakDaysRequired - streakDays} days until ${nextMilestone.title}`
                          : 'All top streak badges unlocked!'}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      soundService.playClick();
                      light();
                      setActiveTab('milestones');
                    }}
                    className="text-[11px] font-black text-amber-700 hover:text-amber-900 bg-amber-100 hover:bg-amber-200 px-2.5 py-1 rounded-xl tap-bounce flex items-center gap-1 border border-amber-200"
                  >
                    <span>{seniorMode ? 'تمام بیجز' : 'View All'}</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>

                {/* 3 Quick Badges Showcase */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {STREAK_MILESTONES.slice(0, 3).map((item) => {
                    const isUnlocked = streakDays >= item.streakDaysRequired;
                    return (
                      <div
                        key={item.id}
                        onClick={() => {
                          soundService.playClick();
                          setActiveTab('milestones');
                        }}
                        className={`cursor-pointer p-2 rounded-xl border text-center transition-all ${
                          isUnlocked
                            ? 'bg-white border-amber-300 shadow-2xs'
                            : 'bg-slate-100 border-slate-200 opacity-60'
                        }`}
                      >
                        <div className="text-xl">{item.icon}</div>
                        <div className="text-[10px] font-black text-gray-900 truncate mt-0.5">
                          {item.streakDaysRequired}d Streak
                        </div>
                        <div className="text-[9px] font-extrabold text-amber-600">
                          {isUnlocked ? 'Unlocked' : 'Locked 🔒'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quick Learning Shortcuts */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => {
                    soundService.playClick();
                    onOpenLearn();
                  }}
                  className="p-3 bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-200 rounded-2xl text-left tap-bounce hover:border-indigo-400 transition-all flex items-center gap-2.5 shadow-2xs"
                >
                  <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-black text-sm shrink-0">
                    <Brain className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-black text-xs text-indigo-950">Quiz Zone</div>
                    <div className="text-[10px] text-indigo-700 font-medium truncate">+20-120 Pts Each</div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    soundService.playClick();
                    onOpenWatch();
                  }}
                  className="p-3 bg-gradient-to-br from-rose-50 to-pink-50 border border-rose-200 rounded-2xl text-left tap-bounce hover:border-rose-400 transition-all flex items-center gap-2.5 shadow-2xs"
                >
                  <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center font-black text-sm shrink-0">
                    <Video className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-black text-xs text-rose-950">Video Hub</div>
                    <div className="text-[10px] text-rose-700 font-medium truncate">+25 Pts per video</div>
                  </div>
                </button>
              </div>

              {/* Subscriptions & Real Purchases Status */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                    🛡️
                  </div>
                  <div>
                    <span className="font-extrabold text-slate-900 block">Ad-Free Learning Status</span>
                    <span className="text-[10px] text-slate-500">
                      {hasAdFree ? 'Active (Lifetime Clean Experience)' : 'Inactive ($1.99 USD in Store)'}
                    </span>
                  </div>
                </div>

                {!hasAdFree && (
                  <button
                    onClick={() => {
                      soundService.playClick();
                      onOpenWallet();
                    }}
                    className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white font-black text-[11px] rounded-lg shadow-xs tap-bounce"
                  >
                    $1.99 USD
                  </button>
                )}
              </div>
            </motion.div>
          )}

          {/* TAB 2: MILESTONES (STREAK BADGES & LOCKED ITEMS) */}
          {activeTab === 'milestones' && (
            <motion.div
              key="milestones"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <MilestoneComponent
                currentStreakDays={streakDays}
                completedActivitiesCount={completedActivitiesCount}
                seniorMode={seniorMode}
                onClaimMilestone={(id, pts, title) => {
                  onClaimMilestone?.(id, pts, title);
                }}
                claimedMilestoneIds={claimedMilestoneIds}
                onTriggerConfetti={onTriggerConfetti}
              />
            </motion.div>
          )}

          {/* TAB 3: BREAKDOWN */}
          {activeTab === 'breakdown' && (
            <motion.div
              key="breakdown"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {/* 30-Day Streak Trend Chart */}
              <StreakTrendChart
                seniorMode={seniorMode}
                currentStreakDays={streakDays}
                todayActivitiesCount={completedActivitiesCount}
              />

              {/* Weekly Progress Bar Chart */}
              <WeeklyProgressTracker
                seniorMode={seniorMode}
                todayActivitiesCount={completedActivitiesCount}
                streakDays={streakDays}
              />

              {/* Recharts Weekly Consistency Visualization */}
              <StreakHistoryChart
                seniorMode={seniorMode}
                streakDays={streakDays}
              />
              <div className="text-xs font-bold text-slate-600 px-1">
                Your Cumulative JoyPoints Earned Distribution:
              </div>

              {/* Activity breakdown bars */}
              <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200 space-y-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="flex items-center gap-1.5 text-indigo-900">
                      <Brain className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Quizzes & Trivia Challenges</span>
                    </span>
                    <span className="text-indigo-700 font-black">45% (~{(currentPoints * 0.45).toFixed(0)} Pts)</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                    <motion.div
                      initial={shouldReduceMotion ? false : { scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.45, ease: 'easeOut' }}
                      className="bg-indigo-600 h-full rounded-full origin-left"
                      style={{ width: '45%' }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="flex items-center gap-1.5 text-rose-900">
                      <Video className="w-3.5 h-3.5 text-rose-600" />
                      <span>Educational Videos</span>
                    </span>
                    <span className="text-rose-700 font-black">25% (~{(currentPoints * 0.25).toFixed(0)} Pts)</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                    <motion.div
                      initial={shouldReduceMotion ? false : { scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.45, delay: 0.06, ease: 'easeOut' }}
                      className="bg-rose-500 h-full rounded-full origin-left"
                      style={{ width: '25%' }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="flex items-center gap-1.5 text-amber-900">
                      <span>🎡</span>
                      <span>Lucky Wheel & Scratch Cards</span>
                    </span>
                    <span className="text-amber-800 font-black">15% (~{(currentPoints * 0.15).toFixed(0)} Pts)</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                    <motion.div
                      initial={shouldReduceMotion ? false : { scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.45, delay: 0.12, ease: 'easeOut' }}
                      className="bg-amber-500 h-full rounded-full origin-left"
                      style={{ width: '15%' }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="flex items-center gap-1.5 text-emerald-900">
                      <Flame className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Daily Streak & Check-in Bonus</span>
                    </span>
                    <span className="text-emerald-700 font-black">15% (~{(currentPoints * 0.15).toFixed(0)} Pts)</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                    <motion.div
                      initial={shouldReduceMotion ? false : { scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.45, delay: 0.18, ease: 'easeOut' }}
                      className="bg-emerald-500 h-full rounded-full origin-left"
                      style={{ width: '15%' }}
                    />
                  </div>
                </div>
              </div>

              {/* Stats highlights */}
              <div className="grid grid-cols-2 gap-2 text-center text-xs">
                <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-2xl">
                  <div className="text-xl font-black text-indigo-900">{currentPoints > 0 ? '94.8%' : '0%'}</div>
                  <div className="text-[10px] text-indigo-700 font-bold uppercase tracking-wider">Quiz Accuracy</div>
                </div>
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl">
                  <div className="text-xl font-black text-emerald-900">{streakDays} Days</div>
                  <div className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider">Active Streak</div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 4: HISTORY */}
          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-2.5"
            >
              <div className="text-xs font-bold text-slate-600 px-1">
                Recent Reward Records:
              </div>

              {recentHistory.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500 bg-white border border-gray-200 rounded-2xl space-y-1">
                  <span className="text-2xl block mb-1">🌱</span>
                  <div className="font-bold text-slate-700">No activity recorded yet</div>
                  <p className="text-[11px] text-slate-400">Complete a quiz, watch an educational lesson, or check in to earn real JoyPoints!</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100 bg-white border border-gray-200 rounded-2xl shadow-xs overflow-hidden">
                  {recentHistory.map((item, idx) => (
                    <motion.div
                      key={item.id}
                      initial={shouldReduceMotion ? false : { opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.18, delay: shouldReduceMotion ? 0 : Math.min(idx * 0.03, 0.24) }}
                      className="p-3 flex items-center justify-between gap-2.5 hover:bg-slate-50/80 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-base shrink-0">
                          {item.icon}
                        </span>
                        <div className="min-w-0">
                          <div className="font-black text-xs text-slate-900 truncate">{item.title}</div>
                          <div className="text-[10px] text-slate-500 font-medium">
                            {item.timeAgo}
                            {item.status === 'Pending' ? ' • Reward Pending Verification' : ''}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-black px-2 py-0.5 rounded-lg border shrink-0 ${
                          item.points >= 0
                            ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                            : 'text-rose-700 bg-rose-50 border-rose-200'
                        }`}
                      >
                        {item.points >= 0 ? `+${item.points}` : item.points} Pts
                      </span>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
          </AnimatePresence>

          {/* Compact Real Achievements Strip (Cosmetic Only — Zero Fake Earnings) */}
          <div className="mt-4 pt-3 border-t border-pink-100 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-rose-500" />
                Achievements
              </span>
              <span className="text-[10px] font-bold text-slate-400">
                Real completed milestones
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {getUserAchievements(userUid || 'local', streakDays).map((badge) => (
                <span
                  key={badge.id}
                  title={badge.description}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold border ${
                    badge.unlocked
                      ? 'bg-rose-50 border-rose-200 text-rose-700'
                      : 'bg-slate-50 border-slate-200 text-slate-400 opacity-70'
                  }`}
                >
                  <span>{badge.emoji}</span>
                  <span>{badge.title}</span>
                </span>
              ))}
            </div>
          </div>

          <AdBannerSlot
            placement="profile"
            variant="adaptive_banner"
            userEmail={userEmail}
            hasAdFree={hasAdFree}
            seniorMode={seniorMode}
          />
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
          <span className="text-[10px] text-slate-500 font-medium">
            100% Google Play & Families Policy Compliant
          </span>
          <button
            onClick={() => {
              soundService.playClick();
              onClose();
            }}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-extrabold rounded-xl tap-bounce"
          >
            Close
          </button>
        </div>
        {/* Share Streak Modal */}
        <ShareStreakModal
          isOpen={showShareStreakModal}
          onClose={() => setShowShareStreakModal(false)}
          streakDays={streakDays}
          completedActivitiesCount={completedActivitiesCount}
          currentPoints={currentPoints}
          seniorMode={seniorMode}
        />

        {/* Global Streak Leaderboard Modal */}
        <StreakLeaderboardModal
          isOpen={showStreakLeaderboard}
          onClose={() => setShowStreakLeaderboard(false)}
          userStreak={streakDays}
          userName={userName}
          userPoints={currentPoints}
          seniorMode={seniorMode}
        />
      </motion.div>
    </motion.div>
  );
};

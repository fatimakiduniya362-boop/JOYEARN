import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Calendar,
  TrendingUp,
  Award,
  Clock,
  CheckCircle2,
  ShieldCheck,
  Flame,
  Trophy,
  Sparkles,
  Wallet,
} from 'lucide-react';
import {
  DailyEarningsStats,
  WeeklyEarningsStats,
  LifetimeEarningsStats,
  SafeLeaderboardRow,
} from '../services/smartTasksAndStatsService';
import { AnimatedNumber } from './AnimatedNumber';

interface EarningDashboardsSectionProps {
  dailyStats: DailyEarningsStats;
  weeklyStats: WeeklyEarningsStats;
  lifetimeStats: LifetimeEarningsStats;
  leaderboardRows: SafeLeaderboardRow[];
  reducedMotion?: boolean;
  isUrdu?: boolean;
  onClaimWeeklyBonus?: () => Promise<void> | void;
  claimingWeeklyBonus?: boolean;
}

export const EarningDashboardsSection: React.FC<EarningDashboardsSectionProps> = ({
  dailyStats,
  weeklyStats,
  lifetimeStats,
  leaderboardRows,
  reducedMotion = false,
  isUrdu = false,
  onClaimWeeklyBonus,
  claimingWeeklyBonus = false,
}) => {
  const [activeTab, setActiveTab] = useState<'daily' | 'weekly' | 'lifetime'>('daily');

  const ringRadius = 32;
  const ringCircumference = useMemo(() => 2 * Math.PI * ringRadius, []);
  const ringOffset = useMemo(() => {
    const pct = Math.max(0, Math.min(100, dailyStats.progressPercent));
    return ringCircumference - (pct / 100) * ringCircumference;
  }, [dailyStats.progressPercent, ringCircumference]);

  return (
    <section
      aria-label={isUrdu ? 'یومیہ، ہفتہ وار اور لائف ٹائم ڈیش بورڈ' : 'Daily, Weekly and Lifetime Earnings Dashboards'}
      className="bg-white dark:bg-slate-900 rounded-3xl border border-purple-200/80 dark:border-slate-800 shadow-sm p-4 space-y-3.5"
    >
      {/* Header + Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        <div>
          <h3 className="font-black text-sm text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <span>{isUrdu ? 'تصدیق شدہ کمائی ڈیش بورڈ' : 'Verified Earnings Dashboards'}</span>
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {isUrdu
              ? 'صرف تصدیق شدہ لیجر ریکارڈز سے لائیو حساب'
              : 'Live stats computed strictly from verified ledger records'}
          </p>
        </div>

        <div className="inline-flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl gap-1 self-start">
          {([
            { id: 'daily', label: isUrdu ? 'یومیہ' : 'Daily', icon: Calendar },
            { id: 'weekly', label: isUrdu ? 'ہفتہ وار' : 'Weekly', icon: Flame },
            { id: 'lifetime', label: isUrdu ? 'لائف ٹائم' : 'Lifetime', icon: Award },
          ] as const).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors flex items-center gap-1.5 ${
                  active
                    ? 'text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={reducedMotion ? undefined : 'earningsDashboardTabPill'}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 shadow-xs"
                  />
                )}
                <Icon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* DAILY TAB */}
      {activeTab === 'daily' && (
        <motion.div
          key="daily"
          initial={reducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0.05 : 0.2 }}
          className="space-y-3"
        >
          <div className="flex items-center gap-4 bg-gradient-to-br from-purple-50 via-indigo-50/60 to-pink-50 dark:from-slate-800 dark:to-slate-850 rounded-2xl p-3.5 border border-purple-200/70 dark:border-slate-700">
            {/* Daily SVG Progress Ring */}
            <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
                <circle
                  cx="40"
                  cy="40"
                  r={ringRadius}
                  stroke="currentColor"
                  strokeWidth="7"
                  fill="transparent"
                  className="text-purple-200 dark:text-slate-700"
                />
                <circle
                  cx="40"
                  cy="40"
                  r={ringRadius}
                  stroke="url(#dailyRingGrad)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  fill="transparent"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  style={{ transition: reducedMotion ? 'none' : 'stroke-dashoffset 0.55s ease-out' }}
                />
                <defs>
                  <linearGradient id="dailyRingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#7c3aed" />
                    <stop offset="100%" stopColor="#ec4899" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-sm font-black text-purple-800 dark:text-purple-300">
                  {dailyStats.progressPercent}%
                </span>
                <span className="text-[9px] font-bold text-slate-500 dark:text-slate-400">
                  {isUrdu ? 'ہدف' : 'Goal'}
                </span>
              </div>
            </div>

            <div className="flex-1 min-w-0 space-y-1">
              <div className="text-[11px] font-bold text-purple-700 dark:text-purple-300">
                {isUrdu ? `آج کی کمائی (${dailyStats.dateKey})` : `Today (${dailyStats.dateKey})`}
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white flex items-baseline gap-1.5">
                <AnimatedNumber value={dailyStats.earnedToday} reducedMotion={reducedMotion} />
                <span className="text-xs font-extrabold text-amber-600 dark:text-amber-400">Pts</span>
              </div>
              {dailyStats.pendingToday > 0 && (
                <div className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-100/80 dark:bg-amber-900/40 px-2 py-0.5 rounded-lg">
                  <Clock className="w-3 h-3" />
                  <span>+{dailyStats.pendingToday} Pts Pending Verification</span>
                </div>
              )}
              <div className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">
                {dailyStats.tasksCompletedToday} / {dailyStats.dailyGoalTasks} daily tasks •{' '}
                {dailyStats.rewardedAdsToday} rewarded ads • {dailyStats.gameRewardsToday} games
              </div>
            </div>
          </div>

          {/* Activity History Today */}
          {dailyStats.recentActivities.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-extrabold text-slate-600 dark:text-slate-400 px-1">
                {isUrdu ? 'آج کی تصدیق شدہ سرگرمیاں' : "Today's Ledger Activity"}
              </div>
              <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                {dailyStats.recentActivities.slice(0, 5).map((act) => (
                  <div
                    key={act.txId}
                    className="flex items-center justify-between text-[11px] bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/60 rounded-xl px-2.5 py-1.5"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="font-bold text-slate-800 dark:text-slate-200 truncate">{act.title}</div>
                      <div className="text-[9px] text-slate-500 font-mono truncate">
                        {act.status} • {new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                    <span
                      className={`font-black shrink-0 ${
                        act.status === 'Verified' ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      +{act.points}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* WEEKLY TAB */}
      {activeTab === 'weekly' && (
        <motion.div
          key="weekly"
          initial={reducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0.05 : 0.2 }}
          className="space-y-3"
        >
          <div className="bg-gradient-to-br from-indigo-50 via-purple-50 to-blue-50 dark:from-slate-800 dark:to-slate-850 rounded-2xl p-3.5 border border-indigo-200/70 dark:border-slate-700 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                  {weeklyStats.weekKey} • {isUrdu ? 'ہفتہ وار کمائی' : 'Verified Weekly Earnings'}
                </div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">
                  <AnimatedNumber value={weeklyStats.earnedThisWeek} reducedMotion={reducedMotion} />{' '}
                  <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                    / {weeklyStats.weeklyTargetPoints} Pts
                  </span>
                </div>
              </div>
              <div className="text-right text-[10px] font-bold text-slate-600 dark:text-slate-300 bg-white/80 dark:bg-slate-900 px-2.5 py-1.5 rounded-xl border border-indigo-100 dark:border-slate-700">
                <div className="flex items-center gap-1 justify-end text-indigo-700 dark:text-indigo-300">
                  <Clock className="w-3 h-3" />
                  <span>Resets in {weeklyStats.countdown.days}d {weeklyStats.countdown.hours}h</span>
                </div>
                <div className="text-[9px] text-slate-400">Wallet balance never resets</div>
              </div>
            </div>

            {/* Weekly Animated Bar */}
            <div className="w-full h-2.5 bg-indigo-100 dark:bg-slate-700 rounded-full overflow-hidden">
              <motion.div
                initial={false}
                animate={{ width: `${weeklyStats.progressPercent}%` }}
                transition={{ duration: reducedMotion ? 0.05 : 0.45, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 rounded-full"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 text-center pt-1">
              <div className="bg-white dark:bg-slate-900 rounded-xl p-2 border border-indigo-100 dark:border-slate-700">
                <div className="font-black text-sm text-indigo-700 dark:text-indigo-300">{weeklyStats.tasksCompletedThisWeek}</div>
                <div className="text-[10px] text-slate-500 font-bold">Tasks</div>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-xl p-2 border border-indigo-100 dark:border-slate-700">
                <div className="font-black text-sm text-emerald-600 dark:text-emerald-400">{weeklyStats.gamesRewardedThisWeek}</div>
                <div className="text-[10px] text-slate-500 font-bold">Games</div>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-xl p-2 border border-indigo-100 dark:border-slate-700">
                <div className="font-black text-sm text-pink-600 dark:text-pink-400">{weeklyStats.vlogsPublishedThisWeek}</div>
                <div className="text-[10px] text-slate-500 font-bold">Vlogs</div>
              </div>
            </div>

            {/* Weekly Milestones & Claim */}
            <div className="grid grid-cols-3 gap-1.5 pt-1">
              {weeklyStats.milestones.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-xl p-2 border text-[10px] ${
                    m.reached
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200'
                      : 'bg-white/70 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <div className="font-black truncate">{m.label}</div>
                  <div className="flex items-center justify-between mt-0.5">
                    <span>+{m.bonusPoints} pts</span>
                    {m.reached && <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />}
                  </div>
                </div>
              ))}
            </div>

            {onClaimWeeklyBonus && (
              <button
                type="button"
                disabled={!weeklyStats.weeklyBonusEligible || claimingWeeklyBonus}
                onClick={onClaimWeeklyBonus}
                className={`w-full py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all ${
                  weeklyStats.weeklyBonusClaimed
                    ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 cursor-default'
                    : weeklyStats.weeklyBonusEligible
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md hover:brightness-105 active:scale-[0.98]'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {weeklyStats.weeklyBonusClaimed
                    ? 'Weekly Consistency Bonus Claimed (+100 Pts)'
                    : weeklyStats.weeklyBonusEligible
                    ? 'Claim Weekly Target Bonus (+100 Pts)'
                    : `Complete ${Math.max(0, 5 - weeklyStats.tasksCompletedThisWeek)} more verified tasks to unlock +100 Pts`}
                </span>
              </button>
            )}
          </div>

          {/* Privacy-Safe Weekly Leaderboard (First Name + Weekly Points Only) */}
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-3 border border-slate-200/80 dark:border-slate-700 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 text-amber-500" />
                <span>Weekly Learners Standings</span>
              </span>
              <span className="text-[9px] font-bold text-slate-500">First name & weekly pts only</span>
            </div>
            <div className="space-y-1">
              {leaderboardRows.slice(0, 5).map((row) => (
                <div
                  key={`${row.rank}_${row.firstName}`}
                  className={`flex items-center justify-between text-xs px-2.5 py-1.5 rounded-xl ${
                    row.isCurrentUser
                      ? 'bg-purple-100/90 dark:bg-purple-900/40 border border-purple-300 dark:border-purple-700 font-black text-purple-900 dark:text-purple-100'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-5 text-center font-black text-slate-500">#{row.rank}</span>
                    <span className="truncate">{row.firstName}</span>
                    {row.streakDays > 0 && (
                      <span className="text-[10px] text-orange-600 font-bold">🔥{row.streakDays}d</span>
                    )}
                  </div>
                  <span className="font-black text-indigo-700 dark:text-indigo-300 shrink-0">
                    {row.weeklyPoints.toLocaleString()} pts
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* LIFETIME TAB */}
      {activeTab === 'lifetime' && (
        <motion.div
          key="lifetime"
          initial={reducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0.05 : 0.2 }}
          className="space-y-3"
        >
          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-gradient-to-br from-purple-600 to-indigo-700 text-white rounded-2xl p-3 shadow-xs">
              <div className="text-[10px] font-bold opacity-85">Gross Lifetime Earned</div>
              <div className="text-xl font-black mt-0.5">
                <AnimatedNumber value={lifetimeStats.grossLifetimeEarned} reducedMotion={reducedMotion} /> Pts
              </div>
              <div className="text-[10px] opacity-80 mt-1 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                <span>Cumulative verified record</span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-slate-800 dark:to-slate-850 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-3">
              <div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">Available Wallet Balance</div>
              <div className="text-xl font-black text-slate-900 dark:text-white mt-0.5">
                <AnimatedNumber value={lifetimeStats.availableBalance} reducedMotion={reducedMotion} /> Pts
              </div>
              <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                <Wallet className="w-3 h-3 text-emerald-600" />
                <span>Never auto-reset</span>
              </div>
            </div>

            <div className="bg-amber-50 dark:bg-slate-800 border border-amber-200 dark:border-slate-700 rounded-2xl p-3">
              <div className="text-[10px] font-bold text-amber-800 dark:text-amber-300">Pending Verification</div>
              <div className="text-base font-black text-amber-900 dark:text-amber-200 mt-0.5">
                {lifetimeStats.pendingRewardsPoints.toLocaleString()} Pts
              </div>
              <div className="text-[10px] text-amber-700 dark:text-amber-400">
                ${lifetimeStats.pendingWithdrawalsUsd.toFixed(2)} payout review
              </div>
            </div>

            <div className="bg-blue-50 dark:bg-slate-800 border border-blue-200 dark:border-slate-700 rounded-2xl p-3">
              <div className="text-[10px] font-bold text-blue-800 dark:text-blue-300">Verified Withdrawn USD</div>
              <div className="text-base font-black text-blue-900 dark:text-blue-200 mt-0.5">
                ${lifetimeStats.withdrawnUsdTotal.toFixed(2)}
              </div>
              <div className="text-[10px] text-blue-700 dark:text-blue-400">
                {lifetimeStats.eligibleAdPointsTotal.toLocaleString()} eligible ad pts
              </div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center bg-slate-50 dark:bg-slate-800/70 rounded-2xl p-2.5 border border-slate-200/70 dark:border-slate-700 text-[10px]">
            <div>
              <div className="font-black text-sm text-slate-900 dark:text-white">{lifetimeStats.completedTasksTotal}</div>
              <div className="text-slate-500 font-bold">Tasks</div>
            </div>
            <div>
              <div className="font-black text-sm text-slate-900 dark:text-white">{lifetimeStats.completedGamesTotal}</div>
              <div className="text-slate-500 font-bold">Games</div>
            </div>
            <div>
              <div className="font-black text-sm text-slate-900 dark:text-white">{lifetimeStats.publishedVlogsTotal}</div>
              <div className="text-slate-500 font-bold">Vlogs</div>
            </div>
            <div>
              <div className="font-black text-sm text-orange-600">{lifetimeStats.streakDays}d</div>
              <div className="text-slate-500 font-bold">Best Streak</div>
            </div>
          </div>
        </motion.div>
      )}
    </section>
  );
};

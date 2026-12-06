import { getLocalDateKey } from './learningStreakService';
import {
  PointsLedgerEntry,
  commitTaskRewardPoints,
  AtomicTxResult,
} from './pointsLedgerService';
import { appSettingsService } from './appSettingsService';

export interface EngagementTaskStats {
  quizzesCompletedToday?: number;
  videosWatchedToday?: number;
  gamesPlayedToday?: number;
  quizzesCompletedWeek?: number;
  videosWatchedWeek?: number;
  gamesPlayedWeek?: number;
}

export type TaskVerificationMethod =
  | 'daily_checkin'
  | 'quiz_score'
  | 'video_watch'
  | 'game_win'
  | 'vlog_upload'
  | 'weekly_target';

export type TaskClaimStatus = 'available' | 'in_progress' | 'claimed' | 'pending_verification';

export type FeatureTaskId =
  | 'feature_alphabet'
  | 'feature_numbers'
  | 'feature_bioscience'
  | 'feature_offline_study'
  | 'feature_daily_mission'
  | 'feature_vlog_engage'
  | 'feature_garden_care'
  | 'feature_fun_zone';

export type TaskActionTab =
  | 'learn'
  | 'learn_alphabet'
  | 'learn_numbers'
  | 'learn_bioscience'
  | 'learn_offline'
  | 'daily_mission'
  | 'garden'
  | 'kids'
  | 'watch'
  | 'games'
  | 'vlogs'
  | 'home'
  | 'tasks';

export interface TaskDefinition {
  id: string;
  title: string;
  titleUr: string;
  description: string;
  descriptionUr: string;
  points: number;
  category: 'JOY EARN ACTIVITY TASKS' | 'Learning' | 'Community' | 'Games';
  conditions: string;
  dailyLimit: number;
  weeklyLimit: number;
  verificationMethod: TaskVerificationMethod;
  status: 'active' | 'paused';
  rewardTxId?: string;
  claimStatus: TaskClaimStatus;
  completedCountToday: number;
  completedCountWeek: number;
  targetProgress: number;
  currentProgress: number;
  actionTab?: TaskActionTab;
}

export interface DailyEarningsStats {
  dateKey: string;
  earnedToday: number;
  pendingToday: number;
  tasksCompletedToday: number;
  dailyGoalTasks: number;
  dailyGoalPoints: number;
  progressPercent: number;
  rewardedAdsToday: number;
  gameRewardsToday: number;
  challengesCompletedToday: number;
  recentActivities: Array<{
    txId: string;
    title: string;
    points: number;
    category: string;
    status: string;
    createdAt: string;
  }>;
}

export interface WeeklyMilestone {
  id: string;
  label: string;
  targetTasks: number;
  bonusPoints: number;
  reached: boolean;
  claimed: boolean;
}

export interface WeeklyEarningsStats {
  weekKey: string;
  earnedThisWeek: number;
  pendingThisWeek: number;
  tasksCompletedThisWeek: number;
  gamesRewardedThisWeek: number;
  vlogsPublishedThisWeek: number;
  weeklyTargetPoints: number;
  progressPercent: number;
  weeklyBonusPoints: number;
  weeklyBonusEligible: boolean;
  weeklyBonusClaimed: boolean;
  weeklyBonusTxId: string;
  countdown: {
    days: number;
    hours: number;
    minutes: number;
    resetAtIso: string;
  };
  milestones: WeeklyMilestone[];
}

export interface LifetimeEarningsStats {
  grossLifetimeEarned: number;
  availableBalance: number;
  pendingRewardsPoints: number;
  withdrawnUsdTotal: number;
  pendingWithdrawalsUsd: number;
  eligibleAdPointsTotal: number;
  completedTasksTotal: number;
  completedGamesTotal: number;
  publishedVlogsTotal: number;
  streakDays: number;
}

export interface SafeLeaderboardRow {
  rank: number;
  firstName: string;
  weeklyPoints: number;
  streakDays: number;
  isCurrentUser: boolean;
}

const WEEKLY_CLAIM_KEY_PREFIX = 'joyearn_weekly_bonus_claim_v1_';
const DAILY_FEATURE_ACTIVITY_PREFIX = 'joyearn_daily_feature_activities_v1_';

export function getDailyFeatureActivities(
  uid?: string | null,
  dateKey: string = getLocalDateKey()
): FeatureTaskId[] {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(`${DAILY_FEATURE_ACTIVITY_PREFIX}${uid || 'local'}_${dateKey}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordDailyFeatureActivity(
  uid: string | null | undefined,
  featureId: FeatureTaskId,
  dateKey: string = getLocalDateKey()
): { recorded: boolean; items: FeatureTaskId[] } {
  const existing = getDailyFeatureActivities(uid, dateKey);
  if (existing.includes(featureId)) {
    return { recorded: false, items: existing };
  }
  const next = [...existing, featureId];
  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(
        `${DAILY_FEATURE_ACTIVITY_PREFIX}${uid || 'local'}_${dateKey}`,
        JSON.stringify(next)
      );
      window.dispatchEvent(new CustomEvent('joyearn_feature_activity_updated', { detail: { featureId, dateKey } }));
    } catch {}
  }
  return { recorded: true, items: next };
}

export function getLocalWeekKey(date: Date = new Date()): string {
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const dayNum = (target.getDay() + 6) % 7; // Monday = 0 .. Sunday = 6
  target.setDate(target.getDate() - dayNum + 3); // Thursday of ISO week
  const firstThursday = new Date(target.getFullYear(), 0, 4);
  const firstDayNum = (firstThursday.getDay() + 6) % 7;
  firstThursday.setDate(firstThursday.getDate() - firstDayNum + 3);
  const weekNumber = 1 + Math.round((target.getTime() - firstThursday.getTime()) / (7 * 86400000));
  const padded = String(Math.max(1, Math.min(53, weekNumber))).padStart(2, '0');
  return `${target.getFullYear()}-W${padded}`;
}

export function getLocalDateKeyFromIso(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return getLocalDateKey();
  return getLocalDateKey(parsed);
}

export function getLocalWeekKeyFromIso(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return getLocalWeekKey();
  return getLocalWeekKey(parsed);
}

export function getTimeUntilWeeklyReset(now: Date = new Date()): {
  days: number;
  hours: number;
  minutes: number;
  weekKey: string;
  resetAtIso: string;
} {
  const dayOfWeek = (now.getDay() + 6) % 7; // Mon=0..Sun=6
  const daysUntilMonday = 7 - dayOfWeek;
  const nextMonday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilMonday, 0, 0, 0, 0);
  const diffMs = Math.max(0, nextMonday.getTime() - now.getTime());
  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (24 * 60));
  const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
  const minutes = totalMinutes % 60;
  return {
    days,
    hours,
    minutes,
    weekKey: getLocalWeekKey(now),
    resetAtIso: nextMonday.toISOString(),
  };
}

export function isVerifiedPositiveLedgerEntry(entry: PointsLedgerEntry): boolean {
  if (!entry || typeof entry.points !== 'number' || entry.points <= 0) return false;
  return entry.status === 'verified' || entry.status === 'reconciled' || entry.status === 'admin_adjustment';
}

export function isPendingLedgerEntry(entry: PointsLedgerEntry): boolean {
  return Boolean(entry && entry.status === 'pending_sync' && typeof entry.points === 'number' && entry.points > 0);
}

export function buildJoyEarnActivityTasks(params: {
  transactions: PointsLedgerEntry[];
  todayCompletedIds: string[];
  engagementStats?: EngagementTaskStats | null;
  checkedInToday?: boolean;
  publishedVlogsCount?: number;
  dailyFeatureIds?: string[];
  todayKey?: string;
}): TaskDefinition[] {
  const {
    transactions,
    todayCompletedIds,
    engagementStats,
    checkedInToday,
    publishedVlogsCount = 0,
    dailyFeatureIds = [],
    todayKey = getLocalDateKey(),
  } = params;
  const settings = appSettingsService.getSettings().points;
  const weekKey = getLocalWeekKey();

  const seenTx = new Set<string>();
  const uniqueTxs: PointsLedgerEntry[] = [];
  for (const tx of transactions) {
    if (!tx?.txId || seenTx.has(tx.txId)) continue;
    seenTx.add(tx.txId);
    uniqueTxs.push(tx);
  }

  const countByPrefixToday = (needle: string) =>
    uniqueTxs.filter(
      (t) =>
        getLocalDateKeyFromIso(t.createdAt) === todayKey &&
        (t.activityRef.includes(needle) || t.txId.includes(needle)) &&
        t.points > 0
    );

  const countByPrefixWeek = (needle: string) =>
    uniqueTxs.filter(
      (t) =>
        getLocalWeekKeyFromIso(t.createdAt) === weekKey &&
        (t.activityRef.includes(needle) || t.txId.includes(needle)) &&
        t.points > 0
    );

  const checkinTxsToday = countByPrefixToday('checkin');
  const quizTxsToday = countByPrefixToday('quiz');
  const videoTxsToday = countByPrefixToday('video');
  const gameTxsToday = uniqueTxs.filter(
    (t) =>
      getLocalDateKeyFromIso(t.createdAt) === todayKey &&
      t.points > 0 &&
      /(ludo|block_blast|messy_room|cannon_blast|garden_match|animal_puzzle|rainbow_memory|lucky_wheel|treasure_maze|game_task_)/i.test(
        `${t.activityRef} ${t.txId}`
      )
  );
  const gameTxsWeek = uniqueTxs.filter(
    (t) =>
      getLocalWeekKeyFromIso(t.createdAt) === weekKey &&
      t.points > 0 &&
      /(ludo|block_blast|messy_room|cannon_blast|garden_match|animal_puzzle|rainbow_memory|lucky_wheel|treasure_maze|game_task_)/i.test(
        `${t.activityRef} ${t.txId}`
      )
  );
  const vlogTxsToday = countByPrefixToday('vlog');
  const weekAllTaskTxs = uniqueTxs.filter(
    (t) => getLocalWeekKeyFromIso(t.createdAt) === weekKey && t.points > 0 && t.category !== 'verified_rewarded_ad'
  );

  const resolveClaimStatus = (
    explicitCompleted: boolean,
    matchingTxs: PointsLedgerEntry[]
  ): { claimStatus: TaskClaimStatus; rewardTxId?: string } => {
    const pendingTx = matchingTxs.find((t) => t.status === 'pending_sync');
    if (pendingTx) {
      return { claimStatus: 'pending_verification', rewardTxId: pendingTx.txId };
    }
    const verifiedTx = matchingTxs.find((t) => isVerifiedPositiveLedgerEntry(t));
    if (verifiedTx) {
      return { claimStatus: 'claimed', rewardTxId: verifiedTx.txId };
    }
    if (explicitCompleted) {
      return { claimStatus: 'claimed' };
    }
    return { claimStatus: 'available' };
  };

  const checkinState = resolveClaimStatus(
    Boolean(checkedInToday || todayCompletedIds.includes('daily_checkin')),
    checkinTxsToday
  );
  const quizState = resolveClaimStatus(
    Boolean(todayCompletedIds.includes('daily_quiz') || (engagementStats?.quizzesCompletedToday || 0) >= 1),
    quizTxsToday
  );
  const videoState = resolveClaimStatus(
    Boolean(todayCompletedIds.includes('daily_video') || (engagementStats?.videosWatchedToday || 0) >= 1),
    videoTxsToday
  );
  const gameState = resolveClaimStatus(
    Boolean(todayCompletedIds.includes('ludo_win') || (engagementStats?.gamesPlayedToday || 0) >= 1),
    gameTxsToday
  );
  const vlogState = resolveClaimStatus(
    Boolean(todayCompletedIds.includes('vlog_publish')),
    vlogTxsToday
  );
  const weeklyTxMatches = uniqueTxs.filter(
    (t) => getLocalWeekKeyFromIso(t.createdAt) === weekKey && t.activityRef === 'weekly_target_bonus'
  );
  const weeklyState = resolveClaimStatus(false, weeklyTxMatches);

  return [
    {
      id: 'activity_daily_checkin',
      title: 'Daily Attendance Streak Check-In',
      titleUr: 'روزانہ حاضری چیک ان',
      description: 'Open JoyEarn and record your verified daily learning attendance.',
      descriptionUr: 'روزانہ کی حاضری اور سیکھنے کا تسلسل ریکارڈ کریں۔',
      points: Math.max(10, settings.dailyCheckinPoints || 50),
      category: 'JOY EARN ACTIVITY TASKS',
      conditions: '1 check-in per local calendar day • Zero ad required',
      dailyLimit: 1,
      weeklyLimit: 7,
      verificationMethod: 'daily_checkin',
      status: 'active',
      rewardTxId: checkinState.rewardTxId,
      claimStatus: checkinState.claimStatus,
      completedCountToday: checkinState.claimStatus === 'claimed' ? 1 : 0,
      completedCountWeek: countByPrefixWeek('checkin').length,
      targetProgress: 1,
      currentProgress: checkinState.claimStatus === 'claimed' ? 1 : 0,
      actionTab: 'home',
    },
    {
      id: 'activity_quiz_master',
      title: 'Verified Learning Quiz Completion',
      titleUr: 'مستند تعلیمی کوئز مکمل کریں',
      description: 'Answer a real educational quiz lesson accurately to earn task JoyPoints.',
      descriptionUr: 'تعلیمی کوئز مکمل کر کے تصدیق شدہ جوائے پوائنٹس حاصل کریں۔',
      points: Math.max(10, settings.dailyQuizPoints || 25),
      category: 'JOY EARN ACTIVITY TASKS',
      conditions: 'Requires verified quiz completion • Instant ledger credit',
      dailyLimit: 3,
      weeklyLimit: 21,
      verificationMethod: 'quiz_score',
      status: 'active',
      rewardTxId: quizState.rewardTxId,
      claimStatus: quizState.claimStatus,
      completedCountToday: Math.max(quizTxsToday.length, engagementStats?.quizzesCompletedToday || 0),
      completedCountWeek: countByPrefixWeek('quiz').length,
      targetProgress: 1,
      currentProgress: Math.min(1, Math.max(quizTxsToday.length, engagementStats?.quizzesCompletedToday || 0)),
      actionTab: 'learn',
    },
    {
      id: 'activity_watch_lesson',
      title: 'Educational Video Lesson Focus',
      titleUr: 'تعلیمی ویڈیو سبق دیکھیں',
      description: 'Watch a real educational clip in Watch Studio until completion.',
      descriptionUr: 'تعلیمی ویڈیو مکمل دیکھ کر انعام حاصل کریں۔',
      points: Math.max(10, settings.dailyVideoPoints || 25),
      category: 'JOY EARN ACTIVITY TASKS',
      conditions: 'Verified completion only • No spam skip/views counted',
      dailyLimit: 3,
      weeklyLimit: 21,
      verificationMethod: 'video_watch',
      status: 'active',
      rewardTxId: videoState.rewardTxId,
      claimStatus: videoState.claimStatus,
      completedCountToday: Math.max(videoTxsToday.length, engagementStats?.videosWatchedToday || 0),
      completedCountWeek: countByPrefixWeek('video').length,
      targetProgress: 1,
      currentProgress: Math.min(1, Math.max(videoTxsToday.length, engagementStats?.videosWatchedToday || 0)),
      actionTab: 'watch',
    },
    {
      id: 'activity_game_challenge',
      title: 'Skill Game Victory Challenge',
      titleUr: 'اسکل گیم چیلنج جیتیں',
      description: 'Complete a verified skill game round in Ludo, Block Blast, or Messy Room.',
      descriptionUr: 'لوڈو یا برین گیم راؤنڈ جیت کر تصدیق شدہ پوائنٹس کمائیں۔',
      points: Math.max(15, settings.ludoWinPoints || 50),
      category: 'JOY EARN ACTIVITY TASKS',
      conditions: 'Verified victory/completion event • Animations never inflate score',
      dailyLimit: 3,
      weeklyLimit: 21,
      verificationMethod: 'game_win',
      status: 'active',
      rewardTxId: gameState.rewardTxId,
      claimStatus: gameState.claimStatus,
      completedCountToday: Math.max(gameTxsToday.length, engagementStats?.gamesPlayedToday || 0),
      completedCountWeek: gameTxsWeek.length,
      targetProgress: 1,
      currentProgress: Math.min(1, Math.max(gameTxsToday.length, engagementStats?.gamesPlayedToday || 0)),
      actionTab: 'games',
    },
    {
      id: 'activity_community_vlog',
      title: 'Safe Community Vlog Upload',
      titleUr: 'کمیونٹی وی لاگ اپ لوڈ کریں',
      description: 'Record or select a real video vlog and publish after cloud verification.',
      descriptionUr: 'اصلی ویڈیو وی لاگ اپ لوڈ کر کے کمیونٹی انعام حاصل کریں۔',
      points: Math.max(20, settings.vlogPublishPoints || 50),
      category: 'JOY EARN ACTIVITY TASKS',
      conditions: 'Reward credited strictly after real Cloud Storage + Firestore confirm',
      dailyLimit: 2,
      weeklyLimit: 10,
      verificationMethod: 'vlog_upload',
      status: 'active',
      rewardTxId: vlogState.rewardTxId,
      claimStatus: vlogState.claimStatus,
      completedCountToday: vlogTxsToday.length,
      completedCountWeek: Math.max(countByPrefixWeek('vlog').length, publishedVlogsCount > 0 ? 1 : 0),
      targetProgress: 1,
      currentProgress: vlogTxsToday.length > 0 ? 1 : 0,
      actionTab: 'vlogs',
    },
    {
      id: 'activity_alphabet',
      title: 'English Alphabet A–Z Practice & Quiz',
      titleUr: 'انگریزی حروف تہجی (A-Z) مشق اور کوئز',
      description: 'Answer a Letter Quiz question correctly inside the Alphabet A–Z module.',
      descriptionUr: 'A سے Z ماڈیول میں حروف تہجی کا کوئز مکمل کریں۔',
      points: 15,
      category: 'Learning',
      conditions: '1 verified completion per local calendar day',
      dailyLimit: 1,
      weeklyLimit: 7,
      verificationMethod: 'quiz_score',
      status: 'active',
      claimStatus: dailyFeatureIds.includes('feature_alphabet') ? 'claimed' : 'available',
      completedCountToday: dailyFeatureIds.includes('feature_alphabet') ? 1 : 0,
      completedCountWeek: countByPrefixWeek('feature_alphabet').length + (dailyFeatureIds.includes('feature_alphabet') ? 1 : 0),
      targetProgress: 1,
      currentProgress: dailyFeatureIds.includes('feature_alphabet') ? 1 : 0,
      actionTab: 'learn_alphabet',
    },
    {
      id: 'activity_numbers',
      title: 'Numbers 1–100 & Math Challenge',
      titleUr: 'گنتی 1 تا 100 اور ریاضی چیلنج',
      description: 'Solve a missing-number challenge in the Numbers 1–100 Practice mode.',
      descriptionUr: 'گنتی 1 تا 100 ماڈیول میں ریاضی کا سوال حل کریں۔',
      points: 15,
      category: 'Learning',
      conditions: '1 verified completion per local calendar day',
      dailyLimit: 1,
      weeklyLimit: 7,
      verificationMethod: 'quiz_score',
      status: 'active',
      claimStatus: dailyFeatureIds.includes('feature_numbers') ? 'claimed' : 'available',
      completedCountToday: dailyFeatureIds.includes('feature_numbers') ? 1 : 0,
      completedCountWeek: countByPrefixWeek('feature_numbers').length + (dailyFeatureIds.includes('feature_numbers') ? 1 : 0),
      targetProgress: 1,
      currentProgress: dailyFeatureIds.includes('feature_numbers') ? 1 : 0,
      actionTab: 'learn_numbers',
    },
    {
      id: 'activity_bioscience',
      title: 'Bioscience DNA & Protein Lab',
      titleUr: 'بائیو سائنس ڈی این اے لیب تجربہ',
      description: 'Run a DNA to Protein translation experiment in the Bioscience Explorer.',
      descriptionUr: 'بائیو سائنس لیب میں ڈی این اے سے پروٹین بنانے کا تجربہ کریں۔',
      points: 20,
      category: 'Learning',
      conditions: '1 verified lab run per local calendar day',
      dailyLimit: 1,
      weeklyLimit: 7,
      verificationMethod: 'quiz_score',
      status: 'active',
      claimStatus: dailyFeatureIds.includes('feature_bioscience') ? 'claimed' : 'available',
      completedCountToday: dailyFeatureIds.includes('feature_bioscience') ? 1 : 0,
      completedCountWeek: countByPrefixWeek('feature_bioscience').length + (dailyFeatureIds.includes('feature_bioscience') ? 1 : 0),
      targetProgress: 1,
      currentProgress: dailyFeatureIds.includes('feature_bioscience') ? 1 : 0,
      actionTab: 'learn_bioscience',
    },
    {
      id: 'activity_offline_study',
      title: 'Offline Learning Pack Study Lesson',
      titleUr: 'آف لائن تعلیمی پیک سبق مکمل کریں',
      description: 'Study any downloaded Offline Learning Pack lesson and answer correctly.',
      descriptionUr: 'آف لائن تعلیمی پیک سے ایک سبق مکمل کریں۔',
      points: 15,
      category: 'Learning',
      conditions: 'Works offline & syncs when online',
      dailyLimit: 1,
      weeklyLimit: 7,
      verificationMethod: 'quiz_score',
      status: 'active',
      claimStatus: dailyFeatureIds.includes('feature_offline_study') ? 'claimed' : 'available',
      completedCountToday: dailyFeatureIds.includes('feature_offline_study') ? 1 : 0,
      completedCountWeek: countByPrefixWeek('feature_offline_study').length + (dailyFeatureIds.includes('feature_offline_study') ? 1 : 0),
      targetProgress: 1,
      currentProgress: dailyFeatureIds.includes('feature_offline_study') ? 1 : 0,
      actionTab: 'learn_offline',
    },
    {
      id: 'activity_daily_mission',
      title: 'Daily Fun Mission (Quiz / Puzzle / Brain)',
      titleUr: 'روزانہ تفریحی مشن مکمل کریں',
      description: 'Complete Quick Quiz Battle, Picture Puzzle, or Brain Challenge mission.',
      descriptionUr: 'کوئز بیٹل، پکچر پزل یا برین چیلنج مکمل کریں۔',
      points: 25,
      category: 'JOY EARN ACTIVITY TASKS',
      conditions: 'Resets daily at local midnight',
      dailyLimit: 1,
      weeklyLimit: 7,
      verificationMethod: 'quiz_score',
      status: 'active',
      claimStatus: dailyFeatureIds.includes('feature_daily_mission') ? 'claimed' : 'available',
      completedCountToday: dailyFeatureIds.includes('feature_daily_mission') ? 1 : 0,
      completedCountWeek: countByPrefixWeek('daily_mission').length + (dailyFeatureIds.includes('feature_daily_mission') ? 1 : 0),
      targetProgress: 1,
      currentProgress: dailyFeatureIds.includes('feature_daily_mission') ? 1 : 0,
      actionTab: 'daily_mission',
    },
    {
      id: 'activity_vlog_engage',
      title: 'Like or Comment on a Public Vlog',
      titleUr: 'پبلک وی لاگ کو لائک یا کمنٹ کریں',
      description: 'Interact positively with any community vlog in the Watch/Vlog feed.',
      descriptionUr: 'کسی پبلک وی لاگ کو لائک کریں یا مثبت کمنٹ لکھیں۔',
      points: 15,
      category: 'Community',
      conditions: 'Verified public vlog engagement • Non-cash Activity XP',
      dailyLimit: 1,
      weeklyLimit: 7,
      verificationMethod: 'vlog_upload',
      status: 'active',
      claimStatus: dailyFeatureIds.includes('feature_vlog_engage') ? 'claimed' : 'available',
      completedCountToday: dailyFeatureIds.includes('feature_vlog_engage') ? 1 : 0,
      completedCountWeek: countByPrefixWeek('feature_vlog_engage').length + (dailyFeatureIds.includes('feature_vlog_engage') ? 1 : 0),
      targetProgress: 1,
      currentProgress: dailyFeatureIds.includes('feature_vlog_engage') ? 1 : 0,
      actionTab: 'vlogs',
    },
    {
      id: 'activity_garden_care',
      title: 'Virtual Garden Care',
      titleUr: 'ورچوئل گارڈن کی دیکھ بھال',
      description: 'Water a flower or plant a new seed inside Joy Virtual Garden.',
      descriptionUr: 'اپنے ورچوئل باغ میں پودوں کو پانی دیں یا نیا بیج بوئیں۔',
      points: 10,
      category: 'JOY EARN ACTIVITY TASKS',
      conditions: '1 daily garden care action',
      dailyLimit: 1,
      weeklyLimit: 7,
      verificationMethod: 'daily_checkin',
      status: 'active',
      claimStatus: dailyFeatureIds.includes('feature_garden_care') ? 'claimed' : 'available',
      completedCountToday: dailyFeatureIds.includes('feature_garden_care') ? 1 : 0,
      completedCountWeek: countByPrefixWeek('feature_garden_care').length + (dailyFeatureIds.includes('feature_garden_care') ? 1 : 0),
      targetProgress: 1,
      currentProgress: dailyFeatureIds.includes('feature_garden_care') ? 1 : 0,
      actionTab: 'garden',
    },
    {
      id: 'activity_fun_zone',
      title: 'Fun Zone Creative & Phonics Activity',
      titleUr: 'فن زون تعلیمی و تخلیقی سرگرمی',
      description: 'Practice phonics cards, animal sounds, or Magic Paint in Fun Zone.',
      descriptionUr: 'فن زون میں فونکس، جانوروں کی آوازیں یا پینٹنگ سرگرمی کریں۔',
      points: 10,
      category: 'Learning',
      conditions: '1 daily creative activity',
      dailyLimit: 1,
      weeklyLimit: 7,
      verificationMethod: 'daily_checkin',
      status: 'active',
      claimStatus: dailyFeatureIds.includes('feature_fun_zone') ? 'claimed' : 'available',
      completedCountToday: dailyFeatureIds.includes('feature_fun_zone') ? 1 : 0,
      completedCountWeek: countByPrefixWeek('feature_fun_zone').length + (dailyFeatureIds.includes('feature_fun_zone') ? 1 : 0),
      targetProgress: 1,
      currentProgress: dailyFeatureIds.includes('feature_fun_zone') ? 1 : 0,
      actionTab: 'kids',
    },
    {
      id: 'activity_weekly_consistency',
      title: 'Weekly Consistency Target (5 Verified Tasks)',
      titleUr: 'ہفتہ وار 5 سرگرمیوں کا ہدف',
      description: 'Complete at least 5 verified tasks during the current calendar week.',
      descriptionUr: 'اس ہفتے کم از کم 5 تصدیق شدہ سرگرمیاں مکمل کریں۔',
      points: 100,
      category: 'JOY EARN ACTIVITY TASKS',
      conditions: '1 claim per week • Weekly reset never resets wallet balance',
      dailyLimit: 1,
      weeklyLimit: 1,
      verificationMethod: 'weekly_target',
      status: 'active',
      rewardTxId: weeklyState.rewardTxId,
      claimStatus: weeklyState.claimStatus,
      completedCountToday: 0,
      completedCountWeek: weekAllTaskTxs.length,
      targetProgress: 5,
      currentProgress: Math.min(5, weekAllTaskTxs.length),
      actionTab: 'tasks',
    },
  ];
}

export function computeDailyStats(params: {
  transactions: PointsLedgerEntry[];
  todayPointsState?: number;
  todayCompletedTaskIds?: string[];
  engagementStats?: EngagementTaskStats | null;
  now?: Date;
}): DailyEarningsStats {
  const { transactions, todayPointsState = 0, todayCompletedTaskIds = [], engagementStats, now = new Date() } = params;
  const todayKey = getLocalDateKey(now);
  const seen = new Set<string>();
  let earnedFromVerifiedLedger = 0;
  let pendingToday = 0;
  let rewardedAdsToday = 0;
  let gameRewardsToday = 0;
  let taskEntriesToday = 0;

  const recentActivities: DailyEarningsStats['recentActivities'] = [];

  for (const tx of transactions) {
    if (!tx?.txId || seen.has(tx.txId)) continue;
    seen.add(tx.txId);
    if (getLocalDateKeyFromIso(tx.createdAt) !== todayKey) continue;

    if (isPendingLedgerEntry(tx)) {
      pendingToday += tx.points;
      recentActivities.push({
        txId: tx.txId,
        title: tx.reason,
        points: tx.points,
        category: tx.category || 'task_reward',
        status: 'Reward Pending Verification',
        createdAt: tx.createdAt,
      });
      continue;
    }

    if (isVerifiedPositiveLedgerEntry(tx)) {
      earnedFromVerifiedLedger += tx.points;
      if (tx.category === 'verified_rewarded_ad') {
        rewardedAdsToday += 1;
      } else {
        taskEntriesToday += 1;
        if (/ludo|game|block|cannon|messy|garden|puzzle|memory|wheel|treasure|maze/i.test(`${tx.activityRef} ${tx.reason}`)) {
          gameRewardsToday += 1;
        }
      }
      recentActivities.push({
        txId: tx.txId,
        title: tx.reason,
        points: tx.points,
        category: tx.category || 'task_reward',
        status: 'Verified',
        createdAt: tx.createdAt,
      });
    }
  }

  const earnedToday = Math.max(earnedFromVerifiedLedger, earnedFromVerifiedLedger > 0 ? earnedFromVerifiedLedger : todayPointsState);
  const tasksCompletedToday = Math.max(taskEntriesToday, todayCompletedTaskIds.length);
  const dailyGoalTasks = 5;
  const dailyGoalPoints = 150;
  const progressPercent = Math.min(
    100,
    Math.round(
      Math.max(
        (tasksCompletedToday / dailyGoalTasks) * 100,
        (earnedToday / dailyGoalPoints) * 100
      )
    )
  );

  return {
    dateKey: todayKey,
    earnedToday,
    pendingToday,
    tasksCompletedToday,
    dailyGoalTasks,
    dailyGoalPoints,
    progressPercent,
    rewardedAdsToday,
    gameRewardsToday: Math.max(gameRewardsToday, engagementStats?.gamesPlayedToday || 0),
    challengesCompletedToday: todayCompletedTaskIds.length,
    recentActivities: recentActivities.slice(0, 12),
  };
}

export function computeWeeklyStats(params: {
  uid?: string;
  transactions: PointsLedgerEntry[];
  engagementStats?: EngagementTaskStats | null;
  now?: Date;
}): WeeklyEarningsStats {
  const { uid, transactions, engagementStats, now = new Date() } = params;
  const countdown = getTimeUntilWeeklyReset(now);
  const weekKey = countdown.weekKey;
  const seen = new Set<string>();

  let earnedThisWeek = 0;
  let pendingThisWeek = 0;
  let tasksCompletedThisWeek = 0;
  let gamesRewardedThisWeek = 0;
  let vlogsPublishedThisWeek = 0;
  let weeklyBonusClaimed = false;
  const weeklyBonusTxId = `weekly_bonus_${weekKey}`;

  for (const tx of transactions) {
    if (!tx?.txId || seen.has(tx.txId)) continue;
    seen.add(tx.txId);
    if (tx.txId === weeklyBonusTxId || tx.activityRef === 'weekly_target_bonus') {
      if (getLocalWeekKeyFromIso(tx.createdAt) === weekKey) {
        weeklyBonusClaimed = true;
      }
    }
    if (getLocalWeekKeyFromIso(tx.createdAt) !== weekKey) continue;

    if (isPendingLedgerEntry(tx)) {
      pendingThisWeek += tx.points;
      continue;
    }

    if (isVerifiedPositiveLedgerEntry(tx)) {
      earnedThisWeek += tx.points;
      if (tx.category !== 'verified_rewarded_ad') {
        tasksCompletedThisWeek += 1;
      }
      if (/ludo|game|block|cannon|messy|garden|puzzle|memory|wheel|treasure|maze/i.test(`${tx.activityRef} ${tx.reason}`)) {
        gamesRewardedThisWeek += 1;
      }
      if (/vlog/i.test(`${tx.activityRef} ${tx.reason}`)) {
        vlogsPublishedThisWeek += 1;
      }
    }
  }

  try {
    if (!weeklyBonusClaimed && localStorage.getItem(`${WEEKLY_CLAIM_KEY_PREFIX}${uid || 'local'}_${weekKey}`) === 'true') {
      weeklyBonusClaimed = true;
    }
  } catch {}

  const weeklyTargetPoints = 750;
  const effectiveWeeklyGames = Math.max(gamesRewardedThisWeek, engagementStats?.gamesPlayedWeek || 0);
  const effectiveWeeklyTasks = Math.max(
    tasksCompletedThisWeek,
    (engagementStats?.quizzesCompletedWeek || 0) + (engagementStats?.videosWatchedWeek || 0)
  );
  const weeklyBonusPoints = 100;
  const weeklyBonusEligible = effectiveWeeklyTasks >= 5 && !weeklyBonusClaimed;

  return {
    weekKey,
    earnedThisWeek,
    pendingThisWeek,
    tasksCompletedThisWeek: effectiveWeeklyTasks,
    gamesRewardedThisWeek: effectiveWeeklyGames,
    vlogsPublishedThisWeek,
    weeklyTargetPoints,
    progressPercent: Math.min(100, Math.round((earnedThisWeek / weeklyTargetPoints) * 100)),
    weeklyBonusPoints,
    weeklyBonusEligible,
    weeklyBonusClaimed,
    weeklyBonusTxId,
    countdown: {
      days: countdown.days,
      hours: countdown.hours,
      minutes: countdown.minutes,
      resetAtIso: countdown.resetAtIso,
    },
    milestones: [
      {
        id: 'm_3',
        label: '3 Verified Tasks',
        targetTasks: 3,
        bonusPoints: 30,
        reached: effectiveWeeklyTasks >= 3,
        claimed: effectiveWeeklyTasks >= 3,
      },
      {
        id: 'm_5',
        label: '5 Verified Tasks (Weekly Target)',
        targetTasks: 5,
        bonusPoints: weeklyBonusPoints,
        reached: effectiveWeeklyTasks >= 5,
        claimed: weeklyBonusClaimed,
      },
      {
        id: 'm_10',
        label: '10 Verified Tasks (Champion)',
        targetTasks: 10,
        bonusPoints: 150,
        reached: effectiveWeeklyTasks >= 10,
        claimed: weeklyBonusClaimed && effectiveWeeklyTasks >= 10,
      },
    ],
  };
}

export function computeLifetimeStats(params: {
  availablePoints: number;
  totalEarnedFromVault: number;
  eligiblePoints: number;
  streakDays: number;
  transactions: PointsLedgerEntry[];
  withdrawals: Array<{ status?: string; cashAmount?: number }>;
  publishedVlogsTotal?: number;
}): LifetimeEarningsStats {
  const {
    availablePoints,
    totalEarnedFromVault,
    eligiblePoints,
    streakDays,
    transactions,
    withdrawals,
    publishedVlogsTotal = 0,
  } = params;

  const seen = new Set<string>();
  let verifiedLedgerEarnedSum = 0;
  let pendingRewardsPoints = 0;
  let completedTasksTotal = 0;
  let completedGamesTotal = 0;

  for (const tx of transactions) {
    if (!tx?.txId || seen.has(tx.txId)) continue;
    seen.add(tx.txId);
    if (isPendingLedgerEntry(tx)) {
      pendingRewardsPoints += tx.points;
      continue;
    }
    if (isVerifiedPositiveLedgerEntry(tx)) {
      verifiedLedgerEarnedSum += tx.points;
      if (tx.category !== 'verified_rewarded_ad') {
        completedTasksTotal += 1;
      }
      if (/ludo|game|block|cannon|messy|garden|puzzle|memory|wheel|treasure|maze/i.test(`${tx.activityRef} ${tx.reason}`)) {
        completedGamesTotal += 1;
      }
    }
  }

  let withdrawnUsdTotal = 0;
  let pendingWithdrawalsUsd = 0;
  for (const w of withdrawals) {
    const amt = typeof w.cashAmount === 'number' && Number.isFinite(w.cashAmount) ? Math.max(0, w.cashAmount) : 0;
    const st = String(w.status || '').toLowerCase();
    if (st === 'paid' || st === 'verified' || st === 'approved') {
      withdrawnUsdTotal += amt;
    } else if (st === 'submitted' || st === 'pending' || st === 'under review') {
      pendingWithdrawalsUsd += amt;
    }
  }

  return {
    grossLifetimeEarned: Math.max(totalEarnedFromVault, availablePoints, verifiedLedgerEarnedSum),
    availableBalance: Math.max(0, availablePoints),
    pendingRewardsPoints,
    withdrawnUsdTotal: +withdrawnUsdTotal.toFixed(2),
    pendingWithdrawalsUsd: +pendingWithdrawalsUsd.toFixed(2),
    eligibleAdPointsTotal: Math.max(0, eligiblePoints),
    completedTasksTotal,
    completedGamesTotal,
    publishedVlogsTotal,
    streakDays: Math.max(0, streakDays),
  };
}

/**
 * Privacy-safe weekly leaderboard: returns strictly first names + weekly points + streak.
 * Never exposes email, UID, withdrawal records, or wallet cash balances.
 */
export function getPrivacySafeWeeklyLeaderboard(params: {
  currentUserDisplayName?: string | null;
  currentUserWeeklyPoints: number;
  currentUserStreak: number;
  rawRows?: Array<{ displayName?: string | null; points?: number; streakDays?: number }>;
}): SafeLeaderboardRow[] {
  const firstNameOf = (name?: string | null) => {
    const cleaned = String(name || 'Learner').trim().split(/\s+/)[0] || 'Learner';
    return cleaned.replace(/[^a-zA-Z0-9\u0600-\u06FF_-]/g, '').slice(0, 18) || 'Learner';
  };

  const myName = firstNameOf(params.currentUserDisplayName || 'You');
  const entries: Array<{ firstName: string; weeklyPoints: number; streakDays: number; isCurrentUser: boolean }> = [
    {
      firstName: myName,
      weeklyPoints: Math.max(0, Math.round(params.currentUserWeeklyPoints)),
      streakDays: Math.max(0, Math.round(params.currentUserStreak)),
      isCurrentUser: true,
    },
  ];

  if (Array.isArray(params.rawRows)) {
    for (const row of params.rawRows) {
      const fn = firstNameOf(row.displayName);
      if (!fn || fn === myName) continue;
      entries.push({
        firstName: fn,
        weeklyPoints: Math.max(0, Math.round(row.points || 0)),
        streakDays: Math.max(0, Math.round(row.streakDays || 0)),
        isCurrentUser: false,
      });
    }
  }

  entries.sort((a, b) => b.weeklyPoints - a.weeklyPoints);
  return entries.slice(0, 10).map((item, idx) => ({
    rank: idx + 1,
    ...item,
  }));
}

export async function claimWeeklyRewardBonus(params: {
  uid?: string;
  weekKey: string;
  verifiedTasksThisWeek: number;
  email?: string | null;
  displayName?: string | null;
}): Promise<AtomicTxResult> {
  if (params.verifiedTasksThisWeek < 5) {
    return {
      status: 'rejected',
      txId: `weekly_bonus_${params.weekKey}`,
      balance: 0,
      totalEarned: 0,
      reason: 'Complete at least 5 verified tasks this week before claiming the weekly target bonus.',
    };
  }
  const txId = `weekly_bonus_${params.weekKey}`;
  const res = await commitTaskRewardPoints({
    uid: params.uid,
    txId,
    pointsDelta: 100,
    reason: `Weekly Consistency Target Bonus (${params.weekKey})`,
    activityRef: 'weekly_target_bonus',
    email: params.email,
    displayName: params.displayName,
  });
  if (res.status === 'committed' || res.status === 'duplicate') {
    try {
      localStorage.setItem(`${WEEKLY_CLAIM_KEY_PREFIX}${params.uid || 'local'}_${params.weekKey}`, 'true');
    } catch {}
  }
  return res;
}

/**
 * ============================================================================
 * TREASURE MAZE ESCAPE — STRICT AD-GATED REWARDED & INTERSTITIAL AD SERVICE
 * ============================================================================
 * - Every Daily Reward / Watch Ad & Earn Bonus claim MUST invoke Google AdMob
 *   rewarded ads via adMobManager.showNativeRewarded and WAIT for a verified
 *   `reward_earned` callback before granting ANY coins or XP.
 * - On ad failure, early dismissal, unavailability, or duplicate nonce:
 *   grants 0 points/coins, does NOT mark daily reward claimed, and surfaces
 *   clear error + retry messaging.
 * - Strictly non-cash: uses `daily_reward` / `activity_xp` categories in
 *   pointsLedgerService and NEVER increments `eligiblePoints`,
 *   `totalEligiblePointsEarned`, `convertedDollarBalance`, or `approvedBalanceUSD`.
 */

import { adMobManager } from './adMobService';
import {
  AtomicTxResult,
  commitAtomicPointsTransaction,
} from './pointsLedgerService';
import { getLocalDateKey } from './learningStreakService';
import {
  TREASURE_MAZE_DAILY_REWARD_COINS,
  TREASURE_MAZE_DAILY_REWARD_XP,
  TREASURE_MAZE_MAX_BONUS_ADS_PER_DAY,
  TREASURE_MAZE_WATCH_AD_BONUS_COINS,
  TREASURE_MAZE_WATCH_AD_BONUS_XP,
  TreasureMazeProfileState,
  loadTreasureMazeProfile,
  saveTreasureMazeProfile,
} from './treasureMazeStorage';

export type TreasureMazeRewardedPlacement =
  | 'daily_reward'
  | 'watch_ad_bonus'
  | 'maze_hint_reveal'
  | 'extra_moves_rescue'
  | 'skip_level';

export interface TreasureMazeAdResult {
  status: 'reward_earned' | 'dismissed_no_reward' | 'unavailable' | 'duplicate_blocked';
  txId?: string;
  sdkVerified: boolean;
  placement: TreasureMazeRewardedPlacement;
  errorCode?: string;
  errorDomain?: string;
  errorMessage?: string;
  message: string;
}

export interface AdGatedMazeRewardOutcome {
  granted: boolean;
  adStatus: TreasureMazeAdResult['status'];
  coinsGranted: number;
  xpGranted: number;
  ledgerResult?: AtomicTxResult;
  updatedProfile: TreasureMazeProfileState;
  errorCode?: string;
  errorMessage?: string;
  message: string;
}

export async function showTreasureMazeRewardedAd(params: {
  placement: TreasureMazeRewardedPlacement;
  adNonce: string;
  uid?: string | null;
}): Promise<TreasureMazeAdResult> {
  const { placement, adNonce, uid } = params;

  const outcome = await adMobManager.showNativeRewarded(`treasure_maze_${placement}`, adNonce, {
    format: 'rewarded',
    userUid: uid || null,
    perkType: placement,
  });

  if (outcome.status === 'reward_earned') {
    return {
      status: 'reward_earned',
      txId: outcome.txId || adNonce,
      sdkVerified: Boolean(outcome.sdkVerified),
      placement,
      message: 'Rewarded ad completed!',
    };
  }
  if (outcome.status === 'duplicate_blocked') {
    return {
      status: 'duplicate_blocked',
      sdkVerified: false,
      placement,
      errorCode: outcome.errorCode || 'DUPLICATE_NONCE',
      errorDomain: outcome.errorDomain,
      errorMessage: outcome.errorMessage || outcome.message,
      message: outcome.message,
    };
  }
  if (outcome.status === 'dismissed_no_reward') {
    return {
      status: 'dismissed_no_reward',
      sdkVerified: false,
      placement,
      errorCode: outcome.errorCode || 'DISMISSED_EARLY',
      errorDomain: outcome.errorDomain,
      errorMessage: outcome.errorMessage || outcome.message,
      message: outcome.message,
    };
  }

  return {
    status: 'unavailable',
    sdkVerified: false,
    placement,
    errorCode: outcome.errorCode || 'NO_FILL',
    errorDomain: outcome.errorDomain,
    errorMessage: outcome.errorMessage || outcome.message,
    message: outcome.message,
  };
}

/**
 * Ad-Gated Daily Reward & Watch-Ad Bonus executor:
 * 1. Validates eligibility (already claimed today / daily ad cap) BEFORE invoking ad.
 * 2. Invokes real AdMob Rewarded Ad & waits for `reward_earned` + `sdkVerified === true`.
 * 3. If ad fails / is dismissed early / is unavailable -> grants 0 points & 0 coins,
 *    and leaves dailyRewardClaimedDate untouched so player can retry cleanly.
 * 4. If verified -> credits non-cash Maze Coins + non-cash `daily_reward` / `activity_xp`
 *    in pointsLedgerService (0 cash / 0 eligiblePoints / 0 USD impact).
 */
export async function executeAdGatedMazeBonusClaim(params: {
  uid?: string | null;
  mode: 'daily_reward' | 'watch_ad_bonus';
  adNonce: string;
  now?: Date;
}): Promise<AdGatedMazeRewardOutcome> {
  const { uid, mode, adNonce, now = new Date() } = params;
  const todayKey = getLocalDateKey(now);
  const currentProfile = loadTreasureMazeProfile(uid);

  if (mode === 'daily_reward' && currentProfile.dailyRewardClaimedDate === todayKey) {
    return {
      granted: false,
      adStatus: 'duplicate_blocked',
      coinsGranted: 0,
      xpGranted: 0,
      updatedProfile: currentProfile,
      message: 'Today’s Daily Reward has already been claimed. Come back tomorrow!',
    };
  }

  if (
    mode === 'watch_ad_bonus' &&
    currentProfile.bonusAdsDateKey === todayKey &&
    currentProfile.bonusAdsWatchedToday >= TREASURE_MAZE_MAX_BONUS_ADS_PER_DAY
  ) {
    return {
      granted: false,
      adStatus: 'unavailable',
      coinsGranted: 0,
      xpGranted: 0,
      updatedProfile: currentProfile,
      message: `Daily bonus ad limit (${TREASURE_MAZE_MAX_BONUS_ADS_PER_DAY}/${TREASURE_MAZE_MAX_BONUS_ADS_PER_DAY}) reached for today.`,
    };
  }

  const adRes = await showTreasureMazeRewardedAd({
    placement: mode,
    adNonce,
    uid,
  });

  if (adRes.status !== 'reward_earned' || !adRes.sdkVerified || !adRes.txId) {
    return {
      granted: false,
      adStatus: adRes.status,
      coinsGranted: 0,
      xpGranted: 0,
      updatedProfile: currentProfile,
      errorCode: adRes.errorCode,
      errorMessage: adRes.errorMessage || adRes.message,
      message: adRes.message || 'Ad did not complete. No reward was granted — tap Retry to try again.',
    };
  }

  const coinsGranted =
    mode === 'daily_reward' ? TREASURE_MAZE_DAILY_REWARD_COINS : TREASURE_MAZE_WATCH_AD_BONUS_COINS;
  const xpGranted =
    mode === 'daily_reward' ? TREASURE_MAZE_DAILY_REWARD_XP : TREASURE_MAZE_WATCH_AD_BONUS_XP;

  const ledgerResult = await commitAtomicPointsTransaction({
    uid: uid || undefined,
    txId: `maze_${mode}_${todayKey}_${adRes.txId}`,
    pointsDelta: xpGranted,
    reason:
      mode === 'daily_reward'
        ? `Treasure Maze Daily Reward (${coinsGranted} Maze Coins + ${xpGranted} XP)`
        : `Treasure Maze Bonus Video (${coinsGranted} Maze Coins + ${xpGranted} XP)`,
    activityRef: mode === 'daily_reward' ? 'treasure_maze_daily_reward' : 'treasure_maze_bonus_xp',
    category: mode === 'daily_reward' ? 'daily_reward' : 'activity_xp',
  });

  if (ledgerResult.status === 'rejected' || ledgerResult.status === 'duplicate') {
    return {
      granted: false,
      adStatus: 'duplicate_blocked',
      coinsGranted: 0,
      xpGranted: 0,
      ledgerResult,
      updatedProfile: currentProfile,
      message: ledgerResult.reason || 'Reward claim already processed.',
    };
  }

  const nextProfile: TreasureMazeProfileState = {
    ...currentProfile,
    coins: currentProfile.coins + coinsGranted,
    activityXpEarned: (currentProfile.activityXpEarned || 0) + xpGranted,
    dailyRewardClaimedDate:
      mode === 'daily_reward' ? todayKey : currentProfile.dailyRewardClaimedDate,
    bonusAdsDateKey: todayKey,
    bonusAdsWatchedToday:
      mode === 'watch_ad_bonus'
        ? (currentProfile.bonusAdsDateKey === todayKey ? currentProfile.bonusAdsWatchedToday : 0) + 1
        : currentProfile.bonusAdsWatchedToday,
    updatedAt: new Date().toISOString(),
  };

  saveTreasureMazeProfile(uid, nextProfile);

  return {
    granted: true,
    adStatus: 'reward_earned',
    coinsGranted,
    xpGranted,
    ledgerResult,
    updatedProfile: nextProfile,
    message: `Unlocked +${coinsGranted} Treasure Coins & +${xpGranted} Non-Cash XP!`,
  };
}

/**
 * Triggers a natural-break interstitial ad ONLY between completed maze levels (every 2 levels),
 * never interrupting active maze puzzle solving.
 */
export async function maybeShowMazeLevelInterstitial(
  completedLevelsInSession: number,
  userEmail?: string | null
): Promise<{ shown: boolean; reason: string }> {
  if (completedLevelsInSession < 2 || completedLevelsInSession % 2 !== 0) {
    return { shown: false, reason: 'cadence_skip' };
  }
  if (adMobManager.isWorkflowBusy()) {
    return { shown: false, reason: 'workflow_busy' };
  }
  if (!adMobManager.canShowInterstitial(userEmail)) {
    return { shown: false, reason: 'cooldown_or_owner_exempt' };
  }
  const res = await adMobManager.showNativeInterstitial(userEmail);
  return {
    shown: res.shown,
    reason: res.shown ? 'shown' : res.error || 'unavailable',
  };
}

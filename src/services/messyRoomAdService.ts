/**
 * ============================================================================
 * MESSY ROOM: FIND & SORT — GOOGLE ADMOB INTEGRATION SERVICE
 * ============================================================================
 * - Connects cleanly to JoyEarn's centralized Smart AdMob Engine
 *   (supports Capacitor AdMob & AndroidAdMob bridge).
 * - NEVER fakes an ad completion or grants rewards before real AdMob
 *   onUserEarnedReward confirmation.
 * - Interstitials appear ONLY between selected completed levels (respecting
 *   cooldown & owner account exemption), never interrupting active play.
 * - Supports Rewarded Ads for: Free Hint, Extra Slot, Continue Level, Bonus Coins.
 */

import { adMobManager } from './adMobService';
import { MessyRoomProfileState, saveMessyRoomProfile } from './messyRoomStorage';

export type MessyRewardedPlacement =
  | 'free_hint'
  | 'extra_slot'
  | 'continue_failed_level'
  | 'bonus_coins'
  | 'daily_calendar_reward';

export interface MessyRewardedAdResult {
  status: 'reward_earned' | 'dismissed_no_reward' | 'unavailable' | 'duplicate_blocked';
  txId?: string;
  sdkVerified?: boolean;
  message: string;
  placement: MessyRewardedPlacement;
}

export function isMessyNativeAdMobAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  const cap = w.Capacitor as { Plugins?: { AdMob?: unknown } } | undefined;
  return Boolean(cap?.Plugins?.AdMob || w.AndroidAdMob || w.admob || w.AdMob);
}

/**
 * Triggers a verified Google AdMob Rewarded Video Ad through Smart Ads Engine.
 * Saves full progress snapshot first so user never loses state.
 */
export async function showMessyRewardedAd(params: {
  placement: MessyRewardedPlacement;
  adNonce: string;
  uid?: string;
  profileSnapshot: MessyRoomProfileState;
}): Promise<MessyRewardedAdResult> {
  const { placement, adNonce, uid, profileSnapshot } = params;

  saveMessyRoomProfile(uid, profileSnapshot);

  const outcome = await adMobManager.showNativeRewarded(`messy_room_${placement}`, adNonce, {
    format: 'rewarded',
    userUid: uid || null,
    perkType: placement,
  });

  if (outcome.status === 'reward_earned') {
    return {
      status: 'reward_earned',
      txId: outcome.txId || `messy_${adNonce}`,
      sdkVerified: Boolean(outcome.sdkVerified),
      placement,
      message: 'Rewarded ad completed! In-game perk unlocked (non-cash).',
    };
  }
  if (outcome.status === 'duplicate_blocked') {
    return {
      status: 'duplicate_blocked',
      placement,
      message: outcome.message,
    };
  }
  if (outcome.status === 'dismissed_no_reward') {
    return {
      status: 'dismissed_no_reward',
      placement,
      message: outcome.message,
    };
  }
  return {
    status: 'unavailable',
    placement,
    message: outcome.message,
  };
}

/**
 * Displays an Interstitial Ad ONLY after selected completed levels (never during active play).
 */
export async function maybeShowMessyLevelInterstitial(
  completedLevelNumber: number,
  userEmail?: string | null
): Promise<{ shown: boolean; reason: string }> {
  if (completedLevelNumber < 2 || completedLevelNumber % 2 !== 0) {
    return { shown: false, reason: 'tutorial_or_cadence_skip' };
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

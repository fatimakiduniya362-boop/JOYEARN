/**
 * ============================================================================
 * CANNON BLAST 3D — GOOGLE ADMOB INTEGRATION SERVICE
 * ============================================================================
 * - Connects cleanly to JoyEarn's centralized Smart AdMob Engine
 *   (supports Capacitor AdMob & AndroidAdMob bridge).
 * - NEVER fakes an ad completion or grants rewards before confirmed AdMob
 *   onUserEarnedReward callback.
 * - Never interrupts active cannon gameplay with ads.
 */

import { adMobManager } from './adMobService';
import { CannonSaveData, saveCannonData } from './cannonStorage';

export type CannonRewardPlacement = 'extra_balls' | 'bonus_coins';

export interface CannonRewardAdOutcome {
  status: 'reward_earned' | 'dismissed_no_reward' | 'unavailable' | 'duplicate_blocked';
  txId?: string;
  sdkVerified?: boolean;
  message: string;
}

export function isCannonNativeAdMobAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, any>;
  return Boolean(w.Capacitor?.Plugins?.AdMob || w.AndroidAdMob || w.admob || w.AdMob);
}

export async function showCannonRewardedAd(params: {
  placement: CannonRewardPlacement;
  adNonce: string;
  uid?: string;
  saveSnapshot: CannonSaveData;
}): Promise<CannonRewardAdOutcome> {
  const { placement, adNonce, uid, saveSnapshot } = params;

  saveCannonData(uid, saveSnapshot);

  const outcome = await adMobManager.showNativeRewarded(`cannon_${placement}`, adNonce, {
    format: 'rewarded',
    userUid: uid || null,
    perkType: placement,
  });

  if (outcome.status === 'reward_earned') {
    return {
      status: 'reward_earned',
      txId: outcome.txId || `cannon_${adNonce}`,
      sdkVerified: Boolean(outcome.sdkVerified),
      message: 'Rewarded ad completed! In-game perk unlocked (non-cash).',
    };
  }
  if (outcome.status === 'duplicate_blocked') {
    return { status: 'duplicate_blocked', message: outcome.message };
  }
  if (outcome.status === 'dismissed_no_reward') {
    return { status: 'dismissed_no_reward', message: outcome.message };
  }
  return {
    status: 'unavailable',
    message: outcome.message,
  };
}

export async function maybeShowCannonInterstitial(
  completedLevel: number,
  userEmail?: string | null
): Promise<{ shown: boolean; reason: string }> {
  if (completedLevel < 2 || completedLevel % 2 !== 0) {
    return { shown: false, reason: 'cadence_skip' };
  }
  if (adMobManager.isWorkflowBusy()) {
    return { shown: false, reason: 'workflow_busy' };
  }
  if (!adMobManager.canShowInterstitial(userEmail)) {
    return { shown: false, reason: 'cooldown_or_owner' };
  }
  const res = await adMobManager.showNativeInterstitial(userEmail);
  return {
    shown: res.shown,
    reason: res.shown ? 'shown' : res.error || 'unavailable',
  };
}

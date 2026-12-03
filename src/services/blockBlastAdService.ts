/**
 * ============================================================================
 * BLOCK BLAST — POLICY-COMPLIANT GOOGLE ADMOB INTEGRATION SERVICE
 * ============================================================================
 * - Delegates all ad loading, interstitials, and rewarded perks to JoyEarn's
 *   centralized Smart AdMob Engine (supports Capacitor AdMob & AndroidAdMob bridge).
 * - NEVER fakes advertisements or grants rewards without a confirmed Google
 *   AdMob onUserEarnedReward callback.
 * - Prevents duplicate rewards via persistent localStorage + Firestore nonce deduplication.
 * - Never interrupts active Block Blast gameplay.
 */

import { adMobManager } from './adMobService';

export interface BlockBlastAdSettings {
  rewardedEnabled: boolean;
  interstitialEnabled: boolean;
  bannerEnabled: boolean;
  interstitialEveryNGames: number;
  maxRescueAdsPerGame: number;
}

export type RewardedAdPlacement = 'extra_space_rescue' | 'second_chance' | 'bonus_coins';

export interface RewardedAdOutcome {
  status: 'reward_earned' | 'dismissed_no_reward' | 'unavailable' | 'duplicate_blocked' | 'disabled';
  rewardToken?: string;
  txId?: string;
  sdkVerified?: boolean;
  message: string;
}

const AD_SETTINGS_KEY = 'joyearn_block_blast_ad_settings_v1';

export const DEFAULT_BLOCK_BLAST_AD_SETTINGS: BlockBlastAdSettings = {
  rewardedEnabled: true,
  interstitialEnabled: true,
  bannerEnabled: true,
  interstitialEveryNGames: 2,
  maxRescueAdsPerGame: 2,
};

export function getBlockBlastAdSettings(): BlockBlastAdSettings {
  if (typeof window === 'undefined') return DEFAULT_BLOCK_BLAST_AD_SETTINGS;
  try {
    const raw = localStorage.getItem(AD_SETTINGS_KEY);
    if (!raw) return DEFAULT_BLOCK_BLAST_AD_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<BlockBlastAdSettings>;
    return {
      rewardedEnabled:
        typeof parsed.rewardedEnabled === 'boolean'
          ? parsed.rewardedEnabled
          : DEFAULT_BLOCK_BLAST_AD_SETTINGS.rewardedEnabled,
      interstitialEnabled:
        typeof parsed.interstitialEnabled === 'boolean'
          ? parsed.interstitialEnabled
          : DEFAULT_BLOCK_BLAST_AD_SETTINGS.interstitialEnabled,
      bannerEnabled:
        typeof parsed.bannerEnabled === 'boolean'
          ? parsed.bannerEnabled
          : DEFAULT_BLOCK_BLAST_AD_SETTINGS.bannerEnabled,
      interstitialEveryNGames: Math.max(
        1,
        Math.min(5, Number(parsed.interstitialEveryNGames) || DEFAULT_BLOCK_BLAST_AD_SETTINGS.interstitialEveryNGames)
      ),
      maxRescueAdsPerGame: Math.max(
        1,
        Math.min(5, Number(parsed.maxRescueAdsPerGame) || DEFAULT_BLOCK_BLAST_AD_SETTINGS.maxRescueAdsPerGame)
      ),
    };
  } catch {
    return DEFAULT_BLOCK_BLAST_AD_SETTINGS;
  }
}

export function saveBlockBlastAdSettings(partial: Partial<BlockBlastAdSettings>): BlockBlastAdSettings {
  const next = {
    ...getBlockBlastAdSettings(),
    ...partial,
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(AD_SETTINGS_KEY, JSON.stringify(next));
    } catch {}
  }
  return next;
}

export function isNativeAdMobBridgeAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as any;
  return Boolean(w.Capacitor?.Plugins?.AdMob || w.AndroidAdMob || w.admob || w.AdMob);
}

/**
 * Requests a genuine Google AdMob Rewarded Video Ad through Smart Ads Engine.
 */
export async function showRealRewardedAd(params: {
  placement: RewardedAdPlacement;
  adNonce: string;
  uid?: string;
  onBeforeShow?: () => void;
}): Promise<RewardedAdOutcome> {
  const { placement, adNonce, uid, onBeforeShow } = params;
  const settings = getBlockBlastAdSettings();

  if (!settings.rewardedEnabled) {
    return {
      status: 'disabled',
      message: 'Rewarded video ads are currently turned off in Settings.',
    };
  }

  onBeforeShow?.();

  const outcome = await adMobManager.showNativeRewarded(`block_blast_${placement}`, adNonce, {
    format: 'rewarded',
    userUid: uid || null,
    perkType: placement,
  });

  if (outcome.status === 'reward_earned') {
    const finalTxId = outcome.txId || `${placement}_${adNonce}`;
    return {
      status: 'reward_earned',
      rewardToken: finalTxId,
      txId: finalTxId,
      sdkVerified: Boolean(outcome.sdkVerified),
      message: 'Rewarded ad completed! In-game perk unlocked (non-cash).',
    };
  }
  if (outcome.status === 'duplicate_blocked') {
    return {
      status: 'duplicate_blocked',
      message: outcome.message,
    };
  }
  if (outcome.status === 'dismissed_no_reward') {
    return {
      status: 'dismissed_no_reward',
      message: outcome.message,
    };
  }
  return {
    status: 'unavailable',
    message: outcome.message,
  };
}

/**
 * Triggers a natural-break interstitial ad ONLY between games via Capacitor or AndroidAdMob bridge.
 */
export async function maybeShowGameInterstitial(
  gamesCompleted: number,
  userEmail?: string | null
): Promise<{ shown: boolean; reason: string }> {
  const settings = getBlockBlastAdSettings();
  if (!settings.interstitialEnabled) {
    return { shown: false, reason: 'interstitial_disabled' };
  }
  if (adMobManager.isWorkflowBusy()) {
    return { shown: false, reason: 'workflow_busy' };
  }
  if (gamesCompleted <= 0 || gamesCompleted % settings.interstitialEveryNGames !== 0) {
    return { shown: false, reason: 'frequency_cap' };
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

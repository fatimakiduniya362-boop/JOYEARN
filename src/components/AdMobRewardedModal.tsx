import React, { useState, useEffect, useRef } from 'react';
import { X, Play, Sparkles, CheckCircle2, ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';
import { adMobManager } from '../services/adMobService';
import { soundService } from '../services/soundService';

export interface VerifiedRewardedAdCallbackPayload {
  txId: string;
  format: 'rewarded' | 'rewarded_interstitial';
  placement: string;
  sdkVerified: true;
  adStatus: 'reward_earned';
}

interface AdMobRewardedModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRewardEarned: (eligiblePointsGranted: number, verifiedAd?: VerifiedRewardedAdCallbackPayload) => void;
  baseRewardPoints?: number;
  perkLabel?: string;
  seniorMode?: boolean;
  format?: 'rewarded' | 'rewarded_interstitial';
  placement?: string;
  userUid?: string | null;
}

/**
 * Verified Optional Rewarded / Rewarded-Interstitial Ad Modal:
 * - Invokes the real Google AdMob native SDK via AndroidAdMob or Capacitor plugin.
 * - NEVER awards cash, dollars, or wallet points (0 wallet points / $0.00 cash).
 * - Unlocks ONLY the disclosed non-cash in-app perk after SDK completion (`status === 'reward_earned'`).
 * - Prevents duplicate claims via unique nonce deduplication.
 */
export const AdMobRewardedModal: React.FC<AdMobRewardedModalProps> = ({
  isOpen,
  onClose,
  onRewardEarned,
  perkLabel,
  seniorMode = false,
  format = 'rewarded',
  placement = 'quiz_hint_unlock',
  userUid = null,
}) => {
  const [isLoadingAd, setIsLoadingAd] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [lastOutcomeStatus, setLastOutcomeStatus] = useState<string | null>(null);
  const [verifiedPayload, setVerifiedPayload] = useState<VerifiedRewardedAdCallbackPayload | null>(null);
  const claimedRef = useRef(false);

  const resolvedPerkLabel =
    perkLabel ||
    (placement.includes('spin')
      ? seniorMode
        ? '1 اضافی لکی اسپن (غیر نقدی)'
        : '1 Extra Bonus Spin (Non-Cash Perk)'
      : seniorMode
      ? '1 اسٹڈی کوئز ہنٹ (غیر نقدی)'
      : '1 Study Quiz Hint (Non-Cash Perk)');

  useEffect(() => {
    if (!isOpen) {
      setIsLoadingAd(false);
      setVerifiedPayload(null);
      setStatusMessage(null);
      setLastOutcomeStatus(null);
      claimedRef.current = false;
      return;
    }
  }, [isOpen]);

  const handleStartWatching = async () => {
    if (isLoadingAd || verifiedPayload) return;
    soundService.playClick();
    setIsLoadingAd(true);
    setStatusMessage(null);
    setLastOutcomeStatus(null);

    const adNonce = `${placement}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const outcome = await adMobManager.showNativeRewarded(placement, adNonce, {
      format,
      userUid,
      perkType: placement || 'in_app_perk',
    });

    setIsLoadingAd(false);

    if (outcome.status === 'reward_earned' && outcome.sdkVerified && outcome.txId) {
      soundService.playFanfare();
      try {
        const cur = parseInt(localStorage.getItem('joyearn_quiz_hints') || '0', 10);
        localStorage.setItem('joyearn_quiz_hints', String(cur + 1));
      } catch {}
      setVerifiedPayload({
        txId: outcome.txId,
        format,
        placement,
        sdkVerified: true,
        adStatus: 'reward_earned',
      });
      setStatusMessage(outcome.message);
      setLastOutcomeStatus('reward_earned');
    } else {
      setLastOutcomeStatus(outcome.status);
      setStatusMessage(outcome.message);
    }
  };

  const handleClaimVerifiedReward = () => {
    if (!verifiedPayload || claimedRef.current) return;
    claimedRef.current = true;
    soundService.playFanfare();
    onRewardEarned(0, verifiedPayload);
    onClose();
  };

  if (!isOpen || !adMobManager.getConfig().adsEnabled) return null;

  const adsConfig = adMobManager.getConfig();
  const customMessage = (adsConfig.rewardedCustomMessage || '').trim();
  const intervalGate = adMobManager.canShowRewardedForPlacement(placement);

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-slate-900 border-2 border-pink-400/70 rounded-3xl p-6 text-white text-center shadow-2xl space-y-5 relative">
        <button
          type="button"
          onClick={onClose}
          disabled={isLoadingAd}
          className="absolute top-4 right-4 w-7 h-7 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center text-xs font-bold tap-bounce"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-pink-500/20 border border-pink-400/40 text-pink-200 rounded-full font-black text-[11px] uppercase tracking-wide">
          <Sparkles className="w-3.5 h-3.5" />
          <span>
            {format === 'rewarded_interstitial'
              ? 'Optional Rewarded Interstitial'
              : 'Optional Rewarded Video Ad'}
          </span>
        </div>

        {!verifiedPayload ? (
          <div className="space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-rose-500 to-pink-500 mx-auto flex items-center justify-center text-3xl shadow-lg">
              🎬
            </div>

            <div className="space-y-1">
              <h3 className="font-black text-base text-white">
                {format === 'rewarded_interstitial'
                  ? seniorMode
                    ? 'اختیاری اشتہار دیکھیں (ان-ایپ پرک)'
                    : `Watch Ad to Unlock ${resolvedPerkLabel}`
                  : seniorMode
                  ? 'ان-ایپ پرک کے لیے مکمل اشتہار دیکھیں'
                  : `Unlock ${resolvedPerkLabel}`}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed px-2">
                {format === 'rewarded_interstitial'
                  ? seniorMode
                    ? 'آپ اختیاری ریوارڈڈ اشتہار دیکھ کر غیر نقدی ان-ایپ پرک حاصل کر سکتے ہیں (0 والٹ پوائنٹس / $0.00)، یا بغیر اشتہار جاری رکھیں۔'
                    : `Optional Disclosure: Watch a short Rewarded Interstitial ad to unlock ${resolvedPerkLabel}. Ads do not grant wallet points or cash ($0.00).`
                  : seniorMode
                  ? 'مکمل ویڈیو دیکھنے پر صرف غیر نقدی ان-ایپ پرک ملے گا (0 والٹ پوائنٹس / $0.00 نقد)۔'
                  : `Complete an optional Google AdMob video to unlock ${resolvedPerkLabel}. Ads never grant wallet points or cash rewards ($0.00).`}
              </p>
            </div>

            {adMobManager.getSdkStatus() === 'external_wrapper_managed' && !statusMessage && (
              <div className="p-3 bg-sky-950/60 border border-sky-500/40 rounded-xl text-[11px] text-sky-100 flex items-start gap-2 text-left">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-sky-400" />
                <span>
                  {seniorMode
                    ? 'ریوارڈڈ ویڈیو اشتہارات آپ کے ایپ ریپر (AppCreator24) کے ذریعے منظم ہوتے ہیں۔ تصدیق شدہ مکمل اشتہار کے بغیر کوئی پرک نہیں ملے گا۔'
                    : 'Rewarded video ads are managed by your app wrapper. No in-app perk is granted until the wrapper verifies ad completion.'}
                </span>
              </div>
            )}

            {customMessage && (
              <div className="p-2.5 bg-indigo-950/60 border border-indigo-500/40 rounded-xl text-[11px] text-indigo-100 text-center">
                {customMessage}
              </div>
            )}

            {!intervalGate.allowed && !statusMessage && (
              <div className="p-3 bg-amber-950/60 border border-amber-600/50 rounded-xl text-[11px] text-amber-200 flex items-start gap-2 text-left">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                <span>{intervalGate.reason || 'This optional rewarded ad is currently on cooldown.'}</span>
              </div>
            )}

            {statusMessage && (
              <div className="p-3 bg-amber-950/60 border border-amber-600/50 rounded-xl text-[11px] text-amber-200 flex items-start gap-2 text-left">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                <span>{statusMessage}</span>
              </div>
            )}

            <div className="p-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-[11px] text-slate-200 flex items-center justify-between gap-2">
              <span className="font-bold">In-App Perk:</span>
              <span className="font-black text-emerald-400 truncate">{resolvedPerkLabel}</span>
            </div>

            {adMobManager.getSdkStatus() !== 'external_wrapper_managed' && (
              <button
                type="button"
                onClick={handleStartWatching}
                disabled={isLoadingAd || !intervalGate.allowed}
                className={`w-full py-3 rounded-xl font-black text-xs shadow-lg tap-bounce flex items-center justify-center gap-2 ${
                  isLoadingAd || !intervalGate.allowed
                    ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-rose-500 to-pink-500 hover:brightness-110 text-white'
                }`}
              >
                {isLoadingAd ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Play className="w-4 h-4 fill-current" />
                )}
                <span>
                  {isLoadingAd
                    ? seniorMode
                      ? 'اشتہار لوڈ ہو رہا ہے...'
                      : 'Loading Google Ad...'
                    : lastOutcomeStatus === 'unavailable' || lastOutcomeStatus === 'dismissed_no_reward'
                    ? seniorMode
                      ? 'دوبارہ کوشش کریں'
                      : 'Retry Ad'
                    : format === 'rewarded_interstitial'
                    ? seniorMode
                      ? 'قبول کریں اور اشتہار دیکھیں'
                      : 'Accept & Watch Ad'
                    : seniorMode
                    ? 'مکمل اشتہار دیکھیں'
                    : 'Watch Ad for Perk'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              disabled={isLoadingAd}
              className="w-full py-2.5 rounded-xl font-bold text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 tap-bounce disabled:opacity-50"
            >
              {lastOutcomeStatus
                ? seniorMode
                  ? 'بغیر اشتہار جاری رکھیں'
                  : 'Continue Without Ad'
                : seniorMode
                ? 'نہیں، بغیر اشتہار جاری رکھیں'
                : 'Decline / Continue Without Ad'}
            </button>
          </div>
        ) : (
          <div className="space-y-4 py-2">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 border-2 border-emerald-400 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <div>
              <h4 className="font-black text-base text-emerald-400">
                {seniorMode ? 'ان-ایپ پرک ان لاک ہو گیا!' : 'In-App Perk Unlocked!'}
              </h4>
              <p className="text-xs text-slate-300 mt-1">
                Verified by Google AdMob SDK • {resolvedPerkLabel} (0 Wallet Pts / $0.00 Cash).
              </p>
            </div>

            <button
              type="button"
              onClick={handleClaimVerifiedReward}
              className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-black rounded-xl text-xs shadow-lg tap-bounce"
            >
              {seniorMode ? 'پرک حاصل کریں' : 'Claim Non-Cash Perk'}
            </button>
          </div>
        )}

        <div className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>Non-Cash In-App Perk Only ($0.00) • Verified before unlock</span>
        </div>
      </div>
    </div>
  );
};


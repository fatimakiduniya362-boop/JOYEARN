import React, { useState, useEffect, useRef } from 'react';
import { X, Play, Sparkles, CheckCircle2, ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';
import { ADMOB_CONFIG, adMobManager } from '../services/adMobService';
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
  seniorMode?: boolean;
  format?: 'rewarded' | 'rewarded_interstitial';
  placement?: string;
  userUid?: string | null;
}

/**
 * Verified Optional Rewarded / Rewarded-Interstitial Ad Modal:
 * - Invokes the real Google AdMob native SDK via AndroidAdMob or Capacitor plugin.
 * - NEVER awards points or perks in browser preview, on dismissal, or on ad failure.
 * - Grants strictly +1 Eligible Reward Point ONLY after SDK confirmation (`status === 'reward_earned'`).
 * - Prevents duplicate claims via unique nonce deduplication.
 */
export const AdMobRewardedModal: React.FC<AdMobRewardedModalProps> = ({
  isOpen,
  onClose,
  onRewardEarned,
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
      perkType: 'eligible_reward_point',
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
    onRewardEarned(1, verifiedPayload);
    onClose();
  };

  if (!isOpen || !adMobManager.getConfig().adsEnabled) return null;

  const unitId =
    format === 'rewarded_interstitial'
      ? ADMOB_CONFIG.REWARDED_INTERSTITIAL_UNIT_ID
      : ADMOB_CONFIG.REWARDED_BENEFIT_UNIT_ID;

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
              ? 'Verified Rewarded Interstitial'
              : 'Verified Rewarded Video Ad'}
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
                    ? 'اختیاری ریوارڈڈ انٹرسٹیشل (+1 اہل پوائنٹ)'
                    : 'Optional Rewarded Interstitial (+1 Eligible Point)'
                  : seniorMode
                  ? 'مکمل اشتہار دیکھیں (+1 اہل پوائنٹ)'
                  : 'Watch Full Ad for +1 Eligible Point'}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed px-2">
                {format === 'rewarded_interstitial'
                  ? seniorMode
                    ? 'آپ اختیاری ریوارڈڈ انٹرسٹیشل اشتہار دیکھ کر +1 اہل پوائنٹ اور +1 اسٹڈی ہنٹ حاصل کر سکتے ہیں، یا بغیر اشتہار جاری رکھیں۔'
                    : 'Introductory Reward Disclosure: Accept to view a short Rewarded Interstitial ad for +1 Eligible Point (10,000 pts = $1.00 USD) and +1 study hint, or decline to return without an ad.'
                  : seniorMode
                  ? 'مکمل گوگل ایڈموب ویڈیو دیکھنے پر +1 پوائنٹ ملتا ہے (10,000 پوائنٹس = $1.00 USD)۔'
                  : 'Complete a verified Google AdMob rewarded ad to earn +1 Eligible Point (10,000 pts = $1.00 USD) and unlock +1 study hint.'}
              </p>
            </div>

            {statusMessage && (
              <div className="p-3 bg-amber-950/60 border border-amber-600/50 rounded-xl text-[11px] text-amber-200 flex items-start gap-2 text-left">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                <span>{statusMessage}</span>
              </div>
            )}

            <div className="p-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-[11px] text-slate-200 flex items-center justify-between">
              <span className="font-bold">Reward Preview:</span>
              <span className="font-black text-emerald-400">+1 Eligible Point (10,000 pts = $1)</span>
            </div>

            <button
              type="button"
              onClick={handleStartWatching}
              disabled={isLoadingAd}
              className={`w-full py-3 rounded-xl font-black text-xs shadow-lg tap-bounce flex items-center justify-center gap-2 ${
                isLoadingAd
                  ? 'bg-slate-800 text-slate-300 cursor-wait'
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
                    ? 'دوبارہ کوشش کریں (+1 Pt)'
                    : 'Retry Ad (+1 Pt)'
                  : format === 'rewarded_interstitial'
                  ? seniorMode
                    ? 'قبول کریں اور اشتہار دیکھیں (+1 Pt)'
                    : 'Accept & Watch Ad (+1 Pt)'
                  : seniorMode
                  ? 'مکمل اشتہار دیکھیں'
                  : 'Watch Verified Ad (+1 Pt)'}
              </span>
            </button>

            {(format === 'rewarded_interstitial' || lastOutcomeStatus === 'unavailable' || lastOutcomeStatus === 'dismissed_no_reward') && (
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
                  ? 'نہیں، واپس جائیں (Decline)'
                  : 'Decline / No Thanks'}
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4 py-2">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 border-2 border-emerald-400 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <div>
              <h4 className="font-black text-base text-emerald-400">
                {seniorMode ? '+1 اہل پوائنٹ تصدیق شدہ!' : '+1 Eligible Point Verified!'}
              </h4>
              <p className="text-xs text-slate-300 mt-1">
                Verified by Google AdMob SDK • +1 Eligible Point (10,000 pts = $1.00 USD).
              </p>
            </div>

            <button
              type="button"
              onClick={handleClaimVerifiedReward}
              className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-black rounded-xl text-xs shadow-lg tap-bounce"
            >
              {seniorMode ? '+1 پوائنٹ حاصل کریں' : 'Collect +1 Eligible Point'}
            </button>
          </div>
        )}

        <div className="text-[10px] text-slate-400 flex flex-col items-center gap-0.5">
          <div className="flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>10,000 Eligible Pts = $1.00 USD • Unit: {unitId.slice(-10)}</span>
          </div>
          <span className="text-[9px] text-slate-500">
            {adMobManager.getAnalyticsReport().ssvEndpointConfigured
              ? 'SSV Verification Endpoint Active'
              : 'SDK Nonce Dedupe Active (SSV Endpoint Unconfigured)'}
          </span>
        </div>
      </div>
    </div>
  );
};


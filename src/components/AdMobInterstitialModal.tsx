import React, { useState, useEffect, useRef } from 'react';
import { X, Megaphone } from 'lucide-react';
import { ADMOB_CONFIG, adMobManager } from '../services/adMobService';
import { soundService } from '../services/soundService';

interface AdMobInterstitialModalProps {
  isOpen: boolean;
  onClose: () => void;
  seniorMode?: boolean;
  userEmail?: string | null;
}

export const AdMobInterstitialModal: React.FC<AdMobInterstitialModalProps> = ({
  isOpen,
  onClose,
  seniorMode = false,
  userEmail = null,
}) => {
  const [countdown, setCountdown] = useState(2);
  const [canClose, setCanClose] = useState(false);
  const [nativeActive, setNativeActive] = useState(false);
  const closedRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const config = adMobManager.getConfig();

  useEffect(() => {
    if (!isOpen) {
      closedRef.current = false;
      setNativeActive(false);
      return;
    }

    let cancelled = false;
    let intervalId: ReturnType<typeof setInterval> | null = null;

    const launch = async () => {
      if (!adMobManager.canShowInterstitial(userEmail)) {
        if (!closedRef.current) {
          closedRef.current = true;
          onCloseRef.current();
        }
        return;
      }

      const nativeRes = await adMobManager.showNativeInterstitial(userEmail);
      if (cancelled) return;

      if (nativeRes.nativeHandled) {
        // Real Google AdMob interstitial already handled natively (shown or recorded real SDK error)
        setNativeActive(true);
        if (!closedRef.current) {
          closedRef.current = true;
          onCloseRef.current();
        }
        return;
      }

      // Honest fallback when running in plain browser preview (zero fabricated impressions)
      adMobManager.setIsAdShowing(true);
      adMobManager.recordAdRequest('interstitial');
      const sdkStatus = adMobManager.getSdkStatus();
      if (sdkStatus === 'offline') {
        adMobManager.recordAdError(
          'interstitial',
          'LOAD_ERROR',
          'Device offline — interstitial skipped.',
          { errorCode: 'OFFLINE', errorDomain: 'joyearn.network' }
        );
      } else {
        adMobManager.recordAdError(
          'interstitial',
          'NO_FILL',
          nativeRes.error || 'Web preview active — native Android AdMob SDK not attached.',
          { errorCode: 'WEB_PREVIEW_NO_SDK', errorDomain: 'joyearn.environment' }
        );
      }

      setCountdown(2);
      setCanClose(false);
      intervalId = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            if (intervalId) clearInterval(intervalId);
            setCanClose(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    };

    void launch();

    return () => {
      cancelled = true;
      if (intervalId) clearInterval(intervalId);
      adMobManager.setIsAdShowing(false);
    };
  }, [isOpen, userEmail]);

  const handleDismiss = () => {
    if (!canClose) return;
    soundService.playClick();
    adMobManager.setIsAdShowing(false);
    if (!closedRef.current) {
      closedRef.current = true;
      onClose();
    }
  };

  if (!isOpen || nativeActive) return null;

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-700 rounded-3xl p-6 text-white text-center shadow-2xl space-y-4 relative">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-400 text-slate-950 rounded-full font-black text-[10px] uppercase tracking-wide">
            <Megaphone className="w-3 h-3" />
            <span>{config.adsEnabled ? 'AdMob Interstitial Break' : 'Learning Break'}</span>
          </div>

          {canClose ? (
            <button
              type="button"
              onClick={handleDismiss}
              className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center text-xs font-bold tap-bounce"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <span className="text-[11px] font-mono text-slate-400">
              {countdown}s
            </span>
          )}
        </div>

        <div className="py-5 px-4 bg-slate-800/80 rounded-2xl border border-slate-700/80 space-y-2.5">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-400 to-rose-500 mx-auto flex items-center justify-center text-2xl shadow-lg">
            🌟
          </div>
          <h4 className="font-black text-base text-white">
            {seniorMode ? 'تعلیمی سنگ میل مکمل!' : 'Milestone Saved!'}
          </h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            {seniorMode
              ? 'اصل گوگل ایڈموب اشتہارات اینڈرائیڈ ایپ میں لوڈ ہوتے ہیں۔'
              : 'Live Google AdMob interstitials deliver inside the installed Android app build.'}
          </p>
        </div>

        <div className="text-[10px] text-slate-500 space-y-0.5">
          <p className="font-mono truncate">Unit: {ADMOB_CONFIG.INTERSTITIAL_UNIT_ID}</p>
          <p>Cooldown protected • Family policy compliant</p>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          disabled={!canClose}
          className={`w-full py-3 rounded-xl font-extrabold text-xs shadow-md tap-bounce transition-all ${
            canClose
              ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:opacity-95'
              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
          }`}
        >
          {canClose
            ? seniorMode
              ? 'جاری رکھیں'
              : 'Continue'
            : `Please wait ${countdown}s...`}
        </button>
      </div>
    </div>
  );
};

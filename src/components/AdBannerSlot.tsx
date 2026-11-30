import React, { useEffect, useId, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { ADMOB_CONFIG, adMobManager } from '../services/adMobService';

export interface AdBannerSlotProps {
  placement: 'home' | 'tasks' | 'learn' | 'vlogs' | 'wallet' | 'games';
  variant?: 'adaptive_banner' | 'native_card';
  userEmail?: string | null;
  hasAdFree?: boolean;
  seniorMode?: boolean;
}

interface NativeAssetPayload {
  headline: string;
  body: string;
  advertiser: string;
  callToAction: string;
}

/**
 * Policy-Compliant Adaptive Banner / Native Slot:
 * - Suppressed completely for owner account, Ad-Free mode, disabled config, or offline state.
 * - Uses real Google AdSense (<ins class="adsbygoogle">) when web publisher ID + adsbygoogle exist.
 * - Coordinates real Android AdMob adaptive banner & native assets inside Android WebView / Capacitor.
 * - Reference-counted banner mount/unmount prevents child tab/modal teardown from hiding the active banner.
 */
export const AdBannerSlot: React.FC<AdBannerSlotProps> = ({
  placement,
  variant = 'adaptive_banner',
  userEmail = null,
  hasAdFree = false,
  seniorMode = false,
}) => {
  const adsenseRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef(false);
  const hadNativeAssetRef = useRef(false);
  const bannerToken = useId();
  const [nativeAsset, setNativeAsset] = useState<NativeAssetPayload | null>(null);

  const config = adMobManager.getConfig();
  const isExempt = adMobManager.isOwnerAdExempt(userEmail) || hasAdFree;
  const sdkStatus = adMobManager.getSdkStatus();
  const format = variant === 'native_card' ? 'native' : 'banner';
  const unitId =
    variant === 'native_card'
      ? ADMOB_CONFIG.NATIVE_UNIT_ID
      : ADMOB_CONFIG.BANNER_HOME_UNIT_ID;

  useEffect(() => {
    let cancelled = false;
    hadNativeAssetRef.current = false;
    if (!config.adsEnabled || isExempt || sdkStatus === 'offline') {
      pushedRef.current = false;
      setNativeAsset(null);
      if (variant === 'adaptive_banner') {
        adMobManager.unregisterBannerMount(bannerToken, placement);
      }
      return;
    }

    if (sdkStatus === 'web_preview_no_native_sdk') {
      adMobManager.markWebPreviewIdle(format);
      return;
    }

    adMobManager.transitionSlotState(format, 'loading');
    adMobManager.recordAdRequest(format);

    if (sdkStatus === 'native_bridge_ready') {
      if (variant === 'adaptive_banner') {
        adMobManager.registerBannerMount(bannerToken, placement);
        adMobManager.syncNativeDiagnostics();
      } else {
        adMobManager.requestNativeAdAsset().then((res) => {
          if (cancelled) return;
          if (res.loaded) {
            hadNativeAssetRef.current = true;
            setNativeAsset({
              headline: res.headline || 'Sponsored Partner',
              body: res.body || '',
              advertiser: res.advertiser || 'Google AdMob',
              callToAction: res.callToAction || 'Learn More',
            });
            adMobManager.recordImpression('native');
          } else {
            adMobManager.transitionSlotState('native', 'idle', 'native_asset_not_loaded');
          }
        });
      }
    } else if (sdkStatus === 'web_adsense_ready' && !pushedRef.current && adsenseRef.current) {
      try {
        pushedRef.current = true;
        const w = window as any;
        (w.adsbygoogle = w.adsbygoogle || []).push({});
        adMobManager.recordAdMatched(format);
        adMobManager.recordAdLoaded(format);
        adMobManager.markSlotLoaded(format);
        adMobManager.recordImpression(format);
      } catch (err: any) {
        pushedRef.current = false;
        adMobManager.scheduleSlotRetry(
          format,
          'LOAD_ERROR',
          err?.message || 'Web AdSense slot push error',
          Date.now(),
          { errorCode: 'ADSENSE_PUSH_ERROR', errorDomain: 'joyearn.adsense' }
        );
      }
    }

    return () => {
      cancelled = true;
      pushedRef.current = false;
      if (sdkStatus === 'native_bridge_ready' && variant === 'adaptive_banner') {
        adMobManager.unregisterBannerMount(bannerToken, placement);
      }
      if (
        (variant === 'adaptive_banner' && adMobManager.getActiveBannerMountCount() === 0) ||
        (variant === 'native_card' && hadNativeAssetRef.current)
      ) {
        if (adMobManager.getSlotHealth()[format]?.state === 'ready') {
          adMobManager.transitionSlotState(format, 'dismissed');
        }
      }
    };
  }, [config.adsEnabled, isExempt, sdkStatus, format, variant, placement, bannerToken]);

  if (!config.adsEnabled || isExempt || sdkStatus === 'offline') {
    return null;
  }

  const isWebAdSense = sdkStatus === 'web_adsense_ready' && Boolean(ADMOB_CONFIG.PUBLISHER_ID);

  return (
    <aside
      aria-label={seniorMode ? 'اشتہار' : 'Advertisement'}
      data-ad-placement={placement}
      data-ad-format={format}
      className="relative z-10 w-full max-w-lg mx-auto px-4 py-1.5 overflow-hidden"
    >
      <div className="w-full min-h-[56px] bg-slate-100/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-2.5 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="px-1.5 py-0.5 bg-amber-400 text-slate-950 font-black text-[9px] rounded uppercase tracking-wider">
            Ad
          </span>
          <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-500" />
            <span>
              {variant === 'native_card'
                ? seniorMode
                  ? 'فیملی اسپانسر کارڈ'
                  : 'Sponsored • Native Unit'
                : seniorMode
                ? 'گوگل ایڈموب بینر'
                : 'Adaptive Banner • Google AdMob'}
            </span>
          </span>
        </div>

        {isWebAdSense ? (
          <ins
            ref={adsenseRef as any}
            className="adsbygoogle block w-full min-h-[50px]"
            data-ad-client={ADMOB_CONFIG.PUBLISHER_ID}
            data-ad-slot={unitId.split('/').pop() || ''}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
        ) : variant === 'native_card' && nativeAsset ? (
          <div className="flex items-center justify-between gap-3 px-2.5 py-2 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                {nativeAsset.headline}
              </div>
              {nativeAsset.body && (
                <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2">
                  {nativeAsset.body}
                </p>
              )}
              <div className="text-[10px] text-slate-400 font-semibold truncate">
                Sponsored by {nativeAsset.advertiser}
              </div>
            </div>
            <span className="px-3 py-1.5 rounded-xl bg-sky-600 text-white font-black text-[11px] shrink-0">
              {nativeAsset.callToAction}
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300">
            <span className="truncate font-semibold">
              {sdkStatus === 'native_bridge_ready'
                ? variant === 'native_card'
                  ? 'Android AdMob Native Slot Active'
                  : 'Android AdMob Adaptive Banner Active'
                : 'AdMob Adaptive Slot (Live inside Android App)'}
            </span>
            <span className="font-mono text-[9.5px] text-slate-400 shrink-0">
              {unitId.slice(-10)}
            </span>
          </div>
        )}
      </div>
    </aside>
  );
};

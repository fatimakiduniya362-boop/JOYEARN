import React, { useEffect, useId, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { ADMOB_CONFIG, adMobManager } from '../services/adMobService';

export interface AdBannerSlotProps {
  placement: 'home' | 'tasks' | 'learn' | 'vlogs' | 'wallet' | 'games' | 'profile' | 'rewards' | 'watch';
  variant?: 'adaptive_banner' | 'native_card';
  userEmail?: string | null;
  hasAdFree?: boolean;
  seniorMode?: boolean;
  reserveNativeSpace?: boolean;
}

interface NativeAssetPayload {
  headline: string;
  body: string;
  advertiser: string;
  callToAction: string;
  hasNativeUiAttached?: boolean;
}

/**
 * Policy-Compliant Adaptive Banner / Native Slot:
 * - Suppressed completely for owner account, Ad-Free mode, disabled config, or offline state.
 * - Uses real Google AdSense (<ins class="adsbygoogle">) when web publisher ID + adsbygoogle exist.
 * - Coordinates real Android AdMob adaptive banner & native assets inside Android WebView / Capacitor.
 * - Reference-counted banner & native mount/unmount prevents child tab/modal teardown from hiding active ads.
 */
export const AdBannerSlot: React.FC<AdBannerSlotProps> = ({
  placement,
  variant = 'adaptive_banner',
  userEmail = null,
  hasAdFree = false,
  seniorMode = false,
  reserveNativeSpace = true,
}) => {
  const adsenseRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef(false);
  const hadNativeAssetRef = useRef(false);
  const bannerToken = useId();
  const [nativeAsset, setNativeAsset] = useState<NativeAssetPayload | null>(null);
  const [adsenseUnfilled, setAdsenseUnfilled] = useState(false);
  const [bannerReady, setBannerReady] = useState<boolean>(
    () => adMobManager.getSlotHealth()?.banner?.state === 'ready'
  );

  const config = adMobManager.getConfig();
  const isSlotEnabled =
    variant === 'native_card'
      ? adMobManager.isNativePlacementEnabled(placement)
      : adMobManager.isBannerActive();
  const bannerPosition = adMobManager.getBannerPosition();
  const bannerSize = adMobManager.getBannerSize();
  const bannerMinHeightClass = bannerSize === 'large' ? 'min-h-[100px]' : 'min-h-[56px]';
  const isExempt = adMobManager.isOwnerAdExempt(userEmail) || hasAdFree;
  const sdkStatus = adMobManager.getSdkStatus();
  const format = variant === 'native_card' ? 'native' : 'banner';
  const unitId =
    variant === 'native_card'
      ? ADMOB_CONFIG.NATIVE_UNIT_ID
      : ADMOB_CONFIG.BANNER_HOME_UNIT_ID;
  const explicitAdSenseSlot =
    variant === 'native_card'
      ? ADMOB_CONFIG.ADSENSE_NATIVE_SLOT
      : ADMOB_CONFIG.ADSENSE_BANNER_SLOT;
  const unitSuffix = unitId.includes('/') ? unitId.split('/').pop()?.trim() || '' : '';
  const adsenseSlotId = explicitAdSenseSlot || (/^\d{10,}$/.test(unitSuffix) ? unitSuffix : '');

  useEffect(() => {
    const syncReady = () => {
      setBannerReady(adMobManager.getSlotHealth()?.banner?.state === 'ready');
    };
    syncReady();
    const unsubscribe = adMobManager.subscribeSlotHealth(syncReady);
    return unsubscribe;
  }, []);

  useEffect(() => {
    let cancelled = false;
    let pollTimer: ReturnType<typeof setInterval> | null = null;
    hadNativeAssetRef.current = false;
    if (!config.adsEnabled || !isSlotEnabled || isExempt || sdkStatus === 'offline') {
      pushedRef.current = false;
      setNativeAsset(null);
      if (variant === 'adaptive_banner') {
        adMobManager.unregisterBannerMount(bannerToken, placement);
      } else {
        adMobManager.unregisterNativeMount(bannerToken, placement);
      }
      return;
    }

    if (sdkStatus === 'external_wrapper_managed') {
      adMobManager.markExternalWrapperManaged(format);
      return;
    }

    if (sdkStatus === 'web_preview_no_native_sdk') {
      adMobManager.markWebPreviewIdle(format);
      return;
    }

    if (sdkStatus === 'native_bridge_ready') {
      if (variant === 'adaptive_banner') {
        const hadBannerMounted = adMobManager.getActiveBannerMountCount() > 0;
        adMobManager.registerBannerMount(bannerToken, placement);
        const nativeDiag = adMobManager.syncNativeDiagnostics();
        if (!hadBannerMounted && !nativeDiag?.formatDiagnostics) {
          adMobManager.transitionSlotState('banner', 'loading');
          adMobManager.recordAdRequest('banner');
        }
        setBannerReady(adMobManager.getSlotHealth()?.banner?.state === 'ready');
        let ticks = 0;
        pollTimer = setInterval(() => {
          if (cancelled) return;
          ticks += 1;
          adMobManager.syncNativeDiagnostics();
          const st = adMobManager.getSlotHealth()?.banner?.state;
          setBannerReady(st === 'ready');
          if (st === 'ready' || st === 'failed' || st === 'unavailable' || ticks >= 15) {
            if (pollTimer) {
              clearInterval(pollTimer);
              pollTimer = null;
            }
          }
        }, 2000);
      } else {
        adMobManager.registerNativeMount(bannerToken, placement);
        adMobManager.transitionSlotState('native', 'loading');
        adMobManager.requestNativeAdAsset().then((res) => {
          if (cancelled) return;
          const nativeDiag = adMobManager.syncNativeDiagnostics();
          if (res.loaded) {
            hadNativeAssetRef.current = true;
            setNativeAsset({
              headline: res.headline || 'Sponsored Partner',
              body: res.body || '',
              advertiser: res.advertiser || 'Google AdMob',
              callToAction: res.callToAction || 'Learn More',
              hasNativeUiAttached: Boolean(res.hasNativeUiAttached),
            });
            if (!nativeDiag?.formatDiagnostics) {
              adMobManager.recordAdRequest('native');
              adMobManager.recordImpression('native');
            }
          } else {
            adMobManager.transitionSlotState('native', 'idle', 'native_asset_not_loaded');
          }
        });
      }
    } else if (sdkStatus === 'web_adsense_ready' && !pushedRef.current && adsenseRef.current) {
      if (!adsenseSlotId) {
        adMobManager.transitionSlotState(format, 'idle', 'adsense_slot_unconfigured');
        return;
      }
      const insEl = adsenseRef.current;
      let settled = false;
      setAdsenseUnfilled(false);
      adMobManager.transitionSlotState(format, 'loading');
      adMobManager.recordAdRequest(format);
      const observer =
        typeof MutationObserver !== 'undefined'
          ? new MutationObserver(() => {
              if (settled) return;
              const statusAttr = insEl.getAttribute('data-ad-status');
              if (statusAttr === 'filled') {
                settled = true;
                adMobManager.recordAdMatched(format);
                adMobManager.recordAdLoaded(format);
                adMobManager.markSlotLoaded(format);
                adMobManager.recordImpression(format);
              } else if (statusAttr === 'unfilled') {
                settled = true;
                setAdsenseUnfilled(true);
                adMobManager.scheduleSlotRetry(
                  format,
                  'NO_FILL',
                  'Web AdSense returned unfilled status',
                  Date.now(),
                  { errorCode: 'NO_FILL', errorDomain: 'joyearn.adsense' }
                );
              }
            })
          : null;
      observer?.observe(insEl, { attributes: true, attributeFilter: ['data-ad-status'] });
      try {
        pushedRef.current = true;
        const w = window as any;
        (w.adsbygoogle = w.adsbygoogle || []).push({});
      } catch (err: any) {
        pushedRef.current = false;
        observer?.disconnect();
        setAdsenseUnfilled(true);
        adMobManager.scheduleSlotRetry(
          format,
          'LOAD_ERROR',
          err?.message || 'Web AdSense slot push error',
          Date.now(),
          { errorCode: 'ADSENSE_PUSH_ERROR', errorDomain: 'joyearn.adsense' }
        );
      }
      return () => {
        cancelled = true;
        pushedRef.current = false;
        observer?.disconnect();
      };
    }

    return () => {
      cancelled = true;
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
      pushedRef.current = false;
      if (sdkStatus === 'native_bridge_ready' && variant === 'adaptive_banner') {
        adMobManager.unregisterBannerMount(bannerToken, placement);
      } else if (sdkStatus === 'native_bridge_ready' && variant === 'native_card') {
        adMobManager.unregisterNativeMount(bannerToken, placement);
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
  }, [config.adsEnabled, isSlotEnabled, isExempt, sdkStatus, format, variant, placement, bannerToken, adsenseSlotId]);

  if (!config.adsEnabled || !isSlotEnabled || isExempt || sdkStatus === 'offline' || sdkStatus === 'external_wrapper_managed') {
    return null;
  }

  const isWebAdSense =
    sdkStatus === 'web_adsense_ready' && Boolean(ADMOB_CONFIG.PUBLISHER_ID) && Boolean(adsenseSlotId);

  // In desktop/web preview without a live AdSense slot, do not show grey placeholder ad chrome.
  if (!isWebAdSense && sdkStatus !== 'native_bridge_ready') {
    return null;
  }

  if (isWebAdSense && adsenseUnfilled) {
    return null;
  }

  // Native adaptive banners are painted natively by JoyEarnAdsController inside banner_ad_container;
  // only reserve vertical space when the native banner is actually loaded/ready (no blank gap).
  if (!isWebAdSense && sdkStatus === 'native_bridge_ready' && variant === 'adaptive_banner') {
    if (!reserveNativeSpace || !bannerReady) {
      return (
        <div
          aria-hidden="true"
          data-ad-placement={placement}
          data-ad-format={format}
          className="hidden"
        />
      );
    }
    return (
      <div
        aria-hidden="true"
        data-ad-placement={placement}
        data-ad-format={format}
        data-banner-position={bannerPosition}
        data-banner-size={bannerSize}
        className={`w-full ${bannerMinHeightClass}`}
      />
    );
  }

  // When Android attached the real NativeAdView inside R.id.native_ad_container, do not draw a duplicate HTML box.
  if (!isWebAdSense && variant === 'native_card' && (!nativeAsset || nativeAsset.hasNativeUiAttached)) {
    return null;
  }

  return (
    <aside
      aria-label={seniorMode ? 'اشتہار' : 'Advertisement'}
      data-ad-placement={placement}
      data-ad-format={format}
      data-banner-position={variant === 'adaptive_banner' ? bannerPosition : undefined}
      data-banner-size={variant === 'adaptive_banner' ? bannerSize : undefined}
      className="relative z-10 w-full max-w-lg mx-auto px-4 py-1.5 overflow-hidden"
    >
      <div className={`w-full ${variant === 'adaptive_banner' ? bannerMinHeightClass : 'min-h-[56px]'} bg-slate-100/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-2.5 shadow-xs`}>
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
                  : 'Sponsored'
                : seniorMode
                ? 'گوگل ایڈموب'
                : 'Sponsored Ad'}
            </span>
          </span>
        </div>

        {isWebAdSense ? (
          <ins
            ref={adsenseRef as any}
            className="adsbygoogle block w-full min-h-[50px]"
            data-ad-client={ADMOB_CONFIG.PUBLISHER_ID}
            data-ad-slot={adsenseSlotId}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
        ) : nativeAsset ? (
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
        ) : null}
      </div>
    </aside>
  );
};

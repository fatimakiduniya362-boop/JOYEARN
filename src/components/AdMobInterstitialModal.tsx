import React, { useEffect, useRef } from 'react';
import { adMobManager } from '../services/adMobService';

interface AdMobInterstitialModalProps {
  isOpen: boolean;
  onClose: () => void;
  seniorMode?: boolean;
  userEmail?: string | null;
}

export const AdMobInterstitialModal: React.FC<AdMobInterstitialModalProps> = ({
  isOpen,
  onClose,
  userEmail = null,
}) => {
  const closedRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) {
      closedRef.current = false;
      return;
    }

    let cancelled = false;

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
        if (!closedRef.current) {
          closedRef.current = true;
          onCloseRef.current();
        }
        return;
      }

      if (
        nativeRes.errorCode === 'COOLDOWN_OR_EXEMPT' ||
        nativeRes.errorCode === 'ALREADY_IN_PROGRESS' ||
        nativeRes.errorCode === 'UNCONFIGURED_UNIT_ID' ||
        nativeRes.errorCode === 'EXTERNAL_WRAPPER_MANAGED'
      ) {
        if (!closedRef.current) {
          closedRef.current = true;
          onCloseRef.current();
        }
        return;
      }

      // Honest diagnostic when running in plain browser preview (no fake interstitial modal shown)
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

      if (!closedRef.current) {
        closedRef.current = true;
        onCloseRef.current();
      }
    };

    void launch();

    return () => {
      cancelled = true;
      adMobManager.setIsAdShowing(false);
    };
  }, [isOpen, userEmail]);

  return null;
};

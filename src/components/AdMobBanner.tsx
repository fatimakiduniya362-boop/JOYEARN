import React from 'react';
import { AdBannerSlot } from './AdBannerSlot';

interface AdMobBannerProps {
  seniorMode?: boolean;
  userEmail?: string | null;
  hasAdFree?: boolean;
}

export const AdMobBanner: React.FC<AdMobBannerProps> = ({
  seniorMode = false,
  userEmail = null,
  hasAdFree = false,
}) => {
  return (
    <AdBannerSlot
      placement="home"
      variant="adaptive_banner"
      seniorMode={seniorMode}
      userEmail={userEmail}
      hasAdFree={hasAdFree}
    />
  );
};

import React, { useMemo, useState } from 'react';
import { ExternalLink, EyeOff, Flag, Sparkles, X } from 'lucide-react';
import { DirectAdCampaign } from '../../shared/adPlatformTypes';
import { validateSponsorDestinationUrl } from '../../shared/adPlatformValidation';
import { selectEligibleCampaigns, trackAdTelemetry } from '../services/adEngineService';
import { submitAdModerationReport } from '../services/advertiserPortalService';

interface SponsoredStoriesStripProps {
  campaigns: DirectAdCampaign[];
  viewerUid?: string | null;
  userEmail?: string | null;
  hasAdFree?: boolean;
  userCountry?: string;
  userLanguage?: 'English' | 'Urdu' | 'both';
  onHideAd?: (campaignId: string) => void;
  onBecomeSponsor?: () => void;
}

export const SponsoredStoriesStrip: React.FC<SponsoredStoriesStripProps> = ({
  campaigns,
  viewerUid,
  userEmail,
  hasAdFree,
  userCountry,
  userLanguage,
  onHideAd,
  onBecomeSponsor,
}) => {
  const [activeStory, setActiveStory] = useState<DirectAdCampaign | null>(null);

  const eligibleStories = useMemo(
    () =>
      selectEligibleCampaigns(campaigns, {
        placement: 'stories_sponsored',
        userEmail,
        hasAdFree,
        userCountry,
        userLanguage,
      }),
    [campaigns, userEmail, hasAdFree, userCountry, userLanguage]
  );

  // Graceful no-fill: if no eligible story ads are active, render nothing cleanly
  if (eligibleStories.length === 0) {
    return null;
  }

  const handleOpenStory = (campaign: DirectAdCampaign) => {
    setActiveStory(campaign);
    void trackAdTelemetry({
      campaignId: campaign.id,
      network: 'direct_sponsor',
      placement: 'stories_sponsored',
      eventType: 'impression',
      viewerUid,
      country: userCountry,
    });
  };

  const handleHide = async (campaign: DirectAdCampaign) => {
    setActiveStory(null);
    void trackAdTelemetry({
      campaignId: campaign.id,
      network: 'direct_sponsor',
      placement: 'stories_sponsored',
      eventType: 'hide',
      viewerUid,
      country: userCountry,
    });
    await submitAdModerationReport({
      campaignId: campaign.id,
      advertiserName: campaign.companyName,
      reporterUid: viewerUid || 'anonymous',
      placement: 'stories_sponsored',
      action: 'hide',
      reason: 'Hidden from Sponsored Stories strip',
    });
    onHideAd?.(campaign.id);
  };

  const handleReport = async (campaign: DirectAdCampaign) => {
    setActiveStory(null);
    void trackAdTelemetry({
      campaignId: campaign.id,
      network: 'direct_sponsor',
      placement: 'stories_sponsored',
      eventType: 'report',
      viewerUid,
      country: userCountry,
      reason: 'Reported from Sponsored Story',
    });
    await submitAdModerationReport({
      campaignId: campaign.id,
      advertiserName: campaign.companyName,
      reporterUid: viewerUid || 'anonymous',
      placement: 'stories_sponsored',
      action: 'report',
      reason: 'Reported from Sponsored Story',
    });
    onHideAd?.(campaign.id);
  };

  const activeUrlCheck = activeStory
    ? validateSponsorDestinationUrl(activeStory.destinationUrl)
    : { valid: false, normalizedUrl: '#' };

  return (
    <div className="w-full mb-3">
      <div className="flex items-center justify-between px-1 mb-1.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> Featured Brand Stories · Sponsored
        </span>
        {onBecomeSponsor && (
          <button
            type="button"
            onClick={onBecomeSponsor}
            className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            Promote your brand
          </button>
        )}
      </div>

      <div className="flex items-center gap-3 overflow-x-auto pb-1.5 scrollbar-hide">
        {eligibleStories.map((story) => (
          <button
            key={story.id}
            type="button"
            onClick={() => handleOpenStory(story)}
            className="group shrink-0 flex flex-col items-center gap-1 w-[74px]"
          >
            <div className="relative p-[2.5px] rounded-full bg-gradient-to-tr from-amber-400 via-orange-500 to-rose-500 group-hover:scale-105 transition-transform">
              <div className="p-0.5 rounded-full bg-white dark:bg-slate-900">
                <img
                  src={story.brandLogoUrl || story.posterImageUrl || '/icon.svg'}
                  alt={story.companyName}
                  className="w-14 h-14 rounded-full object-cover bg-white"
                />
              </div>
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-1.5 py-[1px] rounded-full bg-amber-400 text-slate-950 text-[8px] font-black uppercase tracking-tight shadow">
                Ad
              </span>
            </div>
            <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 truncate w-full text-center">
              {story.companyName}
            </span>
          </button>
        ))}
      </div>

      {/* Fullscreen Snapchat/Instagram Story Ad Viewer */}
      {activeStory && (
        <div className="fixed inset-0 z-[120] bg-black/95 flex items-center justify-center p-2 sm:p-4">
          <div className="relative w-full max-w-sm h-[85vh] max-h-[720px] rounded-3xl overflow-hidden bg-slate-950 border border-white/15 shadow-2xl flex flex-col justify-between">
            {activeStory.creativeType === 'video' ? (
              <video
                src={activeStory.creativeUrl}
                poster={activeStory.posterImageUrl || activeStory.brandLogoUrl}
                autoPlay
                playsInline
                loop
                muted
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <img
                src={activeStory.creativeUrl}
                alt={activeStory.headline}
                className="absolute inset-0 w-full h-full object-cover"
              />
            )}

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/90" />

            {/* Top bar */}
            <div className="relative z-10 p-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <img
                  src={activeStory.brandLogoUrl || '/icon.svg'}
                  alt={activeStory.companyName}
                  className="w-9 h-9 rounded-full object-cover border border-amber-400 bg-white shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-white truncate">
                      {activeStory.companyName}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[9px] font-black uppercase">
                      Sponsored
                    </span>
                  </div>
                  <p className="text-[10px] text-white/75">Story Ad · Verified Brand</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveStory(null)}
                aria-label="Close sponsored story"
                className="p-2 rounded-full bg-black/50 text-white hover:bg-black/70"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Bottom CTA & Safety */}
            <div className="relative z-10 p-4 space-y-3">
              <div className="rounded-2xl bg-slate-900/85 border border-white/15 p-3.5 backdrop-blur-md">
                <h4 className="text-sm font-bold text-white">{activeStory.headline}</h4>
                {activeStory.caption && (
                  <p className="mt-1 text-xs text-slate-200 line-clamp-3">{activeStory.caption}</p>
                )}
                <a
                  href={activeUrlCheck.valid ? activeUrlCheck.normalizedUrl : '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    if (!activeUrlCheck.valid) {
                      e.preventDefault();
                      return;
                    }
                    void trackAdTelemetry({
                      campaignId: activeStory.id,
                      network: 'direct_sponsor',
                      placement: 'stories_sponsored',
                      eventType: 'click',
                      viewerUid,
                      country: userCountry,
                    });
                  }}
                  className="mt-3 w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 text-xs font-extrabold shadow-lg"
                >
                  <span>{activeStory.ctaLabel || 'Learn More'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="flex items-center justify-between text-[11px] text-white/75 px-1">
                <button
                  type="button"
                  onClick={() => handleHide(activeStory)}
                  className="inline-flex items-center gap-1 hover:text-white"
                >
                  <EyeOff className="w-3.5 h-3.5" /> Hide Ad
                </button>
                <button
                  type="button"
                  onClick={() => handleReport(activeStory)}
                  className="inline-flex items-center gap-1 text-rose-300 hover:text-rose-200"
                >
                  <Flag className="w-3.5 h-3.5" /> Report Ad
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

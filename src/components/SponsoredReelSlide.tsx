import React, { useEffect, useRef, useState } from 'react';
import {
  ExternalLink,
  EyeOff,
  Flag,
  Info,
  MoreHorizontal,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { DirectAdCampaign } from '../../shared/adPlatformTypes';
import { validateSponsorDestinationUrl } from '../../shared/adPlatformValidation';
import { trackAdTelemetry } from '../services/adEngineService';
import { submitAdModerationReport } from '../services/advertiserPortalService';

interface SponsoredReelSlideProps {
  campaign: DirectAdCampaign;
  isActive: boolean;
  isMuted?: boolean;
  onToggleMute?: () => void;
  viewerUid?: string | null;
  userCountry?: string;
  onHideAd: (campaignId: string) => void;
  onReportAd?: (campaign: DirectAdCampaign, reason: string) => void;
  onOpenAdvertiserPortal?: () => void;
}

const REPORT_REASONS = [
  'Misleading or suspicious offer',
  'Not family-friendly or unsafe',
  'Irrelevant or seen too often',
  'Broken link or poor creative quality',
] as const;

export const SponsoredReelSlide: React.FC<SponsoredReelSlideProps> = ({
  campaign,
  isActive,
  isMuted = true,
  onToggleMute,
  viewerUid,
  userCountry,
  onHideAd,
  onReportAd,
  onOpenAdvertiserPortal,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const impressionTrackedRef = useRef(false);
  const firedQuartilesRef = useRef<Set<string>>(new Set());

  const [isPlaying, setIsPlaying] = useState(true);
  const [progressPct, setProgressPct] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [selectedReason, setSelectedReason] = useState<string>(REPORT_REASONS[0]);
  const [reportNote, setReportNote] = useState('');
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);
  const [isLandscapeCreative, setIsLandscapeCreative] = useState(false);

  const urlCheck = validateSponsorDestinationUrl(campaign.destinationUrl);
  const safeHref = urlCheck.valid ? urlCheck.normalizedUrl : '#';

  // Reset per-slide tracking when campaign changes
  useEffect(() => {
    impressionTrackedRef.current = false;
    firedQuartilesRef.current.clear();
    setProgressPct(0);
    setIsLandscapeCreative(false);
  }, [campaign.id]);

  // Track impression & manage video playback lifecycle cleanly when active
  useEffect(() => {
    const vid = videoRef.current;
    if (!isActive) {
      if (vid && !vid.paused) {
        vid.pause();
      }
      setMenuOpen(false);
      return;
    }

    if (!impressionTrackedRef.current) {
      impressionTrackedRef.current = true;
      void trackAdTelemetry({
        campaignId: campaign.id,
        network: 'direct_sponsor',
        placement: 'reels_sponsored',
        eventType: 'impression',
        viewerUid,
        country: userCountry,
      });
    }

    if (campaign.creativeType === 'video' && vid) {
      vid.muted = isMuted;
      const playPromise = vid.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }
    }

    return () => {
      if (vid && !vid.paused) {
        vid.pause();
      }
    };
  }, [isActive, campaign.id, campaign.creativeType, isMuted, viewerUid, userCountry]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const handleTogglePlayback = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      void vid.play().catch(() => {});
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid || !vid.duration || !Number.isFinite(vid.duration)) return;
    const pct = Math.min(100, Math.max(0, (vid.currentTime / vid.duration) * 100));
    setProgressPct(pct);

    const emitQuartile = (
      qKey: 'video_start' | 'video_25' | 'video_50' | 'video_75' | 'video_100'
    ) => {
      if (firedQuartilesRef.current.has(qKey)) return;
      firedQuartilesRef.current.add(qKey);
      void trackAdTelemetry({
        campaignId: campaign.id,
        network: 'direct_sponsor',
        placement: 'reels_sponsored',
        eventType: qKey,
        viewerUid,
        country: userCountry,
      });
    };

    if (pct > 1) emitQuartile('video_start');
    if (pct >= 25) emitQuartile('video_25');
    if (pct >= 50) emitQuartile('video_50');
    if (pct >= 75) emitQuartile('video_75');
    if (pct >= 96) emitQuartile('video_100');
  };

  const handleCtaClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!urlCheck.valid) {
      e.preventDefault();
      return;
    }
    void trackAdTelemetry({
      campaignId: campaign.id,
      network: 'direct_sponsor',
      placement: 'reels_sponsored',
      eventType: 'click',
      viewerUid,
      country: userCountry,
    });
  };

  const handleHideAd = async () => {
    setMenuOpen(false);
    void trackAdTelemetry({
      campaignId: campaign.id,
      network: 'direct_sponsor',
      placement: 'reels_sponsored',
      eventType: 'hide',
      viewerUid,
      country: userCountry,
      reason: 'user_hidden',
    });
    await submitAdModerationReport({
      campaignId: campaign.id,
      advertiserName: campaign.companyName,
      reporterUid: viewerUid || 'anonymous',
      placement: 'reels_sponsored',
      action: 'hide',
      reason: 'Hidden by user from Reels feed',
    });
    onHideAd(campaign.id);
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    void trackAdTelemetry({
      campaignId: campaign.id,
      network: 'direct_sponsor',
      placement: 'reels_sponsored',
      eventType: 'report',
      viewerUid,
      country: userCountry,
      reason: selectedReason,
    });
    await submitAdModerationReport({
      campaignId: campaign.id,
      advertiserName: campaign.companyName,
      reporterUid: viewerUid || 'anonymous',
      placement: 'reels_sponsored',
      action: 'report',
      reason: selectedReason,
      details: reportNote.trim() || undefined,
    });
    onReportAd?.(campaign, selectedReason);
    setReportModalOpen(false);
    setFeedbackToast('Thank you. Ad reported and hidden from your feed.');
    setTimeout(() => onHideAd(campaign.id), 450);
  };

  return (
    <div
      data-testid="sponsored-reel-slide"
      data-campaign-id={campaign.id}
      className="relative w-full h-full bg-slate-950 overflow-hidden select-none flex items-center justify-center"
    >
      {/* Creative Media Layer (Adaptive Landscape vs Portrait Video or High-Res Brand Poster) */}
      {campaign.creativeType === 'video' ? (
        <video
          ref={videoRef}
          src={campaign.creativeUrl}
          poster={campaign.posterImageUrl || campaign.brandLogoUrl}
          playsInline
          loop
          muted={isMuted}
          onLoadedMetadata={(e) => {
            const el = e.currentTarget;
            if (el.videoWidth > 0 && el.videoHeight > 0) {
              setIsLandscapeCreative(el.videoWidth > el.videoHeight * 1.08);
            }
          }}
          onClick={handleTogglePlayback}
          onTimeUpdate={handleTimeUpdate}
          onEnded={() => {
            if (!firedQuartilesRef.current.has('video_100')) {
              firedQuartilesRef.current.add('video_100');
              void trackAdTelemetry({
                campaignId: campaign.id,
                network: 'direct_sponsor',
                placement: 'reels_sponsored',
                eventType: 'video_100',
                viewerUid,
                country: userCountry,
              });
            }
          }}
          className={`w-full h-full ${isLandscapeCreative ? 'object-contain' : 'object-cover'} cursor-pointer`}
        />
      ) : (
        <img
          src={campaign.creativeUrl}
          alt={campaign.headline}
          onLoad={(e) => {
            const el = e.currentTarget;
            if (el.naturalWidth > 0 && el.naturalHeight > 0) {
              setIsLandscapeCreative(el.naturalWidth > el.naturalHeight * 1.08);
            }
          }}
          className={`w-full h-full ${isLandscapeCreative ? 'object-contain' : 'object-cover'}`}
        />
      )}

      {/* Centered TikTok Theater Stage Overlay Container */}
      <div className="relative w-full h-full md:max-w-[500px] mx-auto">
        {/* Subtle Top & Bottom Scrims for Legibility */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/90" />

        {/* Top Disclosure Header — Safely below Reels top bar */}
        <div className="absolute top-14 sm:top-16 [@media(max-height:480px)]:top-11 left-3.5 right-3.5 z-20 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black tracking-wide uppercase shadow-sm">
              <Sparkles className="w-3 h-3" />
              Sponsored
            </span>
            {campaign.hasAdChoicesBadge && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/55 text-sky-200 text-[10px] font-semibold backdrop-blur-sm">
                <Info className="w-3 h-3" /> AdChoices
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {campaign.creativeType === 'video' && onToggleMute && (
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={isMuted ? 'Unmute sponsored video' : 'Mute sponsored video'}
                className="w-8 h-8 rounded-full bg-black/50 text-white hover:bg-black/75 transition-colors backdrop-blur-sm flex items-center justify-center"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            )}
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Sponsored ad options"
                className="w-8 h-8 rounded-full bg-black/50 text-white hover:bg-black/75 transition-colors backdrop-blur-sm flex items-center justify-center"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl bg-slate-900/95 border border-white/15 shadow-2xl py-1.5 z-30 backdrop-blur-md text-left">
                  <button
                    type="button"
                    onClick={handleHideAd}
                    className="w-full px-3.5 py-2 text-xs text-slate-200 hover:bg-white/10 flex items-center gap-2 font-medium"
                  >
                    <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                    Hide this Ad
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setReportModalOpen(true);
                    }}
                    className="w-full px-3.5 py-2 text-xs text-rose-300 hover:bg-rose-500/15 flex items-center gap-2 font-medium"
                  >
                    <Flag className="w-3.5 h-3.5 text-rose-400" />
                    Report Ad
                  </button>
                  {onOpenAdvertiserPortal && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenAdvertiserPortal();
                      }}
                      className="w-full px-3.5 py-2 text-xs text-emerald-300 hover:bg-emerald-500/15 flex items-center gap-2 font-medium border-t border-white/10 mt-1 pt-2"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      Sponsor with JoyEarn
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Center Play Indicator when video is paused */}
        {campaign.creativeType === 'video' && !isPlaying && (
          <button
            type="button"
            onClick={handleTogglePlayback}
            aria-label="Play sponsored reel"
            className="absolute inset-0 m-auto z-10 w-16 h-16 rounded-full bg-black/50 flex items-center justify-center text-white backdrop-blur-sm hover:scale-105 transition-transform"
          >
            <Play className="w-7 h-7 fill-white ml-0.5" />
          </button>
        )}

        {/* Bottom Brand Metadata & Streamlined Sponsored Action Card */}
        <div className="absolute bottom-3 [@media(max-height:480px)]:bottom-2 left-3.5 right-3.5 z-20 flex flex-col gap-2">
          <div className="flex items-center gap-2.5">
            <img
              src={campaign.brandLogoUrl || '/icon.svg'}
              alt={campaign.companyName}
              className="w-9 h-9 rounded-full object-cover ring-2 ring-amber-400/80 bg-white shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-extrabold text-white truncate drop-shadow">
                  @{campaign.companyName.replace(/\s+/g, '').toLowerCase()}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-white/15 text-[10px] font-semibold text-amber-200">
                  Verified Sponsor
                </span>
              </div>
              <p className="text-[11px] text-white/75 truncate">
                {campaign.targetAudience || 'Family-friendly partner'} · No points awarded for ad clicks
              </p>
            </div>
            {campaign.creativeType === 'video' && (
              <button
                type="button"
                onClick={handleTogglePlayback}
                className="w-8 h-8 rounded-full bg-black/50 text-white/90 hover:bg-black/70 flex items-center justify-center shrink-0"
                aria-label={isPlaying ? 'Pause video' : 'Play video'}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
            )}
          </div>

          <div className="rounded-2xl bg-black/65 border border-white/10 backdrop-blur-md p-3 shadow-xl">
            <h3 className="text-sm font-bold text-white leading-snug line-clamp-1">
              {campaign.headline}
            </h3>
            {campaign.caption && (
              <p className="mt-0.5 text-xs text-white/80 leading-relaxed line-clamp-2 [@media(max-height:480px)]:line-clamp-1">
                {campaign.caption}
              </p>
            )}

            <div className="mt-2.5 flex items-center gap-2">
              <a
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleCtaClick}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-xs shadow-lg hover:brightness-105 active:scale-[0.99] transition-all"
              >
                <span>{campaign.ctaLabel || 'Learn More'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setReportModalOpen(true)}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white/85 text-xs font-semibold transition-colors"
              >
                Why this ad?
              </button>
            </div>
          </div>

          {campaign.creativeType === 'video' && (
            <div className="w-full h-[3px] rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full bg-amber-400 transition-[width] duration-150"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Feedback Toast */}
      {feedbackToast && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold shadow-lg">
          {feedbackToast}
        </div>
      )}

      {/* Report / Why This Ad Modal */}
      {reportModalOpen && (
        <div className="absolute inset-0 z-40 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-white/15 p-4 text-white shadow-2xl">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-bold flex items-center gap-1.5">
                <Flag className="w-4 h-4 text-amber-400" />
                Ad Transparency & Safety Report
              </h4>
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] text-slate-300 mb-3">
              Sponsored by <span className="font-semibold text-white">{campaign.companyName}</span>. JoyEarn never pays points or cash for viewing or clicking sponsored ads.
            </p>
            <form onSubmit={handleSubmitReport} className="space-y-2.5">
              <div className="space-y-1.5">
                {REPORT_REASONS.map((reason) => (
                  <label
                    key={reason}
                    className={`flex items-center gap-2 p-2 rounded-xl border text-xs cursor-pointer transition-colors ${
                      selectedReason === reason
                        ? 'border-amber-400 bg-amber-500/15 text-white'
                        : 'border-white/10 bg-white/5 text-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="ad-report-reason"
                      checked={selectedReason === reason}
                      onChange={() => setSelectedReason(reason)}
                      className="accent-amber-400"
                    />
                    <span>{reason}</span>
                  </label>
                ))}
              </div>
              <input
                type="text"
                value={reportNote}
                onChange={(e) => setReportNote(e.target.value)}
                placeholder="Optional note for JoyEarn safety team..."
                maxLength={200}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs text-white placeholder:text-slate-500"
              />
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleHideAd}
                  className="flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-slate-200"
                >
                  Hide Only
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white"
                >
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

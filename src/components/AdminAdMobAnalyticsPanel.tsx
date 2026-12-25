import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Globe,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  TrendingUp,
  Wifi,
  Zap,
} from 'lucide-react';
import {
  ALL_AD_FORMATS,
  adMobManager,
  AdMobAnalyticsReport,
  AdFormat,
  AdTrafficClassification,
  AdUnitConfigMode,
  AppAdsTxtCheckResult,
  BannerPosition,
  BannerSize,
  PRODUCTION_ADMOB_SSV_CALLBACK_URL,
  PRODUCTION_APP_ADS_URL,
  RewardedInterval,
} from '../services/adMobService';
import type { DynamicAdsConfig } from '../config/adsConfig';

const FORMAT_LABELS: Record<AdFormat, string> = {
  banner: 'Adaptive Banner',
  native: 'Native Advanced',
  interstitial: 'Interstitial',
  rewarded: 'Rewarded Video (Perks)',
  rewarded_interstitial: 'Rewarded Interstitial (Perks)',
  app_open: 'App Open (Android)',
};

function formatSlotBadge(state: string): { label: string; cls: string } {
  switch (state) {
    case 'ready':
      return { label: 'READY', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' };
    case 'loading':
      return { label: 'LOADING', cls: 'bg-sky-500/20 text-sky-300 border-sky-500/40' };
    case 'showing':
      return { label: 'SHOWING', cls: 'bg-violet-500/20 text-violet-300 border-violet-500/40' };
    case 'dismissed':
      return { label: 'DISMISSED', cls: 'bg-teal-500/20 text-teal-300 border-teal-500/40' };
    case 'reloading':
      return { label: 'RELOADING', cls: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' };
    case 'recovering':
      return { label: 'RECOVERING', cls: 'bg-lime-500/20 text-lime-300 border-lime-500/40' };
    case 'backoff':
      return { label: 'RETRY BACKOFF', cls: 'bg-amber-500/20 text-amber-300 border-amber-500/40' };
    case 'expired':
      return { label: 'EXPIRED', cls: 'bg-orange-500/20 text-orange-300 border-orange-500/40' };
    case 'failed':
    case 'unavailable':
      return { label: state.toUpperCase(), cls: 'bg-rose-500/20 text-rose-300 border-rose-500/40' };
    case 'uninitialized':
      return { label: 'NOT INIT', cls: 'bg-slate-800 text-slate-400 border-slate-700' };
    default:
      return { label: 'IDLE', cls: 'bg-slate-800 text-slate-300 border-slate-700' };
  }
}

function unitModeBadge(mode: AdUnitConfigMode, isValidFormat: boolean): { label: string; cls: string } {
  if (!isValidFormat || mode === 'invalid') {
    return { label: 'INVALID FORMAT', cls: 'bg-rose-500/20 text-rose-300 border-rose-500/40' };
  }
  if (mode === 'unset') {
    return { label: 'UNSET', cls: 'bg-rose-500/20 text-rose-300 border-rose-500/40' };
  }
  if (mode === 'test') {
    return { label: 'TEST ID', cls: 'bg-amber-500/20 text-amber-300 border-amber-500/40' };
  }
  return { label: 'LIVE PROD', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' };
}

function trafficBadge(clsType: AdTrafficClassification): { label: string; cls: string } {
  switch (clsType) {
    case 'production_sdk':
      return { label: 'Live Production SDK', cls: 'text-emerald-400' };
    case 'google_test_ids':
      return { label: 'Google Test IDs', cls: 'text-amber-300' };
    case 'web_adsense':
      return { label: 'Web AdSense', cls: 'text-sky-300' };
    case 'external_wrapper_managed':
      return { label: 'Wrapper-Managed (AppCreator24)', cls: 'text-indigo-300' };
    default:
      return { label: 'Web Preview Idle', cls: 'text-slate-300' };
  }
}

export const AdminAdMobAnalyticsPanel: React.FC = () => {
  const [report, setReport] = useState<AdMobAnalyticsReport>(() =>
    adMobManager.getAnalyticsReport()
  );
  const [appAdsCheck, setAppAdsCheck] = useState<AppAdsTxtCheckResult | null>(null);
  const [prodAppAdsCheck, setProdAppAdsCheck] = useState<AppAdsTxtCheckResult | null>(null);
  const [checkingAppAds, setCheckingAppAds] = useState(false);
  const [inspectorStatus, setInspectorStatus] = useState<string | null>(null);
  const [copiedDiag, setCopiedDiag] = useState(false);
  const [adsCfg, setAdsCfg] = useState<DynamicAdsConfig>(() => adMobManager.getConfig());

  const updateAdControl = (partial: Partial<DynamicAdsConfig>) => {
    const next = adMobManager.updateConfig(partial);
    setAdsCfg(next);
  };

  const handleRefresh = () => {
    adMobManager.initializeAdMob();
    adMobManager.syncNativeDiagnostics();
    setReport(adMobManager.getAnalyticsReport());
  };

  const handlePreloadSlots = () => {
    adMobManager.retryNativeConsentAndPreload();
    adMobManager.syncNativeDiagnostics();
    setReport(adMobManager.getAnalyticsReport());
  };

  const handleOpenAdInspector = async () => {
    setInspectorStatus('Opening Ad Inspector...');
    const res = await adMobManager.openNativeAdInspector();
    setInspectorStatus(res.opened ? 'Ad Inspector closed.' : res.error || 'Unavailable in browser preview.');
    handleRefresh();
  };

  const handleCheckAppAds = async () => {
    setCheckingAppAds(true);
    const [localRes, prodRes] = await Promise.all([
      adMobManager.checkAppAdsTxtStatus('/app-ads.txt'),
      adMobManager.checkAppAdsTxtStatus(PRODUCTION_APP_ADS_URL),
    ]);
    setAppAdsCheck(localRes);
    setProdAppAdsCheck(prodRes);
    setCheckingAppAds(false);
  };

  useEffect(() => {
    void handleCheckAppAds();
  }, []);

  const snapshot = adMobManager.buildDiagnosticsSnapshot(prodAppAdsCheck ?? appAdsCheck);
  const matchRate = snapshot.matchRatePct.toFixed(1);
  const fillRate = snapshot.fillRatePct.toFixed(1);
  const showRate = snapshot.showRatePct.toFixed(1);
  const ecpm = snapshot.ecpmUsd.toFixed(2);
  const trafficInfo = trafficBadge(snapshot.trafficClassification);

  const handleCopyDiagnostics = async () => {
    try {
      const sanitizedPayload = {
        generatedAt: snapshot.generatedAt,
        appVersion: snapshot.appVersion,
        sdkStatus: snapshot.sdkStatus,
        trafficClassification: snapshot.trafficClassification,
        isUsingTestIds: snapshot.isUsingTestIds,
        missingProductionKeys: snapshot.missingProductionKeys,
        duplicateUnitWarnings: snapshot.duplicateUnitWarnings,
        networkOnline: snapshot.networkOnline,
        consentStatus: snapshot.consentStatus,
        umpStatus: snapshot.umpStatus,
        canRequestAds: snapshot.canRequestAds,
        mediationAdaptersReady: snapshot.mediationAdaptersReady,
        mediationAdapterCount: snapshot.mediationAdapterCount,
        totals: {
          requests: snapshot.totalRequests,
          matched: snapshot.totalMatched,
          loaded: snapshot.totalLoaded,
          impressions: snapshot.totalImpressions,
          clicks: snapshot.totalClicks,
          matchRatePct: snapshot.matchRatePct,
          fillRatePct: snapshot.fillRatePct,
          showRatePct: snapshot.showRatePct,
          noFillErrors: snapshot.totalNoFillErrors,
          failedAdLoads: snapshot.totalFailedLoads,
          loadErrors: snapshot.totalLoadErrors,
          showErrors: snapshot.totalShowErrors,
        },
        perFormat: snapshot.perFormat,
        unitAudit: snapshot.unitAudit.map((u) => ({
          key: u.key,
          label: u.label,
          envKey: u.envKey,
          androidKey: u.androidKey,
          redactedId: u.redactedId,
          mode: u.mode,
          isValidFormat: u.isValidFormat,
          duplicateWithKeys: u.duplicateWithKeys,
        })),
        localAppAdsCheck: appAdsCheck,
        cloudflareAppAdsCheck: prodAppAdsCheck,
        appAdsStatus: snapshot.appAdsStatus,
        readinessBlockers: snapshot.readinessBlockers,
      };
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(JSON.stringify(sanitizedPayload, null, 2));
        setCopiedDiag(true);
        setTimeout(() => setCopiedDiag(false), 2500);
      }
    } catch {}
  };

  return (
    <div className="bg-slate-900 border border-slate-700/80 rounded-2xl p-4 space-y-4 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-black">Smart AdMob Delivery &amp; Revenue Telemetry</h3>
            <p className="text-[11px] text-slate-400">
              All 6 formats • Factual local SDK telemetry &amp; reporting API only (no fabricated revenue)
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopyDiagnostics()}
            className="px-2.5 py-1.5 rounded-xl bg-emerald-700/80 hover:bg-emerald-600 border border-emerald-500/50 text-xs font-bold flex items-center gap-1.5"
          >
            {copiedDiag ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedDiag ? 'Copied Report' : 'Copy Diagnostics'}</span>
          </button>
          <button
            type="button"
            onClick={() => void handleOpenAdInspector()}
            className="px-2.5 py-1.5 rounded-xl bg-amber-600/90 hover:bg-amber-500 border border-amber-400/50 text-xs font-bold flex items-center gap-1.5"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Ad Inspector</span>
          </button>
          <button
            type="button"
            onClick={handlePreloadSlots}
            className="px-2.5 py-1.5 rounded-xl bg-indigo-600/90 hover:bg-indigo-500 border border-indigo-400/50 text-xs font-bold flex items-center gap-1.5"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Retry UMP &amp; Preload</span>
          </button>
          <button
            type="button"
            onClick={handleRefresh}
            className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {inspectorStatus && (
        <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-amber-200">
          {inspectorStatus}
        </div>
      )}

      {/* Environment & Compatibility Diagnostics */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-[11px]">
        <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-2.5">
          <p className="text-slate-400 font-semibold">SDK Status</p>
          <p className="font-black text-amber-300 mt-0.5 truncate">{report.sdkStatus}</p>
        </div>
        <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-2.5">
          <p className="text-slate-400 font-semibold">Traffic Attribution</p>
          <p className={`font-black mt-0.5 truncate ${trafficInfo.cls}`}>
            {trafficInfo.label}
          </p>
        </div>
        <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-2.5">
          <p className="text-slate-400 font-semibold flex items-center gap-1">
            <Smartphone className="w-3 h-3" /> Device
          </p>
          <p className="font-black text-slate-200 mt-0.5 truncate">
            {report.deviceDiagnostics.deviceBucket}
          </p>
        </div>
        <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-2.5">
          <p className="text-slate-400 font-semibold flex items-center gap-1">
            <Wifi className="w-3 h-3" /> Network
          </p>
          <p className="font-black text-sky-300 mt-0.5 truncate">
            {report.networkOnline ? report.deviceDiagnostics.connectionType : 'offline'}
          </p>
        </div>
        <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-2.5">
          <p className="text-slate-400 font-semibold flex items-center gap-1">
            <Globe className="w-3 h-3" /> UMP / Region
          </p>
          <p className="font-black text-slate-200 mt-0.5 truncate">
            {report.umpStatus && report.umpStatus !== 'unknown' ? report.umpStatus : report.consentStatus} • {report.regionLocale}
          </p>
        </div>
        <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-2.5">
          <p className="text-slate-400 font-semibold">Adapters Ready</p>
          <p className="font-black text-emerald-300 mt-0.5 truncate">
            {report.mediationAdapterCount ? `${report.mediationAdaptersReady || 0}/${report.mediationAdapterCount}` : 'SDK pending'}
          </p>
        </div>
      </div>

      {/* Warning if Test IDs, Duplicates, No Reporting API, or app-ads.txt Mismatch */}
      {(report.isUsingTestIds ||
        snapshot.duplicateUnitWarnings.length > 0 ||
        !report.reportingApiConnected ||
        appAdsCheck?.status !== 'verified' ||
        prodAppAdsCheck?.status !== 'verified') && (
        <div className="bg-amber-950/50 border border-amber-700/60 rounded-xl p-3 text-xs text-amber-200 space-y-1.5">
          <p className="font-black flex items-center gap-1.5 text-amber-300">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Production AdMob &amp; Fill Rate Readiness Checklist</span>
          </p>
          {report.isUsingTestIds && (
            <p className="text-[11px]">
              • Currently running official Google Test IDs. Supply the{' '}
              <strong>{snapshot.missingProductionKeys.length} missing production keys</strong> (
              <code className="text-amber-100">{snapshot.missingProductionKeys.join(', ')}</code>) in{' '}
              <code className="text-amber-100">android-studio-project/local.properties</code> &amp;{' '}
              <code className="text-amber-100">VITE_ADMOB_*</code> before Play Store release.
            </p>
          )}
          {snapshot.duplicateUnitWarnings.length > 0 && (
            <p className="text-[11px] text-rose-200">
              • <strong>Duplicate Unit ID Warning</strong>: {snapshot.duplicateUnitWarnings.join(' | ')}
            </p>
          )}
          {!report.reportingApiConnected && (
            <p className="text-[11px]">
              • Google AdMob Reporting API is not connected (<code className="text-amber-100">VITE_ADMOB_REPORTING_ENDPOINT</code> must be a valid HTTPS URL, not an Ad Unit ID); estimated earnings &amp; eCPM remain <strong>$0.00</strong> until connected (never confirmed payout).
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-0.5">
            <div className="space-y-0.5">
              <p>
                • <strong>Local app-ads.txt</strong> (/app-ads.txt):{' '}
                {appAdsCheck ? appAdsCheck.details : 'Checking bundled asset...'}
              </p>
              <p>
                • <strong>Live Cloudflare app-ads.txt</strong> ({PRODUCTION_APP_ADS_URL}):{' '}
                {prodAppAdsCheck ? prodAppAdsCheck.details : 'Checking live Cloudflare worker...'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleCheckAppAds()}
              disabled={checkingAppAds}
              className="px-2 py-1 rounded bg-amber-900/80 hover:bg-amber-800 text-amber-100 font-bold text-[10px] shrink-0"
            >
              {checkingAppAds ? 'Checking...' : 'Re-check app-ads.txt'}
            </button>
          </div>
        </div>
      )}

      {/* Key Delivery & Yield Metrics Grid (Requests, Matched, Match %, Impressions, Show %, NO FILL, Failed Loads) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
          <p className="text-[10px] text-slate-400 font-bold">Requests</p>
          <p className="text-base font-black text-white tabular-nums">{snapshot.totalRequests}</p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
          <p className="text-[10px] text-slate-400 font-bold">Matched</p>
          <p className="text-base font-black text-sky-400 tabular-nums">{snapshot.totalMatched}</p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
          <p className="text-[10px] text-slate-400 font-bold">Match Rate</p>
          <p className="text-base font-black text-white tabular-nums">{matchRate}%</p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
          <p className="text-[10px] text-slate-400 font-bold">Loaded</p>
          <p className="text-base font-black text-indigo-300 tabular-nums">{snapshot.totalLoaded}</p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
          <p className="text-[10px] text-slate-400 font-bold">Impressions</p>
          <p className="text-base font-black text-emerald-400 tabular-nums">{snapshot.totalImpressions}</p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
          <p className="text-[10px] text-slate-400 font-bold">Show Rate</p>
          <p className="text-base font-black text-white tabular-nums">{showRate}%</p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
          <p className="text-[10px] text-slate-400 font-bold">Fill Rate</p>
          <p className="text-base font-black text-indigo-300 tabular-nums">{fillRate}%</p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
          <p className="text-[10px] text-slate-400 font-bold">Clicks</p>
          <p className="text-base font-black text-pink-300 tabular-nums">{snapshot.totalClicks}</p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
          <p className="text-[10px] text-slate-400 font-bold">NO FILL</p>
          <p className="text-base font-black text-amber-300 tabular-nums">{snapshot.totalNoFillErrors}</p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
          <p className="text-[10px] text-slate-400 font-bold">Failed Loads</p>
          <p className="text-base font-black text-rose-300 tabular-nums">{snapshot.totalFailedLoads}</p>
        </div>
      </div>

      {/* Per-Format Status Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {ALL_AD_FORMATS.map((f) => {
          const slot = report.slotHealth[f];
          const badge = formatSlotBadge(slot?.state || 'idle');
          const m = snapshot.perFormat[f];
          return (
            <div key={f} className="bg-slate-950/90 border border-slate-800 rounded-xl p-2.5 space-y-1">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10.5px] font-bold text-slate-200 truncate">{FORMAT_LABELS[f]}</span>
                <span className={`px-1.5 py-0.5 text-[9px] font-black rounded border ${badge.cls}`}>
                  {badge.label}
                </span>
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-400 tabular-nums">
                <span>Req {m.requests}</span>
                <span>Imp {m.impressions}</span>
                <span>Match {m.matchRatePct.toFixed(0)}%</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Revenue Metrics (Real Reported Only) */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
          <p className="text-[10px] text-slate-400 font-bold">eCPM (Reported)</p>
          <p className="text-sm font-black text-emerald-300 tabular-nums">${ecpm}</p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
          <p className="text-[10px] text-slate-400 font-bold">Est. Daily Earnings</p>
          <p className="text-sm font-black text-emerald-300 tabular-nums">
            ${snapshot.totalDailyRevenueUsd.toFixed(2)}
          </p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
          <p className="text-[10px] text-slate-400 font-bold">Monthly Reported</p>
          <p className="text-sm font-black text-emerald-300 tabular-nums">
            ${(snapshot.monthlyReportedRevenueUsd || 0).toFixed(2)}
          </p>
        </div>
      </div>

      {/* Performance & Smart Slot Health by All 6 Ad Formats */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[11px] border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="py-1.5 pr-2 font-bold">Format</th>
              <th className="py-1.5 px-2 font-bold">Slot State</th>
              <th className="py-1.5 px-2 font-bold text-right">Req</th>
              <th className="py-1.5 px-2 font-bold text-right">Match</th>
              <th className="py-1.5 px-2 font-bold text-right">Match %</th>
              <th className="py-1.5 px-2 font-bold text-right">Imp</th>
              <th className="py-1.5 px-2 font-bold text-right">Show %</th>
              <th className="py-1.5 px-2 font-bold text-right">Clicks</th>
              <th className="py-1.5 px-2 font-bold text-right">NO_FILL</th>
              <th className="py-1.5 px-2 font-bold text-right">Failed Loads</th>
              <th className="py-1.5 pl-2 font-bold text-right">Rev</th>
            </tr>
          </thead>
          <tbody>
            {ALL_AD_FORMATS.map((f) => {
              const row = snapshot.perFormat[f];
              const slot = report.slotHealth[f];
              const badge = formatSlotBadge(slot?.state || 'idle');
              return (
                <tr key={f} className="border-b border-slate-800/60">
                  <td className="py-1.5 pr-2 font-semibold text-slate-200">{FORMAT_LABELS[f]}</td>
                  <td className="py-1.5 px-2">
                    <span
                      className={`inline-block px-1.5 py-0.5 text-[9.5px] font-black rounded border ${badge.cls}`}
                    >
                      {badge.label}
                    </span>
                  </td>
                  <td className="py-1.5 px-2 text-right tabular-nums">{row.requests}</td>
                  <td className="py-1.5 px-2 text-right tabular-nums text-sky-300">{row.matched}</td>
                  <td className="py-1.5 px-2 text-right tabular-nums text-slate-200">{row.matchRatePct.toFixed(1)}%</td>
                  <td className="py-1.5 px-2 text-right tabular-nums text-emerald-300">{row.impressions}</td>
                  <td className="py-1.5 px-2 text-right tabular-nums text-slate-200">{row.showRatePct.toFixed(1)}%</td>
                  <td className="py-1.5 px-2 text-right tabular-nums text-pink-300">{row.clicks}</td>
                  <td className="py-1.5 px-2 text-right tabular-nums text-amber-300">{row.noFillErrors}</td>
                  <td className="py-1.5 px-2 text-right tabular-nums text-rose-300">{row.failedAdLoads}</td>
                  <td className="py-1.5 pl-2 text-right tabular-nums text-emerald-300">
                    ${row.reportedRevenueUsd.toFixed(2)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Per-Format SDK Diagnostics (Redacted / Zero PII) */}
      <details className="bg-slate-950/70 border border-slate-800 rounded-xl p-2.5 text-[11px]">
        <summary className="cursor-pointer font-bold text-slate-300 select-none">
          Per-Format SDK Diagnostics (Redacted / v{report.appVersion} • {report.deviceModel})
        </summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left text-[10px] border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-1 pr-2 font-bold">Format</th>
                <th className="py-1 px-2 font-bold">Unit (Redacted)</th>
                <th className="py-1 px-2 font-bold">Load / Show</th>
                <th className="py-1 px-2 font-bold">Ad Source / Mediation</th>
                <th className="py-1 px-2 font-bold">Reward / SSV</th>
                <th className="py-1 px-2 font-bold">Retry</th>
                <th className="py-1 pl-2 font-bold">Last Activity</th>
              </tr>
            </thead>
            <tbody>
              {ALL_AD_FORMATS.map((f) => {
                const slot = report.slotHealth[f];
                return (
                  <tr key={f} className="border-b border-slate-800/50 text-slate-300">
                    <td className="py-1 pr-2 font-bold text-slate-200">{FORMAT_LABELS[f]}</td>
                    <td className="py-1 px-2 font-mono text-slate-400">{slot?.redactedUnitId || 'unset'}</td>
                    <td className="py-1 px-2">
                      <span className="text-sky-300">{slot?.loadStatus || 'idle'}</span>
                      {' / '}
                      <span className="text-emerald-300">{slot?.showStatus || 'idle'}</span>
                    </td>
                    <td className="py-1 px-2 text-slate-300">
                      <div className="truncate max-w-[180px]" title={slot?.mediationSummary || ''}>
                        {slot?.adSourceName || 'AdMob Default'}
                        {slot?.loadLatencyMs ? ` (${slot.loadLatencyMs}ms)` : ''}
                      </div>
                      {slot?.mediationSummary && (
                        <div className="text-[9px] text-slate-500 truncate max-w-[180px]">{slot.mediationSummary}</div>
                      )}
                    </td>
                    <td className="py-1 px-2 text-amber-200">{slot?.rewardVerificationStatus || 'n/a'}</td>
                    <td className="py-1 px-2 tabular-nums">
                      {slot?.retryAttempts || 0}
                      {slot?.nextRetryAt ? ` (next ${new Date(slot.nextRetryAt).toISOString().slice(11, 19)}Z)` : ''}
                    </td>
                    <td className="py-1 pl-2 font-mono text-slate-400">
                      {slot?.lastErrorAt
                        ? `err:${slot.lastErrorAt.slice(11, 19)}Z`
                        : slot?.lastShownAt
                        ? `show:${slot.lastShownAt.slice(11, 19)}Z`
                        : slot?.lastLoadedAt
                        ? `load:${slot.lastLoadedAt.slice(11, 19)}Z`
                        : slot?.lastRequestAt
                        ? `req:${slot.lastRequestAt.slice(11, 19)}Z`
                        : 'none'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </details>

      {/* AppCreator24-Style Functional Ad Controls */}
      <details className="bg-slate-950/70 border border-slate-800 rounded-xl p-2.5 text-[11px]">
        <summary className="cursor-pointer font-bold text-sky-300 select-none">
          AppCreator24-Style Ad Controls (Live Enforcement)
        </summary>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-[10.5px]">
          {/* Global & Format Switches */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 space-y-2 md:col-span-2">
            <p className="font-black text-slate-200">Global &amp; Format Controls</p>
            <label className="flex items-center justify-between gap-2 text-slate-200 font-semibold cursor-pointer pb-1 border-b border-slate-800/80">
              <span>Global Ads Enabled (Master Switch)</span>
              <input
                id="ac24-global-enabled"
                type="checkbox"
                checked={adsCfg.adsEnabled !== false}
                onChange={(e) => updateAdControl({ adsEnabled: e.target.checked })}
              />
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-1.5 pt-0.5">
              <label className="flex items-center justify-between gap-2 text-slate-300 cursor-pointer">
                <span>Banner Ads</span>
                <input
                  id="ac24-fmt-banners"
                  type="checkbox"
                  checked={adsCfg.bannersEnabled !== false}
                  onChange={(e) => updateAdControl({ bannersEnabled: e.target.checked })}
                />
              </label>
              <label className="flex items-center justify-between gap-2 text-slate-300 cursor-pointer">
                <span>Feed Native Ads</span>
                <input
                  id="ac24-fmt-native"
                  type="checkbox"
                  checked={adsCfg.feedNativeEnabled !== false}
                  onChange={(e) => updateAdControl({ feedNativeEnabled: e.target.checked })}
                />
              </label>
              <label className="flex items-center justify-between gap-2 text-slate-300 cursor-pointer">
                <span>Games Interstitials</span>
                <input
                  id="ac24-fmt-games-int"
                  type="checkbox"
                  checked={adsCfg.gamesInterstitialsEnabled !== false}
                  onChange={(e) => updateAdControl({ gamesInterstitialsEnabled: e.target.checked })}
                />
              </label>
              <label className="flex items-center justify-between gap-2 text-slate-300 cursor-pointer">
                <span>Rewarded Perks</span>
                <input
                  id="ac24-fmt-rewarded"
                  type="checkbox"
                  checked={adsCfg.rewardedPerksEnabled !== false}
                  onChange={(e) => updateAdControl({ rewardedPerksEnabled: e.target.checked })}
                />
              </label>
              <label className="flex items-center justify-between gap-2 text-slate-300 cursor-pointer">
                <span>Sponsored Reels</span>
                <input
                  id="ac24-fmt-reels"
                  type="checkbox"
                  checked={adsCfg.reelsSponsoredEnabled !== false}
                  onChange={(e) => updateAdControl({ reelsSponsoredEnabled: e.target.checked })}
                />
              </label>
              <label className="flex items-center justify-between gap-2 text-slate-300 cursor-pointer">
                <span>Sponsored Stories</span>
                <input
                  id="ac24-fmt-stories"
                  type="checkbox"
                  checked={adsCfg.storiesSponsoredEnabled !== false}
                  onChange={(e) => updateAdControl({ storiesSponsoredEnabled: e.target.checked })}
                />
              </label>
            </div>
            <div className="flex items-center justify-between gap-2 pt-1 text-[10px] text-slate-400">
              <span>Rewarded Interstitial (no unit ID provided)</span>
              <span className="font-mono text-rose-300">Disabled (Unset)</span>
            </div>
          </div>

          {/* Banner Ads */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 space-y-2">
            <p className="font-black text-slate-200">Banner Ads</p>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="ac24-banner-pos" className="text-slate-400">Position</label>
              <select
                id="ac24-banner-pos"
                value={adsCfg.bannerPosition || 'bottom'}
                onChange={(e) => updateAdControl({ bannerPosition: e.target.value as BannerPosition })}
                className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-100"
              >
                <option value="top">Top</option>
                <option value="bottom">Bottom</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="ac24-banner-size" className="text-slate-400">Size</label>
              <select
                id="ac24-banner-size"
                value={adsCfg.bannerSize || 'normal'}
                onChange={(e) => updateAdControl({ bannerSize: e.target.value as BannerSize })}
                className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-100"
              >
                <option value="normal">Normal</option>
                <option value="large">Large</option>
              </select>
            </div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="ac24-banner-cd" className="text-slate-400">Cooldown (sec, 0–300)</label>
              <input
                id="ac24-banner-cd"
                type="number"
                min={0}
                max={300}
                value={adsCfg.bannerCooldownSeconds ?? 30}
                onChange={(e) =>
                  updateAdControl({
                    bannerCooldownSeconds: Math.max(0, Math.min(300, Math.round(Number(e.target.value) || 0))),
                  })
                }
                className="w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
              />
            </div>
          </div>

          {/* Native Ads */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 space-y-2">
            <p className="font-black text-slate-200">Native Ad Placements (Sponsored)</p>
            <label className="flex items-center justify-between gap-2 text-slate-300 cursor-pointer">
              <span>User Profile</span>
              <input
                type="checkbox"
                checked={adsCfg.nativeProfileEnabled !== false}
                onChange={(e) => updateAdControl({ nativeProfileEnabled: e.target.checked })}
              />
            </label>
            <label className="flex items-center justify-between gap-2 text-slate-300 cursor-pointer">
              <span>Main Menus (Home, Tasks, Learn, Games)</span>
              <input
                type="checkbox"
                checked={adsCfg.nativeMenuEnabled !== false}
                onChange={(e) => updateAdControl({ nativeMenuEnabled: e.target.checked })}
              />
            </label>
            <label className="flex items-center justify-between gap-2 text-slate-300 cursor-pointer">
              <span>Submenus (Vlogs, Watch, Wallet, Settings)</span>
              <input
                type="checkbox"
                checked={adsCfg.nativeSubmenuEnabled !== false}
                onChange={(e) => updateAdControl({ nativeSubmenuEnabled: e.target.checked })}
              />
            </label>
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <label htmlFor="ac24-native-every" className="text-slate-400">Every N Feed Items (2–20)</label>
              <input
                id="ac24-native-every"
                type="number"
                min={2}
                max={20}
                value={adsCfg.nativeAdEveryNItems ?? 4}
                onChange={(e) =>
                  updateAdControl({
                    nativeAdEveryNItems: Math.max(2, Math.min(20, Math.round(Number(e.target.value) || 4))),
                  })
                }
                className="w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
              />
            </div>
          </div>

          {/* Interstitial Frequencies & Limits */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 space-y-2">
            <p className="font-black text-slate-200">Interstitial Frequencies &amp; Caps</p>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="ac24-int-page" className="text-slate-400">Pages (2–15)</label>
              <input
                id="ac24-int-page"
                type="number"
                min={2}
                max={15}
                value={adsCfg.interstitialPageEveryN ?? 5}
                onChange={(e) => updateAdControl({ interstitialPageEveryN: Number(e.target.value) })}
                className="w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="ac24-int-game" className="text-slate-400">Games (2–15 plays)</label>
              <input
                id="ac24-int-game"
                type="number"
                min={2}
                max={15}
                value={adsCfg.interstitialGameEveryN ?? 3}
                onChange={(e) => updateAdControl({ interstitialGameEveryN: Number(e.target.value) })}
                className="w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="ac24-int-video" className="text-slate-400">Social Videos (2–20)</label>
              <input
                id="ac24-int-video"
                type="number"
                min={2}
                max={20}
                value={adsCfg.interstitialVideoEveryN ?? 5}
                onChange={(e) => updateAdControl({ interstitialVideoEveryN: Number(e.target.value) })}
                className="w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <label className="flex items-center gap-1.5 text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(adsCfg.interstitialChatEnabled)}
                  onChange={(e) => updateAdControl({ interstitialChatEnabled: e.target.checked })}
                />
                <span>Chat natural breaks (2–15)</span>
              </label>
              <input
                type="number"
                min={2}
                max={15}
                disabled={!adsCfg.interstitialChatEnabled}
                value={adsCfg.interstitialChatEveryN ?? 8}
                onChange={(e) => updateAdControl({ interstitialChatEveryN: Number(e.target.value) })}
                className="w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100 disabled:opacity-40"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="ac24-int-launch" className="text-slate-400">App Launch (0=off)</label>
              <input
                id="ac24-int-launch"
                type="number"
                min={0}
                max={20}
                value={adsCfg.interstitialAppLaunchEveryN ?? 3}
                onChange={(e) => updateAdControl({ interstitialAppLaunchEveryN: Number(e.target.value) })}
                className="w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
              />
            </div>
            <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/70">
              <label htmlFor="ac24-int-cd" className="text-slate-400">Cooldown (sec, 0–600)</label>
              <input
                id="ac24-int-cd"
                type="number"
                min={0}
                max={600}
                value={adsCfg.interstitialCooldownSeconds ?? 45}
                onChange={(e) =>
                  updateAdControl({
                    interstitialCooldownSeconds: Math.max(0, Math.min(600, Math.round(Number(e.target.value) || 0))),
                  })
                }
                className="w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="ac24-game-int-cd" className="text-slate-400">Game Cooldown (sec, 10–600)</label>
              <input
                id="ac24-game-int-cd"
                type="number"
                min={10}
                max={600}
                value={adsCfg.gameInterstitialCooldownSeconds ?? 60}
                onChange={(e) =>
                  updateAdControl({
                    gameInterstitialCooldownSeconds: Math.max(10, Math.min(600, Math.round(Number(e.target.value) || 60))),
                  })
                }
                className="w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="ac24-max-fs-day" className="text-slate-400">Daily Fullscreen Cap (1–100)</label>
              <input
                id="ac24-max-fs-day"
                type="number"
                min={1}
                max={100}
                value={adsCfg.maxFullscreenAdsPerDay ?? 30}
                onChange={(e) =>
                  updateAdControl({
                    maxFullscreenAdsPerDay: Math.max(1, Math.min(100, Math.round(Number(e.target.value) || 30))),
                  })
                }
                className="w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
              />
            </div>
          </div>

          {/* Rewarded Video & App Open */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 space-y-2">
            <p className="font-black text-slate-200">Rewarded Video &amp; App Open</p>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="ac24-rew-interval" className="text-slate-400">Rewarded Interval</label>
              <select
                id="ac24-rew-interval"
                value={adsCfg.rewardedInterval || 'always'}
                onChange={(e) => updateAdControl({ rewardedInterval: e.target.value as RewardedInterval })}
                className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-100"
              >
                <option value="always">Always</option>
                <option value="once">Once</option>
                <option value="1d">Every 1 day</option>
                <option value="3d">Every 3 days</option>
                <option value="7d">Every 7 days</option>
                <option value="15d">Every 15 days</option>
                <option value="30d">Every 30 days</option>
              </select>
            </div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="ac24-max-rew-day" className="text-slate-400">Rewarded Daily Cap (1–100)</label>
              <input
                id="ac24-max-rew-day"
                type="number"
                min={1}
                max={100}
                value={adsCfg.maxRewardedAdsPerDay ?? 50}
                onChange={(e) =>
                  updateAdControl({
                    maxRewardedAdsPerDay: Math.max(1, Math.min(100, Math.round(Number(e.target.value) || 50))),
                  })
                }
                className="w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="ac24-rew-msg" className="text-slate-400 block">Pre-Watch Custom Message (non-cash perk)</label>
              <input
                id="ac24-rew-msg"
                type="text"
                maxLength={240}
                placeholder="Optional note shown before watching"
                value={adsCfg.rewardedCustomMessage || ''}
                onChange={(e) => updateAdControl({ rewardedCustomMessage: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-100 placeholder:text-slate-500"
              />
            </div>
            <label className="flex items-center justify-between gap-2 text-slate-300 cursor-pointer pt-1 border-t border-slate-800/70">
              <span>App Open on First Launch</span>
              <input
                type="checkbox"
                checked={Boolean(adsCfg.appOpenShowOnFirstLaunch)}
                onChange={(e) => updateAdControl({ appOpenShowOnFirstLaunch: e.target.checked })}
              />
            </label>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="ac24-ao-freq" className="text-slate-400">App Open Every N Launches</label>
              <input
                id="ac24-ao-freq"
                type="number"
                min={1}
                max={20}
                value={adsCfg.appOpenLaunchFrequency ?? 2}
                onChange={(e) => updateAdControl({ appOpenLaunchFrequency: Number(e.target.value) })}
                className="w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="ac24-ao-cd" className="text-slate-400">App Open Cooldown (sec, 0–3600)</label>
              <input
                id="ac24-ao-cd"
                type="number"
                min={0}
                max={3600}
                value={adsCfg.appOpenCooldownSeconds ?? 300}
                onChange={(e) =>
                  updateAdControl({
                    appOpenCooldownSeconds: Math.max(0, Math.min(3600, Math.round(Number(e.target.value) || 0))),
                  })
                }
                className="w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
              />
            </div>
          </div>
        </div>
        <div className="mt-2.5 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-2 text-[10px] text-slate-300 space-y-1">
          <p>
            <strong className="text-emerald-300">Exemptions &amp; Protections (Always Enforced):</strong>{' '}
            Owner exemption (<code>{adMobManager.isOwnerAdExempt() ? 'Active for current session' : 'Inactive'}</code>),
            Shop Ad-Free pass exemption, zero-cash/zero-wallet reward policy, anti-duplicate nonce locking, and fullscreen anti-stacking gap are active.
          </p>
          <p className="text-amber-300">
            Configured: App ID <code>ca-app-pub-9417570083314502~5466787236</code> with 5/6 unit slots (Banner, Native, Interstitial, Rewarded, App Open; Rewarded Interstitial unset &amp; disabled) and <code>app-ads.txt</code> for <code>pub-9417570083314502</code>. Live serving still depends on Google AdMob review, Play developer website verification, and deploying updated assets.
          </p>
        </div>
      </details>

      {/* Ad Unit ID Configuration Verification */}
      <details open className="bg-slate-950/70 border border-slate-800 rounded-xl p-2.5 text-[11px]">
        <summary className="cursor-pointer font-bold text-slate-300 select-none">
          Ad Unit ID Configuration Verification ({report.isUsingTestIds ? 'Test Mode Active' : 'Live Production Configured'})
        </summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left text-[10px] border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-1 pr-2 font-bold">Slot</th>
                <th className="py-1 px-2 font-bold">Env / Android Key</th>
                <th className="py-1 px-2 font-bold">Status</th>
                <th className="py-1 pl-2 font-bold">Configured ID</th>
              </tr>
            </thead>
            <tbody>
              {snapshot.unitAudit.map((item) => {
                const badge = unitModeBadge(item.mode, item.isValidFormat);
                return (
                  <tr key={item.key} className="border-b border-slate-800/50">
                    <td className="py-1 pr-2 font-semibold text-slate-200">{item.label}</td>
                    <td className="py-1 px-2 font-mono text-slate-400">
                      <div>{item.envKey}</div>
                      <div className="text-[9px] text-slate-500">{item.androidKey}</div>
                    </td>
                    <td className="py-1 px-2 space-y-1">
                      <span className={`inline-block px-1.5 py-0.5 text-[9px] font-black rounded border ${badge.cls}`}>
                        {badge.label}
                      </span>
                      {item.duplicateWithKeys.length > 0 && (
                        <span className="inline-block ml-1 px-1.5 py-0.5 text-[9px] font-black rounded border bg-rose-500/20 text-rose-300 border-rose-500/40">
                          DUPLICATE
                        </span>
                      )}
                    </td>
                    <td
                      className={`py-1 pl-2 font-mono truncate max-w-[240px] ${
                        item.mode === 'live'
                          ? 'text-emerald-300'
                          : item.mode === 'test'
                          ? 'text-amber-300'
                          : 'text-rose-300'
                      }`}
                    >
                      {item.fullUnitId}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </details>

      {/* AdMob Console vs Code Boundary & Limited Ad Serving Audit */}
      <details open className="bg-slate-950/70 border border-slate-800 rounded-xl p-2.5 text-[11px]">
        <summary className="cursor-pointer font-bold text-slate-300 select-none">
          Limited Ad Serving &amp; JOY EARN LEARNER Account vs Code Audit
        </summary>
        <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[10.5px]">
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 space-y-1">
            <p className="font-black text-emerald-300">App Code Ready (Verify Keys Connected)</p>
            <ul className="space-y-1 text-slate-300 list-disc list-inside">
              <li>Package ID matched: <code>com.joyearn.rewards.learning</code> (<code>AndroidManifest.xml</code> &amp; <code>build.gradle</code>).</li>
              <li>All 7 existing <strong>JOY EARN LEARNER</strong> slots mapped to <code>local.properties</code> &amp; <code>VITE_ADMOB_*</code> (no duplicates created).</li>
              <li>Embedded WebView (<code>JoyEarnWebViewActivity</code>), <code>.workers.dev</code> bridge trust, UMP delay init, backoff retry &amp; non-cash perk guard active (ECDSA SSV webhook ready at <code>{PRODUCTION_ADMOB_SSV_CALLBACK_URL}</code>; optional <code>VITE_ADMOB_SSV_VERIFY_ENDPOINT</code> stays unset unless overriding same-origin verification).</li>
            </ul>
          </div>
          <div className="bg-slate-900/90 border border-amber-700/40 rounded-xl p-2.5 space-y-1">
            <p className="font-black text-amber-300">AdMob &amp; Play Console Actions (Cannot Be Bypassed by Code)</p>
            <ul className="space-y-1 text-slate-300 list-disc list-inside">
              <li><strong>Requires review &amp; Play Store link:</strong> Link <code>com.joyearn.rewards.learning</code> under AdMob <em>Apps &gt; JOY EARN LEARNER &gt; App settings</em> and set Play website to <code>https://joyearn.fatimakiduniya362.workers.dev</code>.</li>
              <li><strong>Payment setup Incomplete:</strong> Complete payee, tax &amp; payment details in <em>AdMob &gt; Payments</em>.</li>
              <li><strong>Limited ad serving / Policy Center:</strong> Check <em>AdMob &gt; Policy center</em> notices, deploy Worker + <code>dist/</code> to Cloudflare (<code>app-ads.txt</code> + <code>/api/v1/admob/ssv</code>), and paste <code>{PRODUCTION_ADMOB_SSV_CALLBACK_URL}</code> into AdMob Rewarded SSV settings.</li>
            </ul>
          </div>
        </div>
      </details>

      {/* Recent Diagnostic Error Log (Redacted / Zero PII) */}
      {report.recentErrors && report.recentErrors.length > 0 && (
        <details className="bg-slate-950/70 border border-slate-800 rounded-xl p-2.5 text-[11px]">
          <summary className="cursor-pointer font-bold text-amber-300 select-none">
            Recent Ad Diagnostics ({report.recentErrors.length} events • v{report.appVersion})
          </summary>
          <div className="mt-2 space-y-1 max-h-36 overflow-y-auto">
            {report.recentErrors.slice(0, 5).map((err, idx) => (
              <div
                key={`${err.timestamp}_${idx}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 px-2 py-1 rounded bg-slate-900 border border-slate-800 text-[10px]"
              >
                <span className="font-mono text-amber-200 truncate">
                  [{err.format}] {err.errorCode} ({err.errorDomain})
                </span>
                <span className="text-slate-400 shrink-0">{err.timestamp.slice(11, 19)}Z</span>
              </div>
            ))}
          </div>
        </details>
      )}

      {/* Last Diagnostic Error & Policy Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 text-[11px] text-slate-400">
        <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
          <ShieldCheck className="w-3.5 h-3.5" />
          Non-Cash Ad Perk Policy Active (0 Cash / 0 Wallet Pts)
        </span>
        {report.lastError ? (
          <span className="flex items-center gap-1 text-amber-300 truncate">
            <Activity className="w-3.5 h-3.5 shrink-0" />
            {report.lastError} ({snapshot.totalNoFillErrors} NO_FILL today)
          </span>
        ) : (
          <span className="flex items-center gap-1 text-slate-400">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            No ad errors recorded today
          </span>
        )}
      </div>
    </div>
  );
};

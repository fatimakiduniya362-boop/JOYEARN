import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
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
  ADMOB_CONFIG,
  AppAdsTxtCheckResult,
} from '../services/adMobService';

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

export const AdminAdMobAnalyticsPanel: React.FC = () => {
  const [report, setReport] = useState<AdMobAnalyticsReport>(() =>
    adMobManager.getAnalyticsReport()
  );
  const [appAdsCheck, setAppAdsCheck] = useState<AppAdsTxtCheckResult | null>(null);
  const [checkingAppAds, setCheckingAppAds] = useState(false);
  const [inspectorStatus, setInspectorStatus] = useState<string | null>(null);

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
    const res = await adMobManager.checkAppAdsTxtStatus();
    setAppAdsCheck(res);
    setCheckingAppAds(false);
  };

  useEffect(() => {
    void handleCheckAppAds();
  }, []);

  const totalRequests = ALL_AD_FORMATS.reduce((sum, f) => sum + (report.formats[f]?.requests || 0), 0);
  const totalMatched = ALL_AD_FORMATS.reduce((sum, f) => sum + (report.formats[f]?.matched || 0), 0);
  const totalLoaded = ALL_AD_FORMATS.reduce((sum, f) => sum + (report.formats[f]?.loaded || 0), 0);
  const totalImpressions = ALL_AD_FORMATS.reduce((sum, f) => sum + (report.formats[f]?.impressions || 0), 0);
  const totalClicks = ALL_AD_FORMATS.reduce((sum, f) => sum + (report.formats[f]?.clicks || 0), 0);
  const totalNoFill = ALL_AD_FORMATS.reduce((sum, f) => sum + (report.formats[f]?.noFillErrors || 0), 0);
  const totalDailyRevenue = ALL_AD_FORMATS.reduce(
    (sum, f) => sum + (report.formats[f]?.reportedRevenueUsd || 0),
    0
  );

  const matchRate = totalRequests > 0 ? ((totalMatched / totalRequests) * 100).toFixed(1) : '0.0';
  const fillRate = totalRequests > 0 ? ((totalImpressions / totalRequests) * 100).toFixed(1) : '0.0';
  const showRate = totalMatched > 0 ? ((totalImpressions / totalMatched) * 100).toFixed(1) : '0.0';
  const ecpm = totalImpressions > 0 ? ((totalDailyRevenue / totalImpressions) * 1000).toFixed(2) : '0.00';

  const unitConfigRows: { name: string; unitId: string }[] = [
    { name: 'App ID', unitId: ADMOB_CONFIG.ADMOB_APP_ID },
    { name: 'Adaptive Banner', unitId: ADMOB_CONFIG.BANNER_HOME_UNIT_ID },
    { name: 'Native Advanced', unitId: ADMOB_CONFIG.NATIVE_UNIT_ID },
    { name: 'Interstitial', unitId: ADMOB_CONFIG.INTERSTITIAL_UNIT_ID },
    { name: 'Rewarded Video', unitId: ADMOB_CONFIG.REWARDED_UNIT_ID },
    { name: 'Rewarded Interstitial', unitId: ADMOB_CONFIG.REWARDED_INTERSTITIAL_UNIT_ID },
    { name: 'App Open', unitId: ADMOB_CONFIG.APP_OPEN_UNIT_ID },
  ];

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
          <p className="text-slate-400 font-semibold">Ad Unit Mode</p>
          <p className={`font-black mt-0.5 ${report.isUsingTestIds ? 'text-amber-400' : 'text-emerald-400'}`}>
            {report.isUsingTestIds ? 'Google Test IDs' : 'Production IDs'}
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

      {/* Warning if Test IDs, No Reporting API, No SSV Endpoint, or Missing app-ads.txt */}
      {(report.isUsingTestIds || !report.reportingApiConnected || !report.ssvEndpointConfigured || appAdsCheck?.status !== 'verified') && (
        <div className="bg-amber-950/50 border border-amber-700/60 rounded-xl p-3 text-xs text-amber-200 space-y-1.5">
          <p className="font-black flex items-center gap-1.5 text-amber-300">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Production AdMob &amp; Fill Rate Readiness Checklist</span>
          </p>
          {report.isUsingTestIds && (
            <p className="text-[11px]">
              • Currently running official Google Test IDs. Add your live <code className="text-amber-100">VITE_ADMOB_*</code> and Android <code className="text-amber-100">local.properties</code> AdMob Unit IDs before Play Store release to earn live AdMob revenue.
            </p>
          )}
          {!report.reportingApiConnected && (
            <p className="text-[11px]">
              • Google AdMob Reporting API is not connected (<code className="text-amber-100">VITE_ADMOB_REPORTING_ENDPOINT</code> unset); estimated earnings &amp; eCPM remain <strong>$0.00</strong> until connected (never confirmed payout).
            </p>
          )}
          {!report.ssvEndpointConfigured && (
            <p className="text-[11px]">
              • AdMob Server-Side Verification (SSV) endpoint (<code className="text-amber-100">VITE_ADMOB_SSV_VERIFY_ENDPOINT</code>) is not configured; rewarded completions currently rely on SDK nonces &amp; duplicate protection.
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-0.5">
            <span>
              • <strong>app-ads.txt</strong>:{' '}
              {appAdsCheck ? appAdsCheck.details : 'Checking domain root...'}
            </span>
            <button
              type="button"
              onClick={() => void handleCheckAppAds()}
              disabled={checkingAppAds}
              className="px-2 py-0.5 rounded bg-amber-900/80 hover:bg-amber-800 text-amber-100 font-bold text-[10px]"
            >
              {checkingAppAds ? 'Checking...' : 'Re-check app-ads.txt'}
            </button>
          </div>
        </div>
      )}

      {/* Key Delivery & Yield Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
          <p className="text-[10px] text-slate-400 font-bold">Requests</p>
          <p className="text-base font-black text-white tabular-nums">{totalRequests}</p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
          <p className="text-[10px] text-slate-400 font-bold">Matched</p>
          <p className="text-base font-black text-sky-400 tabular-nums">{totalMatched}</p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
          <p className="text-[10px] text-slate-400 font-bold">Loaded</p>
          <p className="text-base font-black text-indigo-300 tabular-nums">{totalLoaded}</p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
          <p className="text-[10px] text-slate-400 font-bold">Impressions</p>
          <p className="text-base font-black text-emerald-400 tabular-nums">{totalImpressions}</p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
          <p className="text-[10px] text-slate-400 font-bold">Clicks</p>
          <p className="text-base font-black text-pink-300 tabular-nums">{totalClicks}</p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
          <p className="text-[10px] text-slate-400 font-bold">Match Rate</p>
          <p className="text-base font-black text-white tabular-nums">{matchRate}%</p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
          <p className="text-[10px] text-slate-400 font-bold">Fill Rate</p>
          <p className="text-base font-black text-indigo-300 tabular-nums">{fillRate}%</p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
          <p className="text-[10px] text-slate-400 font-bold">Show Rate</p>
          <p className="text-base font-black text-white tabular-nums">{showRate}%</p>
        </div>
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
            ${totalDailyRevenue.toFixed(2)}
          </p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
          <p className="text-[10px] text-slate-400 font-bold">Monthly Reported</p>
          <p className="text-sm font-black text-emerald-300 tabular-nums">
            ${(report.monthlyReportedRevenueUsd || 0).toFixed(2)}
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
              <th className="py-1.5 px-2 font-bold text-right">Load</th>
              <th className="py-1.5 px-2 font-bold text-right">Imp</th>
              <th className="py-1.5 px-2 font-bold text-right">Clicks</th>
              <th className="py-1.5 px-2 font-bold text-right">NO_FILL</th>
              <th className="py-1.5 px-2 font-bold text-right">Err</th>
              <th className="py-1.5 pl-2 font-bold text-right">Rev</th>
            </tr>
          </thead>
          <tbody>
            {ALL_AD_FORMATS.map((f) => {
              const row = report.formats[f];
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
                  <td className="py-1.5 px-2 text-right tabular-nums text-indigo-300">{row.loaded || 0}</td>
                  <td className="py-1.5 px-2 text-right tabular-nums text-emerald-300">{row.impressions}</td>
                  <td className="py-1.5 px-2 text-right tabular-nums text-pink-300">{row.clicks || 0}</td>
                  <td className="py-1.5 px-2 text-right tabular-nums text-amber-300">{row.noFillErrors}</td>
                  <td className="py-1.5 px-2 text-right tabular-nums text-rose-300">
                    {row.loadErrors + row.showErrors}
                  </td>
                  <td className="py-1.5 pl-2 text-right tabular-nums text-emerald-300">
                    ${(row.reportedRevenueUsd || 0).toFixed(2)}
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

      {/* AdMob Console vs Code Boundary */}
      <details className="bg-slate-950/70 border border-slate-800 rounded-xl p-2.5 text-[11px]">
        <summary className="cursor-pointer font-bold text-slate-300 select-none">
          AdMob Console vs App Code Checks (Why Real Devices Can Still Return NO_FILL)
        </summary>
        <ul className="mt-2 space-y-1 text-[10.5px] text-slate-300 list-disc list-inside">
          <li><strong>Code fixes active:</strong> Embedded Android WebView host (<code>MainActivity extends JoyEarnWebViewActivity</code>), UMP auto-retry, banner ref-counting, 6 formats, and natural-break triggers.</li>
          <li><strong>AdMob Console / Account checks (outside code):</strong> Verify zero Policy Center ad-serving limits, complete app review + Play Store link, verify PIN/payment details, set eCPM floors to All Prices / Google-optimized, and replace placeholder Publisher ID in <code>app-ads.txt</code>.</li>
        </ul>
      </details>

      {/* Active Unit IDs Audit */}
      <details className="bg-slate-950/70 border border-slate-800 rounded-xl p-2.5 text-[11px]">
        <summary className="cursor-pointer font-bold text-slate-300 select-none">
          Inspect Configured AdMob IDs ({report.isUsingTestIds ? 'Test Mode' : 'Live Mode'})
        </summary>
        <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {unitConfigRows.map((item) => {
            const isTest = item.unitId.includes('3940256099942544');
            return (
              <div
                key={item.name}
                className="flex items-center justify-between gap-2 px-2 py-1 rounded bg-slate-900 border border-slate-800"
              >
                <span className="text-slate-400 font-semibold">{item.name}</span>
                <span className={`font-mono text-[10px] truncate ${isTest ? 'text-amber-300' : 'text-emerald-300'}`}>
                  {item.unitId}
                </span>
              </div>
            );
          })}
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
          AdMob Verification Policy Active (1 Completed Ad = +1 Pt)
        </span>
        {report.lastError ? (
          <span className="flex items-center gap-1 text-amber-300 truncate">
            <Activity className="w-3.5 h-3.5 shrink-0" />
            {report.lastError} ({totalNoFill} NO_FILL today)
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

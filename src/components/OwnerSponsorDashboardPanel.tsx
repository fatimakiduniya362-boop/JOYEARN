import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Building2,
  CheckCircle2,
  Crown,
  DollarSign,
  Edit3,
  Eye,
  Flag,
  Layers,
  Lock,
  Pause,
  Play,
  Plus,
  Power,
  RefreshCw,
  ShieldCheck,
  Sliders,
  XCircle,
} from 'lucide-react';
import {
  AdFinancialLedgerEntry,
  AdFrequencyConfig,
  AdModerationReport,
  AdPlacement,
  AdvertiserAccount,
  AdvertiserStatus,
  DirectAdCampaign,
  FinancialLedgerType,
  OwnerAuditLogEntry,
  SevenLedgerSummary,
  SponsorCtaLabel,
  VerificationStatusLabel,
} from '../../shared/adPlatformTypes';
import {
  calculateCampaignContractedAmountUsd,
  computeSevenLedgerSummary,
  DEFAULT_AD_FREQUENCY_CONFIG,
  isVerifiedOwnerEmail,
  SPONSOR_AD_CATEGORIES,
} from '../../shared/adPlatformValidation';
import {
  getLocalFrequencyConfig,
  getLocalTelemetryEvents,
  getMediationAdaptersStatus,
  summarizeTelemetryEvents,
} from '../services/adEngineService';
import { adMobManager } from '../services/adMobService';
import {
  addFinancialLedgerEntryForOwner,
  buildOwnerReadinessChecklist,
  fetchAllAdvertisersForOwner,
  fetchAllCampaignsForOwner,
  fetchLedgerEntriesForOwner,
  fetchModerationReportsForOwner,
  fetchOwnerAuditLogs,
  ownerCampaignAction,
  ownerCreateDirectCampaign,
  ownerCreateOrUpdateAdvertiser,
  resolveModerationReportForOwner,
  reviewAdvertiserAccountForOwner,
  saveOwnerFrequencyConfig,
  uploadSponsorCreativeMedia,
} from '../services/advertiserPortalService';

interface OwnerSponsorDashboardPanelProps {
  ownerEmail?: string | null;
  emailVerified?: boolean;
}

const LEDGER_LABELS: {
  type: FinancialLedgerType;
  title: string;
  defaultLabel: VerificationStatusLabel;
  hint: string;
}[] = [
  {
    type: 'admob_estimated',
    title: '1. AdMob Estimated Revenue',
    defaultLabel: 'Estimated',
    hint: 'Provisional AdMob reporting estimate only — NEVER mixed into verified cash.',
  },
  {
    type: 'admob_finalized',
    title: '2. AdMob Finalized Revenue',
    defaultLabel: 'Finalized',
    hint: 'Finalized monthly AdMob statement / bank payout received.',
  },
  {
    type: 'other_network',
    title: '3. Other Network Revenue',
    defaultLabel: 'Estimated',
    hint: 'Future AdMob Mediation / Ad Manager finalized or estimated partner revenue.',
  },
  {
    type: 'sponsor_invoice',
    title: '4. Direct Sponsor Invoices',
    defaultLabel: 'Pending',
    hint: 'Issued direct brand sponsorship invoices (not cash until manually verified).',
  },
  {
    type: 'sponsor_payment_verified',
    title: '5. Manually Verified Sponsor Payments',
    defaultLabel: 'Manually Verified',
    hint: 'Real cash payments manually confirmed by Owner with transaction reference.',
  },
  {
    type: 'outstanding_balance',
    title: '6. Outstanding Sponsor Balances',
    defaultLabel: 'Pending',
    hint: 'Remaining unpaid sponsor invoice balance owed.',
  },
  {
    type: 'refund_adjustment',
    title: '7. Refunds & Adjustments',
    defaultLabel: 'Finalized',
    hint: 'Campaign refunds, credits, or fee adjustments.',
  },
];

export const OwnerSponsorDashboardPanel: React.FC<OwnerSponsorDashboardPanelProps> = ({
  ownerEmail,
  emailVerified = true,
}) => {
  const isOwner = isVerifiedOwnerEmail(ownerEmail, emailVerified);

  const [subTab, setSubTab] = useState<'overview' | 'campaigns' | 'ledgers' | 'controls'>('overview');
  const [loading, setLoading] = useState(false);
  const [bannerMsg, setBannerMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [advertisers, setAdvertisers] = useState<AdvertiserAccount[]>([]);
  const [campaigns, setCampaigns] = useState<DirectAdCampaign[]>([]);
  const [ledgerEntries, setLedgerEntries] = useState<AdFinancialLedgerEntry[]>([]);
  const [ledgerSummary, setLedgerSummary] = useState<SevenLedgerSummary>(() => computeSevenLedgerSummary([]));
  const [moderationReports, setModerationReports] = useState<AdModerationReport[]>([]);
  const [auditLogs, setAuditLogs] = useState<OwnerAuditLogEntry[]>([]);
  const [freqConfig, setFreqConfig] = useState<AdFrequencyConfig>(() => getLocalFrequencyConfig());
  const [appAdsVerified, setAppAdsVerified] = useState(false);

  // Campaign View Report / Edit modal state
  const [inspectCampaign, setInspectCampaign] = useState<DirectAdCampaign | null>(null);
  const [editingCampaign, setEditingCampaign] = useState<DirectAdCampaign | null>(null);
  const [editHeadline, setEditHeadline] = useState('');
  const [editDestination, setEditDestination] = useState('');
  const [editDailyCap, setEditDailyCap] = useState(4);

  // Ledger Entry Form state
  const [ledgerType, setLedgerType] = useState<FinancialLedgerType>('sponsor_payment_verified');
  const [ledgerAmount, setLedgerAmount] = useState('');
  const [ledgerCampaignId, setLedgerCampaignId] = useState('');
  const [ledgerAdvertiser, setLedgerAdvertiser] = useState('');
  const [ledgerInvoice, setLedgerInvoice] = useState('');
  const [ledgerTxRef, setLedgerTxRef] = useState('');
  const [ledgerMethod, setLedgerMethod] = useState('Bank Transfer');
  const [ledgerDate, setLedgerDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [ledgerNotes, setLedgerNotes] = useState('');
  const [ledgerManuallyVerified, setLedgerManuallyVerified] = useState(true);

  // Owner Add/Edit Advertiser & Create Direct Campaign state
  const [showAdvertiserForm, setShowAdvertiserForm] = useState(false);
  const [advUidEdit, setAdvUidEdit] = useState('');
  const [advCompanyName, setAdvCompanyName] = useState('');
  const [advContactName, setAdvContactName] = useState('');
  const [advEmail, setAdvEmail] = useState('');
  const [advPhone, setAdvPhone] = useState('');
  const [advWebsite, setAdvWebsite] = useState('https://');
  const [advLogoUrl, setAdvLogoUrl] = useState('/icon.svg');
  const [advCountry, setAdvCountry] = useState('PK');
  const [advCategory, setAdvCategory] = useState<string>(SPONSOR_AD_CATEGORIES[0]);
  const [advStatus, setAdvStatus] = useState<AdvertiserStatus>('approved');

  const [showCreateCampaignModal, setShowCreateCampaignModal] = useState(false);
  const [newCmpCompany, setNewCmpCompany] = useState('');
  const [newCmpAdvertiserUid, setNewCmpAdvertiserUid] = useState('');
  const [newCmpHeadline, setNewCmpHeadline] = useState('');
  const [newCmpCaption, setNewCmpCaption] = useState('');
  const [newCmpDestUrl, setNewCmpDestUrl] = useState('https://');
  const [newCmpCta, setNewCmpCta] = useState<SponsorCtaLabel>('Learn More');
  const [newCmpCategory, setNewCmpCategory] = useState<string>(SPONSOR_AD_CATEGORIES[0]);
  const [newCmpCreativeType, setNewCmpCreativeType] = useState<'image' | 'video'>('image');
  const [newCmpCreativeUrl, setNewCmpCreativeUrl] = useState('');
  const [newCmpBrandLogo, setNewCmpBrandLogo] = useState('/icon.svg');
  const [newCmpPlacements, setNewCmpPlacements] = useState<AdPlacement[]>(['reels_sponsored', 'feed_native']);
  const [newCmpPricingModel, setNewCmpPricingModel] = useState<'cpm' | 'cpc' | 'fixed'>('fixed');
  const [newCmpUnitRate, setNewCmpUnitRate] = useState(75);
  const [newCmpTargetImps, setNewCmpTargetImps] = useState(18000);
  const [newCmpDailyCap, setNewCmpDailyCap] = useState(4);
  const [newCmpStartDate, setNewCmpStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [newCmpEndDate, setNewCmpEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  });
  const [uploadingOwnerAsset, setUploadingOwnerAsset] = useState(false);

  const loadAllOwnerData = useCallback(async () => {
    if (!isOwner) return;
    setLoading(true);
    try {
      const [advs, cmps, led, mods, logs, appAds] = await Promise.all([
        fetchAllAdvertisersForOwner(ownerEmail),
        fetchAllCampaignsForOwner(ownerEmail),
        fetchLedgerEntriesForOwner(ownerEmail),
        fetchModerationReportsForOwner(ownerEmail),
        fetchOwnerAuditLogs(ownerEmail),
        adMobManager.checkAppAdsTxtStatus(),
      ]);
      setAdvertisers(advs);
      setCampaigns(cmps);
      setLedgerEntries(led.entries);
      setLedgerSummary(led.summary);
      setModerationReports(mods);
      setAuditLogs(logs);
      setAppAdsVerified(appAds.status === 'verified');
    } finally {
      setLoading(false);
    }
  }, [isOwner, ownerEmail]);

  useEffect(() => {
    void loadAllOwnerData();
  }, [loadAllOwnerData]);

  if (!isOwner) {
    return (
      <div className="p-6 rounded-2xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-center space-y-2">
        <Lock className="w-8 h-8 text-rose-500 mx-auto" />
        <h3 className="text-sm font-extrabold text-rose-900 dark:text-rose-100">
          Owner Authorization Required
        </h3>
        <p className="text-xs text-rose-700 dark:text-rose-300">
          Ad & Sponsor Governance is strictly locked to verified owner account{' '}
          <strong>joyearnlearner@gmail.com</strong>.
        </p>
      </div>
    );
  }

  const telemetrySummary = summarizeTelemetryEvents(getLocalTelemetryEvents());
  const mediationAdapters = getMediationAdaptersStatus();
  const checklist = buildOwnerReadinessChecklist({
    advertisersCount: advertisers.length,
    campaignsCount: campaigns.length,
    verifiedPaymentsCount: ledgerEntries.filter(
      (e) => e.ledgerType === 'sponsor_payment_verified' && e.manuallyVerified
    ).length,
    appAdsVerified,
  });

  const handleCampaignCmd = async (
    campaignId: string,
    action: 'approve' | 'reject' | 'pause' | 'resume' | 'enable' | 'disable' | 'complete',
    reason?: string
  ) => {
    setLoading(true);
    setBannerMsg(null);
    try {
      const res = await ownerCampaignAction({
        ownerEmail,
        campaignId,
        action,
        reason,
      });
      if (!res.ok) {
        setBannerMsg({ type: 'err', text: res.error || 'Action failed.' });
      } else {
        setBannerMsg({ type: 'ok', text: `Campaign ${action.toUpperCase()} completed.` });
        await loadAllOwnerData();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCampaignEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCampaign) return;
    setLoading(true);
    try {
      const res = await ownerCampaignAction({
        ownerEmail,
        campaignId: editingCampaign.id,
        action: 'edit',
        updates: {
          headline: editHeadline,
          destinationUrl: editDestination,
          dailyImpressionCap: editDailyCap,
        },
      });
      if (res.ok) {
        setEditingCampaign(null);
        setBannerMsg({ type: 'ok', text: 'Campaign details updated.' });
        await loadAllOwnerData();
      } else {
        setBannerMsg({ type: 'err', text: res.error || 'Update failed.' });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRecordLedgerEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    setBannerMsg(null);
    const meta = LEDGER_LABELS.find((l) => l.type === ledgerType);
    const verificationLabel: VerificationStatusLabel =
      ledgerType === 'sponsor_payment_verified' && ledgerManuallyVerified
        ? 'Manually Verified'
        : meta?.defaultLabel || 'Estimated';

    const res = await addFinancialLedgerEntryForOwner(ownerEmail, {
      ledgerType,
      verificationLabel,
      amountUsd: Number(ledgerAmount),
      campaignId: ledgerCampaignId || undefined,
      advertiserName: ledgerAdvertiser || undefined,
      invoiceNumber: ledgerInvoice || undefined,
      transactionReference: ledgerTxRef || undefined,
      paymentMethod: ledgerMethod || undefined,
      evidenceNote: ledgerNotes || undefined,
      entryDate: ledgerDate,
      manuallyVerified: ledgerType === 'sponsor_payment_verified' ? ledgerManuallyVerified : ledgerType === 'admob_finalized',
    });

    if (res.ok) {
      setLedgerAmount('');
      setLedgerTxRef('');
      setLedgerInvoice('');
      setLedgerNotes('');
      setBannerMsg({ type: 'ok', text: `Recorded $${res.entry?.amountUsd.toFixed(2)} under ${meta?.title}.` });
      await loadAllOwnerData();
    } else {
      setBannerMsg({ type: 'err', text: res.error || 'Could not add ledger entry.' });
    }
  };

  const handleSaveOwnerAdvertiser = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setBannerMsg(null);
    try {
      const res = await ownerCreateOrUpdateAdvertiser(ownerEmail, {
        uid: advUidEdit || undefined,
        companyName: advCompanyName,
        contactName: advContactName,
        email: advEmail,
        phone: advPhone || undefined,
        websiteUrl: advWebsite,
        logoUrl: advLogoUrl,
        country: advCountry,
        category: advCategory,
        status: advStatus,
      });
      if (!res.ok) {
        setBannerMsg({ type: 'err', text: res.error || 'Could not save advertiser.' });
      } else {
        setBannerMsg({ type: 'ok', text: `Advertiser "${res.account?.companyName}" saved (${res.account?.status}).` });
        setShowAdvertiserForm(false);
        setAdvUidEdit('');
        setAdvCompanyName('');
        setAdvContactName('');
        setAdvEmail('');
        await loadAllOwnerData();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUploadOwnerSponsorAsset = async (
    file: File,
    target: 'adv_logo' | 'cmp_logo' | 'cmp_creative'
  ) => {
    setUploadingOwnerAsset(true);
    setBannerMsg(null);
    try {
      const res = await uploadSponsorCreativeMedia(newCmpAdvertiserUid || advUidEdit || 'owner_direct', file);
      if (!res.ok || !res.url) {
        setBannerMsg({ type: 'err', text: res.error || 'Media upload failed.' });
        return;
      }
      if (target === 'adv_logo') setAdvLogoUrl(res.url);
      else if (target === 'cmp_logo') setNewCmpBrandLogo(res.url);
      else {
        setNewCmpCreativeUrl(res.url);
        if (res.mediaType) setNewCmpCreativeType(res.mediaType);
      }
      setBannerMsg({ type: 'ok', text: 'Sponsor media uploaded cleanly.' });
    } finally {
      setUploadingOwnerAsset(false);
    }
  };

  const handleOwnerCreateCampaignSubmit = async (publishImmediately: boolean) => {
    setLoading(true);
    setBannerMsg(null);
    try {
      const contracted = calculateCampaignContractedAmountUsd({
        pricingModel: newCmpPricingModel,
        unitRateUsd: newCmpUnitRate,
        targetImpressions: newCmpTargetImps,
        fixedAmountUsd: newCmpUnitRate,
      });
      const res = await ownerCreateDirectCampaign(ownerEmail, {
        advertiserUid: newCmpAdvertiserUid || `owner_adv_${Date.now()}`,
        advertiserName: newCmpCompany,
        companyName: newCmpCompany,
        brandLogoUrl: newCmpBrandLogo || '/icon.svg',
        headline: newCmpHeadline,
        caption: newCmpCaption,
        ctaLabel: newCmpCta,
        destinationUrl: newCmpDestUrl,
        creativeType: newCmpCreativeType,
        creativeUrl: newCmpCreativeUrl || '/icon.svg',
        posterImageUrl: newCmpBrandLogo || '/icon.svg',
        placements: newCmpPlacements,
        targetCountries: ['ALL'],
        targetLanguage: 'both',
        targetAudience: 'Families, Students & Everyday Learners',
        adCategory: newCmpCategory,
        pricingModel: newCmpPricingModel,
        unitRateUsd: newCmpUnitRate,
        contractedAmountUsd: contracted,
        targetImpressions: newCmpTargetImps,
        dailyImpressionCap: newCmpDailyCap,
        startDate: newCmpStartDate,
        endDate: newCmpEndDate,
        activateNow: publishImmediately,
      });
      if (!res.ok) {
        setBannerMsg({ type: 'err', text: res.error || 'Failed to create campaign.' });
      } else {
        setShowCreateCampaignModal(false);
        setNewCmpHeadline('');
        setNewCmpCaption('');
        setNewCmpCreativeUrl('');
        setBannerMsg({
          type: 'ok',
          text: `Direct campaign created (${publishImmediately ? 'ACTIVE' : 'PAUSED'}). Contracted budget: $${contracted.toFixed(2)} USD (invoice pending verification).`,
        });
        await loadAllOwnerData();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveControls = async () => {
    setLoading(true);
    setBannerMsg(null);
    try {
      const res = await saveOwnerFrequencyConfig(ownerEmail, freqConfig);
      adMobManager.applyPrivacyPreferences({
        childDirectedTreatment: freqConfig.childDirectedTreatment,
        nonPersonalizedAdsOnly: freqConfig.nonPersonalizedAdsOnly,
      });
      if (res.ok) {
        setBannerMsg({ type: 'ok', text: 'Global Ad Frequency Caps & Privacy rules saved.' });
        await loadAllOwnerData();
      } else {
        setBannerMsg({ type: 'err', text: res.error || 'Failed to save configuration.' });
      }
    } finally {
      setLoading(false);
    }
  };

  const activeCount = campaigns.filter((c) => c.status === 'active' && c.ownerEnabled).length;
  const pendingCount = campaigns.filter((c) => c.status === 'pending_approval').length;
  const totalSponsorImps = campaigns.reduce((s, c) => s + (c.verifiedImpressions || 0), 0);
  const totalSponsorClicks = campaigns.reduce((s, c) => s + (c.verifiedClicks || 0), 0);

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-extrabold">
              JoyEarn Owner Advertising & Sponsor Command
            </h3>
            <p className="text-[11px] text-slate-300">
              Verified Owner: {ownerEmail} · Zero Coding Control · Strict 7-Ledger Isolation
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadAllOwnerData()}
          disabled={loading}
          className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Sub-navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: 'overview', label: 'Overview & Checklist', icon: Activity },
          { id: 'campaigns', label: `Campaigns (${campaigns.length})`, icon: Layers },
          { id: 'ledgers', label: 'Revenue & 7 Ledgers', icon: DollarSign },
          { id: 'controls', label: 'Analytics & Controls', icon: Sliders },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubTab(item.id as typeof subTab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 transition-colors ${
                subTab === item.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {bannerMsg && (
        <div
          className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
            bannerMsg.type === 'ok'
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200'
          }`}
        >
          {bannerMsg.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          <span>{bannerMsg.text}</span>
        </div>
      )}

      {/* TAB 1: OVERVIEW & CHECKLIST */}
      {subTab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="text-[11px] font-semibold text-slate-500">Active Sponsor Campaigns</div>
              <div className="text-xl font-black text-slate-900 dark:text-white mt-0.5 tabular-nums">
                {activeCount}
              </div>
              <div className="text-[10px] text-amber-600 font-semibold mt-0.5">
                {pendingCount} pending owner approval
              </div>
            </div>

            <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="text-[11px] font-semibold text-slate-500">Sponsor Impressions</div>
              <div className="text-xl font-black text-slate-900 dark:text-white mt-0.5 tabular-nums">
                {totalSponsorImps.toLocaleString()}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">
                {totalSponsorClicks.toLocaleString()} clicks
              </div>
            </div>

            <div className="p-3.5 rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30">
              <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                Verified Cash Total
              </div>
              <div className="text-xl font-black text-emerald-800 dark:text-emerald-200 mt-0.5 tabular-nums">
                ${ledgerSummary.verifiedCashTotalUsd.toFixed(2)}
              </div>
              <div className="text-[10px] text-emerald-700/80 dark:text-emerald-300/80 mt-0.5">
                Excludes estimates & unpaid invoices
              </div>
            </div>

            <div className="p-3.5 rounded-2xl border border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/30">
              <div className="text-[11px] font-bold text-amber-700 dark:text-amber-300">
                AdMob Estimated (Separate)
              </div>
              <div className="text-xl font-black text-amber-800 dark:text-amber-200 mt-0.5 tabular-nums">
                ${ledgerSummary.admobEstimatedUsd.toFixed(2)}
              </div>
              <div className="text-[10px] text-amber-700/80 dark:text-amber-300/80 mt-0.5">
                Outstanding Invoices: ${ledgerSummary.outstandingSponsorBalancesUsd.toFixed(2)}
              </div>
            </div>
          </div>

          {/* Live Owner Readiness Checklist */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              Live Monetization & Platform Readiness Checklist
            </h4>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {checklist.map((item) => (
                <div key={item.id} className="py-2.5 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                        {item.category}
                      </span>
                      <span>{item.title}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.detail}
                    </p>
                    {item.actionHint && (
                      <p className="text-[10px] text-indigo-600 dark:text-indigo-400 mt-0.5">
                        Next: {item.actionHint}
                      </p>
                    )}
                  </div>
                  <span
                    className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                      item.status === 'ready'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                    }`}
                  >
                    {item.status === 'ready' ? 'Ready' : 'Action / External'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CAMPAIGNS, ADVERTISERS & SAFETY REPORTS */}
      {subTab === 'campaigns' && (
        <div className="space-y-5">
          {/* Owner Direct Creation Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800">
            <div className="text-xs font-bold text-indigo-950 dark:text-indigo-100">
              Manage Direct Brands & Campaigns directly (CPM / CPC / Fixed)
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setAdvUidEdit('');
                  setShowAdvertiserForm((v) => !v);
                }}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 text-[11px] font-extrabold flex items-center gap-1"
              >
                <Building2 className="w-3.5 h-3.5" /> + Add / Edit Advertiser
              </button>
              <button
                type="button"
                onClick={() => setShowCreateCampaignModal(true)}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-extrabold flex items-center gap-1 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Create Direct Campaign
              </button>
            </div>
          </div>

          {/* Inline Owner Add / Edit Advertiser Form */}
          {showAdvertiserForm && (
            <form
              onSubmit={handleSaveOwnerAdvertiser}
              className="p-4 rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  {advUidEdit ? 'Edit Advertiser Account' : 'Add New Direct Brand / Advertiser'}
                </h4>
                <button
                  type="button"
                  onClick={() => setShowAdvertiserForm(false)}
                  className="text-xs text-slate-400 font-bold"
                >
                  Close
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <input
                  required
                  value={advCompanyName}
                  onChange={(e) => setAdvCompanyName(e.target.value)}
                  placeholder="Company / Brand Name *"
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
                />
                <input
                  required
                  value={advContactName}
                  onChange={(e) => setAdvContactName(e.target.value)}
                  placeholder="Contact Person *"
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
                />
                <input
                  required
                  type="email"
                  value={advEmail}
                  onChange={(e) => setAdvEmail(e.target.value)}
                  placeholder="Business Email *"
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
                />
                <input
                  required
                  type="url"
                  value={advWebsite}
                  onChange={(e) => setAdvWebsite(e.target.value)}
                  placeholder="https://brand.com *"
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
                />
                <input
                  value={advPhone}
                  onChange={(e) => setAdvPhone(e.target.value)}
                  placeholder="Phone (optional)"
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
                />
                <select
                  value={advCategory}
                  onChange={(e) => setAdvCategory(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  {SPONSOR_AD_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <input
                  value={advLogoUrl}
                  onChange={(e) => setAdvLogoUrl(e.target.value)}
                  placeholder="Logo URL..."
                  className="flex-1 min-w-[160px] px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
                />
                <label className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold cursor-pointer">
                  {uploadingOwnerAsset ? 'Uploading...' : 'Upload Logo'}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUploadOwnerSponsorAsset(f, 'adv_logo');
                    }}
                  />
                </label>
                <select
                  value={advStatus}
                  onChange={(e) => setAdvStatus(e.target.value as any)}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-bold"
                >
                  <option value="approved">Approved</option>
                  <option value="pending_approval">Pending Approval</option>
                  <option value="suspended">Suspended</option>
                </select>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-1.5 rounded-xl bg-indigo-600 text-white font-extrabold"
                >
                  Save Advertiser
                </button>
              </div>
            </form>
          )}

          {/* Direct Campaigns */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Direct Sponsor Campaigns — One-Click Lifecycle Control
            </h4>

            {campaigns.length === 0 ? (
              <div className="p-6 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500">
                No direct sponsor campaigns submitted yet.
              </div>
            ) : (
              campaigns.map((cmp) => (
                <div
                  key={cmp.id}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-start gap-3">
                      <img
                        src={cmp.brandLogoUrl || '/icon.svg'}
                        alt={cmp.companyName}
                        className="w-10 h-10 rounded-xl object-cover border border-slate-200 bg-white shrink-0"
                      />
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                            {cmp.headline}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-bold uppercase">
                            {cmp.status.replace('_', ' ')}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              cmp.paymentStatus === 'manually_verified'
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            }`}
                          >
                            {cmp.paymentStatus.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {cmp.companyName} · ${cmp.proposedBudgetUsd} USD ({(cmp.pricingModel || 'fixed').toUpperCase()}) · {cmp.adCategory || 'General'} · {cmp.placements.join(', ')} · {cmp.startDate} → {cmp.endDate}
                        </p>
                        {(cmp.editRequestNote || cmp.cancellationRequested) && (
                          <p className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold mt-1">
                            Advertiser Request:{' '}
                            {cmp.cancellationRequested ? `CANCEL (${cmp.cancellationReason || 'requested'}) ` : ''}
                            {cmp.editRequestNote}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="text-right text-xs font-bold tabular-nums text-slate-700 dark:text-slate-200">
                      <div>{cmp.verifiedImpressions.toLocaleString()} imps</div>
                      <div className="text-[11px] text-slate-500">{cmp.verifiedClicks.toLocaleString()} clicks</div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
                    {cmp.status === 'pending_approval' && (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleCampaignCmd(cmp.id, 'approve')}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-extrabold flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3 h-3" /> APPROVE
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleCampaignCmd(cmp.id, 'reject', 'Rejected by Owner review')}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-extrabold flex items-center gap-1"
                        >
                          <XCircle className="w-3 h-3" /> REJECT
                        </button>
                      </>
                    )}
                    {cmp.status === 'active' && (
                      <button
                        type="button"
                        onClick={() => void handleCampaignCmd(cmp.id, 'pause')}
                        className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-extrabold flex items-center gap-1"
                      >
                        <Pause className="w-3 h-3" /> PAUSE
                      </button>
                    )}
                    {cmp.status === 'paused' && (
                      <button
                        type="button"
                        onClick={() => void handleCampaignCmd(cmp.id, 'resume')}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-extrabold flex items-center gap-1"
                      >
                        <Play className="w-3 h-3" /> RESUME
                      </button>
                    )}
                    {(cmp.status === 'active' || cmp.status === 'paused') && (
                      <button
                        type="button"
                        onClick={() => void handleCampaignCmd(cmp.id, 'complete')}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-[11px] font-bold flex items-center gap-1"
                      >
                        <XCircle className="w-3 h-3" /> END CAMPAIGN
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleCampaignCmd(cmp.id, cmp.ownerEnabled ? 'disable' : 'enable')}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-[11px] font-bold flex items-center gap-1"
                    >
                      <Power className="w-3 h-3" /> {cmp.ownerEnabled ? 'DISABLE' : 'ENABLE'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCampaign(cmp);
                        setEditHeadline(cmp.headline);
                        setEditDestination(cmp.destinationUrl);
                        setEditDailyCap(cmp.dailyImpressionCap);
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold flex items-center gap-1"
                    >
                      <Edit3 className="w-3 h-3" /> EDIT
                    </button>
                    <button
                      type="button"
                      onClick={() => setInspectCampaign(cmp)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-bold flex items-center gap-1"
                    >
                      <Eye className="w-3 h-3" /> VIEW REPORT
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Advertiser Accounts Queue */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" /> Advertiser Accounts ({advertisers.length})
            </h4>
            {advertisers.map((adv) => (
              <div
                key={adv.uid}
                className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {adv.companyName} ({adv.country}) · <span className="uppercase">{adv.status}</span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {adv.contactName} · {adv.email} · {adv.websiteUrl}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setAdvUidEdit(adv.uid);
                      setAdvCompanyName(adv.companyName);
                      setAdvContactName(adv.contactName);
                      setAdvEmail(adv.email);
                      setAdvPhone(adv.phone || '');
                      setAdvWebsite(adv.websiteUrl);
                      setAdvLogoUrl(adv.logoUrl || '/icon.svg');
                      setAdvCountry(adv.country || 'PK');
                      setAdvCategory(adv.category || SPONSOR_AD_CATEGORIES[0]);
                      setAdvStatus(adv.status);
                      setShowAdvertiserForm(true);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void reviewAdvertiserAccountForOwner(ownerEmail, adv.uid, 'approved').then(() =>
                        loadAllOwnerData()
                      )
                    }
                    className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void reviewAdvertiserAccountForOwner(ownerEmail, adv.uid, 'suspended').then(() =>
                        loadAllOwnerData()
                      )
                    }
                    className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold"
                  >
                    Suspend
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Moderation Queue */}
          {moderationReports.length > 0 && (
            <div className="space-y-2.5">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                <Flag className="w-3.5 h-3.5" /> User Ad Safety Reports ({moderationReports.length})
              </h4>
              {moderationReports.map((rep) => (
                <div
                  key={rep.id}
                  className="p-3 rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50/40 dark:bg-rose-950/20 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {rep.advertiserName} · {rep.reason} ({rep.status})
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Action: {rep.action} · Placement: {rep.placement} · {rep.details || 'No extra note'}
                    </div>
                  </div>
                  {rep.status === 'pending_review' && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          void resolveModerationReportForOwner(
                            ownerEmail,
                            rep.id,
                            'campaign_paused',
                            rep.campaignId
                          ).then(() => loadAllOwnerData())
                        }
                        className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold"
                      >
                        Pause Campaign
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void resolveModerationReportForOwner(ownerEmail, rep.id, 'resolved_kept').then(() =>
                            loadAllOwnerData()
                          )
                        }
                        className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs font-bold"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: REVENUE & STRICT 7 LEDGERS */}
      {subTab === 'ledgers' && (
        <div className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-900 dark:text-indigo-100">
            <strong>Strict Financial Separation Guarantee:</strong> Estimated AdMob figures never mix with Verified Cash Received. Sponsor payments require explicit manual Owner verification and transaction references.
          </div>

          {/* 7 Ledger Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: '1. AdMob Estimated', val: ledgerSummary.admobEstimatedUsd, badge: 'Estimated', color: 'amber' },
              { label: '2. AdMob Finalized', val: ledgerSummary.admobFinalizedUsd, badge: 'Finalized', color: 'emerald' },
              { label: '3. Other Networks', val: ledgerSummary.otherNetworksUsd, badge: 'Partner', color: 'slate' },
              { label: '4. Direct Sponsor Invoiced', val: ledgerSummary.directSponsorInvoicedUsd, badge: 'Pending', color: 'amber' },
              { label: '5. Manually Verified Payments', val: ledgerSummary.directSponsorVerifiedReceivedUsd, badge: 'Manually Verified', color: 'emerald' },
              { label: '6. Outstanding Sponsor Balances', val: ledgerSummary.outstandingSponsorBalancesUsd, badge: 'Unpaid', color: 'rose' },
              { label: '7. Refunds & Adjustments', val: ledgerSummary.refundsAndAdjustmentsUsd, badge: 'Adjusted', color: 'slate' },
              { label: 'Verified Cash Received Total', val: ledgerSummary.verifiedCashTotalUsd, badge: 'Cash Only', color: 'emerald' },
            ].map((card) => (
              <div
                key={card.label}
                className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    {card.label}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[9px] font-bold uppercase">
                    {card.badge}
                  </span>
                </div>
                <div className="text-lg font-black text-slate-900 dark:text-white mt-1 tabular-nums">
                  ${card.val.toFixed(2)} USD
                </div>
              </div>
            ))}
          </div>

          {/* Record Ledger Entry / Manual Sponsor Payment Form */}
          <form
            onSubmit={handleRecordLedgerEntry}
            className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3"
          >
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-emerald-500" /> Record Revenue or Verify Sponsor Payment
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold mb-1">Ledger Category</label>
                <select
                  value={ledgerType}
                  onChange={(e) => setLedgerType(e.target.value as FinancialLedgerType)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                >
                  {LEDGER_LABELS.map((l) => (
                    <option key={l.type} value={l.type}>
                      {l.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">Amount (USD) *</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0"
                  value={ledgerAmount}
                  onChange={(e) => setLedgerAmount(e.target.value)}
                  placeholder="75.00"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">Entry Date</label>
                <input
                  type="date"
                  value={ledgerDate}
                  onChange={(e) => setLedgerDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold mb-1">Linked Campaign (Optional)</label>
                <select
                  value={ledgerCampaignId}
                  onChange={(e) => setLedgerCampaignId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                >
                  <option value="">-- General / None --</option>
                  {campaigns.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.companyName}: {c.headline.slice(0, 30)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">Invoice # / Reference</label>
                <input
                  value={ledgerInvoice}
                  onChange={(e) => setLedgerInvoice(e.target.value)}
                  placeholder="INV-2026-001"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">Bank / Payment Tx Ref</label>
                <input
                  value={ledgerTxRef}
                  onChange={(e) => setLedgerTxRef(e.target.value)}
                  placeholder="TRX-998812"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
              <input
                value={ledgerAdvertiser}
                onChange={(e) => setLedgerAdvertiser(e.target.value)}
                placeholder="Advertiser / Network name..."
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <input
                value={ledgerMethod}
                onChange={(e) => setLedgerMethod(e.target.value)}
                placeholder="Method (Bank / JazzCash / Wire)"
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <input
                value={ledgerNotes}
                onChange={(e) => setLedgerNotes(e.target.value)}
                placeholder="Evidence / Notes..."
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
            </div>

            {ledgerType === 'sponsor_payment_verified' && (
              <label className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                <input
                  type="checkbox"
                  checked={ledgerManuallyVerified}
                  onChange={(e) => setLedgerManuallyVerified(e.target.checked)}
                />
                <span>Confirm payment has been manually verified in Owner bank/account</span>
              </label>
            )}

            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold shadow"
            >
              Record Financial Entry
            </button>
          </form>

          {/* Ledger Entries Log */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Financial Ledger Audit History ({ledgerEntries.length})
            </h4>
            {ledgerEntries.length === 0 ? (
              <p className="text-xs text-slate-500">No ledger entries recorded yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {ledgerEntries.slice(0, 20).map((e) => (
                  <div key={e.id} className="py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white">
                        ${e.amountUsd.toFixed(2)} USD
                      </span>{' '}
                      · <span className="uppercase text-[10px] font-bold">{e.ledgerType.replace('_', ' ')}</span>{' '}
                      · <span className="text-indigo-600 dark:text-indigo-400 font-semibold">{e.verificationLabel}</span>
                      <div className="text-[11px] text-slate-500">
                        {e.entryDate} · {e.advertiserName || e.networkName || 'Direct'} · Inv: {e.invoiceNumber || '-'} · Ref: {e.transactionReference || '-'}
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-400">{e.verifiedByOwnerEmail}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: ANALYTICS, MEDIATION, FREQUENCY CAPS & AUDIT LOGS */}
      {subTab === 'controls' && (
        <div className="space-y-4">
          {/* Frequency & Privacy Controls */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-indigo-500" /> Frequency Caps, Placement Switches & Privacy
              </h4>
              <button
                type="button"
                onClick={() => setFreqConfig(DEFAULT_AD_FREQUENCY_CONFIG)}
                className="text-[11px] font-semibold text-slate-500 hover:text-slate-700"
              >
                Reset Defaults
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              {[
                ['adsEnabled', 'Master Ads Enabled'],
                ['reelsSponsoredEnabled', 'Sponsored Reels Enabled'],
                ['feedNativeEnabled', 'Feed Native Ads Enabled'],
                ['storiesSponsoredEnabled', 'Stories Ads Enabled'],
                ['gamesInterstitialsEnabled', 'Games Interstitials Enabled'],
                ['childDirectedTreatment', 'Child-Directed Safe Mode'],
                ['nonPersonalizedAdsOnly', 'Non-Personalized Ads Only'],
                ['mediationEnabled', 'AdMob Mediation Telemetry'],
                ['adManagerReady', 'Ad Manager Slot Ready'],
              ].map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center gap-2 p-2 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={Boolean((freqConfig as any)[key])}
                    onChange={(e) =>
                      setFreqConfig((prev) => ({ ...prev, [key]: e.target.checked }))
                    }
                  />
                  <span className="font-semibold">{label}</span>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block font-bold mb-1">Reel every N items</label>
                <input
                  type="number"
                  min={2}
                  max={20}
                  value={freqConfig.sponsoredReelEveryNItems}
                  onChange={(e) =>
                    setFreqConfig((p) => ({ ...p, sponsoredReelEveryNItems: Number(e.target.value) || 5 }))
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Max Reels / Session</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={freqConfig.maxSponsoredReelsPerSession}
                  onChange={(e) =>
                    setFreqConfig((p) => ({ ...p, maxSponsoredReelsPerSession: Number(e.target.value) || 4 }))
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Game Interstitial Cooldown (s)</label>
                <input
                  type="number"
                  min={20}
                  max={600}
                  value={freqConfig.gameInterstitialCooldownSeconds}
                  onChange={(e) =>
                    setFreqConfig((p) => ({ ...p, gameInterstitialCooldownSeconds: Number(e.target.value) || 60 }))
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Feed Native every N items</label>
                <input
                  type="number"
                  min={2}
                  max={20}
                  value={freqConfig.feedNativeEveryNItems}
                  onChange={(e) =>
                    setFreqConfig((p) => ({ ...p, feedNativeEveryNItems: Number(e.target.value) || 4 }))
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleSaveControls()}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold shadow"
            >
              Save Frequency & Privacy Rules
            </button>
          </div>

          {/* Analytics Breakdown */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-emerald-500" /> Telemetry Performance (Fill Rate, CTR & Video Quartiles)
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950">
                <div className="text-[10px] text-slate-500">Requests</div>
                <div className="font-black text-sm">{telemetrySummary.totalRequests}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950">
                <div className="text-[10px] text-slate-500">Impressions</div>
                <div className="font-black text-sm">{telemetrySummary.totalImpressions}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950">
                <div className="text-[10px] text-slate-500">Clicks / CTR</div>
                <div className="font-black text-sm">
                  {telemetrySummary.totalClicks} ({telemetrySummary.ctrPct}%)
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950">
                <div className="text-[10px] text-slate-500">Fill Rate</div>
                <div className="font-black text-sm">{telemetrySummary.fillRatePct}%</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950">
                <div className="text-[10px] text-slate-500">Video Completion</div>
                <div className="font-black text-sm">{telemetrySummary.completionRatePct}%</div>
              </div>
            </div>
          </div>

          {/* Mediation & Adapter Readiness */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              AdMob Mediation & Future Ad Manager Adapter Status
            </h4>
            {mediationAdapters.map((adp) => (
              <div
                key={adp.id}
                className="p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 flex items-start justify-between gap-2 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">{adp.name}</div>
                  <div className="text-[11px] text-slate-500">{adp.note}</div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    adp.ready
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {adp.ready ? 'Active' : adp.configured ? 'Ready' : 'Pending'}
                </span>
              </div>
            ))}
          </div>

          {/* Immutable Audit Trail */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Immutable Owner Audit Log ({auditLogs.length})
            </h4>
            {auditLogs.length === 0 ? (
              <p className="text-xs text-slate-500">No owner actions logged yet.</p>
            ) : (
              <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {auditLogs.slice(0, 30).map((log) => (
                  <div key={log.id} className="py-2 flex items-center justify-between gap-2">
                    <div>
                      <span className="font-bold">{log.action}</span> · {log.summary}
                    </div>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      {log.createdAt.slice(0, 16).replace('T', ' ')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Inspect Campaign Report Modal */}
      {inspectCampaign && (
        <div className="fixed inset-0 z-[130] bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-extrabold">{inspectCampaign.headline}</h4>
              <button
                type="button"
                onClick={() => setInspectCampaign(null)}
                className="text-xs font-bold text-slate-500"
              >
                Close
              </button>
            </div>
            <div className="text-xs space-y-1.5 text-slate-600 dark:text-slate-300">
              <div>Brand: <strong>{inspectCampaign.companyName}</strong></div>
              <div>Destination: <span className="break-all">{inspectCampaign.destinationUrl}</span></div>
              <div>Verified Impressions: <strong>{inspectCampaign.verifiedImpressions}</strong> / {inspectCampaign.targetImpressions}</div>
              <div>Verified Clicks: <strong>{inspectCampaign.verifiedClicks}</strong></div>
              <div>
                Video Funnel: Starts {inspectCampaign.videoStarts} → 25% {inspectCampaign.videoQ25} → 50% {inspectCampaign.videoQ50} → 75% {inspectCampaign.videoQ75} → 100% {inspectCampaign.videoCompletions}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Edit Campaign Modal */}
      {editingCampaign && (
        <div className="fixed inset-0 z-[130] bg-black/75 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveCampaignEdit}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-5 space-y-3"
          >
            <h4 className="text-sm font-extrabold">Edit Campaign: {editingCampaign.companyName}</h4>
            <div>
              <label className="block text-xs font-bold mb-1">Headline</label>
              <input
                required
                value={editHeadline}
                onChange={(e) => setEditHeadline(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Destination URL (https://)</label>
              <input
                required
                type="url"
                value={editDestination}
                onChange={(e) => setEditDestination(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Daily User Cap</label>
              <input
                type="number"
                min={1}
                max={20}
                value={editDailyCap}
                onChange={(e) => setEditDailyCap(Number(e.target.value) || 4)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingCampaign(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Owner Create Direct Campaign Modal */}
      {showCreateCampaignModal && (
        <div className="fixed inset-0 z-[130] bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-5 space-y-3 my-auto max-h-[92vh] overflow-y-auto text-xs">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-slate-900 dark:text-white">
                Create Direct Sponsor Campaign (Owner)
              </h4>
              <button
                type="button"
                onClick={() => setShowCreateCampaignModal(false)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-bold"
              >
                Close
              </button>
            </div>

            {advertisers.length > 0 && (
              <div>
                <label className="block font-bold mb-1">Existing Advertiser (optional)</label>
                <select
                  value={newCmpAdvertiserUid}
                  onChange={(e) => {
                    const uid = e.target.value;
                    setNewCmpAdvertiserUid(uid);
                    const found = advertisers.find((a) => a.uid === uid);
                    if (found) {
                      setNewCmpCompany(found.companyName);
                      setNewCmpBrandLogo(found.logoUrl || '/icon.svg');
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="">-- Enter Brand Manually --</option>
                  {advertisers.map((a) => (
                    <option key={a.uid} value={a.uid}>
                      {a.companyName} ({a.email})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                value={newCmpCompany}
                onChange={(e) => setNewCmpCompany(e.target.value)}
                placeholder="Company / Brand Name *"
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
              />
              <select
                value={newCmpCategory}
                onChange={(e) => setNewCmpCategory(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {SPONSOR_AD_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <input
              value={newCmpHeadline}
              onChange={(e) => setNewCmpHeadline(e.target.value)}
              placeholder="Ad Headline *"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
            />
            <textarea
              rows={2}
              value={newCmpCaption}
              onChange={(e) => setNewCmpCaption(e.target.value)}
              placeholder="Family-safe sponsor message..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="url"
                value={newCmpDestUrl}
                onChange={(e) => setNewCmpDestUrl(e.target.value)}
                placeholder="https://destination-url.com *"
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
              />
              <select
                value={newCmpCta}
                onChange={(e) => setNewCmpCta(e.target.value as SponsorCtaLabel)}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="Learn More">Learn More</option>
                <option value="Install">Install</option>
                <option value="Visit Website">Visit Website</option>
              </select>
            </div>

            {/* Direct Logo & Creative Uploads */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="flex items-center gap-2">
                <input
                  value={newCmpBrandLogo}
                  onChange={(e) => setNewCmpBrandLogo(e.target.value)}
                  placeholder="Brand logo URL"
                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
                <label className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">
                  Upload Logo
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUploadOwnerSponsorAsset(f, 'cmp_logo');
                    }}
                  />
                </label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  value={newCmpCreativeUrl}
                  onChange={(e) => setNewCmpCreativeUrl(e.target.value)}
                  placeholder="Creative image or video URL"
                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
                <label className="px-2.5 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-extrabold cursor-pointer">
                  {uploadingOwnerAsset ? 'Uploading...' : 'Upload Creative'}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,video/mp4,video/webm,video/quicktime"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUploadOwnerSponsorAsset(f, 'cmp_creative');
                    }}
                  />
                </label>
              </div>
            </div>

            {/* Pricing Model + Contracted Preview (Never Verified Cash) */}
            <div className="p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 space-y-2">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-bold mb-1">Pricing Model</label>
                  <select
                    value={newCmpPricingModel}
                    onChange={(e) => setNewCmpPricingModel(e.target.value as 'cpm' | 'cpc' | 'fixed')}
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-bold"
                  >
                    <option value="fixed">Fixed Package</option>
                    <option value="cpm">CPM ($ / 1k imps)</option>
                    <option value="cpc">CPC ($ / click)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Unit Rate ($)</label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={newCmpUnitRate}
                    onChange={(e) => setNewCmpUnitRate(Number(e.target.value) || 0)}
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Target Imps</label>
                  <input
                    type="number"
                    min={100}
                    step={500}
                    value={newCmpTargetImps}
                    onChange={(e) => setNewCmpTargetImps(Number(e.target.value) || 1000)}
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>
              </div>
              <div className="text-[11px] font-extrabold text-indigo-900 dark:text-indigo-200 flex items-center justify-between">
                <span>Contracted Amount (Invoice Pending):</span>
                <span>
                  $
                  {calculateCampaignContractedAmountUsd({
                    pricingModel: newCmpPricingModel,
                    unitRateUsd: newCmpUnitRate,
                    targetImpressions: newCmpTargetImps,
                    fixedAmountUsd: newCmpUnitRate,
                  }).toFixed(2)}{' '}
                  USD (NOT Verified Cash until paid)
                </span>
              </div>
            </div>

            {/* Placements & Dates */}
            <div className="flex flex-wrap gap-1.5">
              {(['reels_sponsored', 'feed_native', 'stories_sponsored', 'banner'] as AdPlacement[]).map((p) => {
                const active = newCmpPlacements.includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() =>
                      setNewCmpPlacements((prev) =>
                        prev.includes(p) ? (prev.length > 1 ? prev.filter((x) => x !== p) : prev) : [...prev, p]
                      )
                    }
                    className={`px-2.5 py-1 rounded-lg font-bold border ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <input
                type="date"
                value={newCmpStartDate}
                onChange={(e) => setNewCmpStartDate(e.target.value)}
                className="px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
              />
              <input
                type="date"
                value={newCmpEndDate}
                onChange={(e) => setNewCmpEndDate(e.target.value)}
                className="px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
              />
              <input
                type="number"
                min={1}
                max={20}
                value={newCmpDailyCap}
                onChange={(e) => setNewCmpDailyCap(Number(e.target.value) || 4)}
                placeholder="Daily cap"
                className="px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                disabled={loading || uploadingOwnerAsset}
                onClick={() => void handleOwnerCreateCampaignSubmit(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-extrabold"
              >
                Save as Paused
              </button>
              <button
                type="button"
                disabled={loading || uploadingOwnerAsset}
                onClick={() => void handleOwnerCreateCampaignSubmit(true)}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black"
              >
                Publish Active Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

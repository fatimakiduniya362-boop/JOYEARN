import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  Film,
  Image as ImageIcon,
  Layers,
  Megaphone,
  PlusCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import {
  AdPlacement,
  AdvertiserAccount,
  DirectAdCampaign,
  SponsorCtaLabel,
} from '../../shared/adPlatformTypes';
import {
  containsProhibitedAdContent,
  validateSponsorDestinationUrl,
  SPONSOR_AD_CATEGORIES,
  calculateCampaignContractedAmountUsd,
} from '../../shared/adPlatformValidation';
import {
  fetchMyAdvertiserAccount,
  fetchMyCampaigns,
  registerOrUpdateAdvertiser,
  requestCampaignEditOrCancel,
  submitDirectCampaign,
  uploadSponsorCreativeMedia,
} from '../services/advertiserPortalService';

interface AdvertiserPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  userUid: string;
  userEmail?: string | null;
  userName?: string | null;
}

const SPONSOR_PACKAGES = [
  { name: 'Starter Reach', budgetUsd: 25, targetImpressions: 5000, desc: '5,000 impressions across Feed & Stories' },
  { name: 'Growth Reels', budgetUsd: 75, targetImpressions: 18000, desc: '18,000 vertical Reels + Native impressions' },
  { name: 'Pro Brand Spotlight', budgetUsd: 150, targetImpressions: 40000, desc: '40,000 full multi-placement impressions' },
  { name: 'Enterprise Campaign', budgetUsd: 300, targetImpressions: 90000, desc: '90,000 impressions + priority Reels & Stories' },
] as const;

const PLACEMENT_OPTIONS: { id: AdPlacement; label: string; hint: string }[] = [
  { id: 'reels_sponsored', label: 'Sponsored Reels (9:16)', hint: 'Full-screen vertical feed between Reels' },
  { id: 'feed_native', label: 'Home & Watch Native', hint: 'Clean native card inside Watch & Home feeds' },
  { id: 'stories_sponsored', label: 'Featured Brand Stories', hint: 'Circular story bar + fullscreen story card' },
  { id: 'banner', label: 'Display Banner Slot', hint: 'Non-intrusive banner placements' },
];

export const AdvertiserPortalModal: React.FC<AdvertiserPortalModalProps> = ({
  isOpen,
  onClose,
  userUid,
  userEmail,
  userName,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'create' | 'campaigns'>('create');
  const [loading, setLoading] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Advertiser profile state
  const [account, setAccount] = useState<AdvertiserAccount | null>(null);
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState(userName || '');
  const [email, setEmail] = useState(userEmail || '');
  const [phone, setPhone] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('https://');
  const [logoUrl, setLogoUrl] = useState('/icon.svg');
  const [country, setCountry] = useState('PK');
  const [preferredLanguage, setPreferredLanguage] = useState<'English' | 'Urdu' | 'both'>('both');
  const [category, setCategory] = useState('Education & Apps');
  const [description, setDescription] = useState('');

  // Campaign builder state
  const [headline, setHeadline] = useState('');
  const [caption, setCaption] = useState('');
  const [ctaLabel, setCtaLabel] = useState<SponsorCtaLabel>('Learn More');
  const [destinationUrl, setDestinationUrl] = useState('https://');
  const [creativeType, setCreativeType] = useState<'image' | 'video'>('image');
  const [creativeUrl, setCreativeUrl] = useState('');
  const [posterImageUrl, setPosterImageUrl] = useState('');
  const [placements, setPlacements] = useState<AdPlacement[]>(['reels_sponsored', 'feed_native']);
  const [targetCountriesText, setTargetCountriesText] = useState('ALL');
  const [targetLanguage, setTargetLanguage] = useState<'English' | 'Urdu' | 'both'>('both');
  const [targetAudience, setTargetAudience] = useState('Families, Students & Learners');
  const [adCategory, setAdCategory] = useState<string>(SPONSOR_AD_CATEGORIES[0]);
  const [pricingModel, setPricingModel] = useState<'cpm' | 'cpc' | 'fixed'>('fixed');
  const [selectedPackageIdx, setSelectedPackageIdx] = useState(1);
  const [dailyCap, setDailyCap] = useState(4);
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  });

  // My campaigns state
  const [myCampaigns, setMyCampaigns] = useState<DirectAdCampaign[]>([]);
  const [requestingCampaignId, setRequestingCampaignId] = useState<string | null>(null);
  const [editNote, setEditNote] = useState('');
  const [cancelReason, setCancelReason] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const [acc, cmps] = await Promise.all([
          fetchMyAdvertiserAccount(userUid),
          fetchMyCampaigns(userUid),
        ]);
        if (cancelled) return;
        if (acc) {
          setAccount(acc);
          setCompanyName(acc.companyName || '');
          setContactName(acc.contactName || userName || '');
          setEmail(acc.email || userEmail || '');
          setPhone(acc.phone || '');
          setWebsiteUrl(acc.websiteUrl || 'https://');
          setLogoUrl(acc.logoUrl || '/icon.svg');
          setCountry(acc.country || 'PK');
          setPreferredLanguage(acc.preferredLanguage || 'both');
          setCategory(acc.category || 'Education & Apps');
          setDescription(acc.description || '');
        }
        setMyCampaigns(cmps);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [isOpen, userUid, userEmail, userName]);

  if (!isOpen) return null;

  const isGuest = !userUid || userUid === 'guest';
  const pkg = SPONSOR_PACKAGES[selectedPackageIdx] || SPONSOR_PACKAGES[0];

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setUploadingLogo(true);
    try {
      const res = await uploadSponsorCreativeMedia(userUid, file);
      if (res.ok && res.url) {
        setLogoUrl(res.url);
      } else {
        setErrorMsg(res.error || 'Logo upload failed.');
      }
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleUploadCreative = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setUploadingMedia(true);
    try {
      const res = await uploadSponsorCreativeMedia(userUid, file);
      if (res.ok && res.url) {
        setCreativeUrl(res.url);
        if (res.mediaType) setCreativeType(res.mediaType);
      } else {
        setErrorMsg(res.error || 'Creative upload failed.');
      }
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (isGuest) {
      setErrorMsg('Please sign in with your Google / JoyEarn account before registering an advertiser profile.');
      return;
    }
    setLoading(true);
    try {
      const res = await registerOrUpdateAdvertiser({
        uid: userUid,
        companyName,
        contactName,
        email,
        phone,
        websiteUrl,
        logoUrl,
        country,
        preferredLanguage,
        category,
        description,
      });
      if (!res.ok || !res.account) {
        setErrorMsg(res.error || 'Could not save company profile.');
        return;
      }
      setAccount(res.account);
      setSuccessMsg('Company profile saved and queued for JoyEarn Owner verification.');
    } finally {
      setLoading(false);
    }
  };

  const togglePlacement = (p: AdPlacement) => {
    setPlacements((prev) =>
      prev.includes(p) ? (prev.length > 1 ? prev.filter((x) => x !== p) : prev) : [...prev, p]
    );
  };

  const handleSubmitCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (isGuest) {
      setErrorMsg('Please sign in first to submit a direct sponsorship campaign.');
      return;
    }

    const effectiveCompany = (companyName || account?.companyName || '').trim();
    if (!effectiveCompany) {
      setErrorMsg('Please enter your Company / Brand Name.');
      return;
    }

    const urlCheck = validateSponsorDestinationUrl(destinationUrl);
    if (!urlCheck.valid) {
      setErrorMsg(urlCheck.error || 'Invalid https:// destination URL.');
      return;
    }

    const policyCheck = containsProhibitedAdContent(`${headline} ${caption} ${effectiveCompany} ${targetAudience}`);
    if (policyCheck.blocked) {
      setErrorMsg(`Policy violation (${policyCheck.matchedKeyword}). JoyEarn prohibits gambling, adult, and scam ads.`);
      return;
    }

    setLoading(true);
    try {
      // Ensure company profile exists
      if (!account && effectiveCompany) {
        const profRes = await registerOrUpdateAdvertiser({
          uid: userUid,
          companyName: effectiveCompany,
          contactName: contactName || userName || effectiveCompany,
          email: email || userEmail || 'sponsor@example.com',
          websiteUrl: urlCheck.normalizedUrl,
          logoUrl,
          country,
          preferredLanguage,
          category,
        });
        if (profRes.account) setAccount(profRes.account);
      }

      const countries = targetCountriesText
        .split(',')
        .map((c) => c.trim().toUpperCase())
        .filter(Boolean);

      const res = await submitDirectCampaign({
        advertiserUid: userUid,
        advertiserName: contactName || account?.contactName || effectiveCompany,
        companyName: effectiveCompany,
        brandLogoUrl: logoUrl || '/icon.svg',
        headline,
        caption,
        ctaLabel,
        destinationUrl: urlCheck.normalizedUrl,
        creativeType,
        creativeUrl: creativeUrl || '/icon.svg',
        posterImageUrl: posterImageUrl || logoUrl || '/icon.svg',
        placements,
        targetCountries: countries.length > 0 ? countries : ['ALL'],
        targetLanguage,
        targetAudience,
        adCategory,
        pricingModel,
        unitRateUsd:
          pricingModel === 'fixed'
            ? pkg.budgetUsd
            : pricingModel === 'cpm'
            ? Number(((pkg.budgetUsd / Math.max(1, pkg.targetImpressions)) * 1000).toFixed(2))
            : Number((pkg.budgetUsd / Math.max(1, pkg.targetImpressions * 0.02)).toFixed(2)),
        packageName: pkg.name,
        proposedBudgetUsd:
          pricingModel === 'fixed'
            ? pkg.budgetUsd
            : calculateCampaignContractedAmountUsd({
                pricingModel,
                unitRateUsd:
                  pricingModel === 'cpm'
                    ? (pkg.budgetUsd / Math.max(1, pkg.targetImpressions)) * 1000
                    : pkg.budgetUsd / Math.max(1, pkg.targetImpressions * 0.02),
                targetImpressions: pkg.targetImpressions,
              }),
        targetImpressions: pkg.targetImpressions,
        dailyImpressionCap: dailyCap,
        startDate,
        endDate,
      });

      if (!res.ok || !res.campaign) {
        setErrorMsg(res.error || 'Failed to submit campaign.');
        return;
      }

      setMyCampaigns((prev) => [res.campaign!, ...prev]);
      setHeadline('');
      setCaption('');
      setCreativeUrl('');
      setSuccessMsg(
        'Campaign submitted! Status is Pending Approval until JoyEarn Owner reviews, invoices, and enables it.'
      );
      setActiveTab('campaigns');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestEditCancel = async (campaignId: string) => {
    if (!editNote.trim() && !cancelReason.trim()) return;
    setLoading(true);
    try {
      await requestCampaignEditOrCancel({
        campaignId,
        advertiserUid: userUid,
        editRequestNote: editNote.trim() || undefined,
        cancellationRequested: Boolean(cancelReason.trim()),
        cancellationReason: cancelReason.trim() || undefined,
      });
      const updated = await fetchMyCampaigns(userUid);
      setMyCampaigns(updated);
      setRequestingCampaignId(null);
      setEditNote('');
      setCancelReason('');
      setSuccessMsg('Request sent to JoyEarn Owner for review.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-5xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
              <Megaphone className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold tracking-tight truncate">
                JoyEarn Brand & Advertiser Portal
              </h2>
              <p className="text-xs text-slate-300 truncate">
                Self-serve Sponsored Reels, Stories & Feed Native Campaigns · Owner-Verified Only
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Advertiser Portal"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 pb-2 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto shrink-0 bg-slate-50 dark:bg-slate-950/60">
          <button
            type="button"
            onClick={() => setActiveTab('create')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
              activeTab === 'create'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5" /> Create Campaign
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
              activeTab === 'profile'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" /> Company Profile
            {account?.status && (
              <span className="ml-1 px-1.5 py-0.5 rounded bg-black/20 text-[10px] uppercase">
                {account.status.replace('_', ' ')}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('campaigns')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
              activeTab === 'campaigns'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> My Campaigns ({myCampaigns.length})
          </button>
        </div>

        {/* Alerts */}
        {(errorMsg || successMsg) && (
          <div className="px-5 pt-3 shrink-0">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            {successMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-200 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}
          </div>
        )}

        {/* Scrollable Body */}
        <div className="p-5 overflow-y-auto flex-1">
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="max-w-2xl space-y-4">
              <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-800 dark:text-indigo-200 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  Company accounts are verified by JoyEarn Owner (`joyearnlearner@gmail.com`). Never enter prohibited categories (gambling, adult, or fake-earning claims).
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Company / Brand Name *
                  </label>
                  <input
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. BrightLearn Academy"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Contact Name *
                  </label>
                  <input
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Business Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ads@company.com"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Website URL (HTTPS Only) *
                  </label>
                  <input
                    required
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://yourcompany.com"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Country
                  </label>
                  <input
                    value={country}
                    onChange={(e) => setCountry(e.target.value.toUpperCase())}
                    placeholder="PK"
                    maxLength={8}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Business Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                  >
                    <option value="Education & Apps">Education & Apps</option>
                    <option value="Family & Lifestyle">Family & Lifestyle</option>
                    <option value="Food & Cooking">Food & Cooking</option>
                    <option value="E-Commerce & Retail">E-Commerce & Retail</option>
                    <option value="Health & Wellness">Health & Wellness</option>
                    <option value="Technology & Tools">Technology & Tools</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Brand Logo (Upload &lt;= 5MB or HTTPS URL)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <img
                    src={logoUrl || '/icon.svg'}
                    alt="Brand logo preview"
                    className="w-12 h-12 rounded-xl object-cover border border-slate-300 dark:border-slate-700 bg-white"
                  />
                  <input
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    placeholder="https://... or upload logo"
                    className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                  />
                  <label className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold cursor-pointer inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingLogo ? 'Uploading...' : 'Upload Logo'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={handleUploadLogo}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Company Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Briefly describe your product or service..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold shadow-md disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save Company Profile'}
              </button>
            </form>
          )}

          {activeTab === 'create' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form onSubmit={handleSubmitCampaign} className="lg:col-span-7 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Company / Brand Name *
                    </label>
                    <input
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. EduSpark Kids"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Destination URL (https:// only) *
                    </label>
                    <input
                      required
                      type="url"
                      value={destinationUrl}
                      onChange={(e) => setDestinationUrl(e.target.value)}
                      placeholder="https://example.com/offer"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Ad Headline *
                  </label>
                  <input
                    required
                    maxLength={120}
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="e.g. Learn Coding & Math in 10 Minutes a Day"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Sponsor Caption *
                  </label>
                  <textarea
                    required
                    rows={2}
                    maxLength={500}
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Family-safe description of your brand, app, or offer..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                  />
                </div>

                {/* Creative Upload / URL */}
                <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Creative Media (9:16 Video &lt;= 50MB or Image &lt;= 5MB)
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setCreativeType('image')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 ${
                          creativeType === 'image'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <ImageIcon className="w-3 h-3" /> Image
                      </button>
                      <button
                        type="button"
                        onClick={() => setCreativeType('video')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 ${
                          creativeType === 'video'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <Film className="w-3 h-3" /> Video Reel
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      value={creativeUrl}
                      onChange={(e) => setCreativeUrl(e.target.value)}
                      placeholder="Upload file or paste https:// media URL..."
                      className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                    />
                    <label className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold cursor-pointer inline-flex items-center gap-1.5 shadow-sm">
                      <Upload className="w-3.5 h-3.5" />
                      {uploadingMedia ? 'Uploading...' : 'Upload Media'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,video/mp4,video/webm,video/quicktime"
                        className="hidden"
                        onChange={handleUploadCreative}
                      />
                    </label>
                  </div>
                </div>

                {/* Placements */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Select Placements
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {PLACEMENT_OPTIONS.map((opt) => {
                      const active = placements.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => togglePlacement(opt.id)}
                          className={`p-2.5 rounded-xl border text-left transition-all ${
                            active
                              ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-900 dark:text-indigo-100'
                              : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          <div className="text-xs font-bold flex items-center justify-between">
                            <span>{opt.label}</span>
                            {active && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />}
                          </div>
                          <div className="text-[10px] opacity-80 mt-0.5">{opt.hint}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Targeting & Package */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      CTA Button
                    </label>
                    <select
                      value={ctaLabel}
                      onChange={(e) => setCtaLabel(e.target.value as SponsorCtaLabel)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                    >
                      <option value="Learn More">Learn More</option>
                      <option value="Install">Install</option>
                      <option value="Visit Website">Visit Website</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Countries (ALL or PK,US)
                    </label>
                    <input
                      value={targetCountriesText}
                      onChange={(e) => setTargetCountriesText(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Language
                    </label>
                    <select
                      value={targetLanguage}
                      onChange={(e) => setTargetLanguage(e.target.value as 'English' | 'Urdu' | 'both')}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                    >
                      <option value="both">English & Urdu</option>
                      <option value="English">English</option>
                      <option value="Urdu">Urdu</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Ad Category
                    </label>
                    <select
                      value={adCategory}
                      onChange={(e) => setAdCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                    >
                      {SPONSOR_AD_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Pricing Model
                    </label>
                    <select
                      value={pricingModel}
                      onChange={(e) => setPricingModel(e.target.value as 'cpm' | 'cpc' | 'fixed')}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                    >
                      <option value="fixed">Fixed Campaign Package</option>
                      <option value="cpm">CPM (Per 1,000 Impressions)</option>
                      <option value="cpc">CPC (Per Verified Click)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Sponsor Package
                    </label>
                    <select
                      value={selectedPackageIdx}
                      onChange={(e) => setSelectedPackageIdx(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                    >
                      {SPONSOR_PACKAGES.map((p, idx) => (
                        <option key={p.name} value={idx}>
                          {p.name} — ${p.budgetUsd} USD ({p.targetImpressions.toLocaleString()} imps)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Daily User Cap
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={dailyCap}
                      onChange={(e) => setDailyCap(Number(e.target.value) || 4)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-800 dark:text-amber-200">
                  Submissions ALWAYS start as <strong>Pending Approval</strong> and never auto-publish. JoyEarn Owner verifies creative safety and manual invoice payment before enabling delivery.
                </div>

                <button
                  type="submit"
                  disabled={loading || uploadingMedia}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-105 text-white font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  {loading ? 'Submitting Campaign...' : `Submit Campaign for Approval ($${pkg.budgetUsd} USD)`}
                </button>
              </form>

              {/* Live 9:16 Sponsored Reel Preview */}
              <div className="lg:col-span-5 flex flex-col items-center">
                <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5" /> Live 9:16 Sponsored Reel Preview
                </div>
                <div className="w-full max-w-[290px] aspect-[9/16] rounded-3xl bg-slate-950 border-4 border-slate-800 overflow-hidden relative shadow-2xl flex flex-col justify-between p-4">
                  {creativeUrl ? (
                    creativeType === 'video' ? (
                      <video
                        src={creativeUrl}
                        muted
                        loop
                        autoPlay
                        playsInline
                        className="absolute inset-0 w-full h-full object-cover opacity-80"
                      />
                    ) : (
                      <img
                        src={creativeUrl}
                        alt="Creative preview"
                        className="absolute inset-0 w-full h-full object-cover opacity-80"
                      />
                    )
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-slate-900 to-amber-950 opacity-90" />
                  )}
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Sponsored · Ad
                    </span>
                  </div>

                  <div className="relative z-10 space-y-2.5">
                    <div className="flex items-center gap-2">
                      <img
                        src={logoUrl || '/icon.svg'}
                        alt="Logo"
                        className="w-8 h-8 rounded-full bg-white object-cover border border-amber-400"
                      />
                      <span className="text-xs font-bold text-white truncate">
                        {companyName || 'Your Brand Name'}
                      </span>
                    </div>
                    <div className="p-3 rounded-2xl bg-slate-900/90 border border-white/15">
                      <div className="text-xs font-bold text-white line-clamp-2">
                        {headline || 'Your Sponsored Headline Appears Here'}
                      </div>
                      <div className="text-[11px] text-slate-300 mt-1 line-clamp-2">
                        {caption || 'Clear family-friendly sponsor message with verified https:// link.'}
                      </div>
                      <div className="mt-2.5 w-full py-2 rounded-xl bg-amber-400 text-slate-950 text-[11px] font-extrabold text-center flex items-center justify-center gap-1">
                        <span>{ctaLabel}</span>
                        <ExternalLink className="w-3 h-3" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'campaigns' && (
            <div className="space-y-3">
              {myCampaigns.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl">
                  <Megaphone className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    No direct sponsor campaigns yet
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Create your first campaign to reach JoyEarn Reels, Stories, and Watch feeds.
                  </p>
                </div>
              ) : (
                myCampaigns.map((cmp) => (
                  <div
                    key={cmp.id}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                            {cmp.headline}
                          </h4>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              cmp.status === 'active'
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                : cmp.status === 'rejected'
                                ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            }`}
                          >
                            {cmp.status.replace('_', ' ')}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                            Payment: {cmp.paymentStatus.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          {cmp.packageName} · ${cmp.proposedBudgetUsd} USD · Placements: {cmp.placements.join(', ')}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setRequestingCampaignId((prev) => (prev === cmp.id ? null : cmp.id))
                        }
                        className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200"
                      >
                        Request Edit / Cancel
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
                      <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <div className="text-[10px] text-slate-500">Impressions</div>
                        <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {cmp.verifiedImpressions.toLocaleString()}
                        </div>
                      </div>
                      <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <div className="text-[10px] text-slate-500">Clicks</div>
                        <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {cmp.verifiedClicks.toLocaleString()}
                        </div>
                      </div>
                      <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <div className="text-[10px] text-slate-500">CTR</div>
                        <div className="text-sm font-extrabold text-indigo-600 dark:text-indigo-400">
                          {cmp.verifiedImpressions > 0
                            ? `${((cmp.verifiedClicks / cmp.verifiedImpressions) * 100).toFixed(2)}%`
                            : '0%'}
                        </div>
                      </div>
                      <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <div className="text-[10px] text-slate-500">Video Views</div>
                        <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {cmp.videoStarts.toLocaleString()}
                        </div>
                      </div>
                      <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <div className="text-[10px] text-slate-500">Completions</div>
                        <div className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                          {cmp.videoCompletions.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    {cmp.rejectionReason && (
                      <div className="text-xs text-rose-600 dark:text-rose-300 font-semibold">
                        Owner Note: {cmp.rejectionReason}
                      </div>
                    )}

                    {cmp.status === 'pending_approval' && (
                      <div className="text-[11px] text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" /> Awaiting JoyEarn Owner review and payment confirmation.
                      </div>
                    )}

                    {requestingCampaignId === cmp.id && (
                      <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2">
                        <input
                          value={editNote}
                          onChange={(e) => setEditNote(e.target.value)}
                          placeholder="Requested edit note (optional)..."
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                        />
                        <input
                          value={cancelReason}
                          onChange={(e) => setCancelReason(e.target.value)}
                          placeholder="Reason if requesting cancellation (optional)..."
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleRequestEditCancel(cmp.id)}
                          className="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold"
                        >
                          Submit Request to Owner
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

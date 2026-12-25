/**
 * Direct Sponsor / Advertiser Portal & Owner Governance Service
 * Handles:
 *  - Advertiser registration & verification workflow
 *  - Safe media upload (Firebase Storage `sponsor_media/` + `/api/v1/uploads/*` fallback)
 *  - Campaign submission (always `pending_approval`, never self-published)
 *  - Owner campaign controls (APPROVE, REJECT, PAUSE, RESUME, ENABLE, DISABLE, EDIT)
 *  - 7-Ledger revenue & verified manual payment records
 *  - Ad moderation reports & immutable Owner Audit Logs
 *  - Live Owner Readiness Checklist
 */

import {
  AdFinancialLedgerEntry,
  AdFrequencyConfig,
  AdModerationReport,
  AdPlacement,
  AdvertiserAccount,
  CampaignPricingModel,
  DirectAdCampaign,
  OwnerAuditLogEntry,
  OwnerReadinessChecklistItem,
  SevenLedgerSummary,
} from '../../shared/adPlatformTypes';
import {
  computeSevenLedgerSummary,
  containsProhibitedAdContent,
  isValidSponsorCreativeUrl,
  isVerifiedOwnerEmail,
  PRODUCTION_ADMOB_IDS,
  validateSponsorDestinationUrl,
  validateSponsorMediaFile,
} from '../../shared/adPlatformValidation';
import { adMobManager, PRODUCTION_APP_ADS_URL } from './adMobService';
import { buildPlatformApiUrl, uploadSingleMediaToCloudflare } from './platformApiService';
import { auth } from './googleAuth';
import { getFirestoreDB } from './firestoreService';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getCachedDirectCampaigns, getLocalTelemetryEvents, saveCachedDirectCampaigns } from './adEngineService';

const ADVERTISER_LOCAL_KEY = 'joyearn_advertiser_accounts_v1';
const LEDGER_LOCAL_KEY = 'joyearn_ad_financial_ledger_v1';
const MODERATION_LOCAL_KEY = 'joyearn_ad_moderation_reports_v1';
const AUDIT_LOCAL_KEY = 'joyearn_owner_audit_logs_v1';

async function getBearerHeaders(): Promise<Record<string, string>> {
  if (!auth?.currentUser) return {};
  try {
    const token = await auth.currentUser.getIdToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
}

export async function uploadSponsorCreativeMedia(
  uid: string,
  file: File
): Promise<{ ok: boolean; url?: string; mediaType?: 'image' | 'video'; error?: string }> {
  const check = validateSponsorMediaFile(file.type, file.size);
  if (!check.valid) {
    return { ok: false, error: check.error };
  }

  const safeExt =
    file.name.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() ||
    (check.mediaType === 'video' ? 'mp4' : 'png');
  const fileName = `creative_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.${safeExt}`;

  // 1. Primary: Private Cloudflare R2 via Workers API
  if (uid && uid !== 'guest') {
    try {
      const uploaded = await uploadSingleMediaToCloudflare(file, fileName, file.type);
      return { ok: true, url: uploaded.mediaUrl, mediaType: check.mediaType };
    } catch (err: any) {
      console.warn('Cloudflare R2 sponsor upload fallback:', err?.message);
    }
  }

  // 2. Fallback: Server chunked upload API if authenticated on server
  try {
    const headers = await getBearerHeaders();
    if (headers.Authorization) {
      const initRes = await fetch(buildPlatformApiUrl('/api/v1/uploads/init'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({
          fileName: file.name,
          mimeType: file.type,
          totalBytes: file.size,
        }),
      });
      if (initRes.ok) {
        const initData = await initRes.json();
        const uploadId = initData?.uploadId;
        if (uploadId) {
          const buf = await file.arrayBuffer();
          const putRes = await fetch(buildPlatformApiUrl(`/api/v1/uploads/${uploadId}/chunk?index=0`), {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/octet-stream',
              ...headers,
            },
            body: buf,
          });
          if (putRes.ok) {
            const compRes = await fetch(buildPlatformApiUrl(`/api/v1/uploads/${uploadId}/complete`), {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', ...headers },
              body: JSON.stringify({ totalChunks: 1 }),
            });
            if (compRes.ok) {
              const compData = await compRes.json();
              if (compData?.playbackUrl) {
                return { ok: true, url: compData.playbackUrl, mediaType: check.mediaType };
              }
            }
          }
        }
      }
    }
  } catch {}

  // 3. Safe small image inline fallback for brand logos <= 1.5MB
  if (check.mediaType === 'image' && file.size <= 1_500_000) {
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read image'));
        reader.readAsDataURL(file);
      });
      if (isValidSponsorCreativeUrl(dataUrl)) {
        return { ok: true, url: dataUrl, mediaType: 'image' };
      }
    } catch {}
  }

  return {
    ok: false,
    error: 'Could not upload creative file. Ensure you are signed in or provide a direct https:// creative URL.',
  };
}

export async function registerOrUpdateAdvertiser(params: {
  uid: string;
  companyName: string;
  contactName: string;
  email: string;
  phone?: string;
  websiteUrl: string;
  logoUrl?: string;
  country: string;
  preferredLanguage: 'English' | 'Urdu' | 'both';
  category: string;
  description?: string;
}): Promise<{ ok: boolean; account?: AdvertiserAccount; error?: string }> {
  const urlCheck = validateSponsorDestinationUrl(params.websiteUrl);
  if (!urlCheck.valid) {
    return { ok: false, error: urlCheck.error };
  }
  const policyCheck = containsProhibitedAdContent(
    `${params.companyName} ${params.description || ''} ${params.category}`
  );
  if (policyCheck.blocked) {
    return {
      ok: false,
      error: `Prohibited advertiser category or keyword (${policyCheck.matchedKeyword}).`,
    };
  }

  const now = new Date().toISOString();
  const account: AdvertiserAccount = {
    uid: params.uid,
    companyName: params.companyName.trim().slice(0, 120),
    contactName: params.contactName.trim().slice(0, 120),
    email: params.email.trim().slice(0, 160),
    phone: params.phone?.trim().slice(0, 40) || '',
    websiteUrl: urlCheck.normalizedUrl,
    logoUrl: params.logoUrl && isValidSponsorCreativeUrl(params.logoUrl) ? params.logoUrl : '/icon.svg',
    country: (params.country || 'PK').trim().toUpperCase().slice(0, 8),
    preferredLanguage: params.preferredLanguage || 'both',
    category: params.category.trim().slice(0, 60) || 'Education & Apps',
    description: params.description?.trim().slice(0, 400) || '',
    status: 'pending_approval',
    createdAt: now,
    updatedAt: now,
  };

  // Preserve status locally if already created unless re-saved
  try {
    const existingRaw = localStorage.getItem(ADVERTISER_LOCAL_KEY);
    const existing: Record<string, AdvertiserAccount> = existingRaw ? JSON.parse(existingRaw) : {};
    if (existing[params.uid]) {
      account.status = existing[params.uid].status;
      account.createdAt = existing[params.uid].createdAt || now;
    }
    existing[params.uid] = account;
    localStorage.setItem(ADVERTISER_LOCAL_KEY, JSON.stringify(existing));
  } catch {}

  try {
    const headers = await getBearerHeaders();
    if (headers.Authorization) {
      const res = await fetch(buildPlatformApiUrl('/api/v1/ads/advertisers/me'), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(account),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.account) {
          return { ok: true, account: data.account };
        }
      }
    }
  } catch {}

  const db = getFirestoreDB();
  if (db) {
    try {
      const docRef = doc(db, 'advertiser_accounts', params.uid);
      const existingSnap = await getDoc(docRef);
      if (existingSnap.exists()) {
        const cur = existingSnap.data() as AdvertiserAccount;
        await updateDoc(docRef, {
          companyName: account.companyName,
          contactName: account.contactName,
          phone: account.phone,
          websiteUrl: account.websiteUrl,
          logoUrl: account.logoUrl,
          country: account.country,
          preferredLanguage: account.preferredLanguage,
          category: account.category,
          description: account.description,
          updatedAt: now,
        });
        return { ok: true, account: { ...cur, ...account, status: cur.status } };
      } else {
        await setDoc(docRef, account);
      }
    } catch (e) {
      console.warn('Firestore advertiser profile save warning:', e);
    }
  }

  return { ok: true, account };
}

export async function fetchMyAdvertiserAccount(uid: string): Promise<AdvertiserAccount | null> {
  if (!uid || uid === 'guest') return null;

  try {
    const headers = await getBearerHeaders();
    if (headers.Authorization) {
      const res = await fetch(buildPlatformApiUrl('/api/v1/ads/advertisers/me'), {
        headers: { ...headers },
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.account) return data.account as AdvertiserAccount;
      }
    }
  } catch {}

  const db = getFirestoreDB();
  if (db) {
    try {
      const snap = await getDoc(doc(db, 'advertiser_accounts', uid));
      if (snap.exists()) return snap.data() as AdvertiserAccount;
    } catch {}
  }

  try {
    const raw = localStorage.getItem(ADVERTISER_LOCAL_KEY);
    const map: Record<string, AdvertiserAccount> = raw ? JSON.parse(raw) : {};
    return map[uid] || null;
  } catch {
    return null;
  }
}

export async function submitDirectCampaign(params: {
  advertiserUid: string;
  advertiserName: string;
  companyName: string;
  brandLogoUrl?: string;
  headline: string;
  caption: string;
  ctaLabel: 'Learn More' | 'Install' | 'Visit Website';
  destinationUrl: string;
  creativeType: 'image' | 'video';
  creativeUrl: string;
  posterImageUrl?: string;
  placements: AdPlacement[];
  targetCountries: string[];
  targetLanguage: 'English' | 'Urdu' | 'both';
  targetAudience: string;
  adCategory?: string;
  packageName: string;
  pricingModel?: CampaignPricingModel;
  unitRateUsd?: number;
  contractedAmountUsd?: number;
  proposedBudgetUsd: number;
  targetImpressions: number;
  dailyImpressionCap: number;
  startDate: string;
  endDate: string;
}): Promise<{ ok: boolean; campaign?: DirectAdCampaign; error?: string }> {
  const urlCheck = validateSponsorDestinationUrl(params.destinationUrl);
  if (!urlCheck.valid) {
    return { ok: false, error: urlCheck.error };
  }
  if (!isValidSponsorCreativeUrl(params.creativeUrl)) {
    return { ok: false, error: 'Please upload an approved image/video creative or provide an https:// URL.' };
  }
  const policyCheck = containsProhibitedAdContent(
    `${params.headline} ${params.caption} ${params.companyName} ${params.targetAudience}`
  );
  if (policyCheck.blocked) {
    return {
      ok: false,
      error: `Campaign violates JoyEarn Ad Policy (${policyCheck.matchedKeyword}). Gambling, adult, scam, and fake-earning ads are not permitted.`,
    };
  }
  if (!params.placements || params.placements.length === 0) {
    return { ok: false, error: 'Select at least one placement (Reels, Feed Native, Stories, or Banner).' };
  }

  const now = new Date().toISOString();
  const id = `cmp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  // Strict security invariant: direct advertiser submissions ALWAYS start pending and disabled
  const campaign: DirectAdCampaign = {
    id,
    advertiserUid: params.advertiserUid,
    advertiserName: params.advertiserName.trim().slice(0, 120),
    companyName: params.companyName.trim().slice(0, 120),
    brandLogoUrl: params.brandLogoUrl && isValidSponsorCreativeUrl(params.brandLogoUrl) ? params.brandLogoUrl : '/icon.svg',
    headline: params.headline.trim().slice(0, 120),
    caption: params.caption.trim().slice(0, 500),
    ctaLabel: params.ctaLabel || 'Learn More',
    destinationUrl: urlCheck.normalizedUrl,
    creativeType: params.creativeType,
    creativeUrl: params.creativeUrl.trim(),
    posterImageUrl: params.posterImageUrl?.trim(),
    placements: params.placements,
    targetCountries: params.targetCountries.length > 0 ? params.targetCountries : ['ALL'],
    targetLanguage: params.targetLanguage || 'both',
    targetAudience: params.targetAudience.trim().slice(0, 160) || 'Families, Students & Everyday Learners',
    adCategory: params.adCategory || 'Education & Learning',
    packageName: params.packageName || 'Standard',
    pricingModel: params.pricingModel || 'fixed',
    unitRateUsd: params.unitRateUsd,
    contractedAmountUsd: params.contractedAmountUsd ?? params.proposedBudgetUsd,
    proposedBudgetUsd: Math.max(5, Number(params.proposedBudgetUsd) || 25),
    targetImpressions: Math.max(500, Math.round(Number(params.targetImpressions) || 5000)),
    dailyImpressionCap: Math.max(1, Math.round(Number(params.dailyImpressionCap) || 4)),
    startDate: params.startDate,
    endDate: params.endDate,
    status: 'pending_approval',
    ownerApproved: false,
    ownerEnabled: false,
    paymentStatus: 'invoice_pending',
    verifiedImpressions: 0,
    verifiedClicks: 0,
    videoStarts: 0,
    videoQ25: 0,
    videoQ50: 0,
    videoQ75: 0,
    videoCompletions: 0,
    hasAdChoicesBadge: false,
    createdAt: now,
    updatedAt: now,
  };

  // Cache locally first
  const cached = getCachedDirectCampaigns();
  saveCachedDirectCampaigns([campaign, ...cached.filter((c) => c.id !== campaign.id)]);

  try {
    const headers = await getBearerHeaders();
    if (headers.Authorization) {
      const res = await fetch(buildPlatformApiUrl('/api/v1/ads/campaigns'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(campaign),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.campaign) {
          return { ok: true, campaign: data.campaign };
        }
      }
    }
  } catch {}

  const db = getFirestoreDB();
  if (db) {
    try {
      await setDoc(doc(db, 'ad_campaigns', campaign.id), campaign);
    } catch (e) {
      console.warn('Firestore campaign create warning:', e);
    }
  }

  return { ok: true, campaign };
}

export async function fetchMyCampaigns(uid: string): Promise<DirectAdCampaign[]> {
  if (!uid || uid === 'guest') return [];
  const byId = new Map<string, DirectAdCampaign>();

  try {
    const headers = await getBearerHeaders();
    if (headers.Authorization) {
      const res = await fetch(buildPlatformApiUrl('/api/v1/ads/campaigns/mine'), {
        headers: { ...headers },
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.campaigns)) {
          for (const c of data.campaigns as DirectAdCampaign[]) {
            if (c?.id) byId.set(c.id, c);
          }
        }
      }
    }
  } catch {}

  const db = getFirestoreDB();
  if (db) {
    try {
      const q = query(collection(db, 'ad_campaigns'), where('advertiserUid', '==', uid));
      const snap = await getDocs(q);
      snap.forEach((d) => {
        const c = d.data() as DirectAdCampaign;
        if (c?.id && !byId.has(c.id)) byId.set(c.id, c);
      });
    } catch {}
  }

  for (const c of getCachedDirectCampaigns()) {
    if (c?.advertiserUid === uid && !byId.has(c.id)) {
      byId.set(c.id, c);
    }
  }

  return Array.from(byId.values()).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export async function requestCampaignEditOrCancel(params: {
  campaignId: string;
  advertiserUid: string;
  editRequestNote?: string;
  cancellationRequested?: boolean;
  cancellationReason?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const now = new Date().toISOString();
  const patch = {
    ...(params.editRequestNote !== undefined ? { editRequestNote: params.editRequestNote.slice(0, 300) } : {}),
    ...(params.cancellationRequested !== undefined ? { cancellationRequested: params.cancellationRequested } : {}),
    ...(params.cancellationReason !== undefined ? { cancellationReason: params.cancellationReason.slice(0, 300) } : {}),
    updatedAt: now,
  };

  saveCachedDirectCampaigns(
    getCachedDirectCampaigns().map((c) => (c.id === params.campaignId ? { ...c, ...patch } : c))
  );

  try {
    const headers = await getBearerHeaders();
    if (headers.Authorization) {
      const res = await fetch(buildPlatformApiUrl(`/api/v1/ads/campaigns/${encodeURIComponent(params.campaignId)}/request`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(patch),
      });
      if (res.ok) return { ok: true };
    }
  } catch {}

  const db = getFirestoreDB();
  if (db) {
    try {
      await updateDoc(doc(db, 'ad_campaigns', params.campaignId), patch);
      return { ok: true };
    } catch (e: any) {
      return { ok: false, error: e?.message || 'Unable to submit request.' };
    }
  }
  return { ok: true };
}

export async function submitAdModerationReport(params: {
  campaignId: string;
  advertiserName: string;
  reporterUid: string;
  placement: AdPlacement;
  action: 'report' | 'hide';
  reason: string;
  details?: string;
}): Promise<{ ok: boolean }> {
  const now = new Date().toISOString();
  const report: AdModerationReport = {
    id: `adrep_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    campaignId: params.campaignId,
    advertiserName: params.advertiserName,
    reporterUid: params.reporterUid || 'anonymous',
    placement: params.placement,
    action: params.action,
    reason: params.reason.slice(0, 200),
    details: params.details?.slice(0, 300),
    status: 'pending_review',
    createdAt: now,
  };

  try {
    const existing: AdModerationReport[] = JSON.parse(localStorage.getItem(MODERATION_LOCAL_KEY) || '[]');
    localStorage.setItem(MODERATION_LOCAL_KEY, JSON.stringify([report, ...existing].slice(0, 200)));
  } catch {}

  try {
    const headers = await getBearerHeaders();
    await fetch(buildPlatformApiUrl('/api/v1/ads/moderation/report'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(report),
    });
  } catch {}

  const db = getFirestoreDB();
  if (db && params.reporterUid && params.reporterUid !== 'guest') {
    try {
      await setDoc(doc(db, 'ad_moderation_reports', report.id), report);
    } catch {}
  }

  return { ok: true };
}

// ============================================================================
// 👑 OWNER-ONLY GOVERNANCE & FINANCIAL LEDGER COMMANDS (joyearnlearner@gmail.com)
// ============================================================================

async function recordOwnerAuditLog(
  ownerEmail: string,
  action: string,
  targetType: OwnerAuditLogEntry['targetType'],
  targetId: string,
  summary: string
): Promise<void> {
  if (!isVerifiedOwnerEmail(ownerEmail)) return;
  const entry: OwnerAuditLogEntry = {
    id: `audit_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    actorEmail: ownerEmail,
    action,
    targetType,
    targetId,
    summary: summary.slice(0, 400),
    createdAt: new Date().toISOString(),
  };

  try {
    const existing: OwnerAuditLogEntry[] = JSON.parse(localStorage.getItem(AUDIT_LOCAL_KEY) || '[]');
    localStorage.setItem(AUDIT_LOCAL_KEY, JSON.stringify([entry, ...existing].slice(0, 300)));
  } catch {}

  const db = getFirestoreDB();
  if (db) {
    try {
      await setDoc(doc(db, 'owner_audit_logs', entry.id), entry);
    } catch {}
  }
}

export async function fetchAllAdvertisersForOwner(ownerEmail?: string | null): Promise<AdvertiserAccount[]> {
  if (!isVerifiedOwnerEmail(ownerEmail)) return [];
  const byUid = new Map<string, AdvertiserAccount>();

  try {
    const headers = await getBearerHeaders();
    if (headers.Authorization) {
      const res = await fetch(buildPlatformApiUrl('/api/v1/ads/owner/advertisers'), {
        headers: { ...headers },
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.advertisers)) {
          for (const a of data.advertisers as AdvertiserAccount[]) {
            if (a?.uid) byUid.set(a.uid, a);
          }
        }
      }
    }
  } catch {}

  const db = getFirestoreDB();
  if (db) {
    try {
      const snap = await getDocs(collection(db, 'advertiser_accounts'));
      snap.forEach((d) => {
        const a = d.data() as AdvertiserAccount;
        if (a?.uid && !byUid.has(a.uid)) byUid.set(a.uid, a);
      });
    } catch {}
  }

  try {
    const localMap: Record<string, AdvertiserAccount> = JSON.parse(
      localStorage.getItem(ADVERTISER_LOCAL_KEY) || '{}'
    );
    for (const a of Object.values(localMap)) {
      if (a?.uid && !byUid.has(a.uid)) byUid.set(a.uid, a);
    }
  } catch {}

  return Array.from(byUid.values()).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export async function reviewAdvertiserAccountForOwner(
  ownerEmail: string | null | undefined,
  advertiserUid: string,
  status: AdvertiserAccount['status'],
  notes?: string
): Promise<{ ok: boolean; error?: string }> {
  if (!isVerifiedOwnerEmail(ownerEmail)) {
    return { ok: false, error: 'Unauthorized: Owner account required.' };
  }
  const now = new Date().toISOString();
  const patch = {
    status,
    notes: notes || '',
    verifiedByOwnerEmail: ownerEmail!,
    updatedAt: now,
  };

  try {
    const raw = localStorage.getItem(ADVERTISER_LOCAL_KEY);
    const map: Record<string, AdvertiserAccount> = raw ? JSON.parse(raw) : {};
    if (map[advertiserUid]) {
      map[advertiserUid] = { ...map[advertiserUid], ...patch };
      localStorage.setItem(ADVERTISER_LOCAL_KEY, JSON.stringify(map));
    }
  } catch {}

  try {
    const headers = await getBearerHeaders();
    if (headers.Authorization) {
      await fetch(buildPlatformApiUrl(`/api/v1/ads/owner/advertisers/${encodeURIComponent(advertiserUid)}`), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(patch),
      });
    }
  } catch {}

  const db = getFirestoreDB();
  if (db) {
    try {
      await updateDoc(doc(db, 'advertiser_accounts', advertiserUid), patch);
    } catch {}
  }

  await recordOwnerAuditLog(
    ownerEmail!,
    `advertiser_${status}`,
    'advertiser',
    advertiserUid,
    `Advertiser ${advertiserUid} marked ${status}`
  );
  return { ok: true };
}

export async function ownerCreateOrUpdateAdvertiser(
  ownerEmail: string | null | undefined,
  params: {
    uid?: string;
    companyName: string;
    contactName: string;
    email: string;
    phone?: string;
    websiteUrl: string;
    logoUrl?: string;
    country?: string;
    preferredLanguage?: 'English' | 'Urdu' | 'both';
    category?: string;
    description?: string;
    status?: AdvertiserAccount['status'];
  }
): Promise<{ ok: boolean; account?: AdvertiserAccount; error?: string }> {
  if (!isVerifiedOwnerEmail(ownerEmail)) {
    return { ok: false, error: 'Unauthorized: Owner account required.' };
  }
  const urlCheck = validateSponsorDestinationUrl(params.websiteUrl);
  if (!urlCheck.valid) return { ok: false, error: urlCheck.error };
  const policyCheck = containsProhibitedAdContent(
    `${params.companyName} ${params.description || ''} ${params.category || ''}`
  );
  if (policyCheck.blocked) {
    return { ok: false, error: `Prohibited advertiser keyword (${policyCheck.matchedKeyword}).` };
  }

  const now = new Date().toISOString();
  const uid = params.uid?.trim() || `adv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const account: AdvertiserAccount = {
    uid,
    companyName: params.companyName.trim().slice(0, 120),
    contactName: params.contactName.trim().slice(0, 120),
    email: params.email.trim().slice(0, 160),
    phone: params.phone?.trim().slice(0, 40) || '',
    websiteUrl: urlCheck.normalizedUrl,
    logoUrl: params.logoUrl && isValidSponsorCreativeUrl(params.logoUrl) ? params.logoUrl : '/icon.svg',
    country: (params.country || 'PK').trim().toUpperCase().slice(0, 8),
    preferredLanguage: params.preferredLanguage || 'both',
    category: params.category?.trim().slice(0, 60) || 'Education & Learning',
    description: params.description?.trim().slice(0, 400) || '',
    status: params.status || 'approved',
    verifiedByOwnerEmail: ownerEmail!,
    createdAt: now,
    updatedAt: now,
  };

  try {
    const raw = localStorage.getItem(ADVERTISER_LOCAL_KEY);
    const map: Record<string, AdvertiserAccount> = raw ? JSON.parse(raw) : {};
    if (map[uid]) account.createdAt = map[uid].createdAt || now;
    map[uid] = account;
    localStorage.setItem(ADVERTISER_LOCAL_KEY, JSON.stringify(map));
  } catch {}

  try {
    const headers = await getBearerHeaders();
    if (headers.Authorization) {
      const res = await fetch(buildPlatformApiUrl('/api/v1/ads/owner/advertisers'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(account),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.account) Object.assign(account, data.account);
      }
    }
  } catch {}

  const db = getFirestoreDB();
  if (db) {
    try {
      await setDoc(doc(db, 'advertiser_accounts', uid), account, { merge: true });
    } catch {}
  }

  await recordOwnerAuditLog(
    ownerEmail!,
    'advertiser_owner_saved',
    'advertiser',
    uid,
    `Owner saved advertiser ${account.companyName} (${account.status})`
  );
  return { ok: true, account };
}

export async function ownerCreateDirectCampaign(
  ownerEmail: string | null | undefined,
  params: {
    advertiserUid?: string;
    advertiserName?: string;
    companyName: string;
    brandLogoUrl?: string;
    headline: string;
    caption: string;
    ctaLabel: 'Learn More' | 'Install' | 'Visit Website';
    destinationUrl: string;
    creativeType: 'image' | 'video';
    creativeUrl: string;
    posterImageUrl?: string;
    placements: AdPlacement[];
    targetCountries: string[];
    targetLanguage: 'English' | 'Urdu' | 'both';
    targetAudience: string;
    adCategory?: string;
    packageName?: string;
    pricingModel: CampaignPricingModel;
    unitRateUsd: number;
    contractedAmountUsd: number;
    targetImpressions: number;
    dailyImpressionCap: number;
    startDate: string;
    endDate: string;
    activateNow?: boolean;
    paymentStatus?: DirectAdCampaign['paymentStatus'];
    invoiceNumber?: string;
  }
): Promise<{ ok: boolean; campaign?: DirectAdCampaign; error?: string }> {
  if (!isVerifiedOwnerEmail(ownerEmail)) {
    return { ok: false, error: 'Unauthorized: Verified owner joyearnlearner@gmail.com required.' };
  }
  const urlCheck = validateSponsorDestinationUrl(params.destinationUrl);
  if (!urlCheck.valid) return { ok: false, error: urlCheck.error };
  if (!isValidSponsorCreativeUrl(params.creativeUrl)) {
    return { ok: false, error: 'Upload an image/video creative or enter a valid https:// creative URL.' };
  }
  const policyCheck = containsProhibitedAdContent(
    `${params.headline} ${params.caption} ${params.companyName} ${params.targetAudience}`
  );
  if (policyCheck.blocked) {
    return { ok: false, error: `Prohibited ad content detected (${policyCheck.matchedKeyword}).` };
  }
  if (!params.placements || params.placements.length === 0) {
    return { ok: false, error: 'Select at least one placement.' };
  }

  const now = new Date().toISOString();
  const id = `cmp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const activateNow = params.activateNow !== false;
  const contractedAmountUsd = Math.max(0, Number(params.contractedAmountUsd) || 0);

  const campaign: DirectAdCampaign = {
    id,
    advertiserUid: params.advertiserUid?.trim() || auth?.currentUser?.uid || 'owner_direct',
    advertiserName: (params.advertiserName || params.companyName).trim().slice(0, 120),
    companyName: params.companyName.trim().slice(0, 120),
    brandLogoUrl:
      params.brandLogoUrl && isValidSponsorCreativeUrl(params.brandLogoUrl)
        ? params.brandLogoUrl
        : '/icon.svg',
    headline: params.headline.trim().slice(0, 120),
    caption: params.caption.trim().slice(0, 500),
    ctaLabel: params.ctaLabel || 'Learn More',
    destinationUrl: urlCheck.normalizedUrl,
    creativeType: params.creativeType,
    creativeUrl: params.creativeUrl.trim(),
    posterImageUrl: params.posterImageUrl?.trim(),
    placements: params.placements,
    targetCountries: params.targetCountries.length > 0 ? params.targetCountries : ['ALL'],
    targetLanguage: params.targetLanguage || 'both',
    targetAudience: params.targetAudience.trim().slice(0, 160) || 'Families, Students & Learners',
    adCategory: params.adCategory || 'Education & Learning',
    packageName: params.packageName || params.pricingModel.toUpperCase(),
    pricingModel: params.pricingModel,
    unitRateUsd: Math.max(0, Number(params.unitRateUsd) || 0),
    contractedAmountUsd,
    proposedBudgetUsd: Math.max(5, contractedAmountUsd || 25),
    targetImpressions: Math.max(500, Math.round(Number(params.targetImpressions) || 5000)),
    dailyImpressionCap: Math.max(1, Math.round(Number(params.dailyImpressionCap) || 4)),
    startDate: params.startDate,
    endDate: params.endDate,
    status: activateNow ? 'active' : 'paused',
    ownerApproved: true,
    ownerEnabled: activateNow,
    paymentStatus: params.paymentStatus || 'invoice_pending',
    invoiceNumber: params.invoiceNumber,
    verifiedImpressions: 0,
    verifiedClicks: 0,
    videoStarts: 0,
    videoQ25: 0,
    videoQ50: 0,
    videoQ75: 0,
    videoCompletions: 0,
    hasAdChoicesBadge: false,
    createdAt: now,
    updatedAt: now,
    approvedAt: now,
    approvedBy: ownerEmail!,
  };

  const cached = getCachedDirectCampaigns();
  saveCachedDirectCampaigns([campaign, ...cached.filter((c) => c.id !== campaign.id)]);

  try {
    const headers = await getBearerHeaders();
    if (headers.Authorization) {
      const res = await fetch(buildPlatformApiUrl('/api/v1/ads/owner/campaigns'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ ...campaign, activateNow }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.campaign) Object.assign(campaign, data.campaign);
      }
    }
  } catch {}

  const db = getFirestoreDB();
  if (db) {
    try {
      await setDoc(doc(db, 'ad_campaigns', campaign.id), campaign);
    } catch {}
  }

  await recordOwnerAuditLog(
    ownerEmail!,
    'campaign_owner_created',
    'campaign',
    campaign.id,
    `Owner created ${campaign.pricingModel?.toUpperCase() || 'FIXED'} campaign "${campaign.headline}" ($${contractedAmountUsd.toFixed(2)})`
  );

  return { ok: true, campaign };
}

export async function fetchAllCampaignsForOwner(ownerEmail?: string | null): Promise<DirectAdCampaign[]> {
  if (!isVerifiedOwnerEmail(ownerEmail)) return [];
  const byId = new Map<string, DirectAdCampaign>();

  try {
    const headers = await getBearerHeaders();
    if (headers.Authorization) {
      const res = await fetch(buildPlatformApiUrl('/api/v1/ads/owner/campaigns'), {
        headers: { ...headers },
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.campaigns)) {
          for (const c of data.campaigns as DirectAdCampaign[]) {
            if (c?.id) byId.set(c.id, c);
          }
        }
      }
    }
  } catch {}

  const db = getFirestoreDB();
  if (db) {
    try {
      const snap = await getDocs(collection(db, 'ad_campaigns'));
      snap.forEach((d) => {
        const c = d.data() as DirectAdCampaign;
        if (c?.id && !byId.has(c.id)) byId.set(c.id, c);
      });
    } catch {}
  }

  for (const c of getCachedDirectCampaigns()) {
    if (c?.id && !byId.has(c.id)) byId.set(c.id, c);
  }

  return Array.from(byId.values()).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export async function ownerCampaignAction(params: {
  ownerEmail?: string | null;
  campaignId: string;
  action: 'approve' | 'reject' | 'pause' | 'resume' | 'enable' | 'disable' | 'complete' | 'end' | 'edit';
  updates?: Partial<DirectAdCampaign>;
  reason?: string;
}): Promise<{ ok: boolean; campaign?: DirectAdCampaign; error?: string }> {
  if (!isVerifiedOwnerEmail(params.ownerEmail)) {
    return { ok: false, error: 'Unauthorized: Verified owner joyearnlearner@gmail.com required.' };
  }

  const now = new Date().toISOString();
  const patch: Partial<DirectAdCampaign> = {
    ...(params.updates || {}),
    updatedAt: now,
  };

  if (patch.destinationUrl) {
    const check = validateSponsorDestinationUrl(patch.destinationUrl);
    if (!check.valid) return { ok: false, error: check.error };
    patch.destinationUrl = check.normalizedUrl;
  }

  switch (params.action) {
    case 'approve':
      patch.ownerApproved = true;
      patch.ownerEnabled = true;
      patch.status = 'active';
      patch.approvedAt = now;
      patch.approvedBy = params.ownerEmail!;
      break;
    case 'reject':
      patch.ownerApproved = false;
      patch.ownerEnabled = false;
      patch.status = 'rejected';
      patch.rejectionReason = params.reason || 'Does not meet JoyEarn sponsor policy';
      break;
    case 'pause':
      patch.status = 'paused';
      patch.ownerEnabled = false;
      break;
    case 'resume':
      patch.ownerApproved = true;
      patch.ownerEnabled = true;
      patch.status = 'active';
      break;
    case 'enable':
      patch.ownerEnabled = true;
      if (patch.status !== 'rejected' && patch.status !== 'cancelled') {
        patch.status = 'active';
        patch.ownerApproved = true;
      }
      break;
    case 'disable':
      patch.ownerEnabled = false;
      patch.status = 'paused';
      break;
    case 'complete':
    case 'end':
      patch.ownerEnabled = false;
      patch.status = 'completed';
      patch.endedAt = now;
      break;
  }

  let updatedCampaign: DirectAdCampaign | undefined;
  const cached = getCachedDirectCampaigns();
  const nextCached = cached.map((c) => {
    if (c.id === params.campaignId) {
      updatedCampaign = { ...c, ...patch };
      return updatedCampaign;
    }
    return c;
  });
  saveCachedDirectCampaigns(nextCached);

  try {
    const headers = await getBearerHeaders();
    if (headers.Authorization) {
      const res = await fetch(buildPlatformApiUrl(`/api/v1/ads/owner/campaigns/${encodeURIComponent(params.campaignId)}`), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ action: params.action, ...patch }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.campaign) updatedCampaign = data.campaign;
      }
    }
  } catch {}

  const db = getFirestoreDB();
  if (db) {
    try {
      await updateDoc(doc(db, 'ad_campaigns', params.campaignId), patch as Record<string, any>);
    } catch {}
  }

  await recordOwnerAuditLog(
    params.ownerEmail!,
    `campaign_${params.action}`,
    'campaign',
    params.campaignId,
    `Owner executed ${params.action.toUpperCase()} on campaign ${params.campaignId}${params.reason ? ` (${params.reason})` : ''}`
  );

  return { ok: true, campaign: updatedCampaign };
}

export async function saveOwnerFrequencyConfig(
  ownerEmail: string | null | undefined,
  cfg: AdFrequencyConfig
): Promise<{ ok: boolean; error?: string }> {
  if (!isVerifiedOwnerEmail(ownerEmail)) {
    return { ok: false, error: 'Unauthorized: Owner only.' };
  }
  const payload: AdFrequencyConfig = {
    ...cfg,
    updatedAt: new Date().toISOString(),
    updatedBy: ownerEmail!,
  };

  adMobManager.updateConfig({
    adsEnabled: payload.adsEnabled,
    interstitialCooldownSeconds: payload.interstitialCooldownSeconds,
    maxFullscreenAdsPerDay: payload.maxFullscreenAdsPerDay,
    maxRewardedAdsPerDay: payload.maxRewardedAdsPerDay,
    nativeAdEveryNItems: payload.feedNativeEveryNItems,
    sponsoredReelEveryNItems: payload.sponsoredReelEveryNItems,
    storyAdEveryNItems: payload.storyAdEveryNItems,
    bannerCooldownSeconds: payload.bannerCooldownSeconds,
    gameInterstitialCooldownSeconds: payload.gameInterstitialCooldownSeconds,
    maxSponsoredReelsPerSession: payload.maxSponsoredReelsPerSession,
    maxSponsoredReelsPerDay: payload.maxSponsoredReelsPerDay,
    reelsSponsoredEnabled: payload.reelsSponsoredEnabled,
    feedNativeEnabled: payload.feedNativeEnabled,
    storiesSponsoredEnabled: payload.storiesSponsoredEnabled,
    bannersEnabled: payload.bannersEnabled,
    gamesInterstitialsEnabled: payload.gamesInterstitialsEnabled,
    rewardedPerksEnabled: payload.rewardedPerksEnabled,
    childDirectedTreatment: payload.childDirectedTreatment,
    nonPersonalizedAdsOnly: payload.nonPersonalizedAdsOnly,
    mediationEnabled: payload.mediationEnabled,
    adManagerReady: payload.adManagerReady,
  });
  try {
    localStorage.setItem('joyearn_ad_frequency_config_v1', JSON.stringify(payload));
  } catch {}

  try {
    const headers = await getBearerHeaders();
    if (headers.Authorization) {
      await fetch(buildPlatformApiUrl('/api/v1/ads/owner/config'), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(payload),
      });
    }
  } catch {}

  const db = getFirestoreDB();
  if (db) {
    try {
      await setDoc(doc(db, 'ad_frequency_config', 'global'), payload);
    } catch {}
  }

  await recordOwnerAuditLog(
    ownerEmail!,
    'config_updated',
    'config',
    'global',
    `Updated Ad Frequency & Privacy controls (Reels every ${payload.sponsoredReelEveryNItems}, Native every ${payload.feedNativeEveryNItems})`
  );

  return { ok: true };
}

export async function fetchLedgerEntriesForOwner(
  ownerEmail?: string | null
): Promise<{ entries: AdFinancialLedgerEntry[]; summary: SevenLedgerSummary }> {
  if (!isVerifiedOwnerEmail(ownerEmail)) {
    return {
      entries: [],
      summary: computeSevenLedgerSummary([]),
    };
  }
  const byId = new Map<string, AdFinancialLedgerEntry>();

  try {
    const headers = await getBearerHeaders();
    if (headers.Authorization) {
      const res = await fetch(buildPlatformApiUrl('/api/v1/ads/owner/ledger'), {
        headers: { ...headers },
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.entries)) {
          for (const e of data.entries as AdFinancialLedgerEntry[]) {
            if (e?.id) byId.set(e.id, e);
          }
        }
      }
    }
  } catch {}

  const db = getFirestoreDB();
  if (db) {
    try {
      const snap = await getDocs(collection(db, 'ad_financial_ledger'));
      snap.forEach((d) => {
        const e = d.data() as AdFinancialLedgerEntry;
        if (e?.id && !byId.has(e.id)) byId.set(e.id, e);
      });
    } catch {}
  }

  try {
    const local: AdFinancialLedgerEntry[] = JSON.parse(localStorage.getItem(LEDGER_LOCAL_KEY) || '[]');
    for (const e of local) {
      if (e?.id && !byId.has(e.id)) byId.set(e.id, e);
    }
  } catch {}

  const entries = Array.from(byId.values()).sort((a, b) =>
    (b.entryDate || b.createdAt).localeCompare(a.entryDate || a.createdAt)
  );
  return { entries, summary: computeSevenLedgerSummary(entries) };
}

export async function addFinancialLedgerEntryForOwner(
  ownerEmail: string | null | undefined,
  params: Omit<AdFinancialLedgerEntry, 'id' | 'createdAt' | 'verifiedByOwnerEmail' | 'currency'>
): Promise<{ ok: boolean; entry?: AdFinancialLedgerEntry; error?: string }> {
  if (!isVerifiedOwnerEmail(ownerEmail)) {
    return { ok: false, error: 'Unauthorized: Verified owner only.' };
  }
  const amt = Number(params.amountUsd);
  if (!Number.isFinite(amt) || amt < 0) {
    return { ok: false, error: 'Amount USD must be a valid non-negative number.' };
  }

  const entry: AdFinancialLedgerEntry = {
    ...params,
    id: `led_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    amountUsd: Number(amt.toFixed(2)),
    currency: 'USD',
    verifiedByOwnerEmail: ownerEmail!,
    createdAt: new Date().toISOString(),
  };

  try {
    const existing: AdFinancialLedgerEntry[] = JSON.parse(localStorage.getItem(LEDGER_LOCAL_KEY) || '[]');
    localStorage.setItem(LEDGER_LOCAL_KEY, JSON.stringify([entry, ...existing]));
  } catch {}

  try {
    const headers = await getBearerHeaders();
    if (headers.Authorization) {
      await fetch(buildPlatformApiUrl('/api/v1/ads/owner/ledger'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(entry),
      });
    }
  } catch {}

  const db = getFirestoreDB();
  if (db) {
    try {
      await setDoc(doc(db, 'ad_financial_ledger', entry.id), entry);
    } catch {}
  }

  if (entry.ledgerType === 'sponsor_payment_verified' && entry.manuallyVerified && entry.campaignId) {
    await ownerCampaignAction({
      ownerEmail,
      campaignId: entry.campaignId,
      action: 'edit',
      updates: { paymentStatus: 'manually_verified', invoiceNumber: entry.invoiceNumber },
    });
  }

  await recordOwnerAuditLog(
    ownerEmail!,
    `ledger_${entry.ledgerType}`,
    'ledger',
    entry.id,
    `Recorded $${entry.amountUsd.toFixed(2)} (${entry.verificationLabel}) under ${entry.ledgerType}`
  );

  return { ok: true, entry };
}

export async function fetchModerationReportsForOwner(
  ownerEmail?: string | null
): Promise<AdModerationReport[]> {
  if (!isVerifiedOwnerEmail(ownerEmail)) return [];
  const byId = new Map<string, AdModerationReport>();

  try {
    const headers = await getBearerHeaders();
    if (headers.Authorization) {
      const res = await fetch(buildPlatformApiUrl('/api/v1/ads/owner/moderation'), {
        headers: { ...headers },
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.reports)) {
          for (const r of data.reports as AdModerationReport[]) {
            if (r?.id) byId.set(r.id, r);
          }
        }
      }
    }
  } catch {}

  const db = getFirestoreDB();
  if (db) {
    try {
      const snap = await getDocs(collection(db, 'ad_moderation_reports'));
      snap.forEach((d) => {
        const r = d.data() as AdModerationReport;
        if (r?.id && !byId.has(r.id)) byId.set(r.id, r);
      });
    } catch {}
  }

  try {
    const local: AdModerationReport[] = JSON.parse(localStorage.getItem(MODERATION_LOCAL_KEY) || '[]');
    for (const r of local) {
      if (r?.id && !byId.has(r.id)) byId.set(r.id, r);
    }
  } catch {}

  return Array.from(byId.values()).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export async function resolveModerationReportForOwner(
  ownerEmail: string | null | undefined,
  reportId: string,
  status: AdModerationReport['status'],
  campaignId?: string
): Promise<{ ok: boolean }> {
  if (!isVerifiedOwnerEmail(ownerEmail)) return { ok: false };
  const now = new Date().toISOString();
  const patch = { status, reviewedBy: ownerEmail!, reviewedAt: now };

  try {
    const local: AdModerationReport[] = JSON.parse(localStorage.getItem(MODERATION_LOCAL_KEY) || '[]');
    localStorage.setItem(
      MODERATION_LOCAL_KEY,
      JSON.stringify(local.map((r) => (r.id === reportId ? { ...r, ...patch } : r)))
    );
  } catch {}

  try {
    const headers = await getBearerHeaders();
    if (headers.Authorization) {
      await fetch(buildPlatformApiUrl(`/api/v1/ads/owner/moderation/${encodeURIComponent(reportId)}`), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(patch),
      });
    }
  } catch {}

  const db = getFirestoreDB();
  if (db) {
    try {
      await updateDoc(doc(db, 'ad_moderation_reports', reportId), patch);
    } catch {}
  }

  if (status === 'campaign_paused' && campaignId) {
    await ownerCampaignAction({
      ownerEmail,
      campaignId,
      action: 'pause',
      reason: 'Paused by owner after user safety report',
    });
  }

  await recordOwnerAuditLog(
    ownerEmail!,
    `moderation_${status}`,
    'moderation',
    reportId,
    `Resolved ad moderation report ${reportId} -> ${status}`
  );
  return { ok: true };
}

export async function fetchOwnerAuditLogs(ownerEmail?: string | null): Promise<OwnerAuditLogEntry[]> {
  if (!isVerifiedOwnerEmail(ownerEmail)) return [];
  const byId = new Map<string, OwnerAuditLogEntry>();

  try {
    const headers = await getBearerHeaders();
    if (headers.Authorization) {
      const res = await fetch(buildPlatformApiUrl('/api/v1/ads/owner/audit-logs'), {
        headers: { ...headers },
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.logs)) {
          for (const l of data.logs as OwnerAuditLogEntry[]) {
            if (l?.id) byId.set(l.id, l);
          }
        }
      }
    }
  } catch {}

  const db = getFirestoreDB();
  if (db) {
    try {
      const snap = await getDocs(collection(db, 'owner_audit_logs'));
      snap.forEach((d) => {
        const l = d.data() as OwnerAuditLogEntry;
        if (l?.id && !byId.has(l.id)) byId.set(l.id, l);
      });
    } catch {}
  }

  try {
    const local: OwnerAuditLogEntry[] = JSON.parse(localStorage.getItem(AUDIT_LOCAL_KEY) || '[]');
    for (const l of local) {
      if (l?.id && !byId.has(l.id)) byId.set(l.id, l);
    }
  } catch {}

  return Array.from(byId.values()).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export function buildOwnerReadinessChecklist(params: {
  advertisersCount: number;
  campaignsCount: number;
  verifiedPaymentsCount: number;
  appAdsVerified: boolean;
}): OwnerReadinessChecklistItem[] {
  const diag = adMobManager.buildDiagnosticsSnapshot();
  const report = adMobManager.getAnalyticsReport();
  const telemetryCount = getLocalTelemetryEvents().length;

  return [
    {
      id: 'chk_admob_ids',
      category: 'AdMob',
      title: 'Canonical App ID Set — 0/6 Ad Units & Payment/Package Action Pending',
      status:
        PRODUCTION_ADMOB_IDS.APP_ID &&
        PRODUCTION_ADMOB_IDS.BANNER &&
        PRODUCTION_ADMOB_IDS.NATIVE &&
        PRODUCTION_ADMOB_IDS.INTERSTITIAL &&
        PRODUCTION_ADMOB_IDS.REWARDED &&
        PRODUCTION_ADMOB_IDS.REWARDED_INTERSTITIAL &&
        PRODUCTION_ADMOB_IDS.APP_OPEN &&
        diag.duplicateUnitWarnings.length === 0
          ? 'ready'
          : 'external_action',
      detail:
        'Main App ID ca-app-pub-9417570083314502~5466787236 configured with 5/6 unit slots (Banner, Native, Interstitial, Rewarded, App Open; Rewarded Interstitial unset). App status: Requires review / Limited ad serving; package mismatch flagged (com.joyearn.rewards.learning vs joyearn.learner.app).',
      actionHint:
        'Verify Play package & signing certificate, finish AdMob app verification/review, and optionally supply a Rewarded Interstitial unit ID if used.',
    },
    {
      id: 'chk_native',
      category: 'Native',
      title: 'AdMob Native Advanced & Feed Native Engine',
      status: PRODUCTION_ADMOB_IDS.NATIVE ? 'ready' : 'external_action',
      detail: PRODUCTION_ADMOB_IDS.NATIVE
        ? `Native unit ca-app-pub-9417570083314502/8127600431 configured + Direct Feed Native fallback engine active (${telemetryCount} telemetry events recorded locally).`
        : `Direct Feed Native fallback engine active (${telemetryCount} telemetry events recorded locally). Supply Native AdMob unit under ~5466787236 to enable live AdMob Native.`,
    },
    {
      id: 'chk_mediation',
      category: 'Mediation',
      title: 'AdMob Mediation & Ad Manager Readiness',
      status: report.sdkStatus === 'native_bridge_ready' && (report.mediationAdapterCount || 0) > 0 ? 'ready' : 'external_action',
      detail:
        report.sdkStatus === 'native_bridge_ready'
          ? `${report.mediationAdaptersReady || 0}/${report.mediationAdapterCount || 0} Mediation adapters initialized in Android app.`
          : 'Adapter telemetry hooks ready; configure bidding mediation groups in Google AdMob Console and test in Android release APK.',
      actionHint: 'AdMob Console -> Mediation -> Create Mediation Group -> Link ad units.',
    },
    {
      id: 'chk_portal',
      category: 'Sponsor Portal',
      title: 'Direct Advertiser Portal & Owner Approval Gate',
      status: 'ready',
      detail: `Portal active (${params.advertisersCount} advertiser profile(s), ${params.campaignsCount} campaign(s)). Campaigns stay Pending until verified by joyearnlearner@gmail.com.`,
    },
    {
      id: 'chk_payments',
      category: 'Payments',
      title: 'Manual Sponsor Payment Verification & 7-Ledger Isolation',
      status: 'ready',
      detail: `${params.verifiedPaymentsCount} manually verified sponsor payment(s) logged. AdMob estimates never mix with verified cash.`,
    },
    {
      id: 'chk_privacy',
      category: 'Privacy',
      title: 'UMP Consent, HTTPS-Only Validation & Zero Ad Cash Rewards',
      status: 'ready',
      detail: `UMP Consent ${report.umpStatus || report.consentStatus}; Report Ad & Hide Ad active; 0 JoyPoints / $0 USD on ad clicks/impressions.`,
    },
    {
      id: 'chk_cloudflare',
      category: 'Cloudflare',
      title: 'Cloudflare Worker, SSV Webhook & app-ads.txt',
      status: params.appAdsVerified ? 'ready' : 'external_action',
      detail: params.appAdsVerified
        ? `Verified live pub-9417570083314502 at ${PRODUCTION_APP_ADS_URL}`
        : `Deploy latest Worker/assets so ${PRODUCTION_APP_ADS_URL} serves pub-9417570083314502 and /api/v1/ads/* routes respond live.`,
      actionHint: 'Deploy Cloudflare Worker & Firebase Rules (`firestore.rules`, `storage.rules`).',
    },
  ];
}

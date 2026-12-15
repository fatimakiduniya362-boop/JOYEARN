/**
 * Client Service for JoyEarn Genuine Task Marketplace, Account Compliance & UGC Guidelines
 */

import { buildPlatformApiUrl, getAuthBearerHeader } from './platformApiService';
import type {
  MarketplaceTaskCampaign,
  OwnerTaskMarketplaceStats,
  TaskAuditLogEntry,
  TaskCampaignStatus,
  TaskCampaignType,
  TaskFraudAlertRecord,
  TaskVerificationMethod,
  UserTaskSubmissionRecord,
} from '../../shared/taskMarketplaceTypes';
import type {
  AccountDeletionRequestStatus,
  WebAccountDeletionRequest,
} from '../../shared/publicLegalPages';

export const JOYEARN_UGC_TERMS_KEY = 'joyearn_ugc_terms_accepted_v1';

export function hasAcceptedUgcTerms(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(JOYEARN_UGC_TERMS_KEY) === 'true';
  } catch {
    return false;
  }
}

export function acceptUgcTerms(): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(JOYEARN_UGC_TERMS_KEY, 'true');
      localStorage.setItem(`${JOYEARN_UGC_TERMS_KEY}_at`, new Date().toISOString());
    }
  } catch {
    // Ignore storage quota errors
  }
}

async function apiRequest<T>(
  path: string,
  options: { method?: string; body?: unknown; requireAuth?: boolean } = {}
): Promise<{ ok: boolean; status: number; data: T | null; error?: string }> {
  const authHeaders = await getAuthBearerHeader().catch(() => ({}));
  const hasAuth = Boolean((authHeaders as Record<string, string>).Authorization);
  if (options.requireAuth && !hasAuth) {
    return { ok: false, status: 401, data: null, error: 'Please sign in to continue.' };
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...authHeaders,
  };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';

  const candidates = Array.from(
    new Set([
      buildPlatformApiUrl(path),
      `https://joyearn.fatimakiduniya362.workers.dev${path.startsWith('/') ? path : `/${path}`}`,
    ])
  );

  for (const url of candidates) {
    try {
      const resp = await fetch(url, {
        method: options.method || 'GET',
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      });
      const ct = resp.headers.get('content-type') || '';
      if (!ct.includes('application/json')) {
        continue;
      }
      const data = await resp.json();
      if (!resp.ok) {
        return {
          ok: false,
          status: resp.status,
          data: data as T,
          error: (data as any)?.error || `Request failed (${resp.status})`,
        };
      }
      return { ok: true, status: resp.status, data: data as T };
    } catch {
      // Try fallback base
    }
  }

  return {
    ok: false,
    status: 503,
    data: null,
    error: 'Unable to reach JoyEarn verification server right now.',
  };
}

export async function fetchMarketplaceTasks(country = 'ALL'): Promise<{
  campaigns: MarketplaceTaskCampaign[];
  submissions: UserTaskSubmissionRecord[];
  error?: string;
}> {
  const encoded = encodeURIComponent(country || 'ALL');
  const res = await apiRequest<{
    tasks?: MarketplaceTaskCampaign[];
    campaigns?: MarketplaceTaskCampaign[];
    submissions?: UserTaskSubmissionRecord[];
  }>(`/api/v1/tasks/marketplace?country=${encoded}`);
  if (!res.ok || !res.data) {
    return { campaigns: [], submissions: [], error: res.error };
  }
  return {
    campaigns: res.data.tasks || res.data.campaigns || [],
    submissions: res.data.submissions || [],
  };
}

export async function startMarketplaceTask(
  taskId: string,
  country = 'ALL'
): Promise<{ ok: boolean; submission?: UserTaskSubmissionRecord; error?: string }> {
  const res = await apiRequest<{ submission?: UserTaskSubmissionRecord }>(
    `/api/v1/tasks/marketplace/${encodeURIComponent(taskId)}/start`,
    { method: 'POST', body: { country }, requireAuth: true }
  );
  return {
    ok: res.ok,
    submission: res.data?.submission,
    error: res.error,
  };
}

export async function submitMarketplaceTask(
  taskId: string,
  payload: { proofText?: string; proofNote?: string; country?: string; termsAccepted: boolean }
): Promise<{ ok: boolean; submission?: UserTaskSubmissionRecord; error?: string }> {
  const res = await apiRequest<{ submission?: UserTaskSubmissionRecord }>(
    `/api/v1/tasks/marketplace/${encodeURIComponent(taskId)}/submit`,
    {
      method: 'POST',
      body: {
        proofNote: payload.proofNote ?? payload.proofText ?? '',
        country: payload.country,
        termsAccepted: payload.termsAccepted,
      },
      requireAuth: true,
    }
  );
  return {
    ok: res.ok,
    submission: res.data?.submission,
    error: res.error,
  };
}

export async function fetchOwnerTaskOverview(): Promise<{
  ok: boolean;
  stats?: OwnerTaskMarketplaceStats;
  campaigns: MarketplaceTaskCampaign[];
  submissions: UserTaskSubmissionRecord[];
  fraudAlerts: TaskFraudAlertRecord[];
  auditLogs: TaskAuditLogEntry[];
  error?: string;
}> {
  const res = await apiRequest<{
    stats: OwnerTaskMarketplaceStats;
    campaigns: MarketplaceTaskCampaign[];
    submissions: UserTaskSubmissionRecord[];
    fraudAlerts: TaskFraudAlertRecord[];
    auditLogs: TaskAuditLogEntry[];
  }>('/api/v1/tasks/owner/overview', { requireAuth: true });
  return {
    ok: res.ok,
    stats: res.data?.stats,
    campaigns: res.data?.campaigns || [],
    submissions: res.data?.submissions || [],
    fraudAlerts: res.data?.fraudAlerts || [],
    auditLogs: res.data?.auditLogs || [],
    error: res.error,
  };
}

export async function createOwnerTaskCampaign(payload: {
  advertiserName: string;
  title: string;
  description: string;
  instructions?: string;
  taskType: TaskCampaignType;
  destinationUrl?: string;
  verificationMethod: TaskVerificationMethod;
  rewardJoyPoints: number;
  budgetUsd: number;
  maxCompletions: number;
  countryEligibility: string[];
  startDate: string;
  endDate: string;
  paymentStatus: 'unpaid' | 'invoice_pending' | 'manually_verified';
  invoicePaidUsd?: number;
}): Promise<{ ok: boolean; campaign?: MarketplaceTaskCampaign; error?: string }> {
  const res = await apiRequest<{ campaign?: MarketplaceTaskCampaign }>(
    '/api/v1/tasks/owner/campaigns',
    { method: 'POST', body: payload, requireAuth: true }
  );
  return { ok: res.ok, campaign: res.data?.campaign, error: res.error };
}

export async function updateOwnerTaskCampaign(
  campaignId: string,
  updates: {
    status?: TaskCampaignStatus;
    paymentStatus?: 'unpaid' | 'invoice_pending' | 'manually_verified';
    invoicePaidUsd?: number;
  }
): Promise<{ ok: boolean; campaign?: MarketplaceTaskCampaign; error?: string }> {
  const res = await apiRequest<{ campaign?: MarketplaceTaskCampaign }>(
    `/api/v1/tasks/owner/campaigns/${encodeURIComponent(campaignId)}`,
    { method: 'PATCH', body: updates, requireAuth: true }
  );
  return { ok: res.ok, campaign: res.data?.campaign, error: res.error };
}

export async function reviewOwnerTaskSubmission(
  submissionId: string,
  decision: 'approve' | 'reject',
  reason?: string
): Promise<{ ok: boolean; submission?: UserTaskSubmissionRecord; error?: string }> {
  const res = await apiRequest<{ submission?: UserTaskSubmissionRecord }>(
    `/api/v1/tasks/owner/submissions/${encodeURIComponent(submissionId)}`,
    { method: 'PATCH', body: { decision, reason }, requireAuth: true }
  );
  return { ok: res.ok, submission: res.data?.submission, error: res.error };
}

export async function fetchOwnerDeletionRequests(): Promise<{
  ok: boolean;
  requests: WebAccountDeletionRequest[];
  error?: string;
}> {
  const res = await apiRequest<{ requests?: WebAccountDeletionRequest[] }>(
    '/api/v1/account/delete-requests',
    { requireAuth: true }
  );
  return { ok: res.ok, requests: res.data?.requests || [], error: res.error };
}

export async function updateOwnerDeletionRequest(
  requestId: string,
  status: AccountDeletionRequestStatus,
  resolutionNote?: string
): Promise<{ ok: boolean; request?: WebAccountDeletionRequest; error?: string }> {
  const res = await apiRequest<{ request?: WebAccountDeletionRequest }>(
    `/api/v1/account/delete-requests/${encodeURIComponent(requestId)}`,
    { method: 'PATCH', body: { status, resolutionNote }, requireAuth: true }
  );
  return { ok: res.ok, request: res.data?.request, error: res.error };
}

export async function executeServerAccountErasure(): Promise<{
  ok: boolean;
  error?: string;
}> {
  const res = await apiRequest<{ deleted?: boolean }>('/api/v1/account', {
    method: 'DELETE',
    requireAuth: true,
  });
  return { ok: res.ok, error: res.error };
}

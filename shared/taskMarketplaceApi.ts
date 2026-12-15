import { containsProhibitedAdContent, validateSponsorDestinationUrl } from './adPlatformValidation';
import type {
  MarketplaceTaskCampaign,
  OwnerTaskMarketplaceStats,
  TaskAuditLogEntry,
  TaskCampaignStatus,
  TaskCampaignType,
  TaskFraudAlertRecord,
  TaskMarketplaceState,
  TaskVerificationMethod,
  UserTaskSubmissionRecord,
} from './taskMarketplaceTypes';

const OWNER_EMAIL = 'joyearnlearner@gmail.com';
const MAX_ACTIONS_PER_MINUTE = 8;

export interface TaskMarketplaceAdapter {
  readState(): Promise<TaskMarketplaceState>;
  writeState(state: TaskMarketplaceState): Promise<void>;
}

export function createInitialTaskMarketplaceState(): TaskMarketplaceState {
  return {
    campaigns: [],
    submissions: [],
    processedCallbackKeys: [],
    rateLogByUid: {},
    fraudAlerts: [],
    auditLogs: [],
  };
}

function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function appendAudit(
  state: TaskMarketplaceState,
  actor: string,
  action: string,
  targetType: TaskAuditLogEntry['targetType'],
  targetId: string,
  summary: string
) {
  state.auditLogs = [
    {
      id: makeId('taud'),
      actor,
      action,
      targetType,
      targetId,
      summary,
      createdAt: new Date().toISOString(),
    },
    ...(state.auditLogs || []),
  ].slice(0, 500);
}

function appendFraudAlert(
  state: TaskMarketplaceState,
  severity: TaskFraudAlertRecord['severity'],
  reason: string,
  uid?: string,
  taskId?: string
) {
  state.fraudAlerts = [
    {
      id: makeId('tfrd'),
      uid,
      taskId,
      severity,
      reason,
      createdAt: new Date().toISOString(),
    },
    ...(state.fraudAlerts || []),
  ].slice(0, 300);
}

export function resolveTaskEffectiveStatus(
  campaign: MarketplaceTaskCampaign,
  today: string = getTodayDateKey()
): TaskCampaignStatus {
  if (campaign.status === 'paused' || campaign.status === 'suspended') {
    return campaign.status;
  }
  if (campaign.endDate && campaign.endDate < today) {
    return 'expired';
  }
  if (
    campaign.completedCount >= campaign.maxCompletions ||
    campaign.spentUsd + campaign.costPerCompletionUsd > campaign.budgetUsd + 0.0001
  ) {
    return 'exhausted';
  }
  return 'active';
}

export function isCountryEligibleForTask(
  campaign: MarketplaceTaskCampaign,
  countryCode: string
): boolean {
  const normalized = (countryCode || 'ALL').trim().toUpperCase();
  const list = (campaign.countryEligibility || ['ALL']).map((c) => c.trim().toUpperCase());
  if (list.length === 0 || list.includes('ALL')) return true;
  if (normalized === 'ALL') return true;
  return list.includes(normalized);
}

function checkUserTaskRateLimit(state: TaskMarketplaceState, uid: string): { allowed: boolean } {
  const now = Date.now();
  const cutoff = now - 60_000;
  const recent = (state.rateLogByUid?.[uid] || []).filter((ts) => Date.parse(ts) >= cutoff);
  if (recent.length >= MAX_ACTIONS_PER_MINUTE) {
    return { allowed: false };
  }
  recent.push(new Date(now).toISOString());
  state.rateLogByUid = { ...(state.rateLogByUid || {}), [uid]: recent };
  return { allowed: true };
}

function constantTimeEqualHex(a: string, b: string): boolean {
  const normA = a.trim().toLowerCase();
  const normB = b.trim().toLowerCase();
  if (!normA || normA.length !== normB.length) return false;
  let diff = 0;
  for (let i = 0; i < normA.length; i += 1) {
    diff |= normA.charCodeAt(i) ^ normB.charCodeAt(i);
  }
  return diff === 0;
}

export async function computeHmacSha256Hex(secret: string, message: string): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error('Web Crypto SubtleCrypto unavailable for HMAC verification.');
  }
  const enc = new TextEncoder();
  const key = await subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await subtle.sign('HMAC', key, enc.encode(message));
  return Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function buildTaskCallbackCanonicalString(params: {
  taskId: string;
  uid: string;
  idempotencyKey: string;
  status: string;
  externalTxId?: string;
}): string {
  return [
    params.taskId.trim(),
    params.uid.trim(),
    params.idempotencyKey.trim(),
    params.status.trim().toLowerCase(),
    (params.externalTxId || '').trim(),
  ].join('|');
}

export function computeOwnerTaskStats(state: TaskMarketplaceState): OwnerTaskMarketplaceStats {
  const today = getTodayDateKey();
  const campaigns = state.campaigns || [];
  const submissions = state.submissions || [];
  let activeCampaigns = 0;
  let exhaustedOrSuspendedCampaigns = 0;
  let budgetCommittedUsd = 0;
  let budgetSpentUsd = 0;
  let collectedTaskCashUsd = 0;
  let unpaidTaskInvoicesUsd = 0;

  for (const c of campaigns) {
    const eff = resolveTaskEffectiveStatus(c, today);
    if (eff === 'active') activeCampaigns += 1;
    if (eff === 'exhausted' || eff === 'suspended') exhaustedOrSuspendedCampaigns += 1;
    budgetCommittedUsd += Math.max(0, c.budgetUsd || 0);
    budgetSpentUsd += Math.max(0, c.spentUsd || 0);
    if (c.paymentStatus === 'manually_verified') {
      collectedTaskCashUsd += Math.max(0, c.invoicePaidUsd ?? c.budgetUsd ?? 0);
    } else {
      unpaidTaskInvoicesUsd += Math.max(0, c.budgetUsd || 0);
    }
  }

  return {
    totalCampaigns: campaigns.length,
    activeCampaigns,
    exhaustedOrSuspendedCampaigns,
    verifiedCompletions: submissions.filter(
      (s) => s.state === 'APPROVED' || s.state === 'REWARD_CREDITED'
    ).length,
    pendingVerifications: submissions.filter(
      (s) => s.state === 'SUBMITTED' || s.state === 'PENDING_VERIFICATION'
    ).length,
    budgetCommittedUsd: Number(budgetCommittedUsd.toFixed(2)),
    budgetSpentUsd: Number(budgetSpentUsd.toFixed(2)),
    collectedTaskCashUsd: Number(collectedTaskCashUsd.toFixed(2)),
    unpaidTaskInvoicesUsd: Number(unpaidTaskInvoicesUsd.toFixed(2)),
    fraudAlertsCount: (state.fraudAlerts || []).length,
  };
}

function finalizeCampaignCompletion(campaign: MarketplaceTaskCampaign, today: string): MarketplaceTaskCampaign {
  const nextCount = (campaign.completedCount || 0) + 1;
  const nextSpent = Number(((campaign.spentUsd || 0) + (campaign.costPerCompletionUsd || 0)).toFixed(2));
  const updated: MarketplaceTaskCampaign = {
    ...campaign,
    completedCount: nextCount,
    spentUsd: nextSpent,
    updatedAt: new Date().toISOString(),
  };
  if (
    nextCount >= updated.maxCompletions ||
    nextSpent + (updated.costPerCompletionUsd || 0) > updated.budgetUsd + 0.0001
  ) {
    updated.status = 'exhausted';
  } else {
    updated.status = resolveTaskEffectiveStatus(updated, today);
  }
  return updated;
}

export async function dispatchTaskMarketplaceApi(params: {
  pathname: string;
  method: string;
  query?: Record<string, string | undefined>;
  body: any;
  caller: { uid: string; email: string | null; emailVerified?: boolean } | null;
  adapter: TaskMarketplaceAdapter;
  callbackHmacSecret?: string;
}): Promise<{ status: number; body: any } | null> {
  const { pathname, method, query = {}, body, caller, adapter, callbackHmacSecret } = params;
  const upperMethod = method.toUpperCase();
  const today = getTodayDateKey();
  const isOwner = Boolean(
    caller?.emailVerified !== false &&
      caller?.email &&
      caller.email.trim().toLowerCase() === OWNER_EMAIL
  );

  // 1. Public / Authenticated: List eligible active tasks (plus caller's submission states if signed in)
  if (pathname === '/api/v1/tasks/marketplace' && upperMethod === 'GET') {
    const country = String(query.country || 'ALL').trim().toUpperCase();
    const state = await adapter.readState();
    const campaigns = (state.campaigns || [])
      .map((c) => ({ ...c, status: resolveTaskEffectiveStatus(c, today) }))
      .filter((c) => {
        if (c.status !== 'active') return false;
        if (c.startDate && c.startDate > today) return false;
        if (c.endDate && c.endDate < today) return false;
        return isCountryEligibleForTask(c, country);
      });

    const userSubmissions = caller
      ? (state.submissions || []).filter((s) => s.uid === caller.uid)
      : [];

    return {
      status: 200,
      body: {
        tasks: campaigns,
        campaigns,
        submissions: userSubmissions,
      },
    };
  }

  // 2. Authenticated: Start a task (AVAILABLE -> STARTED)
  const startMatch = pathname.match(/^\/api\/v1\/tasks\/marketplace\/([^/]+)\/start$/);
  if (startMatch && upperMethod === 'POST') {
    if (!caller) return { status: 401, body: { error: 'Sign in required to start sponsored tasks.' } };
    const taskId = decodeURIComponent(startMatch[1]);
    const country = String(body?.country || 'ALL').trim().toUpperCase().slice(0, 8);
    const state = await adapter.readState();

    const rate = checkUserTaskRateLimit(state, caller.uid);
    if (!rate.allowed) {
      appendFraudAlert(state, 'medium', 'Rate limit exceeded on task start', caller.uid, taskId);
      await adapter.writeState(state);
      return { status: 429, body: { error: 'Too many task attempts. Please wait a minute.' } };
    }

    const campaign = (state.campaigns || []).find((c) => c.id === taskId);
    if (!campaign) return { status: 404, body: { error: 'Task campaign not found.' } };
    const effStatus = resolveTaskEffectiveStatus(campaign, today);
    if (effStatus !== 'active' || (campaign.startDate && campaign.startDate > today)) {
      return { status: 409, body: { error: `Task campaign is currently ${effStatus}.` } };
    }
    if (!isCountryEligibleForTask(campaign, country)) {
      return { status: 403, body: { error: 'This task is not available in your selected country.' } };
    }

    const existing = (state.submissions || []).find(
      (s) => s.taskId === taskId && s.uid === caller.uid
    );
    if (existing) {
      if (existing.state === 'APPROVED' || existing.state === 'REWARD_CREDITED') {
        appendFraudAlert(state, 'low', 'Duplicate completion attempt blocked', caller.uid, taskId);
        await adapter.writeState(state);
        return { status: 409, body: { error: 'You have already completed this task.' } };
      }
      return { status: 200, body: { ok: true, submission: existing } };
    }

    const now = new Date().toISOString();
    const submission: UserTaskSubmissionRecord = {
      id: makeId('tsub'),
      taskId,
      uid: caller.uid,
      userEmail: caller.email || undefined,
      country,
      state: 'STARTED',
      rewardJoyPoints: campaign.rewardJoyPoints,
      startedAt: now,
      updatedAt: now,
    };
    state.submissions = [submission, ...(state.submissions || [])];
    await adapter.writeState(state);
    return { status: 201, body: { ok: true, submission } };
  }

  // 3. Authenticated: Submit task proof / completion claim (STARTED -> PENDING_VERIFICATION)
  const submitMatch = pathname.match(/^\/api\/v1\/tasks\/marketplace\/([^/]+)\/submit$/);
  if (submitMatch && upperMethod === 'POST') {
    if (!caller) return { status: 401, body: { error: 'Sign in required to submit task completions.' } };
    const taskId = decodeURIComponent(submitMatch[1]);
    if (!body?.termsAccepted) {
      return {
        status: 400,
        body: { error: 'You must accept JoyEarn Task & Community Guidelines before submitting.' },
      };
    }

    const state = await adapter.readState();
    const rate = checkUserTaskRateLimit(state, caller.uid);
    if (!rate.allowed) {
      appendFraudAlert(state, 'medium', 'Rate limit exceeded on task submit', caller.uid, taskId);
      await adapter.writeState(state);
      return { status: 429, body: { error: 'Too many task submissions. Please slow down.' } };
    }

    const campaignIdx = (state.campaigns || []).findIndex((c) => c.id === taskId);
    if (campaignIdx < 0) return { status: 404, body: { error: 'Task campaign not found.' } };
    const campaign = state.campaigns[campaignIdx];
    const effStatus = resolveTaskEffectiveStatus(campaign, today);
    if (effStatus !== 'active') {
      return { status: 409, body: { error: `Task campaign is ${effStatus} and no longer accepts submissions.` } };
    }

    const proofNote = typeof body?.proofNote === 'string' ? body.proofNote.trim().slice(0, 400) : '';
    const safety = containsProhibitedAdContent(proofNote);
    if (safety.blocked) {
      appendFraudAlert(state, 'high', `Unsafe submission content blocked (${safety.matchedKeyword})`, caller.uid, taskId);
      await adapter.writeState(state);
      return { status: 400, body: { error: 'Submission contains prohibited terms.' } };
    }

    const subIdx = (state.submissions || []).findIndex(
      (s) => s.taskId === taskId && s.uid === caller.uid
    );
    const now = new Date().toISOString();

    if (subIdx >= 0) {
      const cur = state.submissions[subIdx];
      if (cur.state === 'APPROVED' || cur.state === 'REWARD_CREDITED') {
        appendFraudAlert(state, 'medium', 'Duplicate task submission blocked', caller.uid, taskId);
        await adapter.writeState(state);
        return { status: 409, body: { error: 'Duplicate completion blocked: task already credited.' } };
      }
      if (cur.state === 'SUBMITTED' || cur.state === 'PENDING_VERIFICATION') {
        return { status: 200, body: { ok: true, duplicate: true, submission: cur } };
      }
      state.submissions[subIdx] = {
        ...cur,
        state: 'PENDING_VERIFICATION',
        proofNote: proofNote || cur.proofNote,
        submittedAt: now,
        updatedAt: now,
      };
      await adapter.writeState(state);
      return { status: 200, body: { ok: true, submission: state.submissions[subIdx] } };
    }

    const submission: UserTaskSubmissionRecord = {
      id: makeId('tsub'),
      taskId,
      uid: caller.uid,
      userEmail: caller.email || undefined,
      country: String(body?.country || 'ALL').trim().toUpperCase().slice(0, 8),
      state: 'PENDING_VERIFICATION',
      rewardJoyPoints: campaign.rewardJoyPoints,
      proofNote: proofNote || 'Submitted for verification',
      startedAt: now,
      submittedAt: now,
      updatedAt: now,
    };
    state.submissions = [submission, ...(state.submissions || [])];
    await adapter.writeState(state);
    return { status: 201, body: { ok: true, submission } };
  }

  // 4. Signed Provider Callback: POST /api/v1/tasks/callback (HMAC-SHA256 + idempotency dedupe)
  if (pathname === '/api/v1/tasks/callback' && upperMethod === 'POST') {
    if (!callbackHmacSecret || callbackHmacSecret.length < 16) {
      return {
        status: 503,
        body: { error: 'Task callback HMAC secret is not configured on this server.' },
      };
    }
    const taskId = String(body?.taskId || '').trim();
    const uid = String(body?.uid || '').trim();
    const idempotencyKey = String(body?.idempotencyKey || '').trim();
    const statusVal = String(body?.status || 'approved').trim().toLowerCase();
    const externalTxId = typeof body?.externalTxId === 'string' ? body.externalTxId.trim().slice(0, 120) : '';
    const signature = String(body?.signature || '').trim();

    if (!taskId || !uid || !idempotencyKey || !signature) {
      return {
        status: 400,
        body: { error: 'taskId, uid, idempotencyKey, and signature are required.' },
      };
    }

    const canonical = buildTaskCallbackCanonicalString({
      taskId,
      uid,
      idempotencyKey,
      status: statusVal,
      externalTxId,
    });
    const expectedSig = await computeHmacSha256Hex(callbackHmacSecret, canonical);
    if (!constantTimeEqualHex(signature, expectedSig)) {
      const state = await adapter.readState();
      appendFraudAlert(state, 'high', 'Invalid HMAC callback signature rejected', uid, taskId);
      await adapter.writeState(state);
      return { status: 401, body: { error: 'Invalid callback HMAC signature.' } };
    }

    const state = await adapter.readState();
    if ((state.processedCallbackKeys || []).includes(idempotencyKey)) {
      const existing = (state.submissions || []).find(
        (s) => s.taskId === taskId && s.uid === uid
      );
      return {
        status: 200,
        body: { ok: true, duplicate: true, submission: existing || null },
      };
    }

    const cIdx = (state.campaigns || []).findIndex((c) => c.id === taskId);
    if (cIdx < 0) return { status: 404, body: { error: 'Task campaign not found.' } };
    const campaign = state.campaigns[cIdx];
    const effStatus = resolveTaskEffectiveStatus(campaign, today);
    if (effStatus !== 'active') {
      return {
        status: 409,
        body: { error: `Cannot credit callback: campaign is ${effStatus}.` },
      };
    }

    const now = new Date().toISOString();
    const approved = statusVal === 'approved' || statusVal === 'completed';
    const nextState: UserTaskSubmissionRecord['state'] = approved ? 'REWARD_CREDITED' : 'REJECTED';

    let subIdx = (state.submissions || []).findIndex((s) => s.taskId === taskId && s.uid === uid);
    if (subIdx >= 0 && state.submissions[subIdx].state === 'REWARD_CREDITED') {
      return {
        status: 200,
        body: { ok: true, duplicate: true, submission: state.submissions[subIdx] },
      };
    }

    if (subIdx >= 0) {
      state.submissions[subIdx] = {
        ...state.submissions[subIdx],
        state: nextState,
        idempotencyKey,
        externalTxId: externalTxId || state.submissions[subIdx].externalTxId,
        verifiedAt: now,
        creditedAt: approved ? now : undefined,
        rejectionReason: approved ? undefined : String(body?.reason || 'Callback reported rejection').slice(0, 200),
        updatedAt: now,
      };
    } else {
      const created: UserTaskSubmissionRecord = {
        id: makeId('tsub'),
        taskId,
        uid,
        country: 'ALL',
        state: nextState,
        rewardJoyPoints: campaign.rewardJoyPoints,
        idempotencyKey,
        externalTxId: externalTxId || undefined,
        rejectionReason: approved ? undefined : String(body?.reason || 'Callback reported rejection').slice(0, 200),
        startedAt: now,
        submittedAt: now,
        verifiedAt: now,
        creditedAt: approved ? now : undefined,
        updatedAt: now,
      };
      state.submissions = [created, ...(state.submissions || [])];
      subIdx = 0;
    }

    state.processedCallbackKeys = [idempotencyKey, ...(state.processedCallbackKeys || [])].slice(0, 2000);
    if (approved) {
      state.campaigns[cIdx] = finalizeCampaignCompletion(campaign, today);
    }
    appendAudit(
      state,
      'callback_verifier',
      approved ? 'callback_reward_credited' : 'callback_rejected',
      'callback',
      taskId,
      `Verified HMAC callback for ${uid} on ${taskId} (${nextState})`
    );
    await adapter.writeState(state);

    return {
      status: 200,
      body: {
        ok: true,
        duplicate: false,
        submission: state.submissions[subIdx],
        campaign: state.campaigns[cIdx],
        creditedJoyPoints: approved ? campaign.rewardJoyPoints : 0,
      },
    };
  }

  // Owner routes
  if (pathname.startsWith('/api/v1/tasks/owner')) {
    if (!caller) return { status: 401, body: { error: 'Authentication required.' } };
    if (!isOwner) return { status: 403, body: { error: 'Owner authorization required.' } };

    if (pathname === '/api/v1/tasks/owner/overview' && upperMethod === 'GET') {
      const state = await adapter.readState();
      const campaigns = (state.campaigns || []).map((c) => ({
        ...c,
        status: resolveTaskEffectiveStatus(c, today),
      }));
      return {
        status: 200,
        body: {
          stats: computeOwnerTaskStats(state),
          campaigns,
          submissions: (state.submissions || []).slice(0, 200),
          fraudAlerts: (state.fraudAlerts || []).slice(0, 100),
          auditLogs: (state.auditLogs || []).slice(0, 150),
        },
      };
    }

    if (pathname === '/api/v1/tasks/owner/campaigns' && upperMethod === 'POST') {
      const title = String(body?.title || '').trim().slice(0, 120);
      const advertiserName = String(body?.advertiserName || '').trim().slice(0, 120);
      const description = String(body?.description || '').trim().slice(0, 400);
      const instructions = String(body?.instructions || '').trim().slice(0, 500);
      if (!title || !advertiserName || !description) {
        return { status: 400, body: { error: 'title, advertiserName, and description are required.' } };
      }

      const policy = containsProhibitedAdContent(`${title} ${advertiserName} ${description} ${instructions}`);
      if (policy.blocked) {
        return { status: 400, body: { error: `Task blocked by policy (${policy.matchedKeyword}).` } };
      }

      let destinationUrl: string | undefined;
      if (typeof body?.destinationUrl === 'string' && body.destinationUrl.trim()) {
        const check = validateSponsorDestinationUrl(body.destinationUrl);
        if (!check.valid) return { status: 400, body: { error: check.error } };
        destinationUrl = check.normalizedUrl;
      }

      const validTypes = new Set<TaskCampaignType>([
        'sponsored_action',
        'survey',
        'educational',
        'affiliate_action',
      ]);
      const validVerify = new Set<TaskVerificationMethod>([
        'hmac_callback',
        'survey_callback',
        'owner_manual',
        'education_quiz',
      ]);
      const taskType: TaskCampaignType = validTypes.has(body?.taskType) ? body.taskType : 'sponsored_action';
      const verificationMethod: TaskVerificationMethod = validVerify.has(body?.verificationMethod)
        ? body.verificationMethod
        : 'owner_manual';

      const budgetUsd = Math.max(0, Number(body?.budgetUsd) || 0);
      const maxCompletions = Math.max(1, Math.round(Number(body?.maxCompletions) || 50));
      const costPerCompletionUsd = Math.max(
        0,
        Number(body?.costPerCompletionUsd) || (budgetUsd > 0 ? Number((budgetUsd / maxCompletions).toFixed(4)) : 0)
      );
      const rewardJoyPoints = Math.max(1, Math.min(1000, Math.round(Number(body?.rewardJoyPoints) || 25)));
      const now = new Date().toISOString();

      const campaign: MarketplaceTaskCampaign = {
        id:
          typeof body?.id === 'string' && /^[a-zA-Z0-9_-]{4,80}$/.test(body.id)
            ? body.id
            : makeId('tcmp'),
        advertiserName,
        title,
        titleUr: typeof body?.titleUr === 'string' ? body.titleUr.trim().slice(0, 140) : undefined,
        taskType,
        description,
        instructions: instructions || description,
        countryEligibility:
          Array.isArray(body?.countryEligibility) && body.countryEligibility.length > 0
            ? body.countryEligibility.map((c: unknown) => String(c).trim().toUpperCase().slice(0, 8))
            : ['ALL'],
        startDate:
          typeof body?.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.startDate)
            ? body.startDate
            : today,
        endDate:
          typeof body?.endDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.endDate)
            ? body.endDate
            : '2026-12-31',
        budgetUsd: Number(budgetUsd.toFixed(2)),
        costPerCompletionUsd: Number(costPerCompletionUsd.toFixed(4)),
        spentUsd: 0,
        maxCompletions,
        completedCount: 0,
        verificationMethod,
        rewardJoyPoints,
        destinationUrl,
        invoicePaidUsd: Math.max(0, Number(body?.invoicePaidUsd) || 0),
        paymentStatus:
          body?.paymentStatus === 'manually_verified'
            ? 'manually_verified'
            : body?.paymentStatus === 'invoice_pending'
            ? 'invoice_pending'
            : 'unpaid',
        status: body?.status === 'paused' ? 'paused' : 'active',
        createdBy: caller.email!,
        createdAt: now,
        updatedAt: now,
      };
      campaign.status = resolveTaskEffectiveStatus(campaign, today);

      const state = await adapter.readState();
      state.campaigns = [campaign, ...(state.campaigns || []).filter((c) => c.id !== campaign.id)];
      appendAudit(
        state,
        caller.email!,
        'task_campaign_created',
        'campaign',
        campaign.id,
        `Created ${campaign.taskType} task "${campaign.title}" (${campaign.rewardJoyPoints} JoyPoints)`
      );
      await adapter.writeState(state);
      return { status: 201, body: { ok: true, campaign } };
    }

    const cmpPatch = pathname.match(/^\/api\/v1\/tasks\/owner\/campaigns\/([^/]+)$/);
    if (cmpPatch && upperMethod === 'PATCH') {
      const campaignId = decodeURIComponent(cmpPatch[1]);
      const state = await adapter.readState();
      const idx = (state.campaigns || []).findIndex((c) => c.id === campaignId);
      if (idx < 0) return { status: 404, body: { error: 'Task campaign not found.' } };
      const validStatuses = new Set<TaskCampaignStatus>([
        'active',
        'paused',
        'exhausted',
        'expired',
        'suspended',
      ]);
      const nextStatus: TaskCampaignStatus = validStatuses.has(body?.status)
        ? body.status
        : state.campaigns[idx].status;
      state.campaigns[idx] = {
        ...state.campaigns[idx],
        status: nextStatus,
        ...(body?.paymentStatus === 'manually_verified' ||
        body?.paymentStatus === 'invoice_pending' ||
        body?.paymentStatus === 'unpaid'
          ? { paymentStatus: body.paymentStatus }
          : {}),
        ...(typeof body?.invoicePaidUsd === 'number' && Number.isFinite(body.invoicePaidUsd)
          ? { invoicePaidUsd: Math.max(0, Number(body.invoicePaidUsd)) }
          : {}),
        updatedAt: new Date().toISOString(),
      };
      appendAudit(
        state,
        caller.email!,
        `task_campaign_${nextStatus}`,
        'campaign',
        campaignId,
        `Updated task campaign ${campaignId} status to ${nextStatus}`
      );
      await adapter.writeState(state);
      return { status: 200, body: { ok: true, campaign: state.campaigns[idx] } };
    }

    const subReview = pathname.match(/^\/api\/v1\/tasks\/owner\/submissions\/([^/]+)$/);
    if (subReview && upperMethod === 'PATCH') {
      const subId = decodeURIComponent(subReview[1]);
      const decision = body?.decision === 'approve' ? 'approve' : 'reject';
      const state = await adapter.readState();
      const sIdx = (state.submissions || []).findIndex((s) => s.id === subId);
      if (sIdx < 0) return { status: 404, body: { error: 'Task submission not found.' } };
      const sub = state.submissions[sIdx];
      if (sub.state === 'REWARD_CREDITED') {
        return { status: 409, body: { error: 'Submission has already been credited.' } };
      }

      const cIdx = (state.campaigns || []).findIndex((c) => c.id === sub.taskId);
      const now = new Date().toISOString();
      if (decision === 'approve') {
        if (cIdx >= 0) {
          const eff = resolveTaskEffectiveStatus(state.campaigns[cIdx], today);
          if (eff !== 'active') {
            return {
              status: 409,
              body: { error: `Campaign ${sub.taskId} is ${eff} and cannot credit more completions.` },
            };
          }
          state.campaigns[cIdx] = finalizeCampaignCompletion(state.campaigns[cIdx], today);
        }
        state.submissions[sIdx] = {
          ...sub,
          state: 'REWARD_CREDITED',
          verifiedAt: now,
          creditedAt: now,
          reviewedBy: caller.email!,
          updatedAt: now,
        };
      } else {
        state.submissions[sIdx] = {
          ...sub,
          state: 'REJECTED',
          rejectionReason: String(body?.reason || 'Did not meet verification criteria').slice(0, 240),
          verifiedAt: now,
          reviewedBy: caller.email!,
          updatedAt: now,
        };
      }

      appendAudit(
        state,
        caller.email!,
        `submission_${decision}`,
        'submission',
        subId,
        `Owner ${decision}d task submission ${subId} (${sub.uid})`
      );
      await adapter.writeState(state);
      return {
        status: 200,
        body: {
          ok: true,
          submission: state.submissions[sIdx],
          campaign: cIdx >= 0 ? state.campaigns[cIdx] : null,
        },
      };
    }
  }

  return null;
}

/**
 * Shared Domain Types for JoyEarn Genuine Sponsored, Survey & Educational Task Marketplace
 */

export type TaskCampaignType =
  | 'sponsored_action'
  | 'survey'
  | 'educational'
  | 'affiliate_action';

export type TaskVerificationMethod =
  | 'hmac_callback'
  | 'survey_callback'
  | 'owner_manual'
  | 'education_quiz';

export type TaskCampaignStatus =
  | 'active'
  | 'paused'
  | 'exhausted'
  | 'expired'
  | 'suspended';

export type UserTaskSubmissionState =
  | 'AVAILABLE'
  | 'STARTED'
  | 'SUBMITTED'
  | 'PENDING_VERIFICATION'
  | 'APPROVED'
  | 'REJECTED'
  | 'REWARD_CREDITED';

export interface MarketplaceTaskCampaign {
  id: string;
  advertiserName: string;
  title: string;
  titleUr?: string;
  taskType: TaskCampaignType;
  description: string;
  instructions: string;
  countryEligibility: string[]; // e.g., ['ALL'] or ['PK', 'US', 'GB']
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  budgetUsd: number;
  costPerCompletionUsd: number;
  spentUsd: number;
  maxCompletions: number;
  completedCount: number;
  verificationMethod: TaskVerificationMethod;
  rewardJoyPoints: number;
  destinationUrl?: string; // strict https://
  invoicePaidUsd?: number; // only verified sponsor payments collected
  paymentStatus: 'unpaid' | 'invoice_pending' | 'manually_verified';
  status: TaskCampaignStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserTaskSubmissionRecord {
  id: string;
  taskId: string;
  uid: string;
  userEmail?: string;
  country: string;
  state: UserTaskSubmissionState;
  rewardJoyPoints: number;
  proofNote?: string;
  externalTxId?: string;
  idempotencyKey?: string;
  rejectionReason?: string;
  reviewedBy?: string;
  startedAt: string;
  submittedAt?: string;
  verifiedAt?: string;
  creditedAt?: string;
  updatedAt: string;
}

export interface TaskFraudAlertRecord {
  id: string;
  uid?: string;
  taskId?: string;
  reason: string;
  severity: 'low' | 'medium' | 'high';
  createdAt: string;
}

export interface TaskAuditLogEntry {
  id: string;
  actor: string;
  action: string;
  targetType: 'campaign' | 'submission' | 'callback' | 'fraud';
  targetId: string;
  summary: string;
  createdAt: string;
}

export interface TaskMarketplaceState {
  campaigns: MarketplaceTaskCampaign[];
  submissions: UserTaskSubmissionRecord[];
  processedCallbackKeys: string[];
  rateLogByUid: Record<string, string[]>;
  fraudAlerts: TaskFraudAlertRecord[];
  auditLogs: TaskAuditLogEntry[];
}

export interface OwnerTaskMarketplaceStats {
  totalCampaigns: number;
  activeCampaigns: number;
  exhaustedOrSuspendedCampaigns: number;
  verifiedCompletions: number;
  pendingVerifications: number;
  budgetCommittedUsd: number;
  budgetSpentUsd: number;
  collectedTaskCashUsd: number;
  unpaidTaskInvoicesUsd: number;
  fraudAlertsCount: number;
}

/**
 * Persistent User Social, Privacy, Content, Playback, Accessibility, Ad Preferences,
 * and Support/Technical Issue Reporting Service.
 *
 * Syncs across localStorage (instant reactive UX) and Firestore `users/{uid}/app_preferences/social`
 * + `support_tickets/*` + `user_reports/*`. Never decorative — every control is persisted.
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { getFirestoreDB } from './firestoreService';
import { auth } from './googleAuth';
import { isVerifiedOwnerEmail } from '../../shared/adPlatformValidation';
import { SupportTicketRecord, UserSafetyReportRecord } from '../../shared/adPlatformTypes';
import { resetUserRecommendations } from './recommendationService';

function hasFirebaseAuthSession(): boolean {
  return Boolean(auth?.currentUser?.uid);
}

async function withCloudTimeout<T>(promise: Promise<T>, ms = 3000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error('cloud_timeout')), ms)),
  ]);
}

export type ProfileVisibility = 'public' | 'private';
export type AudienceScope = 'everyone' | 'followers' | 'nobody';
export type FollowPolicy = 'everyone' | 'approval_required' | 'nobody';
export type RecommendationMode = 'balanced' | 'educational' | 'comedy' | 'family';
export type FollowingFeedMode = 'recent' | 'recommended';
export type TextSizeMode = 'normal' | 'large' | 'senior';

export interface UserSocialSettings {
  // Privacy
  profileVisibility: ProfileVisibility;
  whoCanFollow: FollowPolicy;
  whoCanComment: AudienceScope;
  whoCanMessage: AudienceScope;
  showProfileInSearch: boolean;
  showActivityStatus: boolean;
  restrictedUids: string[];

  // Content Preferences
  strictSafeMode: boolean;
  hiddenCategories: string[];
  recommendationMode: RecommendationMode;
  followingFeedMode: FollowingFeedMode;
  hiddenKeywords: string[];

  // Video & Playback
  autoplayVideos: boolean;
  startWithSound: boolean;
  wifiOnlyPreload: boolean;
  reducedAnimations: boolean;

  // Accessibility
  textSize: TextSizeMode;
  captionsEnabled: boolean;
  screenReaderLabels: boolean;
  highContrastMode: boolean;

  // Advertising Preferences
  hiddenAdCategories: string[];
  adPersonalizationEnabled: boolean;

  // Account status
  accountStatus: 'active' | 'deactivated';
  deactivatedAt?: string;

  updatedAt: string;
}

const STORAGE_PREFIX = 'joyearn_social_settings_v1_';
const SUPPORT_TICKETS_KEY = 'joyearn_support_tickets_v1';
const USER_REPORTS_KEY = 'joyearn_user_safety_reports_v1';
const SETTINGS_EVENT = 'joyearn_social_settings_changed';

export function getDefaultUserSocialSettings(): UserSocialSettings {
  return {
    profileVisibility: 'public',
    whoCanFollow: 'everyone',
    whoCanComment: 'everyone',
    whoCanMessage: 'followers',
    showProfileInSearch: true,
    showActivityStatus: true,
    restrictedUids: [],
    strictSafeMode: true,
    hiddenCategories: [],
    recommendationMode: 'balanced',
    followingFeedMode: 'recent',
    hiddenKeywords: [],
    autoplayVideos: true,
    startWithSound: true,
    wifiOnlyPreload: false,
    reducedAnimations: false,
    textSize: 'normal',
    captionsEnabled: false,
    screenReaderLabels: true,
    highContrastMode: false,
    hiddenAdCategories: [],
    adPersonalizationEnabled: true,
    accountStatus: 'active',
    updatedAt: new Date(0).toISOString(),
  };
}

function normalizeSettings(raw: Partial<UserSocialSettings> | null | undefined): UserSocialSettings {
  const def = getDefaultUserSocialSettings();
  if (!raw || typeof raw !== 'object') return def;
  return {
    profileVisibility: raw.profileVisibility === 'private' ? 'private' : 'public',
    whoCanFollow:
      raw.whoCanFollow === 'approval_required' || raw.whoCanFollow === 'nobody'
        ? raw.whoCanFollow
        : 'everyone',
    whoCanComment:
      raw.whoCanComment === 'followers' || raw.whoCanComment === 'nobody'
        ? raw.whoCanComment
        : 'everyone',
    whoCanMessage:
      raw.whoCanMessage === 'everyone' || raw.whoCanMessage === 'nobody'
        ? raw.whoCanMessage
        : 'followers',
    showProfileInSearch: typeof raw.showProfileInSearch === 'boolean' ? raw.showProfileInSearch : true,
    showActivityStatus: typeof raw.showActivityStatus === 'boolean' ? raw.showActivityStatus : true,
    restrictedUids: Array.isArray(raw.restrictedUids)
      ? Array.from(new Set(raw.restrictedUids.filter((x): x is string => typeof x === 'string' && x.length > 0)))
      : [],
    strictSafeMode: typeof raw.strictSafeMode === 'boolean' ? raw.strictSafeMode : true,
    hiddenCategories: Array.isArray(raw.hiddenCategories)
      ? Array.from(new Set(raw.hiddenCategories.filter((x): x is string => typeof x === 'string' && x.length > 0)))
      : [],
    recommendationMode:
      raw.recommendationMode === 'educational' ||
      raw.recommendationMode === 'comedy' ||
      raw.recommendationMode === 'family'
        ? raw.recommendationMode
        : 'balanced',
    followingFeedMode: raw.followingFeedMode === 'recommended' ? 'recommended' : 'recent',
    hiddenKeywords: Array.isArray(raw.hiddenKeywords)
      ? Array.from(
          new Set(
            raw.hiddenKeywords
              .filter((x): x is string => typeof x === 'string')
              .map((k) => k.trim().toLowerCase())
              .filter((k) => k.length >= 2)
          )
        ).slice(0, 40)
      : [],
    autoplayVideos: typeof raw.autoplayVideos === 'boolean' ? raw.autoplayVideos : true,
    startWithSound: typeof raw.startWithSound === 'boolean' ? raw.startWithSound : true,
    wifiOnlyPreload: typeof raw.wifiOnlyPreload === 'boolean' ? raw.wifiOnlyPreload : false,
    reducedAnimations: typeof raw.reducedAnimations === 'boolean' ? raw.reducedAnimations : false,
    textSize:
      raw.textSize === 'large' || raw.textSize === 'senior' ? raw.textSize : 'normal',
    captionsEnabled: typeof raw.captionsEnabled === 'boolean' ? raw.captionsEnabled : false,
    screenReaderLabels: typeof raw.screenReaderLabels === 'boolean' ? raw.screenReaderLabels : true,
    highContrastMode: typeof raw.highContrastMode === 'boolean' ? raw.highContrastMode : false,
    hiddenAdCategories: Array.isArray(raw.hiddenAdCategories)
      ? Array.from(new Set(raw.hiddenAdCategories.filter((x): x is string => typeof x === 'string' && x.length > 0)))
      : [],
    adPersonalizationEnabled:
      typeof raw.adPersonalizationEnabled === 'boolean' ? raw.adPersonalizationEnabled : true,
    accountStatus: raw.accountStatus === 'deactivated' ? 'deactivated' : 'active',
    deactivatedAt: typeof raw.deactivatedAt === 'string' ? raw.deactivatedAt : undefined,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : def.updatedAt,
  };
}

export function applyAccessibilityPreferencesToDocument(settings: UserSocialSettings): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.textSize = settings.textSize;
  root.dataset.highContrast = settings.highContrastMode ? 'true' : 'false';
  root.dataset.reducedMotion = settings.reducedAnimations ? 'true' : 'false';
  if (settings.highContrastMode) {
    root.classList.add('joyearn-high-contrast');
  } else {
    root.classList.remove('joyearn-high-contrast');
  }
  if (settings.textSize === 'large') {
    root.style.fontSize = '17px';
  } else if (settings.textSize === 'senior') {
    root.style.fontSize = '19px';
  } else {
    root.style.fontSize = '';
  }
}

export function getLocalUserSocialSettings(uid?: string | null): UserSocialSettings {
  if (typeof window === 'undefined') return getDefaultUserSocialSettings();
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${uid || 'guest'}`);
    if (raw) return normalizeSettings(JSON.parse(raw));
  } catch {}
  return getDefaultUserSocialSettings();
}

function writeLocalSettings(uid: string | null | undefined, settings: UserSocialSettings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${uid || 'guest'}`, JSON.stringify(settings));
    applyAccessibilityPreferencesToDocument(settings);
    window.dispatchEvent(new CustomEvent(SETTINGS_EVENT, { detail: { uid: uid || 'guest', settings } }));
  } catch {}
}

export function subscribeUserSocialSettings(
  callback: (settings: UserSocialSettings) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => {
    const detail = (e as CustomEvent).detail;
    if (detail?.settings) {
      callback(normalizeSettings(detail.settings));
    }
  };
  window.addEventListener(SETTINGS_EVENT, handler);
  return () => window.removeEventListener(SETTINGS_EVENT, handler);
}

export async function loadUserSocialSettings(
  uid?: string | null
): Promise<{ settings: UserSocialSettings; syncedWithCloud: boolean }> {
  const local = getLocalUserSocialSettings(uid);
  applyAccessibilityPreferencesToDocument(local);
  if (!uid || uid === 'guest' || uid === 'local' || !hasFirebaseAuthSession()) {
    return { settings: local, syncedWithCloud: false };
  }
  const db = getFirestoreDB();
  if (!db) return { settings: local, syncedWithCloud: false };
  try {
    const snap = await withCloudTimeout(getDoc(doc(db, 'users', uid, 'app_preferences', 'social')));
    if (!snap.exists()) {
      return { settings: local, syncedWithCloud: true };
    }
    const cloud = normalizeSettings(snap.data() as Partial<UserSocialSettings>);
    const cloudTime = Date.parse(cloud.updatedAt) || 0;
    const localTime = Date.parse(local.updatedAt) || 0;
    if (cloudTime >= localTime) {
      writeLocalSettings(uid, cloud);
      return { settings: cloud, syncedWithCloud: true };
    }
    await withCloudTimeout(
      setDoc(doc(db, 'users', uid, 'app_preferences', 'social'), { ...local, uid }, { merge: true })
    );
    return { settings: local, syncedWithCloud: true };
  } catch {
    return { settings: local, syncedWithCloud: false };
  }
}

export async function saveUserSocialSettings(
  uid: string | null | undefined,
  patch: Partial<UserSocialSettings>
): Promise<{ settings: UserSocialSettings; syncedWithCloud: boolean }> {
  const current = getLocalUserSocialSettings(uid);
  const next = normalizeSettings({
    ...current,
    ...patch,
    updatedAt: new Date().toISOString(),
  });
  writeLocalSettings(uid, next);

  if (!uid || uid === 'guest' || uid === 'local' || !hasFirebaseAuthSession()) {
    return { settings: next, syncedWithCloud: false };
  }
  const db = getFirestoreDB();
  if (!db) return { settings: next, syncedWithCloud: false };
  try {
    await withCloudTimeout(
      setDoc(doc(db, 'users', uid, 'app_preferences', 'social'), { ...next, uid }, { merge: true })
    );
    return { settings: next, syncedWithCloud: true };
  } catch {
    return { settings: next, syncedWithCloud: false };
  }
}

export async function resetUserRecommendationPreferences(uid?: string | null): Promise<UserSocialSettings> {
  resetUserRecommendations(uid || 'guest');
  const { settings } = await saveUserSocialSettings(uid, {
    hiddenCategories: [],
    hiddenKeywords: [],
    recommendationMode: 'balanced',
    followingFeedMode: 'recent',
  });
  return settings;
}

export async function toggleRestrictUser(
  uid: string | null | undefined,
  targetUid: string,
  restrict: boolean
): Promise<string[]> {
  const cur = getLocalUserSocialSettings(uid);
  const set = new Set(cur.restrictedUids);
  if (restrict) set.add(targetUid);
  else set.delete(targetUid);
  const list = Array.from(set);
  await saveUserSocialSettings(uid, { restrictedUids: list });
  return list;
}

export async function submitSupportTicket(params: {
  uid: string;
  userEmail?: string;
  userName?: string;
  category: SupportTicketRecord['category'];
  subject: string;
  description: string;
  appVersion?: string;
}): Promise<{ ok: boolean; ticket?: SupportTicketRecord; error?: string }> {
  const subject = params.subject.trim().slice(0, 140);
  const description = params.description.trim().slice(0, 1200);
  if (subject.length < 3 || description.length < 10) {
    return { ok: false, error: 'Please enter a subject and clear description (min 10 characters).' };
  }
  const now = new Date().toISOString();
  const ticket: SupportTicketRecord = {
    id: `tkt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    uid: params.uid || 'guest',
    userEmail: params.userEmail,
    userName: params.userName,
    category: params.category,
    subject,
    description,
    appVersion: params.appVersion,
    deviceInfo: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 120) : 'Web',
    status: 'open',
    createdAt: now,
    updatedAt: now,
  };

  if (typeof window !== 'undefined') {
    try {
      const existing: SupportTicketRecord[] = JSON.parse(localStorage.getItem(SUPPORT_TICKETS_KEY) || '[]');
      localStorage.setItem(SUPPORT_TICKETS_KEY, JSON.stringify([ticket, ...existing].slice(0, 100)));
    } catch {}
  }

  const db = getFirestoreDB();
  if (db && params.uid && params.uid !== 'guest' && hasFirebaseAuthSession()) {
    try {
      await withCloudTimeout(setDoc(doc(db, 'support_tickets', ticket.id), ticket));
    } catch {}
  }

  return { ok: true, ticket };
}

export async function fetchOwnerSupportTickets(
  ownerEmail?: string | null
): Promise<SupportTicketRecord[]> {
  if (!isVerifiedOwnerEmail(ownerEmail, true)) return [];
  const byId = new Map<string, SupportTicketRecord>();

  const db = getFirestoreDB();
  if (db && hasFirebaseAuthSession()) {
    try {
      const snap = await withCloudTimeout(getDocs(collection(db, 'support_tickets')));
      snap.forEach((d) => {
        const t = d.data() as SupportTicketRecord;
        if (t?.id) byId.set(t.id, t);
      });
    } catch {}
  }

  if (typeof window !== 'undefined') {
    try {
      const local: SupportTicketRecord[] = JSON.parse(localStorage.getItem(SUPPORT_TICKETS_KEY) || '[]');
      for (const t of local) {
        if (t?.id && !byId.has(t.id)) byId.set(t.id, t);
      }
    } catch {}
  }

  return Array.from(byId.values()).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export async function updateSupportTicketForOwner(
  ownerEmail: string | null | undefined,
  ticketId: string,
  status: SupportTicketRecord['status'],
  ownerReply?: string
): Promise<{ ok: boolean }> {
  if (!isVerifiedOwnerEmail(ownerEmail, true)) return { ok: false };
  const now = new Date().toISOString();
  const patch = {
    status,
    ...(ownerReply !== undefined ? { ownerReply: ownerReply.slice(0, 500) } : {}),
    updatedAt: now,
  };
  if (typeof window !== 'undefined') {
    try {
      const local: SupportTicketRecord[] = JSON.parse(localStorage.getItem(SUPPORT_TICKETS_KEY) || '[]');
      localStorage.setItem(
        SUPPORT_TICKETS_KEY,
        JSON.stringify(local.map((t) => (t.id === ticketId ? { ...t, ...patch } : t)))
      );
    } catch {}
  }
  const db = getFirestoreDB();
  if (db && hasFirebaseAuthSession()) {
    try {
      await withCloudTimeout(updateDoc(doc(db, 'support_tickets', ticketId), patch));
    } catch {}
  }
  return { ok: true };
}

export interface UserReportHistoryItem {
  id: string;
  kind: 'safety_report' | 'support_ticket';
  title: string;
  reason: string;
  status: string;
  createdAt: string;
  ownerReply?: string;
}

export async function fetchUserReportHistory(
  uid?: string | null
): Promise<UserReportHistoryItem[]> {
  const viewerUid = uid || 'guest';
  const itemsById = new Map<string, UserReportHistoryItem>();

  if (typeof window !== 'undefined') {
    try {
      const localReports: UserSafetyReportRecord[] = JSON.parse(
        localStorage.getItem(USER_REPORTS_KEY) || '[]'
      );
      for (const r of localReports) {
        if (!r?.id) continue;
        if (viewerUid !== 'guest' && r.reporterUid && r.reporterUid !== viewerUid) continue;
        itemsById.set(r.id, {
          id: r.id,
          kind: 'safety_report',
          title: r.targetName
            ? `${r.targetType.toUpperCase()}: ${r.targetName}`
            : `${r.targetType.toUpperCase()} Report`,
          reason: r.reason,
          status: r.status || 'pending_review',
          createdAt: r.createdAt || new Date().toISOString(),
        });
      }
      const localTickets: SupportTicketRecord[] = JSON.parse(
        localStorage.getItem(SUPPORT_TICKETS_KEY) || '[]'
      );
      for (const t of localTickets) {
        if (!t?.id) continue;
        if (viewerUid !== 'guest' && t.uid && t.uid !== viewerUid) continue;
        itemsById.set(t.id, {
          id: t.id,
          kind: 'support_ticket',
          title: t.subject || 'Support Ticket',
          reason: t.category,
          status: t.status || 'open',
          createdAt: t.createdAt || new Date().toISOString(),
          ownerReply: t.ownerReply,
        });
      }
    } catch {}
  }

  return Array.from(itemsById.values()).sort((a, b) =>
    (b.createdAt || '').localeCompare(a.createdAt || '')
  );
}


export interface UserReportHistoryItem {
  id: string;
  kind: 'safety_report' | 'support_ticket';
  title: string;
  reason: string;
  status: string;
  createdAt: string;
  ownerReply?: string;
}

export async function fetchUserReportHistory(
  uid?: string | null
): Promise<UserReportHistoryItem[]> {
  const viewerUid = uid || 'guest';
  const itemsById = new Map<string, UserReportHistoryItem>();

  if (typeof window !== 'undefined') {
    try {
      const localReports: UserSafetyReportRecord[] = JSON.parse(
        localStorage.getItem(USER_REPORTS_KEY) || '[]'
      );
      for (const r of localReports) {
        if (!r?.id) continue;
        if (viewerUid !== 'guest' && r.reporterUid && r.reporterUid !== viewerUid) continue;
        itemsById.set(r.id, {
          id: r.id,
          kind: 'safety_report',
          title: r.targetName ? `${r.targetType.toUpperCase()}: ${r.targetName}` : `${r.targetType.toUpperCase()} Report`,
          reason: r.reason,
          status: r.status || 'pending_review',
          createdAt: r.createdAt || new Date().toISOString(),
        });
      }
      const localTickets: SupportTicketRecord[] = JSON.parse(
        localStorage.getItem(SUPPORT_TICKETS_KEY) || '[]'
      );
      for (const t of localTickets) {
        if (!t?.id) continue;
        if (viewerUid !== 'guest' && t.uid && t.uid !== viewerUid) continue;
        itemsById.set(t.id, {
          id: t.id,
          kind: 'support_ticket',
          title: t.subject || 'Support Ticket',
          reason: t.category,
          status: t.status || 'open',
          createdAt: t.createdAt || new Date().toISOString(),
          ownerReply: t.ownerReply,
        });
      }
    } catch {}
  }

  return Array.from(itemsById.values()).sort((a, b) =>
    (b.createdAt || '').localeCompare(a.createdAt || '')
  );
}


export async function submitUserSafetyReport(params: {
  targetType: UserSafetyReportRecord['targetType'];
  targetId: string;
  targetUid?: string;
  targetName?: string;
  reporterUid: string;
  reason: string;
  details?: string;
}): Promise<{ ok: boolean; report?: UserSafetyReportRecord }> {
  const report: UserSafetyReportRecord = {
    id: `usrep_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    targetType: params.targetType,
    targetId: params.targetId,
    targetUid: params.targetUid,
    targetName: params.targetName,
    reporterUid: params.reporterUid || 'guest',
    reason: params.reason.slice(0, 200),
    details: params.details?.slice(0, 400),
    status: 'pending_review',
    createdAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    try {
      const existing: UserSafetyReportRecord[] = JSON.parse(localStorage.getItem(USER_REPORTS_KEY) || '[]');
      localStorage.setItem(USER_REPORTS_KEY, JSON.stringify([report, ...existing].slice(0, 150)));
    } catch {}
  }
  const db = getFirestoreDB();
  if (db && params.reporterUid && params.reporterUid !== 'guest' && hasFirebaseAuthSession()) {
    try {
      await withCloudTimeout(setDoc(doc(db, 'user_reports', report.id), report));
    } catch {}
  }
  return { ok: true, report };
}

export async function fetchOwnerUserSafetyReports(
  ownerEmail?: string | null
): Promise<UserSafetyReportRecord[]> {
  if (!isVerifiedOwnerEmail(ownerEmail, true)) return [];
  const byId = new Map<string, UserSafetyReportRecord>();

  const db = getFirestoreDB();
  if (db && hasFirebaseAuthSession()) {
    try {
      const snap = await withCloudTimeout(getDocs(collection(db, 'user_reports')));
      snap.forEach((d) => {
        const r = d.data() as UserSafetyReportRecord;
        if (r?.id) byId.set(r.id, r);
      });
    } catch {}
  }
  if (typeof window !== 'undefined') {
    try {
      const local: UserSafetyReportRecord[] = JSON.parse(localStorage.getItem(USER_REPORTS_KEY) || '[]');
      for (const r of local) {
        if (r?.id && !byId.has(r.id)) byId.set(r.id, r);
      }
    } catch {}
  }
  return Array.from(byId.values()).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export async function resolveOwnerUserSafetyReport(
  ownerEmail: string | null | undefined,
  reportId: string,
  status: UserSafetyReportRecord['status']
): Promise<{ ok: boolean }> {
  if (!isVerifiedOwnerEmail(ownerEmail, true)) return { ok: false };
  const patch = {
    status,
    reviewedBy: ownerEmail!,
    reviewedAt: new Date().toISOString(),
  };
  if (typeof window !== 'undefined') {
    try {
      const local: UserSafetyReportRecord[] = JSON.parse(localStorage.getItem(USER_REPORTS_KEY) || '[]');
      localStorage.setItem(
        USER_REPORTS_KEY,
        JSON.stringify(local.map((r) => (r.id === reportId ? { ...r, ...patch } : r)))
      );
    } catch {}
  }
  const db = getFirestoreDB();
  if (db && hasFirebaseAuthSession()) {
    try {
      await withCloudTimeout(updateDoc(doc(db, 'user_reports', reportId), patch));
    } catch {}
  }
  return { ok: true };
}

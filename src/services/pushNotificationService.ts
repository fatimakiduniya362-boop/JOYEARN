import { apiFetch, buildPlatformApiUrl } from './platformApiService';

export type ServerNotificationType =
  | 'new_post'
  | 'new_video'
  | 'new_photo'
  | 'new_audio'
  | 'like'
  | 'comment'
  | 'reply'
  | 'mention'
  | 'follow'
  | 'announcement'
  | 'platform_update'
  | 'security'
  | 'safety'
  | 'appeal';

export type ServerNotificationCategory =
  | 'new_content'
  | 'likes'
  | 'comments'
  | 'replies'
  | 'announcements'
  | 'account_notices'
  | 'security';

export interface ServerNotificationItem {
  id: string;
  targetUid: string;
  actorUid: string;
  actorName: string;
  type: ServerNotificationType;
  category?: ServerNotificationCategory;
  title: string;
  message: string;
  vlogId?: string;
  postId?: string;
  commentId?: string;
  targetType?: 'post' | 'comment' | 'announcement' | 'profile' | 'wallet' | 'settings';
  targetId?: string;
  deliveryStatus?: 'in_app_only' | 'fcm_sent' | 'queued_no_credentials' | 'suppressed_by_pref' | 'failed';
  read: boolean;
  createdAt: string;
}

export interface ServerPushPreferences {
  newContent: boolean;
  likes: boolean;
  comments: boolean;
  replies: boolean;
  announcements: boolean;
  accountNotices: boolean;
  securityNotices: true; // Always enabled, non-disableable
  updatedAt: string;
}

export interface PushDeepLinkPayload {
  notificationId?: string;
  type?: string;
  targetType?: string;
  targetId?: string;
  postId?: string;
  commentId?: string;
}

export type PushPermissionState = 'granted' | 'denied' | 'default' | 'unsupported';

interface AndroidPushBridgeInterface {
  getPermissionStatus?: () => string;
  requestPermission?: () => void;
  getFcmToken?: () => string;
  consumePendingDeepLink?: () => string;
  openNotificationSettings?: () => boolean;
}

const DEFAULT_PREFS: ServerPushPreferences = {
  newContent: true,
  likes: true,
  comments: true,
  replies: true,
  announcements: true,
  accountNotices: true,
  securityNotices: true,
  updatedAt: new Date(0).toISOString(),
};

const PUSH_UNREAD_EVENT = 'joyearn_server_unread_changed';
const PUSH_TOKEN_KEY = 'joyearn_registered_fcm_token';
const PUSH_PREFS_LOCAL_KEY = 'joyearn_server_push_prefs_v1';

function getAndroidBridge(): AndroidPushBridgeInterface | null {
  if (typeof window === 'undefined') return null;
  const bridge = (window as any).AndroidPushBridge as AndroidPushBridgeInterface | undefined;
  return bridge && typeof bridge === 'object' ? bridge : null;
}

export function emitUnreadCountChanged(count: number): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(PUSH_UNREAD_EVENT, { detail: { unreadCount: Math.max(0, count) } }));
}

export function subscribeServerUnreadCount(cb: (count: number) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => {
    const val = (e as CustomEvent)?.detail?.unreadCount;
    if (typeof val === 'number' && Number.isFinite(val)) {
      cb(Math.max(0, val));
    }
  };
  window.addEventListener(PUSH_UNREAD_EVENT, handler);
  return () => window.removeEventListener(PUSH_UNREAD_EVENT, handler);
}

export function getNativeOrWebPushPermission(): PushPermissionState {
  const androidBridge = getAndroidBridge();
  if (androidBridge?.getPermissionStatus) {
    try {
      const status = String(androidBridge.getPermissionStatus() || '').toLowerCase();
      if (status === 'granted' || status === 'denied' || status === 'default') return status;
    } catch {}
  }
  if (typeof window !== 'undefined' && 'Notification' in window) {
    return Notification.permission as PushPermissionState;
  }
  return 'unsupported';
}

export async function requestPushPermissionDeliberately(): Promise<PushPermissionState> {
  const androidBridge = getAndroidBridge();
  if (androidBridge?.requestPermission) {
    return new Promise<PushPermissionState>((resolve) => {
      let settled = false;
      const done = (raw: string) => {
        if (settled) return;
        settled = true;
        const s = String(raw || '').toLowerCase();
        resolve(s === 'granted' || s === 'denied' ? s : 'default');
      };
      const prevCb = (window as any).__joyearnOnPushPermissionResult;
      (window as any).__joyearnOnPushPermissionResult = (status: string) => {
        if (typeof prevCb === 'function') prevCb(status);
        done(status);
      };
      try {
        androidBridge.requestPermission?.();
      } catch {
        done(getNativeOrWebPushPermission());
      }
      setTimeout(() => done(getNativeOrWebPushPermission()), 8000);
    });
  }

  if (typeof window !== 'undefined' && 'Notification' in window) {
    try {
      const res = await Notification.requestPermission();
      return res as PushPermissionState;
    } catch {
      return 'denied';
    }
  }
  return 'unsupported';
}

export function openDeviceNotificationSettings(): boolean {
  const androidBridge = getAndroidBridge();
  if (androidBridge?.openNotificationSettings) {
    try {
      return Boolean(androidBridge.openNotificationSettings());
    } catch {}
  }
  return false;
}

export function consumeNativePendingDeepLink(): PushDeepLinkPayload | null {
  const androidBridge = getAndroidBridge();
  if (!androidBridge?.consumePendingDeepLink) return null;
  try {
    const raw = androidBridge.consumePendingDeepLink();
    if (!raw || typeof raw !== 'string') return null;
    const parsed = JSON.parse(raw) as PushDeepLinkPayload;
    if (parsed && typeof parsed === 'object' && (parsed.postId || parsed.targetId || parsed.targetType)) {
      return parsed;
    }
  } catch {}
  return null;
}

export async function registerDevicePushToken(
  token: string,
  platform: 'android' | 'web' = 'android'
): Promise<{ ok: boolean; fcmConfigured?: boolean; error?: string }> {
  const clean = token.trim();
  if (clean.length < 16 || clean.length > 512) {
    return { ok: false, error: 'Invalid push token.' };
  }
  const resp = await apiFetch<{ registered: boolean; fcmConfigured: boolean }>(
    buildPlatformApiUrl('/api/v1/push/register'),
    {
      method: 'POST',
      requireAuth: true,
      body: JSON.stringify({ token: clean, platform }),
    }
  );
  if (resp.ok) {
    try {
      localStorage.setItem(PUSH_TOKEN_KEY, clean);
    } catch {}
    return { ok: true, fcmConfigured: Boolean(resp.data?.fcmConfigured) };
  }
  return { ok: false, error: resp.error || 'Could not register push token.' };
}

export async function unregisterDevicePushToken(token?: string): Promise<boolean> {
  const target = token || (() => {
    try {
      return localStorage.getItem(PUSH_TOKEN_KEY) || '';
    } catch {
      return '';
    }
  })();
  const resp = await apiFetch<{ unregistered: boolean }>(
    buildPlatformApiUrl('/api/v1/push/unregister'),
    {
      method: 'DELETE',
      requireAuth: true,
      body: JSON.stringify({ token: target }),
    }
  );
  if (resp.ok) {
    try {
      localStorage.removeItem(PUSH_TOKEN_KEY);
    } catch {}
    return true;
  }
  return false;
}

export async function syncNativeFcmTokenIfAvailable(): Promise<boolean> {
  const androidBridge = getAndroidBridge();
  if (!androidBridge?.getFcmToken) return false;
  try {
    const token = String(androidBridge.getFcmToken() || '').trim();
    if (token.length >= 16) {
      const res = await registerDevicePushToken(token, 'android');
      return res.ok;
    }
  } catch {}
  return false;
}

export async function registerWebPushServiceWorkerSafe(): Promise<boolean> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return false;
  const host = (window.location.hostname || '').toLowerCase();
  if (host === 'appassets.androidplatform.net' || window.location.protocol === 'file:') {
    return false;
  }
  try {
    const reg = await navigator.serviceWorker.register('/firebase-messaging-sw.js', { scope: '/' });
    return Boolean(reg);
  } catch {
    return false;
  }
}

export async function fetchServerNotifications(
  category: 'all' | 'social' | 'official' = 'all'
): Promise<{
  ok: boolean;
  notifications: ServerNotificationItem[];
  unreadCount: number;
  totalCount: number;
  fcmConfigured: boolean;
}> {
  const resp = await apiFetch<{
    notifications: ServerNotificationItem[];
    unreadCount: number;
    totalCount: number;
    fcmConfigured: boolean;
  }>(buildPlatformApiUrl(`/api/v1/notifications?category=${encodeURIComponent(category)}`), {
    method: 'GET',
    requireAuth: true,
  });
  if (resp.ok && resp.data) {
    const unreadCount = Math.max(0, Number(resp.data.unreadCount || 0));
    emitUnreadCountChanged(unreadCount);
    return {
      ok: true,
      notifications: Array.isArray(resp.data.notifications) ? resp.data.notifications : [],
      unreadCount,
      totalCount: Number(resp.data.totalCount || 0),
      fcmConfigured: Boolean(resp.data.fcmConfigured),
    };
  }
  return { ok: false, notifications: [], unreadCount: 0, totalCount: 0, fcmConfigured: false };
}

export async function markServerNotificationRead(notifId: string): Promise<{ ok: boolean; unreadCount: number }> {
  const resp = await apiFetch<{ ok: boolean; unreadCount: number }>(
    buildPlatformApiUrl(`/api/v1/notifications/${encodeURIComponent(notifId)}/read`),
    {
      method: 'POST',
      requireAuth: true,
    }
  );
  if (resp.ok) {
    const unreadCount = Math.max(0, Number(resp.data?.unreadCount || 0));
    emitUnreadCountChanged(unreadCount);
    return { ok: true, unreadCount };
  }
  return { ok: false, unreadCount: 0 };
}

export async function markAllServerNotificationsRead(): Promise<boolean> {
  const resp = await apiFetch<{ ok: boolean; unreadCount: number }>(
    buildPlatformApiUrl('/api/v1/notifications/read'),
    {
      method: 'POST',
      requireAuth: true,
    }
  );
  if (resp.ok) {
    emitUnreadCountChanged(0);
    return true;
  }
  return false;
}

export function getLocalServerPushPreferences(): ServerPushPreferences {
  try {
    const raw = localStorage.getItem(PUSH_PREFS_LOCAL_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ServerPushPreferences>;
      return {
        newContent: typeof parsed.newContent === 'boolean' ? parsed.newContent : true,
        likes: typeof parsed.likes === 'boolean' ? parsed.likes : true,
        comments: typeof parsed.comments === 'boolean' ? parsed.comments : true,
        replies: typeof parsed.replies === 'boolean' ? parsed.replies : true,
        announcements: typeof parsed.announcements === 'boolean' ? parsed.announcements : true,
        accountNotices: typeof parsed.accountNotices === 'boolean' ? parsed.accountNotices : true,
        securityNotices: true,
        updatedAt: parsed.updatedAt || new Date(0).toISOString(),
      };
    }
  } catch {}
  return { ...DEFAULT_PREFS };
}

export async function fetchServerPushPreferences(): Promise<{
  prefs: ServerPushPreferences;
  synced: boolean;
}> {
  const resp = await apiFetch<{ preferences: ServerPushPreferences }>(
    buildPlatformApiUrl('/api/v1/push/preferences'),
    {
      method: 'GET',
      requireAuth: true,
    }
  );
  if (resp.ok && resp.data?.preferences) {
    const prefs: ServerPushPreferences = { ...resp.data.preferences, securityNotices: true };
    try {
      localStorage.setItem(PUSH_PREFS_LOCAL_KEY, JSON.stringify(prefs));
    } catch {}
    return { prefs, synced: true };
  }
  return { prefs: getLocalServerPushPreferences(), synced: false };
}

export async function saveServerPushPreferences(
  patch: Partial<Omit<ServerPushPreferences, 'securityNotices' | 'updatedAt'>>
): Promise<{ prefs: ServerPushPreferences; synced: boolean }> {
  const optimistic: ServerPushPreferences = {
    ...getLocalServerPushPreferences(),
    ...patch,
    securityNotices: true,
    updatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(PUSH_PREFS_LOCAL_KEY, JSON.stringify(optimistic));
  } catch {}

  const resp = await apiFetch<{ preferences: ServerPushPreferences }>(
    buildPlatformApiUrl('/api/v1/push/preferences'),
    {
      method: 'PUT',
      requireAuth: true,
      body: JSON.stringify(patch),
    }
  );
  if (resp.ok && resp.data?.preferences) {
    const saved: ServerPushPreferences = { ...resp.data.preferences, securityNotices: true };
    try {
      localStorage.setItem(PUSH_PREFS_LOCAL_KEY, JSON.stringify(saved));
    } catch {}
    return { prefs: saved, synced: true };
  }
  return { prefs: optimistic, synced: false };
}

export function formatRelativeNotificationTime(iso: string): string {
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return new Date(ts).toLocaleDateString();
}

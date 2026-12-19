import React, { useState, useEffect, useCallback } from 'react';
import {
  Bell,
  BellOff,
  X,
  CheckCheck,
  Settings,
  Video,
  Image as ImageIcon,
  Mic,
  Heart,
  MessageCircle,
  CornerDownRight,
  Megaphone,
  Shield,
  Sparkles,
  AtSign,
  UserPlus,
  Loader2,
  ArrowLeft,
  ExternalLink,
} from 'lucide-react';
import {
  fetchServerNotifications,
  markAllServerNotificationsRead,
  markServerNotificationRead,
  fetchServerPushPreferences,
  saveServerPushPreferences,
  getLocalServerPushPreferences,
  getNativeOrWebPushPermission,
  requestPushPermissionDeliberately,
  openDeviceNotificationSettings,
  formatRelativeNotificationTime,
  ServerNotificationItem,
  ServerPushPreferences,
  PushPermissionState,
} from '../services/pushNotificationService';

interface NotificationCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigatePost?: (postId: string, commentId?: string) => void;
  onNavigateTab?: (tab: 'home' | 'profile' | 'wallet' | 'tasks') => void;
  onUnreadCountChange?: (count: number) => void;
  seniorMode?: boolean;
}

function getNotificationIcon(type: ServerNotificationItem['type']) {
  switch (type) {
    case 'new_video':
    case 'new_post':
      return { Icon: Video, bg: 'bg-pink-100 dark:bg-pink-950/60', color: 'text-[#ec0078]' };
    case 'new_photo':
      return { Icon: ImageIcon, bg: 'bg-purple-100 dark:bg-purple-950/60', color: 'text-purple-600' };
    case 'new_audio':
      return { Icon: Mic, bg: 'bg-fuchsia-100 dark:bg-fuchsia-950/60', color: 'text-fuchsia-600' };
    case 'like':
      return { Icon: Heart, bg: 'bg-rose-100 dark:bg-rose-950/60', color: 'text-rose-500' };
    case 'comment':
      return { Icon: MessageCircle, bg: 'bg-sky-100 dark:bg-sky-950/60', color: 'text-sky-600' };
    case 'reply':
      return { Icon: CornerDownRight, bg: 'bg-indigo-100 dark:bg-indigo-950/60', color: 'text-indigo-600' };
    case 'mention':
      return { Icon: AtSign, bg: 'bg-amber-100 dark:bg-amber-950/60', color: 'text-amber-600' };
    case 'follow':
      return { Icon: UserPlus, bg: 'bg-emerald-100 dark:bg-emerald-950/60', color: 'text-emerald-600' };
    case 'announcement':
    case 'platform_update':
      return { Icon: Megaphone, bg: 'bg-amber-100 dark:bg-amber-950/60', color: 'text-amber-600' };
    case 'security':
    case 'safety':
    case 'appeal':
    default:
      return { Icon: Shield, bg: 'bg-slate-200 dark:bg-slate-800', color: 'text-slate-700 dark:text-slate-200' };
  }
}

export const NotificationCenterModal: React.FC<NotificationCenterModalProps> = ({
  isOpen,
  onClose,
  onNavigatePost,
  onNavigateTab,
  onUnreadCountChange,
  seniorMode = false,
}) => {
  const [view, setView] = useState<'inbox' | 'settings'>('inbox');
  const [filter, setFilter] = useState<'all' | 'social' | 'official'>('all');
  const [items, setItems] = useState<ServerNotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [fcmConfigured, setFcmConfigured] = useState(false);
  const [permission, setPermission] = useState<PushPermissionState>(() => getNativeOrWebPushPermission());
  const [prefs, setPrefs] = useState<ServerPushPreferences>(() => getLocalServerPushPreferences());
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [permNote, setPermNote] = useState<string | null>(null);

  const loadInbox = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchServerNotifications(filter);
      if (res.ok) {
        setItems(res.notifications);
        setUnreadCount(res.unreadCount);
        setFcmConfigured(res.fcmConfigured);
        onUnreadCountChange?.(res.unreadCount);
      }
    } finally {
      setLoading(false);
    }
  }, [filter, onUnreadCountChange]);

  useEffect(() => {
    if (!isOpen) return;
    setPermission(getNativeOrWebPushPermission());
    void loadInbox();
    void fetchServerPushPreferences().then(({ prefs: loaded }) => setPrefs(loaded));
  }, [isOpen, loadInbox]);

  if (!isOpen) return null;

  const handleMarkAllRead = async () => {
    const ok = await markAllServerNotificationsRead();
    if (ok) {
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
      onUnreadCountChange?.(0);
    }
  };

  const handleTapItem = async (item: ServerNotificationItem) => {
    if (!item.read) {
      setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)));
      const res = await markServerNotificationRead(item.id);
      if (res.ok) {
        setUnreadCount(res.unreadCount);
        onUnreadCountChange?.(res.unreadCount);
      }
    }
    const postId = item.postId || item.vlogId;
    if (postId && onNavigatePost) {
      onClose();
      onNavigatePost(postId, item.commentId);
      return;
    }
    if (item.targetType === 'profile' && onNavigateTab) {
      onClose();
      onNavigateTab('profile');
      return;
    }
    if (item.targetType === 'wallet' && onNavigateTab) {
      onClose();
      onNavigateTab('wallet');
    }
  };

  const handleEnablePush = async () => {
    setPermNote(null);
    const next = await requestPushPermissionDeliberately();
    setPermission(next);
    if (next === 'denied') {
      setPermNote('Notifications are blocked on your device. You can enable them later in Android App Settings.');
    } else if (next === 'granted') {
      setPermNote(
        fcmConfigured
          ? 'Push notifications enabled for this device.'
          : 'Permission granted. Server push key is pending owner setup; in-app notifications are active.'
      );
    }
  };

  const togglePref = async (key: keyof Omit<ServerPushPreferences, 'securityNotices' | 'updatedAt'>) => {
    setSavingPrefs(true);
    const nextVal = !prefs[key];
    const optimistic = { ...prefs, [key]: nextVal };
    setPrefs(optimistic);
    const { prefs: saved } = await saveServerPushPreferences({ [key]: nextVal });
    setPrefs(saved);
    setSavingPrefs(false);
  };

  const prefRows: Array<{
    key: keyof Omit<ServerPushPreferences, 'securityNotices' | 'updatedAt'>;
    label: string;
    desc: string;
  }> = [
    { key: 'newContent', label: 'New content', desc: 'New public videos, photo carousels, and voice posts.' },
    { key: 'likes', label: 'Likes', desc: 'When someone likes your post.' },
    { key: 'comments', label: 'Comments & mentions', desc: 'New comments or @mentions on your posts.' },
    { key: 'replies', label: 'Replies', desc: 'Replies to your comments.' },
    { key: 'announcements', label: 'Official announcements', desc: 'Important JoyEarn updates from the owner.' },
    { key: 'accountNotices', label: 'Important account notices', desc: 'Moderation, appeals, and account status notices.' },
  ];

  return (
    <div
      className="fixed inset-0 z-[110] bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-pink-100 dark:border-slate-800 max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3.5 bg-gradient-to-r from-[#ec0078] via-pink-500 to-purple-600 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {view === 'settings' ? (
              <button
                type="button"
                onClick={() => setView('inbox')}
                aria-label="Back to notifications"
                className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : (
              <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
                <Bell className="w-5 h-5" />
              </div>
            )}
            <div className="min-w-0">
              <h2 className={`font-black leading-tight ${seniorMode ? 'text-lg' : 'text-base'}`}>
                {view === 'settings' ? 'Notification Settings' : 'Notifications'}
              </h2>
              <p className="text-[11px] text-pink-100 truncate">
                {view === 'settings'
                  ? 'Synced preferences enforced by server'
                  : unreadCount > 0
                    ? `${unreadCount} unread`
                    : 'All caught up'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {view === 'inbox' && (
              <button
                type="button"
                onClick={() => setView('settings')}
                aria-label="Notification settings"
                className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center"
              >
                <Settings className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {view === 'inbox' ? (
          <>
            {/* Filter Tabs + Mark All Read */}
            <div className="px-4 py-2.5 border-b border-pink-100 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0 bg-pink-50/40 dark:bg-slate-900">
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'social', label: 'Social' },
                    { id: 'official', label: 'Official' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                      filter === tab.id
                        ? 'bg-[#ec0078] text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-pink-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#ec0078] hover:underline"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Mark all read</span>
                </button>
              )}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {/* Gentle deliberate opt-in banner (never nags after denial) */}
              {permission === 'default' && (
                <div className="rounded-2xl border border-pink-200 dark:border-pink-900/60 bg-pink-50 dark:bg-pink-950/30 p-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#ec0078]" />
                      <span>Turn on phone alerts</span>
                    </p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">
                      Get likes, replies, and official JoyEarn notices.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleEnablePush}
                    className="px-3 py-1.5 rounded-xl bg-[#ec0078] text-white text-xs font-bold shrink-0"
                  >
                    Enable
                  </button>
                </div>
              )}

              {permNote && (
                <div className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-[11px] text-slate-700 dark:text-slate-200">
                  {permNote}
                </div>
              )}

              {loading ? (
                <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400">
                  <Loader2 className="w-6 h-6 animate-spin text-[#ec0078]" />
                  <span className="text-xs font-semibold">Loading notifications...</span>
                </div>
              ) : items.length === 0 ? (
                <div className="py-12 px-4 text-center space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-pink-50 dark:bg-slate-800 text-[#ec0078] flex items-center justify-center mx-auto">
                    <BellOff className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-black text-slate-800 dark:text-slate-100">
                    No notifications yet
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Real likes, comments, replies, new posts, and official announcements will appear here.
                  </p>
                </div>
              ) : (
                items.map((item) => {
                  const { Icon, bg, color } = getNotificationIcon(item.type);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleTapItem(item)}
                      className={`w-full text-left rounded-2xl p-3 border flex items-start gap-3 transition-colors ${
                        item.read
                          ? 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800'
                          : 'bg-pink-50/70 dark:bg-pink-950/25 border-pink-200 dark:border-pink-900/60'
                      }`}
                    >
                      <div className={`w-9 h-9 rounded-xl ${bg} ${color} flex items-center justify-center shrink-0`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-extrabold text-slate-900 dark:text-white line-clamp-1">
                            {item.title}
                          </span>
                          <span className="text-[10px] text-slate-400 shrink-0 tabular-nums">
                            {formatRelativeNotificationTime(item.createdAt)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2">
                          {item.message}
                        </p>
                      </div>
                      {!item.read && (
                        <span className="w-2 h-2 rounded-full bg-[#ec0078] shrink-0 mt-1.5" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {/* Device Push Status */}
            <div className="rounded-2xl border border-pink-200 dark:border-slate-700 bg-pink-50/50 dark:bg-slate-800/60 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-slate-900 dark:text-white">
                  Device Push Permission
                </span>
                <span className="text-[11px] font-bold uppercase text-[#ec0078]">
                  {permission}
                </span>
              </div>
              {permission === 'denied' && (
                <button
                  type="button"
                  onClick={() => openDeviceNotificationSettings()}
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#ec0078] hover:underline"
                >
                  <span>Open device notification settings</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              )}
              {permission === 'default' && (
                <button
                  type="button"
                  onClick={handleEnablePush}
                  className="px-3 py-1.5 rounded-xl bg-[#ec0078] text-white text-xs font-bold"
                >
                  Allow Phone Notifications
                </button>
              )}
              {!fcmConfigured && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  In-app alerts are active. Background Android push requires owner FCM credentials on the server.
                </p>
              )}
            </div>

            {/* Category Toggles */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
              {prefRows.map((row) => (
                <div key={row.key} className="p-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                      {row.label}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {row.desc}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={prefs[row.key]}
                    disabled={savingPrefs}
                    onClick={() => togglePref(row.key)}
                    className={`relative inline-flex h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors ${
                      prefs[row.key] ? 'bg-[#ec0078]' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform ${
                        prefs[row.key] ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              ))}

              {/* Non-disableable Security Notices */}
              <div className="p-3 flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/50">
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Security notices</span>
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Essential account protection alerts stay enabled.
                  </p>
                </div>
                <span className="text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-400 shrink-0">
                  Always On
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

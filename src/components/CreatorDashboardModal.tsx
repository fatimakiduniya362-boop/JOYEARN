import React, { useEffect, useState } from 'react';
import {
  X,
  BarChart3,
  Video,
  FileEdit,
  Settings,
  Eye,
  Clock,
  Users,
  Heart,
  MessageCircle,
  Edit3,
  Trash2,
  Globe,
  Lock,
  EyeOff,
  Check,
  AlertTriangle,
  Plus,
  Loader2,
  ShieldAlert,
  Camera,
  Upload,
} from 'lucide-react';
import { AppUser } from '../types';
import {
  VlogCategory,
  VLOG_CATEGORIES,
  VlogItem,
  ReelComment,
  deleteOwnerVlog,
  deleteVlogComment,
  getFollowedCreators,
  getUserVlogs,
  getVlogComments,
  updateOwnerVlogDetails,
} from '../services/vlogService';
import {
  CreatorAnalyticsSummary,
  fetchCreatorAnalytics,
} from '../services/videoAnalyticsService';
import {
  StudioDraft,
  deleteStudioDraft,
  listStudioDrafts,
  parseHashtagsInput,
} from '../services/vlogStudioService';
import { isLegacyLocalProfileUid } from '../services/googleAuth';
import { soundService } from '../services/soundService';

interface CreatorDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: AppUser | null;
  onOpenUpload?: () => void;
  onOpenCamera?: () => void;
  onResumeDraft?: (draft: StudioDraft) => void;
  onOpenMyChannel?: () => void;
  onOpenAppeal?: (vlogId: string, vlogTitle: string) => void;
  onFeedMutated?: () => void;
  onRequireAuth?: () => void;
  seniorMode?: boolean;
}

export const CreatorDashboardModal: React.FC<CreatorDashboardModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onOpenUpload,
  onOpenCamera,
  onResumeDraft,
  onOpenMyChannel,
  onOpenAppeal,
  onFeedMutated,
  onRequireAuth,
  seniorMode = false,
}) => {
  const [activeTab, setActiveTab] = useState<'analytics' | 'videos' | 'drafts' | 'settings'>(
    'analytics'
  );
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<CreatorAnalyticsSummary | null>(null);
  const [myVlogs, setMyVlogs] = useState<VlogItem[]>([]);
  const [drafts, setDrafts] = useState<StudioDraft[]>([]);

  const [editingVlog, setEditingVlog] = useState<VlogItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editCategory, setEditCategory] = useState<VlogCategory>('other');
  const [editVisibility, setEditVisibility] = useState<'public' | 'private' | 'unlisted'>('public');
  const [editCommentPrivacy, setEditCommentPrivacy] = useState<'public' | 'private'>('public');
  const [editHashtags, setEditHashtags] = useState('');
  const [editCaptions, setEditCaptions] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const [deletingVlogId, setDeletingVlogId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [moderatingVlog, setModeratingVlog] = useState<VlogItem | null>(null);
  const [modComments, setModComments] = useState<ReelComment[]>([]);
  const [loadingModComments, setLoadingModComments] = useState(false);

  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const uid = currentUser?.uid && !isLegacyLocalProfileUid(currentUser.uid) ? currentUser.uid : null;

  const loadDashboardData = async () => {
    if (!uid) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const followersLocal = getFollowedCreators(uid).length;
      const [vlogsRes, draftsRes, analyticsRes] = await Promise.all([
        getUserVlogs(uid),
        listStudioDrafts(uid),
        fetchCreatorAnalytics(uid, followersLocal),
      ]);
      setMyVlogs(vlogsRes);
      setDrafts(draftsRes);
      setAnalytics(analyticsRes);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    setEditingVlog(null);
    setConfirmDeleteId(null);
    setModeratingVlog(null);
    setStatusMsg(null);
    setErrorMsg(null);
    void loadDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, uid]);

  if (!isOpen) return null;

  const startEditingVlog = (vlog: VlogItem) => {
    soundService.playClick();
    setEditingVlog(vlog);
    setEditTitle(vlog.title || '');
    setEditDesc(vlog.description || '');
    setEditCategory((vlog.category as VlogCategory) || 'other');
    setEditVisibility(
      vlog.visibility === 'private' ? 'private' : vlog.visibility === 'unlisted' ? 'unlisted' : 'public'
    );
    setEditCommentPrivacy(vlog.commentPrivacy === 'private' ? 'private' : 'public');
    setEditHashtags((vlog.hashtags || []).join(' '));
    setEditCaptions(vlog.captionsText || '');
    setErrorMsg(null);
    setStatusMsg(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVlog || !uid || savingEdit) return;
    setSavingEdit(true);
    setErrorMsg(null);
    try {
      const res = await updateOwnerVlogDetails({
        vlogId: editingVlog.id,
        ownerUid: uid,
        title: editTitle,
        description: editDesc,
        category: editCategory,
        visibility: editVisibility,
        commentPrivacy: editCommentPrivacy,
        hashtags: parseHashtagsInput(editHashtags),
        captionsText: editCaptions,
      });
      if (!res.success) {
        setErrorMsg(res.error || 'Could not update video.');
        return;
      }
      setMyVlogs((prev) =>
        prev.map((v) =>
          v.id === editingVlog.id
            ? {
                ...v,
                title: editTitle.trim(),
                description: editDesc.trim(),
                category: editCategory,
                visibility: editVisibility,
                commentPrivacy: editCommentPrivacy,
                hashtags: parseHashtagsInput(editHashtags),
                captionsText: editCaptions,
              }
            : v
        )
      );
      setEditingVlog(null);
      setStatusMsg('Video details updated.');
      onFeedMutated?.();
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteVideo = async (vlogId: string) => {
    if (!uid || deletingVlogId) return;
    setDeletingVlogId(vlogId);
    setErrorMsg(null);
    try {
      const res = await deleteOwnerVlog({ vlogId, ownerUid: uid });
      if (!res.success) {
        setErrorMsg(res.error || 'Could not delete video.');
        return;
      }
      setMyVlogs((prev) => prev.filter((v) => v.id !== vlogId));
      setConfirmDeleteId(null);
      setStatusMsg('Video deleted permanently.');
      onFeedMutated?.();
    } finally {
      setDeletingVlogId(null);
    }
  };

  const handleOpenModeration = async (vlog: VlogItem) => {
    if (!uid) return;
    soundService.playClick();
    setModeratingVlog(vlog);
    setLoadingModComments(true);
    try {
      const res = await getVlogComments(vlog.id, uid, vlog);
      setModComments(res.comments);
    } finally {
      setLoadingModComments(false);
    }
  };

  const handleDeleteModComment = async (commentId: string) => {
    if (!moderatingVlog || !uid) return;
    const res = await deleteVlogComment({
      vlogId: moderatingVlog.id,
      commentId,
      requesterUid: uid,
    });
    if (res.success) {
      setModComments((prev) => prev.filter((c) => c.id !== commentId));
      setMyVlogs((prev) =>
        prev.map((v) =>
          v.id === moderatingVlog.id
            ? { ...v, commentCount: Math.max(0, (v.commentCount || 1) - 1) }
            : v
        )
      );
    }
  };

  const handleDeleteDraft = async (draftId: string) => {
    if (!uid) return;
    await deleteStudioDraft(uid, draftId);
    setDrafts((prev) => prev.filter((d) => d.id !== draftId));
    setStatusMsg('Draft deleted.');
  };

  const formatWatchTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = Math.round(secs % 60);
    return mins > 0 ? `${mins}m ${rem}s` : `${rem}s`;
  };

  return (
    <div
      className="fixed inset-0 z-[105] bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-pink-100 max-h-[93vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#ec0078] to-pink-500 text-white flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2 className="text-base font-black leading-tight">
              {seniorMode ? 'کریئیٹر اسٹوڈیو ڈیش بورڈ' : 'Creator Studio Dashboard'}
            </h2>
            <p className="text-[11px] text-pink-100 font-medium">
              {currentUser?.displayName || 'Manage videos, drafts, comments & analytics'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Creator Dashboard"
            className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!uid ? (
          <div className="p-8 text-center space-y-3">
            <ShieldAlert className="w-10 h-10 text-[#ec0078] mx-auto" />
            <h3 className="text-base font-black text-slate-900">Sign In Required</h3>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              Sign in with your Google account to access your Creator Studio, upload videos, save drafts, and view analytics.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onRequireAuth?.();
              }}
              className="px-6 py-2.5 rounded-full bg-[#ec0078] text-white text-xs font-black"
            >
              Sign In
            </button>
          </div>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="px-4 py-2.5 bg-pink-50/70 border-b border-pink-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              {(
                [
                  { id: 'analytics', label: 'Analytics', Icon: BarChart3 },
                  { id: 'videos', label: `Videos (${myVlogs.length})`, Icon: Video },
                  { id: 'drafts', label: `Drafts (${drafts.length})`, Icon: FileEdit },
                  { id: 'settings', label: 'Channel', Icon: Settings },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setActiveTab(id);
                  }}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                    activeTab === id
                      ? 'bg-[#ec0078] text-white shadow-xs'
                      : 'bg-white text-[#831843] border border-pink-200 hover:bg-pink-100/50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {statusMsg && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700">
                  {statusMsg}
                </div>
              )}
              {errorMsg && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700">
                  {errorMsg}
                </div>
              )}

              {loading ? (
                <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-500">
                  <Loader2 className="w-5 h-5 animate-spin text-[#ec0078]" />
                  <span>Loading Creator Studio...</span>
                </div>
              ) : activeTab === 'analytics' ? (
                <div className="space-y-4">
                  {/* Real Tracked KPI Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {[
                      {
                        label: 'Tracked Views',
                        val: String(analytics?.totalViews ?? 0),
                        Icon: Eye,
                      },
                      {
                        label: 'Watch Time',
                        val: formatWatchTime(analytics?.totalWatchSeconds ?? 0),
                        Icon: Clock,
                      },
                      {
                        label: 'Avg Duration',
                        val: `${analytics?.averageViewDurationSeconds ?? 0}s`,
                        Icon: BarChart3,
                      },
                      {
                        label: 'Total Likes',
                        val: String(analytics?.totalLikes ?? 0),
                        Icon: Heart,
                      },
                      {
                        label: 'Comments',
                        val: String(analytics?.totalComments ?? 0),
                        Icon: MessageCircle,
                      },
                      {
                        label: 'Followers',
                        val: String(analytics?.followersCount ?? 0),
                        Icon: Users,
                      },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="p-3 rounded-2xl bg-pink-50/50 border border-pink-100"
                      >
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#831843]">
                          <stat.Icon className="w-3.5 h-3.5 text-[#ec0078]" />
                          <span>{stat.label}</span>
                        </div>
                        <p className="text-lg font-black text-slate-900 mt-1 tabular-nums">
                          {stat.val}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Honest Monetization & Ad Revenue Card (NO fake dollar earnings) */}
                  <div className="p-3.5 rounded-2xl border border-amber-200 bg-amber-50/70 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-amber-900">
                        Creator Video Ad Revenue (Verified Only)
                      </span>
                      <span className="text-xs font-black text-amber-900 tabular-nums">
                        ${(analytics?.verifiedPartnerRevenueUsd ?? 0).toFixed(2)} USD
                      </span>
                    </div>
                    <p className="text-[11px] text-amber-800 leading-relaxed">
                      Status:{' '}
                      <strong>
                        {analytics?.monetizationStatus === 'verified_partner'
                          ? 'Verified Google Ad Partner'
                          : 'Unverified Partner (Requires Google Ad Manager / IMA)'}
                      </strong>
                      . JoyEarn app banner and interstitial AdMob slots monetize app surfaces only and are never reported as creator pre-roll video ad earnings.
                    </p>
                  </div>

                  {/* Per-Video Real Analytics */}
                  <div className="space-y-2">
                    <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wide">
                      Per-Video Performance (Real Tracked Sessions)
                    </h3>
                    {!analytics?.perVideo?.length ? (
                      <p className="text-xs text-slate-500 py-4 text-center bg-slate-50 rounded-2xl">
                        Upload or publish a video to see real tracked playback statistics.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {analytics.perVideo.map((row) => (
                          <div
                            key={row.vlogId}
                            className="p-3 rounded-2xl border border-pink-100 bg-white flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-extrabold text-slate-900 truncate">
                                {row.title}
                              </p>
                              <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                                {row.uniqueViewers} unique viewers • {formatWatchTime(row.totalWatchSeconds)} watched • {row.likes} likes
                              </p>
                            </div>
                            <span className="px-2.5 py-1 rounded-full bg-pink-50 text-[#ec0078] text-xs font-black tabular-nums shrink-0">
                              {row.views} views
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : activeTab === 'videos' ? (
                <div className="space-y-3">
                  {/* Quick Create Bar */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenCamera?.();
                      }}
                      className="min-h-[44px] px-3 rounded-2xl bg-[#ec0078] text-white text-xs font-black flex items-center justify-center gap-1.5"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Record Video</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenUpload?.();
                      }}
                      className="min-h-[44px] px-3 rounded-2xl bg-pink-50 border border-pink-200 text-[#831843] text-xs font-black flex items-center justify-center gap-1.5"
                    >
                      <Upload className="w-4 h-4 text-[#ec0078]" />
                      <span>Upload from Gallery</span>
                    </button>
                  </div>

                  {/* Inline Owner Video Metadata Editor */}
                  {editingVlog && (
                    <form
                      onSubmit={handleSaveEdit}
                      className="p-3.5 rounded-2xl border-2 border-[#ec0078]/30 bg-pink-50/40 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-black text-[#831843]">
                          Edit Video: {editingVlog.title}
                        </h4>
                        <button
                          type="button"
                          onClick={() => setEditingVlog(null)}
                          className="text-xs font-bold text-slate-500"
                        >
                          Cancel
                        </button>
                      </div>
                      <input
                        type="text"
                        maxLength={120}
                        required
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        placeholder="Video title"
                        className="w-full rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 outline-hidden focus:border-[#ec0078]"
                      />
                      <textarea
                        rows={2}
                        maxLength={400}
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        placeholder="Description"
                        className="w-full rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs text-slate-900 outline-hidden focus:border-[#ec0078] resize-none"
                      />
                      <input
                        type="text"
                        value={editHashtags}
                        onChange={(e) => setEditHashtags(e.target.value)}
                        placeholder="Hashtags (e.g. #study #travel #creative)"
                        className="w-full rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs text-slate-900 outline-hidden focus:border-[#ec0078]"
                      />
                      <textarea
                        rows={2}
                        maxLength={2000}
                        value={editCaptions}
                        onChange={(e) => setEditCaptions(e.target.value)}
                        placeholder="Captions / Subtitles text (optional)"
                        className="w-full rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs text-slate-900 outline-hidden focus:border-[#ec0078] resize-none"
                      />
                      <div className="grid grid-cols-3 gap-2">
                        <select
                          value={editCategory}
                          onChange={(e) => setEditCategory(e.target.value as VlogCategory)}
                          className="rounded-xl border border-pink-200 bg-white px-2 py-2 text-xs font-bold text-slate-800"
                        >
                          {VLOG_CATEGORIES.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                        <select
                          value={editVisibility}
                          onChange={(e) =>
                            setEditVisibility(e.target.value as 'public' | 'private' | 'unlisted')
                          }
                          className="rounded-xl border border-pink-200 bg-white px-2 py-2 text-xs font-bold text-slate-800"
                        >
                          <option value="public">Public</option>
                          <option value="unlisted">Unlisted</option>
                          <option value="private">Private</option>
                        </select>
                        <select
                          value={editCommentPrivacy}
                          onChange={(e) =>
                            setEditCommentPrivacy(e.target.value as 'public' | 'private')
                          }
                          className="rounded-xl border border-pink-200 bg-white px-2 py-2 text-xs font-bold text-slate-800"
                        >
                          <option value="public">Public Comments</option>
                          <option value="private">Private Comments</option>
                        </select>
                      </div>
                      <button
                        type="submit"
                        disabled={savingEdit}
                        className="w-full min-h-[40px] rounded-xl bg-[#ec0078] text-white text-xs font-black flex items-center justify-center gap-1.5"
                      >
                        <Check className="w-4 h-4" />
                        <span>{savingEdit ? 'Saving...' : 'Save Changes'}</span>
                      </button>
                    </form>
                  )}

                  {/* Comment Moderation Sub-Panel */}
                  {moderatingVlog && (
                    <div className="p-3.5 rounded-2xl border border-pink-200 bg-slate-50 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-black text-slate-900 truncate">
                          Moderate Comments: {moderatingVlog.title}
                        </h4>
                        <button
                          type="button"
                          onClick={() => setModeratingVlog(null)}
                          className="text-xs font-bold text-[#ec0078]"
                        >
                          Close
                        </button>
                      </div>
                      {loadingModComments ? (
                        <p className="text-xs text-slate-500">Loading comments...</p>
                      ) : modComments.length === 0 ? (
                        <p className="text-xs text-slate-500">No comments on this video yet.</p>
                      ) : (
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                          {modComments.map((c) => (
                            <div
                              key={c.id}
                              className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-start justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <p className="text-[11px] font-extrabold text-slate-800">
                                  {c.authorName}
                                </p>
                                <p className="text-xs text-slate-600 break-words">{c.text}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDeleteModComment(c.id)}
                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 shrink-0"
                                title="Delete comment"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Owned Videos List */}
                  {myVlogs.length === 0 ? (
                    <div className="py-10 text-center space-y-2 bg-pink-50/40 rounded-2xl border border-pink-100">
                      <Video className="w-8 h-8 text-pink-300 mx-auto" />
                      <p className="text-sm font-bold text-slate-800">No Videos Uploaded Yet</p>
                      <p className="text-xs text-slate-500">
                        Record a video or choose one from your gallery to publish to JoyEarn.
                      </p>
                    </div>
                  ) : (
                    myVlogs.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-2xl border border-pink-100 bg-white space-y-2.5"
                      >
                        <div className="flex items-start gap-3">
                          <img
                            src={item.thumbnail}
                            alt={item.title}
                            className="w-24 aspect-video rounded-xl object-cover bg-slate-100 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-extrabold text-slate-900 truncate">
                              {item.title}
                            </h4>
                            <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                              {item.viewCount || 0} views • {item.likeCount || 0} likes •{' '}
                              {item.commentCount || 0} comments
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-[10px] font-bold">
                              <span
                                className={`px-2 py-0.5 rounded inline-flex items-center gap-1 ${
                                  item.visibility === 'private'
                                    ? 'bg-slate-900 text-white'
                                    : item.visibility === 'unlisted'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-pink-100 text-[#831843]'
                                }`}
                              >
                                {item.visibility === 'private' ? (
                                  <Lock className="w-2.5 h-2.5" />
                                ) : item.visibility === 'unlisted' ? (
                                  <EyeOff className="w-2.5 h-2.5" />
                                ) : (
                                  <Globe className="w-2.5 h-2.5" />
                                )}
                                <span className="capitalize">{item.visibility || 'public'}</span>
                              </span>
                              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 capitalize">
                                {item.status}
                              </span>
                              {item.processingStatus && (
                                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 capitalize">
                                  {item.processingStatus}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-pink-50">
                          <button
                            type="button"
                            onClick={() => startEditingVlog(item)}
                            className="px-2.5 py-1.5 rounded-xl bg-pink-50 hover:bg-pink-100 text-[#831843] text-[11px] font-bold flex items-center gap-1"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenModeration(item)}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1"
                          >
                            <MessageCircle className="w-3 h-3" />
                            <span>Comments</span>
                          </button>
                          {(item.status === 'rejected' ||
                            item.status === 'removed' ||
                            (item.reportCount || 0) >= 3) && (
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenAppeal?.(item.id, item.title);
                              }}
                              className="px-2.5 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-[11px] font-bold flex items-center gap-1"
                            >
                              <AlertTriangle className="w-3 h-3" />
                              <span>Appeal</span>
                            </button>
                          )}
                          {confirmDeleteId === item.id ? (
                            <div className="ml-auto flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={deletingVlogId === item.id}
                                onClick={() => handleDeleteVideo(item.id)}
                                className="px-2.5 py-1.5 rounded-xl bg-rose-600 text-white text-[11px] font-black"
                              >
                                {deletingVlogId === item.id ? 'Deleting...' : 'Confirm Delete'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1.5 rounded-xl bg-slate-100 text-slate-600 text-[11px] font-bold"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="ml-auto px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-[11px] font-bold flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              ) : activeTab === 'drafts' ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-slate-600">
                      Saved Studio Drafts (Synced persistently)
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenUpload?.();
                      }}
                      className="px-3 py-1.5 rounded-full bg-[#ec0078] text-white text-xs font-bold flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>New Draft</span>
                    </button>
                  </div>
                  {drafts.length === 0 ? (
                    <div className="py-10 text-center bg-pink-50/40 rounded-2xl border border-pink-100 space-y-2">
                      <FileEdit className="w-8 h-8 text-pink-300 mx-auto" />
                      <p className="text-sm font-bold text-slate-800">No Saved Drafts</p>
                      <p className="text-xs text-slate-500">
                        Use &ldquo;Save Draft&rdquo; inside the Vlogging Studio to resume metadata anytime.
                      </p>
                    </div>
                  ) : (
                    drafts.map((d) => (
                      <div
                        key={d.id}
                        className="p-3 rounded-2xl border border-pink-100 bg-white flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {d.thumbnailUrl ? (
                            <img
                              src={d.thumbnailUrl}
                              alt=""
                              className="w-12 h-12 rounded-xl object-cover shrink-0 border border-pink-100"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-pink-50 border border-pink-100 flex items-center justify-center shrink-0">
                              <Video className="w-5 h-5 text-pink-400" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <h4 className="text-xs font-extrabold text-slate-900 truncate">
                              {d.title || 'Untitled Draft'}
                            </h4>
                            <p className="text-[11px] text-slate-500 truncate">
                              {d.visibility} • {d.category} •{' '}
                              {d.videoBlobKey
                                ? `Video clip saved${typeof d.fileSizeMb === 'number' ? ` (${d.fileSizeMb} MB)` : ''}`
                                : 'Metadata only'}{' '}
                              • {new Date(d.updatedAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {onResumeDraft && (
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onResumeDraft(d);
                              }}
                              className="px-3 py-1.5 rounded-xl bg-[#ec0078] text-white text-xs font-bold"
                            >
                              Resume
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteDraft(d.id)}
                            aria-label="Delete draft"
                            className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl border border-pink-100 bg-pink-50/50 space-y-2">
                    <h4 className="text-sm font-black text-slate-900">Your Public Channel</h4>
                    <p className="text-xs text-slate-600">
                      Customize your channel name, @handle, bio, and cover banner so viewers can subscribe to your vlogs.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenMyChannel?.();
                      }}
                      className="px-4 py-2.5 rounded-xl bg-[#ec0078] text-white text-xs font-black"
                    >
                      Open &amp; Edit My Channel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

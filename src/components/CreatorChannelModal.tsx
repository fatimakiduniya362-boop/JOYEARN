import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  X,
  UserPlus,
  UserCheck,
  Play,
  Eye,
  Users,
  Calendar,
  Edit3,
  Check,
  Ban,
  ListVideo,
  Video as VideoIcon,
  Loader2,
  ShieldAlert,
  BadgeCheck,
  Heart,
  Share2,
  Flag,
} from 'lucide-react';
import { AnimatedNumber } from './AnimatedNumber';
import { AppUser } from '../types';
import {
  CreatorChannelProfile,
  VlogItem,
  blockCreator,
  getCreatorChannelProfile,
  getFollowedCreators,
  isFollowingCreator,
  reportVlog,
  toggleFollowCreator,
  updateCreatorChannelProfile,
} from '../services/vlogService';
import {
  getLocalUserSocialSettings,
  submitUserSafetyReport,
  toggleRestrictUser,
} from '../services/userSocialSettingsService';
import { playlistService } from '../services/playlistService';
import { soundService } from '../services/soundService';

interface CreatorChannelModalProps {
  isOpen: boolean;
  creatorUid: string;
  creatorNameFallback?: string;
  creatorAvatarFallback?: string;
  currentUser: AppUser | null;
  onClose: () => void;
  onSelectVlog?: (vlog: VlogItem) => void;
  onBlockedCreator?: (creatorUid: string) => void;
  onFollowChanged?: () => void;
  seniorMode?: boolean;
  reducedMotion?: boolean;
}

const DEFAULT_BANNER_GRADIENT =
  'linear-gradient(135deg, #ec0078 0%, #f43f5e 52%, #fb7185 100%)';

export const CreatorChannelModal: React.FC<CreatorChannelModalProps> = ({
  isOpen,
  creatorUid,
  creatorNameFallback = 'JoyEarn Creator',
  creatorAvatarFallback = '',
  currentUser,
  onClose,
  onSelectVlog,
  onBlockedCreator,
  onFollowChanged,
  seniorMode = false,
  reducedMotion = false,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = Boolean(reducedMotion || prefersReducedMotion);
  const [loading, setLoading] = useState(true);
  const [channel, setChannel] = useState<CreatorChannelProfile | null>(null);
  const [videos, setVideos] = useState<VlogItem[]>([]);
  const [activeTab, setActiveTab] = useState<'videos' | 'playlists'>('videos');
  const [following, setFollowing] = useState(false);

  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editHandle, setEditHandle] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editBannerUrl, setEditBannerUrl] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);
  const [isRestricted, setIsRestricted] = useState<boolean>(() =>
    getLocalUserSocialSettings(currentUser?.uid).restrictedUids.includes(creatorUid)
  );
  const [listMode, setListMode] = useState<'followers' | 'following' | null>(null);

  const isOwnChannel = Boolean(
    currentUser?.uid &&
      currentUser.uid !== 'guest' &&
      currentUser.uid !== 'local' &&
      !currentUser.uid.startsWith('joy_') &&
      currentUser.uid === creatorUid
  );

  useEffect(() => {
    if (!isOpen || !creatorUid) return;
    let active = true;
    setLoading(true);
    setEditing(false);
    setErrorMsg(null);
    setNoticeMsg(null);
    setFollowing(isFollowingCreator(creatorUid, currentUser?.uid));

    getCreatorChannelProfile(
      creatorUid,
      currentUser?.uid,
      creatorNameFallback,
      creatorAvatarFallback
    )
      .then((res) => {
        if (!active) return;
        setChannel(res.channel);
        setVideos(res.videos || []);
        setEditName(res.channel.channelName || creatorNameFallback);
        setEditHandle(res.channel.handle || '');
        setEditBio(res.channel.bio || '');
        setEditBannerUrl(res.channel.bannerUrl || '');
        setFollowing(
          typeof res.channel.isFollowing === 'boolean'
            ? res.channel.isFollowing
            : isFollowingCreator(creatorUid, currentUser?.uid)
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, creatorUid, currentUser?.uid, creatorNameFallback, creatorAvatarFallback]);

  if (!isOpen) return null;

  const playlists = playlistService.getPlaylists();
  const followedList = getFollowedCreators(isOwnChannel ? currentUser?.uid : creatorUid);

  const handleToggleFollow = () => {
    soundService.playClick();
    const creatorPrivacy = getLocalUserSocialSettings(creatorUid);
    if (!following && creatorPrivacy.whoCanFollow === 'nobody') {
      setErrorMsg('This creator has disabled new followers in their privacy settings.');
      return;
    }
    if (!following && creatorPrivacy.whoCanFollow === 'approval_required') {
      setNoticeMsg('Follow request recorded for creator approval.');
    }
    const res = toggleFollowCreator(creatorUid, currentUser?.uid);
    setFollowing(res.following);
    setChannel((prev) =>
      prev
        ? {
            ...prev,
            followersCount: Math.max(
              0,
              prev.followersCount + (res.following ? 1 : -1)
            ),
          }
        : prev
    );
    onFollowChanged?.();
  };

  const handleToggleRestrict = async () => {
    if (isOwnChannel) return;
    soundService.playClick();
    const nextRestricted = !isRestricted;
    await toggleRestrictUser(currentUser?.uid, creatorUid, nextRestricted);
    setIsRestricted(nextRestricted);
    setNoticeMsg(
      nextRestricted
        ? `${displayChannel.channelName} restricted. Their clips and comments are hidden from your feed.`
        : `Unrestricted ${displayChannel.channelName}.`
    );
  };

  const handleSaveChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwnChannel || savingProfile) return;
    setSavingProfile(true);
    setErrorMsg(null);
    setNoticeMsg(null);
    try {
      const cleanHandle = editHandle
        .trim()
        .replace(/^@+/, '')
        .replace(/[^a-zA-Z0-9_.-]/g, '')
        .slice(0, 32);
      const res = await updateCreatorChannelProfile(creatorUid, {
        channelName: editName.trim().slice(0, 60) || 'JoyEarn Creator',
        handle: cleanHandle || undefined,
        bio: editBio.trim().slice(0, 260),
        bannerUrl: editBannerUrl.trim().slice(0, 500),
      });
      if (!res.success) {
        setErrorMsg(res.error || 'Could not save channel profile.');
        return;
      }
      setChannel((prev) =>
        prev
          ? {
              ...prev,
              channelName: editName.trim() || prev.channelName,
              handle: cleanHandle || prev.handle,
              bio: editBio.trim(),
              bannerUrl: editBannerUrl.trim(),
            }
          : prev
      );
      setEditing(false);
      setNoticeMsg('Channel profile updated.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleBlock = () => {
    if (isOwnChannel) return;
    soundService.playClick();
    blockCreator(creatorUid);
    onBlockedCreator?.(creatorUid);
    onClose();
  };

  const handleShareProfile = async () => {
    soundService.playClick();
    const shareTitle = `${displayChannel.channelName} (@${displayChannel.handle}) on JoyEarn`;
    const shareUrl =
      typeof window !== 'undefined' ? window.location.origin : 'https://joyearn.app';
    if (typeof navigator !== 'undefined' && typeof (navigator as any).share === 'function') {
      try {
        await (navigator as any).share({ title: shareTitle, text: displayChannel.bio, url: shareUrl });
        setNoticeMsg('Creator profile shared!');
        return;
      } catch {}
    }
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`${shareTitle} - ${shareUrl}`);
      }
      setNoticeMsg('Creator link copied to clipboard!');
    } catch {
      setNoticeMsg('Share ready!');
    }
  };

  const handleReportCreator = async () => {
    if (isOwnChannel) return;
    soundService.playClick();
    const targetVideoId = videos[0]?.id;
    if (targetVideoId) {
      await reportVlog(targetVideoId, 'inappropriate clothing or content', currentUser?.uid || `Creator profile safety report (${creatorUid})`);
    }
    await submitUserSafetyReport({
      targetType: 'user',
      targetId: creatorUid,
      targetUid: creatorUid,
      targetName: displayChannel.channelName,
      reporterUid: currentUser?.uid || 'guest',
      reason: 'Creator profile safety report',
      details: `Reported from CreatorChannelModal (@${displayChannel.handle})`,
    });
    setNoticeMsg('Creator safety report submitted for moderation review.');
  };

  const totalLikes = videos.reduce((sum, v) => sum + (v.likeCount || 0), 0);

  const displayChannel = channel || {
    uid: creatorUid,
    channelName: creatorNameFallback,
    handle: creatorNameFallback.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 16) || 'creator',
    bio: 'JoyEarn creator sharing family-friendly videos.',
    photoURL: creatorAvatarFallback,
    bannerUrl: '',
    followersCount: following ? 1 : 0,
    followingCount: 0,
    totalViews: videos.reduce((sum, v) => sum + (v.viewCount || 0), 0),
    joinedAt: new Date().toISOString(),
    verifiedAdPartner: false,
    verifiedCreator: false,
  };

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-[105] bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 28, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-pink-100 max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* Top Cover Banner */}
        <div
          className="relative h-28 sm:h-32 shrink-0 bg-cover bg-center"
          style={{
            backgroundImage: displayChannel.bannerUrl
              ? `url(${displayChannel.bannerUrl})`
              : DEFAULT_BANNER_GRADIENT,
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
          <motion.button
            type="button"
            whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
            onClick={onClose}
            aria-label="Close channel"
            className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-xs"
          >
            <X className="w-5 h-5" />
          </motion.button>
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/45 text-white text-[11px] font-bold backdrop-blur-xs">
            {seniorMode ? 'کریئیٹر چینل' : 'Creator Channel'}
          </span>
        </div>

        {/* Channel Header Info */}
        <div className="px-4 pb-3 border-b border-pink-100 shrink-0">
          <div className="flex items-end justify-between gap-3 -mt-8 relative z-10">
            <div className="flex items-end gap-3 min-w-0">
              <motion.div
                initial={shouldReduceMotion ? false : { scale: 0.82, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 380, damping: 24, delay: 0.05 }}
                className="w-16 h-16 rounded-2xl ring-4 ring-white bg-pink-100 overflow-hidden shadow-md shrink-0 flex items-center justify-center"
              >
                {displayChannel.photoURL ? (
                  <img
                    src={displayChannel.photoURL}
                    alt={displayChannel.channelName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xl font-black text-[#ec0078]">
                    {displayChannel.channelName.charAt(0).toUpperCase()}
                  </span>
                )}
              </motion.div>
              <div className="min-w-0 pb-0.5">
                <h2 className="text-base font-black text-slate-900 truncate flex items-center gap-1">
                  <span className="truncate">{displayChannel.channelName}</span>
                  {(displayChannel.verifiedCreator || displayChannel.verifiedAdPartner) && (
                    <BadgeCheck
                      className="w-4 h-4 text-[#ec0078] shrink-0"
                      aria-label="Verified Creator"
                    />
                  )}
                </h2>
                <p className="text-xs font-bold text-[#ec0078] truncate">
                  @{displayChannel.handle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0 pb-0.5">
              <motion.button
                type="button"
                whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
                onClick={() => void handleShareProfile()}
                title="Share creator profile"
                aria-label="Share creator profile"
                className="min-w-[38px] min-h-[38px] rounded-full bg-pink-50 hover:bg-pink-100 text-[#ec0078] flex items-center justify-center"
              >
                <Share2 className="w-4 h-4" />
              </motion.button>
              {isOwnChannel ? (
                <motion.button
                  type="button"
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
                  onClick={() => setEditing((prev) => !prev)}
                  className="min-h-[40px] px-3.5 rounded-full bg-pink-50 hover:bg-pink-100 border border-pink-200 text-[#831843] text-xs font-extrabold flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{editing ? 'Cancel' : 'Edit Channel'}</span>
                </motion.button>
              ) : (
                <>
                  <motion.button
                    type="button"
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.93 }}
                    onClick={handleToggleFollow}
                    className={`min-h-[40px] px-4 rounded-full text-xs font-extrabold flex items-center gap-1.5 transition-colors ${
                      following
                        ? 'bg-pink-50 text-[#ec0078] border border-pink-200'
                        : 'bg-[#ec0078] text-white shadow-xs'
                    }`}
                  >
                    {following ? (
                      <UserCheck className="w-3.5 h-3.5" />
                    ) : (
                      <UserPlus className="w-3.5 h-3.5" />
                    )}
                    <span>{following ? 'Following' : 'Follow'}</span>
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
                    onClick={() => void handleReportCreator()}
                    title="Report creator"
                    aria-label="Report creator"
                    className="min-w-[38px] min-h-[38px] rounded-full bg-slate-100 hover:bg-amber-50 text-slate-600 hover:text-amber-600 flex items-center justify-center"
                  >
                    <Flag className="w-3.5 h-3.5" />
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
                    onClick={() => void handleToggleRestrict()}
                    title={isRestricted ? 'Unrestrict creator' : 'Restrict creator'}
                    aria-label={isRestricted ? 'Unrestrict creator' : 'Restrict creator'}
                    className={`min-w-[38px] min-h-[38px] rounded-full flex items-center justify-center ${
                      isRestricted
                        ? 'bg-purple-600 text-white'
                        : 'bg-slate-100 hover:bg-purple-50 text-slate-600 hover:text-purple-600'
                    }`}
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
                    onClick={handleBlock}
                    title="Block this creator"
                    aria-label="Block creator"
                    className="min-w-[38px] min-h-[38px] rounded-full bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 flex items-center justify-center"
                  >
                    <Ban className="w-4 h-4" />
                  </motion.button>
                </>
              )}
            </div>
          </div>

          {displayChannel.bio && !editing && (
            <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">
              {displayChannel.bio}
            </p>
          )}

          {/* Honest Stats Bar (Followers & Following clickable) */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, delay: 0.06 }}
            className="grid grid-cols-4 gap-1.5 mt-3 bg-pink-50/70 border border-pink-100 rounded-2xl p-2.5 text-center"
          >
            <button
              type="button"
              onClick={() => setListMode((prev) => (prev === 'followers' ? null : 'followers'))}
              className="rounded-xl hover:bg-pink-100/60 py-1 transition-colors"
            >
              <p className="text-xs font-black text-slate-900 tabular-nums flex items-center justify-center gap-1">
                <Users className="w-3.5 h-3.5 text-[#ec0078]" />
                <AnimatedNumber value={displayChannel.followersCount} reducedMotion={shouldReduceMotion} />
              </p>
              <p className="text-[10px] font-semibold text-slate-500">Followers</p>
            </button>
            <button
              type="button"
              onClick={() => setListMode((prev) => (prev === 'following' ? null : 'following'))}
              className="rounded-xl hover:bg-pink-100/60 py-1 transition-colors"
            >
              <p className="text-xs font-black text-slate-900 tabular-nums flex items-center justify-center gap-1">
                <UserCheck className="w-3.5 h-3.5 text-[#ec0078]" />
                <AnimatedNumber
                  value={Math.max(displayChannel.followingCount || 0, isOwnChannel ? followedList.length : 0)}
                  reducedMotion={shouldReduceMotion}
                />
              </p>
              <p className="text-[10px] font-semibold text-slate-500">Following</p>
            </button>
            <div className="py-1">
              <p className="text-xs font-black text-slate-900 tabular-nums flex items-center justify-center gap-1">
                <Heart className="w-3.5 h-3.5 text-[#ec0078]" />
                <AnimatedNumber value={totalLikes} reducedMotion={shouldReduceMotion} />
              </p>
              <p className="text-[10px] font-semibold text-slate-500">Total Likes</p>
            </div>
            <div className="py-1">
              <p className="text-xs font-black text-slate-900 tabular-nums flex items-center justify-center gap-1">
                <Eye className="w-3.5 h-3.5 text-[#ec0078]" />
                <AnimatedNumber value={displayChannel.totalViews} reducedMotion={shouldReduceMotion} />
              </p>
              <p className="text-[10px] font-semibold text-slate-500">Views</p>
            </div>
          </motion.div>

          {listMode && (
            <div className="mt-2.5 rounded-2xl border border-pink-200 bg-white p-3 space-y-2 text-left">
              <div className="flex items-center justify-between">
                <p className="text-xs font-black text-slate-900 capitalize">
                  {listMode === 'followers' ? 'Followers' : 'Following'}
                </p>
                <button
                  type="button"
                  onClick={() => setListMode(null)}
                  className="text-[11px] font-bold text-[#ec0078]"
                >
                  Close
                </button>
              </div>
              {listMode === 'following' ? (
                followedList.length === 0 ? (
                  <p className="text-[11px] text-slate-500">
                    No followed creators synced on this profile yet.
                  </p>
                ) : (
                  <div className="max-h-32 overflow-y-auto space-y-1">
                    {followedList.map((fUid) => (
                      <div
                        key={fUid}
                        className="flex items-center justify-between text-xs bg-pink-50/70 rounded-xl px-2.5 py-1.5"
                      >
                        <span className="font-bold text-slate-800 truncate">{fUid}</span>
                        <span className="text-[10px] font-semibold text-[#ec0078]">Following</span>
                      </div>
                    ))}
                  </div>
                )
              ) : (
                <p className="text-[11px] text-slate-600">
                  {displayChannel.followersCount === 0
                    ? 'No verified followers yet.'
                    : `${displayChannel.followersCount} ${displayChannel.followersCount === 1 ? 'person follows' : 'people follow'} @${displayChannel.handle}.`}
                </p>
              )}
            </div>
          )}

          <p className="mt-1.5 text-[10px] text-slate-400 flex items-center justify-end gap-1">
            <Calendar className="w-3 h-3" />
            <span>
              Joined{' '}
              {new Date(displayChannel.joinedAt || Date.now()).toLocaleDateString(undefined, {
                month: 'short',
                year: 'numeric',
              })}
            </span>
          </p>

          <AnimatePresence>
            {noticeMsg && (
              <motion.p
                initial={shouldReduceMotion ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="mt-2 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5"
              >
                {noticeMsg}
              </motion.p>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {errorMsg && (
              <motion.p
                initial={shouldReduceMotion ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="mt-2 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-1.5 flex items-center gap-1.5"
              >
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </motion.p>
            )}
          </AnimatePresence>

          {/* Owner Inline Edit Channel Form */}
          <AnimatePresence>
            {editing && isOwnChannel && (
              <motion.form
                initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
                transition={{ duration: 0.22 }}
                onSubmit={handleSaveChannel}
                className="mt-3 space-y-2.5 bg-pink-50/50 p-3 rounded-2xl border border-pink-100 overflow-hidden"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    maxLength={60}
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Channel Name"
                    className="rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 outline-hidden focus:border-[#ec0078]"
                  />
                  <input
                    type="text"
                    maxLength={32}
                    value={editHandle}
                    onChange={(e) => setEditHandle(e.target.value)}
                    placeholder="@handle"
                    className="rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 outline-hidden focus:border-[#ec0078]"
                  />
                </div>
                <textarea
                  rows={2}
                  maxLength={260}
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Tell viewers about your family-friendly channel..."
                  className="w-full rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs text-slate-900 outline-hidden focus:border-[#ec0078] resize-none"
                />
                <input
                  type="url"
                  maxLength={500}
                  value={editBannerUrl}
                  onChange={(e) => setEditBannerUrl(e.target.value)}
                  placeholder="Cover Banner Image URL (optional https://...)"
                  className="w-full rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs text-slate-900 outline-hidden focus:border-[#ec0078]"
                />
                <motion.button
                  type="submit"
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                  disabled={savingProfile}
                  className="w-full min-h-[40px] rounded-xl bg-[#ec0078] text-white text-xs font-black flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Check className="w-4 h-4" />
                  <span>{savingProfile ? 'Saving...' : 'Save Channel Changes'}</span>
                </motion.button>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Channel Tabs */}
          <div className="flex items-center gap-2 mt-3">
            <motion.button
              type="button"
              whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
              onClick={() => setActiveTab('videos')}
              className={`relative flex-1 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors ${
                activeTab === 'videos'
                  ? 'text-white'
                  : 'bg-pink-50 text-[#831843] hover:bg-pink-100'
              }`}
            >
              {activeTab === 'videos' &&
                (shouldReduceMotion ? (
                  <span className="absolute inset-0 rounded-xl bg-[#ec0078]" />
                ) : (
                  <motion.span
                    layoutId="creatorChannelTabPill"
                    transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-[#ec0078]"
                  />
                ))}
              <VideoIcon className="w-3.5 h-3.5 relative z-10" />
              <span className="relative z-10">Videos ({videos.length})</span>
            </motion.button>
            <motion.button
              type="button"
              whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
              onClick={() => setActiveTab('playlists')}
              className={`relative flex-1 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors ${
                activeTab === 'playlists'
                  ? 'text-white'
                  : 'bg-pink-50 text-[#831843] hover:bg-pink-100'
              }`}
            >
              {activeTab === 'playlists' &&
                (shouldReduceMotion ? (
                  <span className="absolute inset-0 rounded-xl bg-[#ec0078]" />
                ) : (
                  <motion.span
                    layoutId="creatorChannelTabPill"
                    transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-[#ec0078]"
                  />
                ))}
              <ListVideo className="w-3.5 h-3.5 relative z-10" />
              <span className="relative z-10">Playlists ({playlists.length})</span>
            </motion.button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="channel-loading"
                initial={shouldReduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                className="py-12 flex items-center justify-center gap-2 text-xs text-slate-500"
              >
                <Loader2 className="w-5 h-5 animate-spin text-[#ec0078]" />
                <span>Loading creator channel...</span>
              </motion.div>
            ) : activeTab === 'videos' ? (
              <motion.div
                key="channel-videos"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="space-y-3"
              >
                {videos.length === 0 ? (
                  <div className="py-10 text-center space-y-2">
                    <VideoIcon className="w-8 h-8 text-pink-300 mx-auto" />
                    <p className="text-sm font-bold text-slate-800">No published videos yet</p>
                    <p className="text-xs text-slate-500">
                      Videos published publicly by this creator will appear here.
                    </p>
                  </div>
                ) : (
                  videos.map((v, idx) => (
                    <motion.button
                      key={v.id}
                      type="button"
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: shouldReduceMotion ? 0 : Math.min(idx * 0.035, 0.25) }}
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                      onClick={() => {
                        onSelectVlog?.(v);
                        onClose();
                      }}
                      className="w-full flex items-start gap-3 p-2 rounded-2xl border border-pink-100 hover:bg-pink-50/50 text-left transition-colors group"
                    >
                      <span className="relative w-32 aspect-video rounded-xl overflow-hidden bg-slate-100 shrink-0 block">
                        <img
                          src={v.thumbnail}
                          alt={v.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute bottom-1 right-1 bg-black/75 text-white text-[10px] font-bold px-1.5 py-0.5 rounded tabular-nums">
                          {v.duration || 'Video'}
                        </span>
                        <span className="absolute inset-0 flex items-center justify-center">
                          <span className="w-7 h-7 rounded-full bg-black/50 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Play className="w-3.5 h-3.5 text-white fill-white ml-0.5" />
                          </span>
                        </span>
                      </span>
                      <span className="flex-1 min-w-0 block">
                        <span className="block text-xs font-extrabold text-slate-900 line-clamp-2 leading-snug">
                          {v.title}
                        </span>
                        <span className="block text-[11px] text-slate-500 mt-1 tabular-nums">
                          {v.viewCount || 0} views • {v.likeCount || 0} likes
                        </span>
                        {v.visibility && v.visibility !== 'public' && (
                          <span className="inline-block mt-1 px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold uppercase">
                            {v.visibility}
                          </span>
                        )}
                      </span>
                    </motion.button>
                  ))
                )}
              </motion.div>
            ) : (
              <motion.div
                key="channel-playlists"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="space-y-2.5"
              >
                {playlists.map((pl, idx) => (
                  <motion.div
                    key={pl.id}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: shouldReduceMotion ? 0 : idx * 0.04 }}
                    className="p-3 rounded-2xl border border-pink-100 bg-pink-50/40 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-white border border-pink-100 flex items-center justify-center text-lg shrink-0">
                        {pl.emoji}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-slate-900 truncate">{pl.name}</p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {pl.videoIds.length} videos
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
};

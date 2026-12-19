import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Edit3,
  Film,
  Grid,
  Heart,
  Image as ImageIcon,
  Images,
  Loader2,
  Mic,
  Plus,
  Settings,
  Trash2,
  User,
  Video,
  CheckCircle2,
  AlertCircle,
  X,
  Eye,
  Upload,
} from 'lucide-react';
import { AppUser } from '../types';
import {
  deleteVlog,
  getUserVlogs,
  updateCreatorChannelProfile,
  updateUserVlog,
  uploadProfilePhotoToCloudStorage,
  VlogItem,
} from '../services/vlogService';
import {
  readLocalProfilePrefs,
  writeLocalProfilePrefs,
} from '../services/guestProfileService';
import {
  ensureAuthenticatedFirebaseUser,
  ensureGuestOrAuthenticatedSession,
  isLegacyLocalProfileUid,
} from '../services/googleAuth';
import { isStaticOrWorkerOrigin } from '../services/platformApiService';
import { validateSelectedMediaFile } from '../services/cameraPermissionService';
import { soundService } from '../services/soundService';

export type ProfileContentTab = 'reels' | 'videos' | 'photos' | 'audio';

interface ProfilePageProps {
  currentUser: AppUser | null;
  guestSessionUid?: string | null;
  onOpenSettings: () => void;
  onOpenGalleryUpload: (file?: File) => void;
  onOpenCameraStudio?: () => void;
  onPostMutated?: () => void;
  onProfilePrefsChanged?: (prefs: { displayName: string; bio: string; photoURL: string }) => void;
  refreshTrigger?: number;
  seniorMode?: boolean;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  currentUser,
  guestSessionUid = null,
  onOpenSettings,
  onOpenGalleryUpload,
  onOpenCameraStudio,
  onPostMutated,
  onProfilePrefsChanged,
  refreshTrigger = 0,
  seniorMode = false,
}) => {
  const effectiveUid = currentUser?.uid || guestSessionUid || null;
  const prefsScopeUid = effectiveUid || 'guest';

  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const avatarAbortRef = useRef<boolean>(false);

  const [displayName, setDisplayName] = useState<string>(() => {
    const local = readLocalProfilePrefs(prefsScopeUid);
    return currentUser?.displayName || local.displayName || 'Guest';
  });
  const [bio, setBio] = useState<string>(() => {
    const local = readLocalProfilePrefs(prefsScopeUid);
    return local.bio || '';
  });
  const [photoURL, setPhotoURL] = useState<string>(() => {
    const local = readLocalProfilePrefs(prefsScopeUid);
    return currentUser?.photoURL || local.photoURL || '';
  });

  const [contentTab, setContentTab] = useState<ProfileContentTab>('reels');
  const [posts, setPosts] = useState<VlogItem[]>([]);
  const [loadingPosts, setLoadingPosts] = useState<boolean>(false);

  // Edit profile state
  const [isEditingProfile, setIsEditingProfile] = useState<boolean>(false);
  const [draftName, setDraftName] = useState<string>('');
  const [draftBio, setDraftBio] = useState<string>('');
  const [savingProfile, setSavingProfile] = useState<boolean>(false);

  // Avatar upload state
  const [avatarUploading, setAvatarUploading] = useState<boolean>(false);
  const [avatarProgress, setAvatarProgress] = useState<number>(0);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);

  // Feedback
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Post Edit / Delete modal states (inline, never window.confirm)
  const [editingPost, setEditingPost] = useState<VlogItem | null>(null);
  const [editPostTitle, setEditPostTitle] = useState<string>('');
  const [editPostDesc, setEditPostDesc] = useState<string>('');
  const [editPostVisibility, setEditPostVisibility] = useState<'public' | 'private' | 'unlisted'>('public');
  const [savingPostEdit, setSavingPostEdit] = useState<boolean>(false);

  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);
  const [deleteInFlight, setDeleteInFlight] = useState<boolean>(false);

  useEffect(() => {
    const local = readLocalProfilePrefs(prefsScopeUid);
    setDisplayName(currentUser?.displayName || local.displayName || 'Guest');
    setBio(local.bio || '');
    setPhotoURL(currentUser?.photoURL || local.photoURL || '');
  }, [prefsScopeUid, currentUser?.displayName, currentUser?.photoURL]);

  const loadPosts = useCallback(async () => {
    if (!effectiveUid || isLegacyLocalProfileUid(effectiveUid)) {
      setPosts([]);
      return;
    }
    setLoadingPosts(true);
    try {
      const items = await getUserVlogs(effectiveUid);
      setPosts(items);
    } catch {
      setPosts([]);
    } finally {
      setLoadingPosts(false);
    }
  }, [effectiveUid]);

  useEffect(() => {
    void loadPosts();
  }, [loadPosts, refreshTrigger]);

  const reels = useMemo(
    () =>
      posts.filter(
        (p) =>
          p.mediaKind !== 'photo' &&
          p.mediaKind !== 'carousel' &&
          p.mediaKind !== 'audio' &&
          p.videoType !== 'photo' &&
          p.videoType !== 'carousel' &&
          p.videoType !== 'audio' &&
          p.isShort !== false
      ),
    [posts]
  );
  const videos = useMemo(
    () =>
      posts.filter(
        (p) =>
          p.mediaKind !== 'photo' &&
          p.mediaKind !== 'carousel' &&
          p.mediaKind !== 'audio' &&
          p.videoType !== 'photo' &&
          p.videoType !== 'carousel' &&
          p.videoType !== 'audio' &&
          p.isShort === false
      ),
    [posts]
  );
  const photos = useMemo(
    () =>
      posts.filter(
        (p) =>
          p.mediaKind === 'photo' ||
          p.mediaKind === 'carousel' ||
          p.videoType === 'photo' ||
          p.videoType === 'carousel'
      ),
    [posts]
  );
  const audioPosts = useMemo(
    () => posts.filter((p) => p.mediaKind === 'audio' || p.videoType === 'audio'),
    [posts]
  );

  const visiblePosts =
    contentTab === 'reels'
      ? reels
      : contentTab === 'videos'
      ? videos
      : contentTab === 'photos'
      ? photos
      : audioPosts;

  const totalLikes = useMemo(
    () => posts.reduce((acc, p) => acc + (typeof p.likeCount === 'number' ? p.likeCount : 0), 0),
    [posts]
  );
  const totalViews = useMemo(
    () => posts.reduce((acc, p) => acc + (typeof p.viewCount === 'number' ? p.viewCount : 0), 0),
    [posts]
  );

  const handleOpenEditProfile = () => {
    soundService.playClick();
    setStatusMsg(null);
    setDraftName(displayName);
    setDraftBio(bio);
    setIsEditingProfile(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = draftName.trim().slice(0, 60) || 'Guest';
    const cleanBio = draftBio.trim().slice(0, 180);

    setSavingProfile(true);
    setStatusMsg(null);
    try {
      const nextPrefs = writeLocalProfilePrefs(prefsScopeUid, {
        displayName: cleanName,
        bio: cleanBio,
        photoURL,
      });
      setDisplayName(nextPrefs.displayName);
      setBio(nextPrefs.bio);
      onProfilePrefsChanged?.({
        displayName: nextPrefs.displayName,
        bio: nextPrefs.bio,
        photoURL: nextPrefs.photoURL,
      });

      if (effectiveUid && !isLegacyLocalProfileUid(effectiveUid)) {
        const res = await updateCreatorChannelProfile(effectiveUid, {
          channelName: cleanName,
          bio: cleanBio,
          photoURL: photoURL || undefined,
        });
        if (!res.success) {
          setStatusMsg({
            type: 'error',
            text: res.error || 'Profile saved locally; cloud sync is currently unavailable.',
          });
          setIsEditingProfile(false);
          return;
        }
      }

      soundService.playSuccess();
      setIsEditingProfile(false);
      setStatusMsg({ type: 'success', text: 'Profile updated successfully.' });
    } catch {
      setStatusMsg({
        type: 'error',
        text: 'Could not save profile changes right now. Please try again.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePickProfilePhoto = () => {
    if (avatarUploading) return;
    soundService.playClick();
    setStatusMsg(null);
    if (avatarInputRef.current) {
      avatarInputRef.current.value = '';
      avatarInputRef.current.click();
    }
  };

  const handleProfilePhotoSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validation = validateSelectedMediaFile(file, 'photo', 5);
    if (!validation.valid) {
      setStatusMsg({
        type: 'error',
        text: validation.error || 'Please pick a valid photo (JPG, PNG, or WebP) under 5 MB.',
      });
      return;
    }

    const preview = URL.createObjectURL(file);
    avatarAbortRef.current = false;
    setAvatarPreviewUrl(preview);
    setAvatarUploading(true);
    setAvatarProgress(5);
    setStatusMsg(null);

    try {
      let uploadUid: string | null = null;
      const authCheck = await ensureAuthenticatedFirebaseUser(effectiveUid, 'upload profile photo');
      if (authCheck.ok && authCheck.user) {
        uploadUid = authCheck.user.uid;
      } else if (!isStaticOrWorkerOrigin()) {
        const guestRes = await ensureGuestOrAuthenticatedSession();
        if (guestRes.ok && guestRes.uid) {
          uploadUid = guestRes.uid;
        }
      }

      if (!uploadUid) {
        setStatusMsg({
          type: 'error',
          text:
            authCheck.error ||
            'Cloud photo upload requires an active verified session (enable Anonymous sign-in in Firebase Console).',
        });
        return;
      }

      const uploadedUrl = await uploadProfilePhotoToCloudStorage(
        file,
        uploadUid,
        (pct) => {
          if (!avatarAbortRef.current) setAvatarProgress(pct);
        }
      );

      if (avatarAbortRef.current) return;

      const updatedPrefs = writeLocalProfilePrefs(uploadUid, {
        displayName,
        bio,
        photoURL: uploadedUrl,
      });
      setPhotoURL(updatedPrefs.photoURL);
      onProfilePrefsChanged?.({
        displayName: updatedPrefs.displayName,
        bio: updatedPrefs.bio,
        photoURL: updatedPrefs.photoURL,
      });
      await updateCreatorChannelProfile(uploadUid, { photoURL: uploadedUrl });
      soundService.playSuccess();
      setStatusMsg({ type: 'success', text: 'Profile photo updated.' });
    } catch (err: any) {
      if (!avatarAbortRef.current) {
        setStatusMsg({
          type: 'error',
          text: err?.message || 'Profile photo upload failed. Please try again.',
        });
      }
    } finally {
      setAvatarUploading(false);
      setAvatarProgress(0);
      setAvatarPreviewUrl(null);
      try {
        URL.revokeObjectURL(preview);
      } catch {}
    }
  };

  const handleCancelAvatarUpload = () => {
    avatarAbortRef.current = true;
    setAvatarUploading(false);
    setAvatarProgress(0);
    setAvatarPreviewUrl(null);
    setStatusMsg({ type: 'error', text: 'Photo upload cancelled.' });
  };

  const openEditPost = (post: VlogItem) => {
    soundService.playClick();
    setStatusMsg(null);
    setEditingPost(post);
    setEditPostTitle(post.title || '');
    setEditPostDesc(post.description || '');
    setEditPostVisibility(post.visibility || 'public');
  };

  const handleSavePostEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;
    const ownerUid = effectiveUid;
    if (!ownerUid || editingPost.uid !== ownerUid) {
      setStatusMsg({ type: 'error', text: 'You can only edit your own posts.' });
      setEditingPost(null);
      return;
    }

    setSavingPostEdit(true);
    try {
      const res = await updateUserVlog({
        vlogId: editingPost.id,
        uid: ownerUid,
        title: editPostTitle,
        description: editPostDesc,
        visibility: editPostVisibility,
      });
      if (!res.success) {
        setStatusMsg({ type: 'error', text: res.error || 'Could not update post.' });
        return;
      }
      setEditingPost(null);
      soundService.playSuccess();
      setStatusMsg({ type: 'success', text: 'Post updated.' });
      await loadPosts();
      onPostMutated?.();
    } finally {
      setSavingPostEdit(false);
    }
  };

  const handleConfirmDeletePost = async (post: VlogItem) => {
    if (!effectiveUid || post.uid !== effectiveUid) {
      setStatusMsg({ type: 'error', text: 'You can only delete your own posts.' });
      setDeletingPostId(null);
      return;
    }
    setDeleteInFlight(true);
    try {
      const ok = await deleteVlog(post.id);
      if (!ok) {
        setStatusMsg({ type: 'error', text: 'Could not delete post right now.' });
        return;
      }
      setDeletingPostId(null);
      soundService.playClick();
      setStatusMsg({ type: 'success', text: 'Post deleted.' });
      await loadPosts();
      onPostMutated?.();
    } finally {
      setDeleteInFlight(false);
    }
  };

  const displayedAvatar = avatarPreviewUrl || photoURL;

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-28">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 px-4 py-3 bg-slate-950/90 backdrop-blur-md border-b border-white/10 flex items-center justify-between">
        <div>
          <h1 className="text-base font-black tracking-tight text-white">
            {seniorMode ? 'پروفائل' : 'Profile'}
          </h1>
          <p className="text-[11px] text-pink-300/80 font-medium">
            {currentUser?.email ? 'Synced JoyEarn Account' : 'Guest Profile'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenGalleryUpload()}
            aria-label="Upload photo or video"
            className="w-9 h-9 rounded-full bg-gradient-to-r from-[#ec0078] to-purple-600 text-white flex items-center justify-center shadow-lg shadow-pink-600/25 active:scale-95 transition-transform"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open Settings"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-slate-100 flex items-center justify-center active:scale-95 transition-transform"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Hidden System Photo Picker for Avatar */}
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/*"
        onChange={handleProfilePhotoSelected}
        className="hidden"
      />

      {/* Profile Hero */}
      <section className="px-4 pt-6 pb-4 text-center space-y-3">
        <div className="relative inline-block">
          <div className="w-24 h-24 rounded-full p-[3px] bg-gradient-to-tr from-[#ec0078] via-purple-500 to-fuchsia-400 shadow-lg shadow-purple-700/30 mx-auto">
            <div className="w-full h-full rounded-full overflow-hidden bg-slate-900 flex items-center justify-center">
              {displayedAvatar ? (
                <img
                  src={displayedAvatar}
                  alt={displayName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-10 h-10 text-pink-300" />
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handlePickProfilePhoto}
            disabled={avatarUploading}
            aria-label="Change profile photo"
            className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#ec0078] hover:bg-pink-500 text-white border-2 border-slate-950 flex items-center justify-center shadow-md disabled:opacity-60"
          >
            {avatarUploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Camera className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {avatarUploading && (
          <div className="max-w-xs mx-auto bg-white/5 border border-pink-500/30 rounded-xl p-2.5 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-pink-300">
              <span>Uploading photo...</span>
              <span className="tabular-nums">{avatarProgress}%</span>
            </div>
            <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#ec0078] to-purple-500 transition-all"
                style={{ width: `${Math.max(4, avatarProgress)}%` }}
              />
            </div>
            <button
              type="button"
              onClick={handleCancelAvatarUpload}
              className="text-[11px] font-bold text-rose-300 hover:text-rose-200"
            >
              Cancel Upload
            </button>
          </div>
        )}

        <div className="space-y-1">
          <h2 className="text-xl font-black text-white">{displayName}</h2>
          <p className="text-xs text-slate-300 max-w-xs mx-auto leading-relaxed">
            {bio || 'Welcome to your JoyEarn profile. Upload photos, videos, or Reels anytime.'}
          </p>
        </div>

        {/* Genuine Stats Only (Zero fake followers or fabricated metrics) */}
        <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto pt-2">
          <div className="rounded-2xl bg-white/5 border border-white/10 py-2.5 px-2">
            <div className="text-lg font-black text-white tabular-nums">{posts.length}</div>
            <div className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Posts</div>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/10 py-2.5 px-2">
            <div className="text-lg font-black text-pink-400 tabular-nums">{totalLikes}</div>
            <div className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Likes</div>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/10 py-2.5 px-2">
            <div className="text-lg font-black text-purple-300 tabular-nums">{totalViews}</div>
            <div className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Views</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            onClick={handleOpenEditProfile}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-black text-white inline-flex items-center gap-1.5"
          >
            <Edit3 className="w-3.5 h-3.5 text-pink-400" />
            <span>Edit Profile</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenGalleryUpload()}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#ec0078] to-purple-600 text-xs font-black text-white inline-flex items-center gap-1.5 shadow-lg shadow-pink-600/25"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Media</span>
          </button>
        </div>

        {/* Status Toast/Banner */}
        {statusMsg && (
          <div
            className={`mx-auto max-w-sm rounded-xl px-3 py-2 text-xs font-semibold flex items-center gap-2 text-left border ${
              statusMsg.type === 'success'
                ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                : 'bg-rose-950/60 border-rose-500/40 text-rose-200'
            }`}
          >
            {statusMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            )}
            <span className="flex-1">{statusMsg.text}</span>
            <button
              type="button"
              onClick={() => setStatusMsg(null)}
              aria-label="Dismiss message"
              className="text-slate-300 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* Content Tabs: Reels / Videos / Photos / Audio */}
      <div className="border-y border-white/10 grid grid-cols-4 bg-slate-950">
        {(
          [
            { id: 'reels', label: 'Reels', count: reels.length, Icon: Film },
            { id: 'videos', label: 'Videos', count: videos.length, Icon: Video },
            { id: 'photos', label: 'Photos', count: photos.length, Icon: ImageIcon },
            { id: 'audio', label: 'Audio', count: audioPosts.length, Icon: Mic },
          ] as const
        ).map(({ id, label, count, Icon }) => {
          const active = contentTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                soundService.playClick();
                setContentTab(id);
              }}
              className={`py-3 text-[11px] font-black flex items-center justify-center gap-1 border-b-2 transition-colors ${
                active
                  ? 'border-[#ec0078] text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#ec0078]' : ''}`} />
              <span>{label}</span>
              <span className="text-[10px] text-slate-400 tabular-nums">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Content Grid / Empty State */}
      <section className="p-3">
        {loadingPosts ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin text-pink-400" />
            <span className="text-xs font-semibold">Loading your posts...</span>
          </div>
        ) : visiblePosts.length === 0 ? (
          <div className="py-12 px-6 text-center space-y-3 rounded-2xl bg-white/[0.03] border border-dashed border-white/15">
            <div className="w-12 h-12 rounded-2xl bg-pink-600/20 border border-pink-500/30 flex items-center justify-center mx-auto">
              <Grid className="w-6 h-6 text-pink-400" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-black text-white">
                {contentTab === 'reels'
                  ? 'No Reels Uploaded Yet'
                  : contentTab === 'videos'
                  ? 'No Videos Uploaded Yet'
                  : contentTab === 'photos'
                  ? 'No Photos Uploaded Yet'
                  : 'No Voice Posts Uploaded Yet'}
              </h3>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Tap Upload Media to pick a real{' '}
                {contentTab === 'photos'
                  ? 'photo or carousel'
                  : contentTab === 'audio'
                  ? 'voice or audio clip'
                  : 'video'}{' '}
                from your device.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onOpenGalleryUpload()}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#ec0078] to-purple-600 text-xs font-black text-white inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>
                  Upload{' '}
                  {contentTab === 'photos'
                    ? 'Photo'
                    : contentTab === 'audio'
                    ? 'Audio'
                    : 'Video'}
                </span>
              </button>
              {contentTab !== 'photos' && contentTab !== 'audio' && onOpenCameraStudio && (
                <button
                  type="button"
                  onClick={onOpenCameraStudio}
                  className="px-4 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-black text-white inline-flex items-center gap-1.5"
                >
                  <Camera className="w-3.5 h-3.5 text-pink-400" />
                  <span>Record</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {visiblePosts.map((post) => {
              const isCarousel =
                post.mediaKind === 'carousel' ||
                post.videoType === 'carousel' ||
                (Array.isArray(post.photoUrls) && post.photoUrls.length > 1);
              const isPhoto =
                isCarousel || post.mediaKind === 'photo' || post.videoType === 'photo';
              const isAudio = post.mediaKind === 'audio' || post.videoType === 'audio';
              const coverPhoto =
                (Array.isArray(post.photoUrls) && post.photoUrls[0]) ||
                post.videoUrl ||
                post.thumbnail;
              const isOwner = Boolean(effectiveUid && post.uid === effectiveUid);
              const isConfirmingDelete = deletingPostId === post.id;

              return (
                <div
                  key={post.id}
                  className="rounded-2xl overflow-hidden bg-slate-900 border border-white/10 flex flex-col"
                >
                  <div className="relative aspect-[4/5] bg-black overflow-hidden">
                    {isAudio ? (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#2b0933] via-purple-950 to-slate-950 px-3 text-center">
                        <div className="w-12 h-12 rounded-full bg-[#ec0078]/25 border border-pink-400/50 flex items-center justify-center">
                          <Mic className="w-6 h-6 text-pink-300" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-pink-200">
                          Voice Post
                        </span>
                      </div>
                    ) : isPhoto && coverPhoto ? (
                      <img
                        src={coverPhoto}
                        alt={post.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    ) : post.thumbnail ? (
                      <img
                        src={post.thumbnail}
                        alt={post.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-900">
                        <Video className="w-8 h-8 text-slate-600" />
                      </div>
                    )}
                    {isCarousel && (
                      <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded-md bg-black/70 backdrop-blur-xs border border-white/15 text-[10px] font-black text-white inline-flex items-center gap-1">
                        <Images className="w-3 h-3 text-pink-300" />
                        <span>{post.photoUrls?.length || 1}</span>
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex items-center justify-between text-[10px] font-bold text-white">
                      <span className="inline-flex items-center gap-1">
                        <Heart className="w-3 h-3 text-pink-400" />
                        {post.likeCount || 0}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Eye className="w-3 h-3 text-slate-300" />
                        {post.viewCount || 0}
                      </span>
                    </div>
                  </div>
                  <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-bold text-white line-clamp-1">{post.title}</p>
                      <p className="text-[10px] text-slate-400 capitalize">{post.visibility || 'public'}</p>
                    </div>
                    {isOwner && (
                      isConfirmingDelete ? (
                        <div className="flex items-center gap-1.5 pt-1">
                          <button
                            type="button"
                            disabled={deleteInFlight}
                            onClick={() => void handleConfirmDeletePost(post)}
                            className="flex-1 py-1 rounded-lg bg-rose-600 text-[10px] font-black text-white disabled:opacity-60"
                          >
                            {deleteInFlight ? 'Deleting...' : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            disabled={deleteInFlight}
                            onClick={() => setDeletingPostId(null)}
                            className="flex-1 py-1 rounded-lg bg-white/10 text-[10px] font-bold text-slate-200"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 pt-1">
                          <button
                            type="button"
                            onClick={() => openEditPost(post)}
                            className="flex-1 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[10px] font-bold text-slate-100 inline-flex items-center justify-center gap-1"
                          >
                            <Edit3 className="w-3 h-3 text-pink-400" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingPostId(post.id)}
                            className="flex-1 py-1 rounded-lg bg-rose-950/60 hover:bg-rose-900/70 border border-rose-500/30 text-[10px] font-bold text-rose-200 inline-flex items-center justify-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" /> Delete
                          </button>
                        </div>
                      )
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Edit Profile Modal */}
      {isEditingProfile && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => !savingProfile && setIsEditingProfile(false)}
        >
          <form
            onSubmit={handleSaveProfile}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-slate-900 border border-white/15 rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white">Edit Profile</h3>
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="profile-display-name" className="text-xs font-bold text-slate-200">
                Display Name
              </label>
              <input
                id="profile-display-name"
                type="text"
                maxLength={60}
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="Guest"
                className="w-full rounded-xl bg-slate-950 border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#ec0078]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="profile-bio" className="text-xs font-bold text-slate-200">
                Bio
              </label>
              <textarea
                id="profile-bio"
                rows={3}
                maxLength={180}
                value={draftBio}
                onChange={(e) => setDraftBio(e.target.value)}
                placeholder="Tell viewers about yourself..."
                className="w-full rounded-xl bg-slate-950 border border-white/15 px-3.5 py-2.5 text-sm text-white resize-none focus:outline-none focus:border-[#ec0078]"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="flex-1 py-2.5 rounded-xl bg-white/10 text-xs font-bold text-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingProfile}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#ec0078] to-purple-600 text-xs font-black text-white disabled:opacity-60"
              >
                {savingProfile ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Post Modal */}
      {editingPost && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => !savingPostEdit && setEditingPost(null)}
        >
          <form
            onSubmit={handleSavePostEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-slate-900 border border-white/15 rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white">Edit Post</h3>
              <button
                type="button"
                onClick={() => setEditingPost(null)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="edit-post-title" className="text-xs font-bold text-slate-200">
                Title
              </label>
              <input
                id="edit-post-title"
                type="text"
                maxLength={120}
                value={editPostTitle}
                onChange={(e) => setEditPostTitle(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#ec0078]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="edit-post-desc" className="text-xs font-bold text-slate-200">
                Description
              </label>
              <textarea
                id="edit-post-desc"
                rows={3}
                maxLength={400}
                value={editPostDesc}
                onChange={(e) => setEditPostDesc(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-white/15 px-3.5 py-2.5 text-sm text-white resize-none focus:outline-none focus:border-[#ec0078]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="edit-post-visibility" className="text-xs font-bold text-slate-200">
                Visibility
              </label>
              <select
                id="edit-post-visibility"
                value={editPostVisibility}
                onChange={(e) =>
                  setEditPostVisibility(e.target.value as 'public' | 'private' | 'unlisted')
                }
                className="w-full rounded-xl bg-slate-950 border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#ec0078]"
              >
                <option value="public">Public</option>
                <option value="unlisted">Unlisted</option>
                <option value="private">Private</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditingPost(null)}
                className="flex-1 py-2.5 rounded-xl bg-white/10 text-xs font-bold text-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingPostEdit}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#ec0078] to-purple-600 text-xs font-black text-white disabled:opacity-60"
              >
                {savingPostEdit ? 'Saving...' : 'Save Post'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

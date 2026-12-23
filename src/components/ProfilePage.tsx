import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Edit3,
  EyeOff,
  Film,
  Grid,
  Heart,
  Image as ImageIcon,
  Images,
  Loader2,
  Lock,
  Mic,
  MoreHorizontal,
  Play,
  Plus,
  Settings,
  Trash2,
  User,
  Video,
  CheckCircle2,
  AlertCircle,
  X,
  Eye,
} from 'lucide-react';
import { JOYEARN_OWNER_EMAIL } from '../../shared/adPlatformValidation';
import { appSettingsService } from '../services/appSettingsService';
import { AppUser } from '../types';
import {
  deleteVlog,
  getUserVlogs,
  submitVlog,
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
  ensureGuestOrAuthenticatedSession,
  isLegacyLocalProfileUid,
} from '../services/googleAuth';
import {
  sniffMediaMimeFromFile,
  validateSelectedMediaFile,
} from '../services/cameraPermissionService';
import { soundService } from '../services/soundService';
import { AdBannerSlot } from './AdBannerSlot';
import { MediaPostCarousel } from './MediaPostCarousel';

export type ProfileContentTab = 'reels' | 'videos' | 'photos' | 'audio';

interface ProfilePageProps {
  currentUser: AppUser | null;
  guestSessionUid?: string | null;
  onOpenSettings: () => void;
  onOpenGalleryUpload: (file?: File) => void;
  onOpenCameraStudio?: () => void;
  onOpenAuth?: () => void;
  onPostMutated?: () => void;
  onProfilePrefsChanged?: (prefs: { displayName: string; bio: string; photoURL: string }) => void;
  refreshTrigger?: number;
  seniorMode?: boolean;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  currentUser,
  guestSessionUid = null,
  onOpenSettings,
  onOpenAuth,
  onPostMutated,
  onProfilePrefsChanged,
  refreshTrigger = 0,
  seniorMode = false,
}) => {
  const effectiveUid = currentUser?.uid || guestSessionUid || null;
  const prefsScopeUid = effectiveUid || 'guest';
  const activeOwnerEmail = (
    appSettingsService.getSettings().general?.ownerEmail || JOYEARN_OWNER_EMAIL
  )
    .trim()
    .toLowerCase();
  const isAuthorizedAdmin = Boolean(
    currentUser?.email &&
      (currentUser.email.trim().toLowerCase() === JOYEARN_OWNER_EMAIL.toLowerCase() ||
        currentUser.email.trim().toLowerCase() === activeOwnerEmail)
  );

  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const avatarAbortRef = useRef<boolean>(false);
  const pendingQuickRetryRef = useRef<boolean>(false);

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

  const [postMenuTarget, setPostMenuTarget] = useState<VlogItem | null>(null);
  const [confirmDeletePost, setConfirmDeletePost] = useState<VlogItem | null>(null);
  const [deleteInFlight, setDeleteInFlight] = useState<boolean>(false);
  const [failedPostThumbIds, setFailedPostThumbIds] = useState<Record<string, boolean>>({});

  // Simple Profile "+" -> Native Gallery -> Preview (Next) -> Optional Caption -> Publish flow
  type QuickMediaItem = {
    id: string;
    file: File;
    previewUrl: string;
    kind: 'photo' | 'video';
  };
  const quickGalleryInputRef = useRef<HTMLInputElement | null>(null);
  const quickAppendModeRef = useRef<boolean>(false);
  const quickPublishLockRef = useRef<boolean>(false);
  const quickAttemptIdRef = useRef<string | null>(null);
  const quickUploadedRef = useRef<{ url: string; storagePath?: string } | null>(null);
  const [quickItems, setQuickItems] = useState<QuickMediaItem[]>([]);
  const [quickStep, setQuickStep] = useState<'closed' | 'preview' | 'caption'>('closed');
  const [quickCaption, setQuickCaption] = useState<string>('');
  const [quickUploading, setQuickUploading] = useState<boolean>(false);
  const [quickProgress, setQuickProgress] = useState<number>(0);
  const [quickError, setQuickError] = useState<string | null>(null);
  const [failedPreviewIds, setFailedPreviewIds] = useState<Record<string, boolean>>({});
  const [viewingPost, setViewingPost] = useState<VlogItem | null>(null);

  const revokeQuickItems = useCallback((items: QuickMediaItem[]) => {
    items.forEach((it) => {
      if (it.previewUrl.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(it.previewUrl);
        } catch {}
      }
    });
  }, []);

  const closeQuickFlow = useCallback(() => {
    if (quickPublishLockRef.current) return;
    setQuickItems((prev) => {
      revokeQuickItems(prev);
      return [];
    });
    setQuickStep('closed');
    setQuickCaption('');
    setQuickProgress(0);
    setQuickError(null);
    setFailedPreviewIds({});
    quickAttemptIdRef.current = null;
    quickUploadedRef.current = null;
  }, [revokeQuickItems]);

  const handleOpenQuickGallery = (append = false) => {
    soundService.playClick();
    setQuickError(null);
    quickAppendModeRef.current = append;
    if (quickGalleryInputRef.current) {
      quickGalleryInputRef.current.value = '';
      quickGalleryInputRef.current.click();
    }
  };

  const handleQuickFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    // CRITICAL Android WebView fix: copy the live FileList BEFORE clearing input.value!
    // Clearing e.target.value first wipes FileList.length to 0 in Chromium WebView.
    const inputEl = e.currentTarget || e.target;
    const incoming = inputEl.files ? Array.from(inputEl.files) : [];
    inputEl.value = '';
    if (incoming.length === 0) return;

    const maxItems = 10;
    const isAppend = quickAppendModeRef.current;
    const currentCount = isAppend ? quickItems.length : 0;
    const available = maxItems - currentCount;
    if (available <= 0) {
      setQuickError(`You can select up to ${maxItems} items per post.`);
      setQuickStep('preview');
      return;
    }

    const accepted: QuickMediaItem[] = [];
    let firstReject: string | null = null;
    for (const rawFile of incoming.slice(0, available)) {
      let mime = (rawFile.type || '').split(';')[0].trim().toLowerCase();
      if (mime === 'application/octet-stream') mime = '';
      let isVideo = mime.startsWith('video/') || /\.(mp4|mov|m4v|webm|3gp|mkv)$/i.test(rawFile.name || '');
      let isPhoto = mime.startsWith('image/') || /\.(jpe?g|png|webp|gif|heic|heif)$/i.test(rawFile.name || '');

      let fileToUse = rawFile;
      if (!isVideo && !isPhoto) {
        const sniffed = await sniffMediaMimeFromFile(rawFile);
        if (sniffed) {
          mime = sniffed;
          isVideo = sniffed.startsWith('video/');
          isPhoto = sniffed.startsWith('image/');
          const fallbackExt = isVideo
            ? sniffed.includes('quicktime') ? 'mov' : sniffed.includes('webm') ? 'webm' : 'mp4'
            : sniffed.includes('png') ? 'png' : sniffed.includes('webp') ? 'webp' : 'jpg';
          const safeName = rawFile.name && /\.[a-z0-9]+$/i.test(rawFile.name)
            ? rawFile.name
            : `${rawFile.name || `gallery_${Date.now()}`}.${fallbackExt}`;
          try {
            fileToUse = new File([rawFile], safeName, {
              type: sniffed,
              lastModified: rawFile.lastModified || Date.now(),
            });
          } catch {
            fileToUse = rawFile;
          }
        }
      }

      if (!isVideo && !isPhoto) {
        if (!firstReject) {
          firstReject = 'Please select photo (JPG, PNG, WebP) or video (MP4, MOV, WebM, 3GP) files.';
        }
        continue;
      }

      const check = validateSelectedMediaFile(fileToUse, isVideo ? 'video' : 'photo', isVideo ? undefined : 10);
      if (!check.valid) {
        if (!firstReject) firstReject = check.error || 'Selected file could not be added.';
        continue;
      }
      accepted.push({
        id: `qm_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        file: fileToUse,
        previewUrl: URL.createObjectURL(fileToUse),
        kind: isVideo ? 'video' : 'photo',
      });
    }

    if (accepted.length === 0) {
      if (currentCount === 0) {
        setStatusMsg({
          type: 'error',
          text: firstReject || 'No supported photo or video files were selected.',
        });
      } else {
        setQuickError(firstReject || 'No supported photo or video files were added.');
        setQuickStep('preview');
      }
      return;
    }

    quickAttemptIdRef.current = null;
    quickUploadedRef.current = null;
    if (!isAppend) {
      setFailedPreviewIds({});
      setQuickItems((prev) => {
        revokeQuickItems(prev);
        return accepted;
      });
    } else {
      setQuickItems((prev) => [...prev, ...accepted].slice(0, maxItems));
    }
    setQuickError(firstReject);
    setQuickStep('preview');
  };

  const handleRemoveQuickItem = (itemId: string) => {
    if (quickPublishLockRef.current) return;
    setQuickItems((prev) => {
      const target = prev.find((it) => it.id === itemId);
      if (target && target.previewUrl.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(target.previewUrl);
        } catch {}
      }
      const next = prev.filter((it) => it.id !== itemId);
      quickUploadedRef.current = null;
      quickAttemptIdRef.current = null;
      if (next.length === 0) {
        setQuickStep('closed');
        setQuickCaption('');
        setQuickError(null);
      }
      return next;
    });
  };

  const handleQuickPublish = async () => {
    if (quickPublishLockRef.current || quickItems.length === 0) return;
    quickPublishLockRef.current = true;
    setQuickUploading(true);
    setQuickProgress(2);
    setQuickError(null);

    try {
      const guestRes = await ensureGuestOrAuthenticatedSession();
      if (!guestRes.ok || !guestRes.uid) {
        if (onOpenAuth) {
          pendingQuickRetryRef.current = true;
          onOpenAuth();
        }
        setQuickError(guestRes.error || 'Unable to establish a Cloudflare guest session right now.');
        setQuickUploading(false);
        quickPublishLockRef.current = false;
        return;
      }

      if (!quickAttemptIdRef.current) {
        quickAttemptIdRef.current = `vlog_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      }
      const vlogId = quickAttemptIdRef.current;
      const verifiedUid = guestRes.uid;
      const caption = quickCaption.trim().slice(0, 120);
      const isSingle = quickItems.length === 1;
      const singleItem = quickItems[0];

      const res = await submitVlog({
        uid: verifiedUid,
        creatorName: displayName || currentUser?.displayName || 'Guest',
        creatorPhotoURL: photoURL || currentUser?.photoURL || '',
        title: caption,
        description: '',
        category: 'other',
        vlogId,
        idempotencyKey: `pub_${verifiedUid}_${vlogId}`,
        allowEmptyCaption: true,
        mediaKind: isSingle
          ? singleItem.kind === 'video'
            ? 'video'
            : 'photo'
          : 'carousel',
        videoType: isSingle
          ? singleItem.kind === 'video'
            ? 'upload'
            : 'photo'
          : 'carousel',
        videoBlob: isSingle && singleItem.kind === 'video' ? singleItem.file : undefined,
        photoBlob: isSingle && singleItem.kind === 'photo' ? singleItem.file : undefined,
        photoBlobs: !isSingle ? quickItems.map((it) => it.file) : undefined,
        isShort: isSingle && singleItem.kind === 'video',
        visibility: 'public',
        commentPrivacy: 'public',
        existingUploadedVideoUrl: isSingle ? quickUploadedRef.current?.url : undefined,
        existingStoragePath: isSingle ? quickUploadedRef.current?.storagePath : undefined,
        onUploadProgress: (pct) => setQuickProgress(pct),
      });

      if (!res.success || !res.vlog) {
        if (isSingle && res.uploadedVideoUrl) {
          quickUploadedRef.current = {
            url: res.uploadedVideoUrl,
            storagePath: res.storagePath,
          };
        }
        setQuickError(res.error || 'Upload failed. Please tap Publish to retry.');
        setQuickUploading(false);
        quickPublishLockRef.current = false;
        return;
      }

      soundService.playFanfare();
      const targetTab: ProfileContentTab =
        isSingle && singleItem.kind === 'video' ? 'reels' : 'photos';
      setContentTab(targetTab);
      setPosts((prev) => [res.vlog!, ...prev.filter((p) => p.id !== res.vlog!.id)]);
      setStatusMsg({ type: 'success', text: 'Published to your profile and public feed.' });
      setQuickItems((prev) => {
        revokeQuickItems(prev);
        return [];
      });
      setQuickStep('closed');
      setQuickCaption('');
      setQuickProgress(0);
      quickAttemptIdRef.current = null;
      quickUploadedRef.current = null;
      onPostMutated?.();
      void loadPosts();
    } catch (err: any) {
      setQuickError(err?.message || 'Upload failed. Please tap Publish to retry.');
    } finally {
      setQuickUploading(false);
      quickPublishLockRef.current = false;
    }
  };

  useEffect(() => {
    if (currentUser?.uid && pendingQuickRetryRef.current && quickItems.length > 0 && !quickUploading) {
      pendingQuickRetryRef.current = false;
      void handleQuickPublish();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.uid]);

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
      const guestRes = await ensureGuestOrAuthenticatedSession();
      if (guestRes.ok && guestRes.uid) {
        uploadUid = guestRes.uid;
      }

      if (!uploadUid) {
        setStatusMsg({
          type: 'error',
          text:
            guestRes.error ||
            'Unable to connect to the Cloudflare session service. Please check your connection and try again.',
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

  const formatPostDateShort = (iso?: string): string => {
    if (!iso) return '';
    const ts = new Date(iso).getTime();
    if (!Number.isFinite(ts)) return '';
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return 'Just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
    try {
      return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    } catch {
      return '';
    }
  };

  const openEditPost = (post: VlogItem) => {
    soundService.playClick();
    setStatusMsg(null);
    setPostMenuTarget(null);
    setEditingPost(post);
    setEditPostTitle(post.title || '');
    setEditPostDesc(post.description || '');
    setEditPostVisibility(post.visibility || 'public');
  };

  const handleSavePostEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;
    const ownerUid = effectiveUid;
    const canManage = Boolean((ownerUid && editingPost.uid === ownerUid) || isAuthorizedAdmin);
    if (!canManage || !ownerUid) {
      setStatusMsg({ type: 'error', text: 'You can only edit your own posts.' });
      setEditingPost(null);
      return;
    }

    setSavingPostEdit(true);
    try {
      const res = await updateUserVlog({
        vlogId: editingPost.id,
        uid: editingPost.uid || ownerUid,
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
    const canManage = Boolean((effectiveUid && post.uid === effectiveUid) || isAuthorizedAdmin);
    if (!canManage) {
      setStatusMsg({ type: 'error', text: 'You can only delete your own posts.' });
      setConfirmDeletePost(null);
      return;
    }
    setDeleteInFlight(true);
    try {
      const ok = await deleteVlog(post.id);
      if (!ok) {
        setStatusMsg({ type: 'error', text: 'Could not delete post right now.' });
        return;
      }
      setConfirmDeletePost(null);
      setPostMenuTarget(null);
      setViewingPost((prev) => (prev?.id === post.id ? null : prev));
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
            {currentUser?.email ? 'Synced JoyEarn Account' : 'JoyEarn Profile'}
          </p>
        </div>
        <div className="flex items-center gap-2">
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

      {/* Hidden Native Mobile Gallery Picker (Single, Multi-Photo, Multi-Video & Mixed; NO capture) */}
      <input
        ref={quickGalleryInputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm,video/3gpp,image/*,video/*"
        onChange={handleQuickFilesSelected}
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
          {bio && bio.trim().length > 0 && (
            <p className="text-xs text-slate-300 max-w-xs mx-auto leading-relaxed">
              {bio}
            </p>
          )}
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

      {/* Published Posts — Clean TikTok-inspired Pink / White / Black Grid */}
      <section className="px-3.5 py-4 max-w-6xl mx-auto">
        {loadingPosts ? (
          <div className="py-14 flex flex-col items-center justify-center gap-2.5 text-neutral-400">
            <Loader2 className="w-6 h-6 animate-spin text-[#ec0078]" />
            <span className="text-xs font-medium">Loading posts...</span>
          </div>
        ) : visiblePosts.length === 0 ? (
          <div className="py-14 px-6 text-center space-y-3 rounded-3xl bg-[#0e0e12] border border-white/10">
            <div className="w-12 h-12 rounded-2xl bg-[#ec0078]/15 flex items-center justify-center mx-auto">
              <Grid className="w-6 h-6 text-[#ec0078]" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white">
                {contentTab === 'reels'
                  ? 'No Reels Yet'
                  : contentTab === 'videos'
                  ? 'No Videos Yet'
                  : contentTab === 'photos'
                  ? 'No Photos Yet'
                  : 'No Voice Posts Yet'}
              </h3>
              <p className="text-xs text-neutral-400 max-w-xs mx-auto leading-relaxed">
                Tap the pink + button to select{' '}
                {contentTab === 'photos'
                  ? 'photos'
                  : contentTab === 'audio'
                  ? 'media'
                  : 'photos or videos'}{' '}
                from your gallery.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {visiblePosts.map((post) => {
              const isCarousel =
                post.mediaKind === 'carousel' ||
                post.videoType === 'carousel' ||
                (Array.isArray(post.photoUrls) && post.photoUrls.length > 1);
              const isPhoto =
                isCarousel || post.mediaKind === 'photo' || post.videoType === 'photo';
              const isAudio = post.mediaKind === 'audio' || post.videoType === 'audio';
              const isVideoPost = !isPhoto && !isAudio;
              const coverPhoto =
                (Array.isArray(post.photoUrls)
                  ? post.photoUrls.find((u) => !/#kind=video\b|[?&]kind=video\b/i.test(u))
                  : undefined) ||
                (!/#kind=video\b|[?&]kind=video\b/i.test(post.videoUrl || '') ? post.videoUrl : undefined) ||
                post.thumbnail;
              const displayImage = isPhoto ? coverPhoto : post.thumbnail;
              const imageFailed = Boolean(failedPostThumbIds[post.id]);
              const isOwner = Boolean(effectiveUid && post.uid === effectiveUid);
              const canManagePost = isOwner || isAuthorizedAdmin;
              const isPrivate = post.visibility === 'private';
              const isUnlisted = post.visibility === 'unlisted';
              const dateLabel = formatPostDateShort(post.createdAt);
              const itemCount = post.photoUrls?.length || 1;
              const aspectClass = isAudio
                ? 'aspect-[4/3]'
                : contentTab === 'videos' && !post.isShort
                ? 'aspect-video'
                : 'aspect-[4/5]';
              const fallbackTitle = isCarousel
                ? `${itemCount} items`
                : isPhoto
                ? 'Photo'
                : isAudio
                ? 'Voice post'
                : 'Video';

              return (
                <article
                  key={post.id}
                  className="group relative rounded-3xl overflow-hidden bg-[#0e0e12] border border-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.45)] flex flex-col transition-transform duration-200"
                >
                  {/* Large Media Preview */}
                  <div className={`relative ${aspectClass} w-full bg-black overflow-hidden`}>
                    <button
                      type="button"
                      onClick={() => setViewingPost(post)}
                      className="w-full h-full block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#ec0078]"
                      aria-label={post.title || 'Open post'}
                    >
                      {isAudio ? (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#1f0614] via-[#0e0e12] to-black px-6 text-center">
                          <div className="w-16 h-16 rounded-full bg-[#ec0078]/20 border border-[#ec0078]/50 flex items-center justify-center shadow-[0_0_28px_rgba(236,0,120,0.28)]">
                            <Mic className="w-7 h-7 text-[#ff4da0]" />
                          </div>
                          <span className="text-xs font-semibold text-white/90">
                            Voice post
                          </span>
                        </div>
                      ) : displayImage && !imageFailed ? (
                        <img
                          src={displayImage}
                          alt={post.title || fallbackTitle}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedPostThumbIds((prev) =>
                              prev[post.id] ? prev : { ...prev, [post.id]: true }
                            )
                          }
                          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#1a1a22] to-black">
                          {isPhoto ? (
                            <ImageIcon className="w-9 h-9 text-white/35" />
                          ) : (
                            <Video className="w-9 h-9 text-white/35" />
                          )}
                        </div>
                      )}

                      {/* Subtle bottom scrim for crisp white overlay contrast */}
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                      {/* Centered Play affordance for Video / Reel posts */}
                      {isVideoPost && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 flex items-center justify-center"
                        >
                          <span className="w-12 h-12 rounded-full bg-black/45 backdrop-blur-md border border-white/25 flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-105">
                            <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                          </span>
                        </span>
                      )}

                      {/* Quiet top-left context only when multi-item or non-public */}
                      {(isCarousel || isPrivate || isUnlisted) && (
                        <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-1.5 text-[11px] font-semibold text-white">
                          {isCarousel && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-black/60 backdrop-blur-md px-2.5 py-1">
                              <Images className="w-3.5 h-3.5 text-[#ff4da0]" />
                              <span className="tabular-nums">{itemCount}</span>
                            </span>
                          )}
                          {(isPrivate || isUnlisted) && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-black/60 backdrop-blur-md px-2.5 py-1">
                              {isPrivate ? (
                                <Lock className="w-3 h-3 text-white/90" />
                              ) : (
                                <EyeOff className="w-3 h-3 text-white/90" />
                              )}
                              <span>{isPrivate ? 'Private' : 'Unlisted'}</span>
                            </span>
                          )}
                        </div>
                      )}

                      {/* Clean unboxed engagement counters on media bottom */}
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 px-3.5 pb-3 flex items-center justify-between text-xs font-semibold text-white/95 tabular-nums">
                        <span className="inline-flex items-center gap-3">
                          <span className="inline-flex items-center gap-1.5">
                            <Heart className="w-3.5 h-3.5 text-[#ff4da0]" />
                            <span>{post.likeCount || 0}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Eye className="w-3.5 h-3.5 text-white/80" />
                            <span>{post.viewCount || 0}</span>
                          </span>
                        </span>
                        {post.duration && isVideoPost && (
                          <span className="text-[11px] font-medium text-white/90">
                            {post.duration}
                          </span>
                        )}
                      </div>
                    </button>

                    {/* Top-right TikTok-style Three-Dot (⋯) Menu — Owner or Admin ONLY */}
                    {canManagePost && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          soundService.playClick();
                          setPostMenuTarget(post);
                        }}
                        aria-label="Post options"
                        className="absolute top-2.5 right-2.5 z-10 w-11 h-11 rounded-full bg-black/55 hover:bg-black/75 backdrop-blur-md text-white flex items-center justify-center active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ec0078]"
                      >
                        <MoreHorizontal className="w-5 h-5" />
                      </button>
                    )}
                  </div>

                  {/* Clean Post Info Footer — Zero clutter, no permanent Edit/Delete buttons */}
                  <button
                    type="button"
                    onClick={() => setViewingPost(post)}
                    className="px-4 py-3.5 text-left space-y-1.5 hover:bg-white/[0.02] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#ec0078]"
                  >
                    <h3 className="text-[15px] font-bold text-white leading-snug line-clamp-2">
                      {post.title || fallbackTitle}
                    </h3>
                    {post.description &&
                    post.description.trim().toLowerCase() !== (post.title || fallbackTitle || '').trim().toLowerCase() ? (
                      <p className="text-xs text-neutral-400 leading-relaxed line-clamp-2">
                        {post.description}
                      </p>
                    ) : null}
                    <div className="flex items-center gap-1.5 pt-0.5 text-xs text-neutral-400 tabular-nums">
                      <span className="truncate font-medium text-neutral-300">
                        {post.creatorName || displayName || 'Creator'}
                      </span>
                      {dateLabel && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="shrink-0">{dateLabel}</span>
                        </>
                      )}
                    </div>
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <div className="px-2 pt-3 pb-2">
        <AdBannerSlot
          placement="profile"
          variant="adaptive_banner"
          userEmail={currentUser?.email}
          seniorMode={seniorMode}
        />
      </div>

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
          className="fixed inset-0 z-[105] bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => !savingPostEdit && setEditingPost(null)}
        >
          <form
            onSubmit={handleSavePostEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#121216] border border-white/10 rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl"
          >
            <div className="w-10 h-1 bg-white/20 rounded-full mx-auto sm:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Edit post</h3>
              <button
                type="button"
                aria-label="Close edit post"
                onClick={() => setEditingPost(null)}
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center text-neutral-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="edit-post-title" className="text-xs font-semibold text-neutral-300">
                Title
              </label>
              <input
                id="edit-post-title"
                type="text"
                maxLength={120}
                value={editPostTitle}
                onChange={(e) => setEditPostTitle(e.target.value)}
                placeholder="Add a title..."
                className="w-full rounded-2xl bg-black border border-white/12 px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#ec0078]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="edit-post-desc" className="text-xs font-semibold text-neutral-300">
                Caption
              </label>
              <textarea
                id="edit-post-desc"
                rows={3}
                maxLength={400}
                value={editPostDesc}
                onChange={(e) => setEditPostDesc(e.target.value)}
                placeholder="Write a caption..."
                className="w-full rounded-2xl bg-black border border-white/12 px-4 py-3 text-sm text-white placeholder:text-neutral-500 resize-none focus:outline-none focus:border-[#ec0078]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="edit-post-visibility" className="text-xs font-semibold text-neutral-300">
                Who can view this post
              </label>
              <select
                id="edit-post-visibility"
                value={editPostVisibility}
                onChange={(e) =>
                  setEditPostVisibility(e.target.value as 'public' | 'private' | 'unlisted')
                }
                className="w-full rounded-2xl bg-black border border-white/12 px-4 py-3 text-sm text-white focus:outline-none focus:border-[#ec0078]"
              >
                <option value="public">Everyone</option>
                <option value="unlisted">Only with link</option>
                <option value="private">Only me</option>
              </select>
            </div>
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setEditingPost(null)}
                className="flex-1 min-h-[46px] rounded-2xl bg-white/10 hover:bg-white/15 text-sm font-semibold text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingPostEdit}
                className="flex-1 min-h-[46px] rounded-2xl bg-[#ec0078] hover:bg-pink-500 text-sm font-bold text-white disabled:opacity-60 transition-colors"
              >
                {savingPostEdit ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TikTok-style Bottom Sheet Action Menu (Owner or Admin ONLY) */}
      {postMenuTarget && (
        <div
          className="fixed inset-0 z-[104] bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setPostMenuTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Post options"
            className="w-full max-w-md bg-[#121216] border border-white/10 rounded-t-3xl sm:rounded-3xl px-4 pt-3 pb-5 shadow-2xl space-y-2"
          >
            <div className="w-10 h-1 bg-white/25 rounded-full mx-auto mb-3 sm:hidden" />

            <div className="flex items-center gap-3 px-2 pb-3 border-b border-white/10">
              {postMenuTarget.thumbnail ? (
                <img
                  src={postMenuTarget.thumbnail}
                  alt=""
                  className="w-11 h-11 rounded-xl object-cover bg-black shrink-0"
                />
              ) : (
                <div className="w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center shrink-0">
                  <ImageIcon className="w-5 h-5 text-white/40" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-white truncate">
                  {postMenuTarget.title || 'Post'}
                </p>
                <p className="text-xs text-neutral-400">
                  {postMenuTarget.visibility === 'private'
                    ? 'Only me'
                    : postMenuTarget.visibility === 'unlisted'
                    ? 'Only with link'
                    : 'Visible to everyone'}
                </p>
              </div>
            </div>

            <div className="py-1 space-y-1">
              <button
                type="button"
                onClick={() => openEditPost(postMenuTarget)}
                className="w-full min-h-[54px] px-3 rounded-2xl hover:bg-white/[0.06] active:bg-white/10 flex items-center gap-3.5 text-left transition-colors"
              >
                <span className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                  <Edit3 className="w-4.5 h-4.5 text-white" />
                </span>
                <span className="text-[15px] font-semibold text-white">Edit post</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const target = postMenuTarget;
                  setPostMenuTarget(null);
                  setConfirmDeletePost(target);
                }}
                className="w-full min-h-[54px] px-3 rounded-2xl hover:bg-[#ec0078]/12 active:bg-[#ec0078]/20 flex items-center gap-3.5 text-left transition-colors"
              >
                <span className="w-10 h-10 rounded-full bg-[#ec0078]/15 flex items-center justify-center shrink-0">
                  <Trash2 className="w-4.5 h-4.5 text-[#ff4da0]" />
                </span>
                <span className="text-[15px] font-semibold text-[#ff4da0]">Delete post</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setPostMenuTarget(null)}
              className="w-full min-h-[48px] rounded-2xl bg-white/10 hover:bg-white/15 text-sm font-semibold text-white transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {confirmDeletePost && (
        <div
          className="fixed inset-0 z-[110] bg-black/75 backdrop-blur-xs flex items-center justify-center p-5"
          onClick={() => !deleteInFlight && setConfirmDeletePost(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-delete-title"
            className="w-full max-w-sm bg-[#121216] border border-white/12 rounded-3xl p-6 shadow-2xl space-y-5 text-center"
          >
            <div className="w-12 h-12 rounded-full bg-[#ec0078]/15 flex items-center justify-center mx-auto">
              <Trash2 className="w-5 h-5 text-[#ff4da0]" />
            </div>
            <div className="space-y-1.5">
              <h3 id="confirm-delete-title" className="text-lg font-bold text-white">
                Delete this post?
              </h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                This will permanently remove your post. You won&apos;t be able to undo this action.
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={deleteInFlight}
                onClick={() => setConfirmDeletePost(null)}
                className="flex-1 min-h-[46px] rounded-2xl bg-white/10 hover:bg-white/15 text-sm font-semibold text-white disabled:opacity-60 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteInFlight}
                onClick={() => void handleConfirmDeletePost(confirmDeletePost)}
                className="flex-1 min-h-[46px] rounded-2xl bg-[#ec0078] hover:bg-pink-500 text-sm font-bold text-white disabled:opacity-60 inline-flex items-center justify-center gap-2 transition-colors"
              >
                {deleteInFlight && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{deleteInFlight ? 'Deleting...' : 'Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Simple 3-Step Profile Gallery Upload Sheet (Preview -> Optional Caption -> Publish) */}
      {quickStep !== 'closed' && (
        <div
          className="fixed inset-0 z-[90] bg-black/85 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-slate-900 border border-pink-500/35 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          >
            {/* Header */}
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-sm font-black text-white">
                {quickStep === 'preview'
                  ? `Selected Media (${quickItems.length})`
                  : 'Add Caption (Optional)'}
              </h3>
              <button
                type="button"
                disabled={quickUploading}
                onClick={closeQuickFlow}
                aria-label="Close upload"
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-slate-200 disabled:opacity-40"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-4 overflow-y-auto space-y-3 flex-1">
              {quickStep === 'preview' ? (
                <>
                  <div className="grid grid-cols-3 gap-2">
                    {quickItems.map((item, idx) => (
                      <div
                        key={item.id}
                        className="relative aspect-square rounded-xl overflow-hidden bg-black border border-white/15"
                      >
                        {failedPreviewIds[item.id] ? (
                          <div className="w-full h-full flex flex-col items-center justify-center gap-1 bg-slate-800 text-slate-300 px-2 text-center">
                            {item.kind === 'video' ? (
                              <Video className="w-6 h-6 text-pink-400" />
                            ) : (
                              <ImageIcon className="w-6 h-6 text-pink-400" />
                            )}
                            <span className="text-[10px] font-bold truncate max-w-full">
                              {item.file.name || (item.kind === 'video' ? 'Video' : 'Photo')}
                            </span>
                          </div>
                        ) : item.kind === 'video' ? (
                          <video
                            src={item.previewUrl}
                            muted
                            playsInline
                            preload="metadata"
                            onError={() =>
                              setFailedPreviewIds((prev) => ({ ...prev, [item.id]: true }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <img
                            src={item.previewUrl}
                            alt={`Selected media ${idx + 1}`}
                            onError={() =>
                              setFailedPreviewIds((prev) => ({ ...prev, [item.id]: true }))
                            }
                            className="w-full h-full object-cover"
                          />
                        )}
                        <span className="absolute top-1 left-1 min-w-[20px] h-5 px-1 rounded-md bg-black/75 text-[10px] font-black text-white flex items-center justify-center">
                          {idx + 1}
                        </span>
                        {item.kind === 'video' && (
                          <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-md bg-black/75 text-[9px] font-black text-pink-300 inline-flex items-center gap-0.5">
                            <Video className="w-2.5 h-2.5" /> Video
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveQuickItem(item.id)}
                          aria-label={`Remove item ${idx + 1}`}
                          className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/80 text-white flex items-center justify-center"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    {quickItems.length < 10 && (
                      <button
                        type="button"
                        onClick={() => handleOpenQuickGallery(true)}
                        className="flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white"
                      >
                        Add More
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleOpenQuickGallery(false)}
                      className="flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-slate-200"
                    >
                      Change Selection
                    </button>
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {quickItems.map((item, idx) => (
                      <div
                        key={item.id}
                        className="relative w-16 h-16 shrink-0 rounded-xl overflow-hidden bg-black border border-white/15"
                      >
                        {failedPreviewIds[item.id] ? (
                          <div className="w-full h-full flex items-center justify-center bg-slate-800 text-pink-400">
                            {item.kind === 'video' ? (
                              <Video className="w-5 h-5" />
                            ) : (
                              <ImageIcon className="w-5 h-5" />
                            )}
                          </div>
                        ) : item.kind === 'video' ? (
                          <video
                            src={item.previewUrl}
                            muted
                            playsInline
                            preload="metadata"
                            onError={() =>
                              setFailedPreviewIds((prev) => ({ ...prev, [item.id]: true }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <img
                            src={item.previewUrl}
                            alt={`Selected media ${idx + 1}`}
                            onError={() =>
                              setFailedPreviewIds((prev) => ({ ...prev, [item.id]: true }))
                            }
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                  <textarea
                    rows={3}
                    maxLength={120}
                    disabled={quickUploading}
                    value={quickCaption}
                    onChange={(e) => setQuickCaption(e.target.value)}
                    placeholder="Write a caption (optional)"
                    className="w-full rounded-2xl bg-slate-950 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 resize-none focus:outline-none focus:border-[#ec0078]"
                  />
                  {quickUploading && (
                    <div className="rounded-xl bg-white/5 border border-pink-500/30 p-2.5 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-pink-300">
                        <span>Uploading &amp; publishing...</span>
                        <span className="tabular-nums">{quickProgress}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#ec0078] transition-all duration-200"
                          style={{ width: `${Math.max(4, quickProgress)}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {quickError && (
                <div className="rounded-xl bg-rose-950/70 border border-rose-500/40 px-3 py-2 text-xs text-rose-200 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  <span>{quickError}</span>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-4 py-3 border-t border-white/10 flex items-center gap-2">
              {quickStep === 'preview' ? (
                <button
                  type="button"
                  disabled={quickItems.length === 0}
                  onClick={() => {
                    soundService.playClick();
                    setQuickError(null);
                    setQuickStep('caption');
                  }}
                  className="w-full py-3 rounded-2xl bg-[#ec0078] hover:bg-pink-500 text-sm font-black text-white disabled:opacity-50"
                >
                  Next
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={quickUploading}
                    onClick={() => {
                      setQuickError(null);
                      setQuickStep('preview');
                    }}
                    className="px-4 py-3 rounded-2xl bg-white/10 text-xs font-bold text-slate-200 disabled:opacity-50"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={quickUploading || quickItems.length === 0}
                    onClick={() => void handleQuickPublish()}
                    className="flex-1 py-3 rounded-2xl bg-[#ec0078] hover:bg-pink-500 text-sm font-black text-white disabled:opacity-50 inline-flex items-center justify-center gap-2"
                  >
                    {quickUploading && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>
                      {quickUploading
                        ? 'Publishing...'
                        : quickError
                        ? 'Retry Publish'
                        : 'Publish'}
                    </span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Post Media Preview Modal (Photo / Mixed Carousel / Video / Audio) */}
      {viewingPost && (
        <div
          className="fixed inset-0 z-[95] bg-black/95 flex flex-col"
          onClick={() => setViewingPost(null)}
        >
          <div
            className="px-4 py-3 flex items-center justify-between gap-2 border-b border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-sm font-bold text-white truncate pr-2 flex-1">
              {viewingPost.title || viewingPost.creatorName || 'Post'}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              {((effectiveUid && viewingPost.uid === effectiveUid) || isAuthorizedAdmin) && (
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setPostMenuTarget(viewingPost);
                  }}
                  aria-label="Post options"
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
                >
                  <MoreHorizontal className="w-5 h-5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setViewingPost(null)}
                aria-label="Close preview"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div
            className="flex-1 min-h-0 flex items-center justify-center p-2"
            onClick={(e) => e.stopPropagation()}
          >
            {viewingPost.mediaKind === 'audio' || viewingPost.videoType === 'audio' ? (
              <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-white/15 p-6 space-y-4 text-center">
                <Mic className="w-10 h-10 text-pink-400 mx-auto" />
                <audio
                  src={viewingPost.audioUrl || viewingPost.videoUrl}
                  controls
                  className="w-full"
                />
              </div>
            ) : viewingPost.mediaKind === 'carousel' ||
              viewingPost.videoType === 'carousel' ||
              viewingPost.mediaKind === 'photo' ||
              viewingPost.videoType === 'photo' ? (
              <MediaPostCarousel
                photoUrls={
                  Array.isArray(viewingPost.photoUrls) && viewingPost.photoUrls.length > 0
                    ? viewingPost.photoUrls
                    : viewingPost.videoUrl
                    ? [viewingPost.videoUrl]
                    : []
                }
                alt={viewingPost.title || 'Post media'}
              />
            ) : (
              <video
                src={(viewingPost.videoUrl || '').replace(/#kind=video$/i, '')}
                poster={viewingPost.thumbnail}
                controls
                playsInline
                preload="metadata"
                className="w-full h-full max-h-[82vh] object-contain bg-black"
              />
            )}
          </div>
        </div>
      )}

      {/* ONE Floating Pink "+" Button on Profile Page (Opens Actual Mobile Gallery) */}
      <button
        type="button"
        onClick={() => handleOpenQuickGallery(false)}
        aria-label="Upload from Gallery"
        className="fixed bottom-20 right-4 z-30 w-14 h-14 rounded-full bg-[#ec0078] hover:bg-pink-500 text-white shadow-xl shadow-pink-600/40 flex items-center justify-center active:scale-95 transition-transform"
      >
        <Plus className="w-7 h-7 stroke-[2.6]" />
      </button>
    </div>
  );
};

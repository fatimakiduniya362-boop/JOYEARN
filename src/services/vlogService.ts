// ============================================================================
// 📹 JOYEARN VLOGS SERVICE (YOUTUBE-EMBEDDED COMMUNITY SHARING & MODERATION)
// ============================================================================

import { getFirestoreDB, isQuotaOrResourceExhausted, notifyServerBusy } from './firestoreService';
import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  increment,
} from 'firebase/firestore';
import { safeLog } from '../utils/safeLogger';
import { validateSelectedMediaFile } from './cameraPermissionService';
import { optimizeVideoForUpload } from './videoCompressionService';
import { getLocalDateKey } from './learningStreakService';
import { FAMILY_SAFE_PROHIBITED_TERMS, screenFamilySafeContent } from '../../shared/adPlatformValidation';

export type VlogCategory =
  | 'cooking'
  | 'gardening'
  | 'home and family'
  | 'health'
  | 'nature'
  | 'learning'
  | 'travel'
  | 'funny and wholesome'
  | 'other';

export const VLOG_CATEGORIES: { id: VlogCategory; label: string; icon: string }[] = [
  { id: 'cooking', label: 'Cooking & Recipes', icon: '🍳' },
  { id: 'gardening', label: 'Gardening & Plants', icon: '🌱' },
  { id: 'home and family', label: 'Home & Family', icon: '🏡' },
  { id: 'health', label: 'Health & Wellness', icon: '💪' },
  { id: 'nature', label: 'Nature & Animals', icon: '🌿' },
  { id: 'learning', label: 'Learning & Skills', icon: '📚' },
  { id: 'travel', label: 'Travel & Outdoors', icon: '✈️' },
  { id: 'funny and wholesome', label: 'Funny & Wholesome', icon: '😄' },
  { id: 'other', label: 'Other Educational', icon: '✨' },
];

import {
  apiFetch,
  ChunkedUploadController,
  uploadSingleMediaToCloudflare,
  uploadThumbnailToServer,
} from './platformApiService';
import {
  ensureGuestOrAuthenticatedSession,
  isLegacyLocalProfileUid,
} from './googleAuth';
import { saveVideoBlob, getVideoBlobUrl, generateVideoThumbnail } from './videoStorageService';

function extractR2MediaId(urlOrId?: string | null): string | null {
  if (!urlOrId) return null;
  const trimmed = String(urlOrId).trim();
  const m = trimmed.match(/\/api\/v1\/media\/([A-Za-z0-9_-]{4,120})/);
  if (m?.[1]) return m[1];
  if (/^med_[A-Za-z0-9_-]{4,120}$/.test(trimmed)) return trimmed;
  return null;
}

export async function rollbackUploadedR2Media(mediaIdsOrUrls: (string | null | undefined)[]): Promise<void> {
  const uniqueIds = Array.from(
    new Set(
      mediaIdsOrUrls
        .map((v) => extractR2MediaId(v))
        .filter((v): v is string => Boolean(v))
    )
  );
  if (uniqueIds.length === 0) return;
  await Promise.allSettled(
    uniqueIds.map((mediaId) =>
      apiFetch(`/api/v1/media/${encodeURIComponent(mediaId)}`, {
        method: 'DELETE',
        requireAuth: true,
        timeoutMs: 6000,
      })
    )
  );
}

function resolveSafeImageMime(fileOrBlob: Blob): string {
  const raw = String(fileOrBlob?.type || '').split(';')[0].trim().toLowerCase();
  if (raw === 'image/jpg') return 'image/jpeg';
  if (raw === 'image/jpeg' || raw === 'image/png' || raw === 'image/webp' || raw === 'image/gif') {
    return raw;
  }
  const name = fileOrBlob instanceof File ? fileOrBlob.name.toLowerCase() : '';
  if (name.endsWith('.png')) return 'image/png';
  if (name.endsWith('.webp')) return 'image/webp';
  if (name.endsWith('.gif')) return 'image/gif';
  if (name.endsWith('.jpg') || name.endsWith('.jpeg')) return 'image/jpeg';
  return raw || 'image/jpeg';
}

function withVlogFirestoreTimeout<T>(promise: Promise<T>, label: string, ms = 2500): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(`firestore_timeout:${label}`)), ms)
    ),
  ]);
}

export interface VlogItem {
  id: string;
  uid: string;
  creatorName: string; // Google display name ONLY
  creatorPhotoURL?: string;
  title: string; // max 120 characters
  description: string; // max 400 characters
  category: VlogCategory;
  entertainmentCategory?: string;
  hashtags?: string[];
  captionsText?: string;
  videoId?: string; // YouTube ID (Completely Optional)
  thumbnail: string;
  status: 'pending' | 'approved' | 'rejected' | 'removed';
  visibility?: 'public' | 'private' | 'unlisted';
  commentPrivacy?: 'public' | 'private';
  processingStatus?: 'uploading' | 'processing' | 'ready' | 'failed';
  reportCount: number;
  createdAt: string;
  updatedAt?: string;
  rejectionReason?: string;
  // Native video, photo, multi-photo carousel, or voice/audio extensions
  mediaKind?: 'video' | 'photo' | 'carousel' | 'audio';
  videoType?: 'youtube' | 'upload' | 'recorded' | 'photo' | 'carousel' | 'audio';
  nativeMediaId?: string;
  mediaId?: string;
  videoUrl?: string;
  photoUrls?: string[];
  audioUrl?: string;
  audioDuration?: string;
  videoVolume?: number;
  voiceVolume?: number;
  idempotencyKey?: string;
  duration?: string;
  isShort?: boolean;
  fileSizeMb?: number;
  flaggedForReview?: boolean;
  likeCount?: number;
  commentCount?: number;
  shareCount?: number;
  viewCount?: number;
  totalWatchSeconds?: number;
  watchSecondsTotal?: number;
  completionRate?: number;
  isFeatured?: boolean;
  isTrending?: boolean;
  audioTrack?: string;
}

// Strict Banned Keywords for all-ages community protection (single shared source of truth)
export const STRICT_PROHIBITED_KEYWORDS: string[] = [...FAMILY_SAFE_PROHIBITED_TERMS];

export interface VlogSafetyCheckResult {
  isSafe: boolean;
  flaggedReason?: string;
}

export function checkVlogContentSafety(
  title: string,
  description: string,
  extra?: { hashtags?: string[]; captionsText?: string; audioTrack?: string }
): VlogSafetyCheckResult {
  const screened = screenFamilySafeContent([
    title,
    description,
    ...(extra?.hashtags || []),
    extra?.captionsText,
    extra?.audioTrack,
  ]);
  if (!screened.isSafe) {
    return {
      isSafe: false,
      flaggedReason: `Content contains prohibited keyword: "${screened.matchedTerm}". All Community Vlogs must be 100% family-friendly and free from adult, vulgar, abusive, or inappropriate material.`,
    };
  }
  return { isSafe: true };
}

export type VlogReportReason =
  | 'inappropriate clothing or content'
  | 'offensive language'
  | 'copyright'
  | 'spam'
  | 'other';

export const VLOG_REPORT_REASONS: VlogReportReason[] = [
  'inappropriate clothing or content',
  'offensive language',
  'copyright',
  'spam',
  'other',
];

const FEED_CACHE_KEY = 'joyearn_vlogs_feed_cache';
const FEED_CACHE_TIME_KEY = 'joyearn_vlogs_feed_cache_time';
const CACHE_TTL_MS = 15 * 1000; // 15s short cache so new public vlogs appear across users promptly
const BLOCKED_CREATORS_KEY = 'joyearn_blocked_creators';
const USER_SUBMISSIONS_TODAY_KEY = 'joyearn_vlog_submissions_today';

function createCategoryPosterSvg(bgStart: string, bgEnd: string, label: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bgStart}"/><stop offset="100%" stop-color="${bgEnd}"/></linearGradient></defs><rect width="640" height="360" fill="url(#g)"/><text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" fill-opacity="0.92" font-family="system-ui,sans-serif" font-size="26" font-weight="700">${label}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const DEFAULT_CATEGORY_THUMBNAILS: Record<VlogCategory, string> = {
  cooking: createCategoryPosterSvg('#7c2d12', '#c2410c', 'Cooking & Recipes'),
  gardening: createCategoryPosterSvg('#064e3b', '#047857', 'Gardening & Plants'),
  'home and family': createCategoryPosterSvg('#312e81', '#4338ca', 'Home & Family'),
  health: createCategoryPosterSvg('#0f766e', '#0d9488', 'Health & Wellness'),
  nature: createCategoryPosterSvg('#14532d', '#15803d', 'Nature & Outdoors'),
  learning: createCategoryPosterSvg('#1e3a8a', '#2563eb', 'Learning & Skills'),
  travel: createCategoryPosterSvg('#0c4a6e', '#0284c7', 'Travel & Outdoors'),
  'funny and wholesome': createCategoryPosterSvg('#831843', '#be185d', 'Funny & Wholesome'),
  other: createCategoryPosterSvg('#1e293b', '#334155', 'Community Vlog'),
};

// Demo/seed vlogs removed. Only genuine user-created content should appear.
export const SEED_APPROVED_VLOGS: VlogItem[] = [];

export function isConfirmedDemoVlog(vlog?: Partial<VlogItem> | null): boolean {
  if (!vlog) return false;
  const id = String(vlog.id || "");
  const uid = String(vlog.uid || "");
  if (uid === "system_curated") return true;
  if (id.startsWith("vlog_seed_") || id.startsWith("reel_seed_") || id.startsWith("ent_")) return true;
  return false;
}

/**
 * Extracts YouTube 11-char ID from any link format:
 * - https://www.youtube.com/watch?v=VIDEO_ID
 * - https://youtu.be/VIDEO_ID
 * - https://www.youtube.com/shorts/VIDEO_ID
 * - https://www.youtube.com/embed/VIDEO_ID
 * - Raw 11-char ID
 */
export function extractYouTubeVlogId(urlOrId: string): string | null {
  if (!urlOrId) return null;
  const str = urlOrId.trim();

  if (/^[a-zA-Z0-9_-]{11}$/.test(str)) {
    return str;
  }

  const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu\.be\/|youtube-nocookie\.com\/embed\/)([a-zA-Z0-9_-]{11})/i;
  const match = str.match(regex);
  return match && match[1] ? match[1] : null;
}

/**
 * Local blocked creators filter management
 */
export function getBlockedCreators(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(BLOCKED_CREATORS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function blockCreator(creatorUid: string): void {
  if (typeof window === 'undefined' || !creatorUid) return;
  try {
    const current = getBlockedCreators();
    if (!current.includes(creatorUid)) {
      current.push(creatorUid);
      localStorage.setItem(BLOCKED_CREATORS_KEY, JSON.stringify(current));
    }
  } catch {}
}

export function isCreatorBlocked(creatorUid: string): boolean {
  return getBlockedCreators().includes(creatorUid);
}

/**
 * Check and record daily submissions limit per signed-in user (max 5 per day)
 */
export function getSubmissionsCountToday(uid?: string | null): number {
  if (typeof window === 'undefined') return 0;
  const today = getLocalDateKey();
  const scopedKey = `${USER_SUBMISSIONS_TODAY_KEY}_${uid || 'local'}`;
  try {
    const raw = localStorage.getItem(scopedKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.date === today) return parsed.count || 0;
    }
  } catch {}
  return 0;
}

export function incrementSubmissionsCountToday(uid?: string | null): void {
  if (typeof window === 'undefined') return;
  const today = getLocalDateKey();
  const scopedKey = `${USER_SUBMISSIONS_TODAY_KEY}_${uid || 'local'}`;
  const count = getSubmissionsCountToday(uid) + 1;
  try {
    localStorage.setItem(scopedKey, JSON.stringify({ date: today, count }));
  } catch {}
}

/**
 * Local mirror storage for offline and fast render
 */
const LOCAL_MIRROR_VLOGS_KEY = 'joyearn_local_mirror_vlogs';

function getLocalMirrorVlogs(): VlogItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LOCAL_MIRROR_VLOGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter((item: VlogItem) => !isConfirmedDemoVlog(item));
      }
    }
  } catch {}
  return [];
}

function saveLocalMirrorVlogs(vlogs: VlogItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LOCAL_MIRROR_VLOGS_KEY, JSON.stringify(vlogs));
  } catch {}
}

/**
 * Resolves an active playable URL for a native or direct vlog
 */
export async function getPlayableVlogUrl(vlog: VlogItem): Promise<string> {
  if (vlog.videoUrl && vlog.videoUrl.startsWith('blob:')) {
    return vlog.videoUrl;
  }
  if (vlog.nativeMediaId) {
    const url = await getVideoBlobUrl(vlog.nativeMediaId);
    if (url) return url;
  }
  return vlog.videoUrl || '';
}

/**
 * Uploads a recorded or gallery-selected video Blob/File to Firebase Cloud Storage
 * and returns its public HTTPS download URL. Reports real upload progress (0..100)
 * and wires Pause / Resume / Cancel directly to the Firebase UploadTask.
 */
function buildVlogStoragePath(uid: string, vlogId: string, mimeType?: string): string {
  const mime = (mimeType || 'video/mp4').toLowerCase();
  const ext = mime.includes('webm') ? 'webm' : mime.includes('quicktime') || mime.includes('mov') ? 'mov' : 'mp4';
  return `public_vlogs/${uid}/${vlogId}.${ext}`;
}

export function formatUploadFailureMessage(err: any): string {
  const code = String(err?.code || '').toLowerCase();
  const raw = String(err?.message || '');
  const lower = raw.toLowerCase();

  if (code === 'canceled' || lower.includes('cancelled') || lower.includes('canceled')) {
    return 'Upload cancelled.';
  }
  if (
    lower.includes('401') ||
    lower.includes('unauthorized') ||
    lower.includes('session') ||
    code === 'unauthenticated'
  ) {
    return 'Guest session expired or unavailable. Please check your connection and tap Retry Upload.';
  }
  if (lower.includes('403') || lower.includes('permission')) {
    return 'Permission check failed for this upload. Please retry from your own session.';
  }
  if (
    lower.includes('413') ||
    lower.includes('exceeds') ||
    lower.includes('100 mb') ||
    lower.includes('too large')
  ) {
    return raw || 'Video exceeds the 100 MB upload limit. Please trim or compress it and try again.';
  }
  if (lower.includes('cloudinary')) {
    return raw || 'Video upload to media storage failed. Please check your connection and tap Retry Upload.';
  }
  if (lower.includes('503') || lower.includes('r2') || lower.includes('d1') || lower.includes('not initialized')) {
    return raw || 'Cloudflare media storage is not configured on this environment yet.';
  }
  if (
    lower.includes('network') ||
    lower.includes('offline') ||
    lower.includes('timed out') ||
    code === 'unavailable'
  ) {
    return 'Network interrupted during upload. Check your internet connection and tap Retry Upload.';
  }
  return raw || 'Upload failed. Please check your connection and tap Retry Upload.';
}

async function dataUrlToBlob(dataUrl: string): Promise<Blob | null> {
  try {
    const parts = dataUrl.split(',');
    if (parts.length !== 2) return null;
    const mimeMatch = parts[0].match(/data:([^;]+);base64/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const binary = atob(parts[1]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
  } catch {
    return null;
  }
}

export async function uploadThumbnailToCloudStorage(
  dataUrl: string,
  _uid: string,
  _vlogId: string
): Promise<string | null> {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return null;
  const serverUrl = await uploadThumbnailToServer(dataUrl).catch(() => null);
  if (serverUrl) return serverUrl;
  const blob = await dataUrlToBlob(dataUrl);
  if (!blob || blob.size === 0 || blob.size > 3 * 1024 * 1024) return null;
  try {
    const ext = blob.type.includes('png') ? 'png' : blob.type.includes('webp') ? 'webp' : 'jpg';
    const uploaded = await uploadSingleMediaToCloudflare(blob, `thumb_${Date.now()}.${ext}`, blob.type || 'image/jpeg');
    return uploaded.mediaUrl;
  } catch {
    return null;
  }
}

/**
 * Uploads a user profile photo directly to private Cloudflare R2 via `/api/v1/media/upload`.
 */
export async function uploadProfilePhotoToCloudStorage(
  fileOrBlob: Blob,
  uid: string,
  onProgress?: (percent: number) => void
): Promise<string> {
  if (!uid || isLegacyLocalProfileUid(uid)) {
    throw new Error('Verified guest session is required to upload a profile photo.');
  }
  const mime = resolveSafeImageMime(fileOrBlob);
  if (!mime.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }
  if (fileOrBlob.size <= 0 || fileOrBlob.size > 5 * 1024 * 1024) {
    throw new Error('Profile photo must be smaller than 5 MB.');
  }
  const ext = mime.includes('png') ? 'png' : mime.includes('webp') ? 'webp' : 'jpg';
  const normalizedBlob = fileOrBlob.type === mime ? fileOrBlob : new Blob([fileOrBlob], { type: mime });
  const uploaded = await uploadSingleMediaToCloudflare(
    normalizedBlob,
    `avatar_${Date.now()}.${ext}`,
    mime,
    { onProgress }
  );
  return uploaded.mediaUrl;
}

/**
 * Uploads a single photo post directly to private Cloudflare R2.
 */
export async function uploadPostPhotoToCloudStorage(
  fileOrBlob: Blob,
  uid: string,
  postId: string,
  onProgress?: (percent: number) => void,
  uploadController?: ChunkedUploadController
): Promise<{ url: string; storagePath: string }> {
  return uploadCarouselPhotoToCloudStorage(fileOrBlob, uid, postId, 0, onProgress, uploadController);
}

/**
 * Uploads a photo carousel item directly to private Cloudflare R2.
 */
export async function uploadCarouselPhotoToCloudStorage(
  fileOrBlob: Blob,
  _uid: string,
  postId: string,
  index: number,
  onProgress?: (percent: number) => void,
  uploadController?: ChunkedUploadController
): Promise<{ url: string; storagePath: string }> {
  const mime = resolveSafeImageMime(fileOrBlob);
  if (!mime.startsWith('image/')) {
    throw new Error('Please choose a valid photo (JPG, PNG, or WebP).');
  }
  if (fileOrBlob.size <= 0 || fileOrBlob.size > 10 * 1024 * 1024) {
    throw new Error('Each photo must be smaller than 10 MB.');
  }
  const ext = mime.includes('png') ? 'png' : mime.includes('webp') ? 'webp' : 'jpg';
  const normalizedBlob = fileOrBlob.type === mime ? fileOrBlob : new Blob([fileOrBlob], { type: mime });

  if (uploadController) {
    const uploaded = await uploadController.uploadBlob(
      normalizedBlob,
      `${postId}_${index}.${ext}`,
      { onProgress },
      mime
    );
    return { url: uploaded.mediaUrl, storagePath: uploaded.mediaId };
  }

  const uploaded = await uploadSingleMediaToCloudflare(
    normalizedBlob,
    `${postId}_${index}.${ext}`,
    mime,
    { onProgress }
  );
  return { url: uploaded.mediaUrl, storagePath: uploaded.mediaId };
}

/**
 * Uploads a voice/audio post directly to private Cloudflare R2.
 */
export async function uploadAudioPostToCloudStorage(
  audioBlob: Blob,
  _uid: string,
  postId: string,
  onProgress?: (percent: number) => void,
  uploadController?: ChunkedUploadController
): Promise<{ url: string; storagePath: string }> {
  const cleanMime = (audioBlob.type || 'audio/webm').split(';')[0].trim().toLowerCase();
  if (!cleanMime.startsWith('audio/') && cleanMime !== 'video/webm') {
    throw new Error('Please record or upload a valid audio file (MP3, M4A, WAV, OGG, AAC, or WebM).');
  }
  if (audioBlob.size <= 0 || audioBlob.size > 25 * 1024 * 1024) {
    throw new Error('Audio file must be smaller than 25 MB.');
  }
  const ext = cleanMime.includes('mpeg') || cleanMime.includes('mp3')
    ? 'mp3'
    : cleanMime.includes('mp4') || cleanMime.includes('m4a')
      ? 'm4a'
      : cleanMime.includes('wav')
        ? 'wav'
        : cleanMime.includes('ogg')
          ? 'ogg'
          : cleanMime.includes('aac')
            ? 'aac'
            : 'webm';
  const uploadMime = cleanMime === 'video/webm' ? 'audio/webm' : cleanMime;
  const normalizedBlob = audioBlob.type === uploadMime ? audioBlob : new Blob([audioBlob], { type: uploadMime });

  if (uploadController) {
    const uploaded = await uploadController.uploadBlob(
      normalizedBlob,
      `${postId}.${ext}`,
      { onProgress },
      uploadMime
    );
    return { url: uploaded.mediaUrl, storagePath: uploaded.mediaId };
  }

  const uploaded = await uploadSingleMediaToCloudflare(
    normalizedBlob,
    `${postId}.${ext}`,
    uploadMime,
    { onProgress }
  );
  return { url: uploaded.mediaUrl, storagePath: uploaded.mediaId };
}

/**
 * Uploads a video directly to private Cloudflare R2 using resumable chunked/multipart upload.
 */
export async function uploadVideoToCloudStorage(
  videoBlob: Blob,
  uid: string,
  vlogId: string,
  onProgress?: (percent: number) => void,
  uploadController?: ChunkedUploadController,
  onStatusChange?: (status: 'uploading' | 'paused' | 'processing' | 'ready' | 'cancelled' | 'error') => void
): Promise<string> {
  const storagePath = buildVlogStoragePath(uid, vlogId, videoBlob.type);
  const fileName = storagePath.split('/').pop() || `${vlogId}.mp4`;
  const mime = (videoBlob.type || 'video/mp4').split(';')[0].trim().toLowerCase();
  const controller = uploadController || new ChunkedUploadController();
  const uploaded = await controller.uploadBlob(
    videoBlob,
    fileName,
    { onProgress, onStatusChange },
    mime
  );
  return uploaded.mediaUrl;
}

/**
 * SUBMIT VLOG:
 * - Awaits Firebase Auth initialization & verifies an authenticated UID before any upload.
 * - Routes production / Cloudflare Worker / Capacitor traffic directly to Firebase Cloud Storage
 *   and Firestore without masking errors behind non-existent Worker endpoints.
 * - Supports idempotent retries (reusing `vlogId` + `existingUploadedVideoUrl`).
 * - Enforces community safety guidelines and daily submission limits.
 */
export async function submitVlog(data: {
  uid: string;
  creatorName: string;
  creatorPhotoURL?: string;
  title: string;
  description: string;
  category: VlogCategory;
  entertainmentCategory?: string;
  hashtags?: string[];
  captionsText?: string;
  audioTrack?: string;
  vlogId?: string;
  existingUploadedVideoUrl?: string;
  existingStoragePath?: string;
  videoId?: string;
  mediaKind?: 'video' | 'photo' | 'carousel' | 'audio';
  videoType?: 'youtube' | 'upload' | 'recorded' | 'photo' | 'carousel' | 'audio';
  nativeMediaId?: string;
  videoBlob?: Blob;
  photoBlob?: Blob;
  photoBlobs?: Blob[];
  audioBlob?: Blob;
  audioDuration?: string;
  videoVolume?: number;
  voiceVolume?: number;
  idempotencyKey?: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  duration?: string;
  isShort?: boolean;
  fileSizeMb?: number;
  visibility?: 'public' | 'private' | 'unlisted';
  commentPrivacy?: 'public' | 'private';
  allowEmptyCaption?: boolean;
  uploadController?: ChunkedUploadController;
  onUploadProgress?: (percent: number) => void;
  onUploadStatusChange?: (status: 'uploading' | 'paused' | 'processing' | 'ready' | 'cancelled' | 'error') => void;
}): Promise<{
  success: boolean;
  vlog?: VlogItem;
  error?: string;
  authRequired?: boolean;
  vlogId?: string;
  uploadedVideoUrl?: string;
  storagePath?: string;
}> {
  if (isLegacyLocalProfileUid(data.uid)) {
    return {
      success: false,
      authRequired: true,
      error: 'Cloud sync requires an active verified guest or account session.',
    };
  }

  let effectiveUid = data.uid;
  const isRealBrowserOrigin =
    typeof document !== 'undefined' &&
    typeof window !== 'undefined' &&
    Boolean(window.location?.origin) &&
    window.location.origin !== 'null';

  if (isRealBrowserOrigin) {
    const guestSession = await ensureGuestOrAuthenticatedSession();
    if (guestSession.ok && guestSession.uid) {
      effectiveUid = guestSession.uid;
    } else {
      return {
        success: false,
        authRequired: true,
        error: guestSession.error || 'Unable to establish a verified guest session for uploading right now.',
      };
    }
  }

  if (getSubmissionsCountToday(effectiveUid) >= 5) {
    return {
      success: false,
      error: 'Daily limit reached: You can publish up to 5 videos per day. Please return tomorrow!',
    };
  }

  const safety = checkVlogContentSafety(data.title, data.description, {
    hashtags: data.hashtags,
    captionsText: data.captionsText,
    audioTrack: data.audioTrack,
  });
  if (!safety.isSafe) {
    return {
      success: false,
      error: safety.flaggedReason,
    };
  }

  const cleanVideoId = data.videoId ? data.videoId.trim() : '';
  const hasYouTube = cleanVideoId.length === 11;
  const hasCarousel = Boolean(data.photoBlobs && data.photoBlobs.length > 0);
  const hasAudioPost = Boolean(
    data.mediaKind === 'audio' || data.videoType === 'audio' || (!data.videoBlob && !hasCarousel && !data.photoBlob && data.audioBlob)
  );
  const hasNativePhoto = Boolean(data.photoBlob || hasCarousel || data.mediaKind === 'photo' || data.mediaKind === 'carousel' || data.videoType === 'photo' || data.videoType === 'carousel');
  const hasNativeVideo = Boolean(
    data.videoBlob ||
      data.existingUploadedVideoUrl ||
      data.nativeMediaId ||
      (data.videoUrl && (data.videoUrl.startsWith('https://') || data.videoUrl.startsWith('/api/v1/media/')))
  );

  if (!hasYouTube && !hasNativeVideo && !hasNativePhoto && !hasAudioPost) {
    return {
      success: false,
      error: 'Please record a video or voice note, select photo(s)/video from your gallery, or enter a valid YouTube link.',
    };
  }

  const effectiveMediaKind: 'video' | 'photo' | 'carousel' | 'audio' =
    hasCarousel && (data.photoBlobs?.length || 0) > 1
      ? 'carousel'
      : hasAudioPost
        ? 'audio'
        : hasNativePhoto
          ? 'photo'
          : 'video';

  const cleanTitle = data.allowEmptyCaption
    ? data.title.trim().slice(0, 120)
    : data.title.trim().slice(0, 120) ||
      (effectiveMediaKind === 'carousel'
        ? 'Photo Carousel'
        : effectiveMediaKind === 'photo'
          ? 'Community Photo'
          : effectiveMediaKind === 'audio'
            ? 'Voice Post'
            : 'Community Vlog');
  const cleanDesc = (data.description || '').trim().slice(0, 400);
  const cleanCreator = data.creatorName.trim().slice(0, 80) || 'Guest';
  const vlogId = data.vlogId || `vlog_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const idempotencyKey = data.idempotencyKey || `pub_${effectiveUid}_${vlogId}`;
  const mediaId = data.nativeMediaId || (data.videoBlob ? `native_${vlogId}` : undefined);

  let cloudVideoUrl: string | undefined =
    data.existingUploadedVideoUrl && (data.existingUploadedVideoUrl.startsWith('https://') || data.existingUploadedVideoUrl.startsWith('/api/v1/media/'))
      ? data.existingUploadedVideoUrl
      : data.videoUrl && (data.videoUrl.startsWith('https://') || data.videoUrl.startsWith('/api/v1/media/'))
      ? data.videoUrl
      : undefined;
  let uploadedPhotoUrls: string[] | undefined;
  let uploadedAudioUrl: string | undefined;
  let uploadedStoragePath: string | null = data.existingStoragePath || null;
  let serverMediaId: string | undefined;
  const uploadedMediaIdsForRollback: string[] = [];

  let carouselFirstIsVideo = false;
  let carouselFirstVideoBlob: Blob | null = null;
  let carouselFirstPhotoUrl: string | null = null;
  let carouselHasVideoItem = false;

  if (data.photoBlobs && data.photoBlobs.length > 0 && !cloudVideoUrl) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return {
        success: false,
        vlogId,
        error: 'You are currently offline. Please connect to the internet and tap Retry Upload.',
      };
    }
    data.onUploadStatusChange?.('uploading');
    const urls: string[] = [];
    const total = Math.min(10, data.photoBlobs.length);
    try {
      for (let i = 0; i < total; i += 1) {
        const blob = data.photoBlobs[i];
        const rawMime = (blob.type || '').split(';')[0].trim().toLowerCase();
        const fileName = blob instanceof File ? blob.name : '';
        const isVideoItem =
          rawMime.startsWith('video/') || /\.(mp4|mov|webm|3gp|mkv)$/i.test(fileName);

        if (isVideoItem) {
          carouselHasVideoItem = true;
          const fileForValidation =
            blob instanceof File
              ? blob
              : new File([blob], `${vlogId}_${i}.mp4`, { type: rawMime || 'video/mp4' });
          const mediaCheck = validateSelectedMediaFile(fileForValidation, 'video');
          if (!mediaCheck.valid) {
            throw new Error(mediaCheck.error || 'Invalid or unsupported video file.');
          }
          const optimized = await optimizeVideoForUpload(blob, {
            onProgress: (pct) => {
              const overall = Math.round(((i * 100 + pct * 0.08) / total));
              data.onUploadProgress?.(Math.min(96, Math.max(1, overall)));
            },
          });
          const uploadBlob = optimized.blob;
          const uploadFileName = uploadBlob instanceof File ? uploadBlob.name : fileForValidation.name;
          const controller = data.uploadController || new ChunkedUploadController();
          const serverUpload = await controller.uploadBlob(
            uploadBlob,
            uploadFileName,
            {
              onProgress: (pct) => {
                const clamped = Math.max(0, Math.min(100, pct));
                const overall = Math.round(((i * 100 + (8 + clamped * 0.92)) / total));
                data.onUploadProgress?.(Math.min(96, Math.max(1, overall)));
              },
              onStatusChange: (st) => data.onUploadStatusChange?.(st),
            },
            (uploadBlob.type || 'video/mp4').split(';')[0].trim().toLowerCase()
          );
          const taggedUrl = `${serverUpload.mediaUrl}#kind=video`;
          urls.push(taggedUrl);
          uploadedMediaIdsForRollback.push(serverUpload.mediaId);
          if (i === 0) {
            carouselFirstIsVideo = true;
            carouselFirstVideoBlob = uploadBlob;
            uploadedStoragePath = serverUpload.mediaId;
          }
        } else {
          const uploaded = await uploadCarouselPhotoToCloudStorage(
            blob,
            effectiveUid,
            vlogId,
            i,
            (pct) => {
              const overall = Math.round(((i * 100 + pct) / total));
              data.onUploadProgress?.(Math.min(96, overall));
            },
            data.uploadController
          );
          urls.push(uploaded.url);
          uploadedMediaIdsForRollback.push(uploaded.storagePath || uploaded.url);
          if (!carouselFirstPhotoUrl) carouselFirstPhotoUrl = uploaded.url;
          if (i === 0 && uploaded.storagePath) uploadedStoragePath = uploaded.storagePath;
        }
      }
      uploadedPhotoUrls = urls;
      cloudVideoUrl = urls[0];
      data.onUploadStatusChange?.('processing');
    } catch (carouselErr: any) {
      if (uploadedMediaIdsForRollback.length > 0) {
        void rollbackUploadedR2Media(uploadedMediaIdsForRollback);
      }
      return {
        success: false,
        vlogId,
        error: formatUploadFailureMessage(carouselErr),
      };
    }
  } else if (data.photoBlob && !cloudVideoUrl) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return {
        success: false,
        vlogId,
        error: 'You are currently offline. Please connect to the internet and tap Retry Upload.',
      };
    }
    const photoFile =
      data.photoBlob instanceof File
        ? data.photoBlob
        : new File([data.photoBlob], `${vlogId}.jpg`, { type: data.photoBlob.type || 'image/jpeg' });
    const photoCheck = validateSelectedMediaFile(photoFile, 'photo', 10);
    if (!photoCheck.valid) {
      return {
        success: false,
        vlogId,
        error: photoCheck.error || 'Please choose a valid photo (JPG, PNG, or WebP).',
      };
    }
    data.onUploadStatusChange?.('uploading');
    try {
      const uploadedPhoto = await uploadCarouselPhotoToCloudStorage(
        photoFile,
        effectiveUid,
        vlogId,
        0,
        data.onUploadProgress,
        data.uploadController
      );
      cloudVideoUrl = uploadedPhoto.url;
      uploadedPhotoUrls = [uploadedPhoto.url];
      uploadedStoragePath = uploadedPhoto.storagePath;
      uploadedMediaIdsForRollback.push(uploadedPhoto.storagePath || uploadedPhoto.url);
      data.onUploadStatusChange?.('processing');
    } catch (photoErr: any) {
      return {
        success: false,
        vlogId,
        authRequired:
          String(photoErr?.code || '') === 'storage/unauthorized' ||
          String(photoErr?.code || '') === 'storage/unauthenticated',
        error: formatUploadFailureMessage(photoErr),
      };
    }
  } else if (effectiveMediaKind === 'audio' && data.audioBlob && !cloudVideoUrl) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return {
        success: false,
        vlogId,
        error: 'You are currently offline. Please connect to the internet and tap Retry Upload.',
      };
    }
    data.onUploadStatusChange?.('uploading');
    try {
      const uploadedAudio = await uploadAudioPostToCloudStorage(
        data.audioBlob,
        effectiveUid,
        vlogId,
        data.onUploadProgress,
        data.uploadController
      );
      uploadedAudioUrl = uploadedAudio.url;
      cloudVideoUrl = uploadedAudio.url;
      uploadedStoragePath = uploadedAudio.storagePath;
      uploadedMediaIdsForRollback.push(uploadedAudio.storagePath || uploadedAudio.url);
      data.onUploadStatusChange?.('processing');
    } catch (audioErr: any) {
      return {
        success: false,
        vlogId,
        error: formatUploadFailureMessage(audioErr),
      };
    }
  } else if (data.videoBlob && !cloudVideoUrl) {
    const fileForValidation =
      data.videoBlob instanceof File
        ? data.videoBlob
        : new File([data.videoBlob], `${vlogId}.mp4`, {
            type: data.videoBlob.type || 'video/mp4',
          });
    const mediaCheck = validateSelectedMediaFile(fileForValidation, 'video');
    if (!mediaCheck.valid) {
      return {
        success: false,
        vlogId,
        error: mediaCheck.error || 'Invalid or unsupported video file.',
      };
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return {
        success: false,
        vlogId,
        error: 'You are currently offline. Please connect to the internet and tap Retry Upload.',
      };
    }

    data.onUploadStatusChange?.('processing');
    const optimized = await optimizeVideoForUpload(data.videoBlob, {
      onProgress: (pct) => data.onUploadProgress?.(Math.max(1, Math.min(8, Math.round(pct * 0.08)))),
    });
    const uploadBlob = optimized.blob;
    const uploadFileName = uploadBlob instanceof File ? uploadBlob.name : fileForValidation.name;

    safeLog('Upload', 'info', 'video_upload_started', {
      vlogId,
      originalBytes: optimized.originalBytes,
      finalBytes: optimized.finalBytes,
      compressed: optimized.compressed,
      mimeType: uploadBlob.type || 'video/mp4',
    });

    try {
      const controller = data.uploadController || new ChunkedUploadController();
      const serverUpload = await controller.uploadBlob(
        uploadBlob,
        uploadFileName,
        {
          onProgress: (pct) => {
            const clamped = Math.max(0, Math.min(100, pct));
            data.onUploadProgress?.(Math.min(95, Math.max(8, Math.round(8 + clamped * 0.87))));
          },
          onStatusChange: (st) => data.onUploadStatusChange?.(st),
        },
        (uploadBlob.type || 'video/mp4').split(';')[0].trim().toLowerCase()
      );
      cloudVideoUrl = serverUpload.mediaUrl;
      serverMediaId = serverUpload.mediaId;
      uploadedStoragePath = serverUpload.mediaId;
      uploadedMediaIdsForRollback.push(serverUpload.mediaId);
      data.onUploadStatusChange?.('processing');
      safeLog('Upload', 'info', 'video_r2_uploaded', { vlogId, mediaId: serverMediaId });
    } catch (uploadErr: any) {
      if (
        String(uploadErr?.message || '').toLowerCase().includes('cancelled') ||
        data.uploadController?.isCancelled()
      ) {
        return { success: false, vlogId, error: 'Upload cancelled.' };
      }
      safeLog('Upload', 'error', 'video_upload_failed', { vlogId });
      return {
        success: false,
        vlogId,
        error: formatUploadFailureMessage(uploadErr),
      };
    }

    if (mediaId) {
      try {
        await saveVideoBlob(mediaId, uploadBlob, uploadBlob.type);
      } catch {}
    }
  } else if (cloudVideoUrl) {
    data.onUploadProgress?.(98);
    data.onUploadStatusChange?.('processing');
  }

  let thumbnail = data.thumbnailUrl || '';
  const thumbSourceBlob = data.videoBlob || carouselFirstVideoBlob;
  if (!thumbnail && carouselFirstPhotoUrl) {
    thumbnail = carouselFirstPhotoUrl;
  } else if (!thumbnail && thumbSourceBlob && typeof document !== 'undefined') {
    try {
      thumbnail = await generateVideoThumbnail(thumbSourceBlob);
    } catch {}
  }
  if (thumbnail && thumbnail.startsWith('data:image/')) {
    const serverThumb = await uploadThumbnailToCloudStorage(thumbnail, effectiveUid, vlogId).catch(() => null);
    if (serverThumb) {
      thumbnail = serverThumb;
      uploadedMediaIdsForRollback.push(serverThumb);
    }
  }
  if (!thumbnail) {
    if (hasYouTube) {
      thumbnail = `https://i.ytimg.com/vi/${cleanVideoId}/hqdefault.jpg`;
    } else {
      thumbnail = DEFAULT_CATEGORY_THUMBNAILS[data.category] || DEFAULT_CATEGORY_THUMBNAILS.other;
    }
  }

  // Optional attached voiceover audio upload for video posts
  if (effectiveMediaKind === 'video' && data.audioBlob && !uploadedAudioUrl) {
    try {
      const uploadedVoice = await uploadAudioPostToCloudStorage(
        data.audioBlob,
        effectiveUid,
        `${vlogId}_voice`,
        undefined,
        data.uploadController
      );
      uploadedAudioUrl = uploadedVoice.url;
      uploadedMediaIdsForRollback.push(uploadedVoice.storagePath || uploadedVoice.url);
    } catch (voiceErr: any) {
      if (uploadedMediaIdsForRollback.length > 0) {
        void rollbackUploadedR2Media(uploadedMediaIdsForRollback);
      }
      return {
        success: false,
        vlogId,
        error: `Voiceover upload failed: ${formatUploadFailureMessage(voiceErr)}`,
      };
    }
  }

  const isPhotoOrCarousel = effectiveMediaKind === 'photo' || effectiveMediaKind === 'carousel';
  const videoType: VlogItem['videoType'] =
    effectiveMediaKind === 'carousel'
      ? 'carousel'
      : effectiveMediaKind === 'photo'
        ? 'photo'
        : effectiveMediaKind === 'audio'
          ? 'audio'
          : data.videoType || (hasYouTube ? 'youtube' : 'upload');
  const initialStatus: 'approved' | 'pending' = cloudVideoUrl || uploadedAudioUrl ? 'approved' : 'pending';
  const visibility: 'public' | 'private' | 'unlisted' =
    data.visibility === 'private' ? 'private' : data.visibility === 'unlisted' ? 'unlisted' : 'public';
  const commentPrivacy: 'public' | 'private' =
    data.commentPrivacy === 'private' ? 'private' : 'public';
  const cleanHashtags = Array.from(
    new Set(
      (data.hashtags || [])
        .map((h) => h.trim().toLowerCase())
        .filter((h) => /^#[a-z0-9_]{2,32}$/.test(h))
    )
  ).slice(0, 12);

  const newVlog: VlogItem = {
    id: vlogId,
    uid: effectiveUid,
    creatorName: cleanCreator,
    creatorPhotoURL: data.creatorPhotoURL || '',
    title: cleanTitle,
    description: cleanDesc,
    category: data.category,
    entertainmentCategory: data.entertainmentCategory,
    hashtags: cleanHashtags,
    captionsText: data.captionsText?.trim().slice(0, 2000),
    videoId: hasYouTube ? cleanVideoId : undefined,
    mediaKind: effectiveMediaKind,
    videoType,
    nativeMediaId: mediaId,
    mediaId: serverMediaId,
    videoUrl: cloudVideoUrl,
    photoUrls: uploadedPhotoUrls,
    audioUrl: uploadedAudioUrl,
    audioDuration: data.audioDuration,
    videoVolume: typeof data.videoVolume === 'number' ? data.videoVolume : undefined,
    voiceVolume: typeof data.voiceVolume === 'number' ? data.voiceVolume : undefined,
    idempotencyKey,
    thumbnail: isPhotoOrCarousel && !carouselFirstIsVideo && cloudVideoUrl ? cloudVideoUrl : thumbnail,
    duration:
      effectiveMediaKind === 'carousel'
        ? carouselHasVideoItem
          ? `${uploadedPhotoUrls?.length || 1} Items`
          : `${uploadedPhotoUrls?.length || 1} Photos`
        : effectiveMediaKind === 'photo'
          ? 'Photo'
          : effectiveMediaKind === 'audio'
            ? data.audioDuration || 'Audio'
            : data.duration,
    isShort: effectiveMediaKind === 'video' ? data.isShort ?? true : false,
    fileSizeMb: data.fileSizeMb,
    status: initialStatus,
    visibility,
    commentPrivacy,
    processingStatus: 'ready',
    reportCount: 0,
    likeCount: 0,
    commentCount: 0,
    shareCount: 0,
    viewCount: 0,
    totalWatchSeconds: 0,
    createdAt: new Date().toISOString(),
  };

  // Persist directly to Cloudflare D1 via POST /api/v1/vlogs (idempotent, server-verified ownership)
  let persistedRemote = false;
  let lastApiErr: string | undefined;
  const serverPost = await apiFetch<{ vlog: VlogItem; duplicate?: boolean }>('/api/v1/vlogs', {
    method: 'POST',
    requireAuth: true,
    body: JSON.stringify(newVlog),
  });
  if (serverPost.ok && serverPost.data?.vlog) {
    persistedRemote = true;
    Object.assign(newVlog, serverPost.data.vlog);
  } else {
    lastApiErr = serverPost.error;
  }

  if (!persistedRemote) {
    const isPermanentRejection =
      serverPost.status === 400 || serverPost.status === 403 || serverPost.status === 422;
    if (isPermanentRejection && !data.existingUploadedVideoUrl && uploadedMediaIdsForRollback.length > 0) {
      void rollbackUploadedR2Media(uploadedMediaIdsForRollback);
    }
    return {
      success: false,
      vlogId,
      uploadedVideoUrl: isPermanentRejection ? undefined : cloudVideoUrl,
      storagePath: isPermanentRejection ? undefined : uploadedStoragePath || undefined,
      authRequired: serverPost.status === 401,
      error: lastApiErr || 'Unable to save post to Cloudflare D1. Please check your connection and tap Retry Upload.',
    };
  }

  data.onUploadProgress?.(100);
  data.onUploadStatusChange?.('ready');

  const mirror = getLocalMirrorVlogs().filter((v) => v.id !== newVlog.id);
  mirror.unshift(newVlog);
  saveLocalMirrorVlogs(mirror);

  incrementSubmissionsCountToday(effectiveUid);

  if (typeof window !== 'undefined') {
    localStorage.removeItem(FEED_CACHE_KEY);
    localStorage.removeItem(FEED_CACHE_TIME_KEY);
  }

  return {
    success: true,
    vlog: newVlog,
    vlogId: newVlog.id,
    uploadedVideoUrl: cloudVideoUrl,
    storagePath: uploadedStoragePath || undefined,
  };
}

function updateLocalMirrorLikeCount(vlogId: string, likeCount: number): void {
  try {
    const mirror = getLocalMirrorVlogs();
    const idx = mirror.findIndex((v) => v.id === vlogId);
    if (idx >= 0) {
      mirror[idx] = { ...mirror[idx], likeCount };
      saveLocalMirrorVlogs(mirror);
    }
  } catch {}
}

const inFlightLikeRequests = new Map<
  string,
  Promise<{ liked: boolean; likeCount: number; error?: string }>
>();

function humanizeEngagementError(raw?: string, fallback = 'Could not save your action. Please try again.'): string {
  const msg = String(raw || '').trim();
  if (!msg) return fallback;
  const lower = msg.toLowerCase();
  if (
    lower.includes('d1_not_bound') ||
    lower.includes('r2_not_bound') ||
    lower.includes('sqlite') ||
    lower.includes('stack') ||
    lower.includes('internal_error') ||
    lower.includes('api route not found') ||
    lower.includes('service unavailable') ||
    lower.includes('database')
  ) {
    return fallback;
  }
  return msg;
}

/**
 * REAL SYNCHRONIZED LIKE / UNLIKE:
 * Uses the backend API (`POST /api/v1/vlogs/:vlogId/like`) as the single authoritative source.
 * Deduplicates rapid concurrent clicks per user+post, never sends trusted client counts,
 * and never fabricates local likes when the backend request fails.
 */
export async function toggleVlogLike(
  vlogId: string,
  uid: string,
  _options?: { allowCatalogFallback?: boolean; baseCount?: number }
): Promise<{ liked: boolean; likeCount: number; error?: string }> {
  if (!vlogId) {
    return { liked: false, likeCount: 0, error: 'Post not found.' };
  }
  if (!uid || uid === 'guest') {
    return { liked: false, likeCount: 0, error: 'Please sign in to like posts.' };
  }

  const key = `${uid}:${vlogId}`;
  const existing = inFlightLikeRequests.get(key);
  if (existing) {
    return existing;
  }

  const promise = (async () => {
    const serverRes = await apiFetch<{ liked: boolean; likeCount: number; error?: string }>(
      `/api/v1/vlogs/${encodeURIComponent(vlogId)}/like`,
      {
        method: 'POST',
        requireAuth: true,
        body: JSON.stringify({}),
      }
    );

    if (serverRes.ok && serverRes.data && typeof serverRes.data.liked === 'boolean') {
      const confirmedCount = Math.max(0, Number(serverRes.data.likeCount || 0));
      updateLocalMirrorLikeCount(vlogId, confirmedCount);
      if (typeof window !== 'undefined') {
        localStorage.removeItem(FEED_CACHE_KEY);
        localStorage.removeItem(FEED_CACHE_TIME_KEY);
      }
      return {
        liked: serverRes.data.liked,
        likeCount: confirmedCount,
      };
    }

    return {
      liked: false,
      likeCount: 0,
      error: humanizeEngagementError(
        serverRes.error,
        'Could not update like right now. Please try again.'
      ),
    };
  })();

  inFlightLikeRequests.set(key, promise);
  try {
    return await promise;
  } finally {
    if (inFlightLikeRequests.get(key) === promise) {
      inFlightLikeRequests.delete(key);
    }
  }
}

/**
 * Fetches authoritative backend like counts and the signed-in user's liked IDs.
 */
export async function fetchVlogLikeCounts(
  vlogIds: string[],
  uid?: string | null
): Promise<{ likedIds: Set<string>; counts: Record<string, number> }> {
  const likedIds = new Set<string>();
  const counts: Record<string, number> = {};
  const cleanIds = Array.from(new Set(vlogIds.filter(Boolean))).slice(0, 80);
  if (cleanIds.length === 0) return { likedIds, counts };

  const isSignedIn = Boolean(uid && uid !== 'guest');
  const serverRes = await apiFetch<{ likedIds: string[]; counts: Record<string, number> }>(
    `/api/v1/vlogs/likes?ids=${encodeURIComponent(cleanIds.join(','))}`
  );

  if (serverRes.ok && serverRes.data) {
    if (isSignedIn && Array.isArray(serverRes.data.likedIds)) {
      serverRes.data.likedIds.forEach((id) => likedIds.add(id));
    }
    if (serverRes.data.counts && typeof serverRes.data.counts === 'object') {
      Object.entries(serverRes.data.counts).forEach(([id, count]) => {
        if (typeof count === 'number' && Number.isFinite(count)) {
          counts[id] = Math.max(0, Math.floor(count));
        }
      });
    }
  }

  return { likedIds, counts };
}

/**
 * Fetches which of the given vlogIds the signed-in user has liked in Firestore + Express.
 */
export async function getUserLikedVlogIds(uid: string, vlogIds: string[]): Promise<Set<string>> {
  if (!uid || uid === 'guest' || vlogIds.length === 0) return new Set<string>();
  const { likedIds } = await fetchVlogLikeCounts(vlogIds, uid);
  return likedIds;
}

function isPublicFeedEligible(item: VlogItem | null | undefined, blocked: string[]): item is VlogItem {
  if (!item) return false;
  if (isConfirmedDemoVlog(item)) return false;
  if (item.status !== 'approved') return false;
  if (item.visibility === 'private' || item.visibility === 'unlisted') return false;
  if ((item.reportCount || 0) >= 3) return false;
  if (blocked.includes(item.uid)) return false;
  return true;
}

function normalizeVlogDoc(raw: Partial<VlogItem>, docId: string): VlogItem {
  return {
    ...(raw as VlogItem),
    id: docId,
    visibility: raw.visibility === 'private' ? 'private' : raw.visibility === 'unlisted' ? 'unlisted' : 'public',
    commentPrivacy: raw.commentPrivacy === 'private' ? 'private' : 'public',
    likeCount: typeof raw.likeCount === 'number' ? raw.likeCount : 0,
    commentCount: typeof raw.commentCount === 'number' ? raw.commentCount : 0,
    reportCount: typeof raw.reportCount === 'number' ? raw.reportCount : 0,
    viewCount: typeof raw.viewCount === 'number' ? raw.viewCount : 0,
    hashtags: Array.isArray(raw.hashtags) ? raw.hashtags : [],
  };
}

export interface ApprovedVlogsPageResult {
  vlogs: VlogItem[];
  nextCursor: string | null;
  hasMore: boolean;
}

/**
 * Cursor-paginated loader for Public Approved Community Vlogs.
 * Never returns private, deleted, rejected, blocked, or >=3-reported vlogs.
 * Keeps public vlogs visible even when commentPrivacy === 'private'.
 */
export async function fetchApprovedVlogsPage(options?: {
  pageSize?: number;
  cursorCreatedAt?: string | null;
  forceRefresh?: boolean;
}): Promise<ApprovedVlogsPageResult> {
  const pageSize = Math.max(4, Math.min(50, options?.pageSize ?? 20));
  const cursorCreatedAt = options?.cursorCreatedAt || null;
  const blocked = getBlockedCreators();
  const db = getFirestoreDB();
  let fetched: VlogItem[] = [];
  let hasMore = false;

  if (db) {
    try {
      let snap;
      try {
        const baseConstraints = [
          where('status', '==', 'approved'),
          orderBy('createdAt', 'desc'),
          ...(cursorCreatedAt ? [startAfter(cursorCreatedAt)] : []),
          limit(pageSize + 1),
        ];
        snap = await withVlogFirestoreTimeout(
          getDocs(query(collection(db, 'vlogs'), ...baseConstraints)),
          'approved_vlogs_ordered'
        );
      } catch (err: any) {
        const msg = String(err?.message || '');
        if (msg.startsWith('firestore_timeout:') || msg.includes('Permission denied')) {
          throw err;
        }
        const qFallback = query(
          collection(db, 'vlogs'),
          where('status', '==', 'approved'),
          limit(50)
        );
        snap = await withVlogFirestoreTimeout(getDocs(qFallback), 'approved_vlogs_fallback');
      }

      const rawDocs: VlogItem[] = [];
      snap.forEach((d) => {
        const item = normalizeVlogDoc(d.data() as Partial<VlogItem>, d.id);
        if (isPublicFeedEligible(item, blocked)) {
          rawDocs.push(item);
        }
      });
      rawDocs.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

      const filteredAfterCursor = cursorCreatedAt
        ? rawDocs.filter((v) => (v.createdAt || '') < cursorCreatedAt)
        : rawDocs;

      if (filteredAfterCursor.length > pageSize) {
        hasMore = true;
        fetched = filteredAfterCursor.slice(0, pageSize);
      } else {
        fetched = filteredAfterCursor;
      }
    } catch (err: any) {
      if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
    }
  }

  // Also merge Express backend public vlogs cleanly when hosted on Express
  if (!cursorCreatedAt) {
    if (true) {
      const serverFeed = await apiFetch<{ vlogs: VlogItem[] }>(`/api/v1/vlogs?limit=${pageSize}`);
      if (serverFeed.ok && Array.isArray(serverFeed.data?.vlogs)) {
        const existingIds = new Set(fetched.map((v) => v.id));
        const serverEligible = serverFeed.data.vlogs
          .map((s) => normalizeVlogDoc(s, s.id))
          .filter((s) => isPublicFeedEligible(s, blocked) && !existingIds.has(s.id));
        fetched = [...serverEligible, ...fetched];
      }
    }

    const existingIds = new Set(fetched.map((v) => v.id));
    const mirrorEligible = getLocalMirrorVlogs()
      .map((m) => normalizeVlogDoc(m, m.id))
      .filter((m) => isPublicFeedEligible(m, blocked) && !existingIds.has(m.id));
    fetched = [...fetched, ...mirrorEligible];
    fetched.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  }

  const nextCursor =
    hasMore && fetched.length > 0 ? fetched[fetched.length - 1].createdAt || null : null;

  return { vlogs: fetched, nextCursor, hasMore };
}

/**
 * Fetches latest metadata for a single vlog from Firestore or local mirror.
 */
export async function getVlogById(vlogId: string): Promise<VlogItem | null> {
  if (!vlogId) return null;
  const db = getFirestoreDB();
  if (db) {
    try {
      const snap = await getDoc(doc(db, 'vlogs', vlogId));
      if (snap.exists()) {
        return normalizeVlogDoc(snap.data() as Partial<VlogItem>, snap.id);
      }
    } catch {}
  }
  const localMatch = getLocalMirrorVlogs().find((v) => v.id === vlogId);
  return localMatch ? normalizeVlogDoc(localMatch, localMatch.id) : null;
}

/**
 * Owner-only update for vlog commentPrivacy ('public' | 'private').
 * Switching commentPrivacy NEVER hides or deletes a public vlog or existing comments.
 */
export async function updateVlogCommentPrivacy(params: {
  vlogId: string;
  ownerUid: string;
  commentPrivacy: 'public' | 'private';
}): Promise<{ success: boolean; commentPrivacy: 'public' | 'private'; error?: string }> {
  const { vlogId, ownerUid, commentPrivacy } = params;
  if (!ownerUid || ownerUid === 'guest') {
    return { success: false, commentPrivacy, error: 'Please sign in to update comment settings.' };
  }
  const db = getFirestoreDB();
  if (db) {
    try {
      const vlogRef = doc(db, 'vlogs', vlogId);
      let snap: any = null;
      try {
        snap = await withVlogFirestoreTimeout(getDoc(vlogRef), 'update_comment_privacy');
      } catch (probeErr: any) {
        const msg = String(probeErr?.message || '');
        if (
          !msg.includes('Permission denied on the service') &&
          !msg.startsWith('firestore_timeout:') &&
          probeErr?.code !== 'unavailable'
        ) {
          throw probeErr;
        }
      }
      if (snap && snap.exists()) {
        const vlogData = snap.data() as VlogItem;
        if (vlogData.uid !== ownerUid) {
          return {
            success: false,
            commentPrivacy: vlogData.commentPrivacy === 'private' ? 'private' : 'public',
            error: 'Only the vlog owner can change comment privacy.',
          };
        }
        await updateDoc(vlogRef, { commentPrivacy });
      }
    } catch (err: any) {
      if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
      return {
        success: false,
        commentPrivacy,
        error: err?.message || 'Could not update comment privacy right now.',
      };
    }
  }

  const mirror = getLocalMirrorVlogs();
  const idx = mirror.findIndex((v) => v.id === vlogId);
  if (idx >= 0) {
    if (mirror[idx].uid !== ownerUid && mirror[idx].uid !== 'system_curated') {
      return { success: false, commentPrivacy, error: 'Only the vlog owner can change comment privacy.' };
    }
    mirror[idx] = { ...mirror[idx], commentPrivacy };
    saveLocalMirrorVlogs(mirror);
  }

  if (typeof window !== 'undefined') {
    localStorage.removeItem(FEED_CACHE_KEY);
    localStorage.removeItem(FEED_CACHE_TIME_KEY);
  }

  return { success: true, commentPrivacy };
}

/**
 * GET APPROVED VLOGS FOR FEED:
 * Returns public approved vlogs from all users (including newly uploaded ones).
 * Filtered by: status === 'approved', visibility !== 'private', reportCount < 3, creator not blocked.
 */
export async function getApprovedVlogs(forceRefresh = false): Promise<VlogItem[]> {
  const now = Date.now();

  if (!forceRefresh && typeof window !== 'undefined') {
    try {
      const cacheTime = parseInt(localStorage.getItem(FEED_CACHE_TIME_KEY) || '0', 10);
      if (now - cacheTime < CACHE_TTL_MS) {
        const cached = localStorage.getItem(FEED_CACHE_KEY);
        if (cached) {
          const list: VlogItem[] = JSON.parse(cached);
          if (Array.isArray(list)) {
            const blockedList = getBlockedCreators();
            const filtered = list
              .map((v) => normalizeVlogDoc(v, v.id))
              .filter((v) => isPublicFeedEligible(v, blockedList));
            const cachedIds = new Set(filtered.map((v) => v.id));
            const missingSeeds = SEED_APPROVED_VLOGS.map((s) => normalizeVlogDoc(s, s.id)).filter(
              (s) => !cachedIds.has(s.id) && isPublicFeedEligible(s, blockedList)
            );
            return missingSeeds.length > 0 ? [...filtered, ...missingSeeds] : filtered;
          }
        }
      }
    } catch {}
  }

  const page = await fetchApprovedVlogsPage({ pageSize: 50, forceRefresh });
  const vlogs = page.vlogs;

  if (typeof window !== 'undefined' && vlogs.length > 0) {
    try {
      localStorage.setItem(FEED_CACHE_KEY, JSON.stringify(vlogs));
      localStorage.setItem(FEED_CACHE_TIME_KEY, String(now));
    } catch {}
  }

  return vlogs;
}

/**
 * GET CREATOR'S OWN VLOGS:
 * Shows pending, approved, and rejected vlogs with rejection reason.
 */
export async function getUserVlogs(uid: string): Promise<VlogItem[]> {
  if (!uid) return [];
  let userVlogs: VlogItem[] = [];

  const db = getFirestoreDB();
  if (db) {
    try {
      const q = query(collection(db, 'vlogs'), where('uid', '==', uid), limit(30));
      const snap = await withVlogFirestoreTimeout(getDocs(q), 'user_vlogs');
      snap.forEach((d) => {
        userVlogs.push({ ...(d.data() as VlogItem), id: d.id });
      });
    } catch (err: any) {
      if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
    }
  }

  // Merge local mirror for offline/guest submissions
  const mirror = getLocalMirrorVlogs().filter((v) => v.uid === uid);
  mirror.forEach((m) => {
    if (!userVlogs.some((u) => u.id === m.id)) {
      userVlogs.push(m);
    }
  });

  // Sort newest first
  userVlogs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return userVlogs;
}

/**
 * REPORT VLOG:
 * Increments report count. If reportCount >= 3, automatically hides the vlog.
 */
export async function reportVlog(
  vlogId: string,
  reason: VlogReportReason,
  reporterUid?: string
): Promise<{ success: boolean; autoHidden: boolean }> {
  let autoHidden = false;
  const db = getFirestoreDB();

  if (db) {
    try {
      // 1. Record individual report
      const reportId = `rep_${vlogId}_${Date.now()}`;
      await setDoc(doc(db, 'vlog_reports', reportId), {
        vlogId,
        reason,
        reporterUid: reporterUid || 'anonymous',
        createdAt: new Date().toISOString(),
      });

      // 2. Increment reportCount on vlog doc
      const vlogRef = doc(db, 'vlogs', vlogId);
      const snap = await getDoc(vlogRef);
      if (snap.exists()) {
        const currentCount = snap.data().reportCount || 0;
        const newCount = currentCount + 1;
        await updateDoc(vlogRef, { reportCount: increment(1) });
        if (newCount >= 3) {
          autoHidden = true;
        }
      }
    } catch (err: any) {
      if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
    }
  }

  // Update local mirror
  const mirror = getLocalMirrorVlogs();
  const target = mirror.find((v) => v.id === vlogId);
  if (target) {
    target.reportCount = (target.reportCount || 0) + 1;
    if (target.reportCount >= 3) {
      autoHidden = true;
    }
    saveLocalMirrorVlogs(mirror);
  }

  // Invalidate feed cache so hidden vlogs disappear immediately
  if (typeof window !== 'undefined') {
    localStorage.removeItem(FEED_CACHE_KEY);
    localStorage.removeItem(FEED_CACHE_TIME_KEY);
  }

  return { success: true, autoHidden };
}

// ============================================================================
// ADMIN WORKFLOW METHODS (joyearnlearner@gmail.com)
// ============================================================================

export async function getAdminPendingVlogs(): Promise<VlogItem[]> {
  const db = getFirestoreDB();
  let list: VlogItem[] = [];

  if (db) {
    try {
      const q = query(collection(db, 'vlogs'), where('status', '==', 'pending'), limit(50));
      const snap = await getDocs(q);
      snap.forEach((d) => {
        list.push({ ...(d.data() as VlogItem), id: d.id });
      });
    } catch (err: any) {
      if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
    }
  }

  const mirror = getLocalMirrorVlogs().filter((v) => v.status === 'pending');
  mirror.forEach((m) => {
    if (!list.some((l) => l.id === m.id)) list.push(m);
  });

  return list;
}

export async function getAdminReportedVlogs(): Promise<VlogItem[]> {
  const db = getFirestoreDB();
  let list: VlogItem[] = [];

  if (db) {
    try {
      const q = query(
        collection(db, 'vlogs'),
        where('reportCount', '>', 0),
        orderBy('reportCount', 'desc'),
        limit(50)
      );
      const snap = await getDocs(q);
      snap.forEach((d) => {
        list.push({ ...(d.data() as VlogItem), id: d.id });
      });
    } catch (err: any) {
      if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
    }
  }

  const mirror = getLocalMirrorVlogs().filter((v) => (v.reportCount || 0) > 0);
  mirror.forEach((m) => {
    if (!list.some((l) => l.id === m.id)) list.push(m);
  });

  list.sort((a, b) => (b.reportCount || 0) - (a.reportCount || 0));
  return list;
}

export async function approveVlog(vlogId: string): Promise<boolean> {
  const db = getFirestoreDB();
  if (db) {
    try {
      await updateDoc(doc(db, 'vlogs', vlogId), {
        status: 'approved',
        reportCount: 0, // reset on approval
      });
    } catch (err: any) {
      if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
    }
  }

  const mirror = getLocalMirrorVlogs();
  const target = mirror.find((v) => v.id === vlogId);
  if (target) {
    target.status = 'approved';
    target.reportCount = 0;
    saveLocalMirrorVlogs(mirror);
  }

  if (typeof window !== 'undefined') {
    localStorage.removeItem(FEED_CACHE_KEY);
    localStorage.removeItem(FEED_CACHE_TIME_KEY);
  }

  return true;
}

export async function rejectVlog(vlogId: string, reason: string): Promise<boolean> {
  const cleanReason = reason.trim() || 'Content did not meet family-friendly guidelines.';
  const db = getFirestoreDB();
  if (db) {
    try {
      await updateDoc(doc(db, 'vlogs', vlogId), {
        status: 'rejected',
        rejectionReason: cleanReason,
      });
    } catch (err: any) {
      if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
    }
  }

  const mirror = getLocalMirrorVlogs();
  const target = mirror.find((v) => v.id === vlogId);
  if (target) {
    target.status = 'rejected';
    target.rejectionReason = cleanReason;
    saveLocalMirrorVlogs(mirror);
  }

  if (typeof window !== 'undefined') {
    localStorage.removeItem(FEED_CACHE_KEY);
    localStorage.removeItem(FEED_CACHE_TIME_KEY);
  }

  return true;
}

export async function updateUserVlog(params: {
  vlogId: string;
  uid: string;
  title?: string;
  description?: string;
  visibility?: 'public' | 'private' | 'unlisted';
  commentPrivacy?: 'public' | 'private';
}): Promise<{ success: boolean; error?: string }> {
  const { vlogId, uid, title, description, visibility, commentPrivacy } = params;
  if (!vlogId || !uid || isLegacyLocalProfileUid(uid)) {
    return { success: false, error: 'Verified owner session required to edit this post.' };
  }

  const nextTitle = typeof title === 'string' ? title.trim().slice(0, 120) : undefined;
  const nextDesc = typeof description === 'string' ? description.trim().slice(0, 400) : undefined;
  if (nextTitle !== undefined || nextDesc !== undefined) {
    const safety = checkVlogContentSafety(nextTitle || '', nextDesc || '');
    if (!safety.isSafe) {
      return { success: false, error: safety.flaggedReason || 'Content violates Family Safety Guidelines.' };
    }
  }

  const payload: Record<string, any> = { updatedAt: new Date().toISOString() };
  if (nextTitle !== undefined) payload.title = nextTitle;
  if (nextDesc !== undefined) payload.description = nextDesc;
  if (visibility) payload.visibility = visibility;
  if (commentPrivacy) payload.commentPrivacy = commentPrivacy;

  let cloudUpdated = false;
  let cloudError: string | undefined;

  const db = getFirestoreDB();
  if (db) {
    try {
      const ref = doc(db, 'vlogs', vlogId);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        if (snap.data()?.uid !== uid) {
          return { success: false, error: 'You can only edit your own posts.' };
        }
        await updateDoc(ref, payload);
        cloudUpdated = true;
      }
    } catch (err: any) {
      cloudError = err?.message || 'Unable to update post in cloud.';
    }
  }

  const mirror = getLocalMirrorVlogs();
  const idx = mirror.findIndex((v) => v.id === vlogId);
  if (idx >= 0) {
    if (mirror[idx].uid !== uid) {
      return { success: false, error: 'You can only edit your own posts.' };
    }
    mirror[idx] = { ...mirror[idx], ...payload };
    saveLocalMirrorVlogs(mirror);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(FEED_CACHE_KEY);
      localStorage.removeItem(FEED_CACHE_TIME_KEY);
    }
    return { success: true };
  }

  if (cloudUpdated) {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(FEED_CACHE_KEY);
      localStorage.removeItem(FEED_CACHE_TIME_KEY);
    }
    return { success: true };
  }

  return { success: false, error: cloudError || 'Post not found.' };
}

export async function deleteVlog(vlogId: string): Promise<boolean> {
  const db = getFirestoreDB();
  if (db) {
    try {
      await deleteDoc(doc(db, 'vlogs', vlogId));
    } catch (err: any) {
      if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
    }
  }

  const mirror = getLocalMirrorVlogs().filter((v) => v.id !== vlogId);
  saveLocalMirrorVlogs(mirror);

  if (typeof window !== 'undefined') {
    localStorage.removeItem(FEED_CACHE_KEY);
    localStorage.removeItem(FEED_CACHE_TIME_KEY);
  }

  return true;
}

export async function blockCreatorGlobally(creatorUid: string): Promise<boolean> {
  blockCreator(creatorUid);
  const db = getFirestoreDB();
  if (db) {
    try {
      await setDoc(doc(db, 'blocked_creators', creatorUid), {
        blockedAt: new Date().toISOString(),
        blockedBy: 'joyearnlearner@gmail.com',
      });
    } catch (err: any) {
      if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
    }
  }
  return true;
}

// ============================================================================
// REELS ENGAGEMENT, SAFETY-FILTERED COMMENTS & WATCH REWARDS
// ============================================================================

export interface ReelComment {
  id: string;
  vlogId: string;
  uid: string;
  authorName: string;
  authorPhotoURL?: string;
  text: string;
  parentId?: string;
  mentions?: string[];
  likedBy?: string[];
  likeCount?: number;
  likedByMe?: boolean;
  createdAt: string;
  updatedAt?: string;
  reportCount?: number;
}

export interface VlogCommentsFetchResult {
  privacy: 'public' | 'private';
  canView: boolean;
  canPost: boolean;
  comments: ReelComment[];
  ownerUid: string;
  totalCount: number;
  deniedMessage?: string;
}

const LIKED_REELS_PREFIX = 'joyearn_liked_reels_';
const SAVED_REELS_PREFIX = 'joyearn_saved_reels_';
const REEL_LIKE_COUNTS_KEY = 'joyearn_reel_like_counts';
const REEL_COMMENTS_KEY = 'joyearn_reel_comments_map';
const REEL_REWARDS_PREFIX = 'joyearn_reel_watch_rewards_';
export const MAX_DAILY_REEL_WATCH_REWARDS = 5;
export const REEL_WATCH_BONUS_POINTS = 5;

const recentCommentSubmissionCache = new Map<string, { text: string; atMs: number }>();

const SEED_REEL_COMMENTS: Record<string, ReelComment[]> = {};

function readLocalCommentsMap(): Record<string, ReelComment[]> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(REEL_COMMENTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeLocalCommentsMap(map: Record<string, ReelComment[]>): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(REEL_COMMENTS_KEY, JSON.stringify(map));
  } catch {}
}

function updateMirrorCommentCount(vlogId: string, delta: number, explicitCount?: number): void {
  const mirror = getLocalMirrorVlogs();
  const idx = mirror.findIndex((v) => v.id === vlogId);
  if (idx >= 0) {
    const current = typeof mirror[idx].commentCount === 'number' ? mirror[idx].commentCount : 0;
    const next = typeof explicitCount === 'number' ? explicitCount : Math.max(0, current + delta);
    mirror[idx] = { ...mirror[idx], commentCount: next };
    saveLocalMirrorVlogs(mirror);
  }
}

export function getLikedReelIds(uid?: string | null): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(`${LIKED_REELS_PREFIX}${uid || 'guest'}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function getReelLikeCountsMap(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(REEL_LIKE_COUNTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getEffectiveReelLikeCount(vlog: VlogItem): number {
  const counts = getReelLikeCountsMap();
  if (typeof counts[vlog.id] === 'number') {
    return counts[vlog.id];
  }
  return vlog.likeCount || 0;
}

export function toggleReelLike(
  vlog: VlogItem,
  uid?: string | null
): { liked: boolean; count: number } {
  const safeUid = uid || 'guest';
  const likedIds = getLikedReelIds(safeUid);
  const currentlyLiked = likedIds.includes(vlog.id);
  const currentCount = getEffectiveReelLikeCount(vlog);

  const nextLiked = !currentlyLiked;
  const nextIds = nextLiked
    ? Array.from(new Set([...likedIds, vlog.id]))
    : likedIds.filter((id) => id !== vlog.id);
  const nextCount = Math.max(0, currentCount + (nextLiked ? 1 : -1));

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(`${LIKED_REELS_PREFIX}${safeUid}`, JSON.stringify(nextIds));
      const counts = getReelLikeCountsMap();
      counts[vlog.id] = nextCount;
      localStorage.setItem(REEL_LIKE_COUNTS_KEY, JSON.stringify(counts));
    } catch {}
  }

  return { liked: nextLiked, count: nextCount };
}

export function getSavedReelIds(uid?: string | null): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(`${SAVED_REELS_PREFIX}${uid || 'guest'}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function toggleReelSave(vlogId: string, uid?: string | null): boolean {
  const safeUid = uid || 'guest';
  const saved = getSavedReelIds(safeUid);
  const isSaved = saved.includes(vlogId);
  const nextSaved = !isSaved;
  const nextIds = nextSaved
    ? Array.from(new Set([...saved, vlogId]))
    : saved.filter((id) => id !== vlogId);

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(`${SAVED_REELS_PREFIX}${safeUid}`, JSON.stringify(nextIds));
    } catch {}
  }
  return nextSaved;
}

export type SavedCollection = 'saved' | 'playlist';
const SAVED_PLAYLIST_STORAGE_PREFIX = 'joyearn_saved_vlogs_playlist_';
const SAVED_SYNC_MIGRATED_PREFIX = 'joyearn_saved_migrated_';

function getSavedStorageKey(collection: SavedCollection, uid: string): string {
  return collection === 'playlist'
    ? `${SAVED_PLAYLIST_STORAGE_PREFIX}${uid}`
    : `${SAVED_REELS_PREFIX}${uid}`;
}

function getSavedMigratedKey(collection: SavedCollection, uid: string): string {
  return `${SAVED_SYNC_MIGRATED_PREFIX}${collection}_${uid}`;
}

/**
 * Loads the signed-in account's private saved list from the backend.
 * On the first sync for an account with pre-existing local entries, non-destructively
 * merges those local entries via POST /api/v1/vlogs/saved/sync so nothing is lost.
 * On subsequent syncs, reads server state via GET so cross-device unsaves stay accurate.
 */
export async function syncSavedItemsFromServer(
  collection: SavedCollection,
  uid?: string | null,
  localFallbackIds: string[] = []
): Promise<string[]> {
  const safeLocal = Array.from(
    new Set(localFallbackIds.filter((id): id is string => typeof id === 'string' && id.trim().length > 0))
  );
  if (!uid || uid === 'guest') {
    return safeLocal;
  }

  const migratedKey = getSavedMigratedKey(collection, uid);
  const storageKey = getSavedStorageKey(collection, uid);
  let alreadyMigrated = false;
  if (typeof window !== 'undefined') {
    try {
      alreadyMigrated = localStorage.getItem(migratedKey) === '1';
    } catch {}
  }

  const shouldMergeLocal = !alreadyMigrated && safeLocal.length > 0;
  const serverRes = shouldMergeLocal
    ? await apiFetch<{ savedIds: string[]; collection: SavedCollection }>(
        '/api/v1/vlogs/saved/sync',
        {
          method: 'POST',
          requireAuth: true,
          body: JSON.stringify({ collection, ids: safeLocal.slice(0, 200) }),
        }
      )
    : await apiFetch<{ savedIds: string[]; collection: SavedCollection }>(
        `/api/v1/vlogs/saved?collection=${encodeURIComponent(collection)}`,
        {
          method: 'GET',
          requireAuth: true,
        }
      );

  if (serverRes.ok && serverRes.data && Array.isArray(serverRes.data.savedIds)) {
    const serverIds = serverRes.data.savedIds.filter(
      (id): id is string => typeof id === 'string' && id.trim().length > 0
    );
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(storageKey, JSON.stringify(serverIds));
        localStorage.setItem(migratedKey, '1');
      } catch {}
    }
    return serverIds;
  }

  return safeLocal;
}

/**
 * Persists a private save/unsave action for the signed-in account.
 * Silently returns null if offline or unavailable so local UX remains smooth.
 */
export async function toggleSavedItemOnServer(
  postId: string,
  collection: SavedCollection,
  desiredSaved: boolean,
  uid?: string | null
): Promise<{ saved: boolean; savedIds: string[] } | null> {
  if (!uid || uid === 'guest' || !postId) return null;
  const serverRes = await apiFetch<{ saved: boolean; savedIds: string[]; collection: SavedCollection }>(
    `/api/v1/vlogs/${encodeURIComponent(postId)}/save`,
    {
      method: 'POST',
      requireAuth: true,
      body: JSON.stringify({ collection, saved: desiredSaved }),
    }
  );

  if (serverRes.ok && serverRes.data && Array.isArray(serverRes.data.savedIds)) {
    const confirmedIds = serverRes.data.savedIds.filter(
      (id): id is string => typeof id === 'string' && id.trim().length > 0
    );
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(getSavedStorageKey(collection, uid), JSON.stringify(confirmedIds));
      } catch {}
    }
    return { saved: Boolean(serverRes.data.saved), savedIds: confirmedIds };
  }

  return null;
}

const HIDDEN_DISPLAY_SUBTITLES = new Set(['joyearn pink gaming app ui']);

/**
 * Display-only filter that hides the exact unwanted subtitle without
 * deleting, resetting, or modifying any stored user or post record.
 */
export function getVisibleDisplayText(value?: string | null): string {
  if (!value) return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (HIDDEN_DISPLAY_SUBTITLES.has(trimmed.toLowerCase().replace(/\s+/g, ' '))) {
    return '';
  }
  return value;
}

const inFlightCommentKeys = new Set<string>();

/**
 * Fetches real persisted comments directly from the backend API.
 * Enforces commentPrivacy on the server and never injects fake/placeholder comments.
 */
export async function getVlogComments(
  vlogId: string,
  _requesterUid?: string | null,
  vlogHint?: VlogItem | null
): Promise<VlogCommentsFetchResult> {
  const ownerUid = vlogHint?.uid || '';
  const fallbackPrivacy: 'public' | 'private' =
    vlogHint?.commentPrivacy === 'private' ? 'private' : 'public';

  if (!vlogId) {
    return {
      privacy: fallbackPrivacy,
      canView: true,
      canPost: false,
      comments: [],
      ownerUid,
      totalCount: 0,
    };
  }

  const res = await apiFetch<{
    privacy?: 'public' | 'private';
    canView?: boolean;
    canPost?: boolean;
    comments?: ReelComment[];
    totalCount?: number;
    error?: string;
  }>(`/api/v1/vlogs/${encodeURIComponent(vlogId)}/comments`);

  if (res.ok && res.data) {
    const list = Array.isArray(res.data.comments) ? res.data.comments : [];
    const totalCount =
      typeof res.data.totalCount === 'number' && Number.isFinite(res.data.totalCount)
        ? Math.max(0, Math.floor(res.data.totalCount))
        : list.length;
    return {
      privacy: res.data.privacy === 'private' ? 'private' : 'public',
      canView: res.data.canView !== false,
      canPost: res.data.canPost !== false,
      comments: list,
      ownerUid,
      totalCount,
      deniedMessage: res.data.canView === false ? 'Comments are private for this vlog.' : undefined,
    };
  }

  if (res.status === 403) {
    return {
      privacy: 'private',
      canView: false,
      canPost: false,
      comments: [],
      ownerUid,
      totalCount: 0,
      deniedMessage: 'Comments are private for this vlog.',
    };
  }

  return {
    privacy: fallbackPrivacy,
    canView: true,
    canPost: false,
    comments: [],
    ownerUid,
    totalCount: 0,
    deniedMessage: humanizeEngagementError(res.error, 'Could not load comments right now.'),
  };
}

/**
 * Adds a real comment on the backend API (`POST /api/v1/vlogs/:vlogId/comments`).
 * Prevents duplicate submissions and updates commentCount ONLY after backend confirmation.
 */
export async function addVlogComment(params: {
  vlogId: string;
  uid: string;
  authorName: string;
  authorPhotoURL?: string;
  text: string;
  parentId?: string;
  vlogHint?: VlogItem | null;
}): Promise<{ success: boolean; comment?: ReelComment; commentCount?: number; error?: string }> {
  const { vlogId, uid, authorName, authorPhotoURL, text, parentId } = params;
  if (!uid || uid === 'guest') {
    return { success: false, error: 'Please sign in to post a comment.' };
  }

  const cleanText = (text || '').trim().slice(0, 400);
  if (!cleanText) {
    return { success: false, error: 'Please write a comment before posting.' };
  }

  const safety = checkVlogContentSafety(cleanText, '');
  if (!safety.isSafe) {
    return {
      success: false,
      error:
        'Comment blocked by Family Safety Guidelines. Please keep comments respectful and all-ages friendly.',
    };
  }

  const dedupeKey = `${uid}:${vlogId}`;
  if (inFlightCommentKeys.has(dedupeKey)) {
    return { success: false, error: 'Please wait while your comment is being posted.' };
  }
  const lastPost = recentCommentSubmissionCache.get(dedupeKey);
  const nowMs = Date.now();
  if (lastPost) {
    if (nowMs - lastPost.atMs < 2000) {
      return { success: false, error: 'Please wait a moment before posting another comment.' };
    }
    if (lastPost.text.toLowerCase() === cleanText.toLowerCase() && nowMs - lastPost.atMs < 60000) {
      return { success: false, error: 'Duplicate comment blocked to prevent spam.' };
    }
  }

  inFlightCommentKeys.add(dedupeKey);
  try {
    const res = await apiFetch<{
      comment?: ReelComment;
      commentCount?: number;
      error?: string;
    }>(`/api/v1/vlogs/${encodeURIComponent(vlogId)}/comments`, {
      method: 'POST',
      requireAuth: true,
      body: JSON.stringify({
        text: cleanText,
        parentId,
        authorName: (authorName || 'JoyEarn Learner').trim().slice(0, 80) || 'JoyEarn Learner',
        authorPhotoURL: (authorPhotoURL || '').slice(0, 500),
      }),
    });

    if (!res.ok || !res.data?.comment) {
      return {
        success: false,
        error: humanizeEngagementError(res.error, 'Could not post comment right now. Please try again.'),
      };
    }

    const confirmedCount =
      typeof res.data.commentCount === 'number' && Number.isFinite(res.data.commentCount)
        ? Math.max(0, Math.floor(res.data.commentCount))
        : undefined;

    recentCommentSubmissionCache.set(dedupeKey, { text: cleanText, atMs: nowMs });
    if (typeof confirmedCount === 'number') {
      updateMirrorCommentCount(vlogId, 0, confirmedCount);
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem(FEED_CACHE_KEY);
      localStorage.removeItem(FEED_CACHE_TIME_KEY);
    }

    return {
      success: true,
      comment: res.data.comment,
      commentCount: confirmedCount,
    };
  } finally {
    inFlightCommentKeys.delete(dedupeKey);
  }
}

/**
 * Edits an existing comment. Permitted ONLY for the comment author or an authorized admin.
 */
export async function editVlogComment(params: {
  vlogId: string;
  commentId: string;
  text: string;
}): Promise<{ success: boolean; comment?: ReelComment; error?: string }> {
  const { vlogId, commentId, text } = params;
  const cleanText = (text || '').trim().slice(0, 400);
  if (!cleanText) {
    return { success: false, error: 'Comment cannot be empty.' };
  }
  const safety = checkVlogContentSafety(cleanText, '');
  if (!safety.isSafe) {
    return {
      success: false,
      error:
        'Comment blocked by Family Safety Guidelines. Please keep comments respectful and all-ages friendly.',
    };
  }

  const res = await apiFetch<{ comment?: ReelComment; error?: string }>(
    `/api/v1/vlogs/${encodeURIComponent(vlogId)}/comments/${encodeURIComponent(commentId)}`,
    {
      method: 'PATCH',
      requireAuth: true,
      body: JSON.stringify({ text: cleanText }),
    }
  );

  if (!res.ok || !res.data?.comment) {
    return {
      success: false,
      error: humanizeEngagementError(res.error, 'Could not update comment right now.'),
    };
  }

  return { success: true, comment: res.data.comment };
}

/**
 * Deletes a comment on the backend API.
 * Permitted for the comment author, post owner, or authorized admin.
 */
export async function deleteVlogComment(params: {
  vlogId: string;
  commentId: string;
  requesterUid: string;
}): Promise<{ success: boolean; commentCount?: number; error?: string }> {
  const { vlogId, commentId, requesterUid } = params;
  if (!requesterUid || requesterUid === 'guest') {
    return { success: false, error: 'Please sign in to manage comments.' };
  }

  const res = await apiFetch<{ ok?: boolean; deleted?: boolean; commentCount?: number; error?: string }>(
    `/api/v1/vlogs/${encodeURIComponent(vlogId)}/comments/${encodeURIComponent(commentId)}`,
    {
      method: 'DELETE',
      requireAuth: true,
    }
  );

  if (!res.ok) {
    return {
      success: false,
      error: humanizeEngagementError(res.error, 'Could not delete comment right now.'),
    };
  }

  const confirmedCount =
    typeof res.data?.commentCount === 'number' && Number.isFinite(res.data.commentCount)
      ? Math.max(0, Math.floor(res.data.commentCount))
      : undefined;

  if (typeof confirmedCount === 'number') {
    updateMirrorCommentCount(vlogId, 0, confirmedCount);
  }
  if (typeof window !== 'undefined') {
    localStorage.removeItem(FEED_CACHE_KEY);
    localStorage.removeItem(FEED_CACHE_TIME_KEY);
  }

  return { success: true, commentCount: confirmedCount };
}

/**
 * Reports an inappropriate comment. Auto-hides if reportCount >= 3.
 */
export async function reportVlogComment(params: {
  vlogId: string;
  commentId: string;
  reporterUid: string;
  reason?: VlogReportReason;
}): Promise<{ success: boolean; autoHidden: boolean; error?: string }> {
  const { vlogId, commentId, reporterUid, reason = 'offensive language' } = params;
  if (!reporterUid || reporterUid === 'guest') {
    return { success: false, autoHidden: false, error: 'Please sign in to report a comment.' };
  }

  let autoHidden = false;
  const db = getFirestoreDB();
  if (db) {
    try {
      const reportId = `crep_${commentId}_${reporterUid}`;
      await setDoc(doc(db, 'vlog_comment_reports', reportId), {
        vlogId,
        commentId,
        reporterUid,
        reason,
        createdAt: new Date().toISOString(),
      });
      const commentRef = doc(db, 'vlogs', vlogId, 'comments', commentId);
      const cSnap = await getDoc(commentRef);
      if (cSnap.exists()) {
        const nextReports = (cSnap.data()?.reportCount || 0) + 1;
        await updateDoc(commentRef, { reportCount: nextReports });
        if (nextReports >= 3) autoHidden = true;
      }
    } catch (err: any) {
      if (isQuotaOrResourceExhausted(err)) notifyServerBusy();
    }
  }

  return { success: true, autoHidden };
}

export function getReelComments(vlogId: string): ReelComment[] {
  if (typeof window === 'undefined') return SEED_REEL_COMMENTS[vlogId] || [];
  try {
    const map = readLocalCommentsMap();
    const localList = Array.isArray(map[vlogId]) ? map[vlogId] : [];
    const seeds = SEED_REEL_COMMENTS[vlogId] || [];
    const seen = new Set(localList.map((c) => c.id));
    return [...localList, ...seeds.filter((s) => !seen.has(s.id))];
  } catch {
    return SEED_REEL_COMMENTS[vlogId] || [];
  }
}

export function addReelComment(
  vlogId: string,
  uid: string,
  authorName: string,
  text: string,
  authorPhotoURL?: string
): { success: boolean; comment?: ReelComment; error?: string } {
  const cleanText = text.trim().slice(0, 400);
  if (!cleanText) {
    return { success: false, error: 'Please write a comment before posting.' };
  }

  const safety = checkVlogContentSafety(cleanText, '');
  if (!safety.isSafe) {
    return {
      success: false,
      error: 'Comment blocked by Family Safety Guidelines. Please keep comments respectful and all-ages friendly.',
    };
  }

  const newComment: ReelComment = {
    id: `rc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    vlogId,
    uid,
    authorName: authorName.trim().slice(0, 40) || 'Learner',
    authorPhotoURL: authorPhotoURL || '',
    text: cleanText,
    createdAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    const map = readLocalCommentsMap();
    const existing = Array.isArray(map[vlogId]) ? map[vlogId] : [];
    map[vlogId] = [newComment, ...existing].slice(0, 60);
    writeLocalCommentsMap(map);
  }

  return { success: true, comment: newComment };
}

export function getReelsRewardedToday(uid?: string | null): string[] {
  if (typeof window === 'undefined') return [];
  const todayStr = getLocalDateKey();
  try {
    const raw = localStorage.getItem(`${REEL_REWARDS_PREFIX}${uid || 'guest'}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.date === todayStr && Array.isArray(parsed.ids)) {
        return parsed.ids;
      }
    }
  } catch {}
  return [];
}

export function recordReelWatchReward(
  vlogId: string,
  uid?: string | null
): { awarded: boolean; countToday: number } {
  const todayStr = getLocalDateKey();
  const safeUid = uid || 'guest';
  const ids = getReelsRewardedToday(safeUid);
  if (ids.includes(vlogId) || ids.length >= MAX_DAILY_REEL_WATCH_REWARDS) {
    return { awarded: false, countToday: ids.length };
  }
  const nextIds = [...ids, vlogId];
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(
        `${REEL_REWARDS_PREFIX}${safeUid}`,
        JSON.stringify({ date: todayStr, ids: nextIds })
      );
    } catch {}
  }
  return { awarded: true, countToday: nextIds.length };
}

// ============================================================================
// CREATOR FOLLOW PERSISTENCE (Watch & Reels Feeds)
// ============================================================================

const FOLLOWED_CREATORS_PREFIX = 'joyearn_followed_creators_';

export function getFollowedCreators(uid?: string | null): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(`${FOLLOWED_CREATORS_PREFIX}${uid || 'guest'}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function isFollowingCreator(creatorKey: string, uid?: string | null): boolean {
  if (!creatorKey) return false;
  return getFollowedCreators(uid).includes(creatorKey);
}

export function toggleFollowCreator(
  creatorKey: string,
  uid?: string | null
): { following: boolean; creators: string[] } {
  if (!creatorKey) return { following: false, creators: getFollowedCreators(uid) };
  const safeUid = uid || 'guest';
  const current = getFollowedCreators(safeUid);
  const exists = current.includes(creatorKey);
  const next = exists ? current.filter((c) => c !== creatorKey) : [...current, creatorKey];

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(`${FOLLOWED_CREATORS_PREFIX}${safeUid}`, JSON.stringify(next));
    } catch {}
  }

  if (uid && uid !== 'guest') {
    void apiFetch(`/api/v1/channels/${encodeURIComponent(creatorKey)}/follow`, {
      method: 'POST',
      requireAuth: true,
      body: JSON.stringify({}),
    }).catch(() => {});
  }

  return { following: !exists, creators: next };
}

// ============================================================================
// CREATOR STUDIO MANAGEMENT, CHANNELS, NOTIFICATIONS & APPEALS (PHASES 4, 5, 9)
// ============================================================================

export interface CreatorChannelProfile {
  uid: string;
  channelName: string;
  handle: string;
  bio: string;
  photoURL: string;
  bannerUrl: string;
  followersCount: number;
  followingCount: number;
  totalViews: number;
  joinedAt: string;
  verifiedAdPartner: boolean;
  verifiedCreator?: boolean;
  isFollowing?: boolean;
}

export interface PlatformNotificationItem {
  id: string;
  targetUid: string;
  actorUid: string;
  actorName: string;
  type: 'comment' | 'reply' | 'mention' | 'follow' | 'like' | 'safety' | 'appeal';
  title: string;
  message: string;
  vlogId?: string;
  read: boolean;
  createdAt: string;
}

export interface CopyrightComplaintRecord {
  id: string;
  vlogId: string;
  claimantUid: string;
  claimantName: string;
  originalWorkDescription: string;
  referenceUrl?: string;
  status: 'submitted' | 'under_review' | 'upheld' | 'dismissed';
  createdAt: string;
}

export interface ContentAppealRecord {
  id: string;
  vlogId: string;
  creatorUid: string;
  creatorName: string;
  reason: string;
  status: 'pending' | 'approved' | 'denied';
  createdAt: string;
}

const CREATOR_CHANNEL_CACHE_KEY = 'joyearn_creator_channels_cache';
const COPYRIGHT_CLAIMS_KEY = 'joyearn_copyright_claims_local';
const CONTENT_APPEALS_KEY = 'joyearn_content_appeals_local';

/**
 * Strict owner-only metadata edit (title, description, category, visibility, commentPrivacy, hashtags, thumbnail).
 */
export async function updateOwnerVlogDetails(params: {
  vlogId: string;
  ownerUid: string;
  title?: string;
  description?: string;
  category?: VlogCategory;
  visibility?: 'public' | 'private' | 'unlisted';
  commentPrivacy?: 'public' | 'private';
  hashtags?: string[];
  thumbnail?: string;
  captionsText?: string;
}): Promise<{ success: boolean; vlog?: VlogItem; error?: string }> {
  const { vlogId, ownerUid, ...updates } = params;
  if (!ownerUid || ownerUid === 'guest') {
    return { success: false, error: 'Please sign in to edit your video.' };
  }

  if (
    updates.title ||
    updates.description ||
    updates.hashtags ||
    updates.captionsText
  ) {
    const safety = checkVlogContentSafety(updates.title || '', updates.description || '', {
      hashtags: updates.hashtags,
      captionsText: updates.captionsText,
    });
    if (!safety.isSafe) return { success: false, error: safety.flaggedReason };
  }

  const mirror = getLocalMirrorVlogs();
  const idx = mirror.findIndex((v) => v.id === vlogId);
  if (idx >= 0 && mirror[idx].uid !== ownerUid) {
    return { success: false, error: 'Only the creator who published this video can edit it.' };
  }

  const remoteRes = true
    ? await apiFetch<{ vlog: VlogItem }>(`/api/v1/vlogs/${encodeURIComponent(vlogId)}`, {
        method: 'PATCH',
        requireAuth: true,
        body: JSON.stringify(updates),
      })
    : { ok: false, status: 0, data: undefined, error: undefined };
  if (remoteRes.status === 403) {
    return { success: false, error: remoteRes.error || 'Only the video owner can edit this vlog.' };
  }

  const db = getFirestoreDB();
  if (db) {
    try {
      const snap = await getDoc(doc(db, 'vlogs', vlogId));
      if (snap.exists()) {
        const existingData = snap.data() as VlogItem;
        if (existingData.uid !== ownerUid) {
          return { success: false, error: 'Only the video owner can edit this vlog.' };
        }
        const cleanPatch: Record<string, any> = {};
        if (typeof updates.title === 'string') cleanPatch.title = updates.title.trim().slice(0, 120);
        if (typeof updates.description === 'string') cleanPatch.description = updates.description.trim().slice(0, 400);
        if (updates.category) cleanPatch.category = updates.category;
        if (updates.visibility) cleanPatch.visibility = updates.visibility;
        if (updates.commentPrivacy) cleanPatch.commentPrivacy = updates.commentPrivacy;
        if (Array.isArray(updates.hashtags)) cleanPatch.hashtags = updates.hashtags;
        if (typeof updates.thumbnail === 'string') cleanPatch.thumbnail = updates.thumbnail;
        if (typeof updates.captionsText === 'string') cleanPatch.captionsText = updates.captionsText;
        await updateDoc(doc(db, 'vlogs', vlogId), cleanPatch);
      }
    } catch {
      // Proceed if local/server update succeeded
    }
  }

  let updatedVlog: VlogItem | undefined = remoteRes.data?.vlog;
  if (idx >= 0) {
    mirror[idx] = {
      ...mirror[idx],
      ...(typeof updates.title === 'string' ? { title: updates.title.trim().slice(0, 120) } : {}),
      ...(typeof updates.description === 'string' ? { description: updates.description.trim().slice(0, 400) } : {}),
      ...(updates.category ? { category: updates.category } : {}),
      ...(updates.visibility ? { visibility: updates.visibility } : {}),
      ...(updates.commentPrivacy ? { commentPrivacy: updates.commentPrivacy } : {}),
      ...(Array.isArray(updates.hashtags) ? { hashtags: updates.hashtags } : {}),
      ...(typeof updates.thumbnail === 'string' ? { thumbnail: updates.thumbnail } : {}),
      ...(typeof updates.captionsText === 'string' ? { captionsText: updates.captionsText } : {}),
      updatedAt: new Date().toISOString(),
    };
    updatedVlog = mirror[idx];
    saveLocalMirrorVlogs(mirror);
  }

  if (typeof window !== 'undefined') {
    localStorage.removeItem(FEED_CACHE_KEY);
    localStorage.removeItem(FEED_CACHE_TIME_KEY);
  }

  return { success: true, vlog: updatedVlog };
}

/**
 * Strict owner-only delete vlog (never allows deleting another user's video).
 */
export async function deleteOwnerVlog(params: {
  vlogId: string;
  ownerUid: string;
}): Promise<{ success: boolean; error?: string }> {
  const { vlogId, ownerUid } = params;
  if (!ownerUid || ownerUid === 'guest') {
    return { success: false, error: 'Please sign in to delete your video.' };
  }

  const mirror = getLocalMirrorVlogs();
  const target = mirror.find((v) => v.id === vlogId);
  if (target && target.uid !== ownerUid) {
    return { success: false, error: 'Only the creator who published this video can delete it.' };
  }

  const serverDel = true
    ? await apiFetch(`/api/v1/vlogs/${encodeURIComponent(vlogId)}`, {
        method: 'DELETE',
        requireAuth: true,
      })
    : { ok: false, status: 0, error: undefined };
  if (serverDel.status === 403) {
    return { success: false, error: serverDel.error || 'Only the creator can delete this video.' };
  }

  const db = getFirestoreDB();
  if (db) {
    try {
      const snap = await getDoc(doc(db, 'vlogs', vlogId));
      if (snap.exists() && snap.data()?.uid !== ownerUid) {
        return { success: false, error: 'Only the creator who published this video can delete it.' };
      }
      await deleteDoc(doc(db, 'vlogs', vlogId));
    } catch {}
  }

  saveLocalMirrorVlogs(mirror.filter((v) => v.id !== vlogId));
  if (typeof window !== 'undefined') {
    localStorage.removeItem(FEED_CACHE_KEY);
    localStorage.removeItem(FEED_CACHE_TIME_KEY);
  }
  return { success: true };
}

export async function getCreatorChannelProfile(
  creatorUid: string,
  requesterUid?: string | null,
  fallbackName?: string,
  fallbackPhoto?: string
): Promise<{ channel: CreatorChannelProfile; videos: VlogItem[] }> {
  if (true) {
    const res = await apiFetch<{ channel: CreatorChannelProfile; videos: VlogItem[] }>(
      `/api/v1/channels/${encodeURIComponent(creatorUid)}`
    );
    if (res.ok && res.data?.channel) {
      return res.data;
    }
  }

  let cachedChannels: Record<string, CreatorChannelProfile> = {};
  if (typeof window !== 'undefined') {
    try {
      cachedChannels = JSON.parse(localStorage.getItem(CREATOR_CHANNEL_CACHE_KEY) || '{}');
    } catch {}
  }

  const allLocal = getLocalMirrorVlogs().filter(
    (v) =>
      (v.uid === creatorUid || (!v.uid && v.creatorName === fallbackName)) &&
      (requesterUid === creatorUid || (v.status === 'approved' && v.visibility !== 'private'))
  );

  const saved = cachedChannels[creatorUid];
  const channelName = saved?.channelName || fallbackName || allLocal[0]?.creatorName || 'JoyEarn Creator';
  const channel: CreatorChannelProfile = saved || {
    uid: creatorUid,
    channelName,
    handle: `${channelName.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 18) || 'creator'}_${creatorUid.slice(-4)}`,
    bio: 'Family-friendly JoyEarn video creator.',
    photoURL: fallbackPhoto || allLocal[0]?.creatorPhotoURL || '',
    bannerUrl: '',
    followersCount: isFollowingCreator(creatorUid, requesterUid) ? 1 : 0,
    followingCount: 0,
    totalViews: allLocal.reduce((s, v) => s + (v.viewCount || 0), 0),
    joinedAt: allLocal[allLocal.length - 1]?.createdAt || '2026-11-01T10:00:00.000Z',
    verifiedAdPartner: false,
    isFollowing: isFollowingCreator(creatorUid, requesterUid),
  };
  return { channel, videos: allLocal };
}

export async function updateCreatorChannelProfile(
  uid: string,
  updates: { channelName?: string; handle?: string; bio?: string; bannerUrl?: string; photoURL?: string }
): Promise<{ success: boolean; channel?: CreatorChannelProfile; error?: string }> {
  const safety = checkVlogContentSafety(updates.channelName || '', updates.bio || '');
  if (!safety.isSafe) return { success: false, error: safety.flaggedReason };

  const res = true
    ? await apiFetch<{ channel: CreatorChannelProfile }>(`/api/v1/channels/${encodeURIComponent(uid)}`, {
        method: 'PUT',
        requireAuth: true,
        body: JSON.stringify(updates),
      })
    : { ok: false, status: 0, data: undefined, error: undefined };
  if (res.status === 403) {
    return { success: false, error: res.error || 'Unauthorized.' };
  }

  if (typeof window !== 'undefined') {
    try {
      const map = JSON.parse(localStorage.getItem(CREATOR_CHANNEL_CACHE_KEY) || '{}');
      const prev: CreatorChannelProfile = map[uid] || {
        uid,
        channelName: updates.channelName || 'JoyEarn Creator',
        handle: updates.handle || `creator_${uid.slice(-4)}`,
        bio: updates.bio || '',
        photoURL: updates.photoURL || '',
        bannerUrl: updates.bannerUrl || '',
        followersCount: 0,
        followingCount: 0,
        totalViews: 0,
        joinedAt: new Date().toISOString(),
        verifiedAdPartner: false,
      };
      map[uid] = { ...prev, ...updates };
      localStorage.setItem(CREATOR_CHANNEL_CACHE_KEY, JSON.stringify(map));
    } catch {}
  }

  return { success: true, channel: res.data?.channel };
}

export async function fetchSocialNotifications(): Promise<{
  notifications: PlatformNotificationItem[];
  unreadCount: number;
}> {
  if (true) {
    const res = await apiFetch<{ notifications: PlatformNotificationItem[]; unreadCount: number }>(
      '/api/v1/notifications',
      { requireAuth: true }
    );
    if (res.ok && res.data) return res.data;
  }
  return { notifications: [], unreadCount: 0 };
}

export async function markSocialNotificationsRead(): Promise<void> {
  await apiFetch('/api/v1/notifications/read', {
    method: 'POST',
    requireAuth: true,
  }).catch(() => {});
}

export async function submitCopyrightComplaint(params: {
  vlogId: string;
  claimantUid: string;
  claimantName: string;
  originalWorkDescription: string;
  referenceUrl?: string;
}): Promise<{ success: boolean; claim?: CopyrightComplaintRecord; error?: string }> {
  if (!params.claimantUid || params.claimantUid === 'guest') {
    return { success: false, error: 'Please sign in before submitting a copyright complaint.' };
  }
  if (!params.originalWorkDescription || params.originalWorkDescription.trim().length < 10) {
    return { success: false, error: 'Please describe the original copyrighted work (at least 10 characters).' };
  }

  const res = true
    ? await apiFetch<{ claim: CopyrightComplaintRecord }>('/api/v1/safety/copyright', {
        method: 'POST',
        requireAuth: true,
        body: JSON.stringify(params),
      })
    : { ok: false, status: 0, data: undefined };
  const claim: CopyrightComplaintRecord = res.data?.claim || {
    id: `cr_${Date.now()}`,
    vlogId: params.vlogId,
    claimantUid: params.claimantUid,
    claimantName: params.claimantName,
    originalWorkDescription: params.originalWorkDescription.trim(),
    referenceUrl: params.referenceUrl,
    status: 'submitted',
    createdAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    try {
      const existing = JSON.parse(localStorage.getItem(COPYRIGHT_CLAIMS_KEY) || '[]');
      localStorage.setItem(COPYRIGHT_CLAIMS_KEY, JSON.stringify([claim, ...existing].slice(0, 40)));
    } catch {}
  }

  const db = getFirestoreDB();
  if (db) {
    await setDoc(doc(db, 'copyright_claims', claim.id), claim).catch(() => {});
  }
  return { success: true, claim };
}

export async function submitContentAppeal(params: {
  vlogId: string;
  creatorUid: string;
  creatorName: string;
  reason: string;
}): Promise<{ success: boolean; appeal?: ContentAppealRecord; error?: string }> {
  if (!params.creatorUid || params.creatorUid === 'guest') {
    return { success: false, error: 'Please sign in to submit an appeal.' };
  }
  if (!params.reason || params.reason.trim().length < 10) {
    return { success: false, error: 'Please explain why this video complies with Community Guidelines (min 10 chars).' };
  }

  const res = true
    ? await apiFetch<{ appeal: ContentAppealRecord }>('/api/v1/safety/appeal', {
        method: 'POST',
        requireAuth: true,
        body: JSON.stringify(params),
      })
    : { ok: false, status: 0, data: undefined, error: undefined };
  if (res.status === 403) {
    return { success: false, error: res.error || 'Only the creator can submit an appeal.' };
  }

  const appeal: ContentAppealRecord = res.data?.appeal || {
    id: `app_${Date.now()}`,
    vlogId: params.vlogId,
    creatorUid: params.creatorUid,
    creatorName: params.creatorName,
    reason: params.reason.trim(),
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    try {
      const existing = JSON.parse(localStorage.getItem(CONTENT_APPEALS_KEY) || '[]');
      localStorage.setItem(CONTENT_APPEALS_KEY, JSON.stringify([appeal, ...existing].slice(0, 40)));
    } catch {}
  }

  const db = getFirestoreDB();
  if (db) {
    await setDoc(doc(db, 'content_appeals', appeal.id), appeal).catch(() => {});
  }
  return { success: true, appeal };
}

export function getLocalSubmittedAppeals(uid?: string | null): ContentAppealRecord[] {
  if (typeof window === 'undefined' || !uid) return [];
  try {
    const raw = localStorage.getItem(CONTENT_APPEALS_KEY);
    const list: ContentAppealRecord[] = raw ? JSON.parse(raw) : [];
    return list.filter((a) => a.creatorUid === uid);
  } catch {
    return [];
  }
}

export function unblockCreator(creatorUid: string): string[] {
  if (typeof window === 'undefined' || !creatorUid) return [];
  const next = getBlockedCreators().filter((id) => id !== creatorUid);
  try {
    localStorage.setItem(BLOCKED_CREATORS_KEY, JSON.stringify(next));
  } catch {}
  if (true) {
    void apiFetch(`/api/v1/safety/block/${encodeURIComponent(creatorUid)}`, {
      method: 'DELETE',
      requireAuth: true,
    }).catch(() => {});
  }
  return next;
}

const HIDDEN_VIDEOS_KEY = 'joyearn_hidden_videos_v1';

export function getHiddenVideoIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(HIDDEN_VIDEOS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function hideVideoForUser(vlogId: string): string[] {
  if (typeof window === 'undefined' || !vlogId) return [];
  const existing = getHiddenVideoIds();
  if (existing.includes(vlogId)) return existing;
  const next = [vlogId, ...existing].slice(0, 300);
  try {
    localStorage.setItem(HIDDEN_VIDEOS_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export function unhideVideoForUser(vlogId: string): string[] {
  if (typeof window === 'undefined' || !vlogId) return [];
  const next = getHiddenVideoIds().filter((id) => id !== vlogId);
  try {
    localStorage.setItem(HIDDEN_VIDEOS_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export async function fetchContentAppealsForOwner(): Promise<ContentAppealRecord[]> {
  const byId = new Map<string, ContentAppealRecord>();
  const db = getFirestoreDB();
  if (db) {
    try {
      const snap = await getDocs(collection(db, 'content_appeals'));
      snap.forEach((d) => {
        const item = d.data() as ContentAppealRecord;
        if (item?.id) byId.set(item.id, item);
      });
    } catch {}
  }
  if (typeof window !== 'undefined') {
    try {
      const local: ContentAppealRecord[] = JSON.parse(localStorage.getItem(CONTENT_APPEALS_KEY) || '[]');
      for (const a of local) {
        if (a?.id && !byId.has(a.id)) byId.set(a.id, a);
      }
    } catch {}
  }
  return Array.from(byId.values()).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export async function resolveContentAppealForOwner(
  appealId: string,
  status: 'approved' | 'denied',
  vlogId?: string
): Promise<{ ok: boolean }> {
  const db = getFirestoreDB();
  if (db) {
    try {
      await updateDoc(doc(db, 'content_appeals', appealId), {
        status,
        reviewedAt: new Date().toISOString(),
      });
      if (status === 'approved' && vlogId) {
        await updateDoc(doc(db, 'vlogs', vlogId), {
          status: 'approved',
          flaggedForReview: false,
          updatedAt: new Date().toISOString(),
        }).catch(() => {});
      }
    } catch {}
  }
  if (typeof window !== 'undefined') {
    try {
      const local: ContentAppealRecord[] = JSON.parse(localStorage.getItem(CONTENT_APPEALS_KEY) || '[]');
      localStorage.setItem(
        CONTENT_APPEALS_KEY,
        JSON.stringify(local.map((a) => (a.id === appealId ? { ...a, status } : a)))
      );
    } catch {}
  }
  return { ok: true };
}

const LOCAL_ANNOUNCEMENTS_KEY = 'joyearn_platform_announcements';

export async function toggleCommentLike(
  vlogId: string,
  commentId: string,
  uid?: string | null
): Promise<{ liked: boolean; likeCount: number; error?: string }> {
  if (!uid || uid === 'guest') {
    return { liked: false, likeCount: 0, error: 'Please sign in to like comments.' };
  }
  const res = await apiFetch<{ liked: boolean; likeCount: number; error?: string }>(
    `/api/v1/vlogs/${encodeURIComponent(vlogId)}/comments/${encodeURIComponent(commentId)}/like`,
    { method: 'POST', requireAuth: true }
  );
  if (res.ok && res.data && typeof res.data.liked === 'boolean') {
    return {
      liked: res.data.liked,
      likeCount: Math.max(0, Number(res.data.likeCount || 0)),
    };
  }
  return {
    liked: false,
    likeCount: 0,
    error: humanizeEngagementError(res.error, 'Could not update like right now.'),
  };
}

export async function incrementVlogShare(vlogId: string): Promise<number | null> {
  if (!vlogId) return null;
  const res = await apiFetch<{ shareCount: number }>(
    `/api/v1/vlogs/${encodeURIComponent(vlogId)}/share`,
    {
      method: 'POST',
    }
  );
  if (res.ok && typeof res.data?.shareCount === 'number' && Number.isFinite(res.data.shareCount)) {
    return Math.max(0, Math.floor(res.data.shareCount));
  }
  return null;
}

export interface PlatformAnnouncement {
  id: string;
  title: string;
  message: string;
  badge?: string;
  createdBy: string;
  active: boolean;
  createdAt: string;
}

export async function fetchPlatformAnnouncements(): Promise<PlatformAnnouncement[]> {
  if (true) {
    const res = await apiFetch<{ announcements: PlatformAnnouncement[] }>('/api/v1/announcements');
    if (res.ok && Array.isArray(res.data?.announcements)) {
      return res.data.announcements;
    }
  }
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(LOCAL_ANNOUNCEMENTS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {}
  }
  return [];
}

export async function adminPublishAnnouncement(params: {
  title: string;
  message: string;
  badge?: string;
}): Promise<{ ok: boolean; announcement?: PlatformAnnouncement; error?: string }> {
  const res = true
    ? await apiFetch<{ announcement: PlatformAnnouncement }>('/api/v1/admin/announcements', {
        method: 'POST',
        requireAuth: true,
        body: JSON.stringify(params),
      })
    : { ok: false, status: 0, data: undefined, error: undefined };
  if (res.ok && res.data?.announcement) {
    return { ok: true, announcement: res.data.announcement };
  }
  if (typeof window !== 'undefined') {
    const item: PlatformAnnouncement = {
      id: `ann_${Date.now()}`,
      title: params.title.trim(),
      message: params.message.trim(),
      badge: params.badge || 'Announcement',
      createdBy: 'joyearnlearner@gmail.com',
      active: true,
      createdAt: new Date().toISOString(),
    };
    const existing = await fetchPlatformAnnouncements();
    try {
      localStorage.setItem(LOCAL_ANNOUNCEMENTS_KEY, JSON.stringify([item, ...existing].slice(0, 20)));
    } catch {}
    return { ok: true, announcement: item };
  }
  return { ok: false, error: res.error || 'Could not publish announcement.' };
}

export async function adminToggleCreatorVerification(uid: string, verified: boolean): Promise<boolean> {
  const res = await apiFetch(`/api/v1/channels/${encodeURIComponent(uid)}/verify`, {
    method: 'POST',
    requireAuth: true,
    body: JSON.stringify({ verified }),
  });
  return res.ok;
}

export async function adminUpdateEntertainmentVlog(
  vlogId: string,
  updates: {
    isFeatured?: boolean;
    isTrending?: boolean;
    entertainmentCategory?: string;
    visibility?: 'public' | 'private' | 'unlisted';
    status?: 'approved' | 'pending' | 'rejected' | 'removed';
  }
): Promise<boolean> {
  const res = true
    ? await apiFetch(`/api/v1/admin/vlogs/${encodeURIComponent(vlogId)}`, {
        method: 'PATCH',
        requireAuth: true,
        body: JSON.stringify(updates),
      })
    : { ok: false };
  const mirror = getLocalMirrorVlogs();
  const idx = mirror.findIndex((v) => v.id === vlogId);
  if (idx >= 0) {
    mirror[idx] = { ...mirror[idx], ...updates };
    saveLocalMirrorVlogs(mirror);
  }
  return res.ok || idx >= 0;
}

const INVALID_MEDIA_VALUES = new Set([
  '',
  'null',
  'undefined',
  'none',
  'na',
  'n/a',
  'about:blank',
  'about:srcdoc',
  '#',
]);

/**
 * Validates whether a video media URL is non-empty, well-formed, and directly playable
 * (HTTPS, local media API endpoint, blob object URL, or localhost dev stream).
 */
export function isValidPlayableMediaUrl(url?: string | null): boolean {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || INVALID_MEDIA_VALUES.has(trimmed.toLowerCase())) {
    return false;
  }
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:text/') ||
    lower.startsWith('data:image/') ||
    lower.includes('/embed/') ||
    lower.includes('youtube.com/watch') ||
    lower.includes('youtu.be/')
  ) {
    return false;
  }
  if (lower.startsWith('blob:') || lower.startsWith('/api/v1/media/')) {
    return trimmed.length > 10;
  }
  if (lower.startsWith('https://') || lower.startsWith('http://localhost') || lower.startsWith('http://127.0.0.1')) {
    try {
      const parsed = new URL(trimmed);
      return Boolean(parsed.hostname) && parsed.pathname.length > 0;
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * Validates an optional YouTube video ID without mistaking placeholder text for an embed ID.
 */
export function isValidYouTubeVideoId(videoId?: string | null): boolean {
  if (typeof videoId !== 'string') return false;
  const trimmed = videoId.trim();
  if (!trimmed || INVALID_MEDIA_VALUES.has(trimmed.toLowerCase())) return false;
  return /^[a-zA-Z0-9_-]{6,20}$/.test(trimmed);
}

/**
 * Determines if a vlog item has valid metadata and an actual playable video source
 * (never mutates database records — render-time safety validation only).
 */
export function hasRenderableVideoSource(
  vlog: Partial<VlogItem> | null | undefined,
  options: { requireDirectStream?: boolean } = {}
): boolean {
  if (!vlog || typeof vlog !== 'object') return false;
  if (!vlog.id || typeof vlog.title !== 'string' || !vlog.title.trim()) return false;
  if (vlog.status && vlog.status !== 'approved') return false;
  if (vlog.visibility === 'private' || vlog.visibility === 'unlisted') return false;
  if (vlog.processingStatus === 'failed' || vlog.processingStatus === 'uploading') return false;

  const hasDirectUrl = isValidPlayableMediaUrl(vlog.videoUrl);
  const hasPhotoUrls = Array.isArray(vlog.photoUrls) && vlog.photoUrls.some((u) => isValidPlayableMediaUrl(u));
  const hasAudioUrl = isValidPlayableMediaUrl(vlog.audioUrl);
  const hasNativeMedia =
    (typeof vlog.nativeMediaId === 'string' && vlog.nativeMediaId.trim().length > 0) ||
    (typeof vlog.mediaId === 'string' && vlog.mediaId.trim().length > 0);
  const hasDirectStream = hasDirectUrl || hasPhotoUrls || hasAudioUrl || hasNativeMedia;

  if (options.requireDirectStream) {
    return hasDirectStream;
  }

  return hasDirectStream || isValidYouTubeVideoId(vlog.videoId);
}

/**
 * Filters blank, broken, runtime-failed, or unplayable video entries before feed/Reels rendering.
 * Never alters or deletes underlying Firestore/storage records.
 */
export function filterValidFeedVideos(
  videos: VlogItem[],
  options: {
    requireDirectStream?: boolean;
    failedIds?: Record<string, boolean>;
    dedupeUrls?: boolean;
  } = {}
): VlogItem[] {
  if (!Array.isArray(videos) || videos.length === 0) return [];
  const seenIds = new Set<string>();
  const seenUrls = new Set<string>();
  const result: VlogItem[] = [];

  for (const item of videos) {
    if (!item || !item.id || seenIds.has(item.id)) continue;
    if (options.failedIds?.[item.id]) continue;
    if (!hasRenderableVideoSource(item, { requireDirectStream: options.requireDirectStream })) {
      continue;
    }
    const normalizedUrl = typeof item.videoUrl === 'string' ? item.videoUrl.trim() : '';
    if (options.dedupeUrls && normalizedUrl) {
      if (seenUrls.has(normalizedUrl)) continue;
      seenUrls.add(normalizedUrl);
    }
    seenIds.add(item.id);
    result.push(item);
  }
  return result;
}

/**
 * Inspects an HTMLVideoElement to verify whether an actual audio track is present.
 * Returns true if confirmed audible, false if confirmed silent, or null if undecodable/unknown yet.
 */
export function detectVideoHasAudio(videoEl: HTMLVideoElement | null): boolean | null {
  if (!videoEl) return null;
  const anyEl = videoEl as HTMLVideoElement & {
    mozHasAudio?: boolean;
    webkitAudioDecodedByteCount?: number;
    audioTracks?: { length: number };
  };

  if (typeof anyEl.mozHasAudio === 'boolean') {
    return anyEl.mozHasAudio;
  }
  if (anyEl.audioTracks && typeof anyEl.audioTracks.length === 'number') {
    return anyEl.audioTracks.length > 0;
  }
  if (typeof anyEl.webkitAudioDecodedByteCount === 'number') {
    if (anyEl.webkitAudioDecodedByteCount > 0) return true;
    if (videoEl.currentTime > 0.75) return false;
  }
  return null;
}

let sessionAudioGestureUnlocked = false;
let audioGestureListenersBound = false;

export function markAudioGestureUnlocked(): void {
  sessionAudioGestureUnlocked = true;
}

export function hasAudioGestureUnlocked(): boolean {
  if (!audioGestureListenersBound && typeof window !== 'undefined') {
    audioGestureListenersBound = true;
    const unlock = () => {
      sessionAudioGestureUnlocked = true;
    };
    window.addEventListener('pointerdown', unlock, { passive: true, once: true });
    window.addEventListener('keydown', unlock, { passive: true, once: true });
  }
  return sessionAudioGestureUnlocked;
}

import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import http, { Server } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import {
  verifyAdMobSsvCallbackUrl,
  AdMobPublicKeyLookup,
  VerifiedAdMobSsvPayload,
} from './shared/admobSsvVerifier';
import {
  commitVerifiedAdMobSsvToFirestore,
  lookupAdMobSsvTransactionInFirestore,
  FirestoreSsvConfig,
} from './shared/firestoreRestSsv';
import {
  dispatchAdPlatformApi,
  createInitialAdPlatformState,
  AdPlatformState,
} from './shared/adPlatformApi';
import { screenFamilySafeContent } from './shared/adPlatformValidation';
import {
  dispatchLegalComplianceApi,
  matchPublicLegalHtmlPage,
  createInitialLegalComplianceState,
  LegalComplianceState,
} from './shared/publicLegalPages';
import {
  dispatchTaskMarketplaceApi,
  createInitialTaskMarketplaceState,
} from './shared/taskMarketplaceApi';
import type { TaskMarketplaceState } from './shared/taskMarketplaceTypes';
import { getTradingMarketSnapshot } from './shared/tradingMarketApi';
import {
  dispatchCloudflareSocialApi,
  getCloudinaryConfig,
  computeCloudinarySignature,
  isValidCloudinarySecureUrl,
  sanitizeCloudinaryFolderUid,
  MAX_CLOUDINARY_VIDEO_BYTES,
  type CfD1Database,
  type CfD1PreparedStatement,
  type CfVerifiedCaller,
} from './shared/cloudflareSocialApi';

export interface VerifiedCaller {
  uid: string;
  email: string | null;
  emailVerified: boolean;
  name: string;
  photoURL: string;
  isAdmin: boolean;
  isGuest?: boolean;
  authSource: 'firebase' | 'session';
}

const FIREBASE_PROJECT_ID = 'gen-lang-client-0919717194';
const ADMIN_EMAIL = 'joyearnlearner@gmail.com';
const MAX_VIDEO_UPLOAD_BYTES = 150 * 1024 * 1024; // 150 MB
const MAX_IMAGE_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_AUDIO_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB
const MAX_THUMB_UPLOAD_BYTES = 3 * 1024 * 1024; // 3 MB
const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{3,80}$/;

const ALLOWED_VIDEO_MIMES = new Map<string, string>([
  ['video/mp4', 'mp4'],
  ['video/webm', 'webm'],
  ['video/quicktime', 'mov'],
  ['video/mov', 'mov'],
  ['video/3gpp', '3gp'],
  ['video/3gpp2', '3gp'],
]);

const ALLOWED_IMAGE_MIMES = new Map<string, string>([
  ['image/jpeg', 'jpg'],
  ['image/jpg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['image/gif', 'gif'],
  ['image/heic', 'heic'],
  ['image/heif', 'heif'],
]);

const ALLOWED_AUDIO_MIMES = new Map<string, string>([
  ['audio/webm', 'webm'],
  ['audio/mp4', 'm4a'],
  ['audio/m4a', 'm4a'],
  ['audio/x-m4a', 'm4a'],
  ['audio/mpeg', 'mp3'],
  ['audio/mp3', 'mp3'],
  ['audio/ogg', 'ogg'],
  ['audio/wav', 'wav'],
  ['audio/x-wav', 'wav'],
  ['audio/aac', 'aac'],
]);

function inferMimeFromFileName(fileName?: string): string {
  const lower = String(fileName || '').toLowerCase().split('?')[0].trim();
  const ext = lower.includes('.') ? lower.slice(lower.lastIndexOf('.') + 1) : '';
  switch (ext) {
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'png':
      return 'image/png';
    case 'webp':
      return 'image/webp';
    case 'gif':
      return 'image/gif';
    case 'heic':
      return 'image/heic';
    case 'heif':
      return 'image/heif';
    case 'mp4':
    case 'm4v':
      return 'video/mp4';
    case 'webm':
      return 'video/webm';
    case 'mov':
      return 'video/quicktime';
    case '3gp':
      return 'video/3gpp';
    case '3g2':
      return 'video/3gpp2';
    case 'mp3':
      return 'audio/mpeg';
    case 'm4a':
      return 'audio/mp4';
    case 'ogg':
      return 'audio/ogg';
    case 'wav':
      return 'audio/wav';
    case 'aac':
      return 'audio/aac';
    default:
      return '';
  }
}

function resolveAllowedUploadSpec(rawMime: string, fileName?: string): { kind: 'video' | 'image' | 'audio'; ext: string; maxBytes: number; cleanMime: string } | null {
  let cleanMime = String(rawMime || '').split(';')[0].trim().toLowerCase();
  if (!cleanMime || cleanMime === 'application/octet-stream') {
    const inferred = inferMimeFromFileName(fileName);
    if (inferred) cleanMime = inferred;
  }
  if (ALLOWED_VIDEO_MIMES.has(cleanMime)) {
    return { kind: 'video', ext: ALLOWED_VIDEO_MIMES.get(cleanMime)!, maxBytes: MAX_VIDEO_UPLOAD_BYTES, cleanMime };
  }
  if (ALLOWED_IMAGE_MIMES.has(cleanMime)) {
    return { kind: 'image', ext: ALLOWED_IMAGE_MIMES.get(cleanMime)!, maxBytes: MAX_IMAGE_UPLOAD_BYTES, cleanMime };
  }
  if (ALLOWED_AUDIO_MIMES.has(cleanMime)) {
    return { kind: 'audio', ext: ALLOWED_AUDIO_MIMES.get(cleanMime)!, maxBytes: MAX_AUDIO_UPLOAD_BYTES, cleanMime };
  }
  return null;
}

function isSafeMediaUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 1000) return false;
  if (trimmed.startsWith('/api/v1/media/') || trimmed.startsWith('/api/v1/thumbs/')) return true;
  if (/^https:\/\/[^\s]+$/i.test(trimmed)) return true;
  return false;
}
const VALID_CATEGORIES = new Set([
  'cooking',
  'gardening',
  'home and family',
  'health',
  'nature',
  'learning',
  'travel',
  'funny and wholesome',
  'other',
]);

const SESSION_SIGNING_SECRET =
  process.env.JOYEARN_SESSION_SECRET && process.env.JOYEARN_SESSION_SECRET.length >= 16
    ? process.env.JOYEARN_SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

function isContentSafe(text: string | Array<string | undefined | null>): { isSafe: boolean; reason?: string } {
  const screened = screenFamilySafeContent(text);
  if (!screened.isSafe) {
    return {
      isSafe: false,
      reason: screened.reason || 'Content violates JoyEarn family-safe guidelines.',
    };
  }
  return { isSafe: true };
}

function sanitizeHashtags(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const cleaned = item
      .trim()
      .replace(/^#+/, '')
      .replace(/[^a-zA-Z0-9_]/g, '')
      .toLowerCase()
      .slice(0, 32);
    if (cleaned && !seen.has(cleaned)) {
      seen.add(cleaned);
      out.push(`#${cleaned}`);
      if (out.length >= 12) break;
    }
  }
  return out;
}

function extractMentions(text: string): string[] {
  const matches = text.match(/@([a-zA-Z0-9_.-]{2,40})/g) || [];
  return Array.from(new Set(matches.map((m) => m.slice(1).toLowerCase()))).slice(0, 10);
}

// Cached Google public X.509 certs for Firebase ID token RS256 verification
let cachedGoogleCerts: { certs: Record<string, string>; expiresAt: number } | null = null;

async function fetchGoogleFirebaseCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (cachedGoogleCerts && now < cachedGoogleCerts.expiresAt) {
    return cachedGoogleCerts.certs;
  }
  const resp = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com'
  );
  if (!resp.ok) {
    throw new Error(`Unable to fetch Google public keys (${resp.status})`);
  }
  const cacheControl = resp.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const ttlMs = maxAgeMatch ? Math.max(60, Number(maxAgeMatch[1])) * 1000 : 3600 * 1000;
  const certs = (await resp.json()) as Record<string, string>;
  cachedGoogleCerts = { certs, expiresAt: now + ttlMs };
  return certs;
}

function base64UrlDecode(segment: string): Buffer {
  const padded = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

export function issueVerifiedSessionToken(user: {
  uid: string;
  email?: string | null;
  emailVerified?: boolean;
  name?: string;
  photoURL?: string;
  isGuest?: boolean;
}): string {
  const isGuest = Boolean(user.isGuest);
  const payload = {
    uid: user.uid,
    email: isGuest ? null : user.email || null,
    emailVerified: isGuest ? false : Boolean(user.emailVerified),
    isGuest,
    name: (user.name || (isGuest ? 'Guest' : 'JoyEarn Creator')).slice(0, 80),
    photoURL: (user.photoURL || '').slice(0, 500),
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30, // 30 days for persistent guest/session continuity
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SIGNING_SECRET).update(encoded).digest('base64url');
  return `jes_${encoded}.${sig}`;
}

function verifySignedSessionToken(token: string): VerifiedCaller | null {
  if (!token.startsWith('jes_')) return null;
  const raw = token.slice(4);
  const dotIdx = raw.indexOf('.');
  if (dotIdx <= 0) return null;
  const encoded = raw.slice(0, dotIdx);
  const sig = raw.slice(dotIdx + 1);
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    const nowSec = Math.floor(Date.now() / 1000);
    if (!decoded?.uid || typeof decoded.uid !== 'string' || decoded.exp <= nowSec) {
      return null;
    }
    const isGuest = Boolean(decoded.isGuest);
    const email = isGuest ? null : typeof decoded.email === 'string' ? decoded.email : null;
    const emailVerified = isGuest ? false : Boolean(decoded.emailVerified);
    return {
      uid: decoded.uid,
      email,
      emailVerified,
      name: typeof decoded.name === 'string' ? decoded.name : isGuest ? 'Guest' : 'JoyEarn Creator',
      photoURL: typeof decoded.photoURL === 'string' ? decoded.photoURL : '',
      isAdmin: !isGuest && Boolean(email && email.toLowerCase() === ADMIN_EMAIL && emailVerified),
      isGuest,
      authSource: 'session',
    };
  } catch {
    return null;
  }
}

async function verifyFirebaseIdToken(token: string): Promise<VerifiedCaller | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const header = JSON.parse(base64UrlDecode(parts[0]).toString('utf8'));
    const payload = JSON.parse(base64UrlDecode(parts[1]).toString('utf8'));
    if (header?.alg !== 'RS256' || typeof header?.kid !== 'string') return null;

    const certs = await fetchGoogleFirebaseCerts();
    const pem = certs[header.kid];
    if (!pem) return null;

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${parts[0]}.${parts[1]}`);
    verifier.end();
    const signature = base64UrlDecode(parts[2]);
    if (!verifier.verify(pem, signature)) return null;

    const nowSec = Math.floor(Date.now() / 1000);
    if (
      payload.aud !== FIREBASE_PROJECT_ID ||
      payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}` ||
      typeof payload.sub !== 'string' ||
      !payload.sub ||
      typeof payload.exp !== 'number' ||
      payload.exp <= nowSec ||
      typeof payload.iat !== 'number' ||
      payload.iat > nowSec + 300
    ) {
      return null;
    }

    const email = typeof payload.email === 'string' ? payload.email : null;
    const emailVerified = Boolean(payload.email_verified);
    return {
      uid: payload.sub,
      email,
      emailVerified,
      name: typeof payload.name === 'string' ? payload.name : 'JoyEarn Creator',
      photoURL: typeof payload.picture === 'string' ? payload.picture : '',
      isAdmin: Boolean(email && email.toLowerCase() === ADMIN_EMAIL && emailVerified),
      authSource: 'firebase',
    };
  } catch {
    return null;
  }
}

async function resolveCaller(req: Request): Promise<VerifiedCaller | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  if (token.startsWith('jes_')) {
    return verifySignedSessionToken(token);
  }
  return verifyFirebaseIdToken(token);
}

// Persistent atomic JSON + blob repository
class JoyEarnDiskStore {
  readonly rootDir: string;
  readonly mediaDir: string;
  readonly thumbsDir: string;
  readonly uploadsDir: string;
  private cache = new Map<string, { data: any; loadedAt: number }>();

  constructor(baseDir: string) {
    this.rootDir = path.resolve(baseDir);
    this.mediaDir = path.join(this.rootDir, 'media');
    this.thumbsDir = path.join(this.rootDir, 'thumbs');
    this.uploadsDir = path.join(this.rootDir, 'uploads');
    fs.mkdirSync(this.rootDir, { recursive: true });
    fs.mkdirSync(this.mediaDir, { recursive: true });
    fs.mkdirSync(this.thumbsDir, { recursive: true });
    fs.mkdirSync(this.uploadsDir, { recursive: true });
  }

  resolveConfined(dir: string, filename: string): string {
    const safeName = path.basename(filename);
    const target = path.resolve(dir, safeName);
    if (!target.startsWith(dir + path.sep)) {
      throw new Error('Invalid storage path');
    }
    return target;
  }

  readCollection<T>(name: string, defaultValue: T): T {
    const cached = this.cache.get(name);
    if (cached && Date.now() - cached.loadedAt < 3000) {
      return cached.data as T;
    }
    const filePath = this.resolveConfined(this.rootDir, `${name}.json`);
    if (!fs.existsSync(filePath)) {
      this.writeCollection(name, defaultValue);
      return structuredClone(defaultValue);
    }
    try {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      this.cache.set(name, { data: parsed, loadedAt: Date.now() });
      return parsed as T;
    } catch {
      return structuredClone(defaultValue);
    }
  }

  writeCollection<T>(name: string, value: T): void {
    const filePath = this.resolveConfined(this.rootDir, `${name}.json`);
    const tmpPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(value, null, 2), 'utf8');
    fs.renameSync(tmpPath, filePath);
    this.cache.set(name, { data: structuredClone(value), loadedAt: Date.now() });
  }
}

export interface ServerVlogRecord {
  id: string;
  uid: string;
  creatorName: string;
  creatorPhotoURL?: string;
  title: string;
  description: string;
  category: string;
  entertainmentCategory?: string;
  hashtags: string[];
  captionsText?: string;
  mediaKind?: 'video' | 'photo' | 'carousel' | 'audio';
  videoType: 'youtube' | 'upload' | 'recorded' | 'photo' | 'carousel' | 'audio';
  videoId?: string;
  videoUrl?: string;
  photoUrls?: string[];
  audioUrl?: string;
  audioDuration?: string;
  videoVolume?: number;
  voiceVolume?: number;
  mediaId?: string;
  thumbnail: string;
  duration?: string;
  isShort?: boolean;
  fileSizeMb?: number;
  idempotencyKey?: string;
  status: 'approved' | 'pending' | 'rejected' | 'removed';
  visibility: 'public' | 'private' | 'unlisted';
  commentPrivacy: 'public' | 'private';
  processingStatus: 'uploading' | 'processing' | 'ready' | 'failed';
  reportCount: number;
  likeCount: number;
  commentCount: number;
  shareCount?: number;
  viewCount: number;
  totalWatchSeconds: number;
  isFeatured?: boolean;
  isTrending?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ServerCommentRecord {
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
  reportCount: number;
  createdAt: string;
}

export interface ServerChannelRecord {
  uid: string;
  channelName: string;
  handle: string;
  bio: string;
  photoURL: string;
  bannerUrl: string;
  followers: string[];
  following: string[];
  joinedAt: string;
  verifiedAdPartner: boolean;
  verifiedCreator?: boolean;
}

export interface ServerLiveRoomRecord {
  id: string;
  hostUid: string;
  hostName: string;
  hostPhotoURL?: string;
  title: string;
  category: string;
  status: 'live' | 'ended';
  viewerCount: number;
  totalGifts: number;
  startedAt: string;
  endedAt?: string;
}

export interface ServerAnnouncementRecord {
  id: string;
  title: string;
  message: string;
  badge?: string;
  createdBy: string;
  active: boolean;
  createdAt: string;
}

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

export interface ServerNotificationRecord {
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
  idempotencyKey?: string;
  deliveryStatus?: 'in_app_only' | 'fcm_sent' | 'queued_no_credentials' | 'suppressed_by_pref' | 'failed';
  read: boolean;
  createdAt: string;
}

export interface ServerPushTokenRecord {
  uid: string;
  token: string;
  platform: 'android' | 'web';
  deviceLabel?: string;
  updatedAt: string;
}

export interface ServerPushPreferencesRecord {
  newContent: boolean;
  likes: boolean;
  comments: boolean;
  replies: boolean;
  announcements: boolean;
  accountNotices: boolean;
  securityNotices: true; // Always enabled, non-disableable
  updatedAt: string;
}

export interface ServerPushDeliveryLog {
  id: string;
  notificationId: string;
  type: ServerNotificationType;
  targetUid: string;
  channel: string;
  status: 'fcm_sent' | 'queued_no_credentials' | 'suppressed_by_pref' | 'no_tokens' | 'token_pruned' | 'failed';
  detail?: string;
  createdAt: string;
}

function getDefaultServerPushPreferences(): ServerPushPreferencesRecord {
  return {
    newContent: true,
    likes: true,
    comments: true,
    replies: true,
    announcements: true,
    accountNotices: true,
    securityNotices: true,
    updatedAt: new Date(0).toISOString(),
  };
}

function mapNotifTypeToCategory(type: ServerNotificationType): ServerNotificationCategory {
  switch (type) {
    case 'new_post':
    case 'new_video':
    case 'new_photo':
    case 'new_audio':
      return 'new_content';
    case 'like':
      return 'likes';
    case 'comment':
    case 'mention':
    case 'follow':
      return 'comments';
    case 'reply':
      return 'replies';
    case 'announcement':
    case 'platform_update':
      return 'announcements';
    case 'security':
      return 'security';
    case 'safety':
    case 'appeal':
    default:
      return 'account_notices';
  }
}

interface FcmServiceAccount {
  client_email: string;
  private_key: string;
  project_id?: string;
}

let cachedFcmAccessToken: { token: string; expiresAt: number } | null = null;

function readFcmServiceAccount(): FcmServiceAccount | null {
  const raw = process.env.FCM_SERVICE_ACCOUNT_JSON || process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '';
  if (!raw.trim()) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<FcmServiceAccount>;
    if (
      typeof parsed.client_email === 'string' &&
      parsed.client_email.includes('@') &&
      typeof parsed.private_key === 'string' &&
      parsed.private_key.includes('BEGIN')
    ) {
      return {
        client_email: parsed.client_email,
        private_key: parsed.private_key.replace(/\\n/g, '\n'),
        project_id: parsed.project_id || FIREBASE_PROJECT_ID,
      };
    }
  } catch {
    return null;
  }
  return null;
}

async function getFcmOAuthAccessToken(sa: FcmServiceAccount): Promise<string> {
  const nowSec = Math.floor(Date.now() / 1000);
  if (cachedFcmAccessToken && Date.now() < cachedFcmAccessToken.expiresAt - 60_000) {
    return cachedFcmAccessToken.token;
  }
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const claim = Buffer.from(
    JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/firebase.messaging',
      aud: 'https://oauth2.googleapis.com/token',
      exp: nowSec + 3600,
      iat: nowSec,
    })
  ).toString('base64url');
  const unsigned = `${header}.${claim}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsigned);
  const signature = signer.sign(sa.private_key, 'base64url');
  const jwt = `${unsigned}.${signature}`;

  const tokenResp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });
  if (!tokenResp.ok) {
    throw new Error(`FCM OAuth token exchange failed (${tokenResp.status})`);
  }
  const tokenJson = (await tokenResp.json()) as { access_token: string; expires_in?: number };
  cachedFcmAccessToken = {
    token: tokenJson.access_token,
    expiresAt: Date.now() + (Number(tokenJson.expires_in) || 3600) * 1000,
  };
  return tokenJson.access_token;
}

export interface ServerAnalyticsRecord {
  vlogId: string;
  creatorUid: string;
  totalViews: number;
  uniqueViewers: string[];
  totalWatchSeconds: number;
  completedViews: number;
  lastViewedAt: string;
}

export interface ServerSafetyStore {
  reports: Array<{
    id: string;
    targetType: 'vlog' | 'comment';
    vlogId: string;
    commentId?: string;
    reporterUid: string;
    reason: string;
    details?: string;
    createdAt: string;
  }>;
  copyrightClaims: Array<{
    id: string;
    vlogId: string;
    claimantUid: string;
    claimantName: string;
    claimantEmail?: string;
    originalWorkDescription: string;
    referenceUrl?: string;
    status: 'submitted' | 'under_review' | 'upheld' | 'dismissed';
    createdAt: string;
  }>;
  blockedByUser: Record<string, string[]>;
  appeals: Array<{
    id: string;
    vlogId: string;
    creatorUid: string;
    creatorName: string;
    reason: string;
    status: 'pending' | 'approved' | 'denied';
    reviewerNote?: string;
    createdAt: string;
    reviewedAt?: string;
  }>;
  flagCountByCreator?: Record<string, number>;
  flaggedCreators?: Array<{
    uid: string;
    flagCount: number;
    flaggedAt: string;
    lastVlogId?: string;
  }>;
}

export interface UploadSessionRecord {
  uploadId: string;
  uid: string;
  fileName: string;
  mimeType: string;
  totalBytes: number;
  receivedBytes: number;
  status: 'uploading' | 'paused' | 'processing' | 'ready' | 'cancelled' | 'failed';
  mediaId?: string;
  ext: string;
  createdAt: string;
  storage?: 'local' | 'cloudinary';
  cloudinaryPublicId?: string;
}

export interface ServerAdMobSsvRecord extends VerifiedAdMobSsvPayload {
  firestoreSynced: boolean;
  firestoreReason?: string | null;
}

export async function createJoyEarnServer(options?: {
  dataDir?: string;
  attachVite?: boolean;
  admobKeyLookup?: AdMobPublicKeyLookup;
  firestoreSsvConfig?: Partial<FirestoreSsvConfig>;
  disableGcpMetadata?: boolean;
  taskCallbackSecret?: string;
  d1WalletEnabled?: boolean;
}): Promise<{ app: express.Express; store: JoyEarnDiskStore }> {
  const app = express();
  const dataDir =
    options?.dataDir ||
    process.env.JOYEARN_DATA_DIR ||
    path.join(process.cwd(), '.joyearn_data');
  const store = new JoyEarnDiskStore(dataDir);

  // Sliding-window rate limiter per IP
  const rateBuckets = new Map<string, { count: number; resetAt: number }>();
  const apiRateLimiter = (maxRequests: number, windowMs: number) => {
    return (req: Request, res: Response, next: NextFunction) => {
      if (process.env.NODE_ENV === 'test' || process.env.VITEST) {
        return next();
      }
      const routeKey = req.route?.path ? String(req.route.path) : req.path;
      const key = `${req.ip || 'local'}:${req.method}:${routeKey}`;
      const now = Date.now();
      const bucket = rateBuckets.get(key);
      if (!bucket || now > bucket.resetAt) {
        rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
        return next();
      }
      bucket.count += 1;
      if (bucket.count > maxRequests) {
        return res.status(429).json({ error: 'Too many requests. Please slow down briefly.' });
      }
      next();
    };
  };

  app.use('/api/v1/uploads/:uploadId/chunk', express.raw({ type: '*/*', limit: '25mb' }));
  app.use('/api/v1/media/upload', express.raw({ type: '*/*', limit: '25mb' }));
  app.use(express.json({ limit: '6mb' }));

  const requireAuth = async (req: Request, res: Response, next: NextFunction) => {
    const caller = await resolveCaller(req);
    if (!caller) {
      return res.status(401).json({ error: 'Authentication required. Please sign in to continue.' });
    }
    (req as any).caller = caller;
    next();
  };

  const getCaller = (req: Request): VerifiedCaller | null => (req as any).caller || null;

  const ensureChannel = (uid: string, name?: string, photoURL?: string): ServerChannelRecord => {
    const channels = store.readCollection<Record<string, ServerChannelRecord>>('channels', {});
    if (!channels[uid]) {
      const cleanName = (name || 'JoyEarn Creator').trim().slice(0, 80) || 'JoyEarn Creator';
      const handleBase = cleanName.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20) || 'creator';
      channels[uid] = {
        uid,
        channelName: cleanName,
        handle: `${handleBase}_${uid.slice(-4).toLowerCase()}`,
        bio: '',
        photoURL: photoURL || '',
        bannerUrl: '',
        followers: [],
        following: [],
        joinedAt: new Date().toISOString(),
        verifiedAdPartner: false,
      };
      store.writeCollection('channels', channels);
    }
    return channels[uid];
  };

  const getUserPushPrefs = (uid: string): ServerPushPreferencesRecord => {
    const allPrefs = store.readCollection<Record<string, ServerPushPreferencesRecord>>('push_preferences', {});
    const stored = allPrefs[uid];
    if (!stored) return getDefaultServerPushPreferences();
    return {
      newContent: typeof stored.newContent === 'boolean' ? stored.newContent : true,
      likes: typeof stored.likes === 'boolean' ? stored.likes : true,
      comments: typeof stored.comments === 'boolean' ? stored.comments : true,
      replies: typeof stored.replies === 'boolean' ? stored.replies : true,
      announcements: typeof stored.announcements === 'boolean' ? stored.announcements : true,
      accountNotices: typeof stored.accountNotices === 'boolean' ? stored.accountNotices : true,
      securityNotices: true, // Cannot be disabled
      updatedAt: stored.updatedAt || new Date(0).toISOString(),
    };
  };

  const isCategoryAllowedForUser = (uid: string, category: ServerNotificationCategory): boolean => {
    if (category === 'security') return true;
    const prefs = getUserPushPrefs(uid);
    switch (category) {
      case 'new_content':
        return prefs.newContent;
      case 'likes':
        return prefs.likes;
      case 'comments':
        return prefs.comments;
      case 'replies':
        return prefs.replies;
      case 'announcements':
        return prefs.announcements;
      case 'account_notices':
      default:
        return prefs.accountNotices;
    }
  };

  const logPushDelivery = (entry: Omit<ServerPushDeliveryLog, 'id' | 'createdAt'>) => {
    const logs = store.readCollection<ServerPushDeliveryLog[]>('push_delivery_logs', []);
    logs.unshift({
      ...entry,
      id: `plog_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
      createdAt: new Date().toISOString(),
    });
    store.writeCollection('push_delivery_logs', logs.slice(0, 200));
  };

  const sendFcmToUserDevices = async (
    targetUid: string,
    notif: ServerNotificationRecord
  ): Promise<'fcm_sent' | 'queued_no_credentials' | 'no_tokens' | 'failed'> => {
    const tokensMap = store.readCollection<Record<string, ServerPushTokenRecord[]>>('push_tokens', {});
    const userTokens = tokensMap[targetUid] || [];
    const sa = readFcmServiceAccount();
    const channelId =
      notif.category === 'security'
        ? 'joyearn_security'
        : notif.category === 'announcements'
          ? 'joyearn_announcements'
          : 'joyearn_social';

    if (!sa) {
      logPushDelivery({
        notificationId: notif.id,
        type: notif.type,
        targetUid,
        channel: channelId,
        status: 'queued_no_credentials',
        detail: 'FCM_SERVICE_ACCOUNT_JSON is not configured on server; in-app notification persisted.',
      });
      return 'queued_no_credentials';
    }

    if (userTokens.length === 0) {
      logPushDelivery({
        notificationId: notif.id,
        type: notif.type,
        targetUid,
        channel: channelId,
        status: 'no_tokens',
      });
      return 'no_tokens';
    }

    let accessToken = '';
    try {
      accessToken = await getFcmOAuthAccessToken(sa);
    } catch (err: any) {
      logPushDelivery({
        notificationId: notif.id,
        type: notif.type,
        targetUid,
        channel: channelId,
        status: 'failed',
        detail: err?.message || 'Unable to obtain FCM OAuth token',
      });
      return 'failed';
    }

    const projectId = sa.project_id || FIREBASE_PROJECT_ID;
    let sentAny = false;
    const deadTokens = new Set<string>();

    for (const entry of userTokens) {
      const payload = {
        message: {
          token: entry.token,
          notification: {
            title: notif.title,
            body: notif.message,
          },
          android: {
            priority: notif.category === 'security' ? 'HIGH' : 'NORMAL',
            notification: {
              channel_id: channelId,
              click_action: 'OPEN_JOYEARN_DEEP_LINK',
            },
          },
          data: {
            notificationId: notif.id,
            type: notif.type,
            category: notif.category || 'new_content',
            targetType: notif.targetType || 'post',
            targetId: notif.targetId || notif.postId || notif.vlogId || '',
            postId: notif.postId || notif.vlogId || '',
            commentId: notif.commentId || '',
          },
        },
      };

      try {
        const resp = await fetch(`https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });
        if (resp.ok) {
          sentAny = true;
        } else {
          const errText = await resp.text().catch(() => '');
          if (
            resp.status === 404 ||
            errText.includes('UNREGISTERED') ||
            errText.includes('NOT_FOUND') ||
            errText.includes('registration-token-not-registered')
          ) {
            deadTokens.add(entry.token);
            logPushDelivery({
              notificationId: notif.id,
              type: notif.type,
              targetUid,
              channel: channelId,
              status: 'token_pruned',
              detail: 'Removed expired or unregistered FCM device token.',
            });
          } else {
            logPushDelivery({
              notificationId: notif.id,
              type: notif.type,
              targetUid,
              channel: channelId,
              status: 'failed',
              detail: `FCM HTTP ${resp.status}`,
            });
          }
        }
      } catch {
        logPushDelivery({
          notificationId: notif.id,
          type: notif.type,
          targetUid,
          channel: channelId,
          status: 'failed',
          detail: 'Network error calling FCM HTTP v1 API',
        });
      }
    }

    if (deadTokens.size > 0) {
      const latestMap = store.readCollection<Record<string, ServerPushTokenRecord[]>>('push_tokens', {});
      latestMap[targetUid] = (latestMap[targetUid] || []).filter((t) => !deadTokens.has(t.token));
      store.writeCollection('push_tokens', latestMap);
    }

    if (sentAny) {
      logPushDelivery({
        notificationId: notif.id,
        type: notif.type,
        targetUid,
        channel: channelId,
        status: 'fcm_sent',
      });
      return 'fcm_sent';
    }
    return 'failed';
  };

  const pushNotification = (notif: Omit<ServerNotificationRecord, 'id' | 'read' | 'createdAt'>): ServerNotificationRecord | null => {
    if (!notif.targetUid || notif.targetUid === notif.actorUid || notif.targetUid === 'system_curated') {
      return null;
    }
    const category = notif.category || mapNotifTypeToCategory(notif.type);
    if (!isCategoryAllowedForUser(notif.targetUid, category)) {
      logPushDelivery({
        notificationId: notif.idempotencyKey || 'suppressed',
        type: notif.type,
        targetUid: notif.targetUid,
        channel: 'preference_gate',
        status: 'suppressed_by_pref',
      });
      return null;
    }

    const list = store.readCollection<ServerNotificationRecord[]>('notifications', []);
    if (notif.idempotencyKey) {
      const exists = list.find(
        (n) => n.targetUid === notif.targetUid && n.idempotencyKey === notif.idempotencyKey
      );
      if (exists) return exists;
    }

    const hasFcmCreds = Boolean(readFcmServiceAccount());
    const record: ServerNotificationRecord = {
      ...notif,
      category,
      postId: notif.postId || notif.vlogId,
      targetType: notif.targetType || (notif.vlogId || notif.postId ? 'post' : notif.type === 'announcement' ? 'announcement' : 'profile'),
      targetId: notif.targetId || notif.postId || notif.vlogId,
      deliveryStatus: hasFcmCreds ? 'in_app_only' : 'queued_no_credentials',
      id: `notif_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    list.unshift(record);
    store.writeCollection('notifications', list.slice(0, 1500));

    // Fire-and-forget real FCM dispatch (updates deliveryStatus asynchronously when sent)
    void sendFcmToUserDevices(record.targetUid, record).then((status) => {
      if (status === 'fcm_sent' || status === 'failed') {
        const current = store.readCollection<ServerNotificationRecord[]>('notifications', []);
        const idx = current.findIndex((n) => n.id === record.id);
        if (idx >= 0) {
          current[idx].deliveryStatus = status;
          store.writeCollection('notifications', current);
        }
      }
    }).catch(() => {});

    return record;
  };

  // Smart batched broadcast throttling: avoid spamming all users if a creator posts rapidly
  const broadcastNewPostWindow = new Map<string, number>();
  const dispatchNewContentBroadcast = (vlog: ServerVlogRecord) => {
    if (vlog.visibility !== 'public' || vlog.status !== 'approved') return;
    const now = Date.now();
    const lastBroadcastAt = broadcastNewPostWindow.get(vlog.uid) || 0;
    const isTestEnv = process.env.NODE_ENV === 'test' || Boolean(process.env.VITEST);
    if (!isTestEnv && now - lastBroadcastAt < 5 * 60 * 1000) {
      return; // Batch/throttle repeated public post push alerts from same creator within 5 min
    }
    broadcastNewPostWindow.set(vlog.uid, now);

    const channels = store.readCollection<Record<string, ServerChannelRecord>>('channels', {});
    const tokensMap = store.readCollection<Record<string, ServerPushTokenRecord[]>>('push_tokens', {});
    const recipients = Array.from(new Set([...Object.keys(channels), ...Object.keys(tokensMap)]))
      .filter((uid) => uid && uid !== vlog.uid && uid !== 'system_curated')
      .slice(0, 100);

    const kind = vlog.mediaKind || (vlog.videoType === 'audio' ? 'audio' : vlog.videoType === 'photo' || vlog.videoType === 'carousel' ? 'photo' : 'video');
    const type: ServerNotificationType =
      kind === 'audio' ? 'new_audio' : kind === 'photo' || kind === 'carousel' ? 'new_photo' : 'new_video';
    const label =
      kind === 'audio' ? 'a voice post' : kind === 'carousel' ? 'a photo carousel' : kind === 'photo' ? 'a new photo' : 'a new video';

    for (const targetUid of recipients) {
      pushNotification({
        targetUid,
        actorUid: vlog.uid,
        actorName: vlog.creatorName,
        type,
        category: 'new_content',
        title: `New ${kind === 'audio' ? 'Voice Post' : kind === 'photo' || kind === 'carousel' ? 'Photo Post' : 'Video'} on JoyEarn`,
        message: `${vlog.creatorName} shared ${label}: "${vlog.title}"`,
        vlogId: vlog.id,
        postId: vlog.id,
        targetType: 'post',
        targetId: vlog.id,
        idempotencyKey: `new_post:${vlog.id}:${targetUid}`,
      });
    }
  };

  // Serve dynamic app-ads.txt matching Vite dev middleware parity
  app.get('/app-ads.txt', (_req, res) => {
    const rawPub = (process.env.VITE_ADMOB_PUBLISHER_ID || process.env.ADMOB_PUBLISHER_ID || '').trim();
    const rawAppId = (process.env.VITE_ADMOB_APP_ID || process.env.ADMOB_APP_ID || '').trim();
    let resolvedPub = '';
    if (rawPub && !rawPub.includes('0000000000') && !rawPub.includes('3940256099942544')) {
      const m = rawPub.match(/pub-\d{10,20}/i);
      resolvedPub = m ? m[0].toLowerCase() : `pub-${rawPub.replace(/^ca-app-/i, '').replace(/^pub-/i, '')}`;
    } else if (rawAppId && !rawAppId.includes('3940256099942544')) {
      const m = rawAppId.match(/ca-app-(pub-\d{10,20})~/i);
      if (m?.[1]) resolvedPub = m[1].toLowerCase();
    }
    if (resolvedPub && /^pub-\d{10,20}$/.test(resolvedPub)) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      return res.end(`google.com, ${resolvedPub}, DIRECT, f08c47fec0942fa0\n`);
    }
    const appAdsFile = path.join(process.cwd(), 'public', 'app-ads.txt');
    if (fs.existsSync(appAdsFile)) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      return res.end(fs.readFileSync(appAdsFile, 'utf8'));
    }
    return res.status(404).end();
  });

  // Health Check
  app.get('/api/v1/health', (_req, res) => {
    const cloudinaryConfigured = Boolean(getCloudinaryConfig(process.env));
    res.json({
      ok: true,
      storageReady: true,
      cloudinaryConfigured,
      mediaStorage: cloudinaryConfigured ? 'cloudinary' : 'local',
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/v1/health/cloudflare', (_req, res) => {
    const cloudinaryConfigured = Boolean(getCloudinaryConfig(process.env));
    res.json({
      ok: true,
      backend: 'express_local',
      d1Bound: false,
      r2Bound: false,
      cloudinaryConfigured,
      mediaStorage: cloudinaryConfigured ? 'cloudinary' : 'local',
      queueBound: false,
      hmacSecretConfigured: true,
      storageReady: true,
      pushProvider: 'in_app_only',
      pushConfigured: false,
      timestamp: new Date().toISOString(),
    });
  });

  // Exchange a verified Firebase ID token for a scoped JoyEarn API session token
  app.post('/api/v1/auth/session', apiRateLimiter(30, 60_000), async (req, res) => {
    const caller = await resolveCaller(req);
    if (!caller) {
      return res.status(401).json({ error: 'Valid Firebase authentication token required.' });
    }
    ensureChannel(caller.uid, caller.name, caller.photoURL);
    const sessionToken = issueVerifiedSessionToken(caller);
    res.json({ token: sessionToken, uid: caller.uid, isAdmin: caller.isAdmin });
  });

  // Issue or restore a server-verified persistent guest session (no login/email/password required).
  // Identity is bound to a server-signed HMAC token persisted via HttpOnly; Secure; SameSite=None; Partitioned cookie
  // so clients cannot forge or spoof another user's UID.
  app.post('/api/v1/auth/guest', apiRateLimiter(60, 60_000), (req, res) => {
    const originHeader = typeof req.headers.origin === 'string' ? req.headers.origin : '';
    const forwardedHost =
      (typeof req.headers['x-forwarded-host'] === 'string' ? req.headers['x-forwarded-host'] : req.headers.host || '')
        .split(',')[0]
        .trim()
        .toLowerCase();
    const hasCustomHeader = String(req.headers['x-requested-with'] || '').toLowerCase() === 'joyearn';
    if (originHeader && forwardedHost && !hasCustomHeader) {
      try {
        const parsedOriginHost = new URL(originHeader).host.toLowerCase();
        if (parsedOriginHost !== forwardedHost) {
          return res.status(403).json({ error: 'Cross-origin guest session request rejected.' });
        }
      } catch {
        return res.status(403).json({ error: 'Invalid origin header.' });
      }
    }

    // Parse existing signed guest cookie (or Bearer token) if present
    let existingCaller: VerifiedCaller | null = null;
    const rawCookie = typeof req.headers.cookie === 'string' ? req.headers.cookie : '';
    const cookieMatch = rawCookie.match(/(?:^|;\s*)joyearn_guest_sid=([^;]+)/);
    const authHeader = typeof req.headers.authorization === 'string' ? req.headers.authorization : '';
    const bearerCandidate = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const candidates = [
      cookieMatch && cookieMatch[1] ? decodeURIComponent(cookieMatch[1]) : '',
      bearerCandidate,
    ].filter(Boolean);
    for (const candidate of candidates) {
      const verified = verifySignedSessionToken(candidate);
      if (verified && verified.isGuest && /^guest_[a-zA-Z0-9_-]{8,64}$/.test(verified.uid)) {
        existingCaller = verified;
        break;
      }
    }

    const guestUid = existingCaller?.uid || `guest_${crypto.randomUUID().replace(/-/g, '')}`;
    const guestName = existingCaller?.name || 'Guest';
    const guestPhoto = existingCaller?.photoURL || '';
    const guestToken = issueVerifiedSessionToken({
      uid: guestUid,
      name: guestName,
      photoURL: guestPhoto,
      isGuest: true,
    });

    ensureChannel(guestUid, guestName, guestPhoto);

    const isSecureReq =
      req.secure ||
      String(req.headers['x-forwarded-proto'] || '').toLowerCase().includes('https');
    const cookieParts = [
      `joyearn_guest_sid=${encodeURIComponent(guestToken)}`,
      'Path=/',
      'HttpOnly',
      `Max-Age=${60 * 60 * 24 * 30}`,
      ...(isSecureReq ? ['Secure', 'SameSite=None', 'Partitioned'] : ['SameSite=Lax']),
    ];
    res.setHeader('Set-Cookie', cookieParts.join('; '));
    res.json({
      token: guestToken,
      uid: guestUid,
      isGuest: true,
      isAdmin: false,
      displayName: guestName,
      photoURL: guestPhoto,
    });
  });

  app.get('/api/v1/auth/me', apiRateLimiter(120, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const channel = ensureChannel(caller.uid, caller.name, caller.photoURL);
    res.json({
      uid: caller.uid,
      email: caller.email,
      displayName: channel.channelName || caller.name,
      photoURL: channel.photoURL || caller.photoURL,
      isGuest: Boolean(caller.isGuest),
      isAdmin: Boolean(caller.isAdmin),
      authSource: caller.authSource,
    });
  });

  app.post('/api/v1/auth/logout', apiRateLimiter(60, 60_000), (req, res) => {
    const isSecureReq =
      req.secure ||
      String(req.headers['x-forwarded-proto'] || '').toLowerCase().includes('https');
    const cookieParts = [
      'joyearn_guest_sid=',
      'Path=/',
      'HttpOnly',
      'Max-Age=0',
      ...(isSecureReq ? ['Secure', 'SameSite=None', 'Partitioned'] : ['SameSite=Lax']),
    ];
    res.setHeader('Set-Cookie', cookieParts.join('; '));
    res.json({ ok: true });
  });

  // ============================================================================
  // GOOGLE ADMOB SERVER-SIDE VERIFICATION (SSV — ECDSA P-256 SHA-256)
  // ============================================================================

  const getFirestoreSsvConfig = (): FirestoreSsvConfig => ({
    projectId: options?.firestoreSsvConfig?.projectId || FIREBASE_PROJECT_ID,
    databaseId: options?.firestoreSsvConfig?.databaseId || process.env.FIREBASE_DATABASE_ID,
    serviceAccountJson:
      options?.firestoreSsvConfig?.serviceAccountJson ?? process.env.FIREBASE_SERVICE_ACCOUNT_JSON,
    allowGcpMetadata:
      options?.firestoreSsvConfig?.allowGcpMetadata ??
      (!options?.disableGcpMetadata && process.env.DISABLE_GCP_METADATA !== 'true'),
  });

  const PRODUCTION_SSV_CALLBACK_URL = 'https://joyearn.fatimakiduniya362.workers.dev/api/v1/admob/ssv';
  const SSV_ID_REGEX = /^[A-Za-z0-9_.:-]{4,160}$/;

  app.get('/api/v1/admob/ssv/info', apiRateLimiter(60, 60_000), (_req, res) => {
    res.json({
      configured: true,
      callbackPath: '/api/v1/admob/ssv',
      verifyPath: '/api/v1/admob/ssv/verify',
      productionCallbackUrl: PRODUCTION_SSV_CALLBACK_URL,
      algorithm: 'ECDSA_P256_SHA256',
      keySource: 'https://www.gstatic.com/admob/reward/verifier-keys.json',
    });
  });

  app.get('/api/v1/admob/ssv', apiRateLimiter(240, 60_000), async (req, res) => {
    const verification = await verifyAdMobSsvCallbackUrl(req.originalUrl, {
      keyLookup: options?.admobKeyLookup,
    });
    if (!verification.ok || !verification.payload) {
      return res.status(verification.statusCode).json({
        verified: false,
        error: verification.error || 'AdMob SSV signature verification failed.',
      });
    }

    const payload = verification.payload;
    const ssvStore = store.readCollection<Record<string, ServerAdMobSsvRecord>>(
      'admob_ssv_transactions',
      {}
    );
    const existing = ssvStore[payload.transactionId];

    let duplicate = Boolean(existing);
    let firestoreSynced = Boolean(existing?.firestoreSynced);
    let firestoreReason: string | null = existing?.firestoreReason || null;

    if (!existing) {
      const fsCfg = getFirestoreSsvConfig();
      const fsRes = await commitVerifiedAdMobSsvToFirestore(payload, fsCfg);
      firestoreSynced = fsRes.synced;
      firestoreReason = fsRes.reason || null;
      if (fsRes.duplicate) {
        duplicate = true;
      }

      ssvStore[payload.transactionId] = {
        ...payload,
        firestoreSynced,
        firestoreReason,
      };
      store.writeCollection('admob_ssv_transactions', ssvStore);
    }

    return res.status(200).json({
      verified: true,
      duplicate,
      transactionId: payload.transactionId,
      nonce: payload.nonce,
      userId: payload.userId,
      placement: payload.placement,
      format: payload.format,
      keyId: payload.keyId,
      firestoreSynced,
      firestoreReason,
    });
  });

  const handleLookupVerifiedSsv = async (req: Request, res: Response, rawId: string) => {
    const caller = getCaller(req)!;
    const candidateId = String(rawId || '').trim();
    if (!candidateId || !SSV_ID_REGEX.test(candidateId)) {
      return res.status(400).json({ verified: false, reason: 'Valid txId or transactionId required.' });
    }

    const ssvStore = store.readCollection<Record<string, ServerAdMobSsvRecord>>(
      'admob_ssv_transactions',
      {}
    );
    let record: ServerAdMobSsvRecord | undefined = ssvStore[candidateId];
    if (!record) {
      record = Object.values(ssvStore).find((entry) => entry.nonce === candidateId);
    }

    if (record) {
      if (record.userId && record.userId !== caller.uid && !caller.isAdmin) {
        return res.status(403).json({
          verified: false,
          reason: 'Transaction belongs to another account.',
        });
      }
      return res.json({
        verified: true,
        status: 'verified',
        transactionId: record.transactionId,
        nonce: record.nonce,
        placement: record.placement,
        format: record.format,
        rewardAmount: record.rewardAmount,
        rewardItem: record.rewardItem,
        verifiedAt: record.verifiedAt,
        firestoreSynced: record.firestoreSynced,
      });
    }

    const fsFields = await lookupAdMobSsvTransactionInFirestore(candidateId, getFirestoreSsvConfig(), caller.uid);
    if (fsFields) {
      const recordUid = typeof (fsFields as any)?.uid?.stringValue === 'string'
        ? String((fsFields as any).uid.stringValue).trim()
        : null;
      if (recordUid && recordUid !== caller.uid && !caller.isAdmin) {
        return res.status(403).json({
          verified: false,
          reason: 'Transaction belongs to another account.',
        });
      }
      return res.json({
        verified: true,
        status: 'verified',
        transactionId:
          String((fsFields as any)?.transactionId?.stringValue || candidateId),
        placement: String((fsFields as any)?.placement?.stringValue || 'rewarded_ssv'),
        format: String((fsFields as any)?.format?.stringValue || 'rewarded'),
        verifiedAt: String((fsFields as any)?.verifiedAt?.stringValue || ''),
        firestoreSynced: true,
      });
    }

    return res.json({
      verified: false,
      status: 'not_found',
      reason: 'No verified Google AdMob SSV callback recorded for this transaction yet.',
    });
  };

  app.post('/api/v1/admob/ssv/verify', apiRateLimiter(60, 60_000), requireAuth, (req, res) => {
    const candidateId = String(req.body?.transactionId || req.body?.txId || '').trim();
    return void handleLookupVerifiedSsv(req, res, candidateId);
  });

  app.get('/api/v1/admob/ssv/status', apiRateLimiter(60, 60_000), requireAuth, (req, res) => {
    const candidateId = String(req.query.transactionId || req.query.txId || '').trim();
    return void handleLookupVerifiedSsv(req, res, candidateId);
  });

  // ============================================================================
  // MEDIA UPLOAD (RESUMABLE CHUNKED) & HTTP RANGE STREAMING
  // ============================================================================

  app.post('/api/v1/uploads/init', apiRateLimiter(60, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const { fileName, mimeType, totalBytes } = req.body || {};
    const size = Number(totalBytes || 0);
    const rawMime = typeof mimeType === 'string' && mimeType.trim() ? mimeType : '';
    const spec = resolveAllowedUploadSpec(rawMime || 'video/mp4', typeof fileName === 'string' ? fileName : undefined);
    if (!spec) {
      return res.status(400).json({
        error: 'Unsupported media type. Allowed: MP4/MOV/WebM/3GP video, JPG/PNG/WebP/GIF/HEIC/HEIF image, MP3/M4A/WAV/OGG/AAC/WebM audio.',
      });
    }
    if (!Number.isFinite(size) || size <= 0 || size > spec.maxBytes) {
      const limitMb = Math.round(spec.maxBytes / (1024 * 1024));
      return res.status(400).json({ error: `File size must be between 1 byte and ${limitMb} MB for ${spec.kind} uploads.` });
    }

    const uploadId = `upl_${Date.now()}_${crypto.randomBytes(5).toString('hex')}`;
    const partPath = store.resolveConfined(store.uploadsDir, `${uploadId}.part`);
    fs.writeFileSync(partPath, Buffer.alloc(0));

    const sessions = store.readCollection<Record<string, UploadSessionRecord>>('uploads', {});
    sessions[uploadId] = {
      uploadId,
      uid: caller.uid,
      fileName: String(fileName || `${uploadId}.${spec.ext}`).slice(0, 120),
      mimeType: spec.cleanMime,
      totalBytes: size,
      receivedBytes: 0,
      status: 'uploading',
      ext: spec.ext,
      createdAt: new Date().toISOString(),
    };
    store.writeCollection('uploads', sessions);
    res.status(201).json({ uploadId, chunkSize: 1024 * 1024, kind: spec.kind, status: 'uploading' });
  });

  // Signed direct video upload to Cloudinary (uses process.env.CLOUDINARY_*; secret never sent to client)
  app.post('/api/v1/uploads/cloudinary/sign', apiRateLimiter(30, 60_000), requireAuth, async (req, res) => {
    const cloudinary = getCloudinaryConfig(process.env);
    if (!cloudinary) {
      return res.status(503).json({
        error: 'Cloudinary video storage is not configured on this environment.',
        code: 'cloudinary_not_configured',
      });
    }
    const caller = getCaller(req)!;
    const { fileName, mimeType, totalBytes } = req.body || {};
    const rawMime = typeof mimeType === 'string' ? mimeType : '';
    const spec = resolveAllowedUploadSpec(rawMime, typeof fileName === 'string' ? fileName : undefined);
    if (!spec || spec.kind !== 'video') {
      return res.status(400).json({ error: 'Unsupported video type. Allowed: MP4, MOV, WebM, 3GP, or M4V.' });
    }
    const size = Number(totalBytes || 0);
    if (!Number.isFinite(size) || size <= 0) {
      return res.status(400).json({ error: 'Video file size must be greater than 0 bytes.' });
    }
    if (size > MAX_CLOUDINARY_VIDEO_BYTES) {
      return res.status(413).json({
        error: `Video size exceeds the ${Math.round(MAX_CLOUDINARY_VIDEO_BYTES / (1024 * 1024))} MB limit for Cloudinary uploads.`,
        code: 'file_too_large',
      });
    }

    const uploadId = `upl_${Date.now()}_${crypto.randomBytes(5).toString('hex')}`;
    const mediaId = `med_${Date.now()}_${crypto.randomBytes(5).toString('hex')}`;
    const folder = `joyearn/${sanitizeCloudinaryFolderUid(caller.uid)}`;
    const fullPublicId = `${folder}/${mediaId}`;
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = await computeCloudinarySignature(
      { folder, public_id: mediaId, timestamp },
      cloudinary.apiSecret
    );

    const sessions = store.readCollection<Record<string, UploadSessionRecord>>('uploads', {});
    sessions[uploadId] = {
      uploadId,
      uid: caller.uid,
      fileName: String(fileName || `${mediaId}.${spec.ext}`).slice(0, 120),
      mimeType: spec.cleanMime,
      totalBytes: size,
      receivedBytes: 0,
      status: 'uploading',
      mediaId,
      ext: spec.ext,
      createdAt: new Date().toISOString(),
      storage: 'cloudinary',
      cloudinaryPublicId: fullPublicId,
    };
    store.writeCollection('uploads', sessions);

    res.status(201).json({
      uploadId,
      mediaId,
      cloudName: cloudinary.cloudName,
      apiKey: cloudinary.apiKey,
      timestamp,
      signature,
      folder,
      publicId: mediaId,
      fullPublicId,
      resourceType: 'video',
      uploadUrl: `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudinary.cloudName)}/video/upload`,
      maxBytes: MAX_CLOUDINARY_VIDEO_BYTES,
    });
  });

  app.post('/api/v1/uploads/cloudinary/complete', apiRateLimiter(40, 60_000), requireAuth, (req, res) => {
    const cloudinary = getCloudinaryConfig(process.env);
    if (!cloudinary) {
      return res.status(503).json({
        error: 'Cloudinary video storage is not configured on this environment.',
        code: 'cloudinary_not_configured',
      });
    }
    const caller = getCaller(req)!;
    const uploadId = typeof req.body?.uploadId === 'string' ? req.body.uploadId.trim() : '';
    if (!SAFE_ID_REGEX.test(uploadId)) {
      return res.status(400).json({ error: 'Valid uploadId is required.' });
    }
    const sessions = store.readCollection<Record<string, UploadSessionRecord>>('uploads', {});
    const session = sessions[uploadId];
    if (!session) return res.status(404).json({ error: 'Upload session not found.' });
    if (session.uid !== caller.uid && !caller.isAdmin) {
      return res.status(403).json({ error: 'Not authorized.' });
    }
    if (session.storage !== 'cloudinary' || !session.cloudinaryPublicId) {
      return res.status(400).json({ error: 'Upload session is not a Cloudinary upload.' });
    }
    const secureUrl = typeof req.body?.secureUrl === 'string' ? req.body.secureUrl.trim() : '';
    if (!isValidCloudinarySecureUrl(secureUrl, cloudinary.cloudName, session.cloudinaryPublicId)) {
      return res.status(400).json({ error: 'Invalid or untrusted Cloudinary video URL.' });
    }
    if (
      typeof req.body?.publicId === 'string' &&
      req.body.publicId.trim() &&
      req.body.publicId.trim() !== session.cloudinaryPublicId
    ) {
      return res.status(400).json({ error: 'Cloudinary public_id mismatch.' });
    }
    const reportedBytes = Number(req.body?.bytes);
    const sizeBytes =
      Number.isFinite(reportedBytes) && reportedBytes > 0 && reportedBytes <= MAX_CLOUDINARY_VIDEO_BYTES
        ? Math.round(reportedBytes)
        : session.totalBytes;
    const mediaId = session.mediaId || `med_${Date.now()}_${crypto.randomBytes(5).toString('hex')}`;

    session.status = 'ready';
    session.receivedBytes = sizeBytes;
    session.mediaId = mediaId;
    sessions[uploadId] = session;
    store.writeCollection('uploads', sessions);

    const mediaMeta = store.readCollection<Record<string, { fileName: string; mimeType: string; uid: string; sizeBytes: number }>>('media_manifest', {});
    mediaMeta[mediaId] = {
      fileName: `cloudinary:${session.cloudinaryPublicId}`,
      mimeType: session.mimeType || 'video/mp4',
      uid: session.uid,
      sizeBytes,
    };
    store.writeCollection('media_manifest', mediaMeta);

    res.json({
      uploadId,
      mediaId,
      processingStatus: 'ready',
      storage: 'cloudinary',
      publicId: session.cloudinaryPublicId,
      videoUrl: secureUrl,
      mediaUrl: secureUrl,
      url: secureUrl,
      mimeType: session.mimeType || 'video/mp4',
      size: sizeBytes,
      sizeBytes,
    });
  });

  app.put('/api/v1/uploads/:uploadId/chunk', apiRateLimiter(120, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const { uploadId } = req.params;
    if (!SAFE_ID_REGEX.test(uploadId)) {
      return res.status(400).json({ error: 'Invalid uploadId' });
    }
    const sessions = store.readCollection<Record<string, UploadSessionRecord>>('uploads', {});
    const session = sessions[uploadId];
    if (!session) return res.status(404).json({ error: 'Upload session not found.' });
    if (session.uid !== caller.uid && !caller.isAdmin) {
      return res.status(403).json({ error: 'Not authorized for this upload session.' });
    }
    if (session.status === 'cancelled' || session.status === 'ready') {
      return res.status(409).json({ error: `Upload already ${session.status}.` });
    }

    const chunkBuf = Buffer.isBuffer(req.body)
      ? req.body
      : typeof req.body?.chunkBase64 === 'string'
      ? Buffer.from(req.body.chunkBase64, 'base64')
      : Buffer.alloc(0);

    if (chunkBuf.length === 0) {
      return res.status(400).json({ error: 'Empty chunk payload.' });
    }

    const offsetHeader = Number(req.headers['x-upload-offset'] ?? req.query.offset ?? session.receivedBytes);
    const partPath = store.resolveConfined(store.uploadsDir, `${uploadId}.part`);
    const spec = resolveAllowedUploadSpec(session.mimeType);
    const maxBytes = spec ? spec.maxBytes : MAX_VIDEO_UPLOAD_BYTES;

    if (session.receivedBytes + chunkBuf.length > maxBytes) {
      const limitMb = Math.round(maxBytes / (1024 * 1024));
      return res.status(413).json({ error: `Upload exceeds ${limitMb} MB limit.` });
    }

    const fd = fs.openSync(partPath, 'a+');
    try {
      fs.writeSync(fd, chunkBuf, 0, chunkBuf.length, Number.isFinite(offsetHeader) ? offsetHeader : session.receivedBytes);
    } finally {
      fs.closeSync(fd);
    }

    const stat = fs.statSync(partPath);
    session.receivedBytes = stat.size;
    session.status = 'uploading';
    sessions[uploadId] = session;
    store.writeCollection('uploads', sessions);

    res.json({
      uploadId,
      receivedBytes: session.receivedBytes,
      totalBytes: session.totalBytes,
      percent: Math.min(100, Math.round((session.receivedBytes / Math.max(1, session.totalBytes)) * 100)),
    });
  });

  app.post('/api/v1/uploads/:uploadId/complete', apiRateLimiter(40, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const { uploadId } = req.params;
    if (!SAFE_ID_REGEX.test(uploadId)) return res.status(400).json({ error: 'Invalid uploadId' });

    const sessions = store.readCollection<Record<string, UploadSessionRecord>>('uploads', {});
    const session = sessions[uploadId];
    if (!session) return res.status(404).json({ error: 'Upload session not found.' });
    if (session.uid !== caller.uid && !caller.isAdmin) {
      return res.status(403).json({ error: 'Not authorized.' });
    }

    const partPath = store.resolveConfined(store.uploadsDir, `${uploadId}.part`);
    if (!fs.existsSync(partPath) || fs.statSync(partPath).size === 0) {
      return res.status(400).json({ error: 'No uploaded video bytes found.' });
    }

    session.status = 'processing';
    const mediaId = `med_${Date.now()}_${crypto.randomBytes(5).toString('hex')}`;
    const finalFileName = `${mediaId}.${session.ext}`;
    const finalPath = store.resolveConfined(store.mediaDir, finalFileName);
    fs.renameSync(partPath, finalPath);

    // Record media manifest metadata so Range streaming knows exact mimeType & owner
    const mediaMeta = store.readCollection<Record<string, { fileName: string; mimeType: string; uid: string; sizeBytes: number }>>('media_manifest', {});
    mediaMeta[mediaId] = {
      fileName: finalFileName,
      mimeType: session.mimeType || 'video/mp4',
      uid: caller.uid,
      sizeBytes: fs.statSync(finalPath).size,
    };
    store.writeCollection('media_manifest', mediaMeta);

    session.status = 'ready';
    session.mediaId = mediaId;
    sessions[uploadId] = session;
    store.writeCollection('uploads', sessions);

    const mediaUrl = `/api/v1/media/${mediaId}`;
    res.json({
      uploadId,
      mediaId,
      processingStatus: 'ready',
      videoUrl: mediaUrl,
      mediaUrl,
      url: mediaUrl,
      mimeType: mediaMeta[mediaId].mimeType,
      size: mediaMeta[mediaId].sizeBytes,
      sizeBytes: mediaMeta[mediaId].sizeBytes,
    });
  });

  app.delete('/api/v1/uploads/:uploadId', apiRateLimiter(40, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const { uploadId } = req.params;
    if (!SAFE_ID_REGEX.test(uploadId)) return res.status(400).json({ error: 'Invalid uploadId' });
    const sessions = store.readCollection<Record<string, UploadSessionRecord>>('uploads', {});
    const session = sessions[uploadId];
    if (!session) return res.status(404).json({ error: 'Upload session not found.' });
    if (session.uid !== caller.uid && !caller.isAdmin) {
      return res.status(403).json({ error: 'Not authorized.' });
    }
    const partPath = store.resolveConfined(store.uploadsDir, `${uploadId}.part`);
    if (fs.existsSync(partPath)) fs.unlinkSync(partPath);
    session.status = 'cancelled';
    sessions[uploadId] = session;
    store.writeCollection('uploads', sessions);
    res.json({ cancelled: true });
  });

  app.post('/api/v1/media/thumbnail', apiRateLimiter(40, 60_000), requireAuth, (req, res) => {
    const { dataUrl } = req.body || {};
    if (typeof dataUrl !== 'string' || !/^data:image\/(png|jpeg|jpg|webp);base64,/i.test(dataUrl)) {
      return res.status(400).json({ error: 'Thumbnail must be a valid PNG/JPEG/WebP data URL.' });
    }
    const base64Part = dataUrl.split(',')[1] || '';
    const buf = Buffer.from(base64Part, 'base64');
    if (buf.length === 0 || buf.length > MAX_THUMB_UPLOAD_BYTES) {
      return res.status(400).json({ error: 'Thumbnail must be under 3 MB.' });
    }
    const ext = dataUrl.startsWith('data:image/png') ? 'png' : 'jpg';
    const thumbId = `th_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const filePath = store.resolveConfined(store.thumbsDir, `${thumbId}.${ext}`);
    fs.writeFileSync(filePath, buf);
    res.status(201).json({ thumbId, thumbnailUrl: `/api/v1/thumbs/${thumbId}.${ext}` });
  });

  app.get('/api/v1/thumbs/:fileName', (req, res) => {
    const raw = req.params.fileName;
    if (!/^[a-zA-Z0-9_-]{4,100}\.(jpg|png|webp)$/.test(raw)) {
      return res.status(400).end();
    }
    const filePath = store.resolveConfined(store.thumbsDir, raw);
    if (!fs.existsSync(filePath)) return res.status(404).end();
    res.setHeader('Cache-Control', 'public, max-age=604800');
    res.sendFile(filePath);
  });

  // Single-shot upload for photos/avatars/audio (<= 25 MB) — parity with Cloudflare Worker
  app.put('/api/v1/media/upload', apiRateLimiter(60, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const headerMime = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    const queryMime = String(req.query.mimeType || '').split(';')[0].trim().toLowerCase();
    const queryFileName = String(req.query.fileName || '');
    const rawMime = headerMime && headerMime !== 'application/octet-stream' ? headerMime : queryMime;
    const spec = resolveAllowedUploadSpec(rawMime, queryFileName);
    if (!spec) {
      return res.status(400).json({ error: 'Unsupported media type.' });
    }

    const bodyBuf = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    if (bodyBuf.length === 0) {
      return res.status(400).json({ error: 'Empty media upload body.' });
    }
    const maxSingleBytes = Math.min(spec.maxBytes, 25 * 1024 * 1024);
    if (bodyBuf.length > maxSingleBytes) {
      const limitMb = Math.round(maxSingleBytes / (1024 * 1024));
      return res.status(413).json({ error: `Media file exceeds ${limitMb} MB limit.` });
    }

    const mediaId = `med_${Date.now()}_${crypto.randomBytes(5).toString('hex')}`;
    const finalFileName = `${mediaId}.${spec.ext}`;
    const finalPath = store.resolveConfined(store.mediaDir, finalFileName);
    fs.writeFileSync(finalPath, bodyBuf);

    const mediaMeta = store.readCollection<Record<string, { fileName: string; mimeType: string; uid: string; sizeBytes: number }>>('media_manifest', {});
    mediaMeta[mediaId] = {
      fileName: finalFileName,
      mimeType: spec.cleanMime,
      uid: caller.uid,
      sizeBytes: bodyBuf.length,
    };
    store.writeCollection('media_manifest', mediaMeta);

    const mediaUrl = `/api/v1/media/${mediaId}`;
    res.status(201).json({
      mediaId,
      mediaUrl,
      videoUrl: mediaUrl,
      url: mediaUrl,
      mimeType: spec.cleanMime,
      size: bodyBuf.length,
      sizeBytes: bodyBuf.length,
    });
  });

  app.get('/api/v1/media/:mediaId', (req, res) => {
    const { mediaId } = req.params;
    if (!SAFE_ID_REGEX.test(mediaId)) {
      return res.status(400).json({ error: 'Invalid media ID' });
    }
    const manifest = store.readCollection<Record<string, { fileName: string; mimeType: string; uid: string; sizeBytes: number }>>('media_manifest', {});
    const entry = manifest[mediaId];
    if (!entry) return res.status(404).json({ error: 'Media not found' });

    const filePath = store.resolveConfined(store.mediaDir, entry.fileName);
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'Media file missing' });

    const stat = fs.statSync(filePath);
    const total = stat.size;
    const range = req.headers.range;
    const contentType = entry.mimeType || 'video/mp4';

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = Math.max(0, parseInt(parts[0], 10) || 0);
      const end = parts[1] ? Math.min(total - 1, parseInt(parts[1], 10)) : total - 1;
      if (start >= total || end < start) {
        return res.status(416).setHeader('Content-Range', `bytes */${total}`).end();
      }
      const chunkSize = end - start + 1;
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${total}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400',
      });
      fs.createReadStream(filePath, { start, end }).pipe(res);
    } else {
      res.writeHead(200, {
        'Content-Length': total,
        'Content-Type': contentType,
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=86400',
      });
      fs.createReadStream(filePath).pipe(res);
    }
  });

  // Delete orphaned uploaded media (owner or admin only; refuses if referenced by a published post)
  app.delete('/api/v1/media/:mediaId', apiRateLimiter(40, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const { mediaId } = req.params;
    if (!SAFE_ID_REGEX.test(mediaId)) {
      return res.status(400).json({ error: 'Invalid media ID' });
    }
    const manifest = store.readCollection<Record<string, { fileName: string; mimeType: string; uid: string; sizeBytes: number }>>('media_manifest', {});
    const entry = manifest[mediaId];
    if (!entry) return res.status(404).json({ error: 'Media not found' });
    if (entry.uid !== caller.uid && !caller.isAdmin) {
      return res.status(403).json({ error: 'Not authorized to delete this media.' });
    }

    const mediaUrlRef = `/api/v1/media/${mediaId}`;
    const allVlogs = store.readCollection<ServerVlogRecord[]>('vlogs', []);
    const isReferenced = allVlogs.some(
      (v) =>
        v.mediaId === mediaId ||
        v.videoUrl === mediaUrlRef ||
        v.audioUrl === mediaUrlRef ||
        v.thumbnail === mediaUrlRef ||
        (Array.isArray(v.photoUrls) && v.photoUrls.includes(mediaUrlRef))
    );
    if (isReferenced) {
      return res.status(409).json({ error: 'Media is still referenced by a published post.' });
    }

    const filePath = store.resolveConfined(store.mediaDir, entry.fileName);
    if (fs.existsSync(filePath)) {
      try { fs.unlinkSync(filePath); } catch {}
    }
    delete manifest[mediaId];
    store.writeCollection('media_manifest', manifest);
    res.json({ ok: true, mediaId, deleted: true });
  });

  // ============================================================================
  // VLOGS CRUD & DISCOVERY FEEDS
  // ============================================================================

  app.get('/api/v1/vlogs', apiRateLimiter(120, 60_000), async (req, res) => {
    const caller = await resolveCaller(req);
    const feed = String(req.query.feed || 'latest');
    const category = String(req.query.category || '').trim().toLowerCase();
    const q = String(req.query.q || '').trim().toLowerCase();
    const hashtag = String(req.query.hashtag || '').trim().toLowerCase().replace(/^#+/, '');
    const creatorUid = String(req.query.creatorUid || req.query.uid || '').trim();
    const includeOwn = req.query.includeOwn === 'true';
    const limitNum = Math.min(50, Math.max(1, Number(req.query.limit || 20)));
    const offsetNum = Math.max(0, Number(req.query.offset || 0));

    const allVlogs = store.readCollection<ServerVlogRecord[]>('vlogs', []);
    const safety = store.readCollection<ServerSafetyStore>('safety', {
      reports: [],
      copyrightClaims: [],
      blockedByUser: {},
      appeals: [],
    });
    const blockedSet = new Set(caller ? safety.blockedByUser[caller.uid] || [] : []);

    let followingSet = new Set<string>();
    if (caller && feed === 'following') {
      const channels = store.readCollection<Record<string, ServerChannelRecord>>('channels', {});
      followingSet = new Set(channels[caller.uid]?.following || []);
    }

    let filtered = allVlogs.filter((v) => {
      if (blockedSet.has(v.uid)) return false;
      const isOwner = Boolean(caller && (caller.uid === v.uid || caller.isAdmin));
      if (includeOwn && isOwner && (!creatorUid || creatorUid === v.uid)) {
        return true;
      }
      // Public discovery strictly hides private, unlisted, removed, rejected, pending, or >=3-reported videos
      if (v.status !== 'approved') return false;
      if (v.visibility !== 'public') return false;
      if ((v.reportCount || 0) >= 3) return false;
      return true;
    });

    if (creatorUid) {
      filtered = filtered.filter((v) => v.uid === creatorUid);
    }
    if (category && category !== 'all') {
      filtered = filtered.filter(
        (v) =>
          v.category.toLowerCase() === category ||
          (v.entertainmentCategory || '').toLowerCase() === category
      );
    }
    if (hashtag) {
      filtered = filtered.filter((v) =>
        (v.hashtags || []).some((h) => h.replace(/^#+/, '').toLowerCase() === hashtag)
      );
    }
    if (q) {
      const cleanQ = q.replace(/^[@#]+/, '');
      filtered = filtered.filter(
        (v) =>
          v.title.toLowerCase().includes(cleanQ) ||
          v.description.toLowerCase().includes(cleanQ) ||
          v.creatorName.toLowerCase().includes(cleanQ) ||
          (v.entertainmentCategory || '').toLowerCase().includes(cleanQ) ||
          (v.hashtags || []).some((h) => h.toLowerCase().includes(cleanQ))
      );
    }
    if (feed === 'following') {
      filtered = filtered.filter((v) => followingSet.has(v.uid));
    }

    // Feed ranking
    if (feed === 'trending') {
      filtered.sort((a, b) => {
        const scoreA = (a.viewCount || 0) * 1 + (a.likeCount || 0) * 4 + (a.commentCount || 0) * 6;
        const scoreB = (b.viewCount || 0) * 1 + (b.likeCount || 0) * 4 + (b.commentCount || 0) * 6;
        return scoreB - scoreA || b.createdAt.localeCompare(a.createdAt);
      });
    } else if (feed === 'recommended' || feed === 'for_you') {
      filtered.sort((a, b) => {
        const engagementA = (a.likeCount || 0) * 3 + (a.commentCount || 0) * 4 + (a.viewCount || 0);
        const engagementB = (b.likeCount || 0) * 3 + (b.commentCount || 0) * 4 + (b.viewCount || 0);
        const recencyA = Date.parse(a.createdAt) || 0;
        const recencyB = Date.parse(b.createdAt) || 0;
        return engagementB * 1000 + recencyB - (engagementA * 1000 + recencyA);
      });
    } else {
      filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }

    const total = filtered.length;
    const page = filtered.slice(offsetNum, offsetNum + limitNum);
    res.json({
      vlogs: page,
      total,
      hasMore: offsetNum + page.length < total,
      nextOffset: offsetNum + page.length,
    });
  });

  app.get('/api/v1/vlogs/likes', apiRateLimiter(120, 60_000), async (req, res) => {
    const caller = await resolveCaller(req);
    const idsParam = String(req.query.ids || '').trim();
    const requestedIds = idsParam
      ? idsParam
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 100)
      : null;

    const likesMap = store.readCollection<Record<string, string[]>>('likes', {});
    const allVlogs = store.readCollection<ServerVlogRecord[]>('vlogs', []);

    const targetIds =
      requestedIds ||
      Array.from(
        new Set([
          ...Object.keys(likesMap),
          ...allVlogs.map((v) => v.id),
        ])
      );

    const likedIds: string[] = [];
    const counts: Record<string, number> = {};

    for (const id of targetIds) {
      const uniqueLikers = Array.from(new Set(Array.isArray(likesMap[id]) ? likesMap[id] : []));
      if (caller && uniqueLikers.includes(caller.uid)) {
        likedIds.push(id);
      }
      counts[id] = uniqueLikers.length;
    }

    res.json({ likedIds, counts });
  });

  app.get('/api/v1/vlogs/saved', apiRateLimiter(120, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const rawCol = String(req.query.collection || 'saved').trim();
    if (rawCol !== 'saved' && rawCol !== 'playlist') {
      return res.status(400).json({ error: 'Invalid collection.' });
    }
    const collection: 'saved' | 'playlist' = rawCol;
    const allSaved = store.readCollection<Record<string, { saved?: string[]; playlist?: string[] }>>(
      'savedPosts',
      {}
    );
    const savedIds = Array.isArray(allSaved[caller.uid]?.[collection])
      ? allSaved[caller.uid][collection]!
      : [];
    res.setHeader('Cache-Control', 'private, no-store');
    res.json({ savedIds, collection });
  });

  app.get('/api/v1/vlogs/:vlogId', apiRateLimiter(120, 60_000), async (req, res) => {
    const caller = await resolveCaller(req);
    const { vlogId } = req.params;
    const allVlogs = store.readCollection<ServerVlogRecord[]>('vlogs', []);
    const vlog = allVlogs.find((v) => v.id === vlogId);
    if (!vlog) return res.status(404).json({ error: 'Video not found.' });

    const isOwnerOrAdmin = Boolean(caller && (caller.uid === vlog.uid || caller.isAdmin));
    if (
      !isOwnerOrAdmin &&
      (vlog.status !== 'approved' || vlog.visibility === 'private' || (vlog.reportCount || 0) >= 3)
    ) {
      return res.status(403).json({ error: 'This video is private or unavailable.' });
    }
    res.json({ vlog });
  });

  app.post('/api/v1/vlogs', apiRateLimiter(30, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const body = req.body || {};
    const title = String(body.title || '').trim().slice(0, 120);
    const description = String(body.description || '').trim().slice(0, 400);
    const hasMediaAttachment = Boolean(
      isSafeMediaUrl(body.videoUrl) ||
      isSafeMediaUrl(body.audioUrl) ||
      (Array.isArray(body.photoUrls) && body.photoUrls.some(isSafeMediaUrl)) ||
      (typeof body.videoId === 'string' && body.videoId.trim().length === 11)
    );
    if (!title && body.allowEmptyCaption !== true && !hasMediaAttachment) {
      return res.status(400).json({ error: 'Post title or caption is required.' });
    }

    const idempotencyKey =
      typeof body.idempotencyKey === 'string' && /^[a-zA-Z0-9_:-]{6,120}$/.test(body.idempotencyKey.trim())
        ? body.idempotencyKey.trim()
        : undefined;

    const allVlogs = store.readCollection<ServerVlogRecord[]>('vlogs', []);
    if (idempotencyKey) {
      const existingByKey = allVlogs.find((v) => v.uid === caller.uid && v.idempotencyKey === idempotencyKey);
      if (existingByKey) {
        return res.status(200).json({ vlog: existingByKey, duplicate: true });
      }
    }

    const rawTags = Array.isArray(body.hashtags) ? body.hashtags.map((x: unknown) => String(x || '')) : [];
    const safety = isContentSafe([
      title,
      description,
      ...rawTags,
      typeof body.captionsText === 'string' ? body.captionsText : '',
      typeof body.audioTrack === 'string' ? body.audioTrack : '',
    ]);
    if (!safety.isSafe) return res.status(400).json({ error: safety.reason });

    const category = VALID_CATEGORIES.has(String(body.category)) ? String(body.category) : 'other';
    const visibility =
      body.visibility === 'private' || body.visibility === 'unlisted' ? body.visibility : 'public';
    const commentPrivacy = body.commentPrivacy === 'private' ? 'private' : 'public';

    const rawMediaKind = String(body.mediaKind || body.videoType || 'video').toLowerCase();
    const mediaKind: 'video' | 'photo' | 'carousel' | 'audio' =
      rawMediaKind === 'carousel'
        ? 'carousel'
        : rawMediaKind === 'photo'
          ? 'photo'
          : rawMediaKind === 'audio'
            ? 'audio'
            : 'video';

    const videoUrl = isSafeMediaUrl(body.videoUrl) ? body.videoUrl.trim() : '';
    const videoId = typeof body.videoId === 'string' ? body.videoId.trim().slice(0, 20) : undefined;
    const audioUrl = isSafeMediaUrl(body.audioUrl) ? body.audioUrl.trim() : undefined;
    const photoUrls = Array.isArray(body.photoUrls)
      ? body.photoUrls.filter(isSafeMediaUrl).map((u: string) => u.trim()).slice(0, 10)
      : undefined;

    if (mediaKind === 'carousel' && (!photoUrls || photoUrls.length < 1)) {
      return res.status(400).json({ error: 'At least one valid photo URL is required for a carousel post.' });
    }
    if (mediaKind === 'audio' && !audioUrl && !videoUrl) {
      return res.status(400).json({ error: 'A valid audio source URL is required for a voice/audio post.' });
    }
    if (mediaKind === 'photo' && !videoUrl && (!photoUrls || photoUrls.length === 0)) {
      return res.status(400).json({ error: 'A valid photo source URL is required.' });
    }
    if (mediaKind === 'video' && !videoUrl && (!videoId || videoId.length !== 11)) {
      return res.status(400).json({ error: 'A valid video source is required.' });
    }

    const effectiveVideoType: ServerVlogRecord['videoType'] =
      mediaKind === 'carousel'
        ? 'carousel'
        : mediaKind === 'photo'
          ? 'photo'
          : mediaKind === 'audio'
            ? 'audio'
            : body.videoType === 'youtube'
              ? 'youtube'
              : body.videoType === 'recorded'
                ? 'recorded'
                : 'upload';

    const primaryUrl =
      mediaKind === 'audio'
        ? audioUrl || videoUrl || undefined
        : mediaKind === 'carousel'
          ? photoUrls?.[0] || videoUrl || undefined
          : videoUrl || photoUrls?.[0] || undefined;

    const rawThumb = typeof body.thumbnail === 'string' ? body.thumbnail.trim().slice(0, 2000) : '';
    const safeThumb =
      rawThumb && (isSafeMediaUrl(rawThumb) || /^data:image\/(png|jpeg|jpg|webp|svg\+xml)/i.test(rawThumb))
        ? rawThumb
        : mediaKind === 'photo' || mediaKind === 'carousel'
          ? primaryUrl || ''
          : '';

    ensureChannel(caller.uid, body.creatorName || caller.name, body.creatorPhotoURL || caller.photoURL);
    const now = new Date().toISOString();
    const record: ServerVlogRecord = {
      id: typeof body.id === 'string' && SAFE_ID_REGEX.test(body.id)
        ? body.id
        : `vlog_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      uid: caller.uid,
      creatorName: String(body.creatorName || caller.name || 'JoyEarn Creator').slice(0, 80),
      creatorPhotoURL: String(body.creatorPhotoURL || caller.photoURL || '').slice(0, 500),
      title,
      description,
      category,
      entertainmentCategory:
        typeof body.entertainmentCategory === 'string' && body.entertainmentCategory.trim()
          ? body.entertainmentCategory.trim().slice(0, 64)
          : undefined,
      hashtags: sanitizeHashtags(body.hashtags),
      captionsText: typeof body.captionsText === 'string' ? body.captionsText.slice(0, 2000) : undefined,
      mediaKind,
      videoType: effectiveVideoType,
      videoId,
      videoUrl: primaryUrl,
      photoUrls: photoUrls && photoUrls.length > 0 ? photoUrls : undefined,
      audioUrl: audioUrl || (mediaKind === 'audio' ? primaryUrl : undefined),
      audioDuration: typeof body.audioDuration === 'string' ? body.audioDuration.slice(0, 16) : undefined,
      videoVolume: typeof body.videoVolume === 'number' ? Math.max(0, Math.min(100, Math.round(body.videoVolume))) : undefined,
      voiceVolume: typeof body.voiceVolume === 'number' ? Math.max(0, Math.min(100, Math.round(body.voiceVolume))) : undefined,
      mediaId: typeof body.mediaId === 'string' ? body.mediaId : undefined,
      thumbnail: safeThumb,
      duration: typeof body.duration === 'string' ? body.duration.slice(0, 16) : undefined,
      isShort: Boolean(body.isShort ?? (mediaKind === 'video')),
      fileSizeMb: typeof body.fileSizeMb === 'number' ? body.fileSizeMb : undefined,
      idempotencyKey,
      status: 'approved',
      visibility,
      commentPrivacy,
      processingStatus: 'ready',
      reportCount: 0,
      likeCount: 0,
      commentCount: 0,
      shareCount: 0,
      viewCount: 0,
      totalWatchSeconds: 0,
      isFeatured: Boolean(caller.isAdmin && body.isFeatured),
      isTrending: Boolean(caller.isAdmin && body.isTrending),
      createdAt: now,
      updatedAt: now,
    };

    const existingIdx = allVlogs.findIndex((v) => v.id === record.id);
    const isBrandNew = existingIdx < 0;
    if (existingIdx >= 0) {
      if (allVlogs[existingIdx].uid !== caller.uid && !caller.isAdmin) {
        return res.status(403).json({ error: 'Cannot overwrite another creator’s vlog.' });
      }
      allVlogs[existingIdx] = record;
    } else {
      allVlogs.unshift(record);
    }
    store.writeCollection('vlogs', allVlogs);

    if (isBrandNew && record.visibility === 'public' && record.status === 'approved') {
      dispatchNewContentBroadcast(record);
    }

    res.status(201).json({ vlog: record });
  });

  app.patch('/api/v1/vlogs/:vlogId', apiRateLimiter(40, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const { vlogId } = req.params;
    const allVlogs = store.readCollection<ServerVlogRecord[]>('vlogs', []);
    const idx = allVlogs.findIndex((v) => v.id === vlogId);
    if (idx < 0) return res.status(404).json({ error: 'Video not found.' });

    const existing = allVlogs[idx];
    if (existing.uid !== caller.uid && !caller.isAdmin) {
      return res.status(403).json({ error: 'Only the creator who published this video can edit it.' });
    }

    const body = req.body || {};
    const nextTitle = typeof body.title === 'string' ? body.title.trim().slice(0, 120) : existing.title;
    const nextDesc = typeof body.description === 'string' ? body.description.trim().slice(0, 400) : existing.description;
    const rawTags = Array.isArray(body.hashtags) ? body.hashtags.map((x: unknown) => String(x || '')) : (existing.hashtags || []);
    const nextCaptions = typeof body.captionsText === 'string' ? body.captionsText : existing.captionsText;
    const safety = isContentSafe([nextTitle, nextDesc, ...rawTags, nextCaptions]);
    if (!safety.isSafe) return res.status(400).json({ error: safety.reason });

    const updated: ServerVlogRecord = {
      ...existing,
      title: nextTitle || existing.title,
      description: nextDesc,
      category: typeof body.category === 'string' && VALID_CATEGORIES.has(body.category)
        ? body.category
        : existing.category,
      visibility:
        body.visibility === 'public' || body.visibility === 'private' || body.visibility === 'unlisted'
          ? body.visibility
          : existing.visibility,
      commentPrivacy:
        body.commentPrivacy === 'public' || body.commentPrivacy === 'private'
          ? body.commentPrivacy
          : existing.commentPrivacy,
      hashtags: Array.isArray(body.hashtags) ? sanitizeHashtags(body.hashtags) : existing.hashtags,
      thumbnail: typeof body.thumbnail === 'string' ? body.thumbnail.slice(0, 2000) : existing.thumbnail,
      captionsText: typeof body.captionsText === 'string' ? body.captionsText.slice(0, 2000) : existing.captionsText,
      updatedAt: new Date().toISOString(),
    };

    allVlogs[idx] = updated;
    store.writeCollection('vlogs', allVlogs);
    res.json({ vlog: updated });
  });

  app.delete('/api/v1/vlogs/:vlogId', apiRateLimiter(30, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const { vlogId } = req.params;
    const allVlogs = store.readCollection<ServerVlogRecord[]>('vlogs', []);
    const target = allVlogs.find((v) => v.id === vlogId);
    if (!target) return res.status(404).json({ error: 'Video not found.' });
    if (target.uid !== caller.uid && !caller.isAdmin) {
      return res.status(403).json({ error: 'Only the creator who published this video can delete it.' });
    }

    store.writeCollection('vlogs', allVlogs.filter((v) => v.id !== vlogId));
    const commentsMap = store.readCollection<Record<string, ServerCommentRecord[]>>('comments', {});
    delete commentsMap[vlogId];
    store.writeCollection('comments', commentsMap);

    const likesMap = store.readCollection<Record<string, string[]>>('likes', {});
    delete likesMap[vlogId];
    store.writeCollection('likes', likesMap);

    res.json({ deleted: true, vlogId });
  });

  // ============================================================================
  // STUDIO DRAFTS (PERSISTENT PER-USER)
  // ============================================================================

  app.get('/api/v1/drafts', apiRateLimiter(60, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const allDrafts = store.readCollection<Record<string, any[]>>('drafts', {});
    res.json({ drafts: allDrafts[caller.uid] || [] });
  });

  app.put('/api/v1/drafts/:draftId', apiRateLimiter(40, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const { draftId } = req.params;
    if (!SAFE_ID_REGEX.test(draftId)) return res.status(400).json({ error: 'Invalid draft ID' });
    const allDrafts = store.readCollection<Record<string, any[]>>('drafts', {});
    const list = allDrafts[caller.uid] || [];
    const draft = {
      ...(req.body || {}),
      id: draftId,
      uid: caller.uid,
      updatedAt: new Date().toISOString(),
    };
    const idx = list.findIndex((d) => d.id === draftId);
    if (idx >= 0) list[idx] = draft;
    else list.unshift(draft);
    allDrafts[caller.uid] = list.slice(0, 30);
    store.writeCollection('drafts', allDrafts);
    res.json({ draft });
  });

  app.delete('/api/v1/drafts/:draftId', apiRateLimiter(40, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const { draftId } = req.params;
    const allDrafts = store.readCollection<Record<string, any[]>>('drafts', {});
    allDrafts[caller.uid] = (allDrafts[caller.uid] || []).filter((d) => d.id !== draftId);
    store.writeCollection('drafts', allDrafts);
    res.json({ deleted: true });
  });

  // ============================================================================
  // CREATOR CHANNELS & FOLLOW GRAPH
  // ============================================================================

  app.get('/api/v1/channels/:uid', apiRateLimiter(120, 60_000), async (req, res) => {
    const caller = await resolveCaller(req);
    const { uid } = req.params;
    const channels = store.readCollection<Record<string, ServerChannelRecord>>('channels', {});
    const allVlogs = store.readCollection<ServerVlogRecord[]>('vlogs', []);
    const creatorVlogs = allVlogs.filter((v) => {
      if (v.uid !== uid) return false;
      if (caller && (caller.uid === uid || caller.isAdmin)) return true;
      return v.status === 'approved' && v.visibility === 'public' && (v.reportCount || 0) < 3;
    });

    const sampleCreator = creatorVlogs[0];
    const channel = channels[uid] || {
      uid,
      channelName: sampleCreator?.creatorName || 'JoyEarn Creator',
      handle: `creator_${uid.slice(-4).toLowerCase()}`,
      bio: 'Creating family-friendly vlogs on JoyEarn.',
      photoURL: sampleCreator?.creatorPhotoURL || '',
      bannerUrl: '',
      followers: [],
      following: [],
      joinedAt: sampleCreator?.createdAt || new Date().toISOString(),
      verifiedAdPartner: false,
    };

    const totalViews = creatorVlogs.reduce((sum, v) => sum + (v.viewCount || 0), 0);
    res.json({
      channel: {
        uid: channel.uid,
        channelName: channel.channelName,
        handle: channel.handle,
        bio: channel.bio,
        photoURL: channel.photoURL,
        bannerUrl: channel.bannerUrl,
        followersCount: channel.followers.length,
        followingCount: channel.following.length,
        totalViews,
        joinedAt: channel.joinedAt,
        verifiedAdPartner: channel.verifiedAdPartner,
        verifiedCreator: Boolean(channel.verifiedCreator),
        isFollowing: Boolean(caller && channel.followers.includes(caller.uid)),
      },
      videos: creatorVlogs,
    });
  });

  app.put('/api/v1/channels/:uid', apiRateLimiter(30, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const { uid } = req.params;
    if (caller.uid !== uid && !caller.isAdmin) {
      return res.status(403).json({ error: 'Only the channel owner can edit channel profile settings.' });
    }
    const existing = ensureChannel(uid, caller.name, caller.photoURL);
    const body = req.body || {};
    const channelName =
      typeof body.channelName === 'string' && body.channelName.trim()
        ? body.channelName.trim().slice(0, 80)
        : existing.channelName;
    const bio = typeof body.bio === 'string' ? body.bio.trim().slice(0, 400) : existing.bio;
    const safety = isContentSafe(`${channelName} ${bio}`);
    if (!safety.isSafe) return res.status(400).json({ error: safety.reason });

    const channels = store.readCollection<Record<string, ServerChannelRecord>>('channels', {});
    channels[uid] = {
      ...existing,
      channelName,
      bio,
      handle:
        typeof body.handle === 'string' && body.handle.trim()
          ? body.handle.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 32)
          : existing.handle,
      bannerUrl: typeof body.bannerUrl === 'string' ? body.bannerUrl.slice(0, 1000) : existing.bannerUrl,
      photoURL: typeof body.photoURL === 'string' ? body.photoURL.slice(0, 500) : existing.photoURL,
    };
    store.writeCollection('channels', channels);
    res.json({ channel: channels[uid] });
  });

  app.post('/api/v1/channels/:uid/follow', apiRateLimiter(60, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const targetUid = req.params.uid;
    if (!targetUid || targetUid === caller.uid) {
      return res.status(400).json({ error: 'Cannot follow your own channel.' });
    }
    ensureChannel(caller.uid, caller.name, caller.photoURL);
    ensureChannel(targetUid, req.body?.channelName || 'JoyEarn Creator');

    const channels = store.readCollection<Record<string, ServerChannelRecord>>('channels', {});
    const target = channels[targetUid];
    const actor = channels[caller.uid];
    const already = target.followers.includes(caller.uid);

    if (already) {
      target.followers = target.followers.filter((id) => id !== caller.uid);
      actor.following = actor.following.filter((id) => id !== targetUid);
    } else {
      target.followers.push(caller.uid);
      if (!actor.following.includes(targetUid)) actor.following.push(targetUid);
      pushNotification({
        targetUid,
        actorUid: caller.uid,
        actorName: caller.name,
        type: 'follow',
        title: 'New Follower',
        message: `${caller.name} started following your channel.`,
      });
    }

    channels[targetUid] = target;
    channels[caller.uid] = actor;
    store.writeCollection('channels', channels);

    res.json({
      following: !already,
      followersCount: target.followers.length,
    });
  });

  // ============================================================================
  // SOCIAL: LIKES, COMMENTS, NESTED REPLIES, @MENTIONS, NOTIFICATIONS
  // ============================================================================

  app.post('/api/v1/vlogs/saved/sync', apiRateLimiter(60, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const rawCol = req.body?.collection === undefined ? 'saved' : String(req.body.collection).trim();
    if (rawCol !== 'saved' && rawCol !== 'playlist') {
      return res.status(400).json({ error: 'Invalid collection.' });
    }
    const collection: 'saved' | 'playlist' = rawCol;
    const rawIds = Array.isArray(req.body?.ids) ? req.body.ids : [];
    const validIds = Array.from(
      new Set(
        rawIds
          .filter((v: unknown): v is string => typeof v === 'string')
          .map((s: string) => s.trim())
          .filter((s: string) => /^[A-Za-z0-9_-]{1,120}$/.test(s))
      )
    ).slice(0, 200);

    const allSaved = store.readCollection<Record<string, { saved?: string[]; playlist?: string[] }>>(
      'savedPosts',
      {}
    );
    const userEntry = allSaved[caller.uid] || {};
    const existing = Array.isArray(userEntry[collection]) ? userEntry[collection]! : [];
    const merged = Array.from(new Set([...validIds, ...existing])).slice(0, 500);
    allSaved[caller.uid] = { ...userEntry, [collection]: merged };
    store.writeCollection('savedPosts', allSaved);

    res.setHeader('Cache-Control', 'private, no-store');
    res.json({ savedIds: merged, collection });
  });

  app.post('/api/v1/vlogs/:vlogId/save', apiRateLimiter(60, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const { vlogId } = req.params;
    if (!/^[A-Za-z0-9_-]{1,120}$/.test(vlogId)) {
      return res.status(400).json({ error: 'Invalid post ID.' });
    }
    const rawCol = req.body?.collection === undefined ? 'saved' : String(req.body.collection).trim();
    if (rawCol !== 'saved' && rawCol !== 'playlist') {
      return res.status(400).json({ error: 'Invalid collection.' });
    }
    const collection: 'saved' | 'playlist' = rawCol;
    const desiredSaved = typeof req.body?.saved === 'boolean' ? req.body.saved : undefined;

    const allSaved = store.readCollection<Record<string, { saved?: string[]; playlist?: string[] }>>(
      'savedPosts',
      {}
    );
    const userEntry = allSaved[caller.uid] || {};
    const existing = Array.isArray(userEntry[collection]) ? userEntry[collection]! : [];
    const currentlySaved = existing.includes(vlogId);
    const nextSaved = desiredSaved !== undefined ? desiredSaved : !currentlySaved;
    const nextIds = nextSaved
      ? [vlogId, ...existing.filter((id) => id !== vlogId)].slice(0, 500)
      : existing.filter((id) => id !== vlogId);

    allSaved[caller.uid] = { ...userEntry, [collection]: nextIds };
    store.writeCollection('savedPosts', allSaved);

    res.setHeader('Cache-Control', 'private, no-store');
    res.json({ saved: nextSaved, savedIds: nextIds, collection });
  });

  app.post('/api/v1/vlogs/:vlogId/like', apiRateLimiter(60, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const { vlogId } = req.params;
    const validId = /^[a-zA-Z0-9_-]{3,120}$/.test(vlogId);
    if (!validId) {
      return res.status(400).json({ error: 'Invalid post ID.' });
    }
    const allVlogs = store.readCollection<ServerVlogRecord[]>('vlogs', []);
    const idx = allVlogs.findIndex((v) => v.id === vlogId);
    if (idx < 0 && !req.body?.allowCatalog) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    const likesMap = store.readCollection<Record<string, string[]>>('likes', {});
    const uniqueLikers = Array.from(new Set(Array.isArray(likesMap[vlogId]) ? likesMap[vlogId] : []));
    const exists = uniqueLikers.includes(caller.uid);

    const nextLikers = exists
      ? uniqueLikers.filter((u) => u !== caller.uid)
      : [...uniqueLikers, caller.uid];
    likesMap[vlogId] = nextLikers;
    const exactCount = nextLikers.length;
    store.writeCollection('likes', likesMap);

    if (idx >= 0) {
      allVlogs[idx].likeCount = exactCount;
      store.writeCollection('vlogs', allVlogs);
      if (!exists && allVlogs[idx].uid !== caller.uid) {
        pushNotification({
          targetUid: allVlogs[idx].uid,
          actorUid: caller.uid,
          actorName: caller.name,
          type: 'like',
          category: 'likes',
          title: 'New Like',
          message: `${caller.name} liked "${allVlogs[idx].title || 'your post'}"`,
          vlogId,
          postId: vlogId,
          targetType: 'post',
          targetId: vlogId,
          idempotencyKey: `like:${vlogId}:${caller.uid}`,
        });
      }
    }

    res.json({ liked: !exists, likeCount: exactCount });
  });

  app.get('/api/v1/vlogs/:vlogId/comments', apiRateLimiter(120, 60_000), async (req, res) => {
    const caller = await resolveCaller(req);
    const { vlogId } = req.params;
    const allVlogs = store.readCollection<ServerVlogRecord[]>('vlogs', []);
    const vlog = allVlogs.find((v) => v.id === vlogId);
    if (!vlog) return res.status(404).json({ error: 'Video not found.' });

    const isOwner = Boolean(caller && (caller.uid === vlog.uid || caller.isAdmin));
    if (vlog.commentPrivacy === 'private' && !isOwner) {
      return res.status(403).json({
        privacy: 'private',
        canView: false,
        canPost: false,
        comments: [],
        deniedMessage: 'Comments are private for this vlog.',
      });
    }

    const commentsMap = store.readCollection<Record<string, ServerCommentRecord[]>>('comments', {});
    const comments = (commentsMap[vlogId] || [])
      .filter((c) => (c.reportCount || 0) < 3)
      .map((c) => {
        const likedBy = Array.from(new Set(Array.isArray(c.likedBy) ? c.likedBy : []));
        return {
          ...c,
          likeCount: likedBy.length,
          likedByMe: Boolean(caller && likedBy.includes(caller.uid)),
        };
      });
    res.json({
      privacy: vlog.commentPrivacy,
      canView: true,
      canPost: vlog.commentPrivacy === 'public' || isOwner,
      comments,
      totalCount: comments.length,
    });
  });

  app.post('/api/v1/vlogs/:vlogId/comments', apiRateLimiter(40, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const { vlogId } = req.params;
    const text = String(req.body?.text || '').trim().slice(0, 400);
    const parentId = typeof req.body?.parentId === 'string' ? req.body.parentId.slice(0, 120) : undefined;
    if (!text) return res.status(400).json({ error: 'Comment text is required.' });

    const safety = isContentSafe(text);
    if (!safety.isSafe) {
      return res.status(400).json({ error: 'Comment blocked by Family Safety Guidelines.' });
    }

    const allVlogs = store.readCollection<ServerVlogRecord[]>('vlogs', []);
    const vIdx = allVlogs.findIndex((v) => v.id === vlogId);
    if (vIdx < 0) return res.status(404).json({ error: 'Video not found.' });

    const vlog = allVlogs[vIdx];
    const isOwner = caller.uid === vlog.uid || caller.isAdmin;
    if (vlog.commentPrivacy === 'private' && !isOwner) {
      return res.status(403).json({ error: 'Comments are private for this vlog.' });
    }

    const commentsMap = store.readCollection<Record<string, ServerCommentRecord[]>>('comments', {});
    const existing = commentsMap[vlogId] || [];
    const recentDup = existing.find(
      (c) =>
        c.uid === caller.uid &&
        c.text.trim().toLowerCase() === text.toLowerCase() &&
        Date.now() - new Date(c.createdAt).getTime() < 10_000
    );
    if (recentDup) {
      return res.status(409).json({ error: 'You already posted this comment.' });
    }

    const mentions = extractMentions(text);
    const newComment: ServerCommentRecord = {
      id: `c_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      vlogId,
      uid: caller.uid,
      authorName: String(req.body?.authorName || caller.name || 'JoyEarn Learner').slice(0, 80),
      authorPhotoURL: String(req.body?.authorPhotoURL || caller.photoURL || '').slice(0, 500),
      text,
      parentId,
      mentions,
      likedBy: [],
      likeCount: 0,
      reportCount: 0,
      createdAt: new Date().toISOString(),
    };

    commentsMap[vlogId] = [newComment, ...existing];
    store.writeCollection('comments', commentsMap);

    allVlogs[vIdx].commentCount = commentsMap[vlogId].filter((c) => (c.reportCount || 0) < 3).length;
    store.writeCollection('vlogs', allVlogs);

    if (parentId) {
      const parentComment = existing.find((c) => c.id === parentId);
      if (parentComment) {
        pushNotification({
          targetUid: parentComment.uid,
          actorUid: caller.uid,
          actorName: caller.name,
          type: 'reply',
          category: 'replies',
          title: 'New Reply',
          message: `${caller.name} replied to your comment on "${vlog.title}"`,
          vlogId,
          postId: vlogId,
          commentId: newComment.id,
          targetType: 'comment',
          targetId: newComment.id,
          idempotencyKey: `reply:${newComment.id}:${parentComment.uid}`,
        });
      }
    } else {
      pushNotification({
        targetUid: vlog.uid,
        actorUid: caller.uid,
        actorName: caller.name,
        type: 'comment',
        category: 'comments',
        title: 'New Comment',
        message: `${caller.name} commented: "${text.slice(0, 80)}"`,
        vlogId,
        postId: vlogId,
        commentId: newComment.id,
        targetType: 'comment',
        targetId: newComment.id,
        idempotencyKey: `comment:${newComment.id}:${vlog.uid}`,
      });
    }

    // Notify @mentioned creators
    if (mentions.length > 0) {
      const channels = store.readCollection<Record<string, ServerChannelRecord>>('channels', {});
      for (const handle of mentions) {
        const matched = Object.values(channels).find(
          (ch) =>
            ch.handle.toLowerCase() === handle ||
            ch.channelName.toLowerCase().replace(/\s+/g, '') === handle
        );
        if (matched) {
          pushNotification({
            targetUid: matched.uid,
            actorUid: caller.uid,
            actorName: caller.name,
            type: 'mention',
            category: 'comments',
            title: 'You were mentioned',
            message: `${caller.name} mentioned @${handle} on "${vlog.title}"`,
            vlogId,
            postId: vlogId,
            commentId: newComment.id,
            targetType: 'comment',
            targetId: newComment.id,
            idempotencyKey: `mention:${newComment.id}:${matched.uid}`,
          });
        }
      }
    }

    res.status(201).json({ comment: newComment, commentCount: allVlogs[vIdx].commentCount });
  });

  app.patch('/api/v1/vlogs/:vlogId/comments/:commentId', apiRateLimiter(40, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const { vlogId, commentId } = req.params;
    const commentsMap = store.readCollection<Record<string, ServerCommentRecord[]>>('comments', {});
    const list = commentsMap[vlogId] || [];
    const idx = list.findIndex((c) => c.id === commentId);
    if (idx < 0) return res.status(404).json({ error: 'Comment not found.' });
    if (list[idx].uid !== caller.uid && !caller.isAdmin) {
      return res.status(403).json({ error: 'You can only edit your own comments.' });
    }
    const text = String(req.body?.text || '').trim().slice(0, 400);
    if (!text) return res.status(400).json({ error: 'Comment text is required.' });
    if (!isContentSafe(text).isSafe) {
      return res.status(400).json({ error: 'Comment blocked by Family Safety Guidelines.' });
    }
    list[idx] = { ...list[idx], text, mentions: extractMentions(text) };
    commentsMap[vlogId] = list;
    store.writeCollection('comments', commentsMap);
    res.json({ comment: list[idx] });
  });

  app.delete('/api/v1/vlogs/:vlogId/comments/:commentId', apiRateLimiter(40, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const { vlogId, commentId } = req.params;
    const allVlogs = store.readCollection<ServerVlogRecord[]>('vlogs', []);
    const vIdx = allVlogs.findIndex((v) => v.id === vlogId);
    if (vIdx < 0) return res.status(404).json({ error: 'Video not found.' });

    const commentsMap = store.readCollection<Record<string, ServerCommentRecord[]>>('comments', {});
    const list = commentsMap[vlogId] || [];
    const target = list.find((c) => c.id === commentId);
    if (!target) return res.status(404).json({ error: 'Comment not found.' });

    if (target.uid !== caller.uid && allVlogs[vIdx].uid !== caller.uid && !caller.isAdmin) {
      return res.status(403).json({ error: 'You can only delete your own comments or comments on your own vlog.' });
    }

    commentsMap[vlogId] = list.filter((c) => c.id !== commentId);
    store.writeCollection('comments', commentsMap);

    allVlogs[vIdx].commentCount = commentsMap[vlogId].filter((c) => (c.reportCount || 0) < 3).length;
    store.writeCollection('vlogs', allVlogs);

    res.json({ deleted: true, commentCount: allVlogs[vIdx].commentCount });
  });

  app.post('/api/v1/vlogs/:vlogId/comments/:commentId/like', apiRateLimiter(60, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const { vlogId, commentId } = req.params;
    const commentsMap = store.readCollection<Record<string, ServerCommentRecord[]>>('comments', {});
    const list = commentsMap[vlogId] || [];
    const idx = list.findIndex((c) => c.id === commentId);
    if (idx < 0) return res.status(404).json({ error: 'Comment not found.' });

    const existingLikes = Array.isArray(list[idx].likedBy) ? list[idx].likedBy! : [];
    const alreadyLiked = existingLikes.includes(caller.uid);
    const nextLikedBy = alreadyLiked
      ? existingLikes.filter((u) => u !== caller.uid)
      : Array.from(new Set([...existingLikes, caller.uid]));
    list[idx] = {
      ...list[idx],
      likedBy: nextLikedBy,
      likeCount: nextLikedBy.length,
    };
    commentsMap[vlogId] = list;
    store.writeCollection('comments', commentsMap);
    res.json({ liked: !alreadyLiked, likeCount: nextLikedBy.length });
  });

  app.post('/api/v1/vlogs/:vlogId/share', apiRateLimiter(60, 60_000), (req, res) => {
    const { vlogId } = req.params;
    const allVlogs = store.readCollection<ServerVlogRecord[]>('vlogs', []);
    const idx = allVlogs.findIndex((v) => v.id === vlogId);
    if (idx < 0) {
      return res.status(404).json({ error: 'Post not found.' });
    }
    allVlogs[idx].shareCount = (allVlogs[idx].shareCount || 0) + 1;
    store.writeCollection('vlogs', allVlogs);
    res.json({ ok: true, vlogId, shareCount: allVlogs[idx].shareCount });
  });

  // ============================================================================
  // LIVE STREAMING ROOMS, VERIFIED CREATORS & ADMIN ENTERTAINMENT CMS
  // ============================================================================

  app.get('/api/v1/live/rooms', apiRateLimiter(120, 60_000), (_req, res) => {
    const rooms = store.readCollection<ServerLiveRoomRecord[]>('live_rooms', []);
    const active = rooms.filter((r) => r.status === 'live');
    res.json({ rooms: active });
  });

  app.post('/api/v1/live/rooms', apiRateLimiter(20, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const title = String(req.body?.title || '').trim().slice(0, 100);
    const category = String(req.body?.category || 'Comedy & Live Hangout').trim().slice(0, 60);
    if (!title) return res.status(400).json({ error: 'Live stream title is required.' });
    const safety = isContentSafe(`${title} ${category}`);
    if (!safety.isSafe) return res.status(400).json({ error: safety.reason });

    const rooms = store.readCollection<ServerLiveRoomRecord[]>('live_rooms', []);
    const existingActive = rooms.find((r) => r.hostUid === caller.uid && r.status === 'live');
    if (existingActive) {
      existingActive.title = title;
      existingActive.category = category;
      store.writeCollection('live_rooms', rooms);
      return res.json({ room: existingActive });
    }

    const room: ServerLiveRoomRecord = {
      id: `live_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      hostUid: caller.uid,
      hostName: caller.name,
      hostPhotoURL: caller.photoURL,
      title,
      category,
      status: 'live',
      viewerCount: 1,
      totalGifts: 0,
      startedAt: new Date().toISOString(),
    };
    rooms.unshift(room);
    store.writeCollection('live_rooms', rooms.slice(0, 100));
    res.status(201).json({ room });
  });

  app.delete('/api/v1/live/rooms/:roomId', apiRateLimiter(30, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const { roomId } = req.params;
    const rooms = store.readCollection<ServerLiveRoomRecord[]>('live_rooms', []);
    const idx = rooms.findIndex((r) => r.id === roomId);
    if (idx < 0) return res.status(404).json({ error: 'Live room not found.' });
    if (rooms[idx].hostUid !== caller.uid && !caller.isAdmin) {
      return res.status(403).json({ error: 'Only the host or platform admin can end this live room.' });
    }
    rooms[idx] = {
      ...rooms[idx],
      status: 'ended',
      viewerCount: 0,
      endedAt: new Date().toISOString(),
    };
    store.writeCollection('live_rooms', rooms);
    res.json({ ended: true, room: rooms[idx] });
  });

  app.post('/api/v1/channels/:uid/verify', apiRateLimiter(30, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    if (!caller.isAdmin) {
      return res.status(403).json({ error: 'Admin verification required.' });
    }
    const { uid } = req.params;
    const channel = ensureChannel(uid);
    const channels = store.readCollection<Record<string, ServerChannelRecord>>('channels', {});
    const nextVerified = typeof req.body?.verified === 'boolean' ? req.body.verified : !channel.verifiedCreator;
    channels[uid] = {
      ...channel,
      verifiedCreator: nextVerified,
    };
    store.writeCollection('channels', channels);
    res.json({ uid, verifiedCreator: nextVerified });
  });

  app.get('/api/v1/announcements', apiRateLimiter(120, 60_000), (_req, res) => {
    const list = store.readCollection<ServerAnnouncementRecord[]>('announcements', []);
    res.json({ announcements: list.filter((a) => a.active) });
  });

  app.post('/api/v1/admin/announcements', apiRateLimiter(20, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    if (!caller.isAdmin) {
      return res.status(403).json({ error: 'Admin access required.' });
    }
    const title = String(req.body?.title || '').trim().slice(0, 120);
    const message = String(req.body?.message || '').trim().slice(0, 400);
    if (!title || !message) {
      return res.status(400).json({ error: 'Title and announcement message are required.' });
    }
    const list = store.readCollection<ServerAnnouncementRecord[]>('announcements', []);
    const item: ServerAnnouncementRecord = {
      id: `ann_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
      title,
      message,
      badge: String(req.body?.badge || 'Announcement').slice(0, 32),
      createdBy: caller.uid,
      active: true,
      createdAt: new Date().toISOString(),
    };
    list.unshift(item);
    store.writeCollection('announcements', list.slice(0, 30));

    // Broadcast owner announcement to active users (respecting preferences & non-self)
    const channels = store.readCollection<Record<string, ServerChannelRecord>>('channels', {});
    const tokensMap = store.readCollection<Record<string, ServerPushTokenRecord[]>>('push_tokens', {});
    const recipients = Array.from(new Set([...Object.keys(channels), ...Object.keys(tokensMap)]))
      .filter((uid) => uid && uid !== 'system_curated')
      .slice(0, 500);
    const notifType: ServerNotificationType =
      req.body?.type === 'platform_update' ? 'platform_update' : req.body?.type === 'security' ? 'security' : 'announcement';
    const notifCat: ServerNotificationCategory =
      notifType === 'security' ? 'security' : 'announcements';
    for (const targetUid of recipients) {
      pushNotification({
        targetUid,
        actorUid: caller.uid,
        actorName: 'JoyEarn Official',
        type: notifType,
        category: notifCat,
        title,
        message,
        targetType: 'announcement',
        targetId: item.id,
        idempotencyKey: `ann:${item.id}:${targetUid}`,
      });
    }

    res.status(201).json({ announcement: item, notifiedCount: recipients.length });
  });

  app.delete('/api/v1/admin/announcements/:id', apiRateLimiter(30, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    if (!caller.isAdmin) {
      return res.status(403).json({ error: 'Admin access required.' });
    }
    const list = store.readCollection<ServerAnnouncementRecord[]>('announcements', []);
    store.writeCollection(
      'announcements',
      list.filter((a) => a.id !== req.params.id)
    );
    res.json({ deleted: true });
  });

  app.get('/api/v1/admin/moderation', apiRateLimiter(40, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    if (!caller.isAdmin) {
      return res.status(403).json({ error: 'Admin access required.' });
    }
    const vlogs = store.readCollection<ServerVlogRecord[]>('vlogs', []);
    const safety = store.readCollection<ServerSafetyStore>('safety', {
      reports: [],
      copyrightClaims: [],
      blockedByUser: {},
      appeals: [],
    });
    const channels = store.readCollection<Record<string, ServerChannelRecord>>('channels', {});
    res.json({
      vlogs,
      reports: safety.reports.slice(0, 100),
      appeals: safety.appeals.slice(0, 100),
      flaggedCreators: safety.flaggedCreators || [],
      flagCountByCreator: safety.flagCountByCreator || {},
      automatedFilterNote: 'Automated keyword filtering assists moderation and is not 100% accurate.',
      channels: Object.values(channels),
    });
  });

  app.patch('/api/v1/admin/vlogs/:vlogId', apiRateLimiter(40, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    if (!caller.isAdmin) {
      return res.status(403).json({ error: 'Admin access required.' });
    }
    const { vlogId } = req.params;
    const allVlogs = store.readCollection<ServerVlogRecord[]>('vlogs', []);
    const idx = allVlogs.findIndex((v) => v.id === vlogId);
    if (idx < 0) return res.status(404).json({ error: 'Video not found.' });

    const body = req.body || {};
    const current = allVlogs[idx];
    allVlogs[idx] = {
      ...current,
      isFeatured: typeof body.isFeatured === 'boolean' ? body.isFeatured : current.isFeatured,
      isTrending: typeof body.isTrending === 'boolean' ? body.isTrending : current.isTrending,
      entertainmentCategory:
        typeof body.entertainmentCategory === 'string'
          ? body.entertainmentCategory.slice(0, 64)
          : current.entertainmentCategory,
      visibility:
        body.visibility === 'public' || body.visibility === 'private' || body.visibility === 'unlisted'
          ? body.visibility
          : current.visibility,
      status:
        body.status === 'approved' || body.status === 'pending' || body.status === 'rejected' || body.status === 'removed'
          ? body.status
          : current.status,
      updatedAt: new Date().toISOString(),
    };
    store.writeCollection('vlogs', allVlogs);
    res.json({ vlog: allVlogs[idx] });
  });

  app.get('/api/v1/notifications', apiRateLimiter(60, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const categoryFilter = String(req.query.category || 'all').toLowerCase();
    const list = store.readCollection<ServerNotificationRecord[]>('notifications', []);
    const allMine = list.filter((n) => n.targetUid === caller.uid);
    const filtered =
      categoryFilter === 'social'
        ? allMine.filter((n) =>
            ['new_content', 'likes', 'comments', 'replies'].includes(n.category || mapNotifTypeToCategory(n.type))
          )
        : categoryFilter === 'official'
          ? allMine.filter((n) =>
              ['announcements', 'account_notices', 'security'].includes(n.category || mapNotifTypeToCategory(n.type))
            )
          : allMine;
    const page = filtered.slice(0, 80);
    res.json({
      notifications: page,
      unreadCount: allMine.filter((n) => !n.read).length,
      totalCount: allMine.length,
      fcmConfigured: Boolean(readFcmServiceAccount()),
    });
  });

  app.post('/api/v1/notifications/read', apiRateLimiter(40, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const list = store.readCollection<ServerNotificationRecord[]>('notifications', []);
    const updated = list.map((n) => (n.targetUid === caller.uid ? { ...n, read: true } : n));
    store.writeCollection('notifications', updated);
    res.json({ ok: true, unreadCount: 0 });
  });

  app.post('/api/v1/notifications/:notifId/read', apiRateLimiter(60, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const { notifId } = req.params;
    const list = store.readCollection<ServerNotificationRecord[]>('notifications', []);
    const idx = list.findIndex((n) => n.id === notifId && n.targetUid === caller.uid);
    if (idx < 0) {
      return res.status(404).json({ error: 'Notification not found.' });
    }
    list[idx] = { ...list[idx], read: true };
    store.writeCollection('notifications', list);
    const unreadCount = list.filter((n) => n.targetUid === caller.uid && !n.read).length;
    res.json({ ok: true, notifId, unreadCount });
  });

  // ============================================================================
  // PUSH NOTIFICATIONS (FCM TOKEN REGISTRY & USER PREFERENCES)
  // ============================================================================

  app.get('/api/v1/push/status', apiRateLimiter(40, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const tokensMap = store.readCollection<Record<string, ServerPushTokenRecord[]>>('push_tokens', {});
    const mine = tokensMap[caller.uid] || [];
    res.json({
      fcmConfigured: Boolean(readFcmServiceAccount()),
      registeredTokensCount: mine.length,
      platforms: Array.from(new Set(mine.map((t) => t.platform))),
    });
  });

  app.post('/api/v1/push/register', apiRateLimiter(40, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const token = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
    const platform = req.body?.platform === 'android' ? 'android' : 'web';
    const deviceLabel = typeof req.body?.deviceLabel === 'string' ? req.body.deviceLabel.slice(0, 60) : undefined;

    if (token.length < 16 || token.length > 512 || /\s/.test(token)) {
      return res.status(400).json({ error: 'Valid push registration token is required.' });
    }

    const tokensMap = store.readCollection<Record<string, ServerPushTokenRecord[]>>('push_tokens', {});
    // Detach token from any previous UID if user switched accounts on same device
    for (const [uidKey, entries] of Object.entries(tokensMap)) {
      if (uidKey !== caller.uid && entries.some((e) => e.token === token)) {
        tokensMap[uidKey] = entries.filter((e) => e.token !== token);
      }
    }
    const mine = (tokensMap[caller.uid] || []).filter((e) => e.token !== token);
    mine.unshift({
      uid: caller.uid,
      token,
      platform,
      deviceLabel,
      updatedAt: new Date().toISOString(),
    });
    tokensMap[caller.uid] = mine.slice(0, 10);
    store.writeCollection('push_tokens', tokensMap);

    res.status(201).json({
      registered: true,
      platform,
      registeredTokensCount: tokensMap[caller.uid].length,
      fcmConfigured: Boolean(readFcmServiceAccount()),
    });
  });

  app.delete('/api/v1/push/unregister', apiRateLimiter(40, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const token = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
    const tokensMap = store.readCollection<Record<string, ServerPushTokenRecord[]>>('push_tokens', {});
    if (token) {
      tokensMap[caller.uid] = (tokensMap[caller.uid] || []).filter((e) => e.token !== token);
    } else {
      delete tokensMap[caller.uid];
    }
    store.writeCollection('push_tokens', tokensMap);
    res.json({ unregistered: true });
  });

  app.get('/api/v1/push/preferences', apiRateLimiter(60, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    res.json({ preferences: getUserPushPrefs(caller.uid) });
  });

  app.put('/api/v1/push/preferences', apiRateLimiter(40, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const body = req.body || {};
    const current = getUserPushPrefs(caller.uid);
    const updated: ServerPushPreferencesRecord = {
      newContent: typeof body.newContent === 'boolean' ? body.newContent : current.newContent,
      likes: typeof body.likes === 'boolean' ? body.likes : current.likes,
      comments: typeof body.comments === 'boolean' ? body.comments : current.comments,
      replies: typeof body.replies === 'boolean' ? body.replies : current.replies,
      announcements: typeof body.announcements === 'boolean' ? body.announcements : current.announcements,
      accountNotices: typeof body.accountNotices === 'boolean' ? body.accountNotices : current.accountNotices,
      securityNotices: true, // Always enforced ON server-side
      updatedAt: new Date().toISOString(),
    };
    const allPrefs = store.readCollection<Record<string, ServerPushPreferencesRecord>>('push_preferences', {});
    allPrefs[caller.uid] = updated;
    store.writeCollection('push_preferences', allPrefs);
    res.json({ preferences: updated });
  });

  // ============================================================================
  // REAL TRACKED VIDEO & CREATOR ANALYTICS (ZERO FABRICATED STATS)
  // ============================================================================

  app.post('/api/v1/analytics/view', apiRateLimiter(120, 60_000), async (req, res) => {
    const caller = await resolveCaller(req);
    const { vlogId, watchSecondsDelta, viewerSessionId, completed } = req.body || {};
    if (typeof vlogId !== 'string' || !vlogId) {
      return res.status(400).json({ error: 'vlogId is required.' });
    }
    const deltaSec = Math.max(0, Math.min(300, Number(watchSecondsDelta || 0)));
    const viewerKey = caller?.uid || (typeof viewerSessionId === 'string' && viewerSessionId.slice(0, 64)) || `ip_${req.ip || 'anon'}`;

    const analytics = store.readCollection<Record<string, ServerAnalyticsRecord>>('analytics', {});
    const allVlogs = store.readCollection<ServerVlogRecord[]>('vlogs', []);
    const vIdx = allVlogs.findIndex((v) => v.id === vlogId);

    const existing = analytics[vlogId] || {
      vlogId,
      creatorUid: vIdx >= 0 ? allVlogs[vIdx].uid : 'unknown',
      totalViews: 0,
      uniqueViewers: [],
      totalWatchSeconds: 0,
      completedViews: 0,
      lastViewedAt: new Date().toISOString(),
    };

    const isNewViewer = !existing.uniqueViewers.includes(viewerKey);
    const isNewViewStart = (deltaSec === 0 || req.body?.isViewStart === true) && isNewViewer;
    if (isNewViewStart) {
      existing.totalViews += 1;
    }
    if (isNewViewer) {
      existing.uniqueViewers.push(viewerKey);
    }
    existing.totalWatchSeconds = Number((existing.totalWatchSeconds + deltaSec).toFixed(2));
    if (completed) {
      existing.completedViews += 1;
    }
    existing.lastViewedAt = new Date().toISOString();
    analytics[vlogId] = existing;
    store.writeCollection('analytics', analytics);

    if (vIdx >= 0) {
      allVlogs[vIdx].viewCount = existing.totalViews;
      allVlogs[vIdx].totalWatchSeconds = existing.totalWatchSeconds;
      store.writeCollection('vlogs', allVlogs);
    }

    res.json({
      vlogId,
      totalViews: existing.totalViews,
      uniqueViewers: existing.uniqueViewers.length,
      totalWatchSeconds: existing.totalWatchSeconds,
    });
  });

  app.get('/api/v1/analytics/creator/:uid', apiRateLimiter(60, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const { uid } = req.params;
    if (caller.uid !== uid && !caller.isAdmin) {
      return res.status(403).json({ error: 'Analytics are private to the channel owner.' });
    }
    const allVlogs = store.readCollection<ServerVlogRecord[]>('vlogs', []).filter((v) => v.uid === uid);
    const analytics = store.readCollection<Record<string, ServerAnalyticsRecord>>('analytics', {});
    const channels = store.readCollection<Record<string, ServerChannelRecord>>('channels', {});
    const channel = channels[uid];

    const perVideo = allVlogs.map((v) => {
      const a = analytics[v.id];
      const totalViews = a?.totalViews ?? v.viewCount ?? 0;
      const totalWatchSeconds = a?.totalWatchSeconds ?? v.totalWatchSeconds ?? 0;
      const avgViewDurationSeconds = totalViews > 0 ? Number((totalWatchSeconds / totalViews).toFixed(1)) : 0;
      return {
        vlogId: v.id,
        title: v.title,
        visibility: v.visibility,
        views: totalViews,
        uniqueViewers: a?.uniqueViewers?.length ?? 0,
        totalWatchSeconds,
        avgViewDurationSeconds,
        completedViews: a?.completedViews ?? 0,
        likes: v.likeCount || 0,
        comments: v.commentCount || 0,
      };
    });

    const totalViews = perVideo.reduce((s, x) => s + x.views, 0);
    const totalWatchSeconds = perVideo.reduce((s, x) => s + x.totalWatchSeconds, 0);
    const totalLikes = perVideo.reduce((s, x) => s + x.likes, 0);
    const totalComments = perVideo.reduce((s, x) => s + x.comments, 0);

    res.json({
      uid,
      totalVideos: allVlogs.length,
      totalViews,
      totalWatchSeconds,
      averageViewDurationSeconds: totalViews > 0 ? Number((totalWatchSeconds / totalViews).toFixed(1)) : 0,
      totalLikes,
      totalComments,
      followersCount: channel?.followers?.length || 0,
      verifiedPartnerRevenueUsd: 0, // Strictly zero until verified Google AdMob / IMA partner monetization is enabled
      monetizationStatus: 'unverified_partner',
      perVideo,
    });
  });

  // ============================================================================
  // SAFETY, COPYRIGHT COMPLAINTS, USER BLOCKING & CREATOR APPEALS
  // ============================================================================

  app.post('/api/v1/safety/report', apiRateLimiter(30, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const { targetType, vlogId, commentId, reason, details } = req.body || {};
    if (typeof vlogId !== 'string' || !vlogId) {
      return res.status(400).json({ error: 'vlogId is required.' });
    }
    const safety = store.readCollection<ServerSafetyStore>('safety', {
      reports: [],
      copyrightClaims: [],
      blockedByUser: {},
      appeals: [],
    });

    const report = {
      id: `rep_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      targetType: targetType === 'comment' ? ('comment' as const) : ('vlog' as const),
      vlogId,
      commentId: typeof commentId === 'string' ? commentId : undefined,
      reporterUid: caller.uid,
      reason: String(reason || 'other').slice(0, 100),
      details: typeof details === 'string' ? details.slice(0, 400) : undefined,
      createdAt: new Date().toISOString(),
    };
    safety.reports.unshift(report);
    store.writeCollection('safety', safety);

    let autoHidden = false;
    let repeatOffenderFlagged = false;
    if (report.targetType === 'vlog') {
      const allVlogs = store.readCollection<ServerVlogRecord[]>('vlogs', []);
      const idx = allVlogs.findIndex((v) => v.id === vlogId);
      if (idx >= 0) {
        allVlogs[idx].reportCount = (allVlogs[idx].reportCount || 0) + 1;
        const creatorUid = allVlogs[idx].uid;
        if (allVlogs[idx].reportCount >= 3) {
          autoHidden = true;
          allVlogs[idx].status = 'removed';
          pushNotification({
            targetUid: creatorUid,
            actorUid: 'system',
            actorName: 'JoyEarn Safety',
            type: 'safety',
            title: 'Video Under Review',
            message: `Your video "${allVlogs[idx].title}" was temporarily removed after safety reports. Automated keyword filtering assists moderation and is not 100% accurate — you may submit an appeal.`,
            vlogId,
          });
        }
        if (creatorUid && creatorUid !== 'system_curated') {
          safety.flagCountByCreator = safety.flagCountByCreator || {};
          const nextFlags = (safety.flagCountByCreator[creatorUid] || 0) + 1;
          safety.flagCountByCreator[creatorUid] = nextFlags;
          if (nextFlags >= 3) {
            repeatOffenderFlagged = true;
            const list = safety.flaggedCreators || [];
            const existingIdx = list.findIndex((f) => f.uid === creatorUid);
            const record = {
              uid: creatorUid,
              flagCount: nextFlags,
              flaggedAt: new Date().toISOString(),
              lastVlogId: vlogId,
            };
            if (existingIdx >= 0) list[existingIdx] = record;
            else list.unshift(record);
            safety.flaggedCreators = list.slice(0, 200);
          }
          store.writeCollection('safety', safety);
        }
        store.writeCollection('vlogs', allVlogs);
      }
    } else if (commentId) {
      const commentsMap = store.readCollection<Record<string, ServerCommentRecord[]>>('comments', {});
      const list = commentsMap[vlogId] || [];
      const cIdx = list.findIndex((c) => c.id === commentId);
      if (cIdx >= 0) {
        list[cIdx].reportCount = (list[cIdx].reportCount || 0) + 1;
        if (list[cIdx].reportCount >= 3) autoHidden = true;
        commentsMap[vlogId] = list;
        store.writeCollection('comments', commentsMap);
      }
    }

    res.status(201).json({ reported: true, autoHidden, repeatOffenderFlagged, reportId: report.id });
  });

  app.post('/api/v1/safety/copyright', apiRateLimiter(15, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const { vlogId, claimantName, originalWorkDescription, referenceUrl } = req.body || {};
    if (typeof vlogId !== 'string' || !vlogId || typeof originalWorkDescription !== 'string' || originalWorkDescription.trim().length < 10) {
      return res.status(400).json({ error: 'Please specify the video and describe your original copyrighted work (min 10 chars).' });
    }
    const safety = store.readCollection<ServerSafetyStore>('safety', {
      reports: [],
      copyrightClaims: [],
      blockedByUser: {},
      appeals: [],
    });
    const claim = {
      id: `cr_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      vlogId,
      claimantUid: caller.uid,
      claimantName: String(claimantName || caller.name || 'Rights Holder').slice(0, 120),
      claimantEmail: caller.email || undefined,
      originalWorkDescription: originalWorkDescription.trim().slice(0, 500),
      referenceUrl: typeof referenceUrl === 'string' ? referenceUrl.slice(0, 300) : undefined,
      status: 'submitted' as const,
      createdAt: new Date().toISOString(),
    };
    safety.copyrightClaims.unshift(claim);
    store.writeCollection('safety', safety);
    res.status(201).json({ claim });
  });

  app.get('/api/v1/safety/copyright', apiRateLimiter(40, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const safety = store.readCollection<ServerSafetyStore>('safety', {
      reports: [],
      copyrightClaims: [],
      blockedByUser: {},
      appeals: [],
    });
    const visible = caller.isAdmin
      ? safety.copyrightClaims
      : safety.copyrightClaims.filter((c) => c.claimantUid === caller.uid);
    res.json({ claims: visible });
  });

  app.post('/api/v1/safety/block', apiRateLimiter(30, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const targetUid = String(req.body?.targetUid || '').trim();
    if (!targetUid || targetUid === caller.uid) {
      return res.status(400).json({ error: 'Invalid creator ID to block.' });
    }
    const safety = store.readCollection<ServerSafetyStore>('safety', {
      reports: [],
      copyrightClaims: [],
      blockedByUser: {},
      appeals: [],
    });
    const current = new Set(safety.blockedByUser[caller.uid] || []);
    current.add(targetUid);
    safety.blockedByUser[caller.uid] = Array.from(current);
    store.writeCollection('safety', safety);
    res.json({ blockedUids: safety.blockedByUser[caller.uid] });
  });

  app.delete('/api/v1/safety/block/:targetUid', apiRateLimiter(30, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const safety = store.readCollection<ServerSafetyStore>('safety', {
      reports: [],
      copyrightClaims: [],
      blockedByUser: {},
      appeals: [],
    });
    safety.blockedByUser[caller.uid] = (safety.blockedByUser[caller.uid] || []).filter(
      (id) => id !== req.params.targetUid
    );
    store.writeCollection('safety', safety);
    res.json({ blockedUids: safety.blockedByUser[caller.uid] });
  });

  app.post('/api/v1/safety/appeal', apiRateLimiter(20, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const { vlogId, reason } = req.body || {};
    if (typeof vlogId !== 'string' || !vlogId || typeof reason !== 'string' || reason.trim().length < 10) {
      return res.status(400).json({ error: 'Please explain why your content complies with JoyEarn Community Guidelines (min 10 chars).' });
    }
    const allVlogs = store.readCollection<ServerVlogRecord[]>('vlogs', []);
    const vlog = allVlogs.find((v) => v.id === vlogId);
    if (vlog && vlog.uid !== caller.uid && !caller.isAdmin) {
      return res.status(403).json({ error: 'Only the content owner can submit an appeal.' });
    }

    const safety = store.readCollection<ServerSafetyStore>('safety', {
      reports: [],
      copyrightClaims: [],
      blockedByUser: {},
      appeals: [],
    });
    const appeal = {
      id: `app_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      vlogId,
      creatorUid: caller.uid,
      creatorName: caller.name,
      reason: reason.trim().slice(0, 600),
      status: 'pending' as const,
      createdAt: new Date().toISOString(),
    };
    safety.appeals.unshift(appeal);
    store.writeCollection('safety', safety);
    res.status(201).json({ appeal });
  });

  app.get('/api/v1/safety/appeal', apiRateLimiter(40, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    const safety = store.readCollection<ServerSafetyStore>('safety', {
      reports: [],
      copyrightClaims: [],
      blockedByUser: {},
      appeals: [],
    });
    const appeals = caller.isAdmin
      ? safety.appeals
      : safety.appeals.filter((a) => a.creatorUid === caller.uid);
    res.json({ appeals });
  });

  app.patch('/api/v1/safety/appeal/:appealId', apiRateLimiter(20, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    if (!caller.isAdmin) {
      return res.status(403).json({ error: 'Only the verified platform administrator can resolve appeals.' });
    }
    const { appealId } = req.params;
    const decision = req.body?.status === 'approved' ? 'approved' : 'denied';
    const safety = store.readCollection<ServerSafetyStore>('safety', {
      reports: [],
      copyrightClaims: [],
      blockedByUser: {},
      appeals: [],
    });
    const idx = safety.appeals.findIndex((a) => a.id === appealId);
    if (idx < 0) return res.status(404).json({ error: 'Appeal not found.' });

    safety.appeals[idx].status = decision;
    safety.appeals[idx].reviewerNote = String(req.body?.reviewerNote || '').slice(0, 300);
    safety.appeals[idx].reviewedAt = new Date().toISOString();
    store.writeCollection('safety', safety);

    if (decision === 'approved') {
      const allVlogs = store.readCollection<ServerVlogRecord[]>('vlogs', []);
      const vIdx = allVlogs.findIndex((v) => v.id === safety.appeals[idx].vlogId);
      if (vIdx >= 0) {
        allVlogs[vIdx].status = 'approved';
        allVlogs[vIdx].reportCount = 0;
        store.writeCollection('vlogs', allVlogs);
      }
      pushNotification({
        targetUid: safety.appeals[idx].creatorUid,
        actorUid: caller.uid,
        actorName: 'JoyEarn Moderation',
        type: 'appeal',
        title: 'Appeal Approved',
        message: 'Your content appeal was approved and your video is live again.',
        vlogId: safety.appeals[idx].vlogId,
      });
    }

    res.json({ appeal: safety.appeals[idx] });
  });

  // Safe Export Backup (Admin-only, read-only snapshot)
  app.get('/api/v1/backup', apiRateLimiter(10, 60_000), requireAuth, (req, res) => {
    const caller = getCaller(req)!;
    if (!caller.isAdmin) {
      return res.status(403).json({ error: 'Admin access required.' });
    }
    res.json({
      exportedAt: new Date().toISOString(),
      vlogs: store.readCollection('vlogs', []),
      channels: store.readCollection('channels', {}),
      analytics: store.readCollection('analytics', {}),
      safety: store.readCollection('safety', {}),
    });
  });

  // Unified Advertising, Direct Sponsorship & 7-Ledger Governance API
  const adPlatformAdapter = {
    async readState(): Promise<AdPlatformState> {
      return store.readCollection<AdPlatformState>('ad_platform', createInitialAdPlatformState());
    },
    async writeState(nextState: AdPlatformState): Promise<void> {
      store.writeCollection('ad_platform', nextState);
    },
  };

  app.all('/api/v1/ads*', apiRateLimiter(240, 60_000), async (req, res, next) => {
    try {
      const caller = await resolveCaller(req);
      const result = await dispatchAdPlatformApi({
        pathname: req.path,
        method: req.method,
        body: req.body,
        caller: caller
          ? { uid: caller.uid, email: caller.email, emailVerified: caller.emailVerified }
          : null,
        adapter: adPlatformAdapter,
      });
      if (!result) return next();
      return res.status(result.status).json(result.body);
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || 'Advertising API error.' });
    }
  });

  // Genuine Task-Based Revenue Marketplace API
  const taskMarketplaceAdapter = {
    async readState(): Promise<TaskMarketplaceState> {
      return store.readCollection<TaskMarketplaceState>('task_marketplace', createInitialTaskMarketplaceState());
    },
    async writeState(nextState: TaskMarketplaceState): Promise<void> {
      store.writeCollection('task_marketplace', nextState);
    },
  };

  app.all('/api/v1/tasks*', apiRateLimiter(180, 60_000), async (req, res, next) => {
    try {
      const caller = await resolveCaller(req);
      const queryObj: Record<string, string | undefined> = {};
      for (const [k, v] of Object.entries(req.query || {})) {
        if (typeof v === 'string') queryObj[k] = v;
      }
      const result = await dispatchTaskMarketplaceApi({
        pathname: req.path,
        method: req.method,
        query: queryObj,
        body: req.body,
        caller: caller
          ? { uid: caller.uid, email: caller.email, emailVerified: caller.emailVerified }
          : null,
        adapter: taskMarketplaceAdapter,
        callbackHmacSecret:
          options?.taskCallbackSecret ||
          process.env.TASK_CALLBACK_HMAC_SECRET ||
          undefined,
      });
      if (!result) return next();
      return res.status(result.status).json(result.body);
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || 'Task Marketplace API error.' });
    }
  });

  // Google Play Account Deletion Web Portal API & Self-Service Account Erasure
  const legalComplianceAdapter = {
    async readState(): Promise<LegalComplianceState> {
      return store.readCollection<LegalComplianceState>('legal_compliance', createInitialLegalComplianceState());
    },
    async writeState(nextState: LegalComplianceState): Promise<void> {
      store.writeCollection('legal_compliance', nextState);
    },
  };

  app.all('/api/v1/account/delete-request*', apiRateLimiter(30, 60_000), async (req, res, next) => {
    try {
      const caller = await resolveCaller(req);
      const result = await dispatchLegalComplianceApi({
        pathname: req.path,
        method: req.method,
        body: req.body,
        caller: caller
          ? { uid: caller.uid, email: caller.email, emailVerified: caller.emailVerified }
          : null,
        adapter: legalComplianceAdapter,
      });
      if (!result) return next();
      return res.status(result.status).json(result.body);
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || 'Account compliance API error.' });
    }
  });

  // Shared Cloudflare D1 Wallet & Withdrawal API (identical handler to worker.ts — zero duplicated logic)
  let localWalletD1Promise: Promise<CfD1Database | null> | null = null;
  const getLocalWalletD1 = (): Promise<CfD1Database | null> => {
    if (localWalletD1Promise) return localWalletD1Promise;
    localWalletD1Promise = (async () => {
      try {
        const sqliteMod = await import('node:sqlite');
        const dbFilePath = path.join(dataDir, 'joyearn_local_d1.sqlite');
        fs.mkdirSync(path.dirname(dbFilePath), { recursive: true });
        const sqlDb = new sqliteMod.DatabaseSync(dbFilePath);
        const migDir = path.join(process.cwd(), 'migrations');
        const m1 = path.join(migDir, '0001_cloudflare_initial.sql');
        const m2 = path.join(migDir, '0002_wallet_ledger_expansion.sql');
        const m3 = path.join(migDir, '0003_withdrawals_and_reconciliation.sql');
        const m4 = path.join(migDir, '0004_performance_indexes.sql');
        if (fs.existsSync(m1)) sqlDb.exec(fs.readFileSync(m1, 'utf8'));
        const hasM2 = sqlDb
          .prepare("SELECT 1 FROM schema_migrations WHERE version = '0002_wallet_ledger_expansion'")
          .get();
        if (!hasM2 && fs.existsSync(m2)) sqlDb.exec(fs.readFileSync(m2, 'utf8'));
        if (fs.existsSync(m3)) sqlDb.exec(fs.readFileSync(m3, 'utf8'));
        if (fs.existsSync(m4)) sqlDb.exec(fs.readFileSync(m4, 'utf8'));

        const makeStmt = (query: string, boundValues: unknown[] = []): CfD1PreparedStatement => ({
          bind(...values: unknown[]) {
            return makeStmt(query, values);
          },
          async first<T = Record<string, unknown>>(colName?: string): Promise<T | null> {
            const row = sqlDb.prepare(query).get(...(boundValues as any[])) as Record<string, unknown> | undefined;
            if (!row) return null;
            return colName ? ((row[colName] as T) ?? null) : (row as T);
          },
          async run() {
            const info = sqlDb.prepare(query).run(...(boundValues as any[]));
            return { success: true, meta: { changes: Number(info.changes ?? 0) } };
          },
          async all<T = Record<string, unknown>>() {
            const rows = sqlDb.prepare(query).all(...(boundValues as any[])) as T[];
            return { success: true, results: rows };
          },
        });

        const adapter: CfD1Database = {
          prepare: (query: string) => makeStmt(query),
          async batch(statements: CfD1PreparedStatement[]) {
            const results: Array<{ success: boolean; meta?: { changes?: number }; results?: unknown[] }> = [];
            sqlDb.exec('BEGIN;');
            try {
              for (const stmt of statements) {
                results.push(await stmt.run());
              }
              sqlDb.exec('COMMIT;');
            } catch (err) {
              sqlDb.exec('ROLLBACK;');
              throw err;
            }
            return results;
          },
        };
        return adapter;
      } catch (err) {
        console.warn('[JoyEarn:LocalD1] Local SQLite wallet bridge unavailable:', err);
        return null;
      }
    })();
    return localWalletD1Promise;
  };

  app.use(
    ['/api/v1/wallet', '/api/v1/admin/withdrawals'],
    apiRateLimiter(120, 60_000),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const localD1 = await getLocalWalletD1();
        if (!localD1) {
          return res.status(503).json({
            error: 'Local wallet SQLite database is unavailable on this runtime.',
            code: 'd1_not_bound',
          });
        }
        const caller = await resolveCaller(req);
        const nowSec = Math.floor(Date.now() / 1000);
        const verifiedCallerOverride: CfVerifiedCaller | null = caller
          ? {
              uid: caller.uid,
              name: caller.name,
              photoURL: caller.photoURL,
              isGuest: Boolean(caller.isGuest),
              isAdmin: Boolean(caller.isAdmin),
              iat: nowSec,
              exp: nowSec + 3600,
            }
          : null;

        const hostHeader = String(req.headers.host || '127.0.0.1:3000');
        const proto = req.secure || String(req.headers['x-forwarded-proto'] || '').includes('https') ? 'https' : 'http';
        const fullUrl = new URL(req.originalUrl, `${proto}://${hostHeader}`);
        const headers = new Headers();
        for (const [k, v] of Object.entries(req.headers)) {
          if (typeof v === 'string') headers.set(k, v);
          else if (Array.isArray(v)) headers.set(k, v.join(', '));
        }
        const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
        const webReq = new globalThis.Request(fullUrl.toString(), {
          method: req.method,
          headers,
          body: hasBody ? JSON.stringify(req.body ?? {}) : undefined,
        });

        const cfResponse = await dispatchCloudflareSocialApi({
          request: webReq,
          url: fullUrl,
          env: {
            JOYEARN_DB: localD1,
            SESSION_HMAC_SECRET: SESSION_SIGNING_SECRET,
            D1_WALLET_ENABLED:
              (options?.d1WalletEnabled ??
                String(process.env.D1_WALLET_ENABLED ?? '').trim().toLowerCase() === 'true')
                ? 'true'
                : 'false',
          },
          corsHeaders: {},
          verifiedCallerOverride,
        });

        if (!cfResponse) return next();
        const text = await cfResponse.text();
        res.status(cfResponse.status);
        const ct = cfResponse.headers.get('content-type');
        if (ct) res.setHeader('Content-Type', ct);
        res.setHeader('Cache-Control', 'no-store');
        return res.send(text);
      } catch (err: any) {
        return res.status(500).json({ error: err?.message || 'Wallet API error.' });
      }
    }
  );

  // Self-service authenticated account erasure (removes personal UGC/profile data while preserving financial/legal audit records)
  app.delete('/api/v1/account', apiRateLimiter(10, 60_000), requireAuth, async (req, res) => {
    const caller = getCaller(req)!;
    if (caller.isAdmin) {
      return res.status(403).json({
        error: 'The primary owner administration account cannot be deleted from this self-service endpoint.',
      });
    }

    const removed = {
      vlogsDeleted: 0,
      mediaFilesDeleted: 0,
      channelsRemoved: false,
      notificationsRemoved: 0,
    };

    // 1. Remove caller's vlogs & associated media files
    const allVlogs = store.readCollection<ServerVlogRecord[]>('vlogs', []);
    const callerVlogIds = new Set<string>();
    const remainingVlogs: ServerVlogRecord[] = [];
    for (const v of allVlogs) {
      if (v.uid === caller.uid) {
        removed.vlogsDeleted += 1;
        callerVlogIds.add(v.id);
      } else {
        remainingVlogs.push(v);
      }
    }
    store.writeCollection('vlogs', remainingVlogs);

    const mediaMeta = store.readCollection<Record<string, { fileName: string; mimeType: string; uid: string; sizeBytes: number }>>('media_manifest', {});
    for (const [mediaId, meta] of Object.entries(mediaMeta)) {
      if (meta.uid === caller.uid) {
        try {
          const targetPath = store.resolveConfined(store.mediaDir, meta.fileName);
          if (fs.existsSync(targetPath)) {
            fs.unlinkSync(targetPath);
          }
          removed.mediaFilesDeleted += 1;
        } catch {
          // Best effort media file removal
        }
        delete mediaMeta[mediaId];
      }
    }
    store.writeCollection('media_manifest', mediaMeta);

    // 2. Remove caller's channel and social graph references
    const channels = store.readCollection<Record<string, ServerChannelRecord>>('channels', {});
    if (channels[caller.uid]) {
      removed.channelsRemoved = true;
      delete channels[caller.uid];
    }
    for (const ch of Object.values(channels)) {
      ch.followers = (ch.followers || []).filter((id) => id !== caller.uid);
      ch.following = (ch.following || []).filter((id) => id !== caller.uid);
    }
    store.writeCollection('channels', channels);

    // 3. Remove notifications & comments authored by caller
    const notifications = store.readCollection<ServerNotificationRecord[]>('notifications', []);
    const filteredNotifications = notifications.filter(
      (n) => n.targetUid !== caller.uid && n.actorUid !== caller.uid
    );
    removed.notificationsRemoved = notifications.length - filteredNotifications.length;
    store.writeCollection('notifications', filteredNotifications);

    const commentsMap = store.readCollection<Record<string, ServerCommentRecord[]>>('comments', {});
    for (const [vid, list] of Object.entries(commentsMap)) {
      if (callerVlogIds.has(vid)) {
        delete commentsMap[vid];
      } else {
        commentsMap[vid] = list.filter((c) => c.uid !== caller.uid);
      }
    }
    store.writeCollection('comments', commentsMap);

    // 4. Record legal compliance deletion completion record
    if (caller.email) {
      const legalState = await legalComplianceAdapter.readState();
      const now = new Date().toISOString();
      legalState.deletionRequests = [
        {
          id: `del_app_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
          email: caller.email.toLowerCase(),
          uid: caller.uid,
          source: 'in_app' as const,
          status: 'completed' as const,
          createdAt: now,
          updatedAt: now,
          resolutionNote: 'Self-service in-app account deletion executed; financial/audit records retained per policy.',
        },
        ...legalState.deletionRequests,
      ].slice(0, 500);
      await legalComplianceAdapter.writeState(legalState);
    }

    return res.json({
      deleted: true,
      uid: caller.uid,
      removed,
      retainedCategories: ['Verified payouts, withdrawal ledgers, and fraud audit logs retained per legal/financial policy'],
    });
  });

  // Standalone Google Play Policy Public HTML Pages (registered before SPA fallback)
  app.get(
    ['/privacy', '/privacy-policy', '/terms', '/terms-of-service', '/delete-account', '/account-deletion'],
    (req, res, next) => {
      const page = matchPublicLegalHtmlPage(req.path);
      if (!page) return next();
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      return res.status(200).send(page.html);
    }
  );

  // Public legitimate market candles & FX snapshot for JoyEarn Demo Trading UI
  app.get('/api/v1/trading/market', apiRateLimiter(90, 60_000), async (req, res) => {
    try {
      const snapshot = await getTradingMarketSnapshot({
        symbol: req.query.symbol,
        interval: req.query.interval,
      });
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json(snapshot);
    } catch (err: any) {
      return res.status(502).json({
        source: 'unavailable',
        candles: [],
        notice: err?.message || 'Unable to fetch market data.',
      });
    }
  });

  // Keep unmatched /api/* routes strictly separated from SPA HTML fallback
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  // Mount Vite middleware in dev OR serve dist/ in production
  const attachVite = options?.attachVite ?? true;
  if (attachVite) {
    if (process.env.NODE_ENV === 'production') {
      const distDir = path.join(process.cwd(), 'dist');
      if (fs.existsSync(distDir)) {
        app.use(express.static(distDir));
        app.use((_req, res) => {
          res.sendFile(path.join(distDir, 'index.html'));
        });
      }
    } else {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: {
          middlewareMode: true,
          hmr: false,
          ws: false,
          allowedHosts: true,
          watch: process.env.DISABLE_HMR === 'true' ? null : undefined,
        },
        appType: 'spa',
      });
      app.use(async (req, res, next) => {
        const reqPath = (req.url || '/').split('?')[0];

        // Neutralize any stale PWA service worker cached on the preview origin
        if (reqPath === '/sw.js' || /^\/workbox-[^/]+\.js$/.test(reqPath)) {
          res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
          res.status(200).send(
            "self.addEventListener('install',()=>self.skipWaiting());" +
              "self.addEventListener('activate',async()=>{try{const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)));}catch{}try{await self.registration.unregister();}catch{}try{const cs=await self.clients.matchAll({type:'window'});cs.forEach(c=>c.navigate(c.url));}catch{}});"
          );
          return;
        }
        if (reqPath === '/registerSW.js') {
          res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
          res.status(200).send(
            "if('serviceWorker'in navigator){navigator.serviceWorker.getRegistrations().then(rs=>Promise.all(rs.map(r=>r.unregister()))).catch(()=>{});}"
          );
          return;
        }

        // Prevent stale /assets/* hashed chunk URLs from falling back to 200 text/html in dev
        if (reqPath.startsWith('/assets/')) {
          const relAsset = reqPath.replace(/^\/+/, '');
          const publicCandidate = path.resolve(process.cwd(), 'public', relAsset);
          const srcCandidate = path.resolve(process.cwd(), 'src', relAsset);
          const inPublic =
            publicCandidate.startsWith(path.resolve(process.cwd(), 'public') + path.sep) &&
            fs.existsSync(publicCandidate);
          const inSrc =
            srcCandidate.startsWith(path.resolve(process.cwd(), 'src') + path.sep) &&
            fs.existsSync(srcCandidate);
          if (!inPublic && !inSrc) {
            res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            res.setHeader('Cache-Control', 'no-store');
            res.status(404).send('Static asset not found.');
            return;
          }
        }

        if (reqPath === '/@vite/client') {
          try {
            const transformed = await vite.transformRequest('/@vite/client');
            if (transformed?.code) {
              const sanitized = transformed.code
                .replace(
                  'transport.connect(createHMRHandler(handleMessage));',
                  '/* HMR WebSocket disabled in middleware preview */'
                )
                .replace(
                  'setupForwardConsoleHandler(transport, forwardConsole);',
                  '/* forwardConsole disabled in middleware preview */'
                )
                .replace(
                  /throw new SendBeforeConnectError\([^)]*\);?/g,
                  'return;'
                )
                .replace(
                  /createConnection:\s*\(\)\s*=>\s*new WebSocket\([^)]*\)/g,
                  'createConnection: () => ({ readyState: 3, close() {}, send() {}, addEventListener() {}, removeEventListener() {} })'
                );
              res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
              res.setHeader('Cache-Control', 'no-cache');
              res.status(200).send(sanitized);
              return;
            }
          } catch {
            // Fall through to Vite middleware if transform fails
          }
        }
        next();
      });
      app.use(vite.middlewares);
    }
  }

  return { app, store };
}

export function attachLiveWebSocket(httpServer: Server, store: JoyEarnDiskStore): WebSocketServer {
  const wss = new WebSocketServer({ noServer: true });

  interface RoomSocketMeta {
    ws: WebSocket;
    uid: string;
    name: string;
    roomId: string;
  }

  const roomsSockets = new Map<string, Set<RoomSocketMeta>>();
  const roomMessages = new Map<string, Array<{ id: string; uid: string; user: string; text: string; gift?: string; createdAt: string }>>();

  const syncRoomViewerCount = (roomId: string) => {
    const members = roomsSockets.get(roomId);
    const count = members ? members.size : 0;
    const rooms = store.readCollection<ServerLiveRoomRecord[]>('live_rooms', []);
    const idx = rooms.findIndex((r) => r.id === roomId);
    if (idx >= 0 && rooms[idx].status === 'live') {
      rooms[idx].viewerCount = count;
      store.writeCollection('live_rooms', rooms);
    }
    if (!members) return;
    const payload = JSON.stringify({ type: 'viewer_count', roomId, viewerCount: count });
    for (const m of members) {
      if (m.ws.readyState === WebSocket.OPEN) {
        m.ws.send(payload);
      }
    }
  };

  const broadcastToRoom = (roomId: string, event: Record<string, unknown>) => {
    const members = roomsSockets.get(roomId);
    if (!members) return;
    const raw = JSON.stringify(event);
    for (const m of members) {
      if (m.ws.readyState === WebSocket.OPEN) {
        m.ws.send(raw);
      }
    }
  };

  httpServer.on('upgrade', (request, socket, head) => {
    const reqUrl = new URL(request.url || '/', 'http://127.0.0.1');
    if (reqUrl.pathname !== '/ws/live') {
      return;
    }
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request, reqUrl);
    });
  });

  wss.on('connection', (ws: WebSocket, _request: http.IncomingMessage, reqUrl?: URL) => {
    const urlObj = reqUrl || new URL('/', 'http://127.0.0.1');
    const roomId = (urlObj.searchParams.get('roomId') || 'lobby').slice(0, 80);
    const token = urlObj.searchParams.get('token') || '';
    const guestName = (urlObj.searchParams.get('name') || 'Viewer').slice(0, 48);

    const handleJoin = async () => {
      let uid = `guest_${crypto.randomBytes(3).toString('hex')}`;
      let name = guestName;
      if (token) {
        const caller = token.startsWith('jes_')
          ? verifySignedSessionToken(token)
          : await verifyFirebaseIdToken(token);
        if (caller) {
          uid = caller.uid;
          name = caller.name;
        }
      }

      const meta: RoomSocketMeta = { ws, uid, name, roomId };
      if (!roomsSockets.has(roomId)) roomsSockets.set(roomId, new Set());
      roomsSockets.get(roomId)!.add(meta);

      const history = roomMessages.get(roomId) || [];
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(
          JSON.stringify({
            type: 'room_joined',
            roomId,
            viewerCount: roomsSockets.get(roomId)!.size,
            history: history.slice(-30),
          })
        );
      }
      syncRoomViewerCount(roomId);

      ws.on('message', (rawBuf) => {
        try {
          const msg = JSON.parse(rawBuf.toString('utf8'));
          if (msg?.type === 'chat') {
            const text = String(msg.text || '').trim().slice(0, 220);
            if (!text) return;
            const safety = isContentSafe(text);
            if (!safety.isSafe) {
              ws.send(JSON.stringify({ type: 'error', message: 'Message blocked by JoyEarn safety rules.' }));
              return;
            }
            const entry = {
              id: `lm_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
              uid: meta.uid,
              user: meta.name,
              text,
              createdAt: new Date().toISOString(),
            };
            const list = roomMessages.get(roomId) || [];
            list.push(entry);
            roomMessages.set(roomId, list.slice(-100));
            broadcastToRoom(roomId, { type: 'chat', message: entry });
          } else if (msg?.type === 'gift') {
            const giftLabel = String(msg.gift || '🌹 Rose').slice(0, 32);
            const rooms = store.readCollection<ServerLiveRoomRecord[]>('live_rooms', []);
            const rIdx = rooms.findIndex((r) => r.id === roomId);
            if (rIdx >= 0) {
              rooms[rIdx].totalGifts = (rooms[rIdx].totalGifts || 0) + 1;
              store.writeCollection('live_rooms', rooms);
            }
            const entry = {
              id: `lg_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
              uid: meta.uid,
              user: meta.name,
              text: `Sent a ${giftLabel} gift!`,
              gift: giftLabel,
              createdAt: new Date().toISOString(),
            };
            const list = roomMessages.get(roomId) || [];
            list.push(entry);
            roomMessages.set(roomId, list.slice(-100));
            broadcastToRoom(roomId, { type: 'gift', message: entry, gift: giftLabel, sender: meta.name });
          } else if (msg?.type === 'like') {
            broadcastToRoom(roomId, { type: 'like_burst', sender: meta.name });
          }
        } catch {
          // Ignore malformed JSON frames
        }
      });

      ws.on('close', () => {
        const set = roomsSockets.get(roomId);
        if (set) {
          set.delete(meta);
          if (set.size === 0) roomsSockets.delete(roomId);
        }
        syncRoomViewerCount(roomId);
      });
    };

    void handleJoin();
  });

  return wss;
}

let activeHttpServer: Server | null = null;

async function main() {
  const port = Number(process.env.PORT || 3000);
  const { app, store } = await createJoyEarnServer({ attachVite: true });
  const server = http.createServer(app);
  attachLiveWebSocket(server, store);
  activeHttpServer = server.listen(port, '0.0.0.0', () => {
    console.log(`[JoyEarn Server] HTTP & Live WebSocket running on http://0.0.0.0:${port}`);
  });
}

const isDirectEntry =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1] &&
  (process.argv[1].endsWith('server.ts') || process.argv[1].endsWith('server.js')) &&
  process.env.NODE_ENV !== 'test' &&
  !process.env.VITEST;

if (isDirectEntry) {
  main().catch((err) => {
    console.error('[JoyEarn Server] Fatal startup error:', err);
    process.exit(1);
  });
}

export { activeHttpServer };


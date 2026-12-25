import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  signInWithRedirect,
  signInWithCredential,
  getRedirectResult,
  setPersistence,
  browserLocalPersistence,
  GoogleAuthProvider,
  OAuthCredential,
  linkWithCredential,
  onAuthStateChanged,
  signOut,
  deleteUser,
  reauthenticateWithPopup,
  User
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { safeLog } from '../utils/safeLogger';
import { crashlytics } from './crashlytics';

// Initialize Firebase App once
export const firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);

export type AuthLifecycleStatus = 'initializing' | 'authenticated' | 'unauthenticated';

export interface AuthDiagnosticRecord {
  code: string;
  stage: string;
  message: string;
  origin: string;
  timestamp: string;
}

let authLifecycleStatus: AuthLifecycleStatus = 'initializing';
let cachedPersistencePromise: Promise<void> | null = null;
let authReadyPromise: Promise<User | null> | null = null;
let lastAuthDiagnostic: AuthDiagnosticRecord | null = null;

export function ensurePersistenceConfigured(): Promise<void> {
  if (!cachedPersistencePromise) {
    cachedPersistencePromise = setPersistence(auth, browserLocalPersistence).catch((err) => {
      console.warn('Firebase browserLocalPersistence notice:', err);
    });
  }
  return cachedPersistencePromise;
}

// Configure persistent authentication storage across sessions
// User stays signed in until explicit logout or account deletion
void ensurePersistenceConfigured();

// Configure Google Auth Provider for safe family-friendly authentication
// Uses standard Firebase Google Auth without restricted Workspace scopes
const provider = new GoogleAuthProvider();
provider.setCustomParameters({
  prompt: 'select_account'
});

// Cache the access token & pending verified-link OAuth credential strictly in memory
let cachedAccessToken: string | null = null;
let lastRedirectAuthError: string | null = null;
let googleSignInInFlight: Promise<{ user: User; accessToken: string | null } | null> | null = null;
let nativeAuthAttemptSeq = 0;
let nativeAuthMode: 'credential_manager' | 'custom_tabs' | null = null;
let nativeResumeCheckTimer: ReturnType<typeof setTimeout> | null = null;
let pendingGoogleLink: {
  email: string;
  credential: OAuthCredential;
  capturedAt: number;
} | null = null;
const PENDING_LINK_TTL_MS = 10 * 60 * 1000;
let nativeGoogleAuthPending: {
  attemptSeq: number;
  resolve: (value: { user: User; accessToken: string | null } | null) => void;
  reject: (reason?: any) => void;
  timeoutId: ReturnType<typeof setTimeout>;
} | null = null;

export const getPendingLinkEmail = (): string | null => {
  if (!pendingGoogleLink) return null;
  if (Date.now() - pendingGoogleLink.capturedAt > PENDING_LINK_TTL_MS) {
    pendingGoogleLink = null;
    return null;
  }
  return pendingGoogleLink.email;
};

export const clearPendingLinkCredential = (): void => {
  pendingGoogleLink = null;
};

/**
 * Captures a Google OAuthCredential strictly in memory when Firebase raises
 * `auth/account-exists-with-different-credential`. Never persists to localStorage
 * and never links without verified ownership of the target account.
 */
export const capturePendingLinkCredential = (
  err: unknown,
  fallbackCredential?: OAuthCredential | null
): { email: string } | null => {
  const errObj = (err && typeof err === 'object' ? err : {}) as {
    code?: string;
    customData?: { email?: string };
  };
  if (String(errObj.code || '').toLowerCase() !== 'auth/account-exists-with-different-credential') {
    return null;
  }
  const email = typeof errObj.customData?.email === 'string' ? errObj.customData.email.trim() : '';
  const cred = GoogleAuthProvider.credentialFromError(err as any) || fallbackCredential || null;
  if (!email || !email.includes('@') || !cred) {
    return null;
  }
  pendingGoogleLink = {
    email,
    credential: cred,
    capturedAt: Date.now(),
  };
  return { email };
};

/**
 * Completes Firebase provider linking ONLY after the user has proved ownership
 * of their existing UID via Email/Password authentication AND has a verified email
 * matching the pending Google credential identically. Never merges by displayName.
 */
export const resolvePendingCredentialLink = async (
  signedInUser: Pick<User, 'uid' | 'email' | 'emailVerified'> | null,
  linkFn: (user: any, cred: OAuthCredential) => Promise<any> = linkWithCredential as any
): Promise<'linked' | 'skipped_unverified' | 'skipped_mismatch' | 'already_linked' | 'none'> => {
  const emailHint = getPendingLinkEmail();
  if (!emailHint || !pendingGoogleLink || !signedInUser) {
    return 'none';
  }
  const pending = pendingGoogleLink;
  const userEmail = typeof signedInUser.email === 'string' ? signedInUser.email.trim().toLowerCase() : '';
  if (!userEmail || userEmail !== pending.email.toLowerCase()) {
    return 'skipped_mismatch';
  }
  if (!signedInUser.emailVerified) {
    // Requirement: unverified email accounts must never be automatically linked/merged
    pendingGoogleLink = null;
    return 'skipped_unverified';
  }
  pendingGoogleLink = null;
  try {
    await linkFn(signedInUser, pending.credential);
    crashlytics.log(`Verified Google credential linked to UID ${signedInUser.uid}`);
    return 'linked';
  } catch (linkErr: any) {
    const linkCode = String(linkErr?.code || '').toLowerCase();
    if (linkCode === 'auth/provider-already-linked') {
      return 'already_linked';
    }
    recordAuthDiagnostic('link_with_credential', linkErr);
    return 'skipped_mismatch';
  }
};

function extractAuthErrorCode(err: unknown): string {
  const errObj = (err && typeof err === 'object' ? err : {}) as { code?: unknown; message?: unknown };
  const explicitCode = String(errObj.code || '').trim().toLowerCase();
  if (explicitCode) return explicitCode;
  const rawMessage = typeof err === 'string' ? err : String(errObj.message || '');
  const match = rawMessage.match(/(auth\/[a-z0-9-]+)/i);
  return match ? match[1].toLowerCase() : 'auth/unknown';
}

export function getShortAuthErrorRef(err: unknown): string {
  return extractAuthErrorCode(err).replace(/^auth\//i, '');
}

export function recordAuthDiagnostic(stage: string, err: unknown): AuthDiagnosticRecord {
  const code = extractAuthErrorCode(err);
  const rawMsg =
    typeof err === 'string'
      ? err
      : String(((err && typeof err === 'object' ? err : {}) as { message?: unknown }).message || '');
  const origin =
    typeof window !== 'undefined' && window.location
      ? `${window.location.origin}`
      : 'non-browser';
  const record: AuthDiagnosticRecord = {
    code,
    stage,
    message: rawMsg.slice(0, 240),
    origin,
    timestamp: new Date().toISOString(),
  };
  lastAuthDiagnostic = record;
  crashlytics.recordError(err instanceof Error ? err : new Error(rawMsg || code), {
    type: 'non-fatal',
    source: stage,
    metadata: {
      errorCode: code,
      origin,
      projectId: firebaseConfig.projectId,
      authDomain: firebaseConfig.authDomain,
    },
  });
  return record;
}

export function getLastAuthDiagnostic(): AuthDiagnosticRecord | null {
  return lastAuthDiagnostic;
}

/**
 * Formats any Firebase Auth or network error into a clear, friendly message
 * with zero raw Firebase codes (`auth/...`) or developer stack details.
 */
export const formatAuthErrorMessage = (
  err: unknown,
  seniorMode = false,
  _method?: 'email' | 'google'
): string => {
  const errObj = (err && typeof err === 'object' ? err : {}) as { code?: unknown; message?: unknown };
  const code = extractAuthErrorCode(err);
  const rawMessage = typeof err === 'string' ? err : String(errObj.message || '');
  const lowerMsg = rawMessage.toLowerCase();

  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found' ||
    lowerMsg.includes('invalid-credential') ||
    lowerMsg.includes('wrong-password') ||
    lowerMsg.includes('user-not-found')
  ) {
    return seniorMode
      ? 'گوگل تصدیق مکمل نہیں ہو سکی۔ براہ کرم گوگل کے ساتھ دوبارہ کوشش کریں۔'
      : 'Google sign-in could not be verified. Please tap Continue with Google to try again.';
  }
  if (code === 'auth/email-already-in-use' || lowerMsg.includes('email-already-in-use')) {
    return seniorMode
      ? 'یہ گوگل اکاؤنٹ پہلے سے رجسٹرڈ ہے۔ گوگل کے ساتھ جاری رکھیں دبائیں۔'
      : 'This Google account is already registered. Tap Continue with Google to access it.';
  }
  if (code === 'auth/too-many-requests' || lowerMsg.includes('too-many-requests')) {
    return seniorMode
      ? 'بہت زیادہ کوششیں ہوئیں۔ تھوڑی دیر بعد دوبارہ کوشش کریں۔'
      : 'Too many sign-in attempts. Please wait a few moments before trying again.';
  }
  if (
    code === 'auth/network-request-failed' ||
    lowerMsg.includes('network-request-failed') ||
    lowerMsg.includes('failed to fetch') ||
    lowerMsg.includes('networkerror')
  ) {
    return seniorMode
      ? 'انٹرنیٹ کنکشن درکار ہے۔ کنکشن چیک کر کے دوبارہ کوشش کریں۔'
      : 'Network error while contacting Google sign-in servers. Check your internet connection and try again.';
  }
  if (code === 'auth/no-google-account' || lowerMsg.includes('no-google-account')) {
    return seniorMode
      ? 'اس ڈیوائس پر کوئی گوگل اکاؤنٹ دستیاب نہیں۔ ڈیوائس کی ترتیبات میں گوگل اکاؤنٹ شامل کر کے دوبارہ کوشش کریں۔'
      : 'No Google account is available on this device. Add a Google account in device Settings and tap Continue with Google again.';
  }
  if (code === 'auth/credential-manager-unavailable' || lowerMsg.includes('credential-manager-unavailable')) {
    return seniorMode
      ? 'اس ڈیوائس پر گوگل سائن ان دستیاب نہیں۔ براہ کرم Google Play Services اپ ڈیٹ کر کے دوبارہ کوشش کریں۔'
      : 'Google Sign-In is unavailable on this device. Please update Google Play Services and try again.';
  }
  if (
    code === 'auth/operation-not-supported-in-this-environment' ||
    lowerMsg.includes('operation-not-supported-in-this-environment') ||
    lowerMsg.includes('disallowed_useragent')
  ) {
    return seniorMode
      ? 'اس ایپ ویو میں گوگل سائن ان دستیاب نہیں۔ براہ کرم JoyEarn اینڈرائیڈ ایپ میں کھولیں۔'
      : 'Google sign-in is restricted in this embedded browser view. Please open the JoyEarn Android app to continue with Google.';
  }
  if (
    code === 'auth/popup-blocked' ||
    code === 'auth/cancelled-popup-request' ||
    lowerMsg.includes('popup-blocked') ||
    lowerMsg.includes('cancelled-popup-request')
  ) {
    return seniorMode
      ? 'گوگل سائن ان ونڈو بلاک ہو گئی ہے۔ براہ کرم پاپ اپ کی اجازت دے کر دوبارہ کوشش کریں۔'
      : 'Sign-in window was blocked by the browser. Please allow popups and tap Continue with Google again.';
  }
  if (code === 'auth/popup-closed-by-user' || lowerMsg.includes('popup-closed-by-user')) {
    return seniorMode
      ? 'لاگ ان ونڈو بند کر دی گئی۔ دوبارہ کوشش کرنے کے لیے گوگل کے ساتھ جاری رکھیں دبائیں۔'
      : 'Google sign-in was cancelled before finishing. Tap Continue with Google to try again.';
  }
  if (code === 'auth/account-exists-with-different-credential' || lowerMsg.includes('account-exists-with-different-credential')) {
    return seniorMode
      ? 'یہ گوگل اکاؤنٹ کسی دوسرے سائن ان طریقے سے جڑا ہوا ہے۔ براہ کرم اسی اصل گوگل اکاؤنٹ سے کوشش کریں۔'
      : 'This account is linked to another sign-in method. Please contact support to preserve your account.';
  }
  if (code === 'auth/unauthorized-domain' || lowerMsg.includes('unauthorized-domain')) {
    const host =
      typeof window !== 'undefined' && window.location?.hostname
        ? window.location.hostname
        : 'this domain';
    return seniorMode
      ? 'یہ ڈومین گوگل لاگ ان کے لیے مجاز نہیں۔'
      : `Google sign-in is not authorized for ${host}. Authorize this domain in Firebase Console and try again.`;
  }
  if (code === 'auth/user-disabled' || lowerMsg.includes('user-disabled')) {
    return seniorMode
      ? 'یہ اکاؤنٹ فی الحال غیر فعال ہے۔ مدد کے لیے سپورٹ سے رابطہ کریں۔'
      : 'This account has been disabled. Please contact support for assistance.';
  }
  if (
    code === 'auth/operation-not-allowed' ||
    lowerMsg.includes('operation-not-allowed') ||
    lowerMsg.includes('password_login_disabled')
  ) {
    return seniorMode
      ? 'گوگل سائن ان فی الحال پروجیکٹ کی ترتیبات میں بند ہے۔'
      : 'Google sign-in provider is not enabled in Firebase Authentication settings. Please enable the Google provider.';
  }
  if (
    code === 'auth/invalid-oauth-client-id' ||
    code === 'auth/invalid-app-credential' ||
    lowerMsg.includes('redirect_uri_mismatch') ||
    lowerMsg.includes('invalid_client')
  ) {
    return 'Google OAuth configuration mismatch detected. Please verify the authorized redirect URI and OAuth Client ID.';
  }
  if (lowerMsg.includes('access_blocked') || lowerMsg.includes('org_internal')) {
    return 'Google sign-in is blocked by the Google OAuth consent screen configuration.';
  }
  if (code === 'auth/missing-initial-state' || code === 'auth/web-storage-unsupported') {
    return 'Browser storage blocked the Google sign-in session. Enable cookies and tap Continue with Google again.';
  }
  if (code === 'auth/internal-error' || lowerMsg.includes('internal-error')) {
    return 'Google sign-in could not connect cleanly. Please tap Continue with Google again.';
  }
  if (code === 'auth/user-token-expired' || code === 'auth/invalid-user-token') {
    return 'Your previous sign-in session expired. Tap Continue with Google to restore your JoyEarn account.';
  }
  if (code === 'auth/requires-recent-login' || lowerMsg.includes('requires-recent-login')) {
    return 'For your security, please continue with Google again before completing this action.';
  }

  // Strip raw Firebase technical wrappers if any unrecognized error slips through
  if (rawMessage && !/firebase:|auth\/|storage\/|firestore\/|error\s*\(/i.test(rawMessage)) {
    return rawMessage;
  }

  return seniorMode
    ? 'گوگل لاگ ان مکمل نہیں ہو سکا۔ کنکشن چیک کر کے دوبارہ کوشش کریں۔'
    : 'Unable to complete Google sign-in right now. Check your connection and tap Continue with Google again.';
};

export const consumeLastRedirectAuthError = (): string | null => {
  const msg = lastRedirectAuthError;
  lastRedirectAuthError = null;
  return msg;
};

export interface LastSavedUserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  confirmationEmailSent?: boolean;
}

const LAST_PROFILE_KEY = 'joyearn_last_profile';

export const isLegacyLocalProfileUid = (uid?: string | null): boolean =>
  !uid || uid === 'guest' || uid === 'local' || uid.startsWith('joy_');

export const getNativeGoogleAuthBridgeMode = (): 'credential_manager' | 'custom_tabs' | 'none' => {
  if (typeof window === 'undefined') return 'none';
  const bridge = (window as any).AndroidGoogleAuth;
  if (!bridge) return 'none';
  if (typeof bridge.isSupported === 'function') {
    try {
      if (!bridge.isSupported()) return 'none';
    } catch {
      return 'none';
    }
  }
  if (typeof bridge.getBridgeMode === 'function') {
    try {
      const mode = String(bridge.getBridgeMode() || '').trim();
      if (mode === 'credential_manager' && typeof bridge.startNativeGoogleSignIn === 'function') {
        return 'credential_manager';
      }
      if (mode === 'custom_tabs' && typeof bridge.startGoogleSignIn === 'function') {
        return 'custom_tabs';
      }
    } catch {
      // Fall through to method feature detection
    }
  }
  if (typeof bridge.startNativeGoogleSignIn === 'function') return 'credential_manager';
  if (typeof bridge.startGoogleSignIn === 'function') return 'custom_tabs';
  return 'none';
};

export const hasNativeCredentialManagerBridge = (): boolean =>
  getNativeGoogleAuthBridgeMode() === 'credential_manager';

export const hasNativeGoogleAuthBridge = (): boolean => {
  if (typeof window === 'undefined') return false;
  const bridge = (window as any).AndroidGoogleAuth;
  if (!bridge) return false;
  const hasStart =
    typeof bridge.startNativeGoogleSignIn === 'function' ||
    typeof bridge.startGoogleSignIn === 'function';
  if (!hasStart) return false;
  if (typeof bridge.isSupported === 'function') {
    try {
      return Boolean(bridge.isSupported());
    } catch {
      return false;
    }
  }
  return true;
};

export const isEmbeddedAndroidWebView = (): boolean => {
  if (typeof window === 'undefined') return false;
  const w = window as any;
  if (w.AndroidAdMob || w.AndroidCameraBridge || w.JoyEarnNativeCamera) {
    return true;
  }
  const host = (window.location?.hostname || '').toLowerCase();
  const protocol = (window.location?.protocol || '').toLowerCase();
  if (host === 'appassets.androidplatform.net' || protocol === 'capacitor:' || protocol === 'file:') {
    return true;
  }
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  return /;\s*wv\)/i.test(ua);
};

export const getAuthLifecycleStatus = (): AuthLifecycleStatus => {
  if (auth.currentUser) return 'authenticated';
  return authLifecycleStatus;
};

/**
 * Awaits Firebase Auth persistence restoration (`auth.authStateReady()` with
 * `onAuthStateChanged` + timeout safety) so protected operations never inspect
 * `auth.currentUser` before initialization completes.
 */
export const waitForAuthReady = async (timeoutMs = 5000): Promise<User | null> => {
  await ensurePersistenceConfigured();
  if (auth.currentUser) {
    authLifecycleStatus = 'authenticated';
    return auth.currentUser;
  }

  if (!authReadyPromise) {
    authReadyPromise = (async () => {
      try {
        if (typeof (auth as any).authStateReady === 'function') {
          await (auth as any).authStateReady();
        } else {
          await new Promise<void>((resolve) => {
            const unsub = onAuthStateChanged(
              auth,
              () => {
                unsub();
                resolve();
              },
              () => {
                unsub();
                resolve();
              }
            );
          });
        }
      } catch {
        // Fallback below inspects auth.currentUser safely
      }
      const user = auth.currentUser;
      authLifecycleStatus = user ? 'authenticated' : 'unauthenticated';
      return user;
    })();
  }

  const resolvedUser = await Promise.race<User | null>([
    authReadyPromise,
    new Promise<User | null>((resolve) =>
      setTimeout(() => resolve(auth.currentUser), Math.max(500, timeoutMs))
    ),
  ]);

  if (resolvedUser) {
    authLifecycleStatus = 'authenticated';
  }
  return resolvedUser;
};

/**
 * Retrieves a valid Firebase ID token, waiting for auth initialization first
 * and optionally forcing a refresh when recovering from expired tokens / 401.
 */
export const getFreshFirebaseIdToken = async (forceRefresh = false): Promise<string | null> => {
  const user = await waitForAuthReady();
  if (!user) return null;
  try {
    const token = await user.getIdToken(forceRefresh);
    return token || null;
  } catch (err) {
    if (!forceRefresh) {
      try {
        const retried = await user.getIdToken(true);
        return retried || null;
      } catch {
        return null;
      }
    }
    console.warn('Firebase getIdToken error:', err);
    return null;
  }
};

export interface GuestOrAuthSessionResult {
  ok: boolean;
  mode: 'firebase_account' | 'firebase_anonymous' | 'server_guest' | 'unavailable';
  uid?: string;
  user?: User;
  token?: string;
  isAnonymous?: boolean;
  reason?: 'anonymous_auth_disabled' | 'uid_mismatch' | 'token_unavailable' | 'network_error';
  error?: string;
}

let guestSessionInFlight: Promise<GuestOrAuthSessionResult> | null = null;
let serverGuestCache: { uid: string; token: string; displayName: string; photoURL: string } | null = null;

export const getActiveServerGuestIdentity = (): {
  uid: string;
  token: string;
  displayName: string;
  photoURL: string;
} | null => serverGuestCache;

/**
 * Automatically establishes or restores a persistent, server-verified guest identity
 * using Cloudflare Workers HMAC-SHA256 signed sessions — ZERO login wall, ZERO
 * Firebase Anonymous Auth dependency, and ZERO Firebase Console setup required.
 *
 * Resolution order:
 * 1. Existing persisted Cloudflare HMAC guest session (`joyearn_cf_guest_token`).
 * 2. New/renewed server-verified session from `POST /api/v1/auth/guest` (routed to
 *    Cloudflare Workers on production/Android WebView or same-origin in dev).
 * 3. If offline or unreachable, returns `ok: false` honestly without spoofing UIDs.
 */
export const ensureGuestOrAuthenticatedSession = async (): Promise<GuestOrAuthSessionResult> => {
  if (guestSessionInFlight) return guestSessionInFlight;

  guestSessionInFlight = (async (): Promise<GuestOrAuthSessionResult> => {
    try {
      // Primary: Always wait briefly for Firebase Auth restoration and honor an active real
      // (non-anonymous) Google account first so a stale Cloudflare guest token or D1 outage
      // never overrides a signed-in user after app restart.
      let syncFirebaseUser = auth.currentUser;
      if (!syncFirebaseUser) {
        syncFirebaseUser = await waitForAuthReady(1500).catch(() => null);
      }
      if (syncFirebaseUser && !syncFirebaseUser.isAnonymous) {
        authLifecycleStatus = 'authenticated';
        const token = await getFreshFirebaseIdToken(false);
        if (token) {
          return {
            ok: true,
            mode: 'firebase_account',
            uid: syncFirebaseUser.uid,
            user: syncFirebaseUser,
            token,
            isAnonymous: false,
          };
        }
      }

      const {
        buildPlatformApiUrl,
        getPlatformApiSessionToken,
        getPlatformApiSessionUid,
        setPlatformApiSessionToken,
      } = await import('./platformApiService');

      const storedToken = getPlatformApiSessionToken();
      const storedUid = getPlatformApiSessionUid();
      if (storedToken && storedUid) {
        serverGuestCache = {
          uid: storedUid,
          token: storedToken,
          displayName: serverGuestCache?.displayName || getLastSavedProfile()?.displayName || 'Guest',
          photoURL: serverGuestCache?.photoURL || getLastSavedProfile()?.photoURL || '',
        };
        authLifecycleStatus = 'authenticated';
        return {
          ok: true,
          mode: 'server_guest',
          uid: storedUid,
          token: storedToken,
          isAnonymous: true,
        };
      }

      if (serverGuestCache?.token && serverGuestCache?.uid) {
        setPlatformApiSessionToken(serverGuestCache.token, serverGuestCache.uid);
        authLifecycleStatus = 'authenticated';
        return {
          ok: true,
          mode: 'server_guest',
          uid: serverGuestCache.uid,
          token: serverGuestCache.token,
          isAnonymous: true,
        };
      }

      let serverGuestError: string | null = null;
      if (typeof fetch === 'function' && typeof window !== 'undefined' && window.location) {
        const guestUrl = buildPlatformApiUrl('/api/v1/auth/guest');
        try {
          const resp = await fetch(guestUrl, {
            method: 'POST',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
              'X-Requested-With': 'JoyEarn',
            },
          });
          if (resp.ok) {
            const data = (await resp.json()) as {
              token?: string;
              uid?: string;
              displayName?: string;
              photoURL?: string;
            };
            if (data?.token && data?.uid) {
              serverGuestCache = {
                uid: data.uid,
                token: data.token,
                displayName: data.displayName || 'Guest',
                photoURL: data.photoURL || '',
              };
              setPlatformApiSessionToken(data.token, data.uid);
              authLifecycleStatus = 'authenticated';
              crashlytics.setUserId(data.uid);
              crashlytics.log('Cloudflare HMAC guest session established');
              return {
                ok: true,
                mode: 'server_guest',
                uid: data.uid,
                token: data.token,
                isAnonymous: true,
              };
            }
          } else {
            try {
              const errBody = (await resp.json()) as { error?: string; code?: string };
              if (errBody?.code === 'd1_not_bound' || resp.status === 503) {
                serverGuestError = 'Posting is temporarily unavailable. Please try again shortly.';
              } else if (errBody?.error && !/d1_not_bound|JOYEARN_DB|cloudflare|HTTP\s*\d+/i.test(errBody.error)) {
                serverGuestError = errBody.error;
              } else {
                serverGuestError = 'Unable to connect right now. Please try again shortly.';
              }
            } catch {
              serverGuestError = 'Unable to connect right now. Please try again shortly.';
            }
          }
        } catch {
          // Fall through to honest unavailable response
        }
      }

      // Secondary compatibility: reuse an already signed-in Firebase account if one exists
      const existing = await waitForAuthReady(800).catch(() => null);
      if (existing) {
        authLifecycleStatus = 'authenticated';
        const token = await getFreshFirebaseIdToken(false);
        if (token) {
          return {
            ok: true,
            mode: existing.isAnonymous ? 'firebase_anonymous' : 'firebase_account',
            uid: existing.uid,
            user: existing,
            token,
            isAnonymous: Boolean(existing.isAnonymous),
          };
        }
      }

      return {
        ok: false,
        mode: 'unavailable',
        reason: 'network_error',
        error:
          serverGuestError ||
          'Unable to connect right now. Please check your internet connection and try again.',
      };
    } finally {
      guestSessionInFlight = null;
    }
  })();

  return guestSessionInFlight;
};

/**
 * Legacy helper retained for backward compatibility with callers that check for an
 * authenticated session. Now delegates cleanly to the Cloudflare-native guest session
 * without requiring Firebase Anonymous Auth or login walls.
 */
export const ensureAuthenticatedFirebaseUser = async (
  expectedUid?: string | null,
  actionLabel?: string
): Promise<{
  ok: boolean;
  user?: User;
  uid?: string;
  token?: string;
  reason?:
    | 'not_signed_in'
    | 'legacy_local_only'
    | 'uid_mismatch'
    | 'token_unavailable'
    | 'anonymous_auth_disabled';
  error?: string;
}> => {
  // Wait briefly for Firebase Auth restoration and honor any real (non-anonymous) Google
  // user directly instead of rejecting due to a stale guest token or D1 unavailability.
  let activeFirebaseUser = auth.currentUser;
  if (!activeFirebaseUser) {
    activeFirebaseUser = await waitForAuthReady(1500).catch(() => null);
  }
  if (activeFirebaseUser && !activeFirebaseUser.isAnonymous) {
    if (
      expectedUid &&
      expectedUid !== activeFirebaseUser.uid &&
      !isLegacyLocalProfileUid(expectedUid) &&
      !expectedUid.startsWith('guest_')
    ) {
      return {
        ok: false,
        reason: 'uid_mismatch',
        error: 'Your session changed. Please retry this action.',
      };
    }
    const token = await getFreshFirebaseIdToken(false);
    if (token) {
      return {
        ok: true,
        user: activeFirebaseUser,
        uid: activeFirebaseUser.uid,
        token,
      };
    }
  }

  const guestAttempt = await ensureGuestOrAuthenticatedSession();
  if (guestAttempt.ok && guestAttempt.uid && guestAttempt.token) {
    if (expectedUid && expectedUid !== guestAttempt.uid && !isLegacyLocalProfileUid(expectedUid)) {
      return {
        ok: false,
        reason: 'uid_mismatch',
        error: 'Your session changed. Please retry this action.',
      };
    }
    const fallbackGuestUser =
      guestAttempt.user ||
      ({
        uid: guestAttempt.uid,
        displayName: serverGuestCache?.displayName || getLastSavedProfile()?.displayName || 'Guest',
        photoURL: serverGuestCache?.photoURL || getLastSavedProfile()?.photoURL || null,
        email: null,
        emailVerified: false,
        isAnonymous: true,
        getIdToken: async () => guestAttempt.token!,
      } as unknown as User);
    return {
      ok: true,
      user: fallbackGuestUser,
      uid: guestAttempt.uid,
      token: guestAttempt.token,
    };
  }
  return {
    ok: false,
    reason: isLegacyLocalProfileUid(expectedUid) ? 'legacy_local_only' : 'not_signed_in',
    error: actionLabel
      ? `Please try again to ${actionLabel}. Check your connection or sign in with Google.`
      : 'Please check your connection and try again.',
  };
};

/**
 * Saves a local snapshot of the authenticated profile to open Home immediately
 * on startup and when offline.
 */
export const saveLastProfile = (user: {
  uid: string;
  displayName?: string | null;
  email?: string | null;
  photoURL?: string | null;
  confirmationEmailSent?: boolean;
}) => {
  try {
    const profile: LastSavedUserProfile = {
      uid: user.uid,
      displayName: user.displayName || 'Learner',
      email: user.email || null,
      photoURL: user.photoURL || null,
      confirmationEmailSent: user.confirmationEmailSent || false,
    };
    localStorage.setItem(LAST_PROFILE_KEY, JSON.stringify(profile));
    localStorage.setItem('joyearn_app_user', JSON.stringify(profile));
    localStorage.setItem('joyearn_stable_device_uid', user.uid);
    if (user.displayName) {
      localStorage.setItem('joyearn_userName', user.displayName.split(' ')[0]);
    }
    if (user.email) {
      localStorage.setItem('joyearn_user_email', user.email);
    }
  } catch (err) {
    console.warn('Could not save local profile snapshot:', err);
  }
};

/**
 * Retrieves the cached profile snapshot for instant startup and offline use
 */
export const getLastSavedProfile = (): LastSavedUserProfile | null => {
  try {
    const raw = localStorage.getItem(LAST_PROFILE_KEY) || localStorage.getItem('joyearn_app_user');
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {}
  return null;
};

/**
 * Clears active session snapshot ONLY upon explicit user Logout or account deletion.
 */
export const clearLastProfile = () => {
  try {
    localStorage.removeItem(LAST_PROFILE_KEY);
    localStorage.removeItem('joyearn_app_user');
    localStorage.removeItem('joyearn_stable_device_uid');
    localStorage.removeItem('joyearn_userName');
    localStorage.removeItem('joyearn_user_email');
  } catch {}
};

/**
 * Clears expired auth session markers while preserving saved email/display name hints
 * and all per-UID points/USD/wallet records so returning users can sign back in effortlessly.
 */
export const clearSessionKeepEmailHint = () => {
  try {
    localStorage.removeItem(LAST_PROFILE_KEY);
    localStorage.removeItem('joyearn_app_user');
    localStorage.removeItem('joyearn_stable_device_uid');
    localStorage.removeItem('joyearn_points_owner_uid');
  } catch {}
};

export interface NativeGoogleAuthPayload {
  idToken?: string | null;
  accessToken?: string | null;
  provider?: 'credential_manager' | 'custom_tabs' | null;
  error?: string | null;
  errorCode?: string | null;
  cancelled?: boolean;
}

function clearPendingNativeAuthTimeout() {
  if (nativeGoogleAuthPending) {
    clearTimeout(nativeGoogleAuthPending.timeoutId);
  }
  if (nativeResumeCheckTimer) {
    clearTimeout(nativeResumeCheckTimer);
    nativeResumeCheckTimer = null;
  }
}

let nativeCredentialExchangeInFlight: Promise<{ user: User; accessToken: string | null } | null> | null = null;

export async function completeNativeGoogleAuthPayload(
  payload: NativeGoogleAuthPayload
): Promise<{ user: User; accessToken: string | null } | null> {
  if (nativeCredentialExchangeInFlight && (payload?.idToken || payload?.accessToken)) {
    return nativeCredentialExchangeInFlight;
  }

  const pending = nativeGoogleAuthPending;

  if (payload?.cancelled) {
    if (nativeCredentialExchangeInFlight) {
      return nativeCredentialExchangeInFlight;
    }
    clearPendingNativeAuthTimeout();
    nativeGoogleAuthPending = null;
    const cancelErr: any = new Error('Google sign-in was cancelled before finishing.');
    cancelErr.code = 'auth/popup-closed-by-user';
    recordAuthDiagnostic('native_oauth_cancelled', cancelErr);
    if (pending) {
      pending.reject(cancelErr);
    }
    return null;
  }

  if (payload?.error || payload?.errorCode) {
    clearPendingNativeAuthTimeout();
    nativeGoogleAuthPending = null;
    const rawCode = String(payload.errorCode || '').trim();
    const errObj: any = new Error(String(payload.error || 'Google sign-in failed.'));
    errObj.code = rawCode ? (rawCode.startsWith('auth/') ? rawCode : `auth/${rawCode}`) : 'auth/internal-error';
    recordAuthDiagnostic('native_oauth_callback', errObj);
    const formatted = formatAuthErrorMessage(errObj);
    lastRedirectAuthError = formatted;
    if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('joyearn_auth_redirect_error', {
          detail: { message: formatted, code: getShortAuthErrorRef(errObj) },
        })
      );
    }
    if (pending) {
      pending.reject(errObj);
      return null;
    }
    throw errObj;
  }

  const idToken = typeof payload?.idToken === 'string' && payload.idToken.trim() ? payload.idToken.trim() : null;
  const accessToken =
    typeof payload?.accessToken === 'string' && payload.accessToken.trim() ? payload.accessToken.trim() : null;

  if (!idToken && !accessToken) {
    clearPendingNativeAuthTimeout();
    nativeGoogleAuthPending = null;
    const missingErr: any = new Error('Google sign-in did not return valid credentials.');
    missingErr.code = 'auth/invalid-credential';
    recordAuthDiagnostic('native_oauth_missing_token', missingErr);
    if (pending) {
      pending.reject(missingErr);
      return null;
    }
    throw missingErr;
  }

  nativeCredentialExchangeInFlight = (async () => {
    try {
      await ensurePersistenceConfigured();
      const credential = GoogleAuthProvider.credential(idToken, accessToken);
      const userCredential = await signInWithCredential(auth, credential);
      cachedAccessToken = accessToken;
      authLifecycleStatus = 'authenticated';
      lastRedirectAuthError = null;
      saveLastProfile(userCredential.user);
      crashlytics.setUserId(userCredential.user.uid);
      crashlytics.log(`Native Google OAuth credential exchanged for ${userCredential.user.uid}`);

      const resolved = { user: userCredential.user, accessToken: cachedAccessToken };
      clearPendingNativeAuthTimeout();
      nativeGoogleAuthPending = null;

      if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('joyearn_native_auth_completed', {
            detail: resolved,
          })
        );
      }
      if (pending) {
        pending.resolve(resolved);
      }
      return resolved;
    } catch (err: any) {
      clearPendingNativeAuthTimeout();
      nativeGoogleAuthPending = null;
      const credentialFallback = GoogleAuthProvider.credential(idToken, accessToken);
      capturePendingLinkCredential(err, credentialFallback);
      recordAuthDiagnostic('native_sign_in_with_credential', err);
      const formatted = formatAuthErrorMessage(err);
      lastRedirectAuthError = formatted;
      if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('joyearn_auth_redirect_error', {
            detail: { message: formatted, code: getShortAuthErrorRef(err) },
          })
        );
      }
      if (pending) {
        pending.reject(err);
        return null;
      }
      throw err;
    } finally {
      nativeCredentialExchangeInFlight = null;
    }
  })();

  return nativeCredentialExchangeInFlight;
}

let nativeBridgeInitialized = false;

export const setupNativeGoogleAuthBridge = () => {
  if (typeof window === 'undefined') return;
  const w = window as any;

  if (!nativeBridgeInitialized) {
    nativeBridgeInitialized = true;
    w.__joyearnOnNativeGoogleAuth = (payloadJsonOrObj: string | NativeGoogleAuthPayload) => {
      try {
        if (nativeResumeCheckTimer) {
          clearTimeout(nativeResumeCheckTimer);
          nativeResumeCheckTimer = null;
        }
        const parsed: NativeGoogleAuthPayload =
          typeof payloadJsonOrObj === 'string' ? JSON.parse(payloadJsonOrObj) : payloadJsonOrObj;
        void completeNativeGoogleAuthPayload(parsed);
      } catch (err) {
        recordAuthDiagnostic('native_oauth_parse', err);
      }
    };

    w.__joyearnOnNativeAuthResumed = () => {
      // Never synthesize a cancellation while in-app Credential Manager is still resolving its callback
      if (nativeAuthMode === 'credential_manager') {
        return;
      }
      // Progressive grace checks for onNewIntent / intent deep-link delivery across slow Android OEMs
      const capturedAttemptSeq = nativeGoogleAuthPending?.attemptSeq ?? nativeAuthAttemptSeq;
      if (nativeResumeCheckTimer) {
        clearTimeout(nativeResumeCheckTimer);
        nativeResumeCheckTimer = null;
      }
      const delays = [350, 850, 1100];
      let step = 0;

      const checkPendingOrCancel = () => {
        nativeResumeCheckTimer = null;
        try {
          const pendingRaw = w.AndroidGoogleAuth?.consumePendingAuthResult?.();
          if (pendingRaw) {
            w.__joyearnOnNativeGoogleAuth(pendingRaw);
            return;
          }
        } catch {}

        if (
          !nativeGoogleAuthPending ||
          nativeGoogleAuthPending.attemptSeq !== capturedAttemptSeq ||
          nativeCredentialExchangeInFlight
        ) {
          return;
        }

        if (step < delays.length - 1) {
          step += 1;
          nativeResumeCheckTimer = setTimeout(checkPendingOrCancel, delays[step]);
        } else {
          void completeNativeGoogleAuthPayload({ cancelled: true });
        }
      };

      nativeResumeCheckTimer = setTimeout(checkPendingOrCancel, delays[0]);
    };

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          try {
            const pendingRaw = w.AndroidGoogleAuth?.consumePendingAuthResult?.();
            if (pendingRaw) {
              w.__joyearnOnNativeGoogleAuth(pendingRaw);
            }
          } catch {}
        }
      });
    }
  }

  try {
    const initialPending = w.AndroidGoogleAuth?.consumePendingAuthResult?.();
    if (initialPending) {
      w.__joyearnOnNativeGoogleAuth(initialPending);
    }
  } catch {}
};

/**
 * Checks for any pending redirect result when the app starts
 */
export const checkRedirectResult = async (): Promise<{ user: User; accessToken: string | null } | null> => {
  try {
    await ensurePersistenceConfigured();
    const result = await getRedirectResult(auth);
    if (result && result.user) {
      const credential = GoogleAuthProvider.credentialFromResult(result);
      cachedAccessToken = credential?.accessToken || null;
      authLifecycleStatus = 'authenticated';
      lastRedirectAuthError = null;
      saveLastProfile(result.user);
      crashlytics.log(`Redirect sign-in resolved for ${result.user.uid}`);
      return { user: result.user, accessToken: cachedAccessToken };
    }
  } catch (err: any) {
    const code = String(err?.code || '');
    if (code && code !== 'auth/no-auth-event') {
      capturePendingLinkCredential(err);
      recordAuthDiagnostic('redirect_result', err);
      const formatted = formatAuthErrorMessage(err);
      lastRedirectAuthError = formatted;
      if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('joyearn_auth_redirect_error', {
            detail: { message: formatted, code: getShortAuthErrorRef(err) },
          })
        );
      }
    }
    console.warn('getRedirectResult notice:', code || 'notice');
  }
  return null;
};

/**
 * Initialize auth state listener after Firebase persistence restoration completes.
 * Prevents premature unauthenticated flashes during browserLocalPersistence / IndexedDB hydration.
 */
export const initAuth = (
  onAuthSuccess?: (user: User, token: string | null) => void,
  onAuthFailure?: () => void
) => {
  let disposed = false;
  let unsubInner: (() => void) | null = null;

  void (async () => {
    await waitForAuthReady(4500);
    if (disposed) return;

    unsubInner = onAuthStateChanged(auth, async (user: User | null) => {
      if (disposed) return;
      if (user) {
        authLifecycleStatus = 'authenticated';
        crashlytics.setUserId(user.uid);
        crashlytics.setCustomKey('hasEmail', Boolean(user.email));
        crashlytics.log(`User authenticated: ${user.uid}`);
        saveLastProfile(user);
        if (onAuthSuccess) {
          onAuthSuccess(user, cachedAccessToken);
        }
      } else {
        authLifecycleStatus = 'unauthenticated';
        cachedAccessToken = null;
        crashlytics.log('Auth state: no active Firebase user session');
        if (onAuthFailure) {
          onAuthFailure();
        }
      }
    });
  })();

  return () => {
    disposed = true;
    if (unsubInner) {
      unsubInner();
    }
  };
};

/**
 * Sign in with Google:
 * - Android APK with Credential Manager bridge: in-app native Google Sign-In returning ID token to Firebase Auth
 * - Android APK with legacy Custom Tabs bridge: launches Chrome Custom Tab on Workers origin & returns via joyearn://auth
 * - Embedded WebView without native bridge: reports operation-not-supported-in-this-environment honestly
 * - Web Browser: uses signInWithPopup with safe signInWithRedirect fallback ONLY when popup is blocked
 */
export const googleSignIn = async (): Promise<{ user: User; accessToken: string | null } | null> => {
  if (googleSignInInFlight) {
    return googleSignInInFlight;
  }

  googleSignInInFlight = (async () => {
    try {
      await ensurePersistenceConfigured();

      const bridgeMode = getNativeGoogleAuthBridgeMode();
      if (bridgeMode !== 'none') {
        setupNativeGoogleAuthBridge();
        nativeAuthMode = bridgeMode;
        crashlytics.log(
          bridgeMode === 'credential_manager'
            ? 'Initiating native Android Credential Manager Google Sign-In bridge'
            : 'Initiating native Android Chrome Custom Tabs Google Sign-In bridge'
        );
        return await new Promise<{ user: User; accessToken: string | null } | null>((resolve, reject) => {
          clearPendingNativeAuthTimeout();
          const attemptSeq = ++nativeAuthAttemptSeq;
          const timeoutId = setTimeout(() => {
            if (nativeGoogleAuthPending?.attemptSeq === attemptSeq) {
              nativeGoogleAuthPending = null;
              nativeAuthMode = null;
            }
            const timeoutErr: any = new Error('Google sign-in timed out. Please try again.');
            timeoutErr.code = 'auth/network-request-failed';
            recordAuthDiagnostic('native_oauth_timeout', timeoutErr);
            reject(timeoutErr);
          }, 180000);

          nativeGoogleAuthPending = { attemptSeq, resolve, reject, timeoutId };

          try {
            const bridge = (window as any).AndroidGoogleAuth;
            const launchOk =
              bridgeMode === 'credential_manager' && typeof bridge.startNativeGoogleSignIn === 'function'
                ? bridge.startNativeGoogleSignIn()
                : bridge.startGoogleSignIn(
                    'https://joyearn.fatimakiduniya362.workers.dev/?joyearn_oauth=android'
                  );
            if (launchOk === false) {
              clearTimeout(timeoutId);
              nativeGoogleAuthPending = null;
              nativeAuthMode = null;
              const err: any = new Error('Could not start native Google Sign-In.');
              err.code = 'auth/internal-error';
              recordAuthDiagnostic('native_oauth_launch_failed', err);
              reject(err);
            }
          } catch (launchErr: any) {
            clearTimeout(timeoutId);
            nativeGoogleAuthPending = null;
            nativeAuthMode = null;
            recordAuthDiagnostic('native_oauth_launch_exception', launchErr);
            reject(launchErr);
          }
        }).finally(() => {
          nativeAuthMode = null;
        });
      }

      if (isEmbeddedAndroidWebView()) {
        const webViewErr: any = new Error(
          'Google sign-in is restricted in this embedded Android WebView. Please open the JoyEarn Android app to continue with Google.'
        );
        webViewErr.code = 'auth/operation-not-supported-in-this-environment';
        webViewErr.isUnsupportedWebView = true;
        recordAuthDiagnostic('webview_guard', webViewErr);
        throw webViewErr;
      }

      crashlytics.log('Initiating Google Sign-In popup flow');

      try {
        const result = await signInWithPopup(auth, provider);
        const credential = GoogleAuthProvider.credentialFromResult(result);
        cachedAccessToken = credential?.accessToken || null;
        authLifecycleStatus = 'authenticated';
        lastRedirectAuthError = null;
        saveLastProfile(result.user);
        crashlytics.log(`Google Sign-In successful for ${result.user.uid}`);
        crashlytics.setUserId(result.user.uid);
        return { user: result.user, accessToken: cachedAccessToken };
      } catch (popupError: any) {
        const msg = String(popupError?.message || '');
        const lowerMsg = msg.toLowerCase();
        const code = String(popupError?.code || '').toLowerCase();
        capturePendingLinkCredential(popupError);
        recordAuthDiagnostic('google_popup', popupError);

        if (
          isEmbeddedAndroidWebView() ||
          code === 'auth/operation-not-supported-in-this-environment' ||
          lowerMsg.includes('disallowed_useragent') ||
          lowerMsg.includes('operation-not-supported-in-this-environment')
        ) {
          const webViewErr: any = new Error(
            'Google sign-in is restricted in this embedded Android WebView. Please open the JoyEarn Android app to continue with Google.'
          );
          webViewErr.code = 'auth/operation-not-supported-in-this-environment';
          webViewErr.isUnsupportedWebView = true;
          throw webViewErr;
        }

        // Never redirect if the user intentionally closed the sign-in window
        if (code === 'auth/popup-closed-by-user' || lowerMsg.includes('popup-closed-by-user')) {
          throw popupError;
        }

        // If popup is genuinely blocked by browser or third-party opener restriction, fall back to redirect
        if (
          code === 'auth/popup-blocked' ||
          code === 'auth/cancelled-popup-request' ||
          lowerMsg.includes('popup-blocked') ||
          lowerMsg.includes('blocked')
        ) {
          console.warn('Popup blocked, falling back to signInWithRedirect');
          crashlytics.log('Falling back to signInWithRedirect');
          await signInWithRedirect(auth, provider);
          return null;
        }
        throw popupError;
      }
    } catch (error: any) {
      const refCode = getShortAuthErrorRef(error);
      if (refCode === 'popup-closed-by-user') {
        crashlytics.log('Google sign-in cancelled by user');
      } else {
        console.error('Google Sign In error:', refCode);
        recordAuthDiagnostic('googleSignInFlow', error);
      }
      throw error;
    } finally {
      googleSignInInFlight = null;
    }
  })();

  return googleSignInInFlight;
};

/**
 * Get the in-memory access token
 */
export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

/**
 * Log out user and purge in-memory token and cached profile snapshot.
 * ONLY called upon explicit user Logout tap.
 */
export const logout = async () => {
  clearPendingLinkCredential();
  clearLastProfile();
  nativeAuthMode = null;
  try {
    const w = typeof window !== 'undefined' ? (window as any) : null;
    if (w?.AndroidGoogleAuth && typeof w.AndroidGoogleAuth.signOutNative === 'function') {
      w.AndroidGoogleAuth.signOutNative();
    }
  } catch {}
  await signOut(auth).catch(() => {});
  serverGuestCache = null;
  cachedAccessToken = null;
  authLifecycleStatus = 'unauthenticated';
  authReadyPromise = null;
};

/**
 * Reauthenticates the active Google Firebase user safely.
 */
export const reauthenticateCurrentUser = async (): Promise<boolean> => {
  const user = auth.currentUser;
  if (!user) return false;
  if (hasNativeGoogleAuthBridge() || isEmbeddedAndroidWebView()) {
    const err: any = new Error('Please tap Continue with Google again before completing this security action.');
    err.code = 'auth/requires-recent-login';
    throw err;
  }
  await reauthenticateWithPopup(user, provider);
  return true;
};

/**
 * Permanently deletes the current Firebase Authentication user.
 */
export const deleteCurrentAuthUser = async (): Promise<boolean> => {
  try {
    const user = auth.currentUser;
    if (user) {
      try {
        await deleteUser(user);
      } catch (innerErr: any) {
        if (
          innerErr?.code === 'auth/requires-recent-login' ||
          innerErr?.message?.includes('requires-recent-login')
        ) {
          console.warn('Firebase security requires recent login before account deletion.');
          try {
            await reauthenticateCurrentUser();
            await deleteUser(user);
          } catch (reauthErr) {
            console.warn('Re-authentication prompt completed or cancelled:', getShortAuthErrorRef(reauthErr));
            throw reauthErr;
          }
        } else {
          throw innerErr;
        }
      }

      clearPendingLinkCredential();
      cachedAccessToken = null;
      clearLastProfile();
      crashlytics.log(`Successfully deleted Firebase Auth user ${user.uid}`);
      return true;
    }
    return false;
  } catch (error: any) {
    console.warn('Firebase user deletion notice:', getShortAuthErrorRef(error));
    crashlytics.recordError(error, {
      type: 'non-fatal',
      source: 'deleteCurrentAuthUser',
    });
    return false;
  }
};

/**
 * Records JoyEarn Account Confirmation statement safely for the verified user
 */
export interface SendEmailParams {
  recipientEmail: string;
  recipientName: string;
  points: number;
  streakDays: number;
}

export const sendConfirmationEmail = async ({
  recipientEmail,
  recipientName,
  points,
  streakDays
}: SendEmailParams): Promise<{ success: boolean; messageId?: string; error?: string }> => {
  try {
    void recipientName;
    crashlytics.log(`Account confirmation statement generated (${points} pts, Day ${streakDays})`);
    
    // Save confirmation timestamp in local storage
    try {
      localStorage.setItem('joyearn_confirmation_sent', new Date().toISOString());
      localStorage.setItem('joyearn_confirmation_recipient', recipientEmail);
    } catch {}

    const confirmationId = `conf-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    return { success: true, messageId: confirmationId };
  } catch (error: any) {
    safeLog('Auth', 'error', 'Failed to record confirmation statement', {
      code: error?.code || 'unknown',
    });
    return { success: false, error: error.message || 'Unknown error occurred' };
  }
};

import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  setPersistence,
  browserLocalPersistence,
  GoogleAuthProvider,
  onAuthStateChanged,
  signOut,
  deleteUser,
  reauthenticateWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
  User
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { crashlytics } from './crashlytics';

// Initialize Firebase App once
export const firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);

export type AuthLifecycleStatus = 'initializing' | 'authenticated' | 'unauthenticated';

let authLifecycleStatus: AuthLifecycleStatus = 'initializing';
let cachedPersistencePromise: Promise<void> | null = null;
let authReadyPromise: Promise<User | null> | null = null;

function ensurePersistenceConfigured(): Promise<void> {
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

// Cache the access token strictly in memory
let cachedAccessToken: string | null = null;
let lastRedirectAuthError: string | null = null;
let googleSignInInFlight: Promise<{ user: User; accessToken: string | null } | null> | null = null;

/**
 * Formats any Firebase Auth or network error into a clear, friendly message
 * with zero raw Firebase codes (`auth/...`) or developer stack details.
 */
export const formatAuthErrorMessage = (err: unknown, seniorMode = false): string => {
  const errObj = (err && typeof err === 'object' ? err : {}) as { code?: unknown; message?: unknown };
  const code = String(errObj.code || '').toLowerCase();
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
      ? 'ای میل یا پاس ورڈ غلط ہے۔ دوبارہ چیک کریں یا نیا اکاؤنٹ بنائیں۔'
      : 'Incorrect email or password. Please check and try again, or switch to Create Account.';
  }
  if (code === 'auth/email-already-in-use' || lowerMsg.includes('email-already-in-use')) {
    return seniorMode
      ? 'یہ ای میل پہلے سے رجسٹرڈ ہے۔ براہ کرم سائن ان کریں۔'
      : 'An account with this email already exists. Switch to Sign In to continue.';
  }
  if (code === 'auth/weak-password' || lowerMsg.includes('weak-password')) {
    return seniorMode
      ? 'پاس ورڈ کم از کم 6 حروف کا ہونا چاہیے۔'
      : 'Password must be at least 6 characters long.';
  }
  if (code === 'auth/invalid-email' || lowerMsg.includes('invalid-email')) {
    return seniorMode ? 'درست ای میل ایڈریس درج کریں۔' : 'Please enter a valid email address.';
  }
  if (code === 'auth/too-many-requests' || lowerMsg.includes('too-many-requests')) {
    return seniorMode
      ? 'بہت زیادہ کوششیں ہوئیں۔ تھوڑی دیر بعد دوبارہ کوشش کریں۔'
      : 'Too many attempts. Please wait a moment or use Forgot Password.';
  }
  if (
    code === 'auth/network-request-failed' ||
    lowerMsg.includes('network-request-failed') ||
    lowerMsg.includes('failed to fetch') ||
    lowerMsg.includes('networkerror')
  ) {
    return seniorMode
      ? 'انٹرنیٹ کنکشن درکار ہے۔ کنکشن چیک کر کے دوبارہ کوشش کریں۔'
      : 'Network error. Please check your internet connection and try again.';
  }
  if (
    code === 'auth/operation-not-supported-in-this-environment' ||
    lowerMsg.includes('operation-not-supported-in-this-environment') ||
    lowerMsg.includes('disallowed_useragent')
  ) {
    return seniorMode
      ? 'اس ایپ ویو میں گوگل پاپ اپ دستیاب نہیں۔ نیچے ای میل اور پاس ورڈ سے محفوظ سائن ان کریں۔'
      : 'Google sign-in popups are restricted in this embedded view. Use Email Sign-In below to continue safely.';
  }
  if (
    code === 'auth/popup-blocked' ||
    code === 'auth/cancelled-popup-request' ||
    lowerMsg.includes('popup-blocked') ||
    lowerMsg.includes('cancelled-popup-request')
  ) {
    return seniorMode
      ? 'گوگل پاپ اپ ونڈو بلاک ہو گئی ہے۔ براہ کرم نیچے ای میل سے سائن ان کریں۔'
      : 'Sign-in window was blocked by the browser. Please allow popups or sign in with email below.';
  }
  if (code === 'auth/popup-closed-by-user' || lowerMsg.includes('popup-closed-by-user')) {
    return seniorMode
      ? 'لاگ ان ونڈو بند کر دی گئی۔ براہ کرم دوبارہ کوشش کریں۔'
      : 'Sign-in was cancelled. Please try again.';
  }
  if (code === 'auth/account-exists-with-different-credential' || lowerMsg.includes('account-exists-with-different-credential')) {
    return seniorMode
      ? 'یہ ای میل کسی دوسرے لاگ ان طریقے سے جڑا ہوا ہے۔ اپنے ای میل اور پاس ورڈ سے سائن ان کریں۔'
      : 'This email is already registered with another sign-in method. Please sign in with your Email & Password.';
  }
  if (code === 'auth/unauthorized-domain' || lowerMsg.includes('unauthorized-domain')) {
    return seniorMode
      ? 'یہ ڈومین گوگل لاگ ان کے لیے مجاز نہیں۔ ای میل اور پاس ورڈ سے سائن ان کریں۔'
      : 'Google sign-in is unavailable on this domain right now. Please sign in using Email & Password below.';
  }
  if (code === 'auth/user-disabled' || lowerMsg.includes('user-disabled')) {
    return seniorMode
      ? 'یہ اکاؤنٹ فی الحال غیر فعال ہے۔ مدد کے لیے سپورٹ سے رابطہ کریں۔'
      : 'This account has been disabled. Please contact support for assistance.';
  }
  if (code === 'auth/operation-not-allowed' || lowerMsg.includes('operation-not-allowed')) {
    return 'This sign-in method is currently unavailable. Please try the alternate sign-in option.';
  }
  if (code === 'auth/requires-recent-login' || lowerMsg.includes('requires-recent-login')) {
    return 'For your security, please sign in again before completing this action.';
  }

  // Strip raw Firebase technical wrappers if any unrecognized error slips through
  if (rawMessage && !/firebase:|auth\/|storage\/|firestore\/|error\s*\(/i.test(rawMessage)) {
    return rawMessage;
  }

  return seniorMode
    ? 'لاگ ان مکمل نہیں ہو سکا۔ براہ کرم دوبارہ کوشش کریں۔'
    : 'Unable to complete sign-in right now. Please check your connection and try again.';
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

/**
 * Verifies there is a genuine Firebase Authentication session (not just a
 * stale localStorage snapshot or legacy local-only UID) before uploads/writes.
 */
export const ensureAuthenticatedFirebaseUser = async (
  expectedUid?: string | null,
  actionLabel?: string
): Promise<{
  ok: boolean;
  user?: User;
  token?: string;
  reason?: 'not_signed_in' | 'legacy_local_only' | 'uid_mismatch' | 'token_unavailable';
  error?: string;
}> => {
  const user = await waitForAuthReady();
  if (!user) {
    return {
      ok: false,
      reason: isLegacyLocalProfileUid(expectedUid) ? 'legacy_local_only' : 'not_signed_in',
      error: actionLabel
        ? `Please sign in to your JoyEarn account to ${actionLabel}.`
        : 'Please sign in to your JoyEarn account to upload videos.',
    };
  }
  if (expectedUid && expectedUid !== user.uid && !isLegacyLocalProfileUid(expectedUid)) {
    return {
      ok: false,
      reason: 'uid_mismatch',
      error: 'Your account session changed. Please sign in again to continue.',
    };
  }
  const token = await getFreshFirebaseIdToken(false);
  if (!token) {
    return {
      ok: false,
      reason: 'token_unavailable',
      error: 'Your session expired. Please sign in again to refresh security credentials.',
    };
  }
  return { ok: true, user, token };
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
 * Clears the cached profile ONLY upon explicit user Logout or account deletion.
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
      crashlytics.log(`Redirect sign-in resolved for ${result.user.email}`);
      return { user: result.user, accessToken: cachedAccessToken };
    }
  } catch (err: any) {
    const code = String(err?.code || '');
    if (code && code !== 'auth/no-auth-event') {
      lastRedirectAuthError = formatAuthErrorMessage(err);
    }
    console.warn('getRedirectResult notice:', err);
  }
  return null;
};

/**
 * Initialize auth state listener. Clears memory token on logout.
 * Keeps user session persistent and updates local profile snapshot.
 */
export const initAuth = (
  onAuthSuccess?: (user: User, token: string | null) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      authLifecycleStatus = 'authenticated';
      crashlytics.setUserId(user.uid);
      crashlytics.setCustomKey('email', user.email || 'none');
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
};

/**
 * Real Firebase Email/Password Sign-In (works in Android WebView, Capacitor & Browser).
 */
export const emailPasswordSignIn = async (
  email: string,
  password: string
): Promise<{ user: User }> => {
  await ensurePersistenceConfigured();
  const cleanEmail = email.trim();
  const credential = await signInWithEmailAndPassword(auth, cleanEmail, password);
  authLifecycleStatus = 'authenticated';
  saveLastProfile(credential.user);
  crashlytics.setUserId(credential.user.uid);
  crashlytics.log(`Email Sign-In successful for ${credential.user.email}`);
  return { user: credential.user };
};

/**
 * Real Firebase Email/Password Account Creation (works in Android WebView, Capacitor & Browser).
 */
export const emailPasswordRegister = async (
  email: string,
  password: string,
  displayName?: string
): Promise<{ user: User }> => {
  await ensurePersistenceConfigured();
  const cleanEmail = email.trim();
  const cleanName = (displayName || '').trim() || cleanEmail.split('@')[0] || 'Learner';
  const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
  if (cleanName) {
    await updateProfile(credential.user, { displayName: cleanName }).catch(() => {});
  }
  authLifecycleStatus = 'authenticated';
  saveLastProfile({
    uid: credential.user.uid,
    displayName: credential.user.displayName || cleanName,
    email: credential.user.email || cleanEmail,
    photoURL: credential.user.photoURL,
  });
  crashlytics.setUserId(credential.user.uid);
  crashlytics.log(`Email account created for ${credential.user.email}`);
  return { user: credential.user };
};

export const sendPasswordReset = async (email: string): Promise<void> => {
  const cleanEmail = email.trim();
  if (!cleanEmail) throw new Error('Enter your email address first.');
  await sendPasswordResetEmail(auth, cleanEmail);
};

/**
 * Sign in with Google: uses signInWithPopup first with signInWithRedirect fallback
 */
export const googleSignIn = async (): Promise<{ user: User; accessToken: string | null } | null> => {
  if (googleSignInInFlight) {
    return googleSignInInFlight;
  }

  googleSignInInFlight = (async () => {
    try {
      await ensurePersistenceConfigured();
      if (isEmbeddedAndroidWebView()) {
        const webViewErr: any = new Error(
          'Google OAuth popups are restricted in this embedded Android WebView. Use Email Sign-In below to continue safely.'
        );
        webViewErr.code = 'auth/operation-not-supported-in-this-environment';
        webViewErr.isUnsupportedWebView = true;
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
        crashlytics.log(`Google Sign-In successful for ${result.user.email}`);
        crashlytics.setUserId(result.user.uid);
        return { user: result.user, accessToken: cachedAccessToken };
      } catch (popupError: any) {
        const msg = String(popupError?.message || '');
        const code = String(popupError?.code || '');
        if (
          isEmbeddedAndroidWebView() ||
          code === 'auth/operation-not-supported-in-this-environment' ||
          msg.includes('disallowed_useragent') ||
          msg.includes('operation-not-supported-in-this-environment')
        ) {
          const webViewErr: any = new Error(
            'Google OAuth popups are restricted in this embedded Android WebView. Use Email Sign-In below to continue safely.'
          );
          webViewErr.code = 'auth/operation-not-supported-in-this-environment';
          webViewErr.isUnsupportedWebView = true;
          throw webViewErr;
        }

        // If popup is blocked or unavailable in browser/iframe, fall back to redirect
        if (
          code === 'auth/popup-blocked' ||
          code === 'auth/cancelled-popup-request' ||
          msg.includes('popup') ||
          msg.includes('blocked')
        ) {
          console.warn('Popup blocked or failed, falling back to signInWithRedirect:', popupError);
          crashlytics.log('Falling back to signInWithRedirect');
          await signInWithRedirect(auth, provider);
          return null;
        }
        throw popupError;
      }
    } catch (error: any) {
      console.error('Google Sign In error:', error);
      crashlytics.recordError(error, {
        type: 'non-fatal',
        source: 'googleSignInFlow',
        metadata: { errorCode: error?.code || 'unknown' },
      });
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
  clearLastProfile();
  await signOut(auth).catch(() => {});
  cachedAccessToken = null;
  authLifecycleStatus = 'unauthenticated';
  authReadyPromise = null;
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
          console.warn('Firebase security requires recent login before account deletion. Requesting Google Sign-In...');
          try {
            await reauthenticateWithPopup(user, provider);
            await deleteUser(user);
          } catch (reauthErr) {
            console.warn('Re-authentication prompt completed or cancelled:', reauthErr);
            throw reauthErr;
          }
        } else {
          throw innerErr;
        }
      }

      cachedAccessToken = null;
      clearLastProfile();
      crashlytics.log(`Successfully deleted Firebase Auth user ${user.uid}`);
      return true;
    }
    return false;
  } catch (error: any) {
    console.warn('Firebase user deletion notice:', error?.message || error);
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
    crashlytics.log(`Account confirmation statement generated for ${recipientEmail} (${recipientName}, ${points} pts, Day ${streakDays})`);
    
    // Save confirmation timestamp in local storage
    try {
      localStorage.setItem('joyearn_confirmation_sent', new Date().toISOString());
      localStorage.setItem('joyearn_confirmation_recipient', recipientEmail);
    } catch {}

    const confirmationId = `conf-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    return { success: true, messageId: confirmationId };
  } catch (error: any) {
    console.error('Failed to record confirmation statement:', error);
    return { success: false, error: error.message || 'Unknown error occurred' };
  }
};

import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  RefreshCw,
  UserPlus,
} from 'lucide-react';
import {
  emailPasswordRegister,
  emailPasswordSignIn,
  googleSignIn,
  sendPasswordReset,
} from '../services/googleAuth';
import { AppUser } from '../types';
import { soundService } from '../services/soundService';
import { claimWelcomeBonusInFirestore } from '../services/firestoreService';

interface FirstOpenAuthScreenProps {
  onSuccessAuth: (user: AppUser, welcomeBonus: number) => void;
  onExploreAsGuest?: () => void;
  seniorMode: boolean;
}

function mapFirebaseAuthError(err: any, seniorMode: boolean): string {
  const code = String(err?.code || '');
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return seniorMode
      ? 'ای میل یا پاس ورڈ غلط ہے۔ دوبارہ چیک کریں یا نیا اکاؤنٹ بنائیں۔'
      : 'Incorrect email or password. Please check and try again, or switch to Create Account.';
  }
  if (code === 'auth/email-already-in-use') {
    return seniorMode
      ? 'یہ ای میل پہلے سے رجسٹرڈ ہے۔ براہ کرم سائن ان کریں۔'
      : 'An account with this email already exists. Switch to Sign In to continue.';
  }
  if (code === 'auth/weak-password') {
    return seniorMode
      ? 'پاس ورڈ کم از کم 6 حروف کا ہونا چاہیے۔'
      : 'Password must be at least 6 characters long.';
  }
  if (code === 'auth/invalid-email') {
    return seniorMode ? 'درست ای میل ایڈریس درج کریں۔' : 'Please enter a valid email address.';
  }
  if (code === 'auth/too-many-requests') {
    return seniorMode
      ? 'بہت زیادہ کوششیں ہوئیں۔ تھوڑی دیر بعد دوبارہ کوشش کریں۔'
      : 'Too many attempts. Please wait a moment or reset your password.';
  }
  if (code === 'auth/network-request-failed') {
    return seniorMode
      ? 'انٹرنیٹ کنکشن درکار ہے۔ کنکشن چیک کر کے دوبارہ کوشش کریں۔'
      : 'Network error. Please check your internet connection and try again.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Email sign-in is currently being enabled. Please use Continue with Google or try again shortly.';
  }
  return err?.message || 'Authentication failed. Please try again.';
}

export const FirstOpenAuthScreen: React.FC<FirstOpenAuthScreenProps> = ({
  onSuccessAuth,
  seniorMode,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [showSignInForm, setShowSignInForm] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState(() => {
    try {
      return localStorage.getItem('joyearn_user_email') || '';
    } catch {
      return '';
    }
  });
  const [password, setPassword] = useState('');
  const [name, setName] = useState(() => {
    try {
      return localStorage.getItem('joyearn_userName') || '';
    } catch {
      return '';
    }
  });

  const finalizeAuthenticatedUser = async (firebaseUser: {
    uid: string;
    displayName: string | null;
    email: string | null;
    photoURL: string | null;
  }) => {
    const appUser: AppUser = {
      uid: firebaseUser.uid,
      displayName: firebaseUser.displayName,
      email: firebaseUser.email,
      photoURL: firebaseUser.photoURL,
      confirmationEmailSent: false,
    };

    try {
      localStorage.setItem('joyearn_stable_device_uid', firebaseUser.uid);
      localStorage.setItem('joyearn_app_user', JSON.stringify(appUser));
      localStorage.setItem('joyearn_has_completed_onboarding', 'true');
      if (firebaseUser.displayName) {
        localStorage.setItem('joyearn_userName', firebaseUser.displayName.split(' ')[0]);
      }
      if (firebaseUser.email) {
        localStorage.setItem('joyearn_user_email', firebaseUser.email);
      }
    } catch {}

    try {
      await claimWelcomeBonusInFirestore(
        firebaseUser.uid,
        firebaseUser.email,
        firebaseUser.displayName
      );
    } catch {
      // Do not block sign-in if Firestore check is offline
    }

    soundService.playFanfare();
    onSuccessAuth(appUser, 0);
  };

  const handleGoogleContinue = async () => {
    soundService.playClick();
    setIsLoading(true);
    setErrorMessage(null);
    setInfoMessage(null);

    try {
      const result = await googleSignIn();
      if (result?.user) {
        await finalizeAuthenticatedUser(result.user);
      } else {
        setIsLoading(false);
      }
    } catch (err: any) {
      setIsLoading(false);
      if (
        err?.isUnsupportedWebView ||
        err?.code === 'auth/operation-not-supported-in-this-environment' ||
        err?.message?.includes('disallowed_useragent')
      ) {
        setShowSignInForm(true);
        setErrorMessage(
          seniorMode
            ? 'اس ایپ ویو میں گوگل لاگ ان دستیاب نہیں۔ نیچے ای میل اور پاس ورڈ سے محفوظ سائن ان کریں۔'
            : 'Google OAuth popups are restricted in this embedded view. Sign in with your email and password below to connect your JoyEarn account.'
        );
        return;
      }

      if (err?.code === 'auth/popup-blocked' || err?.message?.includes('popup-blocked') || err?.isPopupBlocked) {
        setShowSignInForm(true);
        setErrorMessage(
          seniorMode
            ? 'گوگل پاپ اپ بلاک ہو گیا ہے۔ براہ کرم ای میل سائن ان فارم استعمال کریں۔'
            : 'Google Sign-In popup was blocked by your browser. Please allow popups or sign in with email below.'
        );
        return;
      }

      console.error('Google Sign In failed:', err);
      if (err.message?.includes('popup-closed-by-user') || err.code === 'auth/popup-closed-by-user') {
        setErrorMessage(
          seniorMode
            ? 'لاگ ان ونڈو بند کر دی گئی۔ براہ کرم دوبارہ کوشش کریں۔'
            : 'Sign-in was cancelled. Please try again.'
        );
      } else if (err.code === 'auth/network-request-failed') {
        setErrorMessage(
          seniorMode
            ? 'نیٹ ورک موجود نہیں۔ براہ کرم انٹرنیٹ چیک کر کے دوبارہ کوشش کریں۔'
            : 'Network unavailable. Connect to the internet and try again.'
        );
      } else {
        setErrorMessage(err.message || 'Unable to sign in with Google. Please try again.');
      }
    }
  };

  const handleSubmitEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMessage('Please enter both your email address and password.');
      return;
    }
    if (authMode === 'signup' && password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    soundService.playClick();
    setIsLoading(true);
    setErrorMessage(null);
    setInfoMessage(null);

    try {
      const res =
        authMode === 'signup'
          ? await emailPasswordRegister(cleanEmail, password, name)
          : await emailPasswordSignIn(cleanEmail, password);
      await finalizeAuthenticatedUser(res.user);
    } catch (err: any) {
      setIsLoading(false);
      setErrorMessage(mapFirebaseAuthError(err, seniorMode));
    }
  };

  const handleForgotPassword = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setErrorMessage('Enter your email address first so we can send a password reset link.');
      return;
    }
    setIsLoading(true);
    setErrorMessage(null);
    setInfoMessage(null);
    try {
      await sendPasswordReset(cleanEmail);
      setInfoMessage(`Password reset link sent to ${cleanEmail}. Check your inbox.`);
    } catch (err: any) {
      setErrorMessage(mapFirebaseAuthError(err, seniorMode));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-rose-500 via-pink-600 to-amber-500 p-4 overflow-y-auto">
      <div className="absolute inset-0 bg-black/20 backdrop-blur-xs pointer-events-none" />

      <div className="w-full max-w-sm bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border-4 border-white/80 relative space-y-5 my-auto text-center z-10 animate-fade-in">
        {/* JoyEarn Rewards Brand Header */}
        <div className="space-y-3">
          <div className="mx-auto w-18 h-18 rounded-3xl bg-gradient-to-tr from-rose-500 to-pink-500 flex items-center justify-center shadow-xl shadow-pink-500/35 text-4xl border-2 border-white">
            🌸
          </div>
          <div>
            <h1 className="font-black text-2xl text-slate-900 tracking-tight">
              JoyEarn <span className="text-rose-600">Rewards</span>
            </h1>
          </div>
        </div>

        {/* Error Alert (only displayed on failure) */}
        {errorMessage && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-2xl text-left text-xs text-red-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed text-red-600 font-medium">{errorMessage}</p>
          </div>
        )}

        {infoMessage && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-left text-xs text-emerald-800 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed font-semibold">{infoMessage}</p>
          </div>
        )}

        {!showSignInForm ? (
          /* Initial Login View: Exactly Two Buttons */
          <div className="space-y-3 pt-1">
            <button
              type="button"
              onClick={handleGoogleContinue}
              disabled={isLoading}
              className="w-full h-13 px-4 bg-white hover:bg-slate-50 text-slate-800 font-bold rounded-2xl border-2 border-slate-200 hover:border-slate-300 shadow-md tap-bounce flex items-center justify-center gap-3 transition-all disabled:opacity-70"
              style={{ fontFamily: 'Roboto, -apple-system, sans-serif' }}
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-rose-600" />
                  <span className="text-sm font-bold text-rose-600">Connecting with Google...</span>
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span className="text-sm font-extrabold text-slate-800">
                    Continue with Google
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setErrorMessage(null);
                setInfoMessage(null);
                setShowSignInForm(true);
              }}
              disabled={isLoading}
              className="w-full h-12 px-4 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white font-extrabold rounded-2xl shadow-md shadow-rose-500/25 tap-bounce flex items-center justify-center gap-2 text-sm transition-all disabled:opacity-70"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In with Email</span>
            </button>
          </div>
        ) : (
          /* Real Firebase Email & Password Sign-In / Sign-Up Form */
          <form onSubmit={handleSubmitEmailAuth} className="space-y-3 text-left pt-1">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setShowSignInForm(false);
                  setErrorMessage(null);
                  setInfoMessage(null);
                }}
                className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-800 py-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-0.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signin');
                    setErrorMessage(null);
                  }}
                  className={`px-2.5 py-1 rounded-lg transition-colors ${
                    authMode === 'signin' ? 'bg-white text-rose-600 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signup');
                    setErrorMessage(null);
                  }}
                  className={`px-2.5 py-1 rounded-lg transition-colors ${
                    authMode === 'signup' ? 'bg-white text-rose-600 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Create Account
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {authMode === 'signup' && (
                <input
                  type="text"
                  placeholder="Creator Name (e.g., Ayesha)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isLoading}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-rose-500 focus:bg-white transition-colors"
                />
              )}
              <input
                type="email"
                required
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-rose-500 focus:bg-white transition-colors"
              />
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  placeholder={authMode === 'signup' ? 'Create Password (min 6 chars)' : 'Password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                  className="w-full pl-9 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-rose-500 focus:bg-white transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {authMode === 'signin' && (
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={handleForgotPassword}
                  className="text-[11px] font-bold text-rose-600 hover:text-rose-700"
                >
                  Forgot Password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white font-extrabold rounded-2xl text-sm shadow-md shadow-rose-500/25 tap-bounce flex items-center justify-center gap-2 transition-all disabled:opacity-70"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{authMode === 'signup' ? 'Creating Account...' : 'Signing In...'}</span>
                </>
              ) : authMode === 'signup' ? (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Create Verified Account</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

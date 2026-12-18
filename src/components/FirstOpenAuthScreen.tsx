import React, { useState, useEffect, useRef } from 'react';
import { AlertCircle, ArrowLeft, Lock, Mail } from 'lucide-react';
import {
  consumeLastRedirectAuthError,
  emailPasswordSignIn,
  formatAuthErrorMessage,
  getShortAuthErrorRef,
  googleSignIn,
} from '../services/googleAuth';
import { AppUser } from '../types';
import { soundService } from '../services/soundService';
import { claimWelcomeBonusInFirestore } from '../services/firestoreService';

interface FirstOpenAuthScreenProps {
  onSuccessAuth: (user: AppUser, welcomeBonus: number) => void;
  onExploreAsGuest?: () => void;
  seniorMode: boolean;
}

export const FirstOpenAuthScreen: React.FC<FirstOpenAuthScreenProps> = ({
  onSuccessAuth,
  seniorMode,
}) => {
  const authSubmitLockRef = useRef(false);
  const [loadingMethod, setLoadingMethod] = useState<'email' | 'google' | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showSignInForm, setShowSignInForm] = useState(false);
  const [email, setEmail] = useState(() => {
    try {
      return localStorage.getItem('joyearn_user_email') || '';
    } catch {
      return '';
    }
  });
  const [password, setPassword] = useState('');

  const isLoading = loadingMethod !== null;

  useEffect(() => {
    const redirectErr = consumeLastRedirectAuthError();
    if (redirectErr) {
      setErrorMessage(redirectErr);
    }
    const onRedirectAuthError = (ev: Event) => {
      const detail = (ev as CustomEvent<{ message?: string }>)?.detail;
      if (detail?.message) {
        setErrorMessage(detail.message);
        setLoadingMethod(null);
        authSubmitLockRef.current = false;
      }
    };
    window.addEventListener('joyearn_auth_redirect_error', onRedirectAuthError);
    return () => window.removeEventListener('joyearn_auth_redirect_error', onRedirectAuthError);
  }, []);

  const finalizeAuthenticatedUser = (firebaseUser: {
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
    } catch {
      // Ignore storage quota restrictions on restricted WebViews
    }

    // Never delay or block account restoration if Firestore is offline or restricted
    void claimWelcomeBonusInFirestore(
      firebaseUser.uid,
      firebaseUser.email,
      firebaseUser.displayName
    ).catch(() => {});

    soundService.playFanfare();
    onSuccessAuth(appUser, 0);
  };

  const handleOpenEmailSignIn = () => {
    if (authSubmitLockRef.current || isLoading) return;
    soundService.playClick();
    setErrorMessage(null);
    setShowSignInForm(true);
  };

  const handleGoogleContinue = async () => {
    if (authSubmitLockRef.current || isLoading) return;
    authSubmitLockRef.current = true;
    soundService.playClick();
    setLoadingMethod('google');
    setErrorMessage(null);

    try {
      const result = await googleSignIn();
      if (result?.user) {
        finalizeAuthenticatedUser(result.user);
      } else {
        setLoadingMethod(null);
      }
    } catch (err: any) {
      setLoadingMethod(null);
      if (getShortAuthErrorRef(err) !== 'popup-closed-by-user') {
        console.error('Google Sign In failed:', getShortAuthErrorRef(err));
      }
      setErrorMessage(formatAuthErrorMessage(err, seniorMode, 'google'));
    } finally {
      authSubmitLockRef.current = false;
    }
  };

  const handleSubmitEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authSubmitLockRef.current || isLoading) return;
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMessage(
        seniorMode
          ? 'براہ کرم اپنا ای میل اور پاس ورڈ دونوں درج کریں۔'
          : 'Please enter both your email address and password.'
      );
      return;
    }

    authSubmitLockRef.current = true;
    soundService.playClick();
    setLoadingMethod('email');
    setErrorMessage(null);

    try {
      const res = await emailPasswordSignIn(cleanEmail, password);
      finalizeAuthenticatedUser(res.user);
    } catch (err: any) {
      setLoadingMethod(null);
      setErrorMessage(formatAuthErrorMessage(err, seniorMode, 'email'));
    } finally {
      authSubmitLockRef.current = false;
    }
  };

  return (
    <div className="fixed inset-0 z-50 min-h-[100dvh] w-full overflow-y-auto bg-[#090812] text-white flex items-center justify-center px-5 py-8 selection:bg-pink-500/30">
      {/* Dark atmospheric pink & purple radial accent lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="animate-login-glow absolute -top-28 -left-24 h-80 w-80 sm:h-96 sm:w-96 rounded-full bg-[radial-gradient(circle,rgba(236,72,153,0.34)_0%,rgba(236,72,153,0.08)_48%,transparent_72%)] blur-2xl" />
        <div className="animate-login-glow-reverse absolute -bottom-32 -right-24 h-96 w-96 sm:h-[28rem] sm:w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.36)_0%,rgba(168,85,247,0.1)_50%,transparent_74%)] blur-2xl" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(236,72,153,0.12),transparent_55%),radial-gradient(ellipse_at_bottom,rgba(124,58,237,0.14),transparent_58%)]" />
      </div>

      {/* Centered glassmorphic login shell */}
      <main className="relative z-10 w-full max-w-[390px] my-auto rounded-[28px] border border-white/12 bg-white/[0.04] backdrop-blur-xl shadow-[0_28px_80px_-16px_rgba(0,0,0,0.85),0_0_50px_-18px_rgba(236,72,153,0.28)] px-6 py-8 sm:px-7 sm:py-9 animate-fade-in">
        {/* Top inner hairline highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-pink-400/50 to-transparent"
        />

        {/* Custom JoyEarn Logo SVG & Brand Header */}
        <div className="flex flex-col items-center text-center mb-7">
          <div className="relative mb-4 flex h-[74px] w-[74px] items-center justify-center rounded-[22px] bg-gradient-to-br from-pink-500 via-rose-500 to-purple-600 p-[1px] shadow-[0_14px_34px_-6px_rgba(236,72,153,0.55)]">
            <div className="flex h-full w-full items-center justify-center rounded-[21px] bg-[#130f22]/90">
              <svg
                className="h-10 w-10"
                viewBox="0 0 48 48"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="joyearn-logo-grad" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#F472B6" />
                    <stop offset="52%" stopColor="#EC4899" />
                    <stop offset="100%" stopColor="#A855F7" />
                  </linearGradient>
                </defs>
                <path
                  d="M24 6C26.2 13.6 31.4 18.8 39 21C31.4 23.2 26.2 28.4 24 36C21.8 28.4 16.6 23.2 9 21C16.6 18.8 21.8 13.6 24 6Z"
                  fill="url(#joyearn-logo-grad)"
                />
                <path
                  d="M24 13.5C25.2 17.5 27.9 20.2 31.9 21.4C27.9 22.6 25.2 25.3 24 29.3C22.8 25.3 20.1 22.6 16.1 21.4C20.1 20.2 22.8 17.5 24 13.5Z"
                  fill="#FFF7FB"
                />
                <circle cx="37" cy="11" r="2.6" fill="#F9A8D4" />
                <circle cx="11.5" cy="34.5" r="2" fill="#C4B5FD" />
              </svg>
            </div>
          </div>

          <h1 className="font-display text-[30px] font-extrabold tracking-tight leading-none text-white">
            Joy<span className="bg-gradient-to-r from-pink-400 via-fuchsia-400 to-purple-400 bg-clip-text text-transparent">Earn</span>
          </h1>
          <p className="mt-2.5 text-[14px] font-medium text-slate-300/80 leading-snug">
            {seniorMode
              ? 'اپنے اکاؤنٹ تک رسائی کے لیے سائن ان کریں'
              : 'Sign in to continue to your account'}
          </p>
        </div>

        {/* Error feedback alert (shown only on failure) */}
        {errorMessage && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-2xl border border-rose-500/35 bg-rose-950/55 px-3.5 py-3 text-left"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <p className="text-[12.5px] font-medium leading-relaxed text-rose-100">
              {errorMessage}
            </p>
          </div>
        )}

        {!showSignInForm ? (
          /* Initial Login View — STRICTLY TWO BUTTONS ONLY */
          <div className="space-y-3.5">
            <button
              type="button"
              onClick={handleOpenEmailSignIn}
              disabled={isLoading}
              className="w-full h-[54px] px-5 rounded-2xl bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 hover:from-pink-400 hover:via-rose-500 hover:to-purple-500 active:scale-[0.985] text-white font-semibold text-[15px] tracking-[0.01em] shadow-[0_12px_28px_-6px_rgba(236,72,153,0.5)] transition-all duration-150 flex items-center justify-center cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={handleGoogleContinue}
              disabled={isLoading}
              className="w-full h-[54px] px-5 rounded-2xl bg-white hover:bg-slate-100 active:scale-[0.985] text-slate-900 font-semibold text-[15px] tracking-[0.01em] shadow-[0_10px_24px_-8px_rgba(0,0,0,0.6)] border border-white/80 transition-all duration-150 flex items-center justify-center gap-3 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loadingMethod === 'google' ? (
                <>
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 rounded-full border-2 border-purple-600 border-t-transparent animate-spin shrink-0"
                  />
                  <span>Continue with Google</span>
                </>
              ) : (
                <>
                  <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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
                  <span>Continue with Google</span>
                </>
              )}
            </button>
          </div>
        ) : (
          /* Existing Account Email Sign-In Sub-View */
          <form onSubmit={handleSubmitEmailAuth} className="space-y-4 text-left">
            <div className="flex items-center justify-between">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => {
                  soundService.playClick();
                  setShowSignInForm(false);
                  setErrorMessage(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-pink-300/90">
                Account Sign In
              </span>
            </div>

            <div className="space-y-3">
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  className="w-full h-12 rounded-2xl border border-white/15 bg-[#131122] pl-10 pr-4 text-sm font-medium text-white placeholder-slate-400 focus:border-pink-400/70 focus:outline-hidden focus:ring-2 focus:ring-pink-500/25 transition-all disabled:opacity-60"
                />
              </div>

              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                  className="w-full h-12 rounded-2xl border border-white/15 bg-[#131122] pl-10 pr-4 text-sm font-medium text-white placeholder-slate-400 focus:border-pink-400/70 focus:outline-hidden focus:ring-2 focus:ring-pink-500/25 transition-all disabled:opacity-60"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-[52px] rounded-2xl bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 hover:from-pink-400 hover:via-rose-500 hover:to-purple-500 active:scale-[0.985] text-white font-semibold text-[15px] shadow-[0_12px_28px_-6px_rgba(236,72,153,0.5)] transition-all duration-150 flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loadingMethod === 'email' ? (
                <>
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin shrink-0"
                  />
                  <span>Signing In...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>
        )}
      </main>
    </div>
  );
};

import React, { useEffect, useState, useRef } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2 } from 'lucide-react';
import {
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
} from 'firebase/auth';
import {
  auth,
  ensurePersistenceConfigured,
  formatAuthErrorMessage,
  getShortAuthErrorRef,
} from '../services/googleAuth';

const androidOAuthProvider = new GoogleAuthProvider();
androidOAuthProvider.addScope('email');
androidOAuthProvider.addScope('profile');
androidOAuthProvider.setCustomParameters({
  prompt: 'select_account',
});

function buildJoyEarnAuthDeepLink(params: Record<string, string>): string {
  const hash = new URLSearchParams(params).toString();
  return `joyearn://auth#${hash}`;
}

function buildJoyEarnIntentFallbackUrl(params: Record<string, string>): string {
  const hash = new URLSearchParams(params).toString();
  const fallback = encodeURIComponent(
    typeof window !== 'undefined' ? window.location.href : 'https://joyearn.fatimakiduniya362.workers.dev/?joyearn_oauth=android'
  );
  return `intent://auth#${hash}#Intent;scheme=joyearn;package=com.joyearn.rewards.learning;S.browser_fallback_url=${fallback};end`;
}

export const AndroidOAuthBridgePage: React.FC = () => {
  const [status, setStatus] = useState<'ready' | 'signing_in' | 'redirecting' | 'error'>('ready');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorRef, setErrorRef] = useState<string | null>(null);
  const [returnDeepLink, setReturnDeepLink] = useState<string | null>(null);
  const [returnIntentLink, setReturnIntentLink] = useState<string | null>(null);
  const busyRef = useRef(false);

  const forwardCredentialToApp = (result: any) => {
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const idToken = credential?.idToken || '';
    const accessToken = credential?.accessToken || '';
    if (!idToken && !accessToken) {
      setStatus('error');
      setErrorMsg('Google did not return a valid sign-in token. Please try again.');
      setErrorRef('invalid-credential');
      return;
    }

    const payload: Record<string, string> = {};
    if (idToken) payload.idToken = idToken;
    if (accessToken) payload.accessToken = accessToken;

    const deepLink = buildJoyEarnAuthDeepLink(payload);
    const intentLink = buildJoyEarnIntentFallbackUrl(payload);
    setReturnDeepLink(deepLink);
    setReturnIntentLink(intentLink);
    setStatus('redirecting');

    try {
      window.location.href = deepLink;
    } catch {
      try {
        window.location.href = intentLink;
      } catch {}
    }
  };

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        await ensurePersistenceConfigured();
        const res = await getRedirectResult(auth);
        if (!active) return;
        if (res && res.user) {
          forwardCredentialToApp(res);
        }
      } catch (err: any) {
        if (!active) return;
        const code = String(err?.code || '');
        if (code && code !== 'auth/no-auth-event') {
          setStatus('error');
          setErrorMsg(formatAuthErrorMessage(err));
          setErrorRef(getShortAuthErrorRef(err));
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleStartGoogleAuth = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setStatus('signing_in');
    setErrorMsg(null);
    setErrorRef(null);

    try {
      await ensurePersistenceConfigured();
      const result = await signInWithPopup(auth, androidOAuthProvider);
      forwardCredentialToApp(result);
    } catch (err: any) {
      const code = String(err?.code || '').toLowerCase();
      const lowerMsg = String(err?.message || '').toLowerCase();

      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/cancelled-popup-request' ||
        code === 'auth/operation-not-supported-in-this-environment' ||
        code === 'auth/internal-error' ||
        lowerMsg.includes('popup-blocked') ||
        lowerMsg.includes('blocked')
      ) {
        try {
          await signInWithRedirect(auth, androidOAuthProvider);
          return;
        } catch (redirectErr: any) {
          setStatus('error');
          setErrorMsg(formatAuthErrorMessage(redirectErr));
          setErrorRef(getShortAuthErrorRef(redirectErr));
          return;
        }
      }

      setStatus('error');
      setErrorMsg(formatAuthErrorMessage(err));
      setErrorRef(getShortAuthErrorRef(err));
    } finally {
      busyRef.current = false;
    }
  };

  const cancelReturnHref =
    errorMsg && errorRef
      ? buildJoyEarnAuthDeepLink({ error: errorMsg, errorCode: errorRef })
      : buildJoyEarnAuthDeepLink({ cancelled: '1' });

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-[#090812] text-white p-5 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="animate-login-glow absolute -top-28 -left-24 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(236,72,153,0.32)_0%,transparent_72%)] blur-2xl" />
        <div className="animate-login-glow-reverse absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.34)_0%,transparent_74%)] blur-2xl" />
      </div>

      <div className="relative z-10 w-full max-w-[390px] rounded-[28px] border border-white/12 bg-white/[0.04] backdrop-blur-xl px-6 py-8 shadow-[0_28px_80px_-16px_rgba(0,0,0,0.85)] text-center space-y-5">
        <div className="space-y-3">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[20px] bg-gradient-to-br from-pink-500 via-rose-500 to-purple-600 p-[1px] shadow-[0_12px_30px_-6px_rgba(236,72,153,0.5)]">
            <div className="flex h-full w-full items-center justify-center rounded-[19px] bg-[#130f22]/90">
              <svg className="h-8 w-8" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <defs>
                  <linearGradient id="joyearn-bridge-logo" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#F472B6" />
                    <stop offset="52%" stopColor="#EC4899" />
                    <stop offset="100%" stopColor="#A855F7" />
                  </linearGradient>
                </defs>
                <path
                  d="M24 6C26.2 13.6 31.4 18.8 39 21C31.4 23.2 26.2 28.4 24 36C21.8 28.4 16.6 23.2 9 21C16.6 18.8 21.8 13.6 24 6Z"
                  fill="url(#joyearn-bridge-logo)"
                />
                <path
                  d="M24 13.5C25.2 17.5 27.9 20.2 31.9 21.4C27.9 22.6 25.2 25.3 24 29.3C22.8 25.3 20.1 22.6 16.1 21.4C20.1 20.2 22.8 17.5 24 13.5Z"
                  fill="#FFF7FB"
                />
              </svg>
            </div>
          </div>
          <h1 className="font-display text-2xl font-extrabold text-white tracking-tight">
            JoyEarn Google Sign-In
          </h1>
          <p className="text-[13px] text-slate-300/85 leading-relaxed">
            Verify your Google account and return directly to JoyEarn.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 bg-rose-950/55 border border-rose-500/35 rounded-2xl text-left flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <p className="text-xs font-medium text-rose-100 leading-relaxed">{errorMsg}</p>
          </div>
        )}

        {status === 'redirecting' && returnDeepLink ? (
          <div className="space-y-3">
            <div className="p-3.5 bg-emerald-950/55 border border-emerald-500/35 rounded-2xl flex items-center gap-2.5 text-left text-xs font-semibold text-emerald-100">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Google account verified. Tap below if JoyEarn does not reopen automatically.</span>
            </div>
            <a
              href={returnDeepLink}
              className="w-full h-[52px] bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 text-white font-semibold rounded-2xl flex items-center justify-center text-sm shadow-lg"
            >
              Return to JoyEarn App
            </a>
            {returnIntentLink && (
              <a
                href={returnIntentLink}
                className="w-full h-11 bg-white/10 hover:bg-white/15 text-slate-100 font-semibold rounded-xl flex items-center justify-center text-xs border border-white/10"
              >
                Open JoyEarn Directly
              </a>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={handleStartGoogleAuth}
            disabled={status === 'signing_in'}
            className="w-full h-[54px] px-5 bg-white hover:bg-slate-100 text-slate-900 font-semibold rounded-2xl border border-white/80 shadow-lg flex items-center justify-center gap-3 cursor-pointer disabled:opacity-70"
          >
            {status === 'signing_in' ? (
              <>
                <span
                  aria-hidden="true"
                  className="h-4 w-4 rounded-full border-2 border-purple-600 border-t-transparent animate-spin shrink-0"
                />
                <span className="text-[15px] font-semibold text-slate-900">Continue with Google</span>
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
                <span className="text-[15px] font-semibold text-slate-900">Continue with Google</span>
              </>
            )}
          </button>
        )}

        <a
          href={cancelReturnHref}
          className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white pt-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{errorMsg ? 'Return to JoyEarn' : 'Cancel & Return to JoyEarn'}</span>
        </a>
      </div>
    </div>
  );
};

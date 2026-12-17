import React, { useEffect, useState, useRef } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, RefreshCw } from 'lucide-react';
import {
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
} from 'firebase/auth';
import {
  auth,
  formatAuthErrorMessage,
  getShortAuthErrorRef,
} from '../services/googleAuth';

const androidOAuthProvider = new GoogleAuthProvider();
androidOAuthProvider.setCustomParameters({
  prompt: 'select_account',
});

function buildJoyEarnAuthDeepLink(params: Record<string, string>): string {
  const hash = new URLSearchParams(params).toString();
  return `joyearn://auth#${hash}`;
}

export const AndroidOAuthBridgePage: React.FC = () => {
  const [status, setStatus] = useState<'ready' | 'signing_in' | 'redirecting' | 'error'>('ready');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorRef, setErrorRef] = useState<string | null>(null);
  const [returnDeepLink, setReturnDeepLink] = useState<string | null>(null);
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
    setReturnDeepLink(deepLink);
    setStatus('redirecting');
    window.location.href = deepLink;
  };

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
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
      const result = await signInWithPopup(auth, androidOAuthProvider);
      forwardCredentialToApp(result);
    } catch (err: any) {
      const code = String(err?.code || '').toLowerCase();
      const lowerMsg = String(err?.message || '').toLowerCase();

      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/cancelled-popup-request' ||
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

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-500 via-pink-600 to-amber-500 p-4">
      <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border-4 border-white/80 text-center space-y-5">
        <div className="space-y-2">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-tr from-rose-500 to-pink-500 flex items-center justify-center text-3xl shadow-lg">
            🌸
          </div>
          <h1 className="font-black text-xl text-slate-900">JoyEarn Google Sign-In</h1>
          <p className="text-xs text-slate-500">
            Securely verify your Google account and return directly to the JoyEarn app.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-2xl text-left flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs font-semibold text-red-700 leading-relaxed">{errorMsg}</p>
              {errorRef && (
                <p className="text-[10px] font-mono text-red-500">Ref: {errorRef}</p>
              )}
            </div>
          </div>
        )}

        {status === 'redirecting' && returnDeepLink ? (
          <div className="space-y-3">
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2 text-left text-xs font-bold text-emerald-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Google account verified! Returning to JoyEarn...</span>
            </div>
            <a
              href={returnDeepLink}
              className="w-full h-12 bg-gradient-to-r from-rose-500 to-pink-600 text-white font-extrabold rounded-2xl flex items-center justify-center text-sm shadow-md"
            >
              Return to JoyEarn App
            </a>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleStartGoogleAuth}
            disabled={status === 'signing_in'}
            className="w-full h-13 px-4 bg-white hover:bg-slate-50 text-slate-800 font-bold rounded-2xl border-2 border-slate-200 shadow-md flex items-center justify-center gap-3 disabled:opacity-70"
          >
            {status === 'signing_in' ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-rose-600" />
                <span className="text-sm font-bold text-rose-600">Opening Google Sign-In...</span>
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
                <span className="text-sm font-extrabold text-slate-800">Continue with Google</span>
              </>
            )}
          </button>
        )}

        <a
          href={buildJoyEarnAuthDeepLink({ cancelled: '1' })}
          className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Cancel & Return to JoyEarn</span>
        </a>
      </div>
    </div>
  );
};

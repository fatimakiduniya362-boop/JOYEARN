import React from 'react';
import { soundService } from '../services/soundService';

interface OnboardingGoogleModalProps {
  onContinueWithGoogle: () => void;
  seniorMode: boolean;
}

export const OnboardingGoogleModal: React.FC<OnboardingGoogleModalProps> = ({
  onContinueWithGoogle,
  seniorMode
}) => {
  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-[#090812]/90 backdrop-blur-sm p-5 overflow-y-auto animate-fade-in">
      <div className="w-full max-w-[390px] rounded-[28px] border border-white/12 bg-white/[0.04] backdrop-blur-xl px-6 py-9 text-center shadow-[0_28px_80px_-16px_rgba(0,0,0,0.85)] space-y-8 my-auto text-white">
        {/* JoyEarn Logo & App Name */}
        <div className="flex flex-col items-center text-center">
          <div className="relative mb-4 flex h-[76px] w-[76px] items-center justify-center rounded-[22px] bg-gradient-to-br from-pink-500 via-rose-500 to-purple-600 p-[1px] shadow-[0_14px_34px_-6px_rgba(236,72,153,0.55)]">
            <div className="flex h-full w-full items-center justify-center rounded-[21px] bg-[#130f22]/90">
              <svg className="h-10 w-10" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <defs>
                  <linearGradient id="joyearn-onboard-logo-grad" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#F472B6" />
                    <stop offset="52%" stopColor="#EC4899" />
                    <stop offset="100%" stopColor="#A855F7" />
                  </linearGradient>
                </defs>
                <path
                  d="M24 6C26.2 13.6 31.4 18.8 39 21C31.4 23.2 26.2 28.4 24 36C21.8 28.4 16.6 23.2 9 21C16.6 18.8 21.8 13.6 24 6Z"
                  fill="url(#joyearn-onboard-logo-grad)"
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
          <h2 className="font-display text-[30px] font-extrabold tracking-tight leading-none text-white">
            JOY <span className="bg-gradient-to-r from-pink-400 via-fuchsia-400 to-purple-400 bg-clip-text text-transparent">EARN</span>
          </h2>
        </div>

        {/* Single Login Option: Continue with Google */}
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            onContinueWithGoogle();
          }}
          className="w-full h-[54px] px-5 bg-white hover:bg-slate-100 active:scale-[0.985] text-slate-900 font-semibold rounded-2xl border border-white/80 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.6)] flex items-center justify-center gap-3 text-[15px] cursor-pointer transition-all"
        >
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
          <span>{seniorMode ? 'گوگل کے ساتھ جاری رکھیں' : 'Continue with Google'}</span>
        </button>
      </div>
    </div>
  );
};

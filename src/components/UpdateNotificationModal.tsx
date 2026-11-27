import React from 'react';
import {
  Sparkles,
  Download,
  ExternalLink,
  ShieldAlert,
  CheckCircle2,
  X,
  Clock,
} from 'lucide-react';
import { AppUpdateEvaluation, openPlayStoreUpdate } from '../services/appUpdateService';
import { soundService } from '../services/soundService';

interface UpdateNotificationModalProps {
  isOpen: boolean;
  evaluation: AppUpdateEvaluation;
  seniorMode?: boolean;
  onDismissOptional: (version: string) => void;
  onClose?: () => void;
}

export const UpdateNotificationModal: React.FC<UpdateNotificationModalProps> = ({
  isOpen,
  evaluation,
  seniorMode = false,
  onDismissOptional,
  onClose,
}) => {
  if (!isOpen || !evaluation.hasUpdate) return null;

  const isCritical = evaluation.isMandatory;

  const handleUpdateNow = () => {
    soundService.playClick();
    openPlayStoreUpdate(evaluation.playStoreUrl);
  };

  const handleLater = () => {
    if (isCritical) return;
    soundService.playClick();
    onDismissOptional(evaluation.latestVersion);
    onClose?.();
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200"
      onClick={isCritical ? undefined : handleLater}
      role="dialog"
      aria-modal="true"
      aria-labelledby="joyearn-update-title"
    >
      <div
        className={`w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl border-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-white ${
          isCritical ? 'border-rose-500' : 'border-emerald-500'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Banner */}
        <div
          className={`p-4 text-white flex items-start justify-between gap-3 ${
            isCritical
              ? 'bg-gradient-to-r from-rose-600 via-red-600 to-orange-600'
              : 'bg-gradient-to-r from-emerald-600 via-teal-500 to-sky-600'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center shrink-0 shadow-inner">
              {isCritical ? (
                <ShieldAlert className="w-6 h-6 text-white" />
              ) : (
                <Sparkles className="w-6 h-6 text-white" />
              )}
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider bg-black/25 px-2 py-0.5 rounded-md inline-block mb-1">
                {isCritical
                  ? seniorMode
                    ? 'ضروری سیکیورٹی اپ ڈیٹ'
                    : 'Critical Required Update'
                  : seniorMode
                  ? 'نئی اپ ڈیٹ دستیاب ہے'
                  : 'Google Play Release'}
              </span>
              <h2 id="joyearn-update-title" className="font-black text-base leading-tight">
                {evaluation.releaseTitle || 'New JoyEarn Update Available!'}
              </h2>
            </div>
          </div>

          {!isCritical && (
            <button
              type="button"
              onClick={handleLater}
              aria-label="Dismiss update notification"
              className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white shrink-0 tap-bounce"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-4 space-y-3.5">
          {/* Version Pill Bar */}
          <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">
                {seniorMode ? 'موجودہ ورژن' : 'Installed'}
              </span>
              <strong className="font-mono text-slate-700 dark:text-slate-300">
                v{evaluation.currentVersion}
              </strong>
            </div>
            <span className="text-slate-400 font-black">→</span>
            <div className="text-right">
              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase block">
                {seniorMode ? 'نیا ورژن' : 'Latest'}
              </span>
              <strong className="font-mono text-emerald-600 dark:text-emerald-400">
                v{evaluation.latestVersion}
              </strong>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {evaluation.releaseMessage}
          </p>

          {evaluation.changelog.length > 0 && (
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                {seniorMode ? 'اس اپ ڈیٹ میں نیا کیا ہے' : "What's New"}
              </span>
              <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-200">
                {evaluation.changelog.map((line, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span className="leading-snug">{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {evaluation.releaseDate && (
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-semibold">
              <Clock className="w-3.5 h-3.5" />
              <span>Released: {evaluation.releaseDate}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={handleUpdateNow}
              className={`w-full py-3 rounded-2xl font-black text-xs text-white shadow-lg flex items-center justify-center gap-2 tap-bounce ${
                isCritical
                  ? 'bg-gradient-to-r from-rose-600 to-orange-600 hover:brightness-105'
                  : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-105'
              }`}
            >
              <Download className="w-4 h-4" />
              <span>
                {isCritical
                  ? seniorMode
                    ? 'ابھی اپ ڈیٹ کریں (Google Play)'
                    : 'Update Now on Google Play'
                  : seniorMode
                  ? 'اپ ڈیٹ دیکھیں / اپ ڈیٹ کریں'
                  : 'View Update'}
              </span>
              <ExternalLink className="w-3.5 h-3.5 opacity-85" />
            </button>

            {!isCritical && (
              <button
                type="button"
                onClick={handleLater}
                className="w-full py-2.5 rounded-2xl font-bold text-xs text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 tap-bounce"
              >
                {seniorMode ? 'بعد میں یاد دلائیں' : 'Later'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

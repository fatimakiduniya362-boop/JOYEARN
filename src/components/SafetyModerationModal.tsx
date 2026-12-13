import React, { useEffect, useState } from 'react';
import {
  X,
  ShieldCheck,
  Copyright,
  Ban,
  MessageSquareWarning,
  CheckCircle2,
  AlertCircle,
  Unlock,
  Send,
} from 'lucide-react';
import { AppUser } from '../types';
import {
  ContentAppealRecord,
  getBlockedCreators,
  getLocalSubmittedAppeals,
  submitContentAppeal,
  submitCopyrightComplaint,
  unblockCreator,
} from '../services/vlogService';
import { soundService } from '../services/soundService';
import { ensureAuthenticatedFirebaseUser } from '../services/googleAuth';

export const SAFE_MODE_AGE_KEY = 'joyearn_safe_mode_age_13_plus';

export function getSafeModeEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const val = localStorage.getItem(SAFE_MODE_AGE_KEY);
    return val === null ? true : val === 'true';
  } catch {
    return true;
  }
}

interface SafetyModerationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: AppUser | null;
  initialTab?: 'guidelines' | 'copyright' | 'blocked' | 'appeals';
  initialVlogId?: string;
  initialVlogTitle?: string;
  onUnblockedCreator?: (creatorUid: string) => void;
  onSafeModeChange?: (enabled: boolean) => void;
  onRequireAuth?: () => void;
  seniorMode?: boolean;
}

export const SafetyModerationModal: React.FC<SafetyModerationModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  initialTab = 'guidelines',
  initialVlogId = '',
  initialVlogTitle = '',
  onUnblockedCreator,
  onSafeModeChange,
  onRequireAuth,
  seniorMode = false,
}) => {
  const [activeTab, setActiveTab] = useState<'guidelines' | 'copyright' | 'blocked' | 'appeals'>(
    initialTab
  );
  const [safeMode, setSafeMode] = useState<boolean>(() => getSafeModeEnabled());
  const [blockedList, setBlockedList] = useState<string[]>([]);
  const [appeals, setAppeals] = useState<ContentAppealRecord[]>([]);

  // Copyright form
  const [crVlogId, setCrVlogId] = useState(initialVlogId);
  const [crDesc, setCrDesc] = useState('');
  const [crRefUrl, setCrRefUrl] = useState('');
  const [submittingCr, setSubmittingCr] = useState(false);

  // Appeal form
  const [apVlogId, setApVlogId] = useState(initialVlogId);
  const [apReason, setApReason] = useState('');
  const [submittingAp, setSubmittingAp] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab(initialTab);
    setCrVlogId(initialVlogId);
    setApVlogId(initialVlogId);
    setBlockedList(getBlockedCreators());
    setAppeals(getLocalSubmittedAppeals(currentUser?.uid));
    setErrorMsg(null);
    setSuccessMsg(null);
  }, [isOpen, initialTab, initialVlogId, currentUser?.uid]);

  if (!isOpen) return null;

  const handleToggleSafeMode = () => {
    soundService.playClick();
    const next = !safeMode;
    setSafeMode(next);
    try {
      localStorage.setItem(SAFE_MODE_AGE_KEY, String(next));
    } catch {}
    onSafeModeChange?.(next);
    setSuccessMsg(next ? 'Age-Appropriate Safe Filter enabled.' : 'Safe Filter set to standard.');
  };

  const handleUnblock = (uidToUnblock: string) => {
    soundService.playClick();
    const next = unblockCreator(uidToUnblock);
    setBlockedList(next);
    onUnblockedCreator?.(uidToUnblock);
    setSuccessMsg('Creator unblocked.');
  };

  const handleSubmitCopyright = async (e: React.FormEvent) => {
    e.preventDefault();
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'submit a copyright claim');
    if (!authCheck.ok || !authCheck.user) {
      setErrorMsg(authCheck.error || 'Please sign in to your JoyEarn account to submit a claim.');
      onRequireAuth?.();
      return;
    }
    setSubmittingCr(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await submitCopyrightComplaint({
        vlogId: crVlogId.trim() || 'unspecified_video',
        claimantUid: authCheck.user.uid,
        claimantName: currentUser?.displayName || authCheck.user.displayName || 'JoyEarn User',
        originalWorkDescription: crDesc,
        referenceUrl: crRefUrl.trim() || undefined,
      });
      if (!res.success) {
        setErrorMsg(res.error || 'Could not submit copyright complaint.');
        return;
      }
      setCrDesc('');
      setCrRefUrl('');
      setSuccessMsg('Copyright complaint submitted for moderation review.');
    } finally {
      setSubmittingCr(false);
    }
  };

  const handleSubmitAppeal = async (e: React.FormEvent) => {
    e.preventDefault();
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'submit an appeal');
    if (!authCheck.ok || !authCheck.user) {
      setErrorMsg(authCheck.error || 'Please sign in to your JoyEarn account to submit an appeal.');
      onRequireAuth?.();
      return;
    }
    setSubmittingAp(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await submitContentAppeal({
        vlogId: apVlogId.trim(),
        creatorUid: authCheck.user.uid,
        creatorName: currentUser?.displayName || authCheck.user.displayName || 'JoyEarn Creator',
        reason: apReason,
      });
      if (!res.success || !res.appeal) {
        setErrorMsg(res.error || 'Could not submit appeal.');
        return;
      }
      setAppeals((prev) => [res.appeal!, ...prev]);
      setApReason('');
      setSuccessMsg('Content appeal submitted and queued for review.');
    } finally {
      setSubmittingAp(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[105] bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-pink-100 max-h-[90vh] flex flex-col overflow-hidden"
      >
        <div className="px-5 py-4 bg-gradient-to-r from-[#ec0078] to-pink-500 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5" />
            <div>
              <h2 className="text-base font-black leading-tight">
                {seniorMode ? 'سیفٹی اور ماڈریشن سینٹر' : 'Safety, Copyright & Appeals'}
              </h2>
              <p className="text-[11px] text-pink-100">
                All-ages protection, blocked creators &amp; creator appeals
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Safety Center"
            className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-4 py-2.5 bg-pink-50/70 border-b border-pink-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          {(
            [
              { id: 'guidelines', label: 'Safety Rules', Icon: ShieldCheck },
              { id: 'copyright', label: 'Copyright', Icon: Copyright },
              { id: 'blocked', label: `Blocked (${blockedList.length})`, Icon: Ban },
              { id: 'appeals', label: 'Appeals', Icon: MessageSquareWarning },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                soundService.playClick();
                setActiveTab(id);
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`min-h-[38px] px-3 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                activeTab === id
                  ? 'bg-[#ec0078] text-white'
                  : 'bg-white text-[#831843] border border-pink-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {errorMsg && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
          {successMsg && (
            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {activeTab === 'guidelines' && (
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl border border-pink-200 bg-pink-50/50 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-xs font-black text-slate-900">
                    Age-Appropriate Content Filter (Safe Mode)
                  </h3>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Strictly filters reported items and enforces family-safe discovery across feeds.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleToggleSafeMode}
                  className={`px-4 py-2 rounded-full text-xs font-black shrink-0 ${
                    safeMode ? 'bg-[#ec0078] text-white' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {safeMode ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className="space-y-2 text-xs text-slate-700">
                <div className="p-3 rounded-2xl border border-slate-200">
                  <p className="font-extrabold text-slate-900">1. Respectful &amp; Family-Friendly</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Zero tolerance for nudity, suggestive content, profanity, hate speech, harassment, or dangerous stunts.
                  </p>
                </div>
                <div className="p-3 rounded-2xl border border-slate-200">
                  <p className="font-extrabold text-slate-900">2. Original Creator Rights</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Only upload videos and audio that you recorded or have permission to share.
                  </p>
                </div>
                <div className="p-3 rounded-2xl border border-slate-200">
                  <p className="font-extrabold text-slate-900">3. Auto-Hide &amp; Moderation</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Videos receiving 3+ safety reports are automatically hidden pending moderation review and creator appeal.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'copyright' && (
            <form onSubmit={handleSubmitCopyright} className="space-y-3">
              <p className="text-xs text-slate-600">
                Report unauthorized re-uploads of your original video or audio content.
              </p>
              {initialVlogTitle && (
                <p className="text-xs font-bold text-[#831843] bg-pink-50 px-3 py-2 rounded-xl">
                  Target Video: {initialVlogTitle}
                </p>
              )}
              <input
                type="text"
                value={crVlogId}
                onChange={(e) => setCrVlogId(e.target.value)}
                placeholder="Video ID or link (e.g. vlog_...)"
                className="w-full rounded-xl border border-pink-200 px-3 py-2.5 text-xs text-slate-900 outline-hidden focus:border-[#ec0078]"
              />
              <textarea
                rows={3}
                required
                value={crDesc}
                onChange={(e) => setCrDesc(e.target.value)}
                placeholder="Describe your original work and how it was used without permission (min 10 chars)..."
                className="w-full rounded-xl border border-pink-200 px-3 py-2 text-xs text-slate-900 outline-hidden focus:border-[#ec0078] resize-none"
              />
              <input
                type="url"
                value={crRefUrl}
                onChange={(e) => setCrRefUrl(e.target.value)}
                placeholder="Reference link to original work (optional https://...)"
                className="w-full rounded-xl border border-pink-200 px-3 py-2.5 text-xs text-slate-900 outline-hidden focus:border-[#ec0078]"
              />
              <button
                type="submit"
                disabled={submittingCr}
                className="w-full min-h-[44px] rounded-xl bg-[#ec0078] text-white text-xs font-black flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submittingCr ? 'Submitting...' : 'Submit Copyright Complaint'}</span>
              </button>
            </form>
          )}

          {activeTab === 'blocked' && (
            <div className="space-y-2.5">
              {blockedList.length === 0 ? (
                <div className="py-10 text-center space-y-2 bg-pink-50/40 rounded-2xl border border-pink-100">
                  <Ban className="w-8 h-8 text-pink-300 mx-auto" />
                  <p className="text-sm font-bold text-slate-800">No Blocked Creators</p>
                  <p className="text-xs text-slate-500">
                    Creators you block will appear here so you can manage or unblock them anytime.
                  </p>
                </div>
              ) : (
                blockedList.map((blockedUid) => (
                  <div
                    key={blockedUid}
                    className="p-3 rounded-2xl border border-slate-200 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-slate-900 truncate">
                        Creator ID: {blockedUid}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Hidden from your public video feeds
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleUnblock(blockedUid)}
                      className="px-3 py-1.5 rounded-xl bg-pink-50 hover:bg-pink-100 text-[#ec0078] text-xs font-extrabold flex items-center gap-1 shrink-0"
                    >
                      <Unlock className="w-3.5 h-3.5" />
                      <span>Unblock</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'appeals' && (
            <div className="space-y-4">
              <form onSubmit={handleSubmitAppeal} className="space-y-2.5">
                <p className="text-xs text-slate-600">
                  If your video was rejected or hidden by reports and meets all Community Guidelines, submit an appeal below.
                </p>
                <input
                  type="text"
                  required
                  value={apVlogId}
                  onChange={(e) => setApVlogId(e.target.value)}
                  placeholder="Your Video ID (e.g. vlog_...)"
                  className="w-full rounded-xl border border-pink-200 px-3 py-2.5 text-xs text-slate-900 outline-hidden focus:border-[#ec0078]"
                />
                <textarea
                  rows={3}
                  required
                  value={apReason}
                  onChange={(e) => setApReason(e.target.value)}
                  placeholder="Explain why your video complies with JoyEarn Safety Guidelines (min 10 chars)..."
                  className="w-full rounded-xl border border-pink-200 px-3 py-2 text-xs text-slate-900 outline-hidden focus:border-[#ec0078] resize-none"
                />
                <button
                  type="submit"
                  disabled={submittingAp}
                  className="w-full min-h-[44px] rounded-xl bg-[#ec0078] text-white text-xs font-black flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submittingAp ? 'Submitting...' : 'Submit Content Appeal'}</span>
                </button>
              </form>

              {appeals.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-extrabold text-slate-800">Submitted Appeals</h4>
                  {appeals.map((a) => (
                    <div
                      key={a.id}
                      className="p-3 rounded-2xl border border-pink-100 bg-pink-50/40 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 truncate">{a.vlogId}</span>
                        <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold uppercase">
                          {a.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600">{a.reason}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

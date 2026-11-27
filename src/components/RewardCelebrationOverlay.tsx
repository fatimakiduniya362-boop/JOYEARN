import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Clock, Sparkles, AlertTriangle, X } from 'lucide-react';
import { soundService } from '../services/soundService';

export interface RewardCelebrationPayload {
  id: string;
  status: 'committed' | 'queued_offline' | 'rejected' | 'duplicate';
  points: number;
  reason: string;
  txId?: string;
}

interface RewardCelebrationOverlayProps {
  reward: RewardCelebrationPayload | null;
  reducedMotion?: boolean;
  onDismiss: () => void;
}

/**
 * Displays verified reward feedback STRICTLY after ledger/backend confirmation.
 * - status === 'committed': celebratory +Points pop + optional sound (muted respected)
 * - status === 'queued_offline': honest "Reward Pending Verification" notice (NO celebratory sound/confetti)
 * - status === 'rejected' / 'duplicate': clean warning notice (0 celebratory effects)
 */
export const RewardCelebrationOverlay: React.FC<RewardCelebrationOverlayProps> = ({
  reward,
  reducedMotion = false,
  onDismiss,
}) => {
  useEffect(() => {
    if (!reward) return;

    if (reward.status === 'committed' && reward.points > 0 && !soundService.getMuted()) {
      if (reward.points >= 50) {
        soundService.playFanfare();
      } else {
        soundService.playCoin();
      }
    }

    const timer = setTimeout(() => {
      onDismiss();
    }, reward.status === 'committed' ? 3800 : 4200);
    return () => clearTimeout(timer);
  }, [reward?.id]);

  if (!reward) return null;

  const isCommitted = reward.status === 'committed';
  const isPending = reward.status === 'queued_offline';

  return (
    <AnimatePresence>
      <div
        className="fixed inset-x-0 top-16 z-50 flex flex-col items-center pointer-events-none px-4"
        aria-live="polite"
        role="status"
      >
        {isCommitted && !reducedMotion && (
          <motion.div
            key={`float_${reward.id}`}
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: [0, 1, 1, 0], y: [-4, -26, -42, -56], scale: [0.9, 1.06, 1, 0.96] }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            className="mb-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-black text-sm shadow-lg border border-white/60 flex items-center gap-1"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>+{reward.points.toLocaleString()} Pts</span>
          </motion.div>
        )}

        <motion.div
          key={reward.id}
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.94 }}
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.95 }}
          transition={{ duration: reducedMotion ? 0.12 : 0.25, ease: 'easeOut' }}
          className={`pointer-events-auto w-full max-w-sm rounded-2xl p-3.5 shadow-2xl border backdrop-blur-md flex items-start gap-3 ${
            isCommitted
              ? 'bg-gradient-to-r from-purple-700 via-indigo-700 to-pink-600 text-white border-amber-300/60'
              : isPending
              ? 'bg-amber-950/95 text-amber-100 border-amber-400/60'
              : 'bg-slate-900/95 text-rose-100 border-rose-400/60'
          }`}
        >
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isCommitted
                ? 'bg-amber-400 text-slate-950'
                : isPending
                ? 'bg-amber-500/20 text-amber-300'
                : 'bg-rose-500/20 text-rose-300'
            }`}
          >
            {isCommitted ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : isPending ? (
              <Clock className="w-5 h-5" />
            ) : (
              <AlertTriangle className="w-5 h-5" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-black text-sm">
                {isCommitted
                  ? `+${reward.points.toLocaleString()} Points • Reward Earned!`
                  : isPending
                  ? 'Reward Pending Verification'
                  : reward.status === 'duplicate'
                  ? 'Already Claimed'
                  : 'Reward Not Credited'}
              </span>
            </div>
            <p className="text-[11px] opacity-90 mt-0.5 leading-snug">
              {isCommitted
                ? `Task Completed Successfully! (${reward.reason})`
                : isPending
                ? `${reward.reason} — Saved securely in local queue and will verify once online.`
                : reward.reason}
            </p>
            {reward.txId && (
              <p className="text-[9px] font-mono opacity-75 mt-1 truncate">
                Ref: {reward.txId}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss reward notification"
            className="p-1 rounded-lg hover:bg-white/15 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

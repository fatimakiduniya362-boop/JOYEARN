import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Sparkles,
  Trophy,
  Lock,
  CheckCircle2,
  PlayCircle,
  AlertTriangle,
  Star,
  X,
  Pause,
  Lightbulb,
  FastForward,
  Gamepad2,
  Heart,
  Play,
} from 'lucide-react';
import { getLocalDateKey } from '../services/learningStreakService';
import { hapticService } from '../services/haptics';
import { GameProgressEvent, GameTaskItem } from '../services/gameTasksService';
import { AdBannerSlot } from './AdBannerSlot';
import { adMobManager } from '../services/adMobService';
import {
  MazeDirection,
  MazeHintResult,
  MazePlayState,
  TOTAL_MAZE_LEVELS,
  calculateMazeStars,
  createMazeLevelState,
  getMazeHintPath,
  getStepDirectionTowardTile,
  grantExtraMazeMoves,
  movePlayer,
} from '../services/treasureMazeEngine';
import {
  TREASURE_MAZE_DAILY_REWARD_COINS,
  TREASURE_MAZE_DAILY_REWARD_XP,
  TREASURE_MAZE_MAX_BONUS_ADS_PER_DAY,
  TREASURE_MAZE_WATCH_AD_BONUS_COINS,
  TREASURE_MAZE_WATCH_AD_BONUS_XP,
  TreasureMazeProfileState,
  buildMazeLeaderboard,
  getTotalStarsEarned,
  loadTreasureMazeProfile,
  saveTreasureMazeProfile,
  syncAchievementsFromProfile,
} from '../services/treasureMazeStorage';
import {
  executeAdGatedMazeBonusClaim,
  maybeShowMazeLevelInterstitial,
  showTreasureMazeRewardedAd,
} from '../services/treasureMazeAdService';

import {
  TreasureMazeAnimatedMenuScene,
} from './TreasureMazeAnimatedMenuScene';

interface TreasureMazeGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  userUid?: string;
  userEmail?: string | null;
  userName?: string;
  hasAdFree?: boolean;
  reducedMotion?: boolean;
  gameTasks?: GameTaskItem[];
  onClaimGameTask?: (taskId: string) => void;
  onGameProgressEvent?: (event: GameProgressEvent) => void;
  onNonCashRewardGranted?: () => void;
  onVerifiedRewardedAd?: (verified: import('./AdMobRewardedModal').VerifiedRewardedAdCallbackPayload) => void;
}

type MazeScreen = 'menu' | 'play';
type MazeSubModal =
  | null
  | 'rules'
  | 'leaderboard'
  | 'achievements'
  | 'bonus_ad'
  | 'spin_win'
  | 'settings'
  | 'levels'
  | 'pause'
  | 'skip_ad';

const GAMEPLAY_ART_SRC = '/assets/aistudio/Treasure_Maze_Escape_Adventure_d8eb6bec.png';

function getMidnightCountdownString(now: Date = new Date()): string {
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    0
  );
  const diffSec = Math.max(0, Math.floor((nextMidnight.getTime() - now.getTime()) / 1000));
  const h = Math.floor(diffSec / 3600);
  const m = Math.floor((diffSec % 3600) / 60);
  const s = diffSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const TreasureMazeGameModal: React.FC<TreasureMazeGameModalProps> = ({
  isOpen,
  onClose,
  userUid,
  userEmail = null,
  userName = 'Explorer',
  hasAdFree = false,
  reducedMotion = false,
  gameTasks = [],
  onClaimGameTask,
  onGameProgressEvent,
  onNonCashRewardGranted,
  onVerifiedRewardedAd,
}) => {
  const [profile, setProfile] = useState<TreasureMazeProfileState>(() =>
    loadTreasureMazeProfile(userUid)
  );
  const [screen, setScreen] = useState<MazeScreen>('menu');
  const [subModal, setSubModal] = useState<MazeSubModal>(null);
  const [playState, setPlayState] = useState<MazePlayState | null>(null);
  const [countdown, setCountdown] = useState<string>(() => getMidnightCountdownString());
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [rewardBurst, setRewardBurst] = useState<{ label: string; id: number } | null>(null);

  // Ad-gated Daily Reward, Watch Ad Bonus & Skip Level states
  const [adBusy, setAdBusy] = useState(false);
  const [adFeedback, setAdFeedback] = useState<{ tone: 'error' | 'success'; text: string } | null>(
    null
  );
  const [skipAdFeedback, setSkipAdFeedback] = useState<string | null>(null);
  const [hintsRemaining, setHintsRemaining] = useState(1);
  const [hintPath, setHintPath] = useState<MazeHintResult | null>(null);
  const [stepAnimKey, setStepAnimKey] = useState(0);
  const [scoreBumpKey, setScoreBumpKey] = useState(0);
  const [coinBumpKey, setCoinBumpKey] = useState(0);
  const [doorUnlockFlash, setDoorUnlockFlash] = useState(false);
  const [chestOpenFlashId, setChestOpenFlashId] = useState<string | null>(null);
  const [levelTransitioning, setLevelTransitioning] = useState(false);
  const [pickupCallout, setPickupCallout] = useState<{ text: string; id: number } | null>(null);
  const [spinAngle, setSpinAngle] = useState(0);
  const [spinningWheel, setSpinningWheel] = useState(false);

  const sessionWinsRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Sync profile if uid switches
  useEffect(() => {
    setProfile(loadTreasureMazeProfile(userUid));
  }, [userUid]);

  // Persist profile automatically whenever updated
  useEffect(() => {
    saveTreasureMazeProfile(userUid, profile);
  }, [profile, userUid]);

  // Live Daily Tasks midnight countdown timer
  useEffect(() => {
    if (!isOpen) return;
    setCountdown(getMidnightCountdownString());
    const id = setInterval(() => {
      setCountdown(getMidnightCountdownString());
    }, 1000);
    return () => clearInterval(id);
  }, [isOpen]);

  const effectiveReducedMotion =
    profile.settings.reducedMotionOverride !== null
      ? profile.settings.reducedMotionOverride
      : reducedMotion;

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 3200);
  }, []);

  const triggerBurst = useCallback((label: string) => {
    setRewardBurst({ label, id: Date.now() });
    setTimeout(() => setRewardBurst(null), 1500);
  }, []);

  const showPickupCallout = useCallback((text: string) => {
    const id = Date.now();
    setPickupCallout({ text, id });
    setTimeout(() => {
      setPickupCallout((prev) => (prev?.id === id ? null : prev));
    }, 950);
  }, []);

  const playTone = useCallback(
    (freq: number, duration = 0.08, type: OscillatorType = 'sine', gainVal = 0.06) => {
      if (!profile.settings.soundEnabled || typeof window === 'undefined') return;
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') void ctx.resume();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(gainVal, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
      } catch {}
    },
    [profile.settings.soundEnabled]
  );

  // Determine featured Daily Task for the Menu Daily Tasks panel (default to Complete 3 Mazes)
  const mazeTasks = useMemo(
    () => gameTasks.filter((t) => t.gameId === 'treasure_maze'),
    [gameTasks]
  );

  const activeMenuTask = useMemo(() => {
    const primary = mazeTasks.find((t) => t.id === 'maze_complete_3_daily');
    if (primary && primary.status !== 'claimed') return primary;
    return (
      mazeTasks.find((t) => t.status === 'ready_to_claim') ||
      mazeTasks.find((t) => t.status === 'in_progress') ||
      primary || {
        id: 'maze_complete_3_daily',
        gameId: 'treasure_maze' as const,
        gameName: 'Treasure Maze Escape',
        gameEmoji: '🗝️',
        cadence: 'daily' as const,
        isNew: true,
        title: 'Complete 3 Mazes',
        instructions: 'Escape 3 Treasure Mazes today.',
        currentProgress: Math.min(3, profile.totalMazesCompleted),
        targetProgress: 3,
        rewardPoints: 50,
        periodKey: getLocalDateKey(),
        deterministicTxId: `game_task_maze_complete_3_daily_${getLocalDateKey()}`,
        status: 'in_progress' as const,
        supportsBonusAd: true,
      }
    );
  }, [mazeTasks, profile.totalMazesCompleted]);

  // Preload AdMob formats when modal opens or level selection appears
  useEffect(() => {
    if (!isOpen) return;
    if (screen === 'menu' || subModal === 'levels') {
      adMobManager.preloadAllFormats();
    }
  }, [isOpen, screen, subModal]);

  const startMazeLevel = useCallback(
    (levelNumber: number, isDailyChallenge = false) => {
      const today = getLocalDateKey();
      const state = createMazeLevelState(levelNumber, {
        isDailyChallenge,
        dailyDateKey: isDailyChallenge ? today : undefined,
      });
      setLevelTransitioning(true);
      setPlayState(state);
      setHintsRemaining(1);
      setHintPath(null);
      setDoorUnlockFlash(false);
      setChestOpenFlashId(null);
      setSkipAdFeedback(null);
      setSubModal(null);
      setScreen('play');
      playTone(520, 0.09, 'triangle', 0.07);
      setTimeout(() => setLevelTransitioning(false), 200);
    },
    [playTone]
  );

  const handleMove = useCallback(
    (dir: MazeDirection) => {
      if (!playState || playState.status !== 'playing') return;
      const outcome = movePlayer(playState, dir);
      setPlayState(outcome.nextState);

      if (!outcome.moved) {
        playTone(170, 0.06, 'square', 0.03);
        return;
      }

      setHintPath(null);
      setStepAnimKey((k) => k + 1);
      if (outcome.nextState.score > playState.score) {
        setScoreBumpKey((k) => k + 1);
      }
      if (outcome.nextState.coinsEarnedInRun > playState.coinsEarnedInRun) {
        setCoinBumpKey((k) => k + 1);
      }

      if (outcome.collectedKey) {
        playTone(880, 0.14, 'triangle', 0.08);
        if (profile.settings.vibrationEnabled) hapticService.selection();
        onGameProgressEvent?.({ gameId: 'treasure_maze', type: 'key_collected', count: 1 });
        if (outcome.doorJustUnlocked) {
          setDoorUnlockFlash(true);
          onGameProgressEvent?.({ gameId: 'treasure_maze', type: 'door_unlocked', count: 1 });
          showPickupCallout('🗝️ Door Unlocked!');
          showToast('🗝️ Key Found! Exit Door & Treasure Chest Unlocked!');
        } else {
          showPickupCallout('🗝️ +1 Key');
          showToast('🗝️ Golden Key Collected!');
        }
      } else if (outcome.openedChest) {
        playTone(988, 0.16, 'triangle', 0.09);
        if (profile.settings.vibrationEnabled) hapticService.success();
        setChestOpenFlashId(outcome.openedChest.id);
        onGameProgressEvent?.({ gameId: 'treasure_maze', type: 'chest_unlocked', count: 1 });
        showPickupCallout(`+${outcome.openedChest.bonusCoins} Chest Coins!`);
        showToast(`🧰 Chest Opened! +${outcome.openedChest.bonusCoins} Coins`);
      } else if (outcome.blockedByLockedChest) {
        playTone(210, 0.12, 'sawtooth', 0.05);
        showToast(outcome.nextState.lastEventMessage || 'Collect all Keys first to open Chest!');
      } else if (outcome.collectedGem) {
        playTone(760, 0.09, 'sine', 0.06);
        onGameProgressEvent?.({ gameId: 'treasure_maze', type: 'gem_collected', count: 1 });
        showPickupCallout(`💎 +${outcome.collectedGem.points}`);
        showToast(`💎 Purple Gem +${outcome.collectedGem.points} Score!`);
      } else if (outcome.collectedCoin) {
        playTone(690, 0.07, 'sine', 0.05);
        showPickupCallout('+Coins');
        onGameProgressEvent?.({ gameId: 'treasure_maze', type: 'coin_collected', count: 1 });
      } else if (outcome.blockedByLockedExit) {
        playTone(220, 0.12, 'sawtooth', 0.05);
        showToast(outcome.nextState.lastEventMessage || 'Find all Golden Keys first!');
      } else {
        playTone(340, 0.03, 'sine', 0.025);
      }

      if (outcome.collectedKey || outcome.openedChest || outcome.collectedGem) {
        setProfile((prev) => ({
          ...prev,
          totalKeysCollected: prev.totalKeysCollected + (outcome.collectedKey ? 1 : 0),
          totalChestsUnlocked: prev.totalChestsUnlocked + (outcome.openedChest ? 1 : 0),
          totalGemsCollected: prev.totalGemsCollected + (outcome.collectedGem ? 1 : 0),
        }));
      }

      if (outcome.completedMaze) {
        const wonState = outcome.nextState;
        const stars = calculateMazeStars(wonState.moves, wonState.parMoves);
        const today = getLocalDateKey();
        playTone(1046, 0.25, 'triangle', 0.1);
        if (profile.settings.vibrationEnabled) hapticService.heavy();

        sessionWinsRef.current += 1;

        setProfile((prev) => {
          const prevStars = prev.levelStars[wonState.levelNumber] || 0;
          const prevLvlBest = prev.levelBestScores[wonState.levelNumber] || 0;
          const draft: TreasureMazeProfileState = {
            ...prev,
            coins: prev.coins + wonState.coinsEarnedInRun,
            bestScore: Math.max(prev.bestScore, wonState.score),
            lastScore: wonState.score,
            currentLevel: wonState.levelNumber,
            activityXpEarned: (prev.activityXpEarned || 0) + wonState.coinsEarnedInRun,
            highestUnlockedLevel: wonState.isDailyChallenge
              ? prev.highestUnlockedLevel
              : Math.min(
                  TOTAL_MAZE_LEVELS,
                  Math.max(prev.highestUnlockedLevel, wonState.levelNumber + 1)
                ),
            levelStars: wonState.isDailyChallenge
              ? prev.levelStars
              : {
                  ...prev.levelStars,
                  [wonState.levelNumber]: Math.max(prevStars, stars),
                },
            levelBestScores: wonState.isDailyChallenge
              ? prev.levelBestScores
              : {
                  ...prev.levelBestScores,
                  [wonState.levelNumber]: Math.max(prevLvlBest, wonState.score),
                },
            totalMazesCompleted: prev.totalMazesCompleted + 1,
            dailyChallengeCompletedDate: wonState.isDailyChallenge
              ? today
              : prev.dailyChallengeCompletedDate,
          };

          const achSync = syncAchievementsFromProfile(draft);
          if (achSync.newlyUnlockedCoins > 0) {
            triggerBurst(`+${achSync.newlyUnlockedCoins} Coins (${achSync.newlyUnlockedNames[0]})`);
          }
          return {
            ...draft,
            coins: draft.coins + achSync.newlyUnlockedCoins,
            achievements: achSync.achievements,
          };
        });

        onGameProgressEvent?.({
          gameId: 'treasure_maze',
          type: 'maze_completed',
          levelNumber: wonState.levelNumber,
          score: wonState.score,
          stars,
          isDaily: wonState.isDailyChallenge,
        });

        triggerBurst(`+${wonState.coinsEarnedInRun} Maze Coins`);
        void maybeShowMazeLevelInterstitial(sessionWinsRef.current, userEmail);
      }
    },
    [
      onGameProgressEvent,
      playState,
      playTone,
      profile.settings.vibrationEnabled,
      showToast,
      showPickupCallout,
      triggerBurst,
      userEmail,
    ]
  );

  // Keyboard Arrow/WASD navigation while actively playing
  useEffect(() => {
    if (!isOpen || screen !== 'play' || subModal !== null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        handleMove('up');
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        handleMove('down');
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        handleMove('left');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        handleMove('right');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleMove, isOpen, screen, subModal]);

  // Ad-Gated Daily Reward / Watch Ad & Earn Bonus handler
  const handleAdGatedBonusClaim = async (mode: 'daily_reward' | 'watch_ad_bonus') => {
    if (adBusy) return;
    setAdBusy(true);
    setAdFeedback(null);

    try {
      const nonce = `maze_${mode}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const res = await executeAdGatedMazeBonusClaim({
        uid: userUid,
        mode,
        adNonce: nonce,
      });

      setProfile(res.updatedProfile);

      if (!res.granted) {
        setAdFeedback({ tone: 'error', text: res.message || 'No ad is available right now. Please try again shortly.' });
        return;
      }

      if (onVerifiedRewardedAd) {
        onVerifiedRewardedAd({
          txId: res.ledgerResult?.txId || nonce,
          format: 'rewarded',
          placement: `treasure_maze_${mode}`,
          sdkVerified: true,
          adStatus: 'reward_earned',
        });
      }

      playTone(988, 0.2, 'triangle', 0.09);
      if (profile.settings.vibrationEnabled) hapticService.success();
      setAdFeedback({ tone: 'success', text: res.message });
      triggerBurst(`+${res.coinsGranted} Coins & +${res.xpGranted} XP`);
      onNonCashRewardGranted?.();
    } finally {
      setAdBusy(false);
    }
  };

  // Ad-Gated Extra Moves rescue if player runs out of moves
  const handleWatchAdForExtraMoves = async () => {
    if (!playState || adBusy) return;
    setAdBusy(true);
    setAdFeedback(null);
    try {
      const res = await showTreasureMazeRewardedAd({
        placement: 'extra_moves_rescue',
        adNonce: `maze_rescue_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        uid: userUid,
      });
      if (res.status !== 'reward_earned' || !res.sdkVerified) {
        showToast(res.message || 'No ad is available right now. Please try again shortly.');
        return;
      }
      if (res.txId && onVerifiedRewardedAd) {
        onVerifiedRewardedAd({
          txId: res.txId,
          format: 'rewarded',
          placement: 'treasure_maze_extra_moves_rescue',
          sdkVerified: true,
          adStatus: 'reward_earned',
        });
      }
      setPlayState(grantExtraMazeMoves(playState, 14));
      showToast('+14 Extra Moves unlocked!');
    } finally {
      setAdBusy(false);
    }
  };

  // Real BFS Hint (1 free per level, then voluntary rewarded ad)
  const handleRevealHint = async () => {
    if (!playState || playState.status !== 'playing' || adBusy) return;
    const pathHint = getMazeHintPath(playState);
    if (!pathHint.targetTile) return;

    if (hintsRemaining > 0) {
      setHintsRemaining((h) => Math.max(0, h - 1));
      setHintPath(pathHint);
      playTone(740, 0.1, 'triangle', 0.07);
      const label =
        pathHint.targetKind === 'key'
          ? 'Golden Key path highlighted!'
          : pathHint.targetKind === 'chest'
          ? 'Treasure Chest path highlighted!'
          : 'Exit Door path highlighted!';
      showToast(`💡 ${label}`);
      return;
    }

    setAdBusy(true);
    try {
      const res = await showTreasureMazeRewardedAd({
        placement: 'maze_hint_reveal',
        adNonce: `maze_hint_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        uid: userUid,
      });
      if (res.status === 'reward_earned' && res.sdkVerified) {
        if (res.txId && onVerifiedRewardedAd) {
          onVerifiedRewardedAd({
            txId: res.txId,
            format: 'rewarded',
            placement: 'treasure_maze_hint_reveal',
            sdkVerified: true,
            adStatus: 'reward_earned',
          });
        }
        setHintPath(pathHint);
        playTone(740, 0.1, 'triangle', 0.07);
        showToast('💡 Compass Hint unlocked via Rewarded Ad!');
      } else {
        showToast(res.message || 'No ad is available right now. Please try again shortly.');
      }
    } finally {
      setAdBusy(false);
    }
  };

  // Approved Voluntary Ad-Gated Skip Level Flow
  const handleConfirmSkipLevelWithAd = async () => {
    if (!playState || adBusy) return;
    if (playState.levelNumber >= TOTAL_MAZE_LEVELS) {
      setSkipAdFeedback('You are already on the final Maze level!');
      return;
    }

    setAdBusy(true);
    setSkipAdFeedback(null);
    try {
      const res = await showTreasureMazeRewardedAd({
        placement: 'skip_level',
        adNonce: `maze_skip_${playState.levelNumber}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        uid: userUid,
      });

      if (res.status !== 'reward_earned' || !res.sdkVerified) {
        setSkipAdFeedback('Ad could not be completed. Level was NOT skipped.');
        return;
      }

      if (res.txId && onVerifiedRewardedAd) {
        onVerifiedRewardedAd({
          txId: res.txId,
          format: 'rewarded',
          placement: 'treasure_maze_skip_level',
          sdkVerified: true,
          adStatus: 'reward_earned',
        });
      }

      const nextLvl = Math.min(TOTAL_MAZE_LEVELS, playState.levelNumber + 1);
      setProfile((prev) => ({
        ...prev,
        highestUnlockedLevel: Math.max(prev.highestUnlockedLevel, nextLvl),
      }));
      playTone(940, 0.18, 'triangle', 0.08);
      if (profile.settings.vibrationEnabled) hapticService.success();
      startMazeLevel(nextLvl);
      showToast(`Skipped to Level ${nextLvl}!`);
    } finally {
      setAdBusy(false);
    }
  };

  if (!isOpen) return null;

  const todayKey = getLocalDateKey();
  const isDailyRewardClaimed = profile.dailyRewardClaimedDate === todayKey;
  const bonusAdsUsedToday = profile.bonusAdsDateKey === todayKey ? profile.bonusAdsWatchedToday : 0;
  const leaderboardEntries = buildMazeLeaderboard(profile, userName);
  const totalStars = getTotalStarsEarned(profile);
  const taskProgressPct = Math.min(
    100,
    Math.round((activeMenuTask.currentProgress / Math.max(1, activeMenuTask.targetProgress)) * 100)
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-[#050824] flex items-center justify-center overflow-hidden select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Treasure Maze Escape"
    >
      {/* Floating Toast */}
      {toastMsg && (
        <div className="fixed top-4 inset-x-0 z-[90] flex justify-center px-4 pointer-events-none">
          <div className="max-w-xs bg-[#17093f]/95 text-white text-xs font-extrabold px-4 py-2.5 rounded-2xl shadow-xl border border-[#8e7aff]/70 text-center animate-fadeIn">
            {toastMsg}
          </div>
        </div>
      )}

      {/* Lightweight Reward Celebration Burst */}
      {rewardBurst && (
        <div
          key={rewardBurst.id}
          className="fixed top-20 inset-x-0 z-[95] flex justify-center pointer-events-none"
        >
          <div className="px-4 py-2 rounded-full bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-300 text-[#280b5e] font-black text-xs shadow-[0_0_24px_rgba(251,191,36,0.85)] border-2 border-white animate-badge-pop flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#4318a8]" />
            <span>{rewardBurst.label}</span>
          </div>
        </div>
      )}

      {/* Adaptive Game Viewport Container — No Bottom Nav Bar */}
      <div
        className={
          screen === 'menu'
            ? 'w-full h-full relative flex flex-col overflow-hidden'
            : 'w-full max-w-[430px] h-full max-h-[932px] relative flex flex-col overflow-hidden bg-gradient-to-b from-[#07153f] via-[#131854] to-[#1a0f44] shadow-[0_0_50px_rgba(0,0,0,0.85)]'
        }
      >
        {/* ================================================================= */}
        {/* SCREEN 1: ANIMATED MAIN MENU (EXACT REFERENCE VISUAL MATCH)       */}
        {/* ================================================================= */}
        {screen === 'menu' && (
          <TreasureMazeAnimatedMenuScene
            playerName={userName}
            bestScore={profile.bestScore}
            coins={profile.coins}
            heartsLabel="5"
            reducedMotion={effectiveReducedMotion}
            onPlay={() => startMazeLevel(profile.highestUnlockedLevel)}
            onOpenLevels={() => setSubModal('levels')}
            onOpenCoinsBonus={() => {
              setAdFeedback(null);
              setSubModal('bonus_ad');
            }}
            onOpenRules={() => setSubModal('rules')}
            onOpenSettings={() => setSubModal('settings')}
            onMoreGames={onClose}
            onDailyRewards={() => {
              setAdFeedback(null);
              setSubModal('bonus_ad');
            }}
            onSpinAndWin={() => {
              setAdFeedback(null);
              setSubModal('spin_win');
            }}
            onOpenScore={() => setSubModal('leaderboard')}
            onOpenRewards={() => setSubModal('achievements')}
          />
        )}

        {/* ================================================================= */}
        {/* SCREEN 2: ACTIVE MAZE GAMEPLAY (EXACT REFERENCE GAMEPLAY LAYOUT)  */}
        {/* ================================================================= */}
        {screen === 'play' && playState && (
          <div
            className={`relative flex-1 flex flex-col justify-between overflow-hidden bg-gradient-to-b from-[#06133a] via-[#131854] to-[#1a0d47] text-white transition-opacity duration-200 ${
              levelTransitioning ? 'opacity-65' : 'opacity-100'
            }`}
          >
            {/* Bottom Crystal & Stone Floor Artwork Layer (cropped below baked buttons) */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[6.5%] z-0 opacity-95"
              style={{
                backgroundImage: `url('${GAMEPLAY_ART_SRC}')`,
                backgroundSize: '100% auto',
                backgroundPosition: '50% 99.5%',
                backgroundRepeat: 'no-repeat',
              }}
            />

            {/* Subtle Crystal Shimmer at Bottom */}
            {!effectiveReducedMotion && (
              <>
                <div
                  className="pointer-events-none absolute bottom-[1.5%] left-[4%] w-16 h-16 rounded-full bg-fuchsia-400/30 blur-xl animate-maze-crystal z-0"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute bottom-[1.5%] right-[4%] w-16 h-16 rounded-full bg-cyan-400/30 blur-xl animate-maze-crystal z-0"
                  style={{ animationDelay: '1.1s' }}
                  aria-hidden="true"
                />
              </>
            )}

            {/* --------------------------------------------------------------- */}
            {/* TOP HUD BAR: Pause (||) | Level | Score | Coins | Heart 3       */}
            {/* --------------------------------------------------------------- */}
            <div className="relative z-20 px-2.5 pt-2 pb-1 flex items-center justify-between gap-1.5 bg-gradient-to-b from-[#081542] to-[#0a1647]/95">
              {/* Circular Glossy Purple Pause Button */}
              <button
                type="button"
                onClick={() => setSubModal('pause')}
                aria-label="Pause Game"
                className="relative w-10 h-10 rounded-full bg-gradient-to-b from-[#8b4dff] via-[#5a22d4] to-[#34108c] border-2 border-[#b794ff] shadow-[0_3px_10px_rgba(0,0,0,0.65),inset_0_2px_2px_rgba(255,255,255,0.5)] flex items-center justify-center shrink-0 active:scale-90 transition-transform duration-150"
              >
                <Pause className="w-4 h-4 text-white fill-white drop-shadow" />
              </button>

              {/* Level Pill */}
              <div className="rounded-xl bg-gradient-to-b from-[#331a88] via-[#210f61] to-[#160845] border border-[#7c6ef8] px-2.5 py-1 text-center shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_2px_6px_rgba(0,0,0,0.45)] min-w-[66px]">
                <div className="text-[9.5px] font-bold text-white/90 leading-none">Level</div>
                <div className="text-[13px] font-black text-[#ffe047] leading-tight tabular-nums mt-0.5 drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]">
                  {playState.isDailyChallenge
                    ? 'Daily'
                    : `${playState.levelNumber} / ${playState.levelNumber <= 30 ? 30 : TOTAL_MAZE_LEVELS}`}
                </div>
              </div>

              {/* Score Pill (Animates on score increase) */}
              <div
                key={`score_${scoreBumpKey}`}
                className={`rounded-xl bg-gradient-to-b from-[#331a88] via-[#210f61] to-[#160845] border border-[#7c6ef8] px-2 py-1 flex items-center gap-1.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_2px_6px_rgba(0,0,0,0.45)] min-w-[78px] ${
                  scoreBumpKey > 0 && !effectiveReducedMotion ? 'animate-maze-counter-bump' : ''
                }`}
              >
                <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0 drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]" aria-hidden="true">
                  <polygon
                    points="12,1.5 15.1,8.1 22.3,9 17,14 18.4,21.2 12,17.7 5.6,21.2 7,14 1.7,9 8.9,8.1"
                    fill="#fbbf24"
                    stroke="#fef08a"
                    strokeWidth="1.2"
                  />
                  <polygon points="12,3 14.5,8.4 12,12 9.5,8.4" fill="#fef08a" opacity="0.7" />
                </svg>
                <div className="leading-tight text-center flex-1">
                  <div className="text-[9.5px] font-bold text-white/90 leading-none">Score</div>
                  <div className="text-[13px] font-black text-white tabular-nums leading-tight mt-0.5">
                    {playState.score.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Coins Pill (Animates on coin increase) */}
              <div
                key={`coins_${coinBumpKey}`}
                className={`rounded-xl bg-gradient-to-b from-[#331a88] via-[#210f61] to-[#160845] border border-[#7c6ef8] px-2 py-1 flex items-center gap-1.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_2px_6px_rgba(0,0,0,0.45)] min-w-[78px] ${
                  coinBumpKey > 0 && !effectiveReducedMotion ? 'animate-maze-counter-bump' : ''
                }`}
              >
                <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0 drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]" aria-hidden="true">
                  <circle cx="12" cy="12" r="10.2" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.4" />
                  <circle cx="12" cy="12" r="7.4" fill="#fbbf24" stroke="#d97706" strokeWidth="1" />
                  <polygon points="12,6.2 13.7,10.2 18,10.7 14.7,13.6 15.6,17.8 12,15.6 8.4,17.8 9.3,13.6 6,10.7 10.3,10.2" fill="#fef08a" />
                </svg>
                <div className="leading-tight text-center flex-1">
                  <div className="text-[9.5px] font-bold text-white/90 leading-none">Coins</div>
                  <div className="text-[13px] font-black text-white tabular-nums leading-tight mt-0.5">
                    {playState.coinsEarnedInRun.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Glossy Heart & Life Count */}
              <div className="px-1 py-1 flex items-center gap-1.5 shrink-0">
                <svg viewBox="0 0 24 24" className="w-6 h-6 drop-shadow-[0_2px_4px_rgba(225,29,72,0.7)]" aria-hidden="true">
                  <path
                    d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                    fill="#ef4444"
                    stroke="#fda4af"
                    strokeWidth="1.2"
                  />
                  <ellipse cx="8" cy="7.5" rx="2" ry="1.1" transform="rotate(-25 8 7.5)" fill="#ffe4e6" opacity="0.7" />
                </svg>
                <span className="text-[15px] font-black text-white tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                  {playState.hearts}
                </span>
              </div>
            </div>

            {/* --------------------------------------------------------------- */}
            {/* COMPACT HERO HEADER (Explorer + Glowing Key + Title + Chest)    */}
            {/* --------------------------------------------------------------- */}
            <div
              className="relative w-full aspect-[941/295] shrink-0 z-10 overflow-hidden"
              style={{
                backgroundImage: `url('${GAMEPLAY_ART_SRC}')`,
                backgroundSize: '100% auto',
                backgroundPosition: '50% 9.2%',
                backgroundRepeat: 'no-repeat',
              }}
            >
              {!effectiveReducedMotion && (
                <>
                  {/* Glowing Key Halo */}
                  <div
                    className="pointer-events-none absolute top-[18%] left-[25%] w-[9%] h-[42%] rounded-full bg-amber-300/35 blur-md animate-maze-key-glow"
                    aria-hidden="true"
                  />
                  {/* Glowing Right-Side Chest Halo */}
                  <div
                    className="pointer-events-none absolute top-[32%] right-[6%] w-[16%] h-[50%] rounded-full bg-amber-300/30 blur-lg animate-maze-chest-glow"
                    aria-hidden="true"
                  />
                </>
              )}
            </div>

            {/* --------------------------------------------------------------- */}
            {/* CENTER STONE-WALLED MAZE ARENA WITH 4 PURPLE CORNER CRYSTALS     */}
            {/* --------------------------------------------------------------- */}
            <div
              className="relative z-10 flex-1 flex flex-col items-center justify-center px-2.5 py-1 min-h-0"
              onTouchStart={(e) => {
                const t = e.touches[0];
                touchStartRef.current = { x: t.clientX, y: t.clientY };
              }}
              onTouchEnd={(e) => {
                if (!touchStartRef.current) return;
                const t = e.changedTouches[0];
                const dx = t.clientX - touchStartRef.current.x;
                const dy = t.clientY - touchStartRef.current.y;
                touchStartRef.current = null;
                if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
                if (Math.abs(dx) > Math.abs(dy)) {
                  handleMove(dx > 0 ? 'right' : 'left');
                } else {
                  handleMove(dy > 0 ? 'down' : 'up');
                }
              }}
            >
              {/* Ornate Stone Maze Frame + Moss Vines + 4 Corner Glowing Purple Crystals */}
              <div className="relative w-full max-w-[392px] aspect-square p-2.5 rounded-[18px] bg-gradient-to-b from-[#9483c4] via-[#68559a] to-[#41306e] border-2 border-[#b4a3e2] shadow-[0_14px_34px_rgba(4,2,20,0.88),inset_0_2px_2px_rgba(255,255,255,0.38)]">
                {/* Decorative Mossy Corner Leaf Clusters matching reference frame */}
                <span className="pointer-events-none absolute -top-1.5 left-7 w-7 h-2.5 rounded-full bg-emerald-500/85 border border-emerald-200/40 rotate-[-6deg] z-10" aria-hidden="true" />
                <span className="pointer-events-none absolute -top-1.5 right-7 w-7 h-2.5 rounded-full bg-emerald-500/85 border border-emerald-200/40 rotate-[6deg] z-10" aria-hidden="true" />
                <span className="pointer-events-none absolute -bottom-1.5 left-8 w-8 h-2.5 rounded-full bg-emerald-500/85 border border-emerald-200/40 rotate-[5deg] z-10" aria-hidden="true" />
                <span className="pointer-events-none absolute -bottom-1.5 right-8 w-8 h-2.5 rounded-full bg-emerald-500/85 border border-emerald-200/40 rotate-[-5deg] z-10" aria-hidden="true" />

                {/* Floating GPU-safe pickup callout */}
                {pickupCallout && (
                  <div
                    key={pickupCallout.id}
                    className={`pointer-events-none absolute -top-3 inset-x-0 z-30 flex justify-center ${
                      !effectiveReducedMotion ? 'animate-float-up-points' : ''
                    }`}
                    aria-hidden="true"
                  >
                    <span className="px-3 py-0.5 rounded-full bg-gradient-to-b from-[#ffe96e] to-[#f59e0b] text-[#3a1200] font-black text-xs border border-white shadow-lg">
                      {pickupCallout.text}
                    </span>
                  </div>
                )}

                {/* 4 Glowing Faceted Purple Corner Crystals */}
                {[
                  '-top-2.5 -left-2.5',
                  '-top-2.5 -right-2.5',
                  '-bottom-2.5 -left-2.5',
                  '-bottom-2.5 -right-2.5',
                ].map((pos, idx) => (
                  <div
                    key={idx}
                    className={`pointer-events-none absolute ${pos} w-8 h-8 z-20 flex items-center justify-center ${
                      !effectiveReducedMotion ? 'animate-maze-crystal' : ''
                    }`}
                    style={{ animationDelay: `${idx * 0.45}s` }}
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 32 32" className="w-8 h-8 drop-shadow-[0_0_10px_rgba(232,121,249,0.95)]">
                      <polygon
                        points="16,2 28,11 23,28 9,28 4,11"
                        fill="url(#cornerGemGrad)"
                        stroke="#fae8ff"
                        strokeWidth="1.6"
                      />
                      <polygon points="16,2 28,11 16,15 4,11" fill="#f5d0fe" opacity="0.72" />
                      <polygon points="16,15 23,28 9,28" fill="#9333ea" opacity="0.6" />
                      <defs>
                        <linearGradient id="cornerGemGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#f5d0fe" />
                          <stop offset="50%" stopColor="#d946ef" />
                          <stop offset="100%" stopColor="#6b21a8" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                ))}

                {/* Maze Inner Grid */}
                <div
                  className="relative w-full h-full rounded-xl overflow-hidden bg-[#221156] grid gap-[1.5px] p-[1.5px] shadow-[inset_0_3px_10px_rgba(0,0,0,0.65)]"
                  style={{
                    gridTemplateColumns: `repeat(${playState.cols}, minmax(0, 1fr))`,
                    gridTemplateRows: `repeat(${playState.rows}, minmax(0, 1fr))`,
                  }}
                >
                  {playState.grid.map((rowArr, r) =>
                    rowArr.map((tile, c) => {
                      const keyObj = playState.keys.find(
                        (k) => !k.collected && k.row === r && k.col === c
                      );
                      const chestObj = playState.chests.find((ch) => ch.row === r && ch.col === c);
                      const coinObj = playState.coins.find(
                        (cn) => !cn.collected && cn.row === r && cn.col === c
                      );
                      const gemObj = playState.gems.find(
                        (g) => !g.collected && g.row === r && g.col === c
                      );
                      const isExit = playState.exit.row === r && playState.exit.col === c;
                      const exitUnlocked = playState.keysCollected >= playState.keysRequired;
                      const isHintStep =
                        hintPath?.nextStepTile?.row === r && hintPath?.nextStepTile?.col === c;
                      const isHintTarget =
                        hintPath?.targetTile?.row === r && hintPath?.targetTile?.col === c;

                      const isBorderWall =
                        tile === 'wall' &&
                        (r === 0 ||
                          c === 0 ||
                          r === playState.rows - 1 ||
                          c === playState.cols - 1);
                      const hasMossAccent = isBorderWall && (r + c) % 3 === 0;

                      return (
                        <button
                          key={`${r}-${c}`}
                          type="button"
                          disabled={tile === 'wall' || playState.status !== 'playing'}
                          onClick={() => {
                            const dir = getStepDirectionTowardTile(playState, r, c);
                            if (dir) handleMove(dir);
                          }}
                          className={`relative rounded-[4px] flex items-center justify-center transition-colors ${
                            tile === 'wall'
                              ? 'cursor-default border-t-2 border-t-[#b8a7e5]/55 border-l border-l-white/15 border-b-2 border-b-[#2c1c54] shadow-[inset_0_-2px_4px_rgba(0,0,0,0.4)] overflow-hidden'
                              : 'cursor-pointer active:brightness-125 border border-[#43298f]/45 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]'
                          } ${
                            isHintStep || isHintTarget
                              ? `ring-2 ring-amber-300 z-10 ${
                                  !effectiveReducedMotion ? 'animate-maze-hint-pulse' : ''
                                }`
                              : ''
                          }`}
                          style={{
                            background:
                              tile === 'wall'
                                ? `linear-gradient(180deg, #8b78be 0%, ${playState.chapter.wallColor} 45%, #3d2c6b 100%)`
                                : isExit && exitUnlocked
                                ? 'radial-gradient(circle, #fbbf24 0%, #065f46 85%)'
                                : `linear-gradient(145deg, ${playState.chapter.floorColor} 0%, #1c0d49 100%)`,
                          }}
                          aria-label={`Row ${r + 1} Column ${c + 1} ${tile}`}
                        >
                          {/* Carved stone brick crease + mossy border leaf accent */}
                          {tile === 'wall' && (
                            <>
                              <span
                                className="pointer-events-none absolute inset-x-1 top-1/2 h-[1px] bg-black/25"
                                aria-hidden="true"
                              />
                              <span
                                className="pointer-events-none absolute top-0 bottom-1/2 left-1/2 w-[1px] bg-black/20"
                                aria-hidden="true"
                              />
                              {hasMossAccent && (
                                <span
                                  className="pointer-events-none absolute top-0 left-0 w-3 h-2 rounded-br-full bg-emerald-500/85 border-r border-b border-emerald-200/45"
                                  aria-hidden="true"
                                />
                              )}
                            </>
                          )}

                          {/* Exit Wooden Archway Door with Stone Arch & Golden Padlock */}
                          {isExit && (
                            <span
                              className={`flex items-center justify-center w-[92%] h-[92%] ${
                                doorUnlockFlash && !effectiveReducedMotion
                                  ? 'animate-maze-door-unlock'
                                  : ''
                              }`}
                              title={exitUnlocked ? 'Exit Unlocked!' : 'Locked Exit Door'}
                            >
                              <svg viewBox="0 0 36 36" className="w-full h-full drop-shadow-[0_2px_6px_rgba(251,191,36,0.6)]">
                                {/* Warm golden floor glow rays */}
                                <polygon points="8,35 28,35 24,29 12,29" fill="#fde047" opacity={exitUnlocked ? '0.85' : '0.45'} />
                                {/* Stone archway */}
                                <path d="M5 32V16a13 13 0 0126 0v16H5z" fill="#9b89c8" stroke="#e9d8fd" strokeWidth="1.3" />
                                {/* Wooden plank door */}
                                <path
                                  d="M8 31V17a10 10 0 0120 0v14H8z"
                                  fill={exitUnlocked ? '#fde047' : '#92400e'}
                                  stroke="#78350f"
                                  strokeWidth="1.2"
                                />
                                {!exitUnlocked && (
                                  <>
                                    <path d="M14 9v22M22 9v22" stroke="#78350f" strokeWidth="1" opacity="0.65" />
                                    {/* Golden Padlock */}
                                    <rect x="13" y="17" width="10" height="8" rx="1.8" fill="#facc15" stroke="#78350f" strokeWidth="1.2" />
                                    <path d="M15 17v-2.4a3 3 0 016 0V17" fill="none" stroke="#fef08a" strokeWidth="2" />
                                    <circle cx="18" cy="20.8" r="1.2" fill="#78350f" />
                                  </>
                                )}
                                {exitUnlocked && (
                                  <circle cx="18" cy="19" r="5" fill="#fffbeb" opacity="0.95" />
                                )}
                              </svg>
                            </span>
                          )}

                          {/* Wooden Crate housing Golden Key */}
                          {keyObj && (
                            <span
                              className={`w-[88%] h-[88%] flex items-center justify-center drop-shadow-[0_0_7px_rgba(253,224,71,0.85)] ${
                                !effectiveReducedMotion ? 'animate-maze-key-glow' : ''
                              }`}
                              title="Wooden Key Crate — Collect Golden Key"
                            >
                              <svg viewBox="0 0 36 36" className="w-full h-full" aria-hidden="true">
                                <rect x="4" y="6" width="28" height="24" rx="2.5" fill="#b45309" stroke="#f59e0b" strokeWidth="1.5" />
                                <rect x="7" y="9" width="22" height="18" fill="#d97706" stroke="#92400e" strokeWidth="1.2" />
                                <line x1="7" y1="9" x2="29" y2="27" stroke="#92400e" strokeWidth="2.4" />
                                <line x1="29" y1="9" x2="7" y2="27" stroke="#b45309" strokeWidth="2.2" />
                                {/* Golden key sparkle accent */}
                                <circle cx="26" cy="10" r="3" fill="#fef08a" opacity="0.9" />
                              </svg>
                            </span>
                          )}

                          {/* Overflowing Treasure Chest (Glows & Opens ONLY when keys are collected) */}
                          {chestObj && !keyObj && (
                            <span
                              className={`w-[92%] h-[92%] flex items-center justify-center ${
                                chestOpenFlashId === chestObj.id && !effectiveReducedMotion
                                  ? 'animate-maze-chest-open'
                                  : !chestObj.opened && !effectiveReducedMotion
                                  ? 'animate-maze-chest-glow'
                                  : ''
                              }`}
                              title={
                                chestObj.opened
                                  ? 'Opened Treasure Chest'
                                  : exitUnlocked
                                  ? 'Unlocked Treasure Chest — Step to Open!'
                                  : 'Locked Chest — Collect Keys First'
                              }
                            >
                              <svg viewBox="0 0 38 38" className="w-full h-full drop-shadow-[0_0_8px_rgba(251,191,36,0.75)]">
                                {/* Open lid behind */}
                                <path
                                  d={
                                    chestObj.opened || exitUnlocked
                                      ? 'M6 15c0-6 5-10 13-10s13 4 13 10H6z'
                                      : 'M6 17c0-5 5-8 13-8s13 3 13 8H6z'
                                  }
                                  fill="#b45309"
                                  stroke="#fde047"
                                  strokeWidth="1.6"
                                />
                                {/* Overflowing gold coins & gems */}
                                <ellipse cx="19" cy="17" rx="11" ry="3.8" fill="#fde047" />
                                <circle cx="14" cy="16" r="2.2" fill="#f59e0b" />
                                <circle cx="19" cy="15" r="2.4" fill="#fef08a" />
                                <circle cx="24" cy="16" r="2.1" fill="#ec4899" />
                                {/* Chest body */}
                                <rect
                                  x="5"
                                  y="17"
                                  width="28"
                                  height="15"
                                  rx="2.5"
                                  fill={chestObj.opened ? '#fbbf24' : '#b91c1c'}
                                  stroke="#fde047"
                                  strokeWidth="1.8"
                                />
                                <path d="M12 17v15M26 17v15" stroke="#fde047" strokeWidth="1.6" />
                                <rect x="16.5" y="16" width="5" height="6.5" rx="1" fill="#fef08a" stroke="#92400e" strokeWidth="0.9" />
                              </svg>
                            </span>
                          )}

                          {/* Faceted Purple Crystal Gem */}
                          {gemObj && !keyObj && !chestObj && !isExit && (
                            <span
                              className={`w-[76%] h-[76%] flex items-center justify-center ${
                                !effectiveReducedMotion ? 'animate-maze-gem-pulse' : ''
                              }`}
                              title="Purple Crystal Gem"
                            >
                              <svg viewBox="0 0 28 28" className="w-full h-full drop-shadow-[0_0_8px_rgba(217,70,239,0.95)]">
                                <polygon
                                  points="14,1.5 25,10.5 19.5,26 8.5,26 3,10.5"
                                  fill="#d946ef"
                                  stroke="#fae8ff"
                                  strokeWidth="1.5"
                                />
                                <polygon points="14,1.5 25,10.5 14,14.5 3,10.5" fill="#f5d0fe" opacity="0.78" />
                                <polygon points="14,14.5 19.5,26 8.5,26" fill="#9333ea" opacity="0.65" />
                              </svg>
                            </span>
                          )}

                          {/* 3D Star Gold Coin */}
                          {coinObj && !keyObj && !chestObj && !gemObj && !isExit && (
                            <span
                              className={`w-[68%] h-[68%] rounded-full bg-gradient-to-b from-[#fff28a] via-[#ffbe1a] to-[#d97706] border-2 border-[#fff7c2] shadow-[0_0_8px_rgba(250,204,21,0.85)] flex items-center justify-center ${
                                !effectiveReducedMotion ? 'animate-maze-coin-float' : ''
                              }`}
                              title="Gold Coin"
                            >
                              <Star className="w-3 h-3 text-[#9a4800] fill-[#fff7c2]" />
                            </span>
                          )}
                        </button>
                      );
                    })
                  )}

                  {/* Smooth GPU-Translated Animated Explorer Sprite */}
                  <div
                    className="pointer-events-none absolute top-0 left-0 z-20 flex items-center justify-center"
                    style={{
                      width: `${100 / playState.cols}%`,
                      height: `${100 / playState.rows}%`,
                      transform: `translate3d(${playState.player.col * 100}%, ${playState.player.row * 100}%, 0)`,
                      transition: effectiveReducedMotion
                        ? 'none'
                        : 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1)',
                      willChange: 'transform',
                    }}
                  >
                    {/* Glowing Cyan Ring beneath Explorer */}
                    <span
                      className={`absolute w-[90%] h-[42%] bottom-[5%] rounded-full border-2 border-cyan-300 bg-cyan-400/30 shadow-[0_0_14px_rgba(34,211,238,0.95)] ${
                        !effectiveReducedMotion ? 'animate-maze-player-ring' : ''
                      }`}
                    />
                    {/* Animated Explorer Girl Character */}
                    <span
                      key={`hop_${stepAnimKey}`}
                      className={`relative z-10 w-[88%] h-[88%] flex items-center justify-center ${
                        stepAnimKey > 0 && !effectiveReducedMotion ? 'animate-maze-explorer-hop' : ''
                      }`}
                      style={{
                        transform: playState.facing === 'left' ? 'scaleX(-1)' : 'scaleX(1)',
                      }}
                    >
                      <svg viewBox="0 0 36 36" className="w-full h-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]">
                        {/* Flowing Brown Hair */}
                        <path d="M10.5 14c-1.5 3-1 6.5 0.5 8h14c1.5-1.5 2-5 0.5-8z" fill="#7c2d12" />
                        {/* Safari Explorer Hat */}
                        <ellipse cx="18" cy="10.2" rx="11.5" ry="3.2" fill="#d97706" stroke="#fef3c7" strokeWidth="1" />
                        <path d="M11 10.2a7 6 0 0114 0H11z" fill="#f59e0b" />
                        <rect x="11.5" y="8.8" width="13" height="2" fill="#7c2d12" />
                        {/* Face */}
                        <circle cx="18" cy="16" r="5" fill="#fed7aa" />
                        <circle cx="16.4" cy="15.8" r="0.9" fill="#451a03" />
                        <circle cx="19.8" cy="15.8" r="0.9" fill="#451a03" />
                        <path d="M16.8 18c0.7 0.7 1.7 0.7 2.4 0" fill="none" stroke="#9a3412" strokeWidth="0.9" strokeLinecap="round" />
                        {/* Red Scarf & Explorer Jacket */}
                        <path d="M12.5 21.5h11l1.5 7.5h-14l1.5-7.5z" fill="#fef3c7" stroke="#b45309" strokeWidth="1" />
                        <path d="M13 20.5h10l-1.5 2.7h-7L13 20.5z" fill="#ef4444" />
                        {/* Boots */}
                        <rect x="13" y="29" width="4" height="3.5" rx="1" fill="#78350f" />
                        <rect x="19" y="29" width="4" height="3.5" rx="1" fill="#78350f" />
                      </svg>
                    </span>
                  </div>
                </div>
              </div>

              {/* Victory / Out-of-Moves Overlay */}
              {playState.status !== 'playing' && (
                <div className="absolute inset-0 z-30 bg-[#090424]/85 backdrop-blur-xs flex items-center justify-center p-4">
                  <div className="w-full max-w-xs rounded-3xl border-2 border-[#8c7aff] bg-gradient-to-b from-[#4922a3] via-[#2c126a] to-[#1a0944] p-5 text-center shadow-2xl space-y-3 animate-badge-pop">
                    {playState.status === 'won' ? (
                      <>
                        <div className="flex justify-center gap-1.5">
                          {[1, 2, 3].map((idx) => {
                            const earned =
                              calculateMazeStars(playState.moves, playState.parMoves) >= idx;
                            return (
                              <Star
                                key={idx}
                                className={`w-8 h-8 ${
                                  earned
                                    ? 'text-amber-300 fill-amber-300 drop-shadow'
                                    : 'text-purple-700'
                                }`}
                              />
                            );
                          })}
                        </div>
                        <h3 className="text-xl font-black text-white">Maze Escaped!</h3>
                        <p className="text-xs text-purple-200 font-semibold">
                          Score:{' '}
                          <strong className="text-amber-300">
                            {playState.score.toLocaleString()}
                          </strong>{' '}
                          • +{playState.coinsEarnedInRun} Maze Coins
                        </p>
                        <div className="text-[11px] text-emerald-200 bg-emerald-950/50 border border-emerald-400/40 rounded-xl py-1.5 px-2">
                          Non-Cash In-Game Progress Saved &amp; Daily Tasks Updated
                        </div>
                        <div className="space-y-2 pt-1">
                          {!playState.isDailyChallenge && playState.levelNumber < TOTAL_MAZE_LEVELS && (
                            <button
                              type="button"
                              onClick={() => startMazeLevel(playState.levelNumber + 1)}
                              className="w-full py-3 rounded-full bg-gradient-to-b from-[#ffe86b] to-[#eb8500] border-2 border-[#fff3a6] text-[#2e1065] font-black text-sm shadow-md active:scale-95 transition-transform"
                            >
                              Next Level ({playState.levelNumber + 1}) →
                            </button>
                          )}
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                startMazeLevel(playState.levelNumber, playState.isDailyChallenge)
                              }
                              className="py-2.5 rounded-full bg-[#3f1d96] border border-[#8e7eff] text-white font-bold text-xs active:scale-95"
                            >
                              Replay
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setScreen('menu');
                                setPlayState(null);
                              }}
                              className="py-2.5 rounded-full bg-[#240e5c] border border-[#6e5ae0] text-purple-100 font-bold text-xs active:scale-95"
                            >
                              Menu
                            </button>
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex justify-center">
                          <svg viewBox="0 0 40 40" className="w-11 h-11 drop-shadow" aria-hidden="true">
                            <rect x="10" y="5" width="20" height="3.5" rx="1.5" fill="#fde047" />
                            <rect x="10" y="31.5" width="20" height="3.5" rx="1.5" fill="#fde047" />
                            <path
                              d="M12.5 8.5h15c0 6-4.5 9.5-7.5 11.5 3 2 7.5 5.5 7.5 11.5h-15c0-6 4.5-9.5 7.5-11.5-3-2-7.5-5.5-7.5-11.5z"
                              fill="#312e81"
                              stroke="#fef08a"
                              strokeWidth="1.8"
                            />
                            <path d="M15 29h10c-1-3.5-3.2-5.5-5-6.5-1.8 1-4 3-5 6.5z" fill="#fbbf24" />
                          </svg>
                        </div>
                        <h3 className="text-lg font-black text-white">Out of Moves!</h3>
                        <p className="text-xs text-purple-200">
                          Watch a short Rewarded Ad for +14 Extra Moves or restart this level.
                        </p>
                        <button
                          type="button"
                          disabled={adBusy}
                          onClick={() => void handleWatchAdForExtraMoves()}
                          className="w-full py-3 rounded-full bg-gradient-to-b from-[#45c4ff] to-[#1251de] border-2 border-[#9ee6ff] text-white font-black text-xs shadow-md active:scale-95 disabled:opacity-60"
                        >
                          {adBusy ? 'Waiting for AdMob...' : 'Watch Ad (+14 Extra Moves)'}
                        </button>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              startMazeLevel(playState.levelNumber, playState.isDailyChallenge)
                            }
                            className="py-2.5 rounded-full bg-[#3f1d96] border border-[#8e7eff] text-white font-bold text-xs active:scale-95"
                          >
                            Restart
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setScreen('menu');
                              setPlayState(null);
                            }}
                            className="py-2.5 rounded-full bg-[#240e5c] border border-[#6e5ae0] text-purple-100 font-bold text-xs active:scale-95"
                          >
                            Menu
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* --------------------------------------------------------------- */}
            {/* BOTTOM 3 ACTION BUTTONS: Restart | Hint (1) | Skip Level (AD)   */}
            {/* --------------------------------------------------------------- */}
            <div className="relative z-20 px-2.5 pb-4 pt-1.5 grid grid-cols-3 gap-2">
              {/* 1. Restart */}
              <button
                type="button"
                onClick={() => startMazeLevel(playState.levelNumber, playState.isDailyChallenge)}
                className="h-[46px] rounded-full bg-gradient-to-b from-[#7a3eff] via-[#4a1cb8] to-[#2b0b73] border-2 border-[#b19cff] shadow-[0_6px_14px_rgba(4,2,20,0.88),inset_0_2px_2px_rgba(255,255,255,0.45)] flex items-center justify-center gap-1.5 px-2 active:scale-95 transition-transform duration-150"
              >
                <Gamepad2 className="w-5 h-5 text-white shrink-0 drop-shadow" />
                <span className="text-[13px] font-black text-white truncate drop-shadow">Restart</span>
              </button>

              {/* 2. Hint (with badge) */}
              <button
                type="button"
                disabled={adBusy || playState.status !== 'playing'}
                onClick={() => void handleRevealHint()}
                className="relative h-[46px] rounded-full bg-gradient-to-b from-[#7a3eff] via-[#4a1cb8] to-[#2b0b73] border-2 border-[#b19cff] shadow-[0_6px_14px_rgba(4,2,20,0.88),inset_0_2px_2px_rgba(255,255,255,0.45)] flex items-center justify-center gap-1.5 px-2 active:scale-95 transition-transform duration-150 disabled:opacity-55"
              >
                <Lightbulb className="w-5 h-5 text-amber-300 fill-amber-300 shrink-0 drop-shadow-[0_0_5px_rgba(253,224,71,0.8)]" />
                <span className="text-[13px] font-black text-white truncate drop-shadow">Hint</span>
                <span className="absolute -top-1.5 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-red-600 border border-white text-white font-black text-[10px] flex items-center justify-center shadow">
                  {hintsRemaining > 0 ? hintsRemaining : 'AD'}
                </span>
              </button>

              {/* 3. Skip Level (with AD badge) */}
              <button
                type="button"
                disabled={adBusy || playState.status !== 'playing'}
                onClick={() => {
                  setSkipAdFeedback(null);
                  setSubModal('skip_ad');
                }}
                className="relative h-[46px] rounded-full bg-gradient-to-b from-[#7a3eff] via-[#4a1cb8] to-[#2b0b73] border-2 border-[#b19cff] shadow-[0_6px_14px_rgba(4,2,20,0.88),inset_0_2px_2px_rgba(255,255,255,0.45)] flex items-center justify-center gap-1 px-2 active:scale-95 transition-transform duration-150 disabled:opacity-55"
              >
                <FastForward className="w-4 h-4 text-white fill-white shrink-0 drop-shadow" />
                <span className="text-[12px] font-black text-white truncate drop-shadow">Skip Level</span>
                <span className="absolute -top-1.5 -right-1 px-1.5 h-4 rounded-full bg-red-600 border border-white text-white font-black text-[9px] flex items-center justify-center shadow">
                  AD
                </span>
              </button>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* SUB-MODALS (Rules, Leaderboard, Achievements, Daily Ad Bonus,     */}
        {/* Settings, 120+ Levels Picker)                                     */}
        {/* ================================================================= */}
        {subModal && (
          <div className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-xs flex items-center justify-center p-3">
            <div className="w-full max-w-[390px] max-h-[84vh] rounded-3xl border-2 border-[#7e6eff] bg-gradient-to-b from-[#3f1d91] via-[#281062] to-[#190845] text-white flex flex-col overflow-hidden shadow-2xl animate-fadeIn">
              {/* Sub-modal header */}
              <div className="px-4 py-3 border-b border-[#6d5ae6]/50 flex items-center justify-between">
                <h2 className="text-base font-black text-amber-300">
                  {subModal === 'rules' && 'Game Rules & Rewards'}
                  {subModal === 'leaderboard' && 'Maze Leaderboard'}
                  {subModal === 'achievements' && 'Achievements & Rewards'}
                  {subModal === 'bonus_ad' && 'Daily Reward & Ad Bonus'}
                  {subModal === 'spin_win' && 'Spin & Win + Daily Tasks'}
                  {subModal === 'settings' && 'Game Settings'}
                  {subModal === 'levels' && `Select Level (${TOTAL_MAZE_LEVELS}+ Mazes)`}
                  {subModal === 'pause' && 'Game Paused'}
                  {subModal === 'skip_ad' && 'Skip Level via Rewarded Ad'}
                </h2>
                <button
                  type="button"
                  disabled={adBusy}
                  onClick={() => setSubModal(null)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white disabled:opacity-50"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Sub-modal scrollable body */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
                {/* 1. GAME RULES */}
                {subModal === 'rules' && (
                  <>
                    <div className="rounded-2xl bg-[#1b0a47] border border-[#6852d8]/60 p-3 space-y-2">
                      <div className="font-black text-amber-300 text-sm">How to Play Treasure Maze Escape</div>
                      <p className="text-purple-100 leading-relaxed">
                        1. Swipe, tap tiles, or use the D-Pad / Arrow keys to guide the Explorer through ancient stone mazes.
                      </p>
                      <p className="text-purple-100 leading-relaxed">
                        2. Collect every 🗝️ <strong>Golden Key</strong> to unlock both the locked 🧰 <strong>Treasure Chests</strong> and the glowing Exit Door.
                      </p>
                      <p className="text-purple-100 leading-relaxed">
                        3. Gather 🪙 Gold Coins &amp; 💎 Purple Gems along the way, then open unlocked Chests for bonus Maze Coins and higher Leaderboard scores!
                      </p>
                      <p className="text-purple-100 leading-relaxed">
                        4. Escape within par moves to earn ⭐⭐⭐ 3 Stars across {TOTAL_MAZE_LEVELS}+ chapters.
                      </p>
                    </div>
                  </>
                )}

                {/* 2. LEADERBOARD */}
                {subModal === 'leaderboard' && (
                  <div className="space-y-2">
                    <div className="rounded-2xl bg-[#1b0a47] border border-[#6852d8]/60 p-3 flex items-center justify-between">
                      <div>
                        <div className="text-purple-200 font-bold">Your Stats</div>
                        <div className="text-sm font-black text-amber-300">
                          Best Score: {profile.bestScore.toLocaleString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-purple-200 font-bold">Total Stars</div>
                        <div className="text-sm font-black text-white">⭐ {totalStars}</div>
                      </div>
                    </div>

                    {leaderboardEntries.map((entry, idx) => (
                      <div
                        key={`${entry.playerName}_${idx}`}
                        className={`rounded-2xl px-3 py-2.5 border flex items-center justify-between ${
                          entry.isCurrentUser
                            ? 'bg-gradient-to-r from-[#582ac4] to-[#3b1b8d] border-amber-300'
                            : 'bg-[#1a0a45] border-[#5f4ac7]/60'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="w-6 h-6 rounded-full bg-white/15 flex items-center justify-center font-black text-[11px] text-amber-300">
                            #{idx + 1}
                          </span>
                          <div>
                            <div className="font-black text-white">
                              {entry.playerName} {entry.isCurrentUser ? '(You)' : ''}
                            </div>
                            <div className="text-[11px] text-purple-200">
                              {entry.mazesWon} Mazes • ⭐ {entry.stars}
                            </div>
                          </div>
                        </div>
                        <div className="font-black text-amber-300 tabular-nums text-sm">
                          {entry.bestScore.toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* 3. ACHIEVEMENTS */}
                {subModal === 'achievements' && (
                  <div className="space-y-2">
                    {profile.achievements.map((ach) => {
                      const pct = Math.min(100, Math.round((ach.progress / Math.max(1, ach.target)) * 100));
                      return (
                        <div
                          key={ach.id}
                          className={`rounded-2xl p-3 border space-y-1.5 ${
                            ach.unlocked
                              ? 'bg-emerald-950/40 border-emerald-400/70'
                              : 'bg-[#1a0a45] border-[#5e4ac7]/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="font-black text-white flex items-center gap-1.5">
                              {ach.unlocked ? (
                                <Trophy className="w-4 h-4 text-amber-300" />
                              ) : (
                                <Lock className="w-3.5 h-3.5 text-purple-300" />
                              )}
                              <span>{ach.title}</span>
                            </div>
                            <span className="text-[11px] font-black text-amber-300">
                              +{ach.rewardCoins} Coins
                            </span>
                          </div>
                          <p className="text-[11px] text-purple-200">{ach.description}</p>
                          <div className="h-2 rounded-full bg-[#10052c] overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                ach.unlocked ? 'bg-emerald-400' : 'bg-amber-400'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="text-[10px] font-bold text-purple-200 text-right tabular-nums">
                            {ach.progress} / {ach.target}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* 4. STRICT AD-GATED DAILY REWARD & WATCH AD BONUS */}
                {subModal === 'bonus_ad' && (
                  <div className="space-y-3">
                    {adFeedback && (
                      <div
                        className={`rounded-2xl p-3 border flex items-start gap-2 ${
                          adFeedback.tone === 'success'
                            ? 'bg-emerald-950/70 border-emerald-400 text-emerald-100'
                            : 'bg-rose-950/70 border-rose-400 text-rose-100'
                        }`}
                      >
                        {adFeedback.tone === 'success' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                        )}
                        <span className="leading-snug font-semibold">{adFeedback.text}</span>
                      </div>
                    )}

                    {/* Card A: Ad-Gated Daily Reward */}
                    <div className="rounded-2xl bg-[#1c0a4a] border border-amber-300/60 p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-black text-sm text-amber-300">
                          Today’s Daily Maze Reward
                        </span>
                        <span className="font-black text-white">
                          +{TREASURE_MAZE_DAILY_REWARD_COINS} Coins
                        </span>
                      </div>
                      <p className="text-purple-100 leading-relaxed">
                        Watch 1 short Rewarded Video Ad completely to unlock +{TREASURE_MAZE_DAILY_REWARD_COINS} Treasure Coins &amp; +{TREASURE_MAZE_DAILY_REWARD_XP} Non-Cash Daily XP. If the ad is closed early or fails, 0 points are granted.
                      </p>
                      <button
                        type="button"
                        disabled={isDailyRewardClaimed || adBusy}
                        onClick={() => void handleAdGatedBonusClaim('daily_reward')}
                        className={`w-full py-2.5 rounded-full font-black text-xs flex items-center justify-center gap-1.5 transition-transform active:scale-95 ${
                          isDailyRewardClaimed
                            ? 'bg-emerald-800/70 border border-emerald-400/50 text-emerald-200 cursor-not-allowed'
                            : 'bg-gradient-to-b from-[#ffe96e] to-[#e68300] border border-[#fff4ad] text-[#280b5e] disabled:opacity-60'
                        }`}
                      >
                        <PlayCircle className="w-4 h-4" />
                        <span>
                          {adBusy
                            ? 'Waiting for AdMob Reward...'
                            : isDailyRewardClaimed
                            ? 'Daily Reward Claimed Today'
                            : adFeedback?.tone === 'error'
                            ? 'Retry Watch Ad & Claim Daily Reward'
                            : 'Watch Ad & Claim Daily Reward'}
                        </span>
                      </button>
                    </div>

                    {/* Card B: Watch Ad & Earn Bonus */}
                    <div className="rounded-2xl bg-[#1c0a4a] border border-sky-400/60 p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-black text-sm text-sky-300">
                          Watch Ad &amp; Earn Bonus
                        </span>
                        <span className="font-black text-white">
                          +{TREASURE_MAZE_WATCH_AD_BONUS_COINS} Coins
                        </span>
                      </div>
                      <p className="text-purple-100 leading-relaxed">
                        Opt in to watch a Google AdMob Rewarded Video for +{TREASURE_MAZE_WATCH_AD_BONUS_COINS} Treasure Coins &amp; +{TREASURE_MAZE_WATCH_AD_BONUS_XP} Non-Cash Activity XP ({bonusAdsUsedToday}/{TREASURE_MAZE_MAX_BONUS_ADS_PER_DAY} today).
                      </p>
                      <button
                        type="button"
                        disabled={
                          adBusy || bonusAdsUsedToday >= TREASURE_MAZE_MAX_BONUS_ADS_PER_DAY
                        }
                        onClick={() => void handleAdGatedBonusClaim('watch_ad_bonus')}
                        className="w-full py-2.5 rounded-full bg-gradient-to-b from-[#55cbff] to-[#0e4ee0] border border-[#a1e6ff] text-white font-black text-xs flex items-center justify-center gap-1.5 active:scale-95 disabled:opacity-55"
                      >
                        <PlayCircle className="w-4 h-4" />
                        <span>
                          {adBusy
                            ? 'Waiting for AdMob Reward...'
                            : bonusAdsUsedToday >= TREASURE_MAZE_MAX_BONUS_ADS_PER_DAY
                            ? 'Daily Bonus Ad Limit Reached'
                            : adFeedback?.tone === 'error'
                            ? 'Retry Watch Ad for Bonus'
                            : 'Watch Ad & Earn Bonus'}
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {/* 4B. SPIN & WIN + DAILY TASKS (AD-GATED NON-CASH BONUS) */}
                {subModal === 'spin_win' && (
                  <div className="space-y-3">
                    {adFeedback && (
                      <div
                        className={`rounded-2xl p-3 border flex items-start gap-2 ${
                          adFeedback.tone === 'success'
                            ? 'bg-emerald-950/70 border-emerald-400 text-emerald-100'
                            : 'bg-rose-950/70 border-rose-400 text-rose-100'
                        }`}
                      >
                        {adFeedback.tone === 'success' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                        )}
                        <span className="leading-snug font-semibold">{adFeedback.text}</span>
                      </div>
                    )}

                    {/* Spin Wheel Visual */}
                    <div className="rounded-2xl bg-[#1c0a4a] border border-pink-400/60 p-4 flex flex-col items-center gap-3 text-center">
                      <div className="relative w-36 h-36 flex items-center justify-center">
                        <div className="absolute -top-2 z-10 w-0 h-0 border-l-[9px] border-r-[9px] border-t-[16px] border-l-transparent border-r-transparent border-t-amber-300 drop-shadow" />
                        <svg
                          viewBox="0 0 120 120"
                          className="w-full h-full drop-shadow-xl"
                          style={{
                            transform: `rotate(${spinAngle}deg)`,
                            transition: effectiveReducedMotion
                              ? 'none'
                              : 'transform 1.4s cubic-bezier(0.16, 1, 0.3, 1)',
                          }}
                          aria-hidden="true"
                        >
                          <circle cx="60" cy="60" r="56" fill="#fde047" stroke="#ffffff" strokeWidth="3" />
                          <path d="M60 60 L60 8 A52 52 0 0 1 105 34 Z" fill="#ec4899" />
                          <path d="M60 60 L105 34 A52 52 0 0 1 105 86 Z" fill="#38bdf8" />
                          <path d="M60 60 L105 86 A52 52 0 0 1 60 112 Z" fill="#22c55e" />
                          <path d="M60 60 L60 112 A52 52 0 0 1 15 86 Z" fill="#f97316" />
                          <path d="M60 60 L15 86 A52 52 0 0 1 15 34 Z" fill="#8b5cf6" />
                          <path d="M60 60 L15 34 A52 52 0 0 1 60 8 Z" fill="#eab308" />
                          <circle cx="60" cy="60" r="14" fill="#fde047" stroke="#78350f" strokeWidth="2.5" />
                        </svg>
                      </div>
                      <p className="text-purple-100 leading-relaxed">
                        Watch a verified Rewarded Ad to spin for{' '}
                        <strong className="text-amber-300">
                          +{TREASURE_MAZE_WATCH_AD_BONUS_COINS} Maze Coins
                        </strong>{' '}
                        &amp; <strong className="text-sky-300">+{TREASURE_MAZE_WATCH_AD_BONUS_XP} Non-Cash XP</strong> ({bonusAdsUsedToday}/{TREASURE_MAZE_MAX_BONUS_ADS_PER_DAY} today).
                      </p>
                      <button
                        type="button"
                        disabled={
                          adBusy ||
                          spinningWheel ||
                          bonusAdsUsedToday >= TREASURE_MAZE_MAX_BONUS_ADS_PER_DAY
                        }
                        onClick={async () => {
                          setSpinningWheel(true);
                          setSpinAngle((prev) => prev + 720 + Math.floor(Math.random() * 240));
                          await handleAdGatedBonusClaim('watch_ad_bonus');
                          setSpinningWheel(false);
                        }}
                        className="w-full py-2.5 rounded-full bg-gradient-to-b from-[#f472b6] to-[#be185d] border border-[#fbcfe8] text-white font-black text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-transform disabled:opacity-55"
                      >
                        <PlayCircle className="w-4 h-4" />
                        <span>
                          {adBusy || spinningWheel
                            ? 'Verifying AdMob Spin...'
                            : bonusAdsUsedToday >= TREASURE_MAZE_MAX_BONUS_ADS_PER_DAY
                            ? 'Daily Spin Limit Reached'
                            : 'Watch Ad & Spin Wheel'}
                        </span>
                      </button>
                    </div>

                    {/* Daily Tasks Tracker */}
                    <div className="rounded-2xl bg-[#1b0a47] border border-[#6852d8]/70 p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-black text-white text-sm">Daily Tasks</span>
                        <span className="text-[11px] font-bold text-amber-300 tabular-nums">
                          Reset in: {countdown}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-purple-100">{activeMenuTask.title}</div>
                      <div className="h-4 rounded-full bg-[#10052e] border border-[#654cd0] relative overflow-hidden flex items-center justify-center">
                        <div
                          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#2fe859] to-[#11b538] transition-all duration-300"
                          style={{ width: `${taskProgressPct}%` }}
                        />
                        <span className="relative z-10 text-[10px] font-black text-white tabular-nums">
                          {activeMenuTask.currentProgress} / {activeMenuTask.targetProgress}
                        </span>
                      </div>
                      <div className="flex justify-end">
                        {activeMenuTask.status === 'ready_to_claim' ? (
                          <button
                            type="button"
                            onClick={() => onClaimGameTask?.(activeMenuTask.id)}
                            className="px-4 py-1.5 rounded-full bg-emerald-500 text-white font-black text-xs active:scale-95"
                          >
                            Claim +{activeMenuTask.rewardPoints}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startMazeLevel(profile.highestUnlockedLevel)}
                            className="px-4 py-1.5 rounded-full bg-sky-500 text-white font-black text-xs active:scale-95"
                          >
                            Play Level
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* 5. SETTINGS */}
                {subModal === 'settings' && (
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setProfile((p) => ({
                          ...p,
                          settings: { ...p.settings, soundEnabled: !p.settings.soundEnabled },
                        }))
                      }
                      className="w-full rounded-2xl bg-[#1b0a48] border border-[#6a54de]/60 p-3.5 flex items-center justify-between"
                    >
                      <span className="font-bold text-white">Sound Effects</span>
                      <span
                        className={`px-3 py-1 rounded-full font-black text-[11px] ${
                          profile.settings.soundEnabled
                            ? 'bg-emerald-500 text-white'
                            : 'bg-purple-900 text-purple-300'
                        }`}
                      >
                        {profile.settings.soundEnabled ? 'ON' : 'OFF'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setProfile((p) => ({
                          ...p,
                          settings: {
                            ...p.settings,
                            vibrationEnabled: !p.settings.vibrationEnabled,
                          },
                        }))
                      }
                      className="w-full rounded-2xl bg-[#1b0a48] border border-[#6a54de]/60 p-3.5 flex items-center justify-between"
                    >
                      <span className="font-bold text-white">Haptic Vibration</span>
                      <span
                        className={`px-3 py-1 rounded-full font-black text-[11px] ${
                          profile.settings.vibrationEnabled
                            ? 'bg-emerald-500 text-white'
                            : 'bg-purple-900 text-purple-300'
                        }`}
                      >
                        {profile.settings.vibrationEnabled ? 'ON' : 'OFF'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setProfile((p) => ({
                          ...p,
                          settings: {
                            ...p.settings,
                            reducedMotionOverride: !effectiveReducedMotion,
                          },
                        }))
                      }
                      className="w-full rounded-2xl bg-[#1b0a48] border border-[#6a54de]/60 p-3.5 flex items-center justify-between"
                    >
                      <span className="font-bold text-white">Reduced Motion</span>
                      <span
                        className={`px-3 py-1 rounded-full font-black text-[11px] ${
                          effectiveReducedMotion
                            ? 'bg-amber-400 text-[#280b5e]'
                            : 'bg-purple-900 text-purple-300'
                        }`}
                      >
                        {effectiveReducedMotion ? 'ON' : 'OFF'}
                      </span>
                    </button>

                    <div className="rounded-2xl bg-[#16083a] border border-purple-500/30 p-3 text-[11px] text-purple-200">
                      Mazes Completed: <strong>{profile.totalMazesCompleted}</strong> • Keys Found:{' '}
                      <strong>{profile.totalKeysCollected}</strong> • Chests Unlocked:{' '}
                      <strong>{profile.totalChestsUnlocked}</strong> • Non-Cash XP:{' '}
                      <strong>{(profile.activityXpEarned ?? 0).toLocaleString()}</strong>
                    </div>
                  </div>
                )}

                {/* 6. 120+ LEVELS SELECTOR + DAILY CHALLENGE + DESIGNATED ADMOB AD SLOT */}
                {subModal === 'levels' && (
                  <div className="space-y-4">
                    <button
                      type="button"
                      onClick={() => startMazeLevel(profile.highestUnlockedLevel, true)}
                      className="w-full rounded-2xl bg-gradient-to-r from-[#582cc4] to-[#2e1473] border border-amber-300/80 p-3 flex items-center justify-between active:scale-95 transition-transform"
                    >
                      <div className="text-left">
                        <div className="font-black text-amber-300 text-sm">
                          Today’s Daily Maze Challenge
                        </div>
                        <div className="text-[11px] text-purple-100">
                          {profile.dailyChallengeCompletedDate === todayKey
                            ? 'Completed today! Play again for practice'
                            : 'Special daily 11×11 puzzle — counts toward Daily Tasks!'}
                        </div>
                      </div>
                      <span className="px-3 py-1.5 rounded-full bg-amber-300 text-[#280b5e] font-black text-xs shrink-0">
                        Play
                      </span>
                    </button>

                    <div className="grid grid-cols-5 gap-2">
                      {Array.from({ length: TOTAL_MAZE_LEVELS }, (_, idx) => idx + 1).map((lvl) => {
                        const unlocked = lvl <= profile.highestUnlockedLevel;
                        const stars = profile.levelStars[lvl] || 0;
                        return (
                          <button
                            key={lvl}
                            type="button"
                            disabled={!unlocked}
                            onClick={() => startMazeLevel(lvl)}
                            className={`rounded-xl py-2 px-1 border flex flex-col items-center justify-center transition-transform ${
                              unlocked
                                ? 'bg-[#3d1c8d] border-[#8b7bff] text-white active:scale-90'
                                : 'bg-[#16083a] border-purple-900/60 text-purple-500 cursor-not-allowed'
                            }`}
                          >
                            <span className="font-black text-xs">{lvl}</span>
                            <span className="text-[9px] text-amber-300 leading-none mt-0.5">
                              {unlocked ? '★'.repeat(stars) || 'Play' : '🔒'}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Designated AdMob Area separated cleanly below level buttons (Menu / non-active play only) */}
                    {screen !== 'play' && (
                      <div className="mt-4 pt-3 border-t border-[#6d5ae6]/50">
                        <AdBannerSlot
                          placement="games"
                          variant="adaptive_banner"
                          userEmail={userEmail}
                          hasAdFree={hasAdFree}
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* 7. PAUSE OVERLAY */}
                {subModal === 'pause' && playState && (
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => setSubModal(null)}
                      className="w-full py-3 rounded-full bg-gradient-to-b from-[#ffe86b] to-[#eb8500] border border-[#fff4ad] text-[#280b5e] font-black text-sm flex items-center justify-center gap-2 active:scale-95 transition-transform"
                    >
                      <Play className="w-4 h-4 fill-[#280b5e]" />
                      <span>Resume Level {playState.levelNumber}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        startMazeLevel(playState.levelNumber, playState.isDailyChallenge)
                      }
                      className="w-full py-2.5 rounded-full bg-[#3d1c8d] border border-[#8b7bff] text-white font-bold text-xs active:scale-95"
                    >
                      Restart Level
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setProfile((p) => ({
                          ...p,
                          settings: { ...p.settings, soundEnabled: !p.settings.soundEnabled },
                        }))
                      }
                      className="w-full rounded-2xl bg-[#1b0a48] border border-[#6a54de]/60 p-3 flex items-center justify-between"
                    >
                      <span className="font-bold text-white flex items-center gap-2">
                        {profile.settings.soundEnabled ? (
                          <Volume2 className="w-4 h-4 text-cyan-300" />
                        ) : (
                          <VolumeX className="w-4 h-4 text-purple-300" />
                        )}
                        <span>Sound Effects</span>
                      </span>
                      <span className="font-black text-amber-300">
                        {profile.settings.soundEnabled ? 'ON' : 'OFF'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setScreen('menu');
                        setPlayState(null);
                        setSubModal(null);
                      }}
                      className="w-full py-2.5 rounded-full bg-[#240e5c] border border-[#6e5ae0] text-purple-100 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back to Maze Menu</span>
                    </button>
                  </div>
                )}

                {/* 8. VOLUNTARY REWARDED AD — SKIP LEVEL FLOW */}
                {subModal === 'skip_ad' && playState && (
                  <div className="space-y-3">
                    {skipAdFeedback && (
                      <div className="rounded-2xl p-3 border bg-rose-950/75 border-rose-400 text-rose-100 flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                        <span className="leading-snug font-semibold">{skipAdFeedback}</span>
                      </div>
                    )}

                    <div className="rounded-2xl bg-[#1c0a4a] border border-sky-400/60 p-3.5 space-y-2">
                      <div className="font-black text-sm text-amber-300">
                        Skip Level {playState.levelNumber}?
                      </div>
                      <p className="text-purple-100 leading-relaxed">
                        Watch 1 voluntary Google AdMob Rewarded Video Ad completely to unlock and jump directly to Level{' '}
                        {Math.min(TOTAL_MAZE_LEVELS, playState.levelNumber + 1)}.
                      </p>
                      <p className="text-[11px] text-purple-200 leading-relaxed">
                        • AdMob Rewarded Ads never grant cash or withdrawable wallet points.
                        <br />• If the ad is closed early or fails to load, the level is NOT skipped.
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={adBusy}
                      onClick={() => void handleConfirmSkipLevelWithAd()}
                      className="w-full py-3 rounded-full bg-gradient-to-b from-[#55cbff] to-[#0e4ee0] border border-[#a1e6ff] text-white font-black text-xs flex items-center justify-center gap-1.5 active:scale-95 disabled:opacity-55"
                    >
                      <PlayCircle className="w-4 h-4" />
                      <span>
                        {adBusy
                          ? 'Loading & Verifying AdMob Ad...'
                          : skipAdFeedback
                          ? 'Retry Watch Ad to Skip Level'
                          : 'Watch Ad & Skip Level'}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={adBusy}
                      onClick={() => setSubModal(null)}
                      className="w-full py-2.5 rounded-full bg-[#240e5c] border border-[#6e5ae0] text-purple-100 font-bold text-xs active:scale-95"
                    >
                      Keep Playing Level {playState.levelNumber}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

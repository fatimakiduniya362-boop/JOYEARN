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
  | 'settings'
  | 'levels'
  | 'pause'
  | 'skip_ad';

const MENU_ART_SRC = '/assets/aistudio/Treasure_Maze_Escape_Game_Menu_1bf18499.png';
const GAMEPLAY_ART_SRC = '/assets/aistudio/Treasure_Maze_Escape_Adventure_d8eb6bec.png';

const AMBIENT_SPARKLES = [
  { top: '18%', left: '12%', delay: '0s', size: 5, color: '#fde047' },
  { top: '26%', left: '41%', delay: '0.7s', size: 6, color: '#fef08a' },
  { top: '36%', left: '22%', delay: '1.4s', size: 4, color: '#7dd3fc' },
  { top: '54%', left: '53%', delay: '0.4s', size: 5, color: '#fde047' },
  { top: '48%', left: '84%', delay: '1.1s', size: 5, color: '#c4b5fd' },
  { top: '69%', left: '72%', delay: '1.9s', size: 4, color: '#fde047' },
  { top: '29%', left: '89%', delay: '2.2s', size: 4, color: '#7dd3fc' },
];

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

      {/* Portrait Mobile Container — No Bottom Nav Bar */}
      <div className="w-full max-w-[430px] h-full max-h-[932px] relative flex flex-col overflow-hidden bg-gradient-to-b from-[#07153f] via-[#131854] to-[#1a0f44] shadow-[0_0_50px_rgba(0,0,0,0.85)]">
        {/* ================================================================= */}
        {/* SCREEN 1: MAIN MENU (EXACT REFERENCE VISUAL MATCH)                */}
        {/* ================================================================= */}
        {screen === 'menu' && (
          <div className="relative flex-1 flex flex-col justify-between overflow-hidden">
            {/* Bottom Crystal & Stone Floor Artwork Layer */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[28%] z-0"
              style={{
                backgroundImage: `url('${MENU_ART_SRC}')`,
                backgroundSize: '100% auto',
                backgroundPosition: 'bottom center',
                backgroundRepeat: 'no-repeat',
              }}
            />

            {/* Subtle Crystal Glow Shimmer Overlays */}
            {!effectiveReducedMotion && (
              <>
                <div
                  className="pointer-events-none absolute bottom-[6%] left-[3%] w-16 h-16 rounded-full bg-fuchsia-400/25 blur-xl animate-maze-crystal z-0"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute bottom-[6%] right-[3%] w-16 h-16 rounded-full bg-cyan-400/25 blur-xl animate-maze-crystal z-0"
                  style={{ animationDelay: '1.1s' }}
                  aria-hidden="true"
                />
              </>
            )}

            {/* Ambient Magical Fireflies */}
            {!effectiveReducedMotion && (
              <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden="true">
                {AMBIENT_SPARKLES.map((sp, i) => (
                  <span
                    key={i}
                    className="absolute rounded-full animate-maze-sparkle"
                    style={{
                      top: sp.top,
                      left: sp.left,
                      width: `${sp.size}px`,
                      height: `${sp.size}px`,
                      backgroundColor: sp.color,
                      boxShadow: `0 0 8px ${sp.color}`,
                      animationDelay: sp.delay,
                    }}
                  />
                ))}
              </div>
            )}

            {/* --------------------------------------------------------------- */}
            {/* TOP ARTWORK HERO (Explorer + Glowing Key + Wooden Crown Sign    */}
            {/* + Purple Ribbon + Stone Ruins Archway + Top Navigation Header)  */}
            {/* --------------------------------------------------------------- */}
            <div
              className="relative w-full aspect-[941/696] shrink-0 z-10 overflow-hidden"
              style={{
                backgroundImage: `url('${MENU_ART_SRC}')`,
                backgroundSize: '100% auto',
                backgroundPosition: 'top center',
                backgroundRepeat: 'no-repeat',
              }}
            >
              {/* Soft Animated Light Overlays on Hero Artwork */}
              {!effectiveReducedMotion && (
                <>
                  {/* Golden Key Glow Halo */}
                  <div
                    className="pointer-events-none absolute top-[14%] left-[34%] w-[12%] h-[22%] rounded-full bg-amber-300/35 blur-md animate-maze-key-glow"
                    aria-hidden="true"
                  />
                  {/* Left & Right Castle Torches Glow */}
                  <div
                    className="pointer-events-none absolute top-[69%] left-[42%] w-[7%] h-[12%] rounded-full bg-amber-400/45 blur-md animate-maze-torch"
                    aria-hidden="true"
                  />
                  <div
                    className="pointer-events-none absolute top-[72%] left-[90%] w-[7%] h-[12%] rounded-full bg-amber-400/45 blur-md animate-maze-torch"
                    style={{ animationDelay: '0.8s' }}
                    aria-hidden="true"
                  />
                  {/* Glowing Archway Portal Aura */}
                  <div
                    className="pointer-events-none absolute top-[74%] left-[63%] w-[15%] h-[19%] rounded-t-full bg-amber-300/30 blur-lg animate-maze-torch"
                    style={{ animationDelay: '0.4s' }}
                    aria-hidden="true"
                  />
                </>
              )}

              {/* Interactive Top Bar Overlay (Preserves Exact Reference Spacing) */}
              {/* 1. Back Button (<) */}
              <button
                type="button"
                onClick={onClose}
                aria-label="Back to JoyEarn"
                className="absolute top-[3.4%] left-[2.2%] w-[10.4%] h-[12.8%] rounded-full flex items-center justify-center active:scale-90 transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span className="sr-only">Back</span>
              </button>

              {/* 2. Dynamic Coin Balance Pill + Green (+) Button */}
              <div
                onClick={() => {
                  setAdFeedback(null);
                  setSubModal('bonus_ad');
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    setAdFeedback(null);
                    setSubModal('bonus_ad');
                  }
                }}
                aria-label="Treasure Coins Balance — Watch Ad for Bonus"
                className="absolute top-[4.4%] left-[53%] w-[32.2%] h-[10.4%] rounded-full bg-gradient-to-b from-[#3d1c91] via-[#260e68] to-[#1a084a] border-[1.5px] border-[#8273ff] shadow-[0_3px_10px_rgba(7,2,30,0.75),inset_0_1px_1px_rgba(255,255,255,0.35)] flex items-center justify-between pl-1 pr-0.5 cursor-pointer active:scale-95 transition-transform duration-150"
              >
                {/* Gold Star Coin Icon */}
                <span className="w-6 h-6 rounded-full bg-gradient-to-b from-[#ffe96e] via-[#ffb81c] to-[#d97706] border border-[#fff5b8] flex items-center justify-center shadow-xs shrink-0">
                  <Star className="w-3.5 h-3.5 text-[#9a4800] fill-[#fff4a8]" />
                </span>
                <span className="text-white font-black text-[13px] tracking-tight tabular-nums drop-shadow-xs px-1 truncate">
                  {profile.coins.toLocaleString()}
                </span>
                {/* Glossy Green Plus (+) Circle */}
                <span className="w-6 h-6 rounded-full bg-gradient-to-b from-[#49f36f] to-[#0ca92e] border border-[#b4ffbf] flex items-center justify-center text-white font-black text-base leading-none shadow-[0_0_8px_rgba(34,197,94,0.6)] shrink-0">
                  +
                </span>
              </div>

              {/* 3. Settings Gear Button */}
              <button
                type="button"
                onClick={() => setSubModal('settings')}
                aria-label="Game Settings"
                className="absolute top-[3.4%] right-[2.2%] w-[10.4%] h-[12.8%] rounded-full flex items-center justify-center active:scale-90 transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span className="sr-only">Settings</span>
              </button>
            </div>

            {/* --------------------------------------------------------------- */}
            {/* MIDDLE STACK: STATS ROW, DAILY TASKS PANEL, 4 ACTION BUTTONS    */}
            {/* --------------------------------------------------------------- */}
            <div className="relative z-10 flex-1 flex flex-col justify-between px-3 pb-2.5 -mt-2 min-h-0">
              {/* Row 1: Levels | Best Score | Rewards */}
              <div className="grid grid-cols-3 gap-2">
                {/* Levels (120+) */}
                <button
                  type="button"
                  onClick={() => setSubModal('levels')}
                  className="rounded-[15px] border-[1.5px] border-[#786fff]/85 bg-gradient-to-b from-[#4e26ac]/95 via-[#321576]/95 to-[#210b54]/95 px-2 py-2 flex items-center gap-1.5 shadow-[0_6px_14px_rgba(6,2,28,0.75),inset_0_1px_1px_rgba(255,255,255,0.35)] active:scale-95 transition-transform duration-150 text-left"
                >
                  {/* Gamepad Icon */}
                  <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0 drop-shadow" aria-hidden="true">
                    <path
                      d="M9 12c-3.5 0-6 3.2-6 7.5 0 3.2 1.8 5.2 4 4.5 1.8-.6 3-2.5 4.8-2.5h12.4c1.8 0 3 1.9 4.8 2.5 2.2.7 4-1.3 4-4.5 0-4.3-2.5-7.5-6-7.5H9z"
                      fill="url(#mazeGamepadGrad)"
                      stroke="#e9d5ff"
                      strokeWidth="1.5"
                    />
                    <defs>
                      <linearGradient id="mazeGamepadGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#c4b5fd" />
                        <stop offset="100%" stopColor="#7c3aed" />
                      </linearGradient>
                    </defs>
                    <path d="M10 15.5v5M7.5 18h5" stroke="#2e1065" strokeWidth="2" strokeLinecap="round" />
                    <circle cx="24.5" cy="16.5" r="1.4" fill="#fef08a" />
                    <circle cx="27" cy="19" r="1.4" fill="#67e8f9" />
                  </svg>
                  <div className="min-w-0 leading-tight">
                    <div className="text-[11px] font-bold text-white/95 truncate">Levels</div>
                    <div className="text-[15px] font-black text-[#ffd84d] drop-shadow-xs tabular-nums">
                      120+
                    </div>
                  </div>
                </button>

                {/* Best Score */}
                <button
                  type="button"
                  onClick={() => setSubModal('leaderboard')}
                  className="rounded-[15px] border-[1.5px] border-[#786fff]/85 bg-gradient-to-b from-[#4e26ac]/95 via-[#321576]/95 to-[#210b54]/95 px-2 py-2 flex items-center gap-1.5 shadow-[0_6px_14px_rgba(6,2,28,0.75),inset_0_1px_1px_rgba(255,255,255,0.35)] active:scale-95 transition-transform duration-150 text-left"
                >
                  {/* Gold Trophy Icon */}
                  <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0 drop-shadow" aria-hidden="true">
                    <path
                      d="M11 7h14v9c0 4.5-3.1 7.5-7 7.5s-7-3-7-7.5V7z"
                      fill="url(#mazeTrophyGold)"
                      stroke="#fef9c3"
                      strokeWidth="1.2"
                    />
                    <path d="M11 9H7.5c0 4.5 2 6.5 3.5 6.8M25 9h3.5c0 4.5-2 6.5-3.5 6.8" fill="none" stroke="#fbbf24" strokeWidth="2" />
                    <path d="M15.5 23.5h5v3.5h-5zM12 27h12v3H12z" fill="#f59e0b" stroke="#fef08a" strokeWidth="1" />
                    <defs>
                      <linearGradient id="mazeTrophyGold" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#fef08a" />
                        <stop offset="100%" stopColor="#d97706" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="min-w-0 leading-tight">
                    <div className="text-[11px] font-bold text-white/95 truncate">Best Score</div>
                    <div className="text-[15px] font-black text-[#ffd84d] tabular-nums drop-shadow-xs truncate">
                      {profile.bestScore.toLocaleString()}
                    </div>
                  </div>
                </button>

                {/* Rewards */}
                <button
                  type="button"
                  onClick={() => {
                    setAdFeedback(null);
                    setSubModal('bonus_ad');
                  }}
                  className="rounded-[15px] border-[1.5px] border-[#786fff]/85 bg-gradient-to-b from-[#4e26ac]/95 via-[#321576]/95 to-[#210b54]/95 px-2 py-2 flex items-center gap-1.5 shadow-[0_6px_14px_rgba(6,2,28,0.75),inset_0_1px_1px_rgba(255,255,255,0.35)] active:scale-95 transition-transform duration-150 text-left"
                >
                  {/* Red & Gold Gift Box */}
                  <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0 drop-shadow" aria-hidden="true">
                    <rect x="7" y="15" width="22" height="15" rx="2.5" fill="#e11d48" stroke="#fecdd3" strokeWidth="1.2" />
                    <rect x="5.5" y="11.5" width="25" height="5" rx="1.5" fill="#f43f5e" stroke="#ffe4e6" strokeWidth="1.2" />
                    <rect x="16" y="11.5" width="4" height="18.5" fill="#fde047" />
                    <path d="M18 11.5c-2.5-3.5-6.5-3-6.5-.5s4 1 6.5.5zm0 0c2.5-3.5 6.5-3 6.5-.5s-4 1-6.5.5z" fill="#fde047" stroke="#ca8a04" strokeWidth="0.9" />
                  </svg>
                  <div className="min-w-0 leading-tight">
                    <div className="text-[11px] font-bold text-white/95 truncate">Rewards</div>
                    <div className="text-[11px] font-black text-white leading-tight truncate">
                      Up to 500 Pts
                    </div>
                  </div>
                </button>
              </div>

              {/* Row 2: Daily Tasks Panel */}
              <div className="rounded-[18px] border-2 border-[#6e64ff]/90 bg-gradient-to-b from-[#46209e]/95 via-[#2e1370]/95 to-[#1f0a50]/95 p-2.5 shadow-[0_10px_24px_rgba(6,2,28,0.82),inset_0_1px_1px_rgba(255,255,255,0.35)]">
                {/* Daily Tasks Header */}
                <div className="flex items-center justify-between gap-2 px-0.5 mb-2">
                  <div className="flex items-center gap-2">
                    {/* Calendar Icon */}
                    <svg viewBox="0 0 28 28" className="w-6 h-6 shrink-0" aria-hidden="true">
                      <rect x="3" y="5" width="22" height="20" rx="4" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
                      <path d="M3 9a4 4 0 014-4h14a4 4 0 014 4v2H3V9z" fill="#ef4444" />
                      <rect x="7" y="13.5" width="3.5" height="3.5" rx="0.8" fill="#60a5fa" />
                      <rect x="12.2" y="13.5" width="3.5" height="3.5" rx="0.8" fill="#60a5fa" />
                      <rect x="17.5" y="13.5" width="3.5" height="3.5" rx="0.8" fill="#f97316" />
                      <rect x="7" y="18.5" width="3.5" height="3.5" rx="0.8" fill="#34d399" />
                      <rect x="12.2" y="18.5" width="3.5" height="3.5" rx="0.8" fill="#f97316" />
                    </svg>
                    <span className="text-white font-black text-[15px] tracking-tight drop-shadow-xs">
                      Daily Tasks
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Gold Clock Icon */}
                    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                      <circle cx="12" cy="12" r="9.5" fill="#1e0b4e" stroke="#facc15" strokeWidth="2.2" />
                      <path d="M12 7v5.2l3.5 2" stroke="#facc15" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="text-[#ffd84d] font-extrabold text-[12px] tabular-nums">
                      Reset in: {countdown}
                    </span>
                  </div>
                </div>

                {/* Inner Task Progress Row */}
                <div className="rounded-[14px] bg-[#1b0948]/95 border border-[#6a52dc]/80 px-2.5 py-2 flex items-center gap-2.5 shadow-inner">
                  {/* Glowing Treasure Chest Icon (tap opens Ad-Gated Daily Reward!) */}
                  <button
                    type="button"
                    onClick={() => {
                      setAdFeedback(null);
                      setSubModal('bonus_ad');
                    }}
                    title="Daily Treasure Reward"
                    className={`w-12 h-12 rounded-xl bg-gradient-to-b from-[#3b1c86] to-[#230c57] border border-[#7c66f2]/80 flex items-center justify-center shrink-0 shadow-md active:scale-95 transition-transform duration-150 ${
                      !effectiveReducedMotion ? 'animate-maze-chest-glow' : ''
                    }`}
                  >
                    <svg viewBox="0 0 40 40" className="w-9 h-9" aria-hidden="true">
                      <rect x="5" y="16" width="30" height="17" rx="3" fill="#b45309" stroke="#fde047" strokeWidth="1.8" />
                      <path d="M5 17c0-6 5-9 15-9s15 3 15 9H5z" fill="#d97706" stroke="#fef08a" strokeWidth="1.8" />
                      <rect x="11" y="9" width="3" height="24" fill="#fbbf24" />
                      <rect x="26" y="9" width="3" height="24" fill="#fbbf24" />
                      <rect x="17" y="15" width="6" height="7" rx="1.5" fill="#fef08a" stroke="#92400e" strokeWidth="1.2" />
                      <circle cx="20" cy="18.5" r="1.3" fill="#451a03" />
                    </svg>
                  </button>

                  {/* Title + Animated Green Progress Bar */}
                  <div className="flex-1 min-w-0">
                    <div className="text-white font-extrabold text-[13px] truncate leading-tight">
                      {activeMenuTask.title}
                    </div>
                    <div className="mt-1.5 h-[19px] rounded-full bg-[#10052e] border border-[#654cd0] relative overflow-hidden flex items-center justify-center">
                      <div
                        className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#2fe859] via-[#1bd446] to-[#11b538] transition-all duration-500 ease-out"
                        style={{ width: `${taskProgressPct}%` }}
                      />
                      <span className="relative z-10 text-white font-black text-[11px] tabular-nums drop-shadow">
                        {activeMenuTask.currentProgress} / {activeMenuTask.targetProgress}
                      </span>
                    </div>
                  </div>

                  {/* Coin Reward + Go/Claim Button */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="flex items-center gap-1">
                      <span className="w-5 h-5 rounded-full bg-gradient-to-b from-[#ffe868] to-[#e08900] border border-[#fff4ad] flex items-center justify-center shadow-xs">
                        <Star className="w-3 h-3 text-[#8a3e00] fill-[#fff5b8]" />
                      </span>
                      <span className="text-white font-black text-[13px] tabular-nums">
                        +{activeMenuTask.rewardPoints}
                      </span>
                    </div>

                    {activeMenuTask.status === 'ready_to_claim' ? (
                      <button
                        type="button"
                        onClick={() => onClaimGameTask?.(activeMenuTask.id)}
                        className="h-[34px] px-3 rounded-full bg-gradient-to-b from-[#49f36f] to-[#0ca92e] border-2 border-[#b4ffbf] text-white font-black text-xs shadow-[0_0_12px_rgba(34,197,94,0.6)] active:scale-95 transition-transform duration-150"
                      >
                        Claim
                      </button>
                    ) : activeMenuTask.status === 'claimed' ? (
                      <span className="h-[34px] px-2.5 rounded-full bg-emerald-600/80 border border-emerald-300 text-white font-black text-xs inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Done
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startMazeLevel(profile.highestUnlockedLevel)}
                        className="h-[34px] min-w-[54px] px-3 rounded-full bg-gradient-to-b from-[#55cbff] via-[#1c82ff] to-[#0b49dc] border-[1.5px] border-[#9ee6ff] text-white font-black text-[13px] shadow-[0_0_14px_rgba(40,162,255,0.6)] active:scale-95 transition-transform duration-150"
                      >
                        Go
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Row 3: 4 Action Buttons */}
              <div className="grid grid-cols-4 gap-2">
                {/* 1. Game Rules */}
                <button
                  type="button"
                  onClick={() => setSubModal('rules')}
                  className="rounded-[16px] border-[1.5px] border-[#7f74ff]/90 bg-gradient-to-b from-[#5b2ec2]/95 via-[#3a1a86]/95 to-[#250d5d]/95 py-2 px-1 flex flex-col items-center justify-center gap-1 shadow-[0_6px_14px_rgba(6,2,28,0.8),inset_0_1px_1px_rgba(255,255,255,0.4)] active:scale-95 transition-transform duration-150"
                >
                  <svg viewBox="0 0 40 40" className="w-9 h-9 drop-shadow" aria-hidden="true">
                    <path d="M8 10c4-2 8-1 12 0s8 2 12 0v20c-4 2-8 1-12 0s-8-2-12 0V10z" fill="#fde68a" stroke="#b45309" strokeWidth="1.6" />
                    <path d="M12 18c4-3 9 5 14 2" fill="none" stroke="#92400e" strokeWidth="1.8" strokeDasharray="2.5 2.5" strokeLinecap="round" />
                    <path d="M12 14l4 4m0-4l-4 4" stroke="#ef4444" strokeWidth="2.2" strokeLinecap="round" />
                    <circle cx="27" cy="21" r="2.2" fill="#22c55e" />
                  </svg>
                  <span className="text-[10.5px] font-extrabold text-white leading-[1.15] text-center">
                    Game
                    <br />
                    Rules
                  </span>
                </button>

                {/* 2. Leaderboard */}
                <button
                  type="button"
                  onClick={() => setSubModal('leaderboard')}
                  className="rounded-[16px] border-[1.5px] border-[#7f74ff]/90 bg-gradient-to-b from-[#5b2ec2]/95 via-[#3a1a86]/95 to-[#250d5d]/95 py-2 px-1 flex flex-col items-center justify-center gap-1 shadow-[0_6px_14px_rgba(6,2,28,0.8),inset_0_1px_1px_rgba(255,255,255,0.4)] active:scale-95 transition-transform duration-150"
                >
                  <svg viewBox="0 0 40 40" className="w-9 h-9 drop-shadow" aria-hidden="true">
                    <path
                      d="M7 27l-2-13 9 6 6-10 6 10 9-6-2 13H7z"
                      fill="url(#mazeCrownGrad)"
                      stroke="#fef9c3"
                      strokeWidth="1.4"
                      strokeLinejoin="round"
                    />
                    <rect x="7" y="27" width="26" height="4" rx="1.5" fill="#f59e0b" stroke="#fef08a" strokeWidth="1" />
                    <circle cx="20" cy="8.5" r="2" fill="#fef08a" />
                    <circle cx="5" cy="13" r="1.6" fill="#fef08a" />
                    <circle cx="35" cy="13" r="1.6" fill="#fef08a" />
                    <defs>
                      <linearGradient id="mazeCrownGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#fef08a" />
                        <stop offset="100%" stopColor="#d97706" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <span className="text-[10.5px] font-extrabold text-white leading-[1.15] text-center">
                    Leaderboard
                  </span>
                </button>

                {/* 3. Achievements */}
                <button
                  type="button"
                  onClick={() => setSubModal('achievements')}
                  className="rounded-[16px] border-[1.5px] border-[#7f74ff]/90 bg-gradient-to-b from-[#5b2ec2]/95 via-[#3a1a86]/95 to-[#250d5d]/95 py-2 px-1 flex flex-col items-center justify-center gap-1 shadow-[0_6px_14px_rgba(6,2,28,0.8),inset_0_1px_1px_rgba(255,255,255,0.4)] active:scale-95 transition-transform duration-150"
                >
                  <svg viewBox="0 0 40 40" className="w-9 h-9 drop-shadow" aria-hidden="true">
                    <path d="M14 23l-3 12 6-3 3 3V23z" fill="#ef4444" stroke="#fecaca" strokeWidth="1" />
                    <path d="M26 23l3 12-6-3-3 3V23z" fill="#dc2626" stroke="#fecaca" strokeWidth="1" />
                    <circle cx="20" cy="16" r="10.5" fill="url(#mazeMedalGold)" stroke="#fef9c3" strokeWidth="1.6" />
                    <path d="M20 9.5l2 4.1 4.5.6-3.2 3.1.8 4.4-4.1-2.1-4.1 2.1.8-4.4-3.2-3.1 4.5-.6z" fill="#fff7cc" />
                    <defs>
                      <linearGradient id="mazeMedalGold" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#fef08a" />
                        <stop offset="100%" stopColor="#d97706" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <span className="text-[10.5px] font-extrabold text-white leading-[1.15] text-center">
                    Achievements
                  </span>
                </button>

                {/* 4. Watch Ad & Earn Bonus */}
                <button
                  type="button"
                  onClick={() => {
                    setAdFeedback(null);
                    setSubModal('bonus_ad');
                  }}
                  className="rounded-[16px] border-[1.5px] border-[#7f74ff]/90 bg-gradient-to-b from-[#5b2ec2]/95 via-[#3a1a86]/95 to-[#250d5d]/95 py-2 px-1 flex flex-col items-center justify-center gap-1 shadow-[0_6px_14px_rgba(6,2,28,0.8),inset_0_1px_1px_rgba(255,255,255,0.4)] active:scale-95 transition-transform duration-150"
                >
                  <svg viewBox="0 0 40 40" className="w-9 h-9 drop-shadow" aria-hidden="true">
                    <rect x="6" y="15" width="24" height="17" rx="2.5" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.2" />
                    <path d="M6 15l2-6 22-4 2 6-26 4z" fill="#f8fafc" stroke="#475569" strokeWidth="1" />
                    <path d="M10 9.5l3 4M17 8.2l3 4M24 6.8l3 4" stroke="#1e293b" strokeWidth="2.5" />
                    <path d="M15 20l9 4-9 4v-8z" fill="#ffffff" />
                    <circle cx="30" cy="27" r="6" fill="#0ea5e9" stroke="#e0f2fe" strokeWidth="1.4" />
                    <path d="M28.5 24.5l4.5 2.5-4.5 2.5v-5z" fill="#ffffff" />
                  </svg>
                  <span className="text-[9.5px] font-extrabold text-white leading-[1.12] text-center">
                    Watch Ad
                    <br />
                    &amp; Earn Bonus
                  </span>
                </button>
              </div>

              {/* Row 4: Large Gold Play Now CTA */}
              <div className="pt-1 pb-2 flex justify-center">
                <button
                  type="button"
                  onClick={() => startMazeLevel(profile.highestUnlockedLevel)}
                  className={`w-[78%] h-[54px] rounded-full bg-gradient-to-b from-[#ffe975] via-[#ffbf18] to-[#e47900] border-[3px] border-[#fff5b3] shadow-[0_8px_22px_rgba(255,180,0,0.48),0_4px_0_#9b4800] flex items-center justify-center gap-2.5 active:scale-95 transition-transform duration-150 ${
                    !effectiveReducedMotion ? 'animate-maze-cta-pulse' : ''
                  }`}
                >
                  <span
                    className="w-7 h-7 flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 28 28" className="w-7 h-7 drop-shadow">
                      <path
                        d="M7 4.5l16 9.5-16 9.5V4.5z"
                        fill="#4118a8"
                        stroke="#c4b5fd"
                        strokeWidth="1.4"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <span
                    className="text-[24px] font-black tracking-tight text-[#33128d]"
                    style={{ textShadow: '0 1px 0 rgba(255,255,255,0.75)' }}
                  >
                    Play Now
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* SCREEN 2: ACTIVE MAZE GAMEPLAY (EXACT REFERENCE GAMEPLAY LAYOUT)  */}
        {/* ================================================================= */}
        {screen === 'play' && playState && (
          <div
            className={`relative flex-1 flex flex-col justify-between overflow-hidden bg-gradient-to-b from-[#07153f] via-[#131854] to-[#1a0f44] text-white transition-opacity duration-200 ${
              levelTransitioning ? 'opacity-65' : 'opacity-100'
            }`}
          >
            {/* Bottom Crystal & Stone Floor Artwork Layer */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[14%] z-0"
              style={{
                backgroundImage: `url('${GAMEPLAY_ART_SRC}')`,
                backgroundSize: '100% auto',
                backgroundPosition: 'bottom center',
                backgroundRepeat: 'no-repeat',
              }}
            />

            {/* Subtle Crystal Shimmer at Bottom */}
            {!effectiveReducedMotion && (
              <>
                <div
                  className="pointer-events-none absolute bottom-[2%] left-[4%] w-14 h-14 rounded-full bg-fuchsia-400/25 blur-xl animate-maze-crystal z-0"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute bottom-[2%] right-[4%] w-14 h-14 rounded-full bg-cyan-400/25 blur-xl animate-maze-crystal z-0"
                  style={{ animationDelay: '1.1s' }}
                  aria-hidden="true"
                />
              </>
            )}

            {/* --------------------------------------------------------------- */}
            {/* TOP HUD BAR: Pause (||) | Level | Score | Coins | Hearts        */}
            {/* --------------------------------------------------------------- */}
            <div className="relative z-20 px-2.5 pt-2 pb-1 flex items-center justify-between gap-1.5 bg-[#09123a]/90">
              {/* Circular Purple Pause Button */}
              <button
                type="button"
                onClick={() => setSubModal('pause')}
                aria-label="Pause Game"
                className="w-10 h-10 rounded-full bg-gradient-to-b from-[#7a3cff] via-[#5321c9] to-[#34118a] border-2 border-[#a78bfa] shadow-[0_3px_10px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.45)] flex items-center justify-center shrink-0 active:scale-90 transition-transform duration-150"
              >
                <Pause className="w-4 h-4 text-white fill-white" />
              </button>

              {/* Level Pill */}
              <div className="rounded-xl bg-gradient-to-b from-[#331a82] to-[#1a0b4d] border border-[#7465f7] px-2.5 py-1 text-center shadow-inner min-w-[66px]">
                <div className="text-[9.5px] font-bold text-white/85 leading-none">Level</div>
                <div className="text-[13px] font-black text-[#ffd84d] leading-tight tabular-nums mt-0.5">
                  {playState.isDailyChallenge
                    ? 'Daily'
                    : `${playState.levelNumber} / ${playState.levelNumber <= 30 ? 30 : TOTAL_MAZE_LEVELS}`}
                </div>
              </div>

              {/* Score Pill (Animates on score increase) */}
              <div
                key={`score_${scoreBumpKey}`}
                className={`rounded-xl bg-gradient-to-b from-[#331a82] to-[#1a0b4d] border border-[#7465f7] px-2 py-1 flex items-center gap-1.5 shadow-inner min-w-[76px] ${
                  scoreBumpKey > 0 && !effectiveReducedMotion ? 'animate-maze-counter-bump' : ''
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-gradient-to-b from-[#ffe96e] to-[#e08900] flex items-center justify-center shrink-0">
                  <Star className="w-3.5 h-3.5 text-[#8a3e00] fill-[#fff5b8]" />
                </span>
                <div className="leading-tight text-center flex-1">
                  <div className="text-[9.5px] font-bold text-white/85 leading-none">Score</div>
                  <div className="text-[13px] font-black text-white tabular-nums leading-tight mt-0.5">
                    {playState.score.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Coins Pill (Animates on coin increase) */}
              <div
                key={`coins_${coinBumpKey}`}
                className={`rounded-xl bg-gradient-to-b from-[#331a82] to-[#1a0b4d] border border-[#7465f7] px-2 py-1 flex items-center gap-1.5 shadow-inner min-w-[76px] ${
                  coinBumpKey > 0 && !effectiveReducedMotion ? 'animate-maze-counter-bump' : ''
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-gradient-to-b from-[#ffe96e] to-[#d97706] border border-[#fff4b8] flex items-center justify-center shrink-0">
                  <Star className="w-3 h-3 text-[#9a4800] fill-[#fff4b8]" />
                </span>
                <div className="leading-tight text-center flex-1">
                  <div className="text-[9.5px] font-bold text-white/85 leading-none">Coins</div>
                  <div className="text-[13px] font-black text-white tabular-nums leading-tight mt-0.5">
                    {playState.coinsEarnedInRun.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Hearts Pill */}
              <div className="rounded-xl bg-gradient-to-b from-[#331a82] to-[#1a0b4d] border border-[#7465f7] px-2.5 py-1.5 flex items-center gap-1 shadow-inner shrink-0">
                <Heart className="w-4 h-4 text-rose-500 fill-rose-500 drop-shadow" />
                <span className="text-[13px] font-black text-white tabular-nums">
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
              {/* Ornate Stone Maze Frame + 4 Corner Glowing Purple Crystals */}
              <div className="relative w-full max-w-[388px] aspect-square p-2.5 rounded-[18px] bg-gradient-to-b from-[#8b7ab8] via-[#655294] to-[#473672] border-2 border-[#a896d6] shadow-[0_14px_34px_rgba(4,2,20,0.85),inset_0_2px_2px_rgba(255,255,255,0.35)]">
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
                {/* 4 Glowing Purple Corner Crystals */}
                {[
                  '-top-2 -left-2',
                  '-top-2 -right-2',
                  '-bottom-2 -left-2',
                  '-bottom-2 -right-2',
                ].map((pos, idx) => (
                  <div
                    key={idx}
                    className={`pointer-events-none absolute ${pos} w-7 h-7 z-20 flex items-center justify-center ${
                      !effectiveReducedMotion ? 'animate-maze-crystal' : ''
                    }`}
                    style={{ animationDelay: `${idx * 0.45}s` }}
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 32 32" className="w-7 h-7 drop-shadow-[0_0_8px_rgba(217,70,239,0.9)]">
                      <polygon
                        points="16,2 28,11 23,28 9,28 4,11"
                        fill="url(#cornerGemGrad)"
                        stroke="#f5d0fe"
                        strokeWidth="1.6"
                      />
                      <polygon points="16,2 28,11 16,15 4,11" fill="#f0abfc" opacity="0.65" />
                      <defs>
                        <linearGradient id="cornerGemGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#f0abfc" />
                          <stop offset="55%" stopColor="#c026d3" />
                          <stop offset="100%" stopColor="#6b21a8" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                ))}

                {/* Maze Inner Grid */}
                <div
                  className="relative w-full h-full rounded-xl overflow-hidden bg-[#241359] grid gap-[1px] p-[1px] shadow-inner"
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
                              ? 'cursor-default border-t border-white/25 border-b-2 border-b-[#2c1c54] shadow-inner overflow-hidden'
                              : 'cursor-pointer active:brightness-125'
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
                                ? `linear-gradient(180deg, ${playState.chapter.wallColor} 0%, #3d2c6b 100%)`
                                : isExit && exitUnlocked
                                ? 'radial-gradient(circle, #fbbf24 0%, #065f46 85%)'
                                : playState.chapter.floorColor,
                          }}
                          aria-label={`Row ${r + 1} Column ${c + 1} ${tile}`}
                        >
                          {/* Carved stone brick crease + mossy border leaf accent */}
                          {tile === 'wall' && (
                            <>
                              <span
                                className="pointer-events-none absolute inset-x-1 top-1/2 h-[1px] bg-black/20"
                                aria-hidden="true"
                              />
                              {hasMossAccent && (
                                <span
                                  className="pointer-events-none absolute top-0 left-0 w-2.5 h-2 rounded-br-full bg-emerald-500/80 border-r border-b border-emerald-200/40"
                                  aria-hidden="true"
                                />
                              )}
                            </>
                          )}

                          {/* Exit Wooden Archway Door */}
                          {isExit && (
                            <span
                              className={`flex items-center justify-center w-[86%] h-[86%] ${
                                doorUnlockFlash && !effectiveReducedMotion
                                  ? 'animate-maze-door-unlock'
                                  : ''
                              }`}
                              title={exitUnlocked ? 'Exit Unlocked!' : 'Locked Exit Door'}
                            >
                              <svg viewBox="0 0 32 32" className="w-full h-full drop-shadow">
                                <path
                                  d="M6 29V15a10 10 0 0120 0v14H6z"
                                  fill={exitUnlocked ? '#fde047' : '#92400e'}
                                  stroke="#e2d4f8"
                                  strokeWidth="2"
                                />
                                {exitUnlocked ? (
                                  <circle cx="16" cy="17" r="4.5" fill="#fffbeb" />
                                ) : (
                                  <>
                                    <rect x="11.5" y="15" width="9" height="7" rx="1.5" fill="#fbbf24" stroke="#78350f" strokeWidth="1" />
                                    <path d="M13.5 15v-2.2a2.5 2.5 0 015 0V15" fill="none" stroke="#fef08a" strokeWidth="1.6" />
                                  </>
                                )}
                              </svg>
                            </span>
                          )}

                          {/* Golden Key inside Crate / Shrine */}
                          {keyObj && (
                            <span
                              className={`w-[86%] h-[86%] flex items-center justify-center drop-shadow-[0_0_6px_rgba(253,224,71,0.9)] ${
                                !effectiveReducedMotion ? 'animate-maze-key-glow' : ''
                              }`}
                              title="Golden Key"
                            >
                              <svg viewBox="0 0 36 36" className="w-full h-full" aria-hidden="true">
                                <rect x="5" y="8" width="26" height="22" rx="3" fill="#78350f" stroke="#d97706" strokeWidth="1.4" />
                                <path d="M6 15h24M6 23h24" stroke="#92400e" strokeWidth="1.2" />
                                <circle cx="13" cy="18" r="5" fill="#fde047" stroke="#92400e" strokeWidth="1.3" />
                                <circle cx="13" cy="18" r="2" fill="#78350f" />
                                <path d="M18 18h10v2.5h-2.5V23h-2.5v-2.5H18V18z" fill="#facc15" stroke="#92400e" strokeWidth="1" />
                              </svg>
                            </span>
                          )}

                          {/* Treasure Chest (Glows & Opens ONLY when keys are collected) */}
                          {chestObj && !keyObj && (
                            <span
                              className={`w-[86%] h-[86%] flex items-center justify-center ${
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
                              <svg viewBox="0 0 36 36" className="w-full h-full drop-shadow">
                                <rect
                                  x="5"
                                  y="15"
                                  width="26"
                                  height="15"
                                  rx="2.5"
                                  fill={chestObj.opened ? '#fbbf24' : '#b45309'}
                                  stroke="#fde047"
                                  strokeWidth="1.6"
                                />
                                <path
                                  d={
                                    chestObj.opened
                                      ? 'M4 13c0-5 5-8 14-8s14 3 14 8H4z'
                                      : 'M5 16c0-5 5-8 13-8s13 3 13 8H5z'
                                  }
                                  fill="#d97706"
                                  stroke="#fef08a"
                                  strokeWidth="1.6"
                                />
                                <rect x="15.5" y="14" width="5" height="6" rx="1" fill="#fef08a" />
                                {!exitUnlocked && !chestObj.opened && (
                                  <circle cx="18" cy="17" r="1.4" fill="#451a03" />
                                )}
                              </svg>
                            </span>
                          )}

                          {/* Purple Crystal Gem */}
                          {gemObj && !keyObj && !chestObj && !isExit && (
                            <span
                              className={`w-[72%] h-[72%] flex items-center justify-center ${
                                !effectiveReducedMotion ? 'animate-maze-gem-pulse' : ''
                              }`}
                              title="Purple Crystal Gem"
                            >
                              <svg viewBox="0 0 28 28" className="w-full h-full drop-shadow-[0_0_6px_rgba(217,70,239,0.85)]">
                                <polygon
                                  points="14,2 24,10 19,25 9,25 4,10"
                                  fill="#d946ef"
                                  stroke="#fae8ff"
                                  strokeWidth="1.5"
                                />
                                <polygon points="14,2 24,10 14,14 4,10" fill="#f5d0fe" opacity="0.7" />
                              </svg>
                            </span>
                          )}

                          {/* Gold Coin */}
                          {coinObj && !keyObj && !chestObj && !gemObj && !isExit && (
                            <span
                              className={`w-[62%] h-[62%] rounded-full bg-gradient-to-b from-[#ffe96e] via-[#ffbe1a] to-[#d97706] border border-[#fff6bf] shadow-[0_0_6px_rgba(250,204,21,0.75)] flex items-center justify-center ${
                                !effectiveReducedMotion ? 'animate-maze-coin-float' : ''
                              }`}
                              title="Gold Coin"
                            >
                              <Star className="w-2.5 h-2.5 text-[#9a4800] fill-[#fff5b8]" />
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
                      className={`absolute w-[88%] h-[42%] bottom-[6%] rounded-full border-2 border-cyan-300 bg-cyan-400/25 shadow-[0_0_12px_rgba(34,211,238,0.95)] ${
                        !effectiveReducedMotion ? 'animate-maze-player-ring' : ''
                      }`}
                    />
                    {/* Animated Explorer Character */}
                    <span
                      key={`hop_${stepAnimKey}`}
                      className={`relative z-10 w-[86%] h-[86%] flex items-center justify-center ${
                        stepAnimKey > 0 && !effectiveReducedMotion ? 'animate-maze-explorer-hop' : ''
                      }`}
                      style={{
                        transform: playState.facing === 'left' ? 'scaleX(-1)' : 'scaleX(1)',
                      }}
                    >
                      <svg viewBox="0 0 36 36" className="w-full h-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]">
                        {/* Explorer Hat */}
                        <ellipse cx="18" cy="10.5" rx="11" ry="3.2" fill="#d97706" stroke="#fef3c7" strokeWidth="1" />
                        <path d="M11 10.5a7 6 0 0114 0H11z" fill="#f59e0b" />
                        <rect x="11.5" y="9" width="13" height="2" fill="#7c2d12" />
                        {/* Face & Hair */}
                        <circle cx="18" cy="16" r="5" fill="#fed7aa" />
                        <circle cx="16.5" cy="15.8" r="0.8" fill="#451a03" />
                        <circle cx="19.8" cy="15.8" r="0.8" fill="#451a03" />
                        {/* Red Scarf & Explorer Jacket */}
                        <path d="M12.5 21.5h11l1.5 7.5h-14l1.5-7.5z" fill="#fef3c7" stroke="#b45309" strokeWidth="1" />
                        <path d="M13 20.5h10l-1.5 2.5h-7L13 20.5z" fill="#ef4444" />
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
            {/* BOTTOM 3 ACTION BUTTONS: Restart | Hint (badge) | Skip Level AD */}
            {/* --------------------------------------------------------------- */}
            <div className="relative z-20 px-2.5 pb-4 pt-1.5 grid grid-cols-3 gap-2">
              {/* 1. Restart */}
              <button
                type="button"
                onClick={() => startMazeLevel(playState.levelNumber, playState.isDailyChallenge)}
                className="h-[46px] rounded-full bg-gradient-to-b from-[#5d2ed1] via-[#3c188f] to-[#280c66] border-2 border-[#9a8eff] shadow-[0_6px_14px_rgba(4,2,20,0.85),inset_0_1px_1px_rgba(255,255,255,0.4)] flex items-center justify-center gap-1.5 px-2 active:scale-95 transition-transform duration-150"
              >
                <Gamepad2 className="w-5 h-5 text-white shrink-0" />
                <span className="text-[13px] font-black text-white truncate">Restart</span>
              </button>

              {/* 2. Hint (with badge) */}
              <button
                type="button"
                disabled={adBusy || playState.status !== 'playing'}
                onClick={() => void handleRevealHint()}
                className="relative h-[46px] rounded-full bg-gradient-to-b from-[#5d2ed1] via-[#3c188f] to-[#280c66] border-2 border-[#9a8eff] shadow-[0_6px_14px_rgba(4,2,20,0.85),inset_0_1px_1px_rgba(255,255,255,0.4)] flex items-center justify-center gap-1.5 px-2 active:scale-95 transition-transform duration-150 disabled:opacity-55"
              >
                <Lightbulb className="w-5 h-5 text-amber-300 fill-amber-300 shrink-0" />
                <span className="text-[13px] font-black text-white truncate">Hint</span>
                <span className="absolute -top-1.5 -right-1 w-5 h-5 rounded-full bg-rose-600 border border-white text-white font-black text-[10px] flex items-center justify-center shadow">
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
                className="relative h-[46px] rounded-full bg-gradient-to-b from-[#5d2ed1] via-[#3c188f] to-[#280c66] border-2 border-[#9a8eff] shadow-[0_6px_14px_rgba(4,2,20,0.85),inset_0_1px_1px_rgba(255,255,255,0.4)] flex items-center justify-center gap-1 px-2 active:scale-95 transition-transform duration-150 disabled:opacity-55"
              >
                <FastForward className="w-4 h-4 text-white fill-white shrink-0" />
                <span className="text-[12px] font-black text-white truncate">Skip Level</span>
                <span className="absolute -top-1.5 -right-1 px-1.5 h-4 rounded-full bg-rose-600 border border-white text-white font-black text-[9px] flex items-center justify-center shadow">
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
                  {subModal === 'achievements' && 'Achievements'}
                  {subModal === 'bonus_ad' && 'Daily Reward & Ad Bonus'}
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

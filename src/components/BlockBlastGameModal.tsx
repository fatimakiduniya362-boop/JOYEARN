import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  ArrowLeft,
  Settings,
  Trophy,
  Gift,
  Sparkles,
  RotateCcw,
  Volume2,
  VolumeX,
  Music,
  Smartphone,
  Globe,
  ShieldCheck,
  FileText,
  Play,
  Award,
  CheckCircle2,
  Coins,
  Zap,
  X,
  AlertCircle,
  Grid3X3,
  History,
  Crown,
} from 'lucide-react';
import {
  BOARD_SIZE,
  RESCUE_SIZE,
  BlockColorKey,
  TrayBlock,
  canPlaceShape,
  createEmptyBoard,
  generateBlockTray,
  hasAnyValidMove,
  placeShapeOnBoard,
  suggestBestRescueArea,
  validateRescueArea,
  applyRescueAreaClear,
  getLevelAndMilestone,
} from '../services/blockBlastEngine';
import {
  BlockBlastSavedState,
  loadBlockBlastState,
  saveBlockBlastState,
  savePreAdGameBackup,
  restorePreAdGameBackup,
  clearBlockBlastProgress,
  getCurrentWeekKey,
} from '../services/blockBlastStorage';
import {
  BlockBlastAdSettings,
  getBlockBlastAdSettings,
  saveBlockBlastAdSettings,
  isNativeAdMobBridgeAvailable,
  showRealRewardedAd,
  maybeShowGameInterstitial,
} from '../services/blockBlastAdService';
import { adMobManager } from '../services/adMobService';
import { getLocalDateKey } from '../services/learningStreakService';
import type { VerifiedRewardedAdCallbackPayload } from './AdMobRewardedModal';
import type { GameProgressEvent } from '../services/gameTasksService';

interface BlockBlastGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  userUid?: string;
  userEmail?: string | null;
  userName?: string;
  defaultUrdu?: boolean;
  onVerifiedRewardedAd?: (verified: VerifiedRewardedAdCallbackPayload) => void;
  onGameProgressEvent?: (event: GameProgressEvent) => void;
}

const BLOCK_STYLE_MAP: Record<
  BlockColorKey,
  { bg: string; border: string; glow: string; shine: string }
> = {
  turquoise: {
    bg: 'bg-gradient-to-br from-[#5ef2ff] via-[#14d4e8] to-[#0288a7]',
    border: 'border-t-[#c8fbff] border-l-[#8ff7ff] border-r-[#046c86] border-b-[#024f64]',
    glow: 'shadow-[0_3px_10px_rgba(20,212,232,0.5)]',
    shine: 'bg-white/45',
  },
  cyan: {
    bg: 'bg-gradient-to-br from-[#7ae8ff] via-[#06b6d4] to-[#0369a1]',
    border: 'border-t-[#cffafe] border-l-[#a5f3fc] border-r-[#075985] border-b-[#0c4a6e]',
    glow: 'shadow-[0_3px_10px_rgba(6,182,212,0.5)]',
    shine: 'bg-white/40',
  },
  aqua: {
    bg: 'bg-gradient-to-br from-[#67ffe6] via-[#14b8a6] to-[#0f766e]',
    border: 'border-t-[#ccfbf1] border-l-[#99f6e4] border-r-[#115e59] border-b-[#134e4a]',
    glow: 'shadow-[0_3px_10px_rgba(20,184,166,0.5)]',
    shine: 'bg-white/45',
  },
  sky: {
    bg: 'bg-gradient-to-br from-[#93d5ff] via-[#38bdf8] to-[#0284c7]',
    border: 'border-t-[#e0f2fe] border-l-[#bae6fd] border-r-[#0369a1] border-b-[#075985]',
    glow: 'shadow-[0_3px_10px_rgba(56,189,248,0.5)]',
    shine: 'bg-white/45',
  },
  teal: {
    bg: 'bg-gradient-to-br from-[#5eead4] via-[#0d9488] to-[#115e59]',
    border: 'border-t-[#ccfbf1] border-l-[#5eead4] border-r-[#134e4a] border-b-[#042f2e]',
    glow: 'shadow-[0_3px_10px_rgba(13,148,136,0.5)]',
    shine: 'bg-white/40',
  },
  gold: {
    bg: 'bg-gradient-to-br from-[#fde047] via-[#f59e0b] to-[#b45309]',
    border: 'border-t-[#fef9c3] border-l-[#fde68a] border-r-[#92400e] border-b-[#78350f]',
    glow: 'shadow-[0_3px_10px_rgba(245,158,11,0.55)]',
    shine: 'bg-white/50',
  },
};

function createAudioEngine() {
  let ctx: AudioContext | null = null;
  let musicInterval: number | null = null;

  const ensureCtx = () => {
    if (typeof window === 'undefined') return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  };

  const playTone = (freq: number, duration: number, type: OscillatorType = 'sine', gainVal = 0.08, delay = 0) => {
    const c = ensureCtx();
    if (!c) return;
    try {
      const now = c.currentTime + delay;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio errors on locked contexts
    }
  };

  return {
    playPlace() {
      playTone(320, 0.08, 'triangle', 0.1);
      playTone(480, 0.07, 'sine', 0.06, 0.03);
    },
    playInvalid() {
      playTone(170, 0.12, 'sawtooth', 0.05);
    },
    playClear(lines: number, combo: number) {
      const base = 440 + Math.min(combo, 5) * 60;
      playTone(base, 0.16, 'triangle', 0.11, 0);
      playTone(base * 1.25, 0.18, 'sine', 0.11, 0.06);
      if (lines >= 2) {
        playTone(base * 1.5, 0.24, 'triangle', 0.12, 0.12);
        playTone(base * 2, 0.28, 'sine', 0.1, 0.18);
      }
    },
    playRescue() {
      playTone(523, 0.12, 'sine', 0.1, 0);
      playTone(659, 0.14, 'sine', 0.1, 0.07);
      playTone(784, 0.22, 'triangle', 0.12, 0.14);
    },
    playGameOver() {
      playTone(340, 0.18, 'triangle', 0.09, 0);
      playTone(260, 0.22, 'triangle', 0.09, 0.14);
      playTone(190, 0.3, 'sine', 0.08, 0.28);
    },
    startMusic() {
      if (musicInterval !== null || typeof window === 'undefined') return;
      const notes = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63];
      let idx = 0;
      musicInterval = window.setInterval(() => {
        playTone(notes[idx % notes.length], 0.45, 'sine', 0.025);
        idx++;
      }, 900);
    },
    stopMusic() {
      if (musicInterval !== null && typeof window !== 'undefined') {
        window.clearInterval(musicInterval);
        musicInterval = null;
      }
    },
  };
}

interface DragState {
  trayIndex: number;
  block: TrayBlock;
  pointerX: number;
  pointerY: number;
  anchorRow: number | null;
  anchorCol: number | null;
  isValid: boolean;
}

const GlossyCell: React.FC<{
  color: BlockColorKey;
  sizeClass?: string;
  isClearing?: boolean;
  isNew?: boolean;
}> = ({ color, sizeClass = 'w-full h-full', isClearing, isNew }) => {
  const style = BLOCK_STYLE_MAP[color];
  return (
    <div
      className={`${sizeClass} rounded-[6px] border-[2px] relative overflow-hidden transition-transform duration-150 ${style.bg} ${style.border} ${style.glow} ${
        isClearing ? 'animate-game-line-burst brightness-150' : ''
      } ${isNew && !isClearing ? 'animate-game-tile-pop' : ''}`}
    >
      <div className={`absolute top-[2px] left-[2px] right-[2px] h-[34%] rounded-t-[4px] ${style.shine}`} />
      <div className="absolute bottom-[2px] right-[2px] w-[35%] h-[22%] rounded-full bg-black/15" />
    </div>
  );
};

export const BlockBlastGameModal: React.FC<BlockBlastGameModalProps> = ({
  isOpen,
  onClose,
  userUid,
  userEmail,
  userName,
  defaultUrdu = false,
  onVerifiedRewardedAd,
  onGameProgressEvent,
}) => {
  const [gameState, setGameState] = useState<BlockBlastSavedState>(() => loadBlockBlastState(userUid));
  const [adSettings, setAdSettings] = useState<BlockBlastAdSettings>(() => getBlockBlastAdSettings());
  const [selectedTrayIndex, setSelectedTrayIndex] = useState<number | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [clearingCells, setClearingCells] = useState<Set<string>>(new Set());
  const [recentPlacedCells, setRecentPlacedCells] = useState<Set<string>>(new Set());
  const [floatingCallout, setFloatingCallout] = useState<{ text: string; sub?: string; id: number } | null>(null);
  const [isGameOver, setIsGameOver] = useState(false);

  // 3x3 Rescue Mode state (only entered AFTER verified Google AdMob rewarded ad callback)
  const [rescueMode, setRescueMode] = useState(false);
  const [rescueTarget, setRescueTarget] = useState<{ topRow: number; leftCol: number }>({ topRow: 2, leftCol: 2 });
  const [adLoading, setAdLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; tone: 'info' | 'success' | 'warn' } | null>(null);

  // Sub-modals
  const [showSettings, setShowSettings] = useState(false);
  const [showRewardsHub, setShowRewardsHub] = useState(false);
  const [rewardsTab, setRewardsTab] = useState<'daily' | 'challenges' | 'leaderboard' | 'history'>('daily');
  const [legalDoc, setLegalDoc] = useState<'privacy' | 'terms' | null>(null);
  const [confirmResetProgress, setConfirmResetProgress] = useState(false);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<ReturnType<typeof createAudioEngine> | null>(null);
  const scoreAwardedThisRunRef = useRef<number>(0);

  const isUrdu = gameState.settings.language === 'ur';

  const showToast = useCallback((text: string, tone: 'info' | 'success' | 'warn' = 'info') => {
    setToastMessage({ text, tone });
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3400);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    if (!floatingCallout) return;
    const t = window.setTimeout(() => setFloatingCallout(null), 1100);
    return () => window.clearTimeout(t);
  }, [floatingCallout]);

  // Reload user-scoped state when modal opens
  useEffect(() => {
    if (!isOpen) return;
    const loaded = loadBlockBlastState(userUid);
    if (defaultUrdu && loaded.settings.language === 'en' && loaded.gamesPlayed === 0 && loaded.score === 0) {
      loaded.settings.language = 'ur';
    }
    setGameState(loaded);
    setAdSettings(getBlockBlastAdSettings());
    setIsGameOver(!hasAnyValidMove(loaded.board, loaded.tray));
    setRescueMode(false);
    setSelectedTrayIndex(null);
    setDragState(null);
  }, [isOpen, userUid, defaultUrdu]);

  // Auto-save whenever gameState changes
  useEffect(() => {
    if (!isOpen) return;
    saveBlockBlastState(userUid, gameState);
  }, [gameState, isOpen, userUid]);

  // Ambient music lifecycle
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = createAudioEngine();
    }
    if (isOpen && gameState.settings.musicEnabled) {
      audioRef.current.startMusic();
    } else {
      audioRef.current.stopMusic();
    }
    return () => {
      audioRef.current?.stopMusic();
    };
  }, [isOpen, gameState.settings.musicEnabled]);

  const triggerHaptic = useCallback(
    (pattern: number | number[]) => {
      if (!gameState.settings.vibrationEnabled) return;
      try {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          navigator.vibrate(pattern);
        }
      } catch {
        // Ignore on unsupported platforms
      }
    },
    [gameState.settings.vibrationEnabled]
  );

  const levelInfo = useMemo(() => getLevelAndMilestone(gameState.score), [gameState.score]);

  const todayKey = getLocalDateKey();
  const canClaimDailyLogin = gameState.dailyLoginClaimedDate !== todayKey;
  const claimableRewardsCount = useMemo(() => {
    let count = canClaimDailyLogin ? 1 : 0;
    count += gameState.dailyChallenges.filter((c) => c.progress >= c.target && !c.claimed).length;
    count += gameState.achievements.filter((a) => a.unlocked && !a.claimed).length;
    return count;
  }, [canClaimDailyLogin, gameState.dailyChallenges, gameState.achievements]);

  const rescueRemaining = Math.max(0, adSettings.maxRescueAdsPerGame - gameState.rescueAdsUsedThisGame);

  const commitPlacement = useCallback(
    (trayIndex: number, anchorRow: number, anchorCol: number) => {
      const block = gameState.tray[trayIndex];
      if (!block) return false;

      const result = placeShapeOnBoard(
        gameState.board,
        block,
        anchorRow,
        anchorCol,
        gameState.comboStreak
      );

      if (!result.valid) {
        if (gameState.settings.soundEnabled) audioRef.current?.playInvalid();
        triggerHaptic(35);
        return false;
      }

      // Visual placement highlight
      const placedSet = new Set(result.placedCells.map(([r, c]) => `${r},${c}`));
      setRecentPlacedCells(placedSet);
      window.setTimeout(() => setRecentPlacedCells(new Set()), 220);

      // Line-clear animation cells
      if (result.totalLinesCleared > 0) {
        const clearSet = new Set<string>();
        for (const r of result.clearedRows) {
          for (let c = 0; c < BOARD_SIZE; c++) clearSet.add(`${r},${c}`);
        }
        for (const c of result.clearedCols) {
          for (let r = 0; r < BOARD_SIZE; r++) clearSet.add(`${r},${c}`);
        }
        setClearingCells(clearSet);
        window.setTimeout(() => setClearingCells(new Set()), 300);

        if (gameState.settings.soundEnabled) {
          audioRef.current?.playClear(result.totalLinesCleared, result.nextCombo);
        }
        triggerHaptic([20, 30, 30]);
        setFloatingCallout({
          text: `+${result.pointsEarned}`,
          sub:
            result.nextCombo >= 2
              ? `COMBO x${result.nextCombo}!`
              : result.totalLinesCleared >= 2
              ? `${result.totalLinesCleared}x BLAST!`
              : 'NICE CLEAR!',
          id: Date.now(),
        });
      } else {
        if (gameState.settings.soundEnabled) audioRef.current?.playPlace();
        triggerHaptic(15);
      }

      const nextScore = gameState.score + result.pointsEarned;
      const nextBest = Math.max(gameState.bestScore, nextScore);
      const nextTotalLines = gameState.totalLinesCleared + result.totalLinesCleared;

      // Track in-game milestone index for local run feedback only (0 cash/eligible points granted from game scores)
      const milestoneIndex = Math.floor(nextScore / 500);
      if (milestoneIndex > scoreAwardedThisRunRef.current) {
        scoreAwardedThisRunRef.current = milestoneIndex;
      }

      const nextTray: (TrayBlock | null)[] = gameState.tray.map((item, idx) =>
        idx === trayIndex ? null : item
      );
      const allUsed = nextTray.every((item) => item === null);
      const finalTray: (TrayBlock | null)[] = allUsed
        ? generateBlockTray(result.nextBoard, true)
        : nextTray;

      // Update achievements & daily challenges
      const nextAchievements = gameState.achievements.map((ach) => {
        let progress = ach.progress;
        if (ach.id === 'first_blast') progress = Math.max(progress, nextTotalLines);
        if (ach.id === 'combo_master') progress = Math.max(progress, result.nextCombo);
        if (ach.id === 'score_1000' || ach.id === 'score_3000') progress = Math.max(progress, nextScore);
        if (ach.id === 'lines_25') progress = Math.max(progress, nextTotalLines);
        return {
          ...ach,
          progress,
          unlocked: ach.unlocked || progress >= ach.target,
        };
      });

      const nextChallenges = gameState.dailyChallenges.map((ch) => {
        let progress = ch.progress;
        if (ch.id === 'daily_place_15') progress += 1;
        if (ch.id === 'daily_clear_5') progress += result.totalLinesCleared;
        if (ch.id === 'daily_score_800') progress = Math.max(progress, nextScore);
        return { ...ch, progress };
      });

      const noMovesLeft = !hasAnyValidMove(result.nextBoard, finalTray);

      setGameState((prev) => ({
        ...prev,
        board: result.nextBoard,
        tray: finalTray,
        score: nextScore,
        bestScore: nextBest,
        comboStreak: result.nextCombo,
        totalLinesCleared: nextTotalLines,
        achievements: nextAchievements,
        dailyChallenges: nextChallenges,
      }));

      onGameProgressEvent?.({
        gameId: 'block_blast',
        type: 'move',
        linesCleared: result.totalLinesCleared,
        score: nextScore,
      });

      setSelectedTrayIndex(null);

      if (noMovesLeft) {
        if (gameState.settings.soundEnabled) audioRef.current?.playGameOver();
        triggerHaptic([40, 40, 60]);
        setIsGameOver(true);
      }

      return true;
    },
    [gameState, onGameProgressEvent, triggerHaptic]
  );

  // Convert pointer screen coordinates into snapped (anchorRow, anchorCol) on the 8x8 grid
  const computeSnappedAnchor = useCallback(
    (clientX: number, clientY: number, block: TrayBlock): { row: number | null; col: number | null; valid: boolean } => {
      const el = boardRef.current;
      if (!el) return { row: null, col: null, valid: false };
      const rect = el.getBoundingClientRect();
      // Lift visual finger offset so player sees block cleanly above thumb
      const liftedY = clientY - 56;
      const cellW = rect.width / BOARD_SIZE;
      const cellH = rect.height / BOARD_SIZE;

      const relX = clientX - rect.left;
      const relY = liftedY - rect.top;

      if (relX < -cellW || relX > rect.width + cellW || relY < -cellH || relY > rect.height + cellH) {
        return { row: null, col: null, valid: false };
      }

      const centerCol = Math.floor(relX / cellW);
      const centerRow = Math.floor(relY / cellH);
      const anchorRow = centerRow - Math.floor(block.rows / 2);
      const anchorCol = centerCol - Math.floor(block.cols / 2);

      const valid = canPlaceShape(gameState.board, block.cells, anchorRow, anchorCol);
      return { row: anchorRow, col: anchorCol, valid };
    },
    [gameState.board]
  );

  const handleTrayPointerDown = (e: React.PointerEvent, trayIndex: number) => {
    if (isGameOver || rescueMode) return;
    const block = gameState.tray[trayIndex];
    if (!block) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);

    const snapped = computeSnappedAnchor(e.clientX, e.clientY, block);
    setSelectedTrayIndex(trayIndex);
    setDragState({
      trayIndex,
      block,
      pointerX: e.clientX,
      pointerY: e.clientY,
      anchorRow: snapped.row,
      anchorCol: snapped.col,
      isValid: snapped.valid,
    });
  };

  useEffect(() => {
    if (!dragState) return;

    const handleMove = (e: PointerEvent) => {
      const snapped = computeSnappedAnchor(e.clientX, e.clientY, dragState.block);
      setDragState((prev) =>
        prev
          ? {
              ...prev,
              pointerX: e.clientX,
              pointerY: e.clientY,
              anchorRow: snapped.row,
              anchorCol: snapped.col,
              isValid: snapped.valid,
            }
          : null
      );
    };

    const handleUp = () => {
      if (dragState.anchorRow !== null && dragState.anchorCol !== null && dragState.isValid) {
        commitPlacement(dragState.trayIndex, dragState.anchorRow, dragState.anchorCol);
      }
      setDragState(null);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [dragState, computeSnappedAnchor, commitPlacement]);

  const handleBoardCellTap = (row: number, col: number) => {
    if (rescueMode) {
      const topRow = Math.max(0, Math.min(BOARD_SIZE - RESCUE_SIZE, row - 1));
      const leftCol = Math.max(0, Math.min(BOARD_SIZE - RESCUE_SIZE, col - 1));
      const validation = validateRescueArea(gameState.board, topRow, leftCol);
      if (!validation.valid) {
        showToast(
          validation.reason || 'Select an area containing blocks to clear space.',
          'warn'
        );
        if (validation.suggestedArea) {
          setRescueTarget({
            topRow: validation.suggestedArea.topRow,
            leftCol: validation.suggestedArea.leftCol,
          });
        }
        return;
      }
      setRescueTarget({ topRow, leftCol });
      return;
    }

    if (isGameOver || selectedTrayIndex === null) return;
    const block = gameState.tray[selectedTrayIndex];
    if (!block) return;

    // Try centered anchor first, then direct cell anchor
    const centeredRow = row - Math.floor(block.rows / 2);
    const centeredCol = col - Math.floor(block.cols / 2);
    if (canPlaceShape(gameState.board, block.cells, centeredRow, centeredCol)) {
      commitPlacement(selectedTrayIndex, centeredRow, centeredCol);
    } else if (canPlaceShape(gameState.board, block.cells, row, col)) {
      commitPlacement(selectedTrayIndex, row, col);
    } else {
      if (gameState.settings.soundEnabled) audioRef.current?.playInvalid();
      triggerHaptic(30);
    }
  };

  // =========================================================================
  // SPECIAL FEATURE: WATCH AD & GET EXTRA SPACE (3x3 RESCUE)
  // =========================================================================
  const handleWatchAdForExtraSpace = async () => {
    if (adLoading) return;
    if (rescueRemaining <= 0) {
      showToast('Maximum rescue ads used for this run. Start a new game to play again.', 'warn');
      return;
    }

    setAdLoading(true);
    const adNonce = `rescue_${Date.now()}_${gameState.score}_${gameState.rescueAdsUsedThisGame}`;

    const outcome = await showRealRewardedAd({
      placement: 'extra_space_rescue',
      adNonce,
      uid: userUid,
      onBeforeShow: () => {
        savePreAdGameBackup(userUid, gameState);
      },
    });

    setAdLoading(false);

    if (outcome.status === 'reward_earned') {
      if (outcome.sdkVerified && outcome.txId && onVerifiedRewardedAd) {
        onVerifiedRewardedAd({
          txId: outcome.txId,
          format: 'rewarded',
          placement: 'block_blast_extra_space_rescue',
          sdkVerified: true,
          adStatus: 'reward_earned',
        });
      }
      const bestArea = suggestBestRescueArea(gameState.board) || { topRow: 2, leftCol: 2, occupiedCount: 1 };
      setRescueTarget({ topRow: bestArea.topRow, leftCol: bestArea.leftCol });
      setIsGameOver(false);
      setRescueMode(true);
      if (gameState.settings.soundEnabled) audioRef.current?.playRescue();
      showToast('In-game rescue unlocked! Tap any 3×3 area with blocks and press Clear 3×3 Space.', 'success');
      return;
    }

    // Restore saved backup cleanly if ad was skipped, closed, or unavailable
    const backup = restorePreAdGameBackup(userUid);
    if (backup) {
      setGameState(backup);
    }
    showToast(outcome.message, 'warn');
  };

  const handleConfirmRescueClear = () => {
    const validation = validateRescueArea(gameState.board, rescueTarget.topRow, rescueTarget.leftCol);
    if (!validation.valid) {
      showToast(validation.reason || 'Choose a 3×3 area that contains blocks.', 'warn');
      if (validation.suggestedArea) {
        setRescueTarget({
          topRow: validation.suggestedArea.topRow,
          leftCol: validation.suggestedArea.leftCol,
        });
      }
      return;
    }

    const { nextBoard, clearedCells, newTray } = applyRescueAreaClear(
      gameState.board,
      rescueTarget.topRow,
      rescueTarget.leftCol
    );

    const flashSet = new Set(clearedCells.map(([r, c]) => `${r},${c}`));
    setClearingCells(flashSet);
    window.setTimeout(() => setClearingCells(new Set()), 320);

    if (gameState.settings.soundEnabled) audioRef.current?.playRescue();
    triggerHaptic([25, 35, 25]);

    setGameState((prev) => ({
      ...prev,
      board: nextBoard,
      tray: newTray,
      rescueAdsUsedThisGame: prev.rescueAdsUsedThisGame + 1,
      rewardHistory: [
        {
          id: `rescue_${Date.now()}`,
          title: `3×3 Extra Space Rescue (${clearedCells.length} blocks cleared)`,
          amount: clearedCells.length,
          kind: 'rescue' as const,
          createdAt: new Date().toISOString(),
        },
        ...prev.rewardHistory,
      ].slice(0, 100),
    }));

    setRescueMode(false);
    setIsGameOver(false);
    setFloatingCallout({
      text: '3×3 CLEARED!',
      sub: 'SCORE PRESERVED',
      id: Date.now(),
    });
  };

  // =========================================================================
  // GAME OVER / RESTART (Triggers natural-break interstitial only between games)
  // =========================================================================
  const handleRestartGame = async (triggerInterstitial = true) => {
    const nextGamesPlayed = gameState.gamesPlayed + 1;
    const weekKey = getCurrentWeekKey();

    let nextWeekly = [...gameState.weeklyScores];
    if (gameState.score > 0) {
      nextWeekly.push({
        weekKey,
        score: gameState.score,
        date: new Date().toISOString(),
        playerName: userName || 'Player',
      });
      nextWeekly.sort((a, b) => b.score - a.score);
      nextWeekly = nextWeekly.slice(0, 20);
    }

    if (triggerInterstitial) {
      await maybeShowGameInterstitial(nextGamesPlayed, userEmail);
    }

    const emptyBoard = createEmptyBoard();
    const freshTray = generateBlockTray(emptyBoard, true);
    scoreAwardedThisRunRef.current = 0;

    setGameState((prev) => ({
      ...prev,
      board: emptyBoard,
      tray: freshTray,
      score: 0,
      bestScore: Math.max(prev.bestScore, prev.score),
      comboStreak: 0,
      rescueAdsUsedThisGame: 0,
      gamesPlayed: nextGamesPlayed,
      weeklyScores: nextWeekly,
    }));
    setIsGameOver(false);
    setRescueMode(false);
    setSelectedTrayIndex(null);
    setShowSettings(false);
  };

  // =========================================================================
  // EXTRA REWARDS (Daily Login, Bonus Ad Coins, Challenges, Achievements)
  // =========================================================================
  const handleClaimDailyLogin = () => {
    if (!canClaimDailyLogin) {
      showToast('Daily login bonus already claimed today. Come back tomorrow!', 'info');
      return;
    }
    const nextStreak = gameState.dailyLoginStreak + 1;
    const rewardCoins = 50 + Math.min(nextStreak, 7) * 10;
    setGameState((prev) => ({
      ...prev,
      coins: prev.coins + rewardCoins,
      dailyLoginClaimedDate: todayKey,
      dailyLoginStreak: nextStreak,
      rewardHistory: [
        {
          id: `daily_${Date.now()}`,
          title: `Daily Login Reward (Day ${nextStreak})`,
          amount: rewardCoins,
          kind: 'coins' as const,
          createdAt: new Date().toISOString(),
        },
        ...prev.rewardHistory,
      ].slice(0, 100),
    }));
    if (gameState.settings.soundEnabled) audioRef.current?.playRescue();
    showToast(`+${rewardCoins} Coins claimed for Day ${nextStreak}!`, 'success');
  };

  const handleWatchAdForBonusCoins = async () => {
    if (adLoading) return;
    setAdLoading(true);
    const outcome = await showRealRewardedAd({
      placement: 'bonus_coins',
      adNonce: `bonus_coins_${Date.now()}`,
      uid: userUid,
      onBeforeShow: () => savePreAdGameBackup(userUid, gameState),
    });
    setAdLoading(false);

    if (outcome.status === 'reward_earned') {
      if (outcome.sdkVerified && outcome.txId && onVerifiedRewardedAd) {
        onVerifiedRewardedAd({
          txId: outcome.txId,
          format: 'rewarded',
          placement: 'block_blast_bonus_coins',
          sdkVerified: true,
          adStatus: 'reward_earned',
        });
      }
      const bonus = 100;
      setGameState((prev) => ({
        ...prev,
        coins: prev.coins + bonus,
        boosters: prev.boosters + 1,
        rewardHistory: [
          {
            id: `ad_bonus_${Date.now()}`,
            title: 'Rewarded Video Bonus Coins',
            amount: bonus,
            kind: 'coins' as const,
            createdAt: new Date().toISOString(),
          },
          ...prev.rewardHistory,
        ].slice(0, 100),
      }));
      if (gameState.settings.soundEnabled) audioRef.current?.playRescue();
      showToast(`+${bonus} Bonus Coins & +1 In-Game Booster added!`, 'success');
    } else {
      showToast(outcome.message, 'warn');
    }
  };

  const handleClaimChallenge = (id: string) => {
    const ch = gameState.dailyChallenges.find((c) => c.id === id);
    if (!ch || ch.claimed || ch.progress < ch.target) return;
    setGameState((prev) => ({
      ...prev,
      coins: prev.coins + ch.rewardCoins,
      dailyChallenges: prev.dailyChallenges.map((c) => (c.id === id ? { ...c, claimed: true } : c)),
      rewardHistory: [
        {
          id: `ch_${id}_${Date.now()}`,
          title: `Daily Challenge: ${ch.title}`,
          amount: ch.rewardCoins,
          kind: 'coins' as const,
          createdAt: new Date().toISOString(),
        },
        ...prev.rewardHistory,
      ].slice(0, 100),
    }));
    if (gameState.settings.soundEnabled) audioRef.current?.playRescue();
    showToast(`+${ch.rewardCoins} Coins claimed!`, 'success');
  };

  const handleClaimAchievement = (id: string) => {
    const ach = gameState.achievements.find((a) => a.id === id);
    if (!ach || ach.claimed || !ach.unlocked) return;
    setGameState((prev) => ({
      ...prev,
      coins: prev.coins + ach.rewardCoins,
      achievements: prev.achievements.map((a) => (a.id === id ? { ...a, claimed: true } : a)),
      rewardHistory: [
        {
          id: `ach_${id}_${Date.now()}`,
          title: `Achievement: ${ach.title}`,
          amount: ach.rewardCoins,
          kind: 'coins' as const,
          createdAt: new Date().toISOString(),
        },
        ...prev.rewardHistory,
      ].slice(0, 100),
    }));
    if (gameState.settings.soundEnabled) audioRef.current?.playRescue();
    showToast(`+${ach.rewardCoins} Achievement Coins claimed!`, 'success');
  };

  const handleRestoreBackup = () => {
    const backup = restorePreAdGameBackup(userUid);
    if (!backup) {
      showToast('No saved backup snapshot found yet.', 'info');
      return;
    }
    setGameState(backup);
    setIsGameOver(!hasAnyValidMove(backup.board, backup.tray));
    setRescueMode(false);
    setShowSettings(false);
    showToast('Saved game snapshot restored!', 'success');
  };

  const handleResetAllProgress = () => {
    const fresh = clearBlockBlastProgress(userUid);
    setGameState(fresh);
    setIsGameOver(false);
    setRescueMode(false);
    setConfirmResetProgress(false);
    setShowSettings(false);
    showToast('Block Blast progress has been reset.', 'info');
  };

  // Compute ghost cells for drag preview
  const ghostCells = useMemo(() => {
    const map = new Map<string, boolean>();
    if (!dragState || dragState.anchorRow === null || dragState.anchorCol === null) return map;
    for (const [dr, dc] of dragState.block.cells) {
      const r = dragState.anchorRow + dr;
      const c = dragState.anchorCol + dc;
      if (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE) {
        map.set(`${r},${c}`, dragState.isValid);
      }
    }
    return map;
  }, [dragState]);

  if (!isOpen) return null;

  const nativeBridgeReady = isNativeAdMobBridgeAvailable();
  const usingTestIds = adMobManager.isUsingTestAdUnits();

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-gradient-to-b from-[#2563eb] via-[#1b45b8] to-[#0f256e] text-white overflow-hidden select-none"
      style={{ touchAction: 'manipulation' }}
    >
      {/* Ambient radial depth behind arena */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(56,189,248,0.28),transparent_62%)]" />

      {/* TOP HUD */}
      <header className="relative z-10 w-full max-w-md mx-auto px-3.5 pt-3 pb-1.5 flex items-center justify-between gap-2">
        <button
          onClick={onClose}
          aria-label="Back to JoyEarn"
          className="w-10 h-10 rounded-2xl bg-white/15 hover:bg-white/25 active:scale-95 border border-white/25 flex items-center justify-center shadow-md backdrop-blur-xs transition"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>

        {/* Best Score & Live Score */}
        <div className="flex-1 flex items-center justify-center gap-3">
          <div className="flex items-center gap-1.5 bg-[#0b1b4f]/70 border border-cyan-300/30 rounded-2xl px-3 py-1.5 shadow-inner">
            <Trophy className="w-4 h-4 text-amber-300 shrink-0" />
            <div className="leading-none">
              <div className="text-[9px] uppercase tracking-wider text-cyan-200/80 font-bold">
                {isUrdu ? 'بہترین' : 'Best'}
              </div>
              <div className="text-sm font-black tabular-nums text-amber-300">
                {gameState.bestScore.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center min-w-[82px]">
            <span className="text-[10px] uppercase tracking-widest text-cyan-200 font-bold">
              {isUrdu ? 'اسکور' : 'Score'}
            </span>
            <span
              key={`bb_score_${gameState.score}`}
              className="text-3xl font-black tabular-nums leading-none tracking-tight drop-shadow-[0_2px_8px_rgba(34,211,238,0.6)] animate-maze-counter-bump"
            >
              {gameState.score.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Rewards Hub & Settings */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowRewardsHub(true)}
            aria-label="Rewards and Leaderboard"
            className="relative w-10 h-10 rounded-2xl bg-amber-400/20 hover:bg-amber-400/30 active:scale-95 border border-amber-300/45 flex items-center justify-center shadow-md transition"
          >
            <Gift className="w-5 h-5 text-amber-300" />
            {claimableRewardsCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center border border-white">
                {claimableRewardsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setShowSettings(true)}
            aria-label="Settings"
            className="w-10 h-10 rounded-2xl bg-white/15 hover:bg-white/25 active:scale-95 border border-white/25 flex items-center justify-center shadow-md backdrop-blur-xs transition"
          >
            <Settings className="w-5 h-5 text-white" />
          </button>
        </div>
      </header>

      {/* MILESTONE PROGRESS BAR + COINS */}
      <div className="relative z-10 w-full max-w-md mx-auto px-4 pb-2">
        <div className="bg-[#0c1e57]/75 border border-cyan-300/25 rounded-2xl px-3 py-2 flex items-center gap-3 shadow-inner">
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-[11px] font-black shadow-xs">
              {levelInfo.level}
            </div>
            <span className="text-[11px] font-extrabold text-cyan-100">
              {isUrdu ? `لیول ${levelInfo.level}` : `LVL ${levelInfo.level}`}
            </span>
          </div>

          <div className="flex-1">
            <div className="h-2.5 w-full rounded-full bg-[#071235] overflow-hidden border border-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-teal-300 to-amber-300 transition-all duration-300"
                style={{ width: `${Math.max(4, levelInfo.progressPct)}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 text-[11px] font-black tabular-nums">
            <span className="text-cyan-200">{levelInfo.nextMilestoneTarget}</span>
            <span className="flex items-center gap-1 text-amber-300 bg-amber-400/15 px-2 py-0.5 rounded-lg border border-amber-300/30">
              <Coins className="w-3 h-3" />
              {gameState.coins}
            </span>
          </div>
        </div>
      </div>

      {/* RESCUE MODE BANNER (Only active after genuine rewarded ad completion) */}
      {rescueMode && (
        <div className="relative z-20 w-full max-w-md mx-auto px-4 pb-2">
          <div className="bg-gradient-to-r from-amber-400 via-yellow-300 to-cyan-300 text-slate-950 rounded-2xl px-3.5 py-2.5 shadow-lg flex items-center justify-between gap-2 border-2 border-white">
            <div className="flex items-center gap-2 min-w-0">
              <Grid3X3 className="w-5 h-5 shrink-0 text-blue-900" />
              <div className="min-w-0">
                <div className="text-xs font-black uppercase tracking-wide leading-tight">
                  {isUrdu ? '3×3 خالی جگہ منتخب کریں' : 'Select 3×3 Rescue Area'}
                </div>
                <div className="text-[11px] font-bold text-slate-800 truncate">
                  {isUrdu ? 'بلاکس صاف کرنے کے لیے گرڈ پر ٹیپ کریں' : 'Tap any occupied area on the grid'}
                </div>
              </div>
            </div>
            <button
              onClick={handleConfirmRescueClear}
              className="shrink-0 bg-blue-900 hover:bg-blue-950 text-white text-xs font-black px-3 py-2 rounded-xl shadow-md active:scale-95 transition"
            >
              {isUrdu ? '3×3 صاف کریں' : 'Clear 3×3'}
            </button>
          </div>
        </div>
      )}

      {/* MAIN 8x8 GAME BOARD */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-3 min-h-0">
        <div className="relative w-full max-w-[min(92vw,372px)] aspect-square">
          {/* Floating Score / Combo Callout */}
          {floatingCallout && (
            <div
              key={floatingCallout.id}
              className="pointer-events-none absolute inset-x-0 top-1/3 z-30 flex flex-col items-center animate-float-up-points"
            >
              <span className="text-3xl font-black text-amber-300 drop-shadow-[0_3px_10px_rgba(0,0,0,0.7)]">
                {floatingCallout.text}
              </span>
              {floatingCallout.sub && (
                <span className="text-xs font-black tracking-widest uppercase bg-cyan-400 text-slate-950 px-2.5 py-0.5 rounded-full shadow-md mt-0.5">
                  {floatingCallout.sub}
                </span>
              )}
            </div>
          )}

          {/* 8x8 Grid Container */}
          <div
            ref={boardRef}
            className="w-full h-full rounded-[22px] p-2 bg-[#0b1b4f]/95 border-[3px] border-[#38bdf8]/45 shadow-[0_14px_40px_rgba(4,12,42,0.7),inset_0_2px_10px_rgba(0,0,0,0.65)] grid grid-cols-8 grid-rows-8 gap-[4px]"
            style={{ touchAction: 'none' }}
          >
            {gameState.board.map((rowArr, r) =>
              rowArr.map((cellColor, c) => {
                const key = `${r},${c}`;
                const ghostValid = ghostCells.get(key);
                const isClearing = clearingCells.has(key);
                const isNew = recentPlacedCells.has(key);
                const inRescueBox =
                  rescueMode &&
                  r >= rescueTarget.topRow &&
                  r < rescueTarget.topRow + RESCUE_SIZE &&
                  c >= rescueTarget.leftCol &&
                  c < rescueTarget.leftCol + RESCUE_SIZE;

                return (
                  <button
                    type="button"
                    key={key}
                    onClick={() => handleBoardCellTap(r, c)}
                    aria-label={`Grid cell ${r + 1}, ${c + 1}`}
                    className={`relative rounded-[7px] transition-colors duration-100 ${
                      inRescueBox
                        ? 'ring-2 ring-amber-300 bg-amber-300/25 z-10'
                        : 'bg-[#152a6b]/90 shadow-[inset_0_2px_4px_rgba(0,0,0,0.45)]'
                    }`}
                  >
                    {cellColor && (
                      <GlossyCell
                        color={cellColor}
                        isClearing={isClearing}
                        isNew={isNew}
                      />
                    )}
                    {!cellColor && ghostValid !== undefined && (
                      <div
                        className={`w-full h-full rounded-[6px] border-2 ${
                          ghostValid
                            ? 'bg-cyan-300/45 border-cyan-200 shadow-[0_0_10px_rgba(34,211,238,0.6)]'
                            : 'bg-rose-500/40 border-rose-300'
                        }`}
                      />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </main>

      {/* BOTTOM 3-BLOCK TRAY */}
      <footer
        className="relative z-10 w-full max-w-md mx-auto px-3 pb-4 pt-2"
        style={{ touchAction: 'none' }}
      >
        <div className="bg-[#0b1b4f]/80 border border-cyan-300/25 rounded-[24px] p-2.5 shadow-xl grid grid-cols-3 gap-2 min-h-[112px] items-center">
          {gameState.tray.map((block, idx) => {
            const isSelected = selectedTrayIndex === idx;
            const isDraggingThis = dragState?.trayIndex === idx;
            return (
              <div
                key={block ? block.instanceId : `empty_${idx}`}
                onPointerDown={(e) => block && handleTrayPointerDown(e, idx)}
                onClick={() => {
                  if (block && !isGameOver && !rescueMode) {
                    setSelectedTrayIndex(isSelected ? null : idx);
                  }
                }}
                className={`h-[94px] rounded-2xl flex items-center justify-center transition-all cursor-grab active:cursor-grabbing ${
                  !block
                    ? 'opacity-20 bg-white/5 border border-dashed border-white/15'
                    : isSelected
                    ? 'bg-cyan-400/20 border-2 border-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.4)] scale-[1.03]'
                    : 'bg-[#122666]/85 border border-white/15 hover:border-cyan-300/50'
                } ${isDraggingThis ? 'opacity-25 scale-95' : ''}`}
              >
                {block && (
                  <div
                    className="grid gap-[3px]"
                    style={{
                      gridTemplateRows: `repeat(${block.rows}, 16px)`,
                      gridTemplateColumns: `repeat(${block.cols}, 16px)`,
                    }}
                  >
                    {Array.from({ length: block.rows }).map((_, r) =>
                      Array.from({ length: block.cols }).map((__, c) => {
                        const filled = block.cells.some(([cr, cc]) => cr === r && cc === c);
                        return (
                          <div key={`${r}_${c}`} className="w-4 h-4">
                            {filled && <GlossyCell color={block.color} />}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="text-center text-[11px] font-semibold text-cyan-200/80 mt-1.5">
          {isUrdu
            ? 'بلاک کھینچ کر رکھیں یا منتخب کر کے گرڈ پر ٹیپ کریں'
            : 'Drag blocks onto the 8×8 grid or tap to select & place'}
        </div>
      </footer>

      {/* FLOATING DRAG PREVIEW */}
      {dragState && (
        <div
          className="pointer-events-none fixed z-50"
          style={{
            left: dragState.pointerX,
            top: dragState.pointerY - 56,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <div
            className="grid gap-[4px] drop-shadow-[0_12px_20px_rgba(0,0,0,0.55)]"
            style={{
              gridTemplateRows: `repeat(${dragState.block.rows}, 34px)`,
              gridTemplateColumns: `repeat(${dragState.block.cols}, 34px)`,
            }}
          >
            {Array.from({ length: dragState.block.rows }).map((_, r) =>
              Array.from({ length: dragState.block.cols }).map((__, c) => {
                const filled = dragState.block.cells.some(([cr, cc]) => cr === r && cc === c);
                return (
                  <div key={`${r}_${c}`} className="w-[34px] h-[34px]">
                    {filled && <GlossyCell color={dragState.block.color} />}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed top-16 inset-x-0 z-[70] flex justify-center px-4 pointer-events-none">
          <div
            className={`max-w-sm rounded-2xl px-4 py-2.5 text-xs font-bold shadow-2xl border backdrop-blur-md flex items-center gap-2 ${
              toastMessage.tone === 'success'
                ? 'bg-emerald-600/95 border-emerald-300 text-white'
                : toastMessage.tone === 'warn'
                ? 'bg-amber-500/95 border-amber-200 text-slate-950'
                : 'bg-slate-900/95 border-cyan-300/40 text-cyan-100'
            }`}
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{toastMessage.text}</span>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* NO SPACE / GAME OVER MODAL (WATCH AD & GET EXTRA SPACE vs RESTART)    */}
      {/* ===================================================================== */}
      {isGameOver && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-[28px] bg-gradient-to-b from-[#17399c] to-[#0b1b4f] border-2 border-cyan-300/50 p-5 shadow-2xl text-center animate-badge-pop">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg mb-3">
              <Sparkles className="w-7 h-7 text-white" />
            </div>

            <h2 className="text-2xl font-black tracking-tight text-white">
              {isUrdu ? 'مزید جگہ باقی نہیں!' : 'NO SPACE LEFT!'}
            </h2>
            <p className="text-xs text-cyan-200 mt-1">
              {isUrdu
                ? 'اپنا اسکور بچانے کے لیے 3×3 جگہ صاف کریں یا نیا گیم شروع کریں'
                : 'Clear a 3×3 space to keep your score or restart a fresh run.'}
            </p>

            {/* Score Summary */}
            <div className="grid grid-cols-2 gap-2.5 my-4">
              <div className="rounded-2xl bg-[#09153d] border border-cyan-300/25 p-3">
                <div className="text-[10px] uppercase font-bold text-cyan-300">
                  {isUrdu ? 'موجودہ اسکور' : 'Current Score'}
                </div>
                <div className="text-2xl font-black tabular-nums text-white mt-0.5">
                  {gameState.score.toLocaleString()}
                </div>
              </div>
              <div className="rounded-2xl bg-[#09153d] border border-amber-300/25 p-3">
                <div className="text-[10px] uppercase font-bold text-amber-300">
                  {isUrdu ? 'بہترین اسکور' : 'Best Score'}
                </div>
                <div className="text-2xl font-black tabular-nums text-amber-300 mt-0.5">
                  {Math.max(gameState.bestScore, gameState.score).toLocaleString()}
                </div>
              </div>
            </div>

            {/* Option 1: WATCH AD & GET EXTRA SPACE */}
            <button
              onClick={handleWatchAdForExtraSpace}
              disabled={adLoading || rescueRemaining <= 0}
              className={`w-full rounded-2xl py-3.5 px-4 font-black text-sm shadow-lg flex items-center justify-center gap-2 transition active:scale-95 ${
                rescueRemaining > 0
                  ? 'bg-gradient-to-r from-cyan-400 via-teal-300 to-amber-300 text-slate-950 hover:brightness-105'
                  : 'bg-white/10 text-white/45 cursor-not-allowed'
              }`}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {adLoading
                  ? isUrdu
                    ? 'اشتہار لوڈ ہو رہا ہے...'
                    : 'Loading Rewarded Ad...'
                  : isUrdu
                  ? 'اشتہار دیکھیں اور 3×3 جگہ حاصل کریں'
                  : 'WATCH AD & GET EXTRA SPACE'}
              </span>
            </button>
            <div className="text-[11px] text-cyan-200/80 mt-1.5 font-semibold">
              {isUrdu
                ? `اس گیم میں باقی مواقع: ${rescueRemaining}/${adSettings.maxRescueAdsPerGame}`
                : `3×3 Rescues remaining this run: ${rescueRemaining}/${adSettings.maxRescueAdsPerGame}`}
            </div>

            {/* Option 2: GAME OVER / RESTART */}
            <button
              onClick={() => handleRestartGame(true)}
              className="w-full mt-3 rounded-2xl py-3 px-4 bg-white/15 hover:bg-white/25 border border-white/25 text-white font-black text-sm flex items-center justify-center gap-2 active:scale-95 transition"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{isUrdu ? 'گیم اوور / دوبارہ شروع کریں' : 'GAME OVER / RESTART'}</span>
            </button>

            {/* Optional Non-Intrusive Banner Slot (Summary modal only — never overlaps board) */}
            {adSettings.bannerEnabled && (
              <div className="mt-4 rounded-xl bg-[#071133] border border-white/10 px-3 py-2 text-[10px] text-cyan-200/75 flex items-center justify-between">
                <span className="font-bold uppercase tracking-wider">AdMob Banner Slot</span>
                <span>
                  {nativeBridgeReady
                    ? usingTestIds
                      ? 'Test Banner Ready'
                      : 'Live Banner Ready'
                    : 'Android App Only'}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* REWARDS, CHALLENGES, ACHIEVEMENTS & LEADERBOARD HUB                   */}
      {/* ===================================================================== */}
      {showRewardsHub && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md max-h-[86vh] flex flex-col rounded-[28px] bg-gradient-to-b from-[#163694] to-[#0a1847] border-2 border-cyan-300/40 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/15 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Crown className="w-5 h-5 text-amber-300" />
                <h3 className="font-black text-base text-white">
                  {isUrdu ? 'انعامات اور لیڈر بورڈ' : 'Rewards & Progress'}
                </h3>
              </div>
              <button
                onClick={() => setShowRewardsHub(false)}
                className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="px-4 pt-3 grid grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'daily', label: isUrdu ? 'ڈیلی' : 'Daily' },
                  { id: 'challenges', label: isUrdu ? 'چیلنجز' : 'Tasks' },
                  { id: 'leaderboard', label: isUrdu ? 'ٹاپ اسکور' : 'Scores' },
                  { id: 'history', label: isUrdu ? 'ہسٹری' : 'History' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => setRewardsTab(t.id)}
                  className={`py-2 rounded-xl text-xs font-black transition ${
                    rewardsTab === t.id
                      ? 'bg-cyan-400 text-slate-950 shadow-md'
                      : 'bg-white/10 text-cyan-100 hover:bg-white/15'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {rewardsTab === 'daily' && (
                <>
                  {/* Balance Bar */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-2xl bg-[#081338] border border-amber-300/30 p-3 flex items-center gap-2.5">
                      <Coins className="w-6 h-6 text-amber-300" />
                      <div>
                        <div className="text-[10px] text-cyan-200 uppercase font-bold">Game Coins</div>
                        <div className="text-lg font-black tabular-nums text-amber-300">{gameState.coins}</div>
                      </div>
                    </div>
                    <div className="rounded-2xl bg-[#081338] border border-cyan-300/30 p-3 flex items-center gap-2.5">
                      <Zap className="w-6 h-6 text-cyan-300" />
                      <div>
                        <div className="text-[10px] text-cyan-200 uppercase font-bold">Boosters</div>
                        <div className="text-lg font-black tabular-nums text-cyan-300">{gameState.boosters}</div>
                      </div>
                    </div>
                  </div>

                  {/* Daily Login Claim */}
                  <div className="rounded-2xl bg-white/10 border border-white/15 p-4 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-black text-sm text-white">Daily Login Bonus</div>
                      <div className="text-xs text-cyan-200 mt-0.5">
                        Streak: Day {gameState.dailyLoginStreak + (canClaimDailyLogin ? 1 : 0)} • 1 claim per day
                      </div>
                    </div>
                    <button
                      onClick={handleClaimDailyLogin}
                      disabled={!canClaimDailyLogin}
                      className={`px-3.5 py-2 rounded-xl text-xs font-black transition ${
                        canClaimDailyLogin
                          ? 'bg-amber-400 text-slate-950 hover:bg-amber-300 active:scale-95'
                          : 'bg-white/10 text-white/50 cursor-not-allowed'
                      }`}
                    >
                      {canClaimDailyLogin ? 'Claim' : 'Claimed'}
                    </button>
                  </div>

                  {/* Watch Ad for Bonus Coins */}
                  <div className="rounded-2xl bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-300/35 p-4 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-black text-sm text-white">Watch Ad Bonus</div>
                      <div className="text-xs text-cyan-200 mt-0.5">
                        Earn +100 Game Coins & +1 Booster after full AdMob video
                      </div>
                    </div>
                    <button
                      onClick={handleWatchAdForBonusCoins}
                      disabled={adLoading}
                      className="shrink-0 px-3.5 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-black active:scale-95 transition"
                    >
                      {adLoading ? 'Loading...' : 'Watch Ad'}
                    </button>
                  </div>
                </>
              )}

              {rewardsTab === 'challenges' && (
                <>
                  <div className="text-[11px] font-black uppercase tracking-wider text-cyan-200">
                    Daily Challenges
                  </div>
                  {gameState.dailyChallenges.map((ch) => {
                    const pct = Math.min(100, Math.round((ch.progress / ch.target) * 100));
                    const ready = ch.progress >= ch.target && !ch.claimed;
                    return (
                      <div key={ch.id} className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-xs font-black text-white">{ch.title}</div>
                          <button
                            onClick={() => handleClaimChallenge(ch.id)}
                            disabled={!ready}
                            className={`px-3 py-1 rounded-lg text-[11px] font-black ${
                              ch.claimed
                                ? 'bg-emerald-500/25 text-emerald-200'
                                : ready
                                ? 'bg-amber-400 text-slate-950'
                                : 'bg-white/10 text-white/50'
                            }`}
                          >
                            {ch.claimed ? 'Done' : `+${ch.rewardCoins}`}
                          </button>
                        </div>
                        <div className="mt-2 h-2 rounded-full bg-[#081338] overflow-hidden">
                          <div className="h-full bg-cyan-400" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}

                  <div className="text-[11px] font-black uppercase tracking-wider text-amber-300 pt-2">
                    Achievements
                  </div>
                  {gameState.achievements.map((ach) => {
                    const ready = ach.unlocked && !ach.claimed;
                    return (
                      <div key={ach.id} className="rounded-2xl bg-white/10 border border-white/15 p-3.5 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-black text-white flex items-center gap-1.5">
                            <Award className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                            <span>{ach.title}</span>
                          </div>
                          <div className="text-[11px] text-cyan-200/80 mt-0.5">{ach.description}</div>
                        </div>
                        <button
                          onClick={() => handleClaimAchievement(ach.id)}
                          disabled={!ready}
                          className={`shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-black ${
                            ach.claimed
                              ? 'bg-emerald-500/25 text-emerald-200'
                              : ready
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-white/10 text-white/50'
                          }`}
                        >
                          {ach.claimed ? 'Claimed' : `+${ach.rewardCoins}`}
                        </button>
                      </div>
                    );
                  })}
                </>
              )}

              {rewardsTab === 'leaderboard' && (
                <div className="space-y-2.5">
                  <div className="rounded-2xl bg-amber-400/15 border border-amber-300/35 p-3.5 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-bold text-amber-200">All-Time Personal Best</div>
                      <div className="text-2xl font-black tabular-nums text-amber-300">
                        {gameState.bestScore.toLocaleString()}
                      </div>
                    </div>
                    <Trophy className="w-8 h-8 text-amber-300" />
                  </div>

                  <div className="text-[11px] font-black uppercase tracking-wider text-cyan-200 pt-1">
                    Weekly High Scores ({getCurrentWeekKey()})
                  </div>
                  {gameState.weeklyScores.length === 0 ? (
                    <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-center text-xs text-cyan-200/80">
                      Complete a run to record your verified weekly high score.
                    </div>
                  ) : (
                    gameState.weeklyScores.slice(0, 10).map((entry, i) => (
                      <div
                        key={`${entry.date}_${i}`}
                        className="rounded-xl bg-white/10 border border-white/10 px-3.5 py-2.5 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="w-6 h-6 rounded-lg bg-cyan-400/25 text-cyan-200 font-black flex items-center justify-center">
                            #{i + 1}
                          </span>
                          <span className="font-bold text-white">{entry.playerName}</span>
                        </div>
                        <span className="font-black tabular-nums text-amber-300">
                          {entry.score.toLocaleString()}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {rewardsTab === 'history' && (
                <div className="space-y-2">
                  {gameState.rewardHistory.length === 0 ? (
                    <div className="rounded-2xl bg-white/5 border border-white/10 p-5 text-center text-xs text-cyan-200/80">
                      <History className="w-6 h-6 mx-auto mb-1.5 text-cyan-300/60" />
                      No rewards claimed yet. Claim your Daily Login Bonus or complete challenges!
                    </div>
                  ) : (
                    gameState.rewardHistory.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl bg-white/10 border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-white truncate">{item.title}</div>
                          <div className="text-[10px] text-cyan-200/70">
                            {new Date(item.createdAt).toLocaleString()}
                          </div>
                        </div>
                        <span className="shrink-0 font-black text-amber-300">
                          {item.kind === 'rescue' ? `${item.amount} clr` : `+${item.amount}`}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Optional Non-Intrusive Menu Banner */}
              {adSettings.bannerEnabled && (
                <div className="rounded-xl bg-[#071133] border border-white/10 px-3 py-2 text-[10px] text-cyan-200/75 flex items-center justify-between">
                  <span className="font-bold uppercase tracking-wider">AdMob Menu Banner</span>
                  <span>{nativeBridgeReady ? 'Ready' : 'Android App Only'}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SETTINGS & ADMOB CONFIGURATION MODAL                                  */}
      {/* ===================================================================== */}
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md max-h-[86vh] flex flex-col rounded-[28px] bg-gradient-to-b from-[#163694] to-[#0a1847] border-2 border-cyan-300/40 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/15 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-cyan-300" />
                <h3 className="font-black text-base text-white">
                  {isUrdu ? 'گیم سیٹنگز' : 'Game Settings'}
                </h3>
              </div>
              <button
                onClick={() => {
                  setShowSettings(false);
                  setLegalDoc(null);
                  setConfirmResetProgress(false);
                }}
                className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {/* Audio / Vibration / Language Toggles */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() =>
                    setGameState((p) => ({
                      ...p,
                      settings: { ...p.settings, soundEnabled: !p.settings.soundEnabled },
                    }))
                  }
                  className={`rounded-2xl p-3 border flex items-center justify-between text-xs font-bold ${
                    gameState.settings.soundEnabled
                      ? 'bg-cyan-400/20 border-cyan-300/50 text-white'
                      : 'bg-white/5 border-white/15 text-white/60'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {gameState.settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                    Sound
                  </span>
                  <span>{gameState.settings.soundEnabled ? 'ON' : 'OFF'}</span>
                </button>

                <button
                  onClick={() =>
                    setGameState((p) => ({
                      ...p,
                      settings: { ...p.settings, musicEnabled: !p.settings.musicEnabled },
                    }))
                  }
                  className={`rounded-2xl p-3 border flex items-center justify-between text-xs font-bold ${
                    gameState.settings.musicEnabled
                      ? 'bg-cyan-400/20 border-cyan-300/50 text-white'
                      : 'bg-white/5 border-white/15 text-white/60'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Music className="w-4 h-4" />
                    Music
                  </span>
                  <span>{gameState.settings.musicEnabled ? 'ON' : 'OFF'}</span>
                </button>

                <button
                  onClick={() =>
                    setGameState((p) => ({
                      ...p,
                      settings: { ...p.settings, vibrationEnabled: !p.settings.vibrationEnabled },
                    }))
                  }
                  className={`rounded-2xl p-3 border flex items-center justify-between text-xs font-bold ${
                    gameState.settings.vibrationEnabled
                      ? 'bg-cyan-400/20 border-cyan-300/50 text-white'
                      : 'bg-white/5 border-white/15 text-white/60'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4" />
                    Vibrate
                  </span>
                  <span>{gameState.settings.vibrationEnabled ? 'ON' : 'OFF'}</span>
                </button>

                <button
                  onClick={() =>
                    setGameState((p) => ({
                      ...p,
                      settings: { ...p.settings, language: p.settings.language === 'en' ? 'ur' : 'en' },
                    }))
                  }
                  className="rounded-2xl p-3 border bg-white/10 border-white/20 flex items-center justify-between text-xs font-bold text-white"
                >
                  <span className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-cyan-300" />
                    Lang
                  </span>
                  <span>{gameState.settings.language === 'ur' ? 'اردو' : 'EN'}</span>
                </button>
              </div>

              {/* AdMob Format Settings */}
              <div className="rounded-2xl bg-[#081338] border border-cyan-300/25 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-cyan-200 uppercase tracking-wider">
                    Google AdMob Settings
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/10 text-cyan-100">
                    {nativeBridgeReady ? (usingTestIds ? 'Test Mode' : 'Live SDK') : 'Web Preview'}
                  </span>
                </div>

                {(
                  [
                    { key: 'rewardedEnabled', label: 'Rewarded Video Ads (3×3 Rescue & Bonus)' },
                    { key: 'interstitialEnabled', label: 'Interstitial Ads (Between Games Only)' },
                    { key: 'bannerEnabled', label: 'Menu Banner Ads (Never Over Board)' },
                  ] as const
                ).map((item) => (
                  <label key={item.key} className="flex items-center justify-between text-xs text-white/90 cursor-pointer">
                    <span>{item.label}</span>
                    <input
                      type="checkbox"
                      checked={adSettings[item.key]}
                      onChange={(e) => setAdSettings(saveBlockBlastAdSettings({ [item.key]: e.target.checked }))}
                      className="w-4 h-4 accent-cyan-400"
                    />
                  </label>
                ))}

                <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                  <div className="flex items-center justify-between bg-white/5 rounded-xl px-2.5 py-1.5">
                    <span className="text-cyan-200">Interstitial / games</span>
                    <select
                      value={adSettings.interstitialEveryNGames}
                      onChange={(e) =>
                        setAdSettings(saveBlockBlastAdSettings({ interstitialEveryNGames: Number(e.target.value) }))
                      }
                      className="bg-[#0b1b4f] text-white font-bold rounded px-1.5 py-0.5"
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center justify-between bg-white/5 rounded-xl px-2.5 py-1.5">
                    <span className="text-cyan-200">Max rescues</span>
                    <select
                      value={adSettings.maxRescueAdsPerGame}
                      onChange={(e) =>
                        setAdSettings(saveBlockBlastAdSettings({ maxRescueAdsPerGame: Number(e.target.value) }))
                      }
                      className="bg-[#0b1b4f] text-white font-bold rounded px-1.5 py-0.5"
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Game Actions */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleRestartGame(false)}
                  className="rounded-xl py-2.5 px-3 bg-cyan-400/20 hover:bg-cyan-400/30 border border-cyan-300/40 text-xs font-black flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restart Run
                </button>
                <button
                  onClick={handleRestoreBackup}
                  className="rounded-xl py-2.5 px-3 bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-black flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Restore Backup
                </button>
              </div>

              {/* Legal Links */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setLegalDoc(legalDoc === 'privacy' ? null : 'privacy')}
                  className="rounded-xl py-2 px-3 bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-cyan-300" />
                  Privacy Policy
                </button>
                <button
                  onClick={() => setLegalDoc(legalDoc === 'terms' ? null : 'terms')}
                  className="rounded-xl py-2 px-3 bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-cyan-300" />
                  Terms
                </button>
              </div>

              {legalDoc && (
                <div className="rounded-xl bg-[#071133] border border-white/15 p-3 text-[11px] text-cyan-100/85 leading-relaxed">
                  {legalDoc === 'privacy'
                    ? 'Block Blast saves your board, high scores, and preferences locally on your device. Google AdMob ads are served only after required UMP consent checks on Android and never access private personal data.'
                    : 'In-game coins, boosters, and 3×3 board rescues are virtual puzzle gameplay items. Rewarded video ads are strictly optional and only grant rewards upon verified Google AdMob completion callbacks.'}
                </div>
              )}

              {/* Reset Progress */}
              {!confirmResetProgress ? (
                <button
                  onClick={() => setConfirmResetProgress(true)}
                  className="w-full rounded-xl py-2.5 px-3 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200 text-xs font-black"
                >
                  Reset All Block Blast Progress
                </button>
              ) : (
                <div className="rounded-xl bg-rose-950/80 border border-rose-400/60 p-3 space-y-2 text-center">
                  <div className="text-xs font-bold text-rose-100">
                    Reset score, best score, achievements, and saved board?
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setConfirmResetProgress(false)}
                      className="py-2 rounded-lg bg-white/15 text-xs font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleResetAllProgress}
                      className="py-2 rounded-lg bg-rose-500 text-white text-xs font-black"
                    >
                      Confirm Reset
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

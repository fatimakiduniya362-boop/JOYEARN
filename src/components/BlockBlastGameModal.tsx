import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Volume2,
  VolumeX,
  Music,
  Smartphone,
  ShieldCheck,
  FileText,
  Play,
  Pause,
  Award,
  CheckCircle2,
  Zap,
  X,
  AlertCircle,
  Grid3X3,
  Trophy,
  Sparkles,
  Plus,
} from 'lucide-react';
import {
  BOARD_SIZE,
  RESCUE_SIZE,
  BlockColorKey,
  TrayBlock,
  GridAnchor,
  canPlaceShape,
  createEmptyBoard,
  generateBlockTray,
  hasAnyValidMove,
  placeShapeOnBoard,
  suggestBestRescueArea,
  validateRescueArea,
  applyRescueAreaClear,
  findNextPlacementCursor,
  getLevelAndMilestone,
} from '../services/blockBlastEngine';
import {
  BlockBlastSavedState,
  loadBlockBlastState,
  saveBlockBlastState,
  savePreAdGameBackup,
  restorePreAdGameBackup,
  clearBlockBlastProgress,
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
import type { VerifiedRewardedAdCallbackPayload } from './AdMobRewardedModal';
import type { GameProgressEvent } from '../services/gameTasksService';

interface BlockBlastGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  userUid?: string;
  userEmail?: string | null;
  userName?: string;
  userPoints?: number;
  reducedMotion?: boolean;
  defaultUrdu?: boolean;
  onVerifiedRewardedAd?: (verified: VerifiedRewardedAdCallbackPayload) => void;
  onGameProgressEvent?: (event: GameProgressEvent) => void;
}

type CanonicalBlockColor = 'blue' | 'yellow' | 'green' | 'red' | 'purple';

const LEGACY_COLOR_MAP: Record<BlockColorKey, CanonicalBlockColor> = {
  blue: 'blue',
  yellow: 'yellow',
  green: 'green',
  red: 'red',
  purple: 'purple',
  turquoise: 'blue',
  cyan: 'blue',
  sky: 'blue',
  aqua: 'green',
  teal: 'green',
  gold: 'yellow',
};

const GLOSSY_BLOCK_THEMES: Record<
  CanonicalBlockColor,
  {
    face: string;
    border: string;
    innerBevel: string;
    shadow: string;
  }
> = {
  blue: {
    face: 'linear-gradient(180deg, #4bc5ff 0%, #0b81fd 48%, #004ec4 100%)',
    border: 'border-t-[#b8ebff] border-l-[#6ad2ff] border-r-[#0044ad] border-b-[#003285]',
    innerBevel: 'bg-gradient-to-b from-white/55 to-transparent',
    shadow: 'shadow-[0_2px_6px_rgba(11,129,253,0.45)]',
  },
  yellow: {
    face: 'linear-gradient(180deg, #fff05a 0%, #fec701 50%, #e07b00 100%)',
    border: 'border-t-[#fffad1] border-l-[#ffe76b] border-r-[#b86200] border-b-[#8c4800]',
    innerBevel: 'bg-gradient-to-b from-white/60 to-transparent',
    shadow: 'shadow-[0_2px_6px_rgba(254,199,1,0.5)]',
  },
  green: {
    face: 'linear-gradient(180deg, #6cff5f 0%, #0ae405 50%, #039600 100%)',
    border: 'border-t-[#d4ffd0] border-l-[#7dff75] border-r-[#027d00] border-b-[#015900]',
    innerBevel: 'bg-gradient-to-b from-white/55 to-transparent',
    shadow: 'shadow-[0_2px_6px_rgba(10,228,5,0.45)]',
  },
  red: {
    face: 'linear-gradient(180deg, #ff7073 0%, #fc2124 50%, #b3000c 100%)',
    border: 'border-t-[#ffd1d2] border-l-[#ff8a8c] border-r-[#960008] border-b-[#6e0005]',
    innerBevel: 'bg-gradient-to-b from-white/55 to-transparent',
    shadow: 'shadow-[0_2px_6px_rgba(252,33,36,0.45)]',
  },
  purple: {
    face: 'linear-gradient(180deg, #ee6bff 0%, #c010fc 50%, #7a00b8 100%)',
    border: 'border-t-[#f9d6ff] border-l-[#f08cff] border-r-[#640099] border-b-[#470070]',
    innerBevel: 'bg-gradient-to-b from-white/55 to-transparent',
    shadow: 'shadow-[0_2px_6px_rgba(192,16,252,0.5)]',
  },
};

function createAudioEngine() {
  let ctx: AudioContext | null = null;
  let musicInterval: number | null = null;

  const ensureCtx = () => {
    if (typeof window === 'undefined') return null;
    if (!ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  };

  const playTone = (
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainVal = 0.08,
    delay = 0
  ) => {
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
      // Ignore locked audio contexts cleanly
    }
  };

  return {
    playPlace() {
      playTone(340, 0.08, 'triangle', 0.1);
      playTone(510, 0.07, 'sine', 0.06, 0.03);
    },
    playStep() {
      playTone(420, 0.045, 'sine', 0.045);
    },
    playInvalid() {
      playTone(170, 0.12, 'sawtooth', 0.05);
    },
    playClear(lines: number, combo: number) {
      const base = 440 + Math.min(combo, 5) * 65;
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
        playTone(notes[idx % notes.length], 0.45, 'sine', 0.022);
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
  isHighlighted?: boolean;
  radiusClass?: string;
}> = ({
  color,
  sizeClass = 'w-full h-full',
  isClearing,
  isNew,
  isHighlighted,
  radiusClass = 'rounded-[4px] sm:rounded-[5px]',
}) => {
  const canonical = LEGACY_COLOR_MAP[color] || 'blue';
  const theme = GLOSSY_BLOCK_THEMES[canonical];
  return (
    <div
      className={`${sizeClass} ${radiusClass} border-[1.5px] sm:border-[2px] relative overflow-hidden transition-transform duration-150 ${theme.border} ${theme.shadow} ${
        isClearing ? 'animate-game-line-burst brightness-150' : ''
      } ${isNew && !isClearing ? 'animate-game-tile-pop' : ''} ${
        isHighlighted ? 'ring-1 ring-[#fff9c4] brightness-110' : ''
      }`}
      style={{ background: theme.face }}
    >
      <div className={`absolute top-[1.5px] left-[2px] right-[2px] h-[34%] rounded-t-[3px] ${theme.innerBevel}`} />
      <div className="absolute bottom-[1.5px] right-[2px] left-[2px] h-[18%] rounded-b-[3px] bg-black/15" />
    </div>
  );
};

export const BlockBlastGameModal: React.FC<BlockBlastGameModalProps> = ({
  isOpen,
  onClose,
  userUid,
  userEmail,
  userName,
  userPoints = 0,
  reducedMotion = false,
  defaultUrdu = false,
  onVerifiedRewardedAd,
  onGameProgressEvent,
}) => {
  const [gameState, setGameState] = useState<BlockBlastSavedState>(() => loadBlockBlastState(userUid));
  const [adSettings, setAdSettings] = useState<BlockBlastAdSettings>(() => getBlockBlastAdSettings());
  const [displayScore, setDisplayScore] = useState<number>(gameState.score);
  const [selectedTrayIndex, setSelectedTrayIndex] = useState<number | null>(0);
  const [cursorAnchor, setCursorAnchor] = useState<GridAnchor | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [clearingCells, setClearingCells] = useState<Set<string>>(new Set());
  const [recentPlacedCells, setRecentPlacedCells] = useState<Set<string>>(new Set());
  const [floatingCallout, setFloatingCallout] = useState<{ text: string; sub?: string; id: number } | null>(null);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [victoryMilestone, setVictoryMilestone] = useState<number | null>(null);

  // 3x3 Rescue Mode state (only entered AFTER verified Google AdMob rewarded ad callback)
  const [rescueMode, setRescueMode] = useState(false);
  const [rescueTarget, setRescueTarget] = useState<{ topRow: number; leftCol: number }>({
    topRow: 2,
    leftCol: 2,
  });
  const [adLoading, setAdLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; tone: 'info' | 'success' | 'warn' } | null>(null);

  // Modals matching exact reference UI triggers
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);
  const [showRewardInfo, setShowRewardInfo] = useState(false);
  const [legalDoc, setLegalDoc] = useState<'privacy' | 'terms' | null>(null);
  const [confirmResetProgress, setConfirmResetProgress] = useState(false);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<ReturnType<typeof createAudioEngine> | null>(null);
  const lastCelebratedLevelRef = useRef<number>(getLevelAndMilestone(gameState.score).level);

  const isUrdu = gameState.settings.language === 'ur';

  const showToast = useCallback((text: string, tone: 'info' | 'success' | 'warn' = 'info') => {
    setToastMessage({ text, tone });
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    if (!floatingCallout) return;
    const t = window.setTimeout(() => setFloatingCallout(null), 1100);
    return () => window.clearTimeout(t);
  }, [floatingCallout]);

  // Smooth tabular score animation
  useEffect(() => {
    if (reducedMotion || displayScore === gameState.score) {
      setDisplayScore(gameState.score);
      return;
    }
    const diff = gameState.score - displayScore;
    if (Math.abs(diff) <= 3) {
      setDisplayScore(gameState.score);
      return;
    }
    const step = Math.ceil(Math.abs(diff) / 6) * Math.sign(diff);
    const id = window.setTimeout(() => setDisplayScore((prev) => prev + step), 22);
    return () => window.clearTimeout(id);
  }, [gameState.score, displayScore, reducedMotion]);

  // Reload user-scoped state when modal opens
  useEffect(() => {
    if (!isOpen) return;
    const loaded = loadBlockBlastState(userUid);
    if (defaultUrdu && loaded.settings.language === 'en' && loaded.gamesPlayed === 0 && loaded.score === 0) {
      loaded.settings.language = 'ur';
    }
    setGameState(loaded);
    setDisplayScore(loaded.score);
    setAdSettings(getBlockBlastAdSettings());
    setIsGameOver(!hasAnyValidMove(loaded.board, loaded.tray));
    setRescueMode(false);
    setIsPaused(false);
    setVictoryMilestone(null);
    lastCelebratedLevelRef.current = getLevelAndMilestone(loaded.score).level;

    const firstIdx = loaded.tray.findIndex((b) => b !== null);
    setSelectedTrayIndex(firstIdx >= 0 ? firstIdx : null);
    if (firstIdx >= 0 && loaded.tray[firstIdx]) {
      setCursorAnchor(findNextPlacementCursor(loaded.board, loaded.tray[firstIdx]!, null, 1));
    } else {
      setCursorAnchor(null);
    }
    setDragState(null);
  }, [isOpen, userUid, defaultUrdu]);

  // Keep cursor valid whenever selected tray index or board updates
  useEffect(() => {
    if (!isOpen || rescueMode || isGameOver) return;
    const block = selectedTrayIndex !== null ? gameState.tray[selectedTrayIndex] : null;
    if (!block) {
      const nextIdx = gameState.tray.findIndex((b) => b !== null);
      if (nextIdx !== -1 && nextIdx !== selectedTrayIndex) {
        setSelectedTrayIndex(nextIdx);
        setCursorAnchor(findNextPlacementCursor(gameState.board, gameState.tray[nextIdx]!, null, 1));
      } else {
        setCursorAnchor(null);
      }
      return;
    }
    setCursorAnchor((prev) => {
      if (prev && canPlaceShape(gameState.board, block.cells, prev.row, prev.col)) {
        return prev;
      }
      return findNextPlacementCursor(gameState.board, block, null, 1);
    });
  }, [isOpen, selectedTrayIndex, gameState.board, gameState.tray, rescueMode, isGameOver]);

  // Auto-save whenever gameState changes
  useEffect(() => {
    if (!isOpen) return;
    saveBlockBlastState(userUid, gameState);
  }, [gameState, isOpen, userUid]);

  // Ambient music lifecycle (honors Pause state & musicEnabled)
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = createAudioEngine();
    }
    if (isOpen && !isPaused && gameState.settings.musicEnabled) {
      audioRef.current.startMusic();
    } else {
      audioRef.current.stopMusic();
    }
    return () => {
      audioRef.current?.stopMusic();
    };
  }, [isOpen, isPaused, gameState.settings.musicEnabled]);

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

  const rescueRemaining = Math.max(0, adSettings.maxRescueAdsPerGame - gameState.rescueAdsUsedThisGame);

  const commitPlacement = useCallback(
    (trayIndex: number, anchorRow: number, anchorCol: number) => {
      if (isPaused || isGameOver || rescueMode) return false;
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

      // Highlight newly placed cells briefly
      const placedSet = new Set(result.placedCells.map(([r, c]) => `${r},${c}`));
      setRecentPlacedCells(placedSet);
      window.setTimeout(() => setRecentPlacedCells(new Set()), 220);

      // Row/col clear flash + floating score callout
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
              : 'LINE CLEAR!',
          id: Date.now(),
        });
      } else {
        if (gameState.settings.soundEnabled) audioRef.current?.playPlace();
        triggerHaptic(15);
      }

      const nextScore = gameState.score + result.pointsEarned;
      const nextBest = Math.max(gameState.bestScore, nextScore);
      const nextTotalLines = gameState.totalLinesCleared + result.totalLinesCleared;

      // Celebration milestone check (non-cash local puzzle victory milestone every 1,000 points)
      const currentMilestone = Math.floor(nextScore / 1000);
      if (currentMilestone >= 1 && currentMilestone > lastCelebratedLevelRef.current) {
        lastCelebratedLevelRef.current = currentMilestone;
        setVictoryMilestone(currentMilestone * 1000);
      }

      const nextTray: (TrayBlock | null)[] = gameState.tray.map((item, idx) =>
        idx === trayIndex ? null : item
      );
      const allUsed = nextTray.every((item) => item === null);
      const finalTray: (TrayBlock | null)[] = allUsed
        ? generateBlockTray(result.nextBoard, true)
        : nextTray;

      // Recharge +1 tactical Refresh when clearing lines (capped at 3)
      const nextRefreshes =
        result.totalLinesCleared > 0
          ? Math.min(3, gameState.refreshesRemaining + 1)
          : gameState.refreshesRemaining;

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
        refreshesRemaining: nextRefreshes,
        achievements: nextAchievements,
        dailyChallenges: nextChallenges,
      }));

      // Emit real gameplay event to verified JoyEarn Quests tracker (0 automatic wallet credit)
      onGameProgressEvent?.({
        gameId: 'block_blast',
        type: 'move',
        linesCleared: result.totalLinesCleared,
        score: nextScore,
      });

      const nextActiveIdx = finalTray.findIndex((b) => b !== null);
      setSelectedTrayIndex(nextActiveIdx >= 0 ? nextActiveIdx : null);
      if (nextActiveIdx >= 0 && finalTray[nextActiveIdx]) {
        setCursorAnchor(findNextPlacementCursor(result.nextBoard, finalTray[nextActiveIdx]!, null, 1));
      } else {
        setCursorAnchor(null);
      }

      if (noMovesLeft) {
        if (gameState.settings.soundEnabled) audioRef.current?.playGameOver();
        triggerHaptic([40, 40, 60]);
        setIsGameOver(true);
      }

      return true;
    },
    [gameState, isPaused, isGameOver, rescueMode, onGameProgressEvent, triggerHaptic]
  );

  // Convert pointer screen coordinates into snapped (anchorRow, anchorCol) on the 8x8 grid
  const computeSnappedAnchor = useCallback(
    (
      clientX: number,
      clientY: number,
      block: TrayBlock
    ): { row: number | null; col: number | null; valid: boolean } => {
      const el = boardRef.current;
      if (!el) return { row: null, col: null, valid: false };
      const rect = el.getBoundingClientRect();
      const liftedY = clientY - 48;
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
    if (isGameOver || rescueMode || isPaused) return;
    const block = gameState.tray[trayIndex];
    if (!block) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);

    const snapped = computeSnappedAnchor(e.clientX, e.clientY, block);
    setSelectedTrayIndex(trayIndex);
    setCursorAnchor(findNextPlacementCursor(gameState.board, block, null, 1));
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
    if (isPaused) return;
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

  // Bottom Control Bar Actions: < , ↓ Drop , >
  const handleStepCursor = useCallback(
    (direction: -1 | 1) => {
      if (isPaused || isGameOver || rescueMode) return;
      let idx = selectedTrayIndex;
      if (idx === null || !gameState.tray[idx]) {
        idx = gameState.tray.findIndex((b) => b !== null);
        if (idx === -1) return;
        setSelectedTrayIndex(idx);
      }
      const block = gameState.tray[idx];
      if (!block) return;

      const nextCursor = findNextPlacementCursor(gameState.board, block, cursorAnchor, direction);
      if (nextCursor) {
        setCursorAnchor(nextCursor);
        if (gameState.settings.soundEnabled) audioRef.current?.playStep();
        triggerHaptic(8);
      } else {
        // Switch to another playable block in tray if this block has no valid spots
        const altIdx = gameState.tray.findIndex(
          (b, i) => i !== idx && b !== null && findNextPlacementCursor(gameState.board, b, null, 1) !== null
        );
        if (altIdx !== -1 && gameState.tray[altIdx]) {
          setSelectedTrayIndex(altIdx);
          setCursorAnchor(findNextPlacementCursor(gameState.board, gameState.tray[altIdx]!, null, 1));
          if (gameState.settings.soundEnabled) audioRef.current?.playStep();
        } else {
          if (gameState.settings.soundEnabled) audioRef.current?.playInvalid();
        }
      }
    },
    [isPaused, isGameOver, rescueMode, selectedTrayIndex, gameState.tray, gameState.board, gameState.settings.soundEnabled, cursorAnchor, triggerHaptic]
  );

  const handleDropSelected = useCallback(() => {
    if (isPaused || isGameOver || rescueMode) return;
    let idx = selectedTrayIndex;
    if (idx === null || !gameState.tray[idx]) {
      idx = gameState.tray.findIndex((b) => b !== null);
      if (idx === -1) return;
    }
    const block = gameState.tray[idx];
    if (!block) return;

    const target =
      cursorAnchor && canPlaceShape(gameState.board, block.cells, cursorAnchor.row, cursorAnchor.col)
        ? cursorAnchor
        : findNextPlacementCursor(gameState.board, block, null, 1);

    if (target) {
      commitPlacement(idx, target.row, target.col);
    } else {
      showToast('Select another block or use Refresh to get a playable piece.', 'warn');
      if (gameState.settings.soundEnabled) audioRef.current?.playInvalid();
    }
  }, [isPaused, isGameOver, rescueMode, selectedTrayIndex, gameState.tray, gameState.board, gameState.settings.soundEnabled, cursorAnchor, commitPlacement, showToast]);

  // Keyboard shortcuts for desktop/Android D-pad accessibility
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (showHowToPlay || showOptionsMenu || showRewardInfo) {
        if (e.key === 'Escape') {
          setShowHowToPlay(false);
          setShowOptionsMenu(false);
          setShowRewardInfo(false);
        }
        return;
      }
      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        setIsPaused((prev) => !prev);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStepCursor(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStepCursor(1);
      } else if (e.key === 'ArrowDown' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleDropSelected();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, showHowToPlay, showOptionsMenu, showRewardInfo, handleStepCursor, handleDropSelected]);

  // Refresh Next Blocks panel
  const handleRefreshTray = () => {
    if (isPaused || isGameOver || rescueMode) return;
    if (gameState.refreshesRemaining <= 0) {
      showToast('No refreshes left! Clear lines to recharge or watch an optional ad in Menu.', 'warn');
      if (gameState.settings.soundEnabled) audioRef.current?.playInvalid();
      return;
    }

    const freshTray = generateBlockTray(gameState.board, true);
    setGameState((prev) => ({
      ...prev,
      tray: freshTray,
      refreshesRemaining: Math.max(0, prev.refreshesRemaining - 1),
    }));
    setSelectedTrayIndex(0);
    setCursorAnchor(findNextPlacementCursor(gameState.board, freshTray[0], null, 1));
    if (gameState.settings.soundEnabled) audioRef.current?.playPlace();
    triggerHaptic(18);
    showToast(
      `Next Blocks refreshed! (${Math.max(0, gameState.refreshesRemaining - 1)} remaining — clears recharge +1)`,
      'info'
    );
  };

  // =========================================================================
  // WATCH AD & GET EXTRA SPACE (3x3 RESCUE) — Verified AdMob Non-Cash Perk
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
      const bestArea = suggestBestRescueArea(gameState.board) || {
        topRow: 2,
        leftCol: 2,
        occupiedCount: 1,
      };
      setRescueTarget({ topRow: bestArea.topRow, leftCol: bestArea.leftCol });
      setIsGameOver(false);
      setRescueMode(true);
      if (gameState.settings.soundEnabled) audioRef.current?.playRescue();
      showToast('3×3 Rescue unlocked! Tap any area with blocks and press Clear 3×3.', 'success');
      return;
    }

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
    setSelectedTrayIndex(0);
    setCursorAnchor(findNextPlacementCursor(nextBoard, newTray[0], null, 1));
    setFloatingCallout({
      text: '3×3 CLEARED!',
      sub: 'SCORE PRESERVED',
      id: Date.now(),
    });
  };

  // Optional Rewarded Ad for In-Game Refresh & Booster Recharge (non-cash puzzle perk ONLY)
  const handleWatchAdForRefreshCharge = async () => {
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
      setGameState((prev) => ({
        ...prev,
        refreshesRemaining: 3,
        boosters: prev.boosters + 1,
        rewardHistory: [
          {
            id: `ad_refresh_${Date.now()}`,
            title: 'In-Game Tray Refresh Pack Recharged',
            amount: 3,
            kind: 'booster' as const,
            createdAt: new Date().toISOString(),
          },
          ...prev.rewardHistory,
        ].slice(0, 100),
      }));
      if (gameState.settings.soundEnabled) audioRef.current?.playRescue();
      showToast('Tray Refreshes restored to 3/3 (in-game perk)!', 'success');
    } else {
      showToast(outcome.message, 'warn');
    }
  };

  const handleRestartGame = async (triggerInterstitial = true) => {
    const nextGamesPlayed = gameState.gamesPlayed + 1;
    if (triggerInterstitial) {
      await maybeShowGameInterstitial(nextGamesPlayed, userEmail);
    }

    const emptyBoard = createEmptyBoard();
    const freshTray = generateBlockTray(emptyBoard, true);
    lastCelebratedLevelRef.current = 1;

    setGameState((prev) => ({
      ...prev,
      board: emptyBoard,
      tray: freshTray,
      score: 0,
      bestScore: Math.max(prev.bestScore, prev.score),
      comboStreak: 0,
      rescueAdsUsedThisGame: 0,
      refreshesRemaining: 3,
      gamesPlayed: nextGamesPlayed,
    }));
    setDisplayScore(0);
    setIsGameOver(false);
    setIsPaused(false);
    setRescueMode(false);
    setVictoryMilestone(null);
    setSelectedTrayIndex(0);
    setCursorAnchor(findNextPlacementCursor(emptyBoard, freshTray[0], null, 1));
    setShowOptionsMenu(false);
  };

  const handleResetAllProgress = () => {
    const fresh = clearBlockBlastProgress(userUid);
    setGameState(fresh);
    setDisplayScore(0);
    setIsGameOver(false);
    setRescueMode(false);
    setVictoryMilestone(null);
    setConfirmResetProgress(false);
    setShowOptionsMenu(false);
    setSelectedTrayIndex(0);
    setCursorAnchor(findNextPlacementCursor(fresh.board, fresh.tray[0]!, null, 1));
    showToast('Block Blast progress has been reset.', 'info');
  };

  // Compute preview highlight cells on board: active drag takes precedence over cursor highlight
  const previewHighlight = useMemo(() => {
    const cells = new Set<string>();
    let valid = true;
    let color: BlockColorKey = 'yellow';

    if (dragState && dragState.anchorRow !== null && dragState.anchorCol !== null) {
      valid = dragState.isValid;
      color = dragState.block.color;
      for (const [dr, dc] of dragState.block.cells) {
        const r = dragState.anchorRow + dr;
        const c = dragState.anchorCol + dc;
        if (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE) {
          cells.add(`${r},${c}`);
        }
      }
      return { cells, valid, color, isDrag: true };
    }

    if (!rescueMode && !isGameOver && !isPaused && selectedTrayIndex !== null && cursorAnchor) {
      const block = gameState.tray[selectedTrayIndex];
      if (block && canPlaceShape(gameState.board, block.cells, cursorAnchor.row, cursorAnchor.col)) {
        for (const [dr, dc] of block.cells) {
          cells.add(`${cursorAnchor.row + dr},${cursorAnchor.col + dc}`);
        }
        return { cells, valid: true, color: block.color, isDrag: false };
      }
    }

    return { cells, valid, color, isDrag: false };
  }, [dragState, rescueMode, isGameOver, isPaused, selectedTrayIndex, cursorAnchor, gameState.tray, gameState.board]);

  if (!isOpen) return null;

  const nativeBridgeReady = isNativeAdMobBridgeAvailable();
  const usingTestIds = adMobManager.isUsingTestAdUnits();

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col text-white overflow-hidden select-none"
      style={{
        background: 'linear-gradient(180deg, #11014d 0%, #1c0575 48%, #100245 100%)',
        touchAction: 'manipulation',
      }}
    >
      {/* Ambient Neon Diagonal Rays & Sparkles (Exact Locked Theme) */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute -top-24 -left-16 w-[75%] h-[130%] opacity-35"
          style={{
            background:
              'linear-gradient(125deg, rgba(168,85,247,0.38) 0%, rgba(124,58,237,0.08) 45%, transparent 72%)',
          }}
        />
        <div
          className="absolute top-1/4 -right-20 w-[65%] h-[90%] opacity-30"
          style={{
            background:
              'radial-gradient(circle, rgba(139,92,246,0.45) 0%, transparent 70%)',
          }}
        />
        {/* Subtle left sparkle glow behind Block Blast badge */}
        <div
          className="absolute top-[36%] -left-10 w-56 h-56 opacity-60"
          style={{
            background:
              'radial-gradient(circle, rgba(192,132,252,0.55) 0%, rgba(126,34,206,0.18) 50%, transparent 75%)',
          }}
        />
        {/* Tiny four-point stars */}
        {!reducedMotion && (
          <>
            <span className="absolute top-[11%] right-[16%] w-2 h-2 rounded-full bg-white/80 shadow-[0_0_8px_#fff] animate-pulse" />
            <span
              className="absolute top-[37%] left-[4%] w-2.5 h-2.5 text-white/90 animate-pulse"
              style={{ animationDelay: '0.5s' }}
            >
              <svg viewBox="0 0 16 16" className="w-full h-full fill-white">
                <path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" />
              </svg>
            </span>
            <span
              className="absolute bottom-[16%] right-[4%] w-2 h-2 text-fuchsia-200 animate-pulse"
              style={{ animationDelay: '1.1s' }}
            >
              <svg viewBox="0 0 16 16" className="w-full h-full fill-current">
                <path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" />
              </svg>
            </span>
          </>
        )}
      </div>

      {/* MAIN RESPONSIVE CONTAINER */}
      <div className="relative z-10 w-full max-w-[460px] h-full mx-auto px-2.5 sm:px-3.5 pt-2.5 pb-3 flex flex-col justify-between gap-2">
        {/* ================================================================= */}
        {/* 1. TOP HEADER BAR (< Back | Crown JoyEarn | $ Balance +)          */}
        {/* ================================================================= */}
        <header className="flex items-center justify-between gap-2 shrink-0">
          {/* Left Circular Back Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Back to Games Hub"
            className="w-10 h-10 rounded-full bg-[#18055a]/90 hover:bg-[#240a7d] active:scale-90 border-[1.5px] border-[#9d6eff] shadow-[0_0_16px_rgba(157,110,255,0.6),inset_0_1px_1px_rgba(255,255,255,0.3)] flex items-center justify-center transition"
          >
            <ChevronLeft className="w-5 h-5 text-white stroke-[3]" />
          </button>

          {/* Center Crown + JoyEarn Logo */}
          <div className="flex items-center justify-center gap-1.5">
            <img
              src="/assets/block-blast/header-crown.png"
              alt=""
              className="w-8 h-8 object-contain drop-shadow-[0_2px_8px_rgba(251,191,36,0.55)]"
            />
            <span className="text-[22px] sm:text-[24px] font-black tracking-tight leading-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]">
              <span className="text-white">Joy</span>
              <span className="italic text-[#f038cc] drop-shadow-[0_0_10px_rgba(240,56,204,0.65)]">
                Earn
              </span>
            </span>
          </div>

          {/* Right Coin + Balance Pill + Plus Button */}
          <div className="relative flex items-center">
            <img
              src="/assets/block-blast/header-coin.png"
              alt=""
              className="relative z-10 -mr-3 w-8 h-8 object-contain drop-shadow-[0_2px_6px_rgba(251,191,36,0.55)]"
            />
            <div className="flex items-center bg-[#0f0340]/95 border border-[#7c3aed]/75 rounded-full pl-4 pr-0.5 py-0.5 shadow-[0_0_14px_rgba(124,58,237,0.45)]">
              <span className="text-[12px] sm:text-[13px] font-black tabular-nums text-white px-2">
                {userPoints.toLocaleString()}
              </span>
              <button
                type="button"
                onClick={() => setShowOptionsMenu(true)}
                aria-label="Game Menu, Audio & Pause"
                className="w-7 h-7 rounded-full bg-gradient-to-b from-[#b537ff] via-[#7e22ce] to-[#5b21b6] border border-[#f0c7ff]/80 shadow-[0_0_10px_rgba(168,85,247,0.7)] flex items-center justify-center active:scale-90 transition"
              >
                <Plus className="w-4 h-4 text-white stroke-[3]" />
              </button>
            </div>
          </div>
        </header>

        {/* ================================================================= */}
        {/* 2. SUB-HEADER BANNER CARD (Gamepad + Block Blast + How to Play ?)  */}
        {/* ================================================================= */}
        <section
          className="rounded-[20px] px-3 py-2.5 shrink-0 border-[1.5px] border-[#8b5cf6]/85 shadow-[0_0_24px_rgba(139,92,246,0.38),inset_0_1px_2px_rgba(255,255,255,0.28)]"
          style={{
            background: 'linear-gradient(180deg, rgba(28,8,104,0.96) 0%, rgba(16,3,70,0.96) 100%)',
          }}
        >
          {/* Upper Row */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="/assets/block-blast/gamepad-icon.png"
                alt=""
                className="w-11 h-7 sm:w-12 sm:h-8 object-contain shrink-0 drop-shadow-[0_2px_8px_rgba(168,85,247,0.5)]"
              />
              <div className="min-w-0">
                <h1 className="text-[20px] sm:text-[23px] font-black text-white leading-none tracking-tight">
                  Block Blast
                </h1>
                <p className="text-[11px] sm:text-[12px] font-medium text-[#ddd6fe] truncate mt-0.5">
                  {isUrdu ? 'لائنیں صاف کرنے کے لیے بلاکس رکھیں!' : 'Drag & drop blocks to clear lines!'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowHowToPlay(true)}
              className="shrink-0 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full border border-[#f0c7ff]/85 text-white font-extrabold text-[11.5px] sm:text-[12.5px] shadow-[0_0_16px_rgba(168,85,247,0.6),inset_0_1px_2px_rgba(255,255,255,0.5)] active:scale-95 transition whitespace-nowrap"
              style={{
                background: 'linear-gradient(180deg, #b537ff 0%, #7403f8 58%, #5600c2 100%)',
              }}
            >
              How to Play ?
            </button>
          </div>

          {/* 3-Column Score & Reward Strip */}
          <div className="mt-2.5 rounded-[14px] bg-[#0a0236]/85 border border-[#6d4aff]/45 px-2 py-1.5 grid grid-cols-3 divide-x divide-[#6d4aff]/35">
            {/* Best Score */}
            <div className="flex items-center justify-center gap-1.5 px-1 min-w-0">
              <img
                src="/assets/block-blast/trophy-icon.png"
                alt=""
                className="w-7 h-7 sm:w-8 sm:h-8 object-contain shrink-0"
              />
              <div className="min-w-0 leading-tight">
                <div className="text-[9.5px] sm:text-[10.5px] text-[#c4b5fd] font-medium truncate">
                  {isUrdu ? 'بہترین اسکور' : 'Best Score'}
                </div>
                <div className="text-[14px] sm:text-[16px] font-black tabular-nums text-white">
                  {gameState.bestScore.toLocaleString()}
                </div>
              </div>
            </div>

            {/* Current Score */}
            <div className="flex items-center justify-center gap-1.5 px-1 min-w-0">
              <img
                src="/assets/block-blast/star-icon.png"
                alt=""
                className="w-7 h-7 sm:w-8 sm:h-8 object-contain shrink-0"
              />
              <div className="min-w-0 leading-tight">
                <div className="text-[9.5px] sm:text-[10.5px] text-[#c4b5fd] font-medium truncate">
                  {isUrdu ? 'موجودہ اسکور' : 'Current Score'}
                </div>
                <div className="text-[14px] sm:text-[16px] font-black tabular-nums text-white">
                  {displayScore.toLocaleString()}
                </div>
              </div>
            </div>

            {/* Reward */}
            <button
              type="button"
              onClick={() => setShowRewardInfo(true)}
              className="flex items-center justify-center gap-1.5 px-1 min-w-0 text-left hover:brightness-110 active:scale-95 transition"
              aria-label="View Block Blast Quest Milestones"
            >
              <img
                src="/assets/block-blast/gift-icon.png"
                alt=""
                className="w-7 h-7 sm:w-8 sm:h-8 object-contain shrink-0"
              />
              <div className="min-w-0 leading-tight">
                <div className="text-[9.5px] sm:text-[10.5px] text-[#c4b5fd] font-medium truncate">
                  Reward
                </div>
                <div className="text-[14px] sm:text-[16px] font-black tabular-nums text-[#fbbf24]">
                  +100 JP
                </div>
              </div>
            </button>
          </div>
        </section>

        {/* RESCUE MODE BANNER (Only visible after genuine rewarded ad completion) */}
        {rescueMode && (
          <div className="rounded-2xl bg-gradient-to-r from-[#fde047] via-[#facc15] to-[#f59e0b] text-slate-950 px-3 py-2 shadow-lg flex items-center justify-between gap-2 border-2 border-white shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <Grid3X3 className="w-4 h-4 shrink-0 text-purple-950" />
              <div className="min-w-0 leading-tight">
                <div className="text-[11px] font-black uppercase tracking-wide">
                  Select 3×3 Rescue Area
                </div>
                <div className="text-[10px] font-bold text-slate-900 truncate">
                  Tap any area with blocks to clear space
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleConfirmRescueClear}
              className="shrink-0 bg-[#4c0594] hover:bg-[#380270] text-white text-[11px] font-black px-3 py-1.5 rounded-xl shadow active:scale-95 transition"
            >
              Clear 3×3
            </button>
          </div>
        )}

        {/* ================================================================= */}
        {/* 3. MIDDLE 3-COLUMN ARENA: (Mascot | 8x8 Grid | Next Blocks)       */}
        {/* ================================================================= */}
        <main className="flex-1 min-h-0 flex items-center justify-between gap-1.5 sm:gap-2">
          {/* LEFT COLUMN: Crown + Block Blast Badge + Play Clear Earn + Crowned Cat Mascot */}
          <div className="w-[22.5%] min-w-[74px] max-w-[104px] h-full max-h-[340px] flex flex-col items-center justify-between py-1 relative shrink-0">
            <div className="flex flex-col items-center w-full mt-1">
              <img
                src="/assets/block-blast/block-blast-badge.png"
                alt="Block Blast"
                className={`w-full max-w-[96px] object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.65)] ${
                  !reducedMotion ? 'animate-arcade-art-float' : ''
                }`}
              />
              <div className="mt-1 text-center leading-[1.15]">
                <div className="text-[9px] sm:text-[10px] font-bold text-[#ede9fe] drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
                  Play • Clear • Earn
                </div>
                <div className="text-[10.5px] sm:text-[12px] font-black text-[#fde047] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                  JoyPoints!
                </div>
              </div>
            </div>

            <div className="w-full flex items-end justify-center overflow-visible">
              <img
                src="/assets/block-blast/cat-mascot.png"
                alt="JoyEarn Cat Mascot"
                className={`w-[108%] max-w-[108px] object-contain object-bottom drop-shadow-[0_6px_14px_rgba(0,0,0,0.65)] ${
                  !reducedMotion ? 'animate-vlogs-float' : ''
                }`}
              />
            </div>
          </div>

          {/* CENTER COLUMN: 8x8 Neon Framed Game Board */}
          <div className="flex-1 min-w-0 flex items-center justify-center">
            <div className="relative w-full max-w-[min(54vw,300px)] sm:max-w-[265px] aspect-square">
              {/* Floating Score / Combo Callout */}
              {floatingCallout && (
                <div
                  key={floatingCallout.id}
                  className="pointer-events-none absolute inset-x-0 top-1/3 z-30 flex flex-col items-center animate-float-up-points"
                >
                  <span className="text-2xl sm:text-3xl font-black text-[#fde047] drop-shadow-[0_3px_10px_rgba(0,0,0,0.85)]">
                    {floatingCallout.text}
                  </span>
                  {floatingCallout.sub && (
                    <span className="text-[10px] font-black tracking-widest uppercase bg-[#c010fc] text-white border border-[#f5d0fe] px-2.5 py-0.5 rounded-full shadow-md mt-0.5">
                      {floatingCallout.sub}
                    </span>
                  )}
                </div>
              )}

              {/* Outer Glowing Frame */}
              <div
                className="w-full h-full rounded-[16px] p-[2.5px] shadow-[0_0_24px_rgba(168,85,247,0.65),0_12px_28px_rgba(4,1,24,0.85)]"
                style={{
                  background: 'linear-gradient(180deg, #e9d5ff 0%, #a855f7 45%, #7e22ce 100%)',
                }}
              >
                {/* Inner 8x8 Grid */}
                <div
                  ref={boardRef}
                  className="w-full h-full rounded-[13.5px] p-[4px] sm:p-[5px] bg-[#141259] grid grid-cols-8 grid-rows-8 gap-[2.5px] sm:gap-[3px] shadow-[inset_0_2px_10px_rgba(0,0,0,0.7)]"
                  style={{ touchAction: 'none' }}
                >
                  {gameState.board.map((rowArr, r) =>
                    rowArr.map((cellColor, c) => {
                      const key = `${r},${c}`;
                      const isPreview = previewHighlight.cells.has(key);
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
                          className={`relative rounded-[4px] sm:rounded-[5px] transition-colors duration-100 ${
                            inRescueBox
                              ? 'ring-2 ring-[#fde047] bg-[#fde047]/25 z-10'
                              : 'bg-[#0d0f4c] border border-[#1c206b]/70 shadow-[inset_0_1px_3px_rgba(0,0,0,0.65)]'
                          }`}
                        >
                          {cellColor && (
                            <GlossyCell
                              color={cellColor}
                              isClearing={isClearing}
                              isNew={isNew}
                            />
                          )}

                          {/* Golden Glowing Preview / Active Cursor Aura (Exact Reference Highlight) */}
                          {!cellColor && isPreview && (
                            <div
                              className={`w-full h-full rounded-[4px] sm:rounded-[5px] relative ${
                                previewHighlight.valid
                                  ? 'shadow-[0_0_12px_rgba(254,215,0,0.9),0_0_20px_rgba(245,158,11,0.55)] z-10'
                                  : 'bg-rose-500/45 border-2 border-rose-300 z-10'
                              }`}
                            >
                              {previewHighlight.valid ? (
                                <GlossyCell
                                  color={previewHighlight.isDrag ? previewHighlight.color : 'yellow'}
                                  isHighlighted={true}
                                />
                              ) : null}
                            </div>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Next Blocks Panel + Refresh Button */}
          <div className="w-[21.5%] min-w-[72px] max-w-[100px] h-full max-h-[340px] flex flex-col justify-between gap-2 shrink-0">
            {/* Next Blocks Card */}
            <div
              className="flex-1 min-h-0 rounded-[16px] p-1.5 sm:p-2 border-[1.5px] border-[#9d6eff]/85 shadow-[0_0_20px_rgba(139,92,246,0.45),inset_0_1px_1px_rgba(255,255,255,0.28)] flex flex-col gap-1.5"
              style={{
                background: 'linear-gradient(180deg, rgba(31,10,115,0.96) 0%, rgba(16,4,72,0.96) 100%)',
                touchAction: 'none',
              }}
            >
              <div className="text-[10px] sm:text-[11.5px] font-extrabold text-white text-center leading-tight pt-0.5">
                Next Blocks
              </div>

              <div className="flex-1 min-h-0 flex flex-col gap-1.5">
                {gameState.tray.map((block, idx) => {
                  const isSelected = selectedTrayIndex === idx;
                  const isDraggingThis = dragState?.trayIndex === idx;
                  const cellPx = block && Math.max(block.rows, block.cols) >= 4 ? 10 : 12;

                  return (
                    <div
                      key={block ? block.instanceId : `empty_${idx}`}
                      onPointerDown={(e) => block && handleTrayPointerDown(e, idx)}
                      onClick={() => {
                        if (block && !isGameOver && !rescueMode && !isPaused) {
                          setSelectedTrayIndex(idx);
                          setCursorAnchor(findNextPlacementCursor(gameState.board, block, null, 1));
                          if (gameState.settings.soundEnabled) audioRef.current?.playStep();
                        }
                      }}
                      className={`flex-1 min-h-[48px] rounded-[11px] flex items-center justify-center p-1 transition-all cursor-grab active:cursor-grabbing ${
                        !block
                          ? 'bg-[#090333]/40 border border-[#4c33ad]/30 opacity-30'
                          : isSelected
                          ? 'bg-[#120752] border-[1.5px] border-[#fde047] shadow-[0_0_12px_rgba(253,224,71,0.45)] scale-[1.02]'
                          : 'bg-[#0a0438]/95 border border-[#5b3ec9]/70 hover:border-[#a78bfa]'
                      } ${isDraggingThis ? 'opacity-25 scale-95' : ''}`}
                    >
                      {block && (
                        <div
                          className="grid gap-[2px]"
                          style={{
                            gridTemplateRows: `repeat(${block.rows}, ${cellPx}px)`,
                            gridTemplateColumns: `repeat(${block.cols}, ${cellPx}px)`,
                          }}
                        >
                          {Array.from({ length: block.rows }).map((_, r) =>
                            Array.from({ length: block.cols }).map((__, c) => {
                              const filled = block.cells.some(([cr, cc]) => cr === r && cc === c);
                              return (
                                <div
                                  key={`${r}_${c}`}
                                  style={{ width: cellPx, height: cellPx }}
                                >
                                  {filled && (
                                    <GlossyCell
                                      color={block.color}
                                      radiusClass="rounded-[2.5px]"
                                    />
                                  )}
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
            </div>

            {/* Refresh Pill Button */}
            <button
              type="button"
              onClick={handleRefreshTray}
              disabled={isPaused || isGameOver || rescueMode}
              className="shrink-0 w-full py-2 px-1.5 rounded-full border-[1.5px] border-[#f5d0fe]/85 shadow-[0_0_18px_rgba(192,72,255,0.6),inset_0_1px_2px_rgba(255,255,255,0.55)] flex items-center justify-center gap-1 text-white font-extrabold text-[11px] sm:text-[12px] active:scale-95 transition disabled:opacity-50"
              style={{
                background: 'linear-gradient(180deg, #c84bff 0%, #8b1cf6 55%, #6200c7 100%)',
              }}
            >
              <RotateCcw className="w-3.5 h-3.5 text-white stroke-[2.75] shrink-0" />
              <span>Refresh</span>
            </button>
          </div>
        </main>

        {/* ================================================================= */}
        {/* 4. BOTTOM CONTROL BAR (< | ↓ Drop | >)                            */}
        {/* ================================================================= */}
        <footer className="shrink-0 flex items-center justify-center gap-3 px-2 pt-0.5 pb-1">
          {/* Left Gold Arrow Button */}
          <button
            type="button"
            onClick={() => handleStepCursor(-1)}
            aria-label="Move block placement left"
            className="h-10 sm:h-11 flex-1 max-w-[116px] rounded-full border-[1.5px] border-[#fff7c2] shadow-[0_4px_14px_rgba(245,158,11,0.45),inset_0_1.5px_2px_rgba(255,255,255,0.85)] flex items-center justify-center active:scale-95 transition"
            style={{
              background: 'linear-gradient(180deg, #ffe55c 0%, #ffb703 55%, #f48c06 100%)',
            }}
          >
            <ChevronLeft className="w-6 h-6 text-white stroke-[3.5] drop-shadow-[0_1px_2px_rgba(146,64,14,0.7)]" />
          </button>

          {/* Center Glossy Purple Drop Button */}
          <button
            type="button"
            onClick={handleDropSelected}
            aria-label="Drop selected block onto highlighted board cells"
            className="h-11 sm:h-12 flex-[1.55] max-w-[186px] rounded-full border-[1.5px] border-[#f3d1ff] shadow-[0_0_22px_rgba(147,51,234,0.72),inset_0_1.5px_2px_rgba(255,255,255,0.65)] flex items-center justify-center gap-2 text-white font-black text-[15px] sm:text-[17px] active:scale-95 transition"
            style={{
              background: 'linear-gradient(180deg, #ba3bff 0%, #7403f8 55%, #5500be 100%)',
            }}
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white shrink-0" aria-hidden="true">
              <path d="M12 20a1.4 1.4 0 0 1-1-.42l-5.6-5.6a1.4 1.4 0 0 1 1-2.38h2.6V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v6.6h2.6a1.4 1.4 0 0 1 1 2.38l-5.6 5.6a1.4 1.4 0 0 1-1 .42Z" />
            </svg>
            <span>Drop</span>
          </button>

          {/* Right Gold Arrow Button */}
          <button
            type="button"
            onClick={() => handleStepCursor(1)}
            aria-label="Move block placement right"
            className="h-10 sm:h-11 flex-1 max-w-[116px] rounded-full border-[1.5px] border-[#fff7c2] shadow-[0_4px_14px_rgba(245,158,11,0.45),inset_0_1.5px_2px_rgba(255,255,255,0.85)] flex items-center justify-center active:scale-95 transition"
            style={{
              background: 'linear-gradient(180deg, #ffe55c 0%, #ffb703 55%, #f48c06 100%)',
            }}
          >
            <ChevronRight className="w-6 h-6 text-white stroke-[3.5] drop-shadow-[0_1px_2px_rgba(146,64,14,0.7)]" />
          </button>
        </footer>
      </div>

      {/* FLOATING DRAG PREVIEW */}
      {dragState && (
        <div
          className="pointer-events-none fixed z-50"
          style={{
            left: dragState.pointerX,
            top: dragState.pointerY - 48,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <div
            className="grid gap-[3px] drop-shadow-[0_12px_20px_rgba(0,0,0,0.65)]"
            style={{
              gridTemplateRows: `repeat(${dragState.block.rows}, 28px)`,
              gridTemplateColumns: `repeat(${dragState.block.cols}, 28px)`,
            }}
          >
            {Array.from({ length: dragState.block.rows }).map((_, r) =>
              Array.from({ length: dragState.block.cols }).map((__, c) => {
                const filled = dragState.block.cells.some(([cr, cc]) => cr === r && cc === c);
                return (
                  <div key={`${r}_${c}`} className="w-[28px] h-[28px]">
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
        <div className="fixed top-14 inset-x-0 z-[70] flex justify-center px-4 pointer-events-none">
          <div
            className={`max-w-sm rounded-2xl px-4 py-2 text-xs font-bold shadow-2xl border backdrop-blur-md flex items-center gap-2 ${
              toastMessage.tone === 'success'
                ? 'bg-emerald-600/95 border-emerald-300 text-white'
                : toastMessage.tone === 'warn'
                ? 'bg-amber-500/95 border-amber-200 text-slate-950'
                : 'bg-[#19085c]/95 border-[#a78bfa]/70 text-white'
            }`}
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{toastMessage.text}</span>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* HOW TO PLAY MODAL                                                 */}
      {/* ================================================================= */}
      {showHowToPlay && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-[24px] bg-gradient-to-b from-[#1e0a6e] to-[#0d033b] border-2 border-[#a855f7] p-5 shadow-2xl space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-white">How to Play Block Blast</h2>
              <button
                type="button"
                onClick={() => setShowHowToPlay(false)}
                aria-label="Close How to Play"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ul className="space-y-2 text-xs text-purple-100 leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="font-black text-[#fde047]">1.</span>
                <span>Drag any piece from <strong>Next Blocks</strong> onto the 8×8 grid, or use the gold <strong>&lt; / &gt;</strong> buttons and press <strong>Drop</strong>.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-black text-[#fde047]">2.</span>
                <span>Fill a full row or column to blast blocks away, build combos, and recharge <strong>Refresh</strong>.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-black text-[#fde047]">3.</span>
                <span>When all 3 pieces are placed, 3 new blocks appear. Beat your Best Score!</span>
              </li>
            </ul>
            <button
              type="button"
              onClick={() => setShowHowToPlay(false)}
              className="w-full py-2.5 rounded-full bg-gradient-to-b from-[#b537ff] to-[#6802d6] border border-[#f3d1ff]/70 text-white font-black text-sm active:scale-95 transition"
            >
              Got It!
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* REWARD / QUESTS INFO MODAL (Compliant Non-Auto-Credit View)       */}
      {/* ================================================================= */}
      {showRewardInfo && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-[24px] bg-gradient-to-b from-[#1e0a6e] to-[#0d033b] border-2 border-[#a855f7] p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#fde047]" />
                <h2 className="text-base font-black text-white">Game Quests &amp; Milestones</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowRewardInfo(false)}
                aria-label="Close Quests Info"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-purple-200 leading-relaxed">
              Your real gameplay progress (lines cleared and run scores) updates eligible Block Blast Quests in the Games Hub Quests drawer, where verified rewards are claimed after validation.
            </p>
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {gameState.achievements.map((ach) => (
                <div
                  key={ach.id}
                  className="rounded-xl bg-white/10 border border-white/15 px-3 py-2 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-[#fde047]" />
                      {ach.title}
                    </div>
                    <div className="text-[11px] text-purple-200">{ach.description}</div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                      ach.unlocked ? 'bg-emerald-500/30 text-emerald-200' : 'bg-white/10 text-purple-200'
                    }`}
                  >
                    {ach.unlocked ? 'Unlocked' : `${Math.min(ach.progress, ach.target)}/${ach.target}`}
                  </span>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowRewardInfo(false)}
              className="w-full py-2.5 rounded-full bg-gradient-to-b from-[#b537ff] to-[#6802d6] border border-[#f3d1ff]/70 text-white font-black text-xs active:scale-95 transition"
            >
              Back to Game
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* PAUSE OVERLAY                                                     */}
      {/* ================================================================= */}
      {isPaused && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xs rounded-[24px] bg-gradient-to-b from-[#1e0a6e] to-[#0d033b] border-2 border-[#a855f7] p-5 shadow-2xl text-center space-y-3">
            <h2 className="text-xl font-black text-white">Game Paused</h2>
            <p className="text-xs text-purple-200">
              Current Score: <strong className="text-[#fde047]">{gameState.score.toLocaleString()}</strong>
            </p>
            <button
              type="button"
              onClick={() => setIsPaused(false)}
              className="w-full py-3 rounded-full bg-gradient-to-b from-[#b537ff] to-[#6802d6] border border-[#f3d1ff]/80 text-white font-black text-sm flex items-center justify-center gap-2 active:scale-95 transition"
            >
              <Play className="w-4 h-4 fill-current" />
              Resume Game
            </button>
            <button
              type="button"
              onClick={() => handleRestartGame(false)}
              className="w-full py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white font-bold text-xs flex items-center justify-center gap-2 active:scale-95 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restart Run
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* VICTORY / MILESTONE CELEBRATION MODAL                             */}
      {/* ================================================================= */}
      {victoryMilestone !== null && !isGameOver && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xs rounded-[26px] bg-gradient-to-b from-[#230b7a] to-[#0e0340] border-2 border-[#fde047] p-5 shadow-2xl text-center space-y-3 animate-badge-pop">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#fde047]/20 border border-[#fde047] flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-[#fde047]" />
            </div>
            <h2 className="text-xl font-black text-white">Milestone Victory!</h2>
            <p className="text-xs text-purple-200">
              You crossed <strong className="text-[#fde047]">{victoryMilestone.toLocaleString()}</strong> points!
            </p>
            <button
              type="button"
              onClick={() => setVictoryMilestone(null)}
              className="w-full py-2.5 rounded-full bg-gradient-to-b from-[#ffe55c] to-[#f48c06] text-slate-950 font-black text-sm active:scale-95 transition"
            >
              Continue Endless Run
            </button>
            <button
              type="button"
              onClick={() => handleRestartGame(true)}
              className="w-full py-2 rounded-full bg-white/15 text-white font-bold text-xs active:scale-95 transition"
            >
              New Game
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* NO SPACE / GAME OVER MODAL (3x3 RESCUE vs RESTART)                */}
      {/* ================================================================= */}
      {isGameOver && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-[26px] bg-gradient-to-b from-[#200a73] to-[#0c023a] border-2 border-[#a855f7] p-5 shadow-2xl text-center animate-badge-pop">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-[#b537ff] to-[#6200c7] flex items-center justify-center shadow-lg mb-3 border border-[#f0c7ff]/60">
              <Sparkles className="w-7 h-7 text-white" />
            </div>

            <h2 className="text-2xl font-black tracking-tight text-white">
              {isUrdu ? 'مزید جگہ باقی نہیں!' : 'NO SPACE LEFT!'}
            </h2>
            <p className="text-xs text-purple-200 mt-1">
              {isUrdu
                ? 'اپنا اسکور بچانے کے لیے 3×3 جگہ صاف کریں یا نیا گیم شروع کریں'
                : 'Clear a 3×3 space to keep your score or start a fresh run.'}
            </p>

            <div className="grid grid-cols-2 gap-2.5 my-4">
              <div className="rounded-2xl bg-[#0a0233] border border-[#7c3aed]/45 p-3">
                <div className="text-[10px] uppercase font-bold text-purple-300">Current Score</div>
                <div className="text-2xl font-black tabular-nums text-white mt-0.5">
                  {gameState.score.toLocaleString()}
                </div>
              </div>
              <div className="rounded-2xl bg-[#0a0233] border border-[#fde047]/45 p-3">
                <div className="text-[10px] uppercase font-bold text-[#fde047]">Best Score</div>
                <div className="text-2xl font-black tabular-nums text-[#fde047] mt-0.5">
                  {Math.max(gameState.bestScore, gameState.score).toLocaleString()}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleWatchAdForExtraSpace}
              disabled={adLoading || rescueRemaining <= 0}
              className={`w-full rounded-full py-3 px-4 font-black text-sm shadow-lg flex items-center justify-center gap-2 transition active:scale-95 ${
                rescueRemaining > 0
                  ? 'bg-gradient-to-b from-[#ffe55c] via-[#ffb703] to-[#f48c06] text-slate-950 border border-[#fff7c2]'
                  : 'bg-white/10 text-white/45 cursor-not-allowed'
              }`}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {adLoading
                  ? 'Loading Rewarded Ad...'
                  : 'WATCH AD & GET EXTRA SPACE'}
              </span>
            </button>
            <div className="text-[11px] text-purple-200/80 mt-1.5 font-semibold">
              3×3 Rescues remaining: {rescueRemaining}/{adSettings.maxRescueAdsPerGame}
            </div>

            <button
              type="button"
              onClick={() => handleRestartGame(true)}
              className="w-full mt-3 rounded-full py-3 px-4 bg-gradient-to-b from-[#b537ff] to-[#6200c7] border border-[#f0c7ff]/70 text-white font-black text-sm flex items-center justify-center gap-2 active:scale-95 transition"
            >
              <RotateCcw className="w-4 h-4" />
              <span>PLAY AGAIN</span>
            </button>

            {adSettings.bannerEnabled && (
              <div className="mt-3.5 rounded-xl bg-[#08012b] border border-white/10 px-3 py-1.5 text-[10px] text-purple-200/75 flex items-center justify-between">
                <span className="font-bold uppercase tracking-wider">AdMob Slot</span>
                <span>
                  {nativeBridgeReady ? (usingTestIds ? 'Test Ready' : 'Live Ready') : 'Android App Only'}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* GAME OPTIONS, AUDIO, PAUSE & ADMOB SETTINGS SHEET (+ Button)      */}
      {/* ================================================================= */}
      {showOptionsMenu && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md max-h-[86vh] flex flex-col rounded-[26px] bg-gradient-to-b from-[#1e0a6e] to-[#0c0238] border-2 border-[#a855f7] shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/15 flex items-center justify-between">
              <h3 className="font-black text-base text-white">Block Blast Menu</h3>
              <button
                type="button"
                onClick={() => {
                  setShowOptionsMenu(false);
                  setLegalDoc(null);
                  setConfirmResetProgress(false);
                }}
                aria-label="Close Menu"
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {/* Quick Pause & Restart */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowOptionsMenu(false);
                    setIsPaused(true);
                  }}
                  className="rounded-2xl py-2.5 px-3 bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-black flex items-center justify-center gap-1.5"
                >
                  <Pause className="w-4 h-4 text-[#fde047]" />
                  Pause Game
                </button>
                <button
                  type="button"
                  onClick={() => handleRestartGame(false)}
                  className="rounded-2xl py-2.5 px-3 bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-black flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4 text-[#c084fc]" />
                  Restart Run
                </button>
              </div>

              {/* Audio & Haptics */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setGameState((p) => ({
                      ...p,
                      settings: { ...p.settings, soundEnabled: !p.settings.soundEnabled },
                    }))
                  }
                  className={`rounded-2xl p-2.5 border flex flex-col items-center gap-1 text-[11px] font-bold ${
                    gameState.settings.soundEnabled
                      ? 'bg-[#7c3aed]/35 border-[#a78bfa] text-white'
                      : 'bg-white/5 border-white/15 text-white/60'
                  }`}
                >
                  {gameState.settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  <span>Sound {gameState.settings.soundEnabled ? 'ON' : 'OFF'}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setGameState((p) => ({
                      ...p,
                      settings: { ...p.settings, musicEnabled: !p.settings.musicEnabled },
                    }))
                  }
                  className={`rounded-2xl p-2.5 border flex flex-col items-center gap-1 text-[11px] font-bold ${
                    gameState.settings.musicEnabled
                      ? 'bg-[#7c3aed]/35 border-[#a78bfa] text-white'
                      : 'bg-white/5 border-white/15 text-white/60'
                  }`}
                >
                  <Music className="w-4 h-4" />
                  <span>Music {gameState.settings.musicEnabled ? 'ON' : 'OFF'}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setGameState((p) => ({
                      ...p,
                      settings: { ...p.settings, vibrationEnabled: !p.settings.vibrationEnabled },
                    }))
                  }
                  className={`rounded-2xl p-2.5 border flex flex-col items-center gap-1 text-[11px] font-bold ${
                    gameState.settings.vibrationEnabled
                      ? 'bg-[#7c3aed]/35 border-[#a78bfa] text-white'
                      : 'bg-white/5 border-white/15 text-white/60'
                  }`}
                >
                  <Smartphone className="w-4 h-4" />
                  <span>Haptic {gameState.settings.vibrationEnabled ? 'ON' : 'OFF'}</span>
                </button>
              </div>

              {/* In-Game Refresh Pack (Non-cash Rewarded Ad Perk) */}
              <div className="rounded-2xl bg-[#0b0338] border border-[#7c3aed]/50 p-3 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-black text-white flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-[#fde047]" />
                    Tray Refreshes: {gameState.refreshesRemaining}/3
                  </div>
                  <div className="text-[11px] text-purple-200 mt-0.5">
                    Recharge Refreshes via optional AdMob perk (in-game only)
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleWatchAdForRefreshCharge}
                  disabled={adLoading}
                  className="shrink-0 px-3 py-1.5 rounded-full bg-gradient-to-b from-[#ffe55c] to-[#f48c06] text-slate-950 text-xs font-black active:scale-95 transition"
                >
                  {adLoading ? 'Loading...' : 'Recharge'}
                </button>
              </div>

              {/* AdMob Controls */}
              <div className="rounded-2xl bg-[#0b0338] border border-white/15 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs font-black text-purple-200">
                  <span>AdMob Controls</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-white/10">
                    {nativeBridgeReady ? (usingTestIds ? 'Test Mode' : 'Live SDK') : 'Web Preview'}
                  </span>
                </div>
                {(
                  [
                    { key: 'rewardedEnabled', label: 'Rewarded Video Ads (3×3 Rescue)' },
                    { key: 'interstitialEnabled', label: 'Interstitial Ads (Between Games)' },
                    { key: 'bannerEnabled', label: 'Menu Banner Slot' },
                  ] as const
                ).map((item) => (
                  <label key={item.key} className="flex items-center justify-between text-xs text-white/90 cursor-pointer">
                    <span>{item.label}</span>
                    <input
                      type="checkbox"
                      checked={adSettings[item.key]}
                      onChange={(e) => setAdSettings(saveBlockBlastAdSettings({ [item.key]: e.target.checked }))}
                      className="w-4 h-4 accent-[#a855f7]"
                    />
                  </label>
                ))}
              </div>

              {/* Backup & Legal */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const backup = restorePreAdGameBackup(userUid);
                    if (!backup) {
                      showToast('No backup snapshot found yet.', 'info');
                      return;
                    }
                    setGameState(backup);
                    setIsGameOver(!hasAnyValidMove(backup.board, backup.tray));
                    setShowOptionsMenu(false);
                    showToast('Snapshot restored!', 'success');
                  }}
                  className="rounded-xl py-2 px-2 bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-bold flex items-center justify-center gap-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                  Restore
                </button>
                <button
                  type="button"
                  onClick={() => setLegalDoc(legalDoc === 'privacy' ? null : 'privacy')}
                  className="rounded-xl py-2 px-2 bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-bold flex items-center justify-center gap-1"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-purple-300" />
                  Privacy
                </button>
                <button
                  type="button"
                  onClick={() => setLegalDoc(legalDoc === 'terms' ? null : 'terms')}
                  className="rounded-xl py-2 px-2 bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-bold flex items-center justify-center gap-1"
                >
                  <FileText className="w-3.5 h-3.5 text-purple-300" />
                  Terms
                </button>
              </div>

              {legalDoc && (
                <div className="rounded-xl bg-[#08012b] border border-white/15 p-3 text-[11px] text-purple-100 leading-relaxed">
                  {legalDoc === 'privacy'
                    ? 'Block Blast saves your board and high scores locally on your device. Google AdMob ads are served only after required UMP consent checks on Android.'
                    : 'In-game refreshes, boosters, and 3×3 board rescues are virtual puzzle gameplay perks and never mint wallet cash or unauthorized JoyPoints.'}
                </div>
              )}

              {!confirmResetProgress ? (
                <button
                  type="button"
                  onClick={() => setConfirmResetProgress(true)}
                  className="w-full rounded-xl py-2 px-3 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200 text-xs font-black"
                >
                  Reset Block Blast Progress
                </button>
              ) : (
                <div className="rounded-xl bg-rose-950/80 border border-rose-400/60 p-3 space-y-2 text-center">
                  <div className="text-xs font-bold text-rose-100">Reset saved board &amp; best score?</div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmResetProgress(false)}
                      className="py-1.5 rounded-lg bg-white/15 text-xs font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleResetAllProgress}
                      className="py-1.5 rounded-lg bg-rose-500 text-white text-xs font-black"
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

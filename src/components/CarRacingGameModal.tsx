/**
 * ============================================================================
 * JOYEARN CAR RACING — EXACT VISUAL REPLICA & PLAYABLE GAME MODAL
 * ============================================================================
 * Preserves 100% of the reference visual layout, cars, HUD, speedometer,
 * steering wheel, brake/accelerator pedals, Nitro button, and leaderboard while
 * delivering full animated 60 FPS playable gameplay & Level-0 progression.
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircle2,
  ChevronRight,
  Flag,
  Lock,
  Play,
  RotateCcw,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  CAR_RACING_LEVELS,
  CarRaceState,
  createInitialCarRaceState,
  RaceControlInput,
  stepCarRaceState,
} from '../services/carRacingEngine';
import {
  CarRacingProgress,
  loadCarRacingProgress,
  recordCarRacingFinish,
  saveCarRacingProgress,
  syncCarRacingProgressFromCloud,
} from '../services/carRacingStorage';
import { renderCoastalRaceFrame } from '../racing/coastalCanvasRenderer';

interface CarRacingGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  userUid?: string | null;
  reducedMotion?: boolean;
}

const REFERENCE_ART_SRC = '/assets/aistudio/JoyEarn_Coastal_Nitro_Race_dc42beef.png';

function formatRaceTime(ms: number): string {
  const safe = Math.max(0, Math.floor(ms));
  const mins = Math.floor(safe / 60000);
  const secs = Math.floor((safe % 60000) / 1000);
  const tenths = Math.floor((safe % 1000) / 100);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

/** Multi-segment rainbow arc speedometer matching the exact reference gauge */
const ArcSpeedometer: React.FC<{ speedKmh: number; compact?: boolean }> = ({
  speedKmh,
  compact = false,
}) => {
  const clamped = Math.max(0, Math.min(300, speedKmh));
  const pct = clamped / 300;
  // Gauge spans from -132 deg (bottom-left cyan) to +132 deg (bottom-right red)
  const startAngle = -132;
  const endAngle = 132;
  const needleAngle = startAngle + pct * (endAngle - startAngle);

  const segments = [
    { from: -132, to: -88, color: '#06b6d4' },
    { from: -86, to: -34, color: '#4ade80' },
    { from: -32, to: 22, color: '#facc15' },
    { from: 24, to: 78, color: '#fb923c' },
    { from: 80, to: 132, color: '#ef4444' },
  ];

  const polarToXY = (deg: number, r: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return {
      x: 70 + r * Math.cos(rad),
      y: 70 + r * Math.sin(rad),
    };
  };

  const arcPath = (a1: number, a2: number, r: number) => {
    const p1 = polarToXY(a1, r);
    const p2 = polarToXY(a2, r);
    const largeArc = a2 - a1 > 180 ? 1 : 0;
    return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  };

  const ticks = Array.from({ length: 13 }, (_, idx) => {
    const a = startAngle + (idx / 12) * (endAngle - startAngle);
    const outer = polarToXY(a, 51);
    const inner = polarToXY(a, idx % 3 === 0 ? 44 : 47);
    return { x1: inner.x, y1: inner.y, x2: outer.x, y2: outer.y, major: idx % 3 === 0 };
  });

  const needleTip = polarToXY(needleAngle, 48);

  return (
    <div
      className={`relative select-none pointer-events-none ${
        compact ? 'w-[104px] h-[94px]' : 'w-[104px] h-[94px] sm:w-[136px] sm:h-[120px]'
      }`}
    >
      <svg viewBox="0 0 140 124" className="w-full h-full drop-shadow-[0_4px_12px_rgba(0,0,0,0.65)]">
        {/* Semi-transparent dark radial backing */}
        <path
          d="M 18 106 A 56 56 0 1 1 122 106 Z"
          fill="rgba(12, 16, 36, 0.72)"
        />
        {/* Outer colored rainbow segments */}
        {segments.map((seg, i) => (
          <path
            key={i}
            d={arcPath(seg.from, seg.to, 57)}
            fill="none"
            stroke={seg.color}
            strokeWidth="8.5"
            strokeLinecap="butt"
          />
        ))}
        {/* Inner tick ring */}
        {ticks.map((t, idx) => (
          <line
            key={idx}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke="#f8fafc"
            strokeWidth={t.major ? 1.8 : 1}
            strokeOpacity={t.major ? 0.92 : 0.65}
          />
        ))}
        {/* Live Animated Speedometer Needle Indicator */}
        <line
          x1="70"
          y1="70"
          x2={needleTip.x}
          y2={needleTip.y}
          stroke="#ef4444"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeOpacity="0.88"
        />
        <circle cx={needleTip.x} cy={needleTip.y} r="3" fill="#ffffff" />
      </svg>

      {/* Center KM/H + Big Tabular Readout */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-3">
        <span
          className={`font-black italic tracking-wider text-slate-200 leading-none ${
            compact ? 'text-[9px]' : 'text-[9px] sm:text-[11px]'
          }`}
        >
          KM/H
        </span>
        <span
          className={`font-black italic text-white leading-none tabular-nums tracking-tight drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] ${
            compact ? 'text-[26px]' : 'text-[26px] sm:text-[36px]'
          }`}
          data-testid="speedometer-value"
        >
          {Math.round(clamped)}
        </span>
      </div>
    </div>
  );
};

export const CarRacingGameModal: React.FC<CarRacingGameModalProps> = ({
  isOpen,
  onClose,
  userUid = null,
  reducedMotion = false,
}) => {
  const [progress, setProgress] = useState<CarRacingProgress>(() => loadCarRacingProgress(userUid));
  const [activeLevel, setActiveLevel] = useState<number>(() => loadCarRacingProgress(userUid).currentLevel);
  const [raceState, setRaceState] = useState<CarRaceState>(() =>
    createInitialCarRaceState(loadCarRacingProgress(userUid).currentLevel)
  );
  const [wheelVisualDeg, setWheelVisualDeg] = useState(0);
  const [showLevelSelect, setShowLevelSelect] = useState(false);
  const [pressedControls, setPressedControls] = useState({
    accelerate: false,
    brake: false,
    nitro: false,
  });
  const [isCompactViewport, setIsCompactViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 || window.innerHeight < 500 : false
  );
  const [finishSummary, setFinishSummary] = useState<{
    passed: boolean;
    position: number;
    timeMs: number;
    stars: number;
    unlockedNextLevel: number | null;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const raceStateRef = useRef<CarRaceState>(raceState);
  const inputRef = useRef<RaceControlInput>({
    steer: 0,
    accelerate: false,
    brake: false,
    nitro: false,
  });
  const keySteerRef = useRef<number>(0);
  const wheelSteerRef = useRef<number>(0);
  const wheelDraggingRef = useRef<{ active: boolean; centerX: number; pointerId: number | null }>({
    active: false,
    centerX: 0,
    pointerId: null,
  });
  const audioCtxRef = useRef<AudioContext | null>(null);
  const finishHandledRef = useRef(false);

  const clearAllHeldControls = useCallback(() => {
    inputRef.current = { steer: 0, accelerate: false, brake: false, nitro: false };
    keySteerRef.current = 0;
    wheelSteerRef.current = 0;
    wheelDraggingRef.current = { active: false, centerX: 0, pointerId: null };
    setWheelVisualDeg(0);
    setPressedControls({ accelerate: false, brake: false, nitro: false });
  }, []);

  // Close WebAudio cleanly when modal unmounts
  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  // Lock background document scrolling while fullscreen racing modal is open
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Sync compact landscape/portrait sizing cleanly on resize or orientation change
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    const updateViewportMode = () => {
      setIsCompactViewport(window.innerWidth < 640 || window.innerHeight < 500);
    };
    updateViewportMode();
    window.addEventListener('resize', updateViewportMode);
    window.addEventListener('orientationchange', updateViewportMode);
    return () => {
      window.removeEventListener('resize', updateViewportMode);
      window.removeEventListener('orientationchange', updateViewportMode);
    };
  }, [isOpen]);

  // Sync authenticated user progress strictly on mount / uid change
  useEffect(() => {
    if (!isOpen) {
      clearAllHeldControls();
      return;
    }
    const loaded = loadCarRacingProgress(userUid);
    setProgress(loaded);
    setActiveLevel(loaded.currentLevel);
    const fresh = createInitialCarRaceState(loaded.currentLevel);
    raceStateRef.current = fresh;
    setRaceState(fresh);
    setFinishSummary(null);
    finishHandledRef.current = false;

    if (userUid && userUid !== 'local') {
      void syncCarRacingProgressFromCloud(userUid).then((merged) => {
        setProgress(merged);
      });
    }
  }, [clearAllHeldControls, isOpen, userUid]);

  const playSoundTone = useCallback(
    (freq: number, duration = 0.08, type: OscillatorType = 'triangle', gainVal = 0.04) => {
      if (!progress.soundEnabled || typeof window === 'undefined') return;
      try {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return;
        if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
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
    [progress.soundEnabled]
  );

  const startLevelRace = useCallback((levelIdx: number) => {
    const safeLevel = Math.max(0, Math.min(CAR_RACING_LEVELS.length - 1, levelIdx));
    const fresh = createInitialCarRaceState(safeLevel);
    raceStateRef.current = fresh;
    inputRef.current = { steer: 0, accelerate: false, brake: false, nitro: false };
    keySteerRef.current = 0;
    wheelSteerRef.current = 0;
    finishHandledRef.current = false;
    setWheelVisualDeg(0);
    setPressedControls({ accelerate: false, brake: false, nitro: false });
    setFinishSummary(null);
    setShowLevelSelect(false);
    setActiveLevel(safeLevel);
    setRaceState(fresh);

    setProgress((prev) => saveCarRacingProgress(userUid, { ...prev, currentLevel: safeLevel }));
  }, [userUid]);

  const togglePause = useCallback(() => {
    setRaceState((prev) => {
      if (prev.status === 'finished') return prev;
      const nextStatus = prev.status === 'paused' ? 'racing' : 'paused';
      const updated = { ...prev, status: nextStatus } as CarRaceState;
      raceStateRef.current = updated;
      return updated;
    });
    setShowLevelSelect(false);
  }, []);

  // Keyboard support (Arrow keys / WASD / Shift / Space / Escape)
  useEffect(() => {
    if (!isOpen) return;
    const keysDown = new Set<string>();

    const recomputeKeys = () => {
      const left = keysDown.has('ArrowLeft') || keysDown.has('KeyA');
      const right = keysDown.has('ArrowRight') || keysDown.has('KeyD');
      keySteerRef.current = left && !right ? -1 : right && !left ? 1 : 0;

      const accel = keysDown.has('ArrowUp') || keysDown.has('KeyW');
      const brk = keysDown.has('ArrowDown') || keysDown.has('KeyS');
      const nit = keysDown.has('ShiftLeft') || keysDown.has('ShiftRight') || keysDown.has('Space') || keysDown.has('KeyN');

      inputRef.current.accelerate = accel;
      inputRef.current.brake = brk;
      inputRef.current.nitro = nit;
      inputRef.current.steer =
        Math.abs(wheelSteerRef.current) > 0.02 ? wheelSteerRef.current : keySteerRef.current;

      setPressedControls({ accelerate: accel, brake: brk, nitro: nit });
      setWheelVisualDeg(inputRef.current.steer * 46);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        togglePause();
        return;
      }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      keysDown.add(e.code);
      recomputeKeys();
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysDown.delete(e.code);
      recomputeKeys();
    };

    const onWindowBlur = () => {
      keysDown.clear();
      clearAllHeldControls();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
    };
  }, [clearAllHeldControls, isOpen, togglePause]);

  const drawCanvasSnapshot = useCallback((stateToDraw: CarRaceState) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);
    const cssW = rect.width || (typeof window !== 'undefined' ? window.innerWidth : 1280) || 1280;
    const cssH = rect.height || (typeof window !== 'undefined' ? window.innerHeight : 720) || 720;
    const targetW = Math.max(320, Math.round(cssW * dpr));
    const targetH = Math.max(240, Math.round(cssH * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext('2d', { alpha: false }) || canvas.getContext('2d');
    if (ctx) {
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderCoastalRaceFrame(ctx, cssW, cssH, stateToDraw, inputRef.current);
      ctx.restore();
    }
  }, []);

  // Draw on resize / orientation / paused / finished state changes without continuous wasted draws
  useEffect(() => {
    if (!isOpen) return;
    if (raceState.status !== 'racing') {
      clearAllHeldControls();
    }
    drawCanvasSnapshot(raceStateRef.current);

    const handleViewportResize = () => {
      drawCanvasSnapshot(raceStateRef.current);
    };
    window.addEventListener('resize', handleViewportResize);
    window.addEventListener('orientationchange', handleViewportResize);
    return () => {
      window.removeEventListener('resize', handleViewportResize);
      window.removeEventListener('orientationchange', handleViewportResize);
    };
  }, [activeLevel, clearAllHeldControls, drawCanvasSnapshot, isOpen, raceState.status]);

  // 60 FPS Main Animation & Physics Loop — ONLY runs while active & page visible
  useEffect(() => {
    if (!isOpen || raceState.status !== 'racing') return;

    let rafId = 0;
    let disposed = false;
    let lastTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
    let lastHudSync = 0;

    const frame = (now: number) => {
      if (disposed || (typeof document !== 'undefined' && document.hidden)) {
        rafId = 0;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const activeSteer =
        Math.abs(wheelSteerRef.current) > 0.02 ? wheelSteerRef.current : keySteerRef.current;
      inputRef.current.steer = activeSteer;

      let current = raceStateRef.current;
      if (current.status === 'racing') {
        current = stepCarRaceState(current, inputRef.current, reducedMotion ? dt * 0.85 : dt);
        raceStateRef.current = current;
      }

      drawCanvasSnapshot(current);

      // Handle race finish transition cleanly once
      if (current.status === 'finished' && !finishHandledRef.current) {
        finishHandledRef.current = true;
        const result = recordCarRacingFinish(userUid, {
          level: current.levelConfig.level,
          position: current.finishPosition,
          maxQualifyingPosition: current.levelConfig.targetPosition,
          timeMs: current.finishTimeMs,
        });
        setProgress(result.progress);
        setFinishSummary({
          passed: result.passed,
          position: current.finishPosition,
          timeMs: current.finishTimeMs,
          stars: result.stars,
          unlockedNextLevel: result.unlockedNextLevel,
        });
        setRaceState(current);
        playSoundTone(result.passed ? 784 : 260, 0.28, 'triangle', 0.06);
        rafId = 0;
        return;
      }

      if (now - lastHudSync >= 55) {
        lastHudSync = now;
        setRaceState(current);
      }

      rafId = requestAnimationFrame(frame);
    };

    const handleVisibilityChange = () => {
      if (typeof document === 'undefined') return;
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        clearAllHeldControls();
      } else if (!disposed && raceStateRef.current.status === 'racing' && rafId === 0) {
        lastTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
        rafId = requestAnimationFrame(frame);
      }
    };

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
      if (!document.hidden) {
        rafId = requestAnimationFrame(frame);
      }
    } else {
      rafId = requestAnimationFrame(frame);
    }

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
    };
  }, [clearAllHeldControls, drawCanvasSnapshot, isOpen, playSoundTone, raceState.status, reducedMotion, userUid]);

  // Interactive Steering Wheel Pointer Handlers (supports simultaneous multi-touch!)
  const handleWheelPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    e.currentTarget.setPointerCapture(e.pointerId);
    wheelDraggingRef.current = { active: true, centerX, pointerId: e.pointerId };
    const rel = Math.max(-1, Math.min(1, (e.clientX - centerX) / (rect.width * 0.42)));
    wheelSteerRef.current = rel;
    setWheelVisualDeg(rel * 48);
  };

  const handleWheelPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!wheelDraggingRef.current.active || wheelDraggingRef.current.pointerId !== e.pointerId) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const rel = Math.max(
      -1,
      Math.min(1, (e.clientX - wheelDraggingRef.current.centerX) / (rect.width * 0.42))
    );
    wheelSteerRef.current = rel;
    setWheelVisualDeg(rel * 48);
  };

  const handleWheelPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (wheelDraggingRef.current.pointerId === e.pointerId) {
      wheelDraggingRef.current.active = false;
      wheelDraggingRef.current.pointerId = null;
      wheelSteerRef.current = 0;
      setWheelVisualDeg(keySteerRef.current * 46);
    }
  };

  const setControlHold = (control: 'accelerate' | 'brake' | 'nitro', active: boolean) => {
    inputRef.current[control] = active;
    setPressedControls((prev) => ({ ...prev, [control]: active }));
    if (active && control === 'nitro' && raceStateRef.current.player.nitroFuel > 2) {
      playSoundTone(640, 0.14, 'sawtooth', 0.035);
    }
  };

  const nitroPct = useMemo(
    () => Math.max(0, Math.min(100, Math.round(raceState.player.nitroFuel))),
    [raceState.player.nitroFuel]
  );

  if (!isOpen) return null;

  const modalContent = (
    <div
      className="fixed inset-0 w-screen h-[100dvh] min-h-screen z-[9999] bg-[#0c1028] overflow-hidden select-none touch-none"
      role="dialog"
      aria-modal="true"
      aria-label="JoyEarn Car Racing"
      data-testid="joyearn-car-racing-modal"
    >
      {/* Hidden preload / structural reference anchor */}
      <img src={REFERENCE_ART_SRC} alt="" aria-hidden="true" className="hidden" />

      {/* FULL-SCREEN ANIMATED PSEUDO-3D COASTAL RACE CANVAS */}
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        data-testid="car-racing-canvas"
      />

      {/* =================================================================== */}
      {/* EXACT REFERENCE HUD OVERLAY — NO EXTRA CLUTTER ON RACE SCREEN       */}
      {/* =================================================================== */}

      {/* TOP-LEFT: Pause Button + POS/LAP Panel + 6-Row Live Leaderboard */}
      <div
        className={`pointer-events-none absolute z-20 flex flex-col ${
          isCompactViewport
            ? 'top-[max(env(safe-area-inset-top),8px)] left-[max(env(safe-area-inset-left),10px)] gap-1.5'
            : 'top-[max(env(safe-area-inset-top),10px)] left-[max(env(safe-area-inset-left),10px)] sm:top-4 sm:left-4 gap-2 sm:gap-3'
        }`}
      >
        <div className={`flex items-start ${isCompactViewport ? 'gap-2' : 'gap-2 sm:gap-2.5'}`}>
          {/* Pause Button (||) */}
          <button
            type="button"
            onClick={togglePause}
            aria-label="Pause Race"
            data-testid="racing-pause-btn"
            className={`pointer-events-auto rounded-xl bg-[#272f49]/85 border border-white/25 shadow-[0_4px_14px_rgba(0,0,0,0.45)] flex items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer ${
              isCompactViewport ? 'w-10 h-10' : 'w-11 h-11 sm:w-14 sm:h-14'
            }`}
          >
            <span className={`rounded-sm bg-white block ${isCompactViewport ? 'w-1.5 h-4' : 'w-1.5 sm:w-2 h-5 sm:h-6'}`} />
            <span className={`rounded-sm bg-white block ${isCompactViewport ? 'w-1.5 h-4' : 'w-1.5 sm:w-2 h-5 sm:h-6'}`} />
          </button>

          {/* POS. X/6 & LAP X/Y Skewed HUD Card */}
          <div className="flex flex-col gap-0.5 sm:gap-1 pt-0.5">
            <div className="flex items-center justify-between gap-3 sm:gap-4 px-2.5 sm:px-3.5 py-0.5 sm:py-1 -skew-x-12 bg-gradient-to-r from-[#131932]/85 via-[#1b2242]/75 to-transparent rounded-sm shadow-md">
              <span className={`skew-x-12 font-black italic text-white/95 tracking-wide ${isCompactViewport ? 'text-[11px]' : 'text-[11px] sm:text-sm'}`}>
                POS.
              </span>
              <span
                className={`skew-x-12 font-black italic leading-none tabular-nums ${isCompactViewport ? 'text-base' : 'text-base sm:text-xl'}`}
                data-testid="racing-pos-readout"
              >
                <span className="text-[#c084fc] drop-shadow-[0_0_8px_rgba(168,85,247,0.9)]">
                  {raceState.position}
                </span>
                <span className="text-white">/6</span>
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 sm:gap-4 px-2.5 sm:px-3.5 py-0.5 sm:py-1 -skew-x-12 bg-gradient-to-r from-[#131932]/85 via-[#1b2242]/75 to-transparent rounded-sm shadow-md">
              <span className={`skew-x-12 font-black italic text-white/95 tracking-wide ${isCompactViewport ? 'text-[11px]' : 'text-[11px] sm:text-sm'}`}>
                LAP
              </span>
              <span
                className={`skew-x-12 font-black italic text-white leading-none tabular-nums ${isCompactViewport ? 'text-base' : 'text-base sm:text-xl'}`}
                data-testid="racing-lap-readout"
              >
                {raceState.currentLap}/{raceState.levelConfig.laps}
              </span>
            </div>
          </div>
        </div>

        {/* 6-Row Live Leaderboard (TurboMax, SpeedRider, You, RacerPro, NitroKing, FastLane) */}
        <div
          className={`flex flex-col gap-[2px] ${isCompactViewport ? 'w-[140px] max-[360px]:w-[128px]' : 'w-[152px] max-[360px]:w-[132px] sm:w-[205px]'}`}
          data-testid="racing-leaderboard"
        >
          {raceState.leaderboard.map((entry) => (
            <div
              key={entry.id}
              className={`flex items-center px-2 py-[2px] -skew-x-12 transition-colors duration-150 ${
                isCompactViewport ? 'gap-2' : 'gap-2 sm:gap-3 sm:px-2.5 sm:py-[3px]'
              } ${
                entry.isPlayer
                  ? 'bg-gradient-to-r from-[#7e22ce] via-[#9333ea] to-[#a855f7]/60 shadow-[0_2px_10px_rgba(147,51,234,0.65)]'
                  : 'bg-gradient-to-r from-[#0d1224]/75 via-[#131a30]/55 to-transparent'
              }`}
            >
              <span className={`skew-x-12 w-3.5 font-black italic text-white text-center tabular-nums ${isCompactViewport ? 'text-[11px]' : 'text-[11px] sm:text-sm'}`}>
                {entry.rank}
              </span>
              <span
                className={`skew-x-12 italic truncate ${isCompactViewport ? 'text-[11px]' : 'text-[11px] sm:text-[13px]'} ${
                  entry.isPlayer ? 'font-black text-white' : 'font-semibold text-white/90'
                }`}
              >
                {entry.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* TOP-RIGHT: Rainbow Arc Speedometer + Nitro +20 / Drift +50 Status Strips */}
      <div
        className={`pointer-events-none absolute z-20 flex flex-col items-end ${
          isCompactViewport
            ? 'top-[max(env(safe-area-inset-top),6px)] right-[max(env(safe-area-inset-right),10px)] gap-1.5'
            : 'top-[max(env(safe-area-inset-top),8px)] right-[max(env(safe-area-inset-right),10px)] sm:top-3 sm:right-4 gap-3 sm:gap-5'
        }`}
      >
        <ArcSpeedometer speedKmh={raceState.player.speedKmh} compact={isCompactViewport} />

        <div className="flex flex-col items-end gap-1">
          {/* Nitro +20 Status Banner */}
          <div
            className={`flex items-center justify-end gap-2 px-2.5 min-[360px]:px-3 py-1 bg-gradient-to-l from-[#0b1024]/85 via-[#131a36]/75 to-transparent transition-opacity duration-200 ${
              isCompactViewport ? 'min-w-[116px] min-[360px]:min-w-[128px]' : 'min-w-[112px] min-[360px]:min-w-[136px] sm:px-4 sm:py-1.5 sm:min-w-[178px]'
            } ${
              raceState.player.isNitroActive || raceState.nitroFlashSec > 0 ? 'opacity-100' : 'opacity-85'
            }`}
          >
            <svg viewBox="0 0 24 24" className={`${isCompactViewport ? 'w-3.5 h-3.5' : 'w-4 h-4 sm:w-5 sm:h-5'} text-[#38bdf8] drop-shadow-[0_0_6px_rgba(56,189,248,0.95)]`} fill="currentColor">
              <path d="M13 2L4 14h6l-1 8 10-12h-6l0-8z" />
            </svg>
            <span className={`font-black italic text-[#facc15] tracking-tight drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] ${isCompactViewport ? 'text-xs' : 'text-xs min-[360px]:text-sm sm:text-lg'}`}>
              Nitro +{raceState.lastNitroGain}
            </span>
          </div>

          {/* Drift +50 Status Banner */}
          <div
            className={`flex items-center justify-end gap-2 px-2.5 min-[360px]:px-3 py-1 bg-gradient-to-l from-[#0b1024]/85 via-[#131a36]/75 to-transparent transition-opacity duration-200 ${
              isCompactViewport ? 'min-w-[116px] min-[360px]:min-w-[128px]' : 'min-w-[112px] min-[360px]:min-w-[136px] sm:px-4 sm:py-1.5 sm:min-w-[178px]'
            } ${
              raceState.player.isDrifting || raceState.driftFlashSec > 0 ? 'opacity-100' : 'opacity-85'
            }`}
          >
            <svg viewBox="0 0 32 20" className={`${isCompactViewport ? 'w-4 h-3' : 'w-5 h-3.5 sm:w-6 sm:h-4'} text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]`} fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M2 15 Q7 12 11 13" strokeLinecap="round" />
              <path d="M1 18 Q8 16 13 16" strokeLinecap="round" />
              <path d="M9 12 L13 7 L22 7 L27 11 L29 14 L10 14 Z" />
              <circle cx="13.5" cy="14.5" r="2.2" fill="currentColor" />
              <circle cx="25" cy="14.5" r="2.2" fill="currentColor" />
            </svg>
            <span className={`font-black italic text-white tracking-tight drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] ${isCompactViewport ? 'text-xs' : 'text-sm sm:text-lg'}`}>
              Drift +{raceState.lastDriftGain}
            </span>
          </div>
        </div>
      </div>

      {/* BOTTOM-LEFT: Interactive 3-Spoke Brushed Silver Steering Wheel */}
      <div
        onPointerDown={handleWheelPointerDown}
        onPointerMove={handleWheelPointerMove}
        onPointerUp={handleWheelPointerEnd}
        onPointerCancel={handleWheelPointerEnd}
        role="slider"
        aria-label="Steering Wheel"
        aria-valuemin={-100}
        aria-valuemax={100}
        aria-valuenow={Math.round(wheelVisualDeg)}
        data-testid="racing-steering-wheel"
        className={`absolute z-20 rounded-full touch-none cursor-grab active:cursor-grabbing flex items-center justify-center ${
          isCompactViewport
            ? 'bottom-[max(env(safe-area-inset-bottom),10px)] left-[max(env(safe-area-inset-left),12px)] w-[88px] h-[88px]'
            : 'bottom-[max(env(safe-area-inset-bottom),12px)] left-[max(env(safe-area-inset-left),12px)] sm:bottom-5 sm:left-5 w-[92px] h-[92px] sm:w-[138px] sm:h-[138px]'
        }`}
      >
        <svg
          viewBox="0 0 120 120"
          className="w-full h-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.65)] transition-transform duration-75"
          style={{ transform: `rotate(${wheelVisualDeg}deg)` }}
        >
          <defs>
            <linearGradient id="wheelMetalRim" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f1f5f9" />
              <stop offset="45%" stopColor="#94a3b8" />
              <stop offset="75%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <linearGradient id="wheelSpoke" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
          </defs>
          {/* Outer Rim */}
          <circle
            cx="60"
            cy="60"
            r="50"
            fill="none"
            stroke="url(#wheelMetalRim)"
            strokeWidth="12"
          />
          <circle cx="60" cy="60" r="56" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1" />
          <circle cx="60" cy="60" r="44" fill="none" stroke="rgba(15,23,42,0.45)" strokeWidth="1.2" />
          {/* 3 Sculpted Metallic Spokes */}
          <path d="M16 48 L48 54 L46 66 L14 62 Z" fill="url(#wheelSpoke)" stroke="#334155" strokeWidth="1" />
          <path d="M104 48 L72 54 L74 66 L106 62 Z" fill="url(#wheelSpoke)" stroke="#334155" strokeWidth="1" />
          <path d="M51 70 L69 70 L66 106 L54 106 Z" fill="url(#wheelSpoke)" stroke="#334155" strokeWidth="1" />
          {/* Center Hub */}
          <circle cx="60" cy="60" r="16" fill="url(#wheelMetalRim)" stroke="#334155" strokeWidth="1.5" />
          <circle cx="60" cy="60" r="9.5" fill="none" stroke="#475569" strokeWidth="1.4" />
        </svg>
      </div>

      {/* BOTTOM-RIGHT: Glowing Cyan Nitro Button + Metallic Brake & Accelerator Pedals */}
      <div
        className={`absolute z-20 flex flex-col items-end ${
          isCompactViewport
            ? 'bottom-[max(env(safe-area-inset-bottom),10px)] right-[max(env(safe-area-inset-right),12px)] gap-1.5'
            : 'bottom-[max(env(safe-area-inset-bottom),12px)] right-[max(env(safe-area-inset-right),12px)] sm:bottom-5 sm:right-5 gap-2 sm:gap-3'
        }`}
      >
        {/* Nitro Bottle Circular Button */}
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            setControlHold('nitro', true);
          }}
          onPointerUp={() => setControlHold('nitro', false)}
          onPointerLeave={() => setControlHold('nitro', false)}
          onPointerCancel={() => setControlHold('nitro', false)}
          aria-label="Activate Nitro"
          data-testid="racing-nitro-btn"
          className={`relative rounded-full flex items-center justify-center touch-none cursor-pointer transition-transform duration-100 ${
            isCompactViewport ? 'mr-1 w-[58px] h-[58px]' : 'mr-1 sm:mr-2 w-[62px] h-[62px] sm:w-[82px] sm:h-[82px]'
          } ${
            pressedControls.nitro || raceState.player.isNitroActive ? 'scale-92' : 'scale-100'
          }`}
        >
          <svg viewBox="0 0 88 88" className="w-full h-full drop-shadow-[0_0_16px_rgba(56,189,248,0.72)]">
            <circle cx="44" cy="44" r="39" fill="rgba(14, 116, 144, 0.42)" stroke="rgba(56, 189, 248, 0.55)" strokeWidth="2.5" />
            {/* Live Nitro Fuel Arc */}
            <circle
              cx="44"
              cy="44"
              r="39"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${(nitroPct / 100) * 245} 245`}
              transform="rotate(-90 44 44)"
            />
            {/* Tilted Glowing Nitro Bottle */}
            <g transform="translate(44, 44) rotate(28)">
              <rect x="-10" y="-12" width="20" height="30" rx="6" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1.5" />
              <rect x="-4.5" y="-19" width="9" height="7" rx="2" fill="#bae6fd" />
              <rect x="-6.5" y="-22" width="13" height="3.5" rx="1.5" fill="#ffffff" />
              <path d="M1 -4 L-4 4 H1 L-1 12 L5 3 H0 Z" fill="#0284c7" />
            </g>
          </svg>
        </button>

        {/* Brake & Accelerator Metallic Pedals */}
        <div className={`flex items-end ${isCompactViewport ? 'gap-2.5' : 'gap-3 sm:gap-5'}`}>
          {/* Brake Pedal */}
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              setControlHold('brake', true);
            }}
            onPointerUp={() => setControlHold('brake', false)}
            onPointerLeave={() => setControlHold('brake', false)}
            onPointerCancel={() => setControlHold('brake', false)}
            aria-label="Brake"
            data-testid="racing-brake-btn"
            className={`touch-none cursor-pointer transition-transform duration-75 ${
              isCompactViewport ? 'w-[54px] h-[50px]' : 'w-[58px] h-[54px] sm:w-[78px] sm:h-[70px]'
            } ${
              pressedControls.brake ? 'scale-90 translate-y-1' : 'scale-100'
            }`}
          >
            <svg viewBox="0 0 84 74" className="w-full h-full drop-shadow-[0_6px_10px_rgba(0,0,0,0.75)]">
              <defs>
                <linearGradient id="pedalSteelBrake" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#e2e8f0" />
                  <stop offset="55%" stopColor="#94a3b8" />
                  <stop offset="100%" stopColor="#475569" />
                </linearGradient>
              </defs>
              <path
                d="M8 8 Q8 4 14 4 H70 Q76 4 76 8 L69 63 Q68 69 61 69 H23 Q16 69 15 63 Z"
                fill="url(#pedalSteelBrake)"
                stroke="#f8fafc"
                strokeWidth="1.5"
              />
              {/* 3 horizontal grip slots */}
              <rect x="20" y="13" width="44" height="6" rx="3" fill="#1e293b" />
              <rect x="21" y="25" width="42" height="6" rx="3" fill="#1e293b" />
              <rect x="22" y="37" width="40" height="6" rx="3" fill="#1e293b" />
              {/* 2 lower rivets */}
              <circle cx="31" cy="54" r="4" fill="#334155" stroke="#cbd5e1" strokeWidth="1" />
              <circle cx="53" cy="54" r="4" fill="#334155" stroke="#cbd5e1" strokeWidth="1" />
            </svg>
          </button>

          {/* Accelerator Pedal */}
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              setControlHold('accelerate', true);
            }}
            onPointerUp={() => setControlHold('accelerate', false)}
            onPointerLeave={() => setControlHold('accelerate', false)}
            onPointerCancel={() => setControlHold('accelerate', false)}
            aria-label="Accelerator"
            data-testid="racing-accel-btn"
            className={`touch-none cursor-pointer transition-transform duration-75 ${
              isCompactViewport ? 'w-[46px] h-[80px]' : 'w-[50px] h-[86px] sm:w-[68px] sm:h-[112px]'
            } ${
              pressedControls.accelerate ? 'scale-92 translate-y-1' : 'scale-100'
            }`}
          >
            <svg viewBox="0 0 74 120" className="w-full h-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.75)]">
              <defs>
                <linearGradient id="pedalSteelGas" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#f1f5f9" />
                  <stop offset="50%" stopColor="#94a3b8" />
                  <stop offset="100%" stopColor="#475569" />
                </linearGradient>
              </defs>
              <path
                d="M18 10 Q19 5 26 5 H61 Q68 5 67 12 L57 109 Q56 115 48 115 H14 Q7 115 8 108 Z"
                fill="url(#pedalSteelGas)"
                stroke="#f8fafc"
                strokeWidth="1.5"
              />
              {/* 6 horizontal grip slots */}
              {[18, 33, 48, 63, 78, 93].map((slotY, idx) => (
                <rect
                  key={idx}
                  x={22 - idx * 1.4}
                  y={slotY}
                  width="34"
                  height="6"
                  rx="3"
                  fill="#1e293b"
                />
              ))}
            </svg>
          </button>
        </div>
      </div>

      {/* =================================================================== */}
      {/* PAUSE & LEVEL-0 PROGRESS OVERLAY (Hidden during active racing!)     */}
      {/* =================================================================== */}
      {raceState.status === 'paused' && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
          data-testid="racing-pause-overlay"
        >
          <div className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl bg-[#111735] border border-white/15 shadow-2xl p-5 text-white space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-amber-300">
                  Level {raceState.levelConfig.level} · {raceState.levelConfig.name}
                </p>
                <h2 className="text-xl font-black tracking-tight">Race Paused</h2>
              </div>
              <button
                type="button"
                onClick={togglePause}
                aria-label="Close Pause Menu"
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-300 border-y border-white/10 py-2.5">
              <span>Completed Levels: <strong className="text-white tabular-nums">{progress.completedLevels.length}</strong> / {CAR_RACING_LEVELS.length}</span>
              <span>Unlocked Level: <strong className="text-cyan-300 tabular-nums">{progress.highestUnlockedLevel}</strong></span>
            </div>

            {showLevelSelect ? (
              <div className="space-y-3">
                <div className="grid grid-cols-5 gap-2">
                  {CAR_RACING_LEVELS.map((cfg) => {
                    const unlocked = cfg.level <= progress.highestUnlockedLevel;
                    const completed = progress.completedLevels.includes(cfg.level);
                    const isCurrent = cfg.level === activeLevel;
                    return (
                      <button
                        key={cfg.level}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => startLevelRace(cfg.level)}
                        data-testid={`racing-level-btn-${cfg.level}`}
                        className={`h-12 rounded-xl border flex flex-col items-center justify-center text-xs font-black transition-transform active:scale-95 ${
                          !unlocked
                            ? 'bg-slate-900/60 border-white/10 text-slate-500 cursor-not-allowed'
                            : isCurrent
                            ? 'bg-purple-600 border-purple-300 text-white'
                            : completed
                            ? 'bg-emerald-600/30 border-emerald-400/50 text-emerald-200'
                            : 'bg-white/10 border-white/20 text-white hover:bg-white/15'
                        }`}
                      >
                        {unlocked ? (
                          <>
                            <span className="tabular-nums">Lv.{cfg.level}</span>
                            {completed && <CheckCircle2 className="w-3 h-3 text-emerald-300" />}
                          </>
                        ) : (
                          <Lock className="w-3.5 h-3.5" />
                        )}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setShowLevelSelect(false)}
                  className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-bold"
                >
                  Back
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={togglePause}
                  data-testid="racing-resume-btn"
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 font-black text-sm flex items-center justify-center gap-2 active:scale-98"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Resume Race
                </button>
                <button
                  type="button"
                  onClick={() => startLevelRace(activeLevel)}
                  data-testid="racing-restart-btn"
                  className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 font-bold text-sm flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Restart Level {activeLevel}
                </button>
                <button
                  type="button"
                  onClick={() => setShowLevelSelect(true)}
                  data-testid="racing-levels-menu-btn"
                  className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 font-bold text-sm flex items-center justify-center gap-2"
                >
                  <Trophy className="w-4 h-4 text-amber-300" />
                  Levels (0 – 9)
                </button>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setProgress((prev) =>
                        saveCarRacingProgress(userUid, {
                          ...prev,
                          soundEnabled: !prev.soundEnabled,
                        })
                      )
                    }
                    className="py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    {progress.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                    {progress.soundEnabled ? 'Sound On' : 'Muted'}
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    data-testid="racing-exit-btn"
                    className="py-2.5 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-bold"
                  >
                    Exit to Games
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* RACE FINISH RESULTS OVERLAY (Genuine Pass / Fail & Level Unlock)    */}
      {/* =================================================================== */}
      {raceState.status === 'finished' && finishSummary && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4"
          data-testid="racing-finish-overlay"
        >
          <div className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl bg-[#111735] border border-white/20 shadow-2xl p-5 text-white space-y-4 text-center">
            <div className="flex justify-center">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${finishSummary.passed ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-300' : 'bg-amber-500/20 border border-amber-400/50 text-amber-300'}`}>
                {finishSummary.passed ? <Trophy className="w-7 h-7" /> : <Flag className="w-7 h-7" />}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-amber-300">
                Level {raceState.levelConfig.level} · {raceState.levelConfig.name}
              </p>
              <h2 className="text-2xl font-black mt-0.5">
                {finishSummary.passed ? 'Level Completed!' : 'Try Again'}
              </h2>
              <p className="text-xs text-slate-300 mt-1">
                {finishSummary.unlockedNextLevel !== null
                  ? `Level ${finishSummary.unlockedNextLevel} is now unlocked and saved.`
                  : finishSummary.passed
                  ? 'Qualified on the coastal podium.'
                  : `Finish Top ${raceState.levelConfig.targetPosition} to unlock the next level.`}
              </p>
            </div>

            {/* Stars */}
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`w-7 h-7 ${s <= finishSummary.stars ? 'text-amber-300 fill-amber-300' : 'text-slate-600'}`}
                />
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 text-left bg-white/5 border border-white/10 rounded-xl p-3">
              <div>
                <p className="text-[11px] text-slate-400">Position</p>
                <p className="text-lg font-black tabular-nums">{finishSummary.position} / 6</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Race Time</p>
                <p className="text-lg font-black tabular-nums">{formatRaceTime(finishSummary.timeMs)}</p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {finishSummary.passed && activeLevel + 1 <= progress.highestUnlockedLevel && activeLevel + 1 < CAR_RACING_LEVELS.length && (
                <button
                  type="button"
                  onClick={() => startLevelRace(activeLevel + 1)}
                  data-testid="racing-next-level-btn"
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-sm flex items-center justify-center gap-1.5"
                >
                  Race Level {activeLevel + 1}
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => startLevelRace(activeLevel)}
                data-testid="racing-play-again-btn"
                className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-sm flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Play Level {activeLevel} Again
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 font-bold text-sm"
              >
                Back to JoyEarn Games
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};

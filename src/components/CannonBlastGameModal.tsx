import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  Play,
  RotateCcw,
  ShoppingBag,
  Settings,
  Pause,
  Volume2,
  VolumeX,
  Music,
  Smartphone,
  Coins,
  Star,
  Crosshair,
  Shield,
  Zap,
  Flame,
  Trophy,
  X,
  Lock,
  Grid,
} from 'lucide-react';
import {
  ARENA_HEIGHT,
  ARENA_WIDTH,
  BlockKind,
  CANNON_X,
  CANNON_Y,
  TOTAL_CANNON_LEVELS,
} from '../services/cannonLevels';
import {
  BALL_RADIUS,
  CannonPhysicsWorld,
  CannonWorldStats,
  FIXED_DT_MS,
  MAX_AIM_ANGLE_DEG,
  MIN_AIM_ANGLE_DEG,
  aimCannonTowardPoint,
  computeTrajectoryPreview,
  createCannonWorld,
  grantExtraCannonBalls,
  setCannonAimAngle,
  shootCannonBall,
  stepCannonWorld,
} from '../services/cannonPhysicsEngine';
import {
  CannonSaveData,
  CannonSkinId,
  createFreshCannonSave,
  loadCannonSave,
  saveCannonData,
} from '../services/cannonStorage';
import {
  isCannonNativeAdMobAvailable,
  maybeShowCannonInterstitial,
  showCannonRewardedAd,
} from '../services/cannonAdService';

import type { VerifiedRewardedAdCallbackPayload } from './AdMobRewardedModal';
import type { GameProgressEvent } from '../services/gameTasksService';

interface CannonBlastGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  userUid?: string;
  userEmail?: string | null;
  onVerifiedRewardedAd?: (verified: VerifiedRewardedAdCallbackPayload) => void;
  onGameProgressEvent?: (event: GameProgressEvent) => void;
}

type CannonScreen = 'menu' | 'levels' | 'playing';

function createCannonAudio() {
  let ctx: AudioContext | null = null;
  let musicTimer: number | null = null;

  const ensureCtx = () => {
    if (typeof window === 'undefined') return null;
    if (!ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) ctx = new Ctx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  };

  const playTone = (freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.08, delay = 0) => {
    const c = ensureCtx();
    if (!c) return;
    try {
      const t = c.currentTime + delay;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    } catch {}
  };

  return {
    playFire: () => {
      playTone(150, 0.14, 'sawtooth', 0.12);
      playTone(90, 0.18, 'triangle', 0.14, 0.02);
    },
    playHit: () => playTone(220, 0.06, 'triangle', 0.05),
    playBreak: (isBoom: boolean) => {
      if (isBoom) {
        playTone(110, 0.25, 'sawtooth', 0.14);
        playTone(75, 0.3, 'triangle', 0.14, 0.05);
      } else {
        playTone(420, 0.09, 'triangle', 0.08);
        playTone(580, 0.11, 'sine', 0.07, 0.03);
      }
    },
    playWin: () => {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, 0.2, 'triangle', 0.1, i * 0.08));
    },
    playGameOver: () => {
      playTone(300, 0.16, 'triangle', 0.09, 0);
      playTone(210, 0.24, 'sawtooth', 0.08, 0.14);
    },
    startMusic: () => {
      if (musicTimer !== null || typeof window === 'undefined') return;
      const notes = [220, 261.63, 329.63, 293.66];
      let i = 0;
      musicTimer = window.setInterval(() => {
        playTone(notes[i % notes.length], 0.5, 'sine', 0.025);
        i++;
      }, 900);
    },
    stopMusic: () => {
      if (musicTimer !== null && typeof window !== 'undefined') {
        window.clearInterval(musicTimer);
        musicTimer = null;
      }
    },
  };
}

/**
 * Draws a 3D-extruded isometric block centered around (0,0) rotated cleanly to the Matter.js body angle.
 */
function draw3DExtrudedBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  angle: number,
  kind: BlockKind,
  hp: number,
  maxHp: number,
  hitFlash: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  const hw = w / 2;
  const hh = h / 2;
  const depthX = 5;
  const depthY = -5;

  let frontTop = '#38BDF8';
  let frontBottom = '#0284C7';
  let topFace = '#BAE6FD';
  let sideFace = '#0369A1';
  let borderCol = '#0C4A6E';

  if (kind === 'armored_blue') {
    frontTop = '#3B82F6';
    frontBottom = '#1D4ED8';
    topFace = '#93C5FD';
    sideFace = '#1E3A8A';
    borderCol = '#0F172A';
  } else if (kind === 'stone_pillar' || kind === 'stone_beam') {
    frontTop = '#CBD5E1';
    frontBottom = '#64748B';
    topFace = '#F1F5F9';
    sideFace = '#475569';
    borderCol = '#1E293B';
  } else if (kind === 'explosive_barrel') {
    frontTop = '#FB7185';
    frontBottom = '#E11D48';
    topFace = '#FDE047';
    sideFace = '#9F1239';
    borderCol = '#4C0519';
  } else if (kind === 'coin_crate') {
    frontTop = '#FDE047';
    frontBottom = '#CA8A04';
    topFace = '#FEF9C3';
    sideFace = '#854D0E';
    borderCol = '#422006';
  }

  if (hitFlash > 0) {
    frontTop = '#FFFFFF';
    frontBottom = '#E2E8F0';
  }

  // Right 3D Depth Face
  ctx.beginPath();
  ctx.moveTo(hw, -hh);
  ctx.lineTo(hw + depthX, -hh + depthY);
  ctx.lineTo(hw + depthX, hh + depthY);
  ctx.lineTo(hw, hh);
  ctx.closePath();
  ctx.fillStyle = sideFace;
  ctx.fill();
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Top 3D Depth Face
  ctx.beginPath();
  ctx.moveTo(-hw, -hh);
  ctx.lineTo(-hw + depthX, -hh + depthY);
  ctx.lineTo(hw + depthX, -hh + depthY);
  ctx.lineTo(hw, -hh);
  ctx.closePath();
  ctx.fillStyle = topFace;
  ctx.fill();
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Front Shaded Face
  const grad = ctx.createLinearGradient(0, -hh, 0, hh);
  grad.addColorStop(0, frontTop);
  grad.addColorStop(1, frontBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(-hw, -hh, w, h);
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 1.8;
  ctx.strokeRect(-hw, -hh, w, h);

  // Specular Gloss Highlight
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(-hw + 3, -hh + 3, Math.max(4, w - 6), Math.min(7, h * 0.25));

  // Detail Marks
  if (kind === 'explosive_barrel') {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TNT', 0, 1);
  } else if (kind === 'coin_crate') {
    ctx.fillStyle = '#713F12';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', 0, 1);
  } else if (kind === 'armored_blue' && hp < maxHp) {
    // Realistic damage crack lines on armored blue blocks
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.4, -hh * 0.4);
    ctx.lineTo(0, 0);
    ctx.lineTo(hw * 0.45, hh * 0.25);
    ctx.moveTo(0, 0);
    ctx.lineTo(-hw * 0.25, hh * 0.5);
    ctx.stroke();
  }

  ctx.restore();
}

function renderCannonArenaCanvas(
  ctx: CanvasRenderingContext2D,
  world: CannonPhysicsWorld,
  skin: CannonSkinId
): void {
  const { levelDef } = world;

  // 1. Sky Gradient Background
  const skyGrad = ctx.createLinearGradient(0, 0, 0, ARENA_HEIGHT);
  skyGrad.addColorStop(0, levelDef.themeColorTop);
  skyGrad.addColorStop(0.76, levelDef.themeColorBottom);
  skyGrad.addColorStop(1, '#070E28');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);

  // Subtle radial arena spotlight behind tower
  const glow = ctx.createRadialGradient(200, 270, 20, 200, 270, 210);
  glow.addColorStop(0, 'rgba(186, 230, 253, 0.22)');
  glow.addColorStop(1, 'rgba(186, 230, 253, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);

  // Abyss Zone indicator line
  ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
  ctx.fillRect(0, 475, ARENA_WIDTH, ARENA_HEIGHT - 475);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 475);
  ctx.lineTo(ARENA_WIDTH, 475);
  ctx.stroke();

  // 2. Render 3D-extruded Static Platforms
  levelDef.platforms.forEach((p) => {
    const px = p.x - p.w / 2;
    const py = p.y - p.h / 2;
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(px + p.w, py);
    ctx.lineTo(px + p.w + 8, py - 6);
    ctx.lineTo(px + p.w + 8, py + p.h - 6);
    ctx.lineTo(px + p.w, py + p.h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#94A3B8';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + 8, py - 6);
    ctx.lineTo(px + p.w + 8, py - 6);
    ctx.lineTo(px + p.w, py);
    ctx.closePath();
    ctx.fill();

    const pGrad = ctx.createLinearGradient(0, py, 0, py + p.h);
    pGrad.addColorStop(0, '#64748B');
    pGrad.addColorStop(1, '#1E293B');
    ctx.fillStyle = pGrad;
    ctx.fillRect(px, py, p.w, p.h);
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2;
    ctx.strokeRect(px, py, p.w, p.h);
  });

  // 3. Render Dotted Predicted Ballistic Aiming Arc
  if (world.status === 'playing') {
    const arcPts = computeTrajectoryPreview(world, 14);
    arcPts.forEach((pt, idx) => {
      const alpha = Math.max(0.15, 0.9 - idx * 0.055);
      const r = Math.max(2, 4.4 - idx * 0.16);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(253, 224, 71, ${alpha})`;
      ctx.fill();
    });
  }

  // 4. Render Live Matter.js Physics Blocks
  for (const blk of world.blocks) {
    if (blk.destroyed) continue;
    draw3DExtrudedBlock(
      ctx,
      blk.body.position.x,
      blk.body.position.y,
      blk.w,
      blk.h,
      blk.body.angle,
      blk.kind,
      blk.hp,
      blk.maxHp,
      blk.hitFlashTicks
    );
  }

  // 5. Render 3D Glossy Cannonballs
  for (const ball of world.balls) {
    const { x, y } = ball.body.position;
    const ballGrad = ctx.createRadialGradient(x - 4, y - 4, 2, x, y, BALL_RADIUS);
    if (skin === 'royal_gold') {
      ballGrad.addColorStop(0, '#FEF08A');
      ballGrad.addColorStop(0.45, '#F59E0B');
      ballGrad.addColorStop(1, '#78350F');
    } else if (skin === 'cyber_cyan') {
      ballGrad.addColorStop(0, '#CFFAFE');
      ballGrad.addColorStop(0.45, '#06B6D4');
      ballGrad.addColorStop(1, '#0F172A');
    } else {
      ballGrad.addColorStop(0, '#FECDD3');
      ballGrad.addColorStop(0.45, '#E11D48');
      ballGrad.addColorStop(1, '#1E1B4B');
    }

    ctx.beginPath();
    ctx.arc(x, y, BALL_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = ballGrad;
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // 6. Render 3D-Shaded Cannon Barrel + Recoil + Carriage
  const angleRad = (world.aimAngleDeg * Math.PI) / 180;
  const recoilOffset = world.recoilTicks * 1.1;

  ctx.save();
  ctx.translate(CANNON_X, CANNON_Y);
  ctx.rotate(angleRad);
  ctx.translate(0, recoilOffset);

  const barrelGrad = ctx.createLinearGradient(-16, 0, 16, 0);
  if (skin === 'royal_gold') {
    barrelGrad.addColorStop(0, '#334155');
    barrelGrad.addColorStop(0.35, '#94A3B8');
    barrelGrad.addColorStop(0.7, '#475569');
    barrelGrad.addColorStop(1, '#0F172A');
  } else if (skin === 'cyber_cyan') {
    barrelGrad.addColorStop(0, '#0E7490');
    barrelGrad.addColorStop(0.4, '#67E8F9');
    barrelGrad.addColorStop(1, '#164E63');
  } else {
    barrelGrad.addColorStop(0, '#9F1239');
    barrelGrad.addColorStop(0.4, '#FB7185');
    barrelGrad.addColorStop(1, '#4C0519');
  }

  // Barrel cylinder
  ctx.beginPath();
  ctx.roundRect(-14, -44, 28, 52, 10);
  ctx.fillStyle = barrelGrad;
  ctx.fill();
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Muzzle Ring
  ctx.beginPath();
  ctx.roundRect(-17, -48, 34, 10, 4);
  ctx.fillStyle = skin === 'royal_gold' ? '#FACC15' : skin === 'cyber_cyan' ? '#22D3EE' : '#F43F5E';
  ctx.fill();
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Cannon Base Wheels & Carriage (fixed at bottom)
  ctx.fillStyle = '#78350F';
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(CANNON_X - 20, CANNON_Y + 12, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(CANNON_X + 20, CANNON_Y + 12, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(CANNON_X - 22, CANNON_Y - 6, 44, 22, 8);
  ctx.fillStyle = '#B45309';
  ctx.fill();
  ctx.stroke();

  // 7. Particles & Callouts
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;

  for (const c of world.callouts) {
    ctx.globalAlpha = Math.min(1, c.life / 18);
    ctx.font = '900 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 3;
    ctx.strokeText(c.text, c.x, c.y);
    ctx.fillStyle = c.color;
    ctx.fillText(c.text, c.x, c.y);
  }
  ctx.globalAlpha = 1;
}

export const CannonBlastGameModal: React.FC<CannonBlastGameModalProps> = ({
  isOpen,
  onClose,
  userUid,
  userEmail,
  onVerifiedRewardedAd,
  onGameProgressEvent,
}) => {
  const [saveData, setSaveData] = useState<CannonSaveData>(() => loadCannonSave(userUid));
  const [screen, setScreen] = useState<CannonScreen>('menu');
  const [stats, setStats] = useState<CannonWorldStats | null>(null);
  const [aimDegDisplay, setAimDegDisplay] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showStore, setShowStore] = useState(false);
  const [adBusy, setAdBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const worldRef = useRef<CannonPhysicsWorld | null>(null);
  const audioRef = useRef<ReturnType<typeof createCannonAudio> | null>(null);
  const draggingAimRef = useRef(false);
  const handledEndStateRef = useRef<string | null>(null);
  const onGameProgressEventRef = useRef(onGameProgressEvent);
  onGameProgressEventRef.current = onGameProgressEvent;

  // Load saved progress whenever opened
  useEffect(() => {
    if (!isOpen) return;
    const loaded = loadCannonSave(userUid);
    setSaveData(loaded);
    setScreen('menu');
    setIsPaused(false);
    setShowSettings(false);
    setShowStore(false);
  }, [isOpen, userUid]);

  // Persist saveData changes immediately
  useEffect(() => {
    if (!isOpen) return;
    saveCannonData(userUid, saveData);
  }, [saveData, isOpen, userUid]);

  // Audio / Music setup
  useEffect(() => {
    if (!audioRef.current) audioRef.current = createCannonAudio();
    if (isOpen && saveData.settings.musicEnabled && !isPaused) {
      audioRef.current.startMusic();
    } else {
      audioRef.current.stopMusic();
    }
    return () => audioRef.current?.stopMusic();
  }, [isOpen, saveData.settings.musicEnabled, isPaused]);

  // Android Back Button (`popstate`) support
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    window.history.pushState({ cannonGameOpen: true }, '');
    const handlePop = () => {
      if (showSettings) {
        setShowSettings(false);
        return;
      }
      if (showStore) {
        setShowStore(false);
        return;
      }
      if (screen === 'playing' && !isPaused && stats?.status === 'playing') {
        setIsPaused(true);
        return;
      }
      if (screen !== 'menu') {
        setScreen('menu');
        return;
      }
      onClose();
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, [isOpen, showSettings, showStore, screen, isPaused, stats?.status, onClose]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const vibrate = useCallback(
    (pattern: number | number[]) => {
      if (!saveData.settings.vibrationEnabled) return;
      try {
        navigator.vibrate?.(pattern);
      } catch {}
    },
    [saveData.settings.vibrationEnabled]
  );

  const startLevel = useCallback(
    (levelNum: number) => {
      const clamped = Math.max(1, Math.min(TOTAL_CANNON_LEVELS, levelNum));
      handledEndStateRef.current = null;
      const world = createCannonWorld(clamped, {
        bonusStartingBalls: saveData.upgrades.extraBallsTier * 2,
        powerMultiplier: 1 + saveData.upgrades.powerTier * 0.25,
        onBlockDestroyed: (kind) => {
          if (saveData.settings.soundEnabled) {
            audioRef.current?.playBreak(kind === 'explosive_barrel');
          }
          if (kind === 'explosive_barrel') vibrate([30, 20, 40]);
        },
        onBallBounce: () => {
          if (saveData.settings.soundEnabled) audioRef.current?.playHit();
        },
      });
      worldRef.current = world;
      setAimDegDisplay(0);
      setIsPaused(false);
      setSaveData((prev) => ({ ...prev, currentPlayLevel: clamped }));
      setStats({
        levelNumber: world.levelDef.levelNumber,
        title: world.levelDef.title,
        ballsRemaining: world.ballsRemaining,
        activeBallsCount: 0,
        targetsTotal: world.targetsTotal,
        targetsRemaining: world.targetsTotal,
        score: 0,
        bonusCoinsCollected: 0,
        status: 'playing',
        recoilTicks: 0,
      });
      setScreen('playing');
    },
    [saveData.upgrades.extraBallsTier, saveData.upgrades.powerTier, saveData.settings.soundEnabled, vibrate]
  );

  // Main 60fps Matter.js physics & canvas render loop
  useEffect(() => {
    if (!isOpen || screen !== 'playing') return;

    let animId = 0;
    let lastTime = performance.now();
    let accumulator = 0;

    const tick = (now: number) => {
      const world = worldRef.current;
      const canvas = canvasRef.current;
      if (!world || !canvas) {
        animId = requestAnimationFrame(tick);
        return;
      }

      if (!isPaused) {
        const frameDelta = Math.min(48, now - lastTime);
        accumulator += frameDelta;
        let latestStats: CannonWorldStats | null = null;
        while (accumulator >= FIXED_DT_MS) {
          latestStats = stepCannonWorld(world, FIXED_DT_MS);
          accumulator -= FIXED_DT_MS;
        }
        if (latestStats) {
          setStats((prev) => {
            if (
              prev &&
              prev.ballsRemaining === latestStats!.ballsRemaining &&
              prev.targetsRemaining === latestStats!.targetsRemaining &&
              prev.score === latestStats!.score &&
              prev.status === latestStats!.status &&
              prev.activeBallsCount === latestStats!.activeBallsCount
            ) {
              return prev;
            }
            return latestStats!;
          });

          // Handle Win / Loss state transitions exactly once
          const stateKey = `${latestStats.levelNumber}_${latestStats.status}`;
          if (latestStats.status === 'won' && handledEndStateRef.current !== stateKey) {
            handledEndStateRef.current = stateKey;
            if (saveData.settings.soundEnabled) audioRef.current?.playWin();
            vibrate([25, 30, 50]);

            const usedBalls = world.levelDef.startingBalls - latestStats.ballsRemaining;
            const stars = usedBalls <= 6 ? 3 : usedBalls <= 12 ? 2 : 1;
            const earnedCoins = world.levelDef.coinReward + latestStats.bonusCoinsCollected + (stars === 3 ? 15 : 0);
            // Level wins award in-game coins/stars only (never cash-convertible eligible points)

            setSaveData((prev) => ({
              ...prev,
              highestUnlockedLevel: Math.min(
                TOTAL_CANNON_LEVELS,
                Math.max(prev.highestUnlockedLevel, latestStats!.levelNumber + 1)
              ),
              coins: prev.coins + earnedCoins,
              totalScore: prev.totalScore + latestStats!.score,
              levelStars: {
                ...prev.levelStars,
                [latestStats!.levelNumber]: Math.max(prev.levelStars[latestStats!.levelNumber] || 0, stars),
              },
            }));
            onGameProgressEventRef.current?.({
              gameId: 'cannon_blast',
              type: 'level_win',
              levelNumber: latestStats.levelNumber,
              stars,
              score: latestStats.score,
            });
          } else if (latestStats.status === 'lost_out_of_balls' && handledEndStateRef.current !== stateKey) {
            handledEndStateRef.current = stateKey;
            if (saveData.settings.soundEnabled) audioRef.current?.playGameOver();
            vibrate([50, 40]);
          }
        }
      }
      lastTime = now;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        renderCannonArenaCanvas(ctx, world, saveData.upgrades.selectedSkin);
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [isOpen, screen, isPaused, saveData.upgrades.selectedSkin, saveData.settings.soundEnabled, vibrate]);

  const handleShoot = () => {
    const world = worldRef.current;
    if (!world || isPaused || world.status !== 'playing') return;
    const fired = shootCannonBall(world);
    if (fired) {
      if (saveData.settings.soundEnabled) audioRef.current?.playFire();
      vibrate(22);
      setStats((prev) =>
        prev
          ? { ...prev, ballsRemaining: world.ballsRemaining, activeBallsCount: world.balls.length }
          : prev
      );
    }
  };

  const updateAimFromClientPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    const world = worldRef.current;
    if (!canvas || !world || isPaused) return;
    const rect = canvas.getBoundingClientRect();
    const arenaX = ((clientX - rect.left) / rect.width) * ARENA_WIDTH;
    const arenaY = ((clientY - rect.top) / rect.height) * ARENA_HEIGHT;
    aimCannonTowardPoint(world, arenaX, arenaY);
    setAimDegDisplay(Math.round(world.aimAngleDeg));
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isPaused || stats?.status !== 'playing') return;
    e.preventDefault();
    draggingAimRef.current = true;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    updateAimFromClientPoint(e.clientX, e.clientY);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingAimRef.current) return;
    e.preventDefault();
    updateAimFromClientPoint(e.clientX, e.clientY);
  };

  const handleCanvasPointerUp = () => {
    draggingAimRef.current = false;
  };

  const handleNextLevel = async () => {
    if (!stats) return;
    await maybeShowCannonInterstitial(stats.levelNumber, userEmail);
    const next = Math.min(TOTAL_CANNON_LEVELS, stats.levelNumber + 1);
    startLevel(next);
  };

  const handleWatchRewardedAd = async (placement: 'extra_balls' | 'bonus_coins') => {
    if (adBusy) return;
    setAdBusy(true);
    const res = await showCannonRewardedAd({
      placement,
      adNonce: `cannon_${placement}_${Date.now()}`,
      uid: userUid,
      saveSnapshot: saveData,
    });
    setAdBusy(false);

    if (res.status !== 'reward_earned') {
      setToast(res.message);
      return;
    }

    if (res.sdkVerified && res.txId && onVerifiedRewardedAd) {
      onVerifiedRewardedAd({
        txId: res.txId,
        format: 'rewarded',
        placement: `cannon_${placement}`,
        sdkVerified: true,
        adStatus: 'reward_earned',
      });
    }

    if (placement === 'extra_balls' && worldRef.current) {
      grantExtraCannonBalls(worldRef.current, 5);
      handledEndStateRef.current = null;
      setStats((prev) =>
        prev
          ? {
              ...prev,
              ballsRemaining: worldRef.current!.ballsRemaining,
              status: 'playing',
            }
          : prev
      );
      setToast('+5 Extra Cannonballs added! Keep blasting!');
    } else if (placement === 'bonus_coins') {
      setSaveData((prev) => ({ ...prev, coins: prev.coins + 40 }));
      setToast('+40 Coins added to your Cannon Store balance!');
    }
  };

  if (!isOpen) return null;

  const nativeAdsReady = isCannonNativeAdMobAvailable();
  const totalStars = Object.values(saveData.levelStars).reduce((a, b) => a + b, 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-gradient-to-b from-[#0F172A] via-[#1E3A8A] to-[#0B1120] text-white flex flex-col overflow-hidden select-none"
      style={{ touchAction: 'manipulation' }}
    >
      {/* Toast Feedback */}
      {toast && (
        <div className="fixed top-14 inset-x-0 z-[80] flex justify-center px-4 pointer-events-none">
          <div className="max-w-sm bg-slate-900/95 border border-sky-300/50 text-sky-100 text-xs font-bold px-4 py-2.5 rounded-2xl shadow-2xl text-center">
            {toast}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 1. MAIN MENU SCREEN                                                 */}
      {/* =================================================================== */}
      {screen === 'menu' && (
        <div className="flex-1 flex flex-col max-w-md w-full mx-auto p-4 overflow-y-auto justify-between">
          {/* Top Bar */}
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={onClose}
              className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-black active:scale-95 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>BACK</span>
            </button>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 bg-amber-400/20 border border-amber-300/40 px-3 py-1.5 rounded-2xl text-xs font-black text-amber-300 tabular-nums">
                <Coins className="w-4 h-4" />
                <span>{saveData.coins}</span>
              </div>
              <button
                onClick={() => setShowSettings(true)}
                aria-label="SETTINGS"
                className="w-9 h-9 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center active:scale-95"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Center Hero */}
          <div className="my-auto py-4 text-center space-y-5">
            <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br from-sky-400 via-blue-600 to-indigo-800 border-2 border-sky-200/70 shadow-[0_0_35px_rgba(56,189,248,0.45)] flex items-center justify-center">
              <Crosshair className="w-12 h-12 text-amber-300" />
            </div>

            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-sky-300">
                Real Physics Destruction · {TOTAL_CANNON_LEVELS} Levels
              </div>
              <h1 className="text-3xl font-black tracking-tight mt-1">
                CANNON BLAST <span className="text-sky-300">3D</span>
              </h1>
              <p className="text-xs text-slate-300 mt-1.5 max-w-xs mx-auto">
                Aim your cannon, launch real physics cannonballs, smash blue fortresses, trigger TNT barrels &amp; watch towers collapse!
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center bg-white/10 border border-white/15 rounded-2xl p-3">
              <div>
                <div className="text-[10px] text-sky-200 uppercase font-bold">Level</div>
                <div className="text-lg font-black tabular-nums">{saveData.highestUnlockedLevel}</div>
              </div>
              <div>
                <div className="text-[10px] text-amber-200 uppercase font-bold">Stars</div>
                <div className="text-lg font-black tabular-nums text-amber-300">{totalStars}</div>
              </div>
              <div>
                <div className="text-[10px] text-emerald-200 uppercase font-bold">Score</div>
                <div className="text-lg font-black tabular-nums text-emerald-300">{saveData.totalScore.toLocaleString()}</div>
              </div>
            </div>

            {/* Working Menu Buttons */}
            <div className="space-y-2.5">
              <button
                onClick={() => startLevel(saveData.highestUnlockedLevel)}
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-slate-950 font-black text-base shadow-[0_6px_25px_rgba(251,191,36,0.4)] hover:brightness-105 active:scale-95 transition flex items-center justify-center gap-2"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>PLAY NOW (LEVEL {saveData.highestUnlockedLevel})</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => setScreen('levels')}
                  className="py-3 px-4 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/20 font-black text-xs flex items-center justify-center gap-2 active:scale-95 transition"
                >
                  <Grid className="w-4 h-4 text-sky-300" />
                  <span>LEVELS (1–{TOTAL_CANNON_LEVELS})</span>
                </button>

                <button
                  onClick={() => setShowStore(true)}
                  className="py-3 px-4 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/20 font-black text-xs flex items-center justify-center gap-2 active:scale-95 transition"
                >
                  <ShoppingBag className="w-4 h-4 text-amber-300" />
                  <span>OPEN STORE</span>
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-black/30 border border-white/10 px-3 py-2 text-[11px] text-slate-300 flex items-center justify-between">
            <span>Physics Engine: Matter.js Rigid-Body</span>
            <span className="text-sky-300 font-bold">{nativeAdsReady ? 'AdMob Ready' : 'Android WebView Safe'}</span>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 2. 105-LEVEL SELECTOR                                               */}
      {/* =================================================================== */}
      {screen === 'levels' && (
        <div className="flex-1 flex flex-col max-w-md w-full mx-auto overflow-hidden">
          <div className="px-4 py-3 bg-slate-950/60 border-b border-white/15 flex items-center justify-between">
            <button
              onClick={() => setScreen('menu')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 text-xs font-black"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>BACK</span>
            </button>
            <h2 className="font-black text-sm">Select Level ({TOTAL_CANNON_LEVELS})</h2>
            <span className="text-xs font-black text-amber-300">★ {totalStars}</span>
          </div>

          <div className="flex-1 overflow-y-auto p-3 grid grid-cols-4 gap-2">
            {Array.from({ length: TOTAL_CANNON_LEVELS }, (_, i) => i + 1).map((lvl) => {
              const unlocked = lvl <= saveData.highestUnlockedLevel;
              const stars = saveData.levelStars[lvl] || 0;
              return (
                <button
                  key={lvl}
                  disabled={!unlocked}
                  onClick={() => startLevel(lvl)}
                  className={`rounded-2xl py-2.5 px-2 border text-center flex flex-col items-center justify-center transition ${
                    !unlocked
                      ? 'bg-white/5 border-white/10 text-white/35 cursor-not-allowed'
                      : lvl === saveData.highestUnlockedLevel
                      ? 'bg-sky-600 border-amber-300 text-white shadow-lg active:scale-95'
                      : 'bg-white/10 border-white/25 text-white hover:bg-white/20 active:scale-95'
                  }`}
                >
                  <span className="text-sm font-black tabular-nums">
                    {unlocked ? lvl : <Lock className="w-3.5 h-3.5 mx-auto" />}
                  </span>
                  <div className="flex items-center gap-0.5 mt-1">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-2.5 h-2.5 ${s <= stars ? 'text-amber-300 fill-amber-300' : 'text-white/20'}`}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 3. ACTIVE PHYSICS GAMEPLAY ARENA                                    */}
      {/* =================================================================== */}
      {screen === 'playing' && stats && (
        <div className="flex-1 flex flex-col max-w-md w-full mx-auto overflow-hidden animate-arcade-screen-in">
          {/* HUD Header */}
          <header className="px-3 py-2 bg-slate-950/70 border-b border-white/15 flex items-center justify-between gap-2 shrink-0">
            <button
              onClick={() => setIsPaused(true)}
              aria-label="PAUSE"
              className="px-2.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 flex items-center gap-1 text-xs font-black active:scale-95"
            >
              <Pause className="w-4 h-4" />
              <span>PAUSE</span>
            </button>

            <div className="flex items-center gap-2 text-center">
              <div className="bg-sky-500/20 border border-sky-300/40 rounded-xl px-2.5 py-1">
                <div className="text-[9px] text-sky-200 font-bold uppercase">Targets</div>
                <div className="text-xs font-black tabular-nums text-white">
                  {stats.targetsTotal - stats.targetsRemaining}/{stats.targetsTotal}
                </div>
              </div>

              <div
                className={`rounded-xl px-2.5 py-1 border ${
                  stats.ballsRemaining <= 4
                    ? 'bg-rose-500/35 border-rose-300 text-rose-100 animate-pulse-subtle'
                    : 'bg-amber-400/20 border-amber-300/40 text-amber-200'
                }`}
              >
                <div className="text-[9px] font-bold uppercase">Balls</div>
                <div className="text-xs font-black tabular-nums">{stats.ballsRemaining}</div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() =>
                  setSaveData((p) => ({
                    ...p,
                    settings: { ...p.settings, soundEnabled: !p.settings.soundEnabled },
                  }))
                }
                aria-label="SOUND ON/OFF"
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                {saveData.settings.soundEnabled ? <Volume2 className="w-4 h-4 text-sky-300" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
              </button>
              <button
                onClick={() => startLevel(stats.levelNumber)}
                aria-label="RESTART"
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <RotateCcw className="w-4 h-4 text-amber-300" />
              </button>
            </div>
          </header>

          {/* Level Sub-bar */}
          <div className="px-3 py-1 bg-slate-900/60 flex items-center justify-between text-[11px] font-bold text-sky-200 shrink-0">
            <span>Level {stats.levelNumber}: {stats.title}</span>
            <span className="tabular-nums text-amber-300">Score: {stats.score}</span>
          </div>

          {/* Matter.js HTML5 3D-Shaded Canvas */}
          <div className="relative flex-1 min-h-0 flex items-center justify-center bg-[#070E28] overflow-hidden">
            <canvas
              ref={canvasRef}
              width={ARENA_WIDTH}
              height={ARENA_HEIGHT}
              onPointerDown={handleCanvasPointerDown}
              onPointerMove={handleCanvasPointerMove}
              onPointerUp={handleCanvasPointerUp}
              onPointerCancel={handleCanvasPointerUp}
              className="h-full w-auto max-w-full aspect-[5/8] cursor-crosshair block"
              style={{ touchAction: 'none' }}
            />
          </div>

          {/* Touch Aim Slider & Working SHOOT Button */}
          <footer
            className="px-3 py-2.5 bg-slate-950/90 border-t border-white/15 space-y-2 shrink-0"
            style={{ touchAction: 'none' }}
          >
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-black text-sky-200 w-14 shrink-0">
                AIM {aimDegDisplay > 0 ? `+${aimDegDisplay}°` : `${aimDegDisplay}°`}
              </span>
              <input
                type="range"
                min={MIN_AIM_ANGLE_DEG}
                max={MAX_AIM_ANGLE_DEG}
                value={aimDegDisplay}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (worldRef.current) setCannonAimAngle(worldRef.current, v);
                  setAimDegDisplay(v);
                }}
                aria-label="Aim Cannon Direction"
                className="flex-1 accent-amber-400 h-2 cursor-pointer"
              />
            </div>

            <button
              onClick={handleShoot}
              disabled={stats.status !== 'playing' || stats.ballsRemaining <= 0}
              className={`w-full py-3.5 rounded-2xl font-black text-base tracking-wide shadow-lg transition active:scale-95 flex items-center justify-center gap-2 ${
                stats.ballsRemaining > 0 && stats.status === 'playing'
                  ? 'bg-gradient-to-r from-rose-500 via-orange-500 to-amber-400 text-white hover:brightness-110'
                  : 'bg-slate-700 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Flame className="w-5 h-5 fill-current" />
              <span>SHOOT ({stats.ballsRemaining} BALLS LEFT)</span>
            </button>
          </footer>
        </div>
      )}

      {/* =================================================================== */}
      {/* VICTORY MODAL (NEXT LEVEL / RESTART / MENU)                         */}
      {/* =================================================================== */}
      {screen === 'playing' && stats?.status === 'won' && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-[28px] bg-gradient-to-b from-[#1E3A8A] to-[#0F172A] border-2 border-amber-300 p-5 text-center shadow-2xl space-y-3 animate-badge-pop">
            <Trophy className="w-12 h-12 text-amber-300 mx-auto" />
            <h2 className="text-2xl font-black text-white">LEVEL {stats.levelNumber} CLEARED!</h2>
            <p className="text-xs text-sky-200">
              All blue structures destroyed · Score {stats.score.toLocaleString()} · Balls Left: {stats.ballsRemaining}
            </p>

            <button
              onClick={handleNextLevel}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-black text-sm shadow-lg active:scale-95 transition"
            >
              NEXT LEVEL →
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => startLevel(stats.levelNumber)}
                className="py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-black"
              >
                RESTART
              </button>
              <button
                onClick={() => setScreen('menu')}
                className="py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-black"
              >
                BACK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* GAME OVER MODAL (WATCH AD FOR +5 BALLS / RESTART / BACK)            */}
      {/* =================================================================== */}
      {screen === 'playing' && stats?.status === 'lost_out_of_balls' && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-[28px] bg-gradient-to-b from-[#450A0A] to-[#0F172A] border-2 border-rose-400/70 p-5 text-center shadow-2xl space-y-3 animate-badge-pop">
            <h2 className="text-2xl font-black text-rose-200">OUT OF BALLS!</h2>
            <p className="text-xs text-slate-200">
              {stats.targetsRemaining} target block(s) remaining. Watch an optional Ad for +5 Extra Balls or Restart!
            </p>

            <button
              onClick={() => handleWatchRewardedAd('extra_balls')}
              disabled={adBusy}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-black text-sm shadow-lg active:scale-95 transition"
            >
              {adBusy ? 'Loading Ad...' : 'WATCH AD (+5 BALLS)'}
            </button>

            <button
              onClick={() => startLevel(stats.levelNumber)}
              className="w-full py-3 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/20 font-black text-sm flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>RESTART LEVEL</span>
            </button>

            <button
              onClick={() => setScreen('menu')}
              className="w-full py-2 text-xs font-bold text-slate-300 hover:text-white"
            >
              BACK TO MENU
            </button>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* PAUSE MODAL (RESUME / RESTART / SETTINGS / BACK)                    */}
      {/* =================================================================== */}
      {screen === 'playing' && isPaused && stats?.status === 'playing' && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xs rounded-[28px] bg-[#0F172A] border-2 border-sky-400/50 p-5 text-center shadow-2xl space-y-2.5">
            <h3 className="text-xl font-black">GAME PAUSED</h3>
            <button
              onClick={() => setIsPaused(false)}
              className="w-full py-3 rounded-2xl bg-amber-400 text-slate-950 font-black text-sm"
            >
              RESUME
            </button>
            <button
              onClick={() => startLevel(stats.levelNumber)}
              className="w-full py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-xs font-black"
            >
              RESTART
            </button>
            <button
              onClick={() => setShowSettings(true)}
              className="w-full py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-xs font-black"
            >
              SETTINGS
            </button>
            <button
              onClick={() => {
                setIsPaused(false);
                setScreen('menu');
              }}
              className="w-full py-2.5 rounded-2xl bg-white/10 text-xs font-bold text-slate-300"
            >
              BACK TO MENU
            </button>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* STORE MODAL (UPGRADES, SKINS, BONUS COINS)                          */}
      {/* =================================================================== */}
      {showStore && (
        <div className="fixed inset-0 z-[60] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm max-h-[85vh] flex flex-col rounded-[28px] bg-[#0F172A] border-2 border-amber-300/60 shadow-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-white/15 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-amber-300" />
                <h3 className="font-black text-sm">Cannon Armory Store</h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-amber-300">{saveData.coins} Coins</span>
                <button onClick={() => setShowStore(false)} className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5 text-xs">
              <button
                disabled={adBusy}
                onClick={() => handleWatchRewardedAd('bonus_coins')}
                className="w-full rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 p-3 font-black flex items-center justify-between"
              >
                <span>Watch Optional Ad → +40 Coins</span>
                <Play className="w-4 h-4 fill-current" />
              </button>

              <div className="rounded-2xl bg-white/10 border border-white/15 p-3 flex items-center justify-between gap-2">
                <div>
                  <div className="font-black flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-sky-300" /> Heavy Cannonball Power (Lv.{saveData.upgrades.powerTier}/3)
                  </div>
                  <div className="text-[11px] text-slate-300">+25% impact force against armored blocks</div>
                </div>
                <button
                  disabled={saveData.upgrades.powerTier >= 3}
                  onClick={() => {
                    const cost = (saveData.upgrades.powerTier + 1) * 60;
                    if (saveData.coins < cost) return setToast(`Need ${cost} Coins.`);
                    setSaveData((p) => ({
                      ...p,
                      coins: p.coins - cost,
                      upgrades: { ...p.upgrades, powerTier: p.upgrades.powerTier + 1 },
                    }));
                    setToast('Cannonball Impact Power upgraded!');
                  }}
                  className="shrink-0 px-3 py-1.5 rounded-xl bg-sky-500 text-white font-black disabled:opacity-40"
                >
                  {saveData.upgrades.powerTier >= 3 ? 'MAX' : `${(saveData.upgrades.powerTier + 1) * 60}c`}
                </button>
              </div>

              <div className="rounded-2xl bg-white/10 border border-white/15 p-3 flex items-center justify-between gap-2">
                <div>
                  <div className="font-black flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-emerald-300" /> Extra Ball Pouch (Lv.{saveData.upgrades.extraBallsTier}/3)
                  </div>
                  <div className="text-[11px] text-slate-300">+2 extra starting cannonballs per level</div>
                </div>
                <button
                  disabled={saveData.upgrades.extraBallsTier >= 3}
                  onClick={() => {
                    const cost = (saveData.upgrades.extraBallsTier + 1) * 75;
                    if (saveData.coins < cost) return setToast(`Need ${cost} Coins.`);
                    setSaveData((p) => ({
                      ...p,
                      coins: p.coins - cost,
                      upgrades: { ...p.upgrades, extraBallsTier: p.upgrades.extraBallsTier + 1 },
                    }));
                    setToast('+2 Starting Balls unlocked!');
                  }}
                  className="shrink-0 px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 font-black disabled:opacity-40"
                >
                  {saveData.upgrades.extraBallsTier >= 3 ? 'MAX' : `${(saveData.upgrades.extraBallsTier + 1) * 75}c`}
                </button>
              </div>

              {(
                [
                  { id: 'royal_gold' as const, name: 'Royal Gold Cannon', cost: 0 },
                  { id: 'cyber_cyan' as const, name: 'Cyber Cyan Cannon', cost: 90 },
                  { id: 'crimson_fury' as const, name: 'Crimson Fury Cannon', cost: 140 },
                ]
              ).map((sk) => {
                const owned = saveData.upgrades.unlockedSkins.includes(sk.id);
                const equipped = saveData.upgrades.selectedSkin === sk.id;
                return (
                  <div key={sk.id} className="rounded-2xl bg-white/10 border border-white/15 p-3 flex items-center justify-between">
                    <span className="font-black">{sk.name}</span>
                    <button
                      onClick={() => {
                        if (owned) {
                          setSaveData((p) => ({ ...p, upgrades: { ...p.upgrades, selectedSkin: sk.id } }));
                        } else if (saveData.coins >= sk.cost) {
                          setSaveData((p) => ({
                            ...p,
                            coins: p.coins - sk.cost,
                            upgrades: {
                              ...p.upgrades,
                              unlockedSkins: [...p.upgrades.unlockedSkins, sk.id],
                              selectedSkin: sk.id,
                            },
                          }));
                        } else {
                          setToast(`Need ${sk.cost} Coins.`);
                        }
                      }}
                      className={`px-3 py-1.5 rounded-xl font-black ${
                        equipped ? 'bg-amber-400 text-slate-950' : owned ? 'bg-white/20 text-white' : 'bg-sky-500 text-white'
                      }`}
                    >
                      {equipped ? 'Equipped' : owned ? 'Equip' : `${sk.cost}c`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SETTINGS MODAL                                                      */}
      {/* =================================================================== */}
      {showSettings && (
        <div className="fixed inset-0 z-[70] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xs rounded-[28px] bg-[#0F172A] border-2 border-sky-400/50 p-5 space-y-2.5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-base">SETTINGS</h3>
              <button
                onClick={() => {
                  setShowSettings(false);
                  setConfirmReset(false);
                }}
                className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() =>
                setSaveData((p) => ({ ...p, settings: { ...p.settings, soundEnabled: !p.settings.soundEnabled } }))
              }
              className="w-full rounded-2xl p-3 bg-white/10 flex items-center justify-between text-xs font-black"
            >
              <span className="flex items-center gap-2">
                {saveData.settings.soundEnabled ? <Volume2 className="w-4 h-4 text-sky-300" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
                SOUND ON/OFF
              </span>
              <span>{saveData.settings.soundEnabled ? 'ON' : 'OFF'}</span>
            </button>

            <button
              onClick={() =>
                setSaveData((p) => ({ ...p, settings: { ...p.settings, musicEnabled: !p.settings.musicEnabled } }))
              }
              className="w-full rounded-2xl p-3 bg-white/10 flex items-center justify-between text-xs font-black"
            >
              <span className="flex items-center gap-2">
                <Music className="w-4 h-4 text-sky-300" />
                MUSIC ON/OFF
              </span>
              <span>{saveData.settings.musicEnabled ? 'ON' : 'OFF'}</span>
            </button>

            <button
              onClick={() =>
                setSaveData((p) => ({ ...p, settings: { ...p.settings, vibrationEnabled: !p.settings.vibrationEnabled } }))
              }
              className="w-full rounded-2xl p-3 bg-white/10 flex items-center justify-between text-xs font-black"
            >
              <span className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-sky-300" />
                VIBRATION
              </span>
              <span>{saveData.settings.vibrationEnabled ? 'ON' : 'OFF'}</span>
            </button>

            {!confirmReset ? (
              <button
                onClick={() => setConfirmReset(true)}
                className="w-full py-2.5 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-black"
              >
                RESET SAVED PROGRESS
              </button>
            ) : (
              <div className="rounded-xl bg-rose-950/90 border border-rose-400 p-3 text-center space-y-2">
                <div className="text-xs font-bold">Reset all Cannon Blast levels &amp; coins?</div>
                <div className="grid grid-cols-2 gap-2 text-xs font-black">
                  <button onClick={() => setConfirmReset(false)} className="py-2 rounded-lg bg-white/15">Cancel</button>
                  <button
                    onClick={() => {
                      const fresh = createFreshCannonSave();
                      setSaveData(fresh);
                      setConfirmReset(false);
                      setShowSettings(false);
                      setScreen('menu');
                      setToast('Cannon Blast progress reset.');
                    }}
                    className="py-2 rounded-lg bg-rose-500 text-white"
                  >
                    Confirm
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

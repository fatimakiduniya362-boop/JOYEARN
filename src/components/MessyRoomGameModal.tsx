import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  ArrowLeft,
  Play,
  Map as MapIcon,
  Gift,
  Coins,
  Settings,
  Pause,
  RotateCcw,
  Sparkles,
  Lightbulb,
  PlusSquare,
  Shuffle,
  Undo2,
  Trash2,
  Snowflake,
  Star,
  Trophy,
  ShoppingBag,
  Award,
  Volume2,
  VolumeX,
  Music,
  Smartphone,
  Lock,
  CheckCircle2,
  Clock,
  X,
  Layers,
  BookOpen,
  Calendar,
} from 'lucide-react';
import {
  OBJECT_CATEGORIES,
  OBJECT_CATALOG,
  ROOM_ENVIRONMENTS,
  TOTAL_LEVELS_COUNT,
  getLevelConfig,
} from '../services/messyRoomData';
import {
  MessyRoomPlayState,
  initializeLevelPlayState,
  peekOccluderInRoom,
  tapRoomObject,
  applyHintPowerUp,
  applyExtraSlotPowerUp,
  applyShufflePowerUp,
  applyUndoPowerUp,
  applyRemoveOnePowerUp,
  applyFreezeTimerPowerUp,
  applyRewardedContinueRescue,
  calculateEarnedStars,
} from '../services/messyRoomEngine';
import {
  MessyPowerUpKey,
  MessyRoomProfileState,
  POWERUP_SHOP_CATALOG,
  SEVEN_DAY_CALENDAR_REWARDS,
  canClaimDailyCalendarToday,
  loadMessyRoomProfile,
  saveMessyRoomProfile,
} from '../services/messyRoomStorage';
import {
  isMessyNativeAdMobAvailable,
  maybeShowMessyLevelInterstitial,
  showMessyRewardedAd,
} from '../services/messyRoomAdService';
import { adMobManager } from '../services/adMobService';
import { getLocalDateKey } from '../services/learningStreakService';
import {
  CategoryIconSvg,
  MessyObjectSvg,
  OccluderPropView,
  RoomBackdropSvg,
} from './MessyRoomArtwork';

import type { VerifiedRewardedAdCallbackPayload } from './AdMobRewardedModal';
import type { GameProgressEvent } from '../services/gameTasksService';

interface MessyRoomGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  userUid?: string;
  userEmail?: string | null;
  userName?: string;
  onVerifiedRewardedAd?: (verified: VerifiedRewardedAdCallbackPayload) => void;
  onGameProgressEvent?: (event: GameProgressEvent) => void;
}

type MessyScreen =
  | 'loading'
  | 'menu'
  | 'level_map'
  | 'playing'
  | 'shop'
  | 'daily_rewards'
  | 'challenges'
  | 'collection';

function createMessyAudio() {
  let ctx: AudioContext | null = null;
  let musicTimer: number | null = null;

  const getCtx = () => {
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

  const tone = (freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.08, delay = 0) => {
    const c = getCtx();
    if (!c) return;
    try {
      const t = c.currentTime + delay;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(vol, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    } catch {}
  };

  return {
    playTap: () => tone(520, 0.06, 'sine', 0.06),
    playMatch: (combo: number) => {
      const base = 523 + Math.min(combo, 6) * 55;
      tone(base, 0.11, 'triangle', 0.09);
      tone(base * 1.25, 0.14, 'sine', 0.08, 0.05);
    },
    playCategoryComplete: () => {
      tone(587.33, 0.12, 'triangle', 0.1, 0);
      tone(783.99, 0.14, 'triangle', 0.1, 0.08);
      tone(1046.5, 0.24, 'sine', 0.11, 0.16);
    },
    playMistake: () => {
      tone(210, 0.14, 'sawtooth', 0.05);
      tone(165, 0.16, 'sawtooth', 0.05, 0.07);
    },
    playCoin: () => {
      tone(987.77, 0.08, 'sine', 0.09, 0);
      tone(1318.51, 0.16, 'sine', 0.09, 0.06);
    },
    playWin: () => {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) =>
        tone(f, 0.22, 'triangle', 0.11, idx * 0.09)
      );
    },
    startMusic: () => {
      if (musicTimer !== null || typeof window === 'undefined') return;
      const chords = [392.0, 440.0, 493.88, 523.25, 493.88, 440.0];
      let step = 0;
      musicTimer = window.setInterval(() => {
        tone(chords[step % chords.length], 0.55, 'sine', 0.022);
        step++;
      }, 950);
    },
    stopMusic: () => {
      if (musicTimer !== null && typeof window !== 'undefined') {
        window.clearInterval(musicTimer);
        musicTimer = null;
      }
    },
  };
}

export const MessyRoomGameModal: React.FC<MessyRoomGameModalProps> = ({
  isOpen,
  onClose,
  userUid,
  userEmail,
  userName,
  onVerifiedRewardedAd,
  onGameProgressEvent,
}) => {
  const [profile, setProfile] = useState<MessyRoomProfileState>(() => loadMessyRoomProfile(userUid));
  const [screen, setScreen] = useState<MessyScreen>('loading');
  const [playState, setPlayState] = useState<MessyRoomPlayState | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [adBusy, setAdBusy] = useState(false);
  const [removeModeActive, setRemoveModeActive] = useState(false);
  const [lastCompletedCatBanner, setLastCompletedCatBanner] = useState<string | null>(null);
  const [floatingFeedback, setFloatingFeedback] = useState<{ text: string; tone: 'good' | 'bad' | 'coin'; id: number } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [mapEnvFilter, setMapEnvFilter] = useState<string>('all');
  const [winCoinsBreakdown, setWinCoinsBreakdown] = useState<{ base: number; starBonus: number; streakBonus: number; total: number; stars: number } | null>(null);

  const audioRef = useRef<ReturnType<typeof createMessyAudio> | null>(null);
  const lastSavedWonLevelRef = useRef<number | null>(null);

  const todayKey = getLocalDateKey();
  const canClaimDaily = canClaimDailyCalendarToday(profile);
  const dailyPuzzleDone = profile.dailyPuzzleCompletedDate === todayKey;

  const totalStarsEarned = useMemo(
    () => Object.values(profile.levelStars).reduce((acc, s) => acc + s, 0),
    [profile.levelStars]
  );

  // Open & smooth splash loading
  useEffect(() => {
    if (!isOpen) return;
    const loaded = loadMessyRoomProfile(userUid);
    setProfile(loaded);
    setScreen('loading');
    setIsPaused(false);
    setRemoveModeActive(false);
    const t = window.setTimeout(() => setScreen('menu'), 420);
    return () => window.clearTimeout(t);
  }, [isOpen, userUid]);

  // Auto-save profile + active run snapshot
  useEffect(() => {
    if (!isOpen) return;
    saveMessyRoomProfile(userUid, {
      ...profile,
      savedRunSnapshot: playState && playState.status === 'playing' ? playState : null,
    });
  }, [profile, playState, isOpen, userUid]);

  // Ambient music lifecycle
  useEffect(() => {
    if (!audioRef.current) audioRef.current = createMessyAudio();
    if (isOpen && profile.settings.musicEnabled && !isPaused) {
      audioRef.current.startMusic();
    } else {
      audioRef.current.stopMusic();
    }
    return () => audioRef.current?.stopMusic();
  }, [isOpen, profile.settings.musicEnabled, isPaused]);

  // Android Hardware Back Button & Browser popstate handler
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    window.history.pushState({ messyRoomModal: true }, '');
    const handlePop = () => {
      if (showSettingsModal) {
        setShowSettingsModal(false);
        return;
      }
      if (screen === 'playing' && !isPaused && playState?.status === 'playing') {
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
  }, [isOpen, showSettingsModal, screen, isPaused, playState?.status, onClose]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!floatingFeedback) return;
    const t = window.setTimeout(() => setFloatingFeedback(null), 1000);
    return () => window.clearTimeout(t);
  }, [floatingFeedback]);

  useEffect(() => {
    if (!lastCompletedCatBanner) return;
    const t = window.setTimeout(() => setLastCompletedCatBanner(null), 1500);
    return () => window.clearTimeout(t);
  }, [lastCompletedCatBanner]);

  // Countdown timer loop when actively playing
  useEffect(() => {
    if (!isOpen || screen !== 'playing' || isPaused || !playState || playState.status !== 'playing') {
      return;
    }
    if (playState.secondsRemaining === null) return;

    const interval = window.setInterval(() => {
      setPlayState((prev) => {
        if (!prev || prev.status !== 'playing' || prev.secondsRemaining === null) return prev;
        if (prev.freezeSecondsRemaining > 0) {
          return { ...prev, freezeSecondsRemaining: Math.max(0, prev.freezeSecondsRemaining - 1) };
        }
        const nextSec = prev.secondsRemaining - 1;
        if (nextSec <= 0) {
          return { ...prev, secondsRemaining: 0, status: 'lost_time_up' };
        }
        return { ...prev, secondsRemaining: nextSec };
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isOpen, screen, isPaused, playState?.status, playState?.secondsRemaining !== null]);

  const vibrate = useCallback(
    (ms: number | number[]) => {
      if (!profile.settings.vibrationEnabled) return;
      try {
        navigator.vibrate?.(ms);
      } catch {}
    },
    [profile.settings.vibrationEnabled]
  );

  // =========================================================================
  // LEVEL LAUNCH & COMPLETION HANDLING
  // =========================================================================
  const startLevel = useCallback(
    (levelNum: number) => {
      if (profile.settings.soundEnabled) audioRef.current?.playTap();
      const fresh = initializeLevelPlayState(levelNum);
      if (profile.selectedThemeOverride) {
        const themeEnv = ROOM_ENVIRONMENTS.find((e) => e.id === profile.selectedThemeOverride);
        if (themeEnv) {
          fresh.levelConfig = { ...fresh.levelConfig, environment: themeEnv };
        }
      }
      lastSavedWonLevelRef.current = null;
      setWinCoinsBreakdown(null);
      setPlayState(fresh);
      setIsPaused(false);
      setRemoveModeActive(false);
      setScreen('playing');
    },
    [profile.selectedThemeOverride, profile.settings.soundEnabled]
  );

  const resumeSavedRun = () => {
    if (!profile.savedRunSnapshot) return;
    if (profile.settings.soundEnabled) audioRef.current?.playTap();
    lastSavedWonLevelRef.current = null;
    setWinCoinsBreakdown(null);
    setPlayState(profile.savedRunSnapshot);
    setIsPaused(false);
    setScreen('playing');
  };

  // Detect Win transition cleanly once per level completion
  useEffect(() => {
    if (!playState || playState.status !== 'won') return;
    const lvlNum = playState.levelConfig.levelNumber;
    if (lastSavedWonLevelRef.current === lvlNum) return;
    lastSavedWonLevelRef.current = lvlNum;

    if (profile.settings.soundEnabled) audioRef.current?.playWin();
    vibrate([30, 40, 60]);

    const stars = calculateEarnedStars(playState);
    const base = playState.levelConfig.baseCoinReward;
    const starBonus = stars === 3 ? 25 : stars === 2 ? 10 : 0;
    const nextStreak = profile.winStreak + 1;
    const streakBonus = Math.min(40, nextStreak * 5);
    const totalEarned = base + starBonus + streakBonus + playState.bonusCoinsFoundInLevel;

    setWinCoinsBreakdown({ base, starBonus, streakBonus, total: totalEarned, stars });
    onGameProgressEvent?.({
      gameId: 'messy_room',
      type: 'level_win',
      levelNumber: lvlNum,
      stars,
      score: playState.score,
    });
    // Level wins award in-game coins/stars only (never cash-convertible eligible points)

    setProfile((prev) => {
      const prevStars = prev.levelStars[lvlNum] || 0;
      const nextStarsMap = { ...prev.levelStars, [lvlNum]: Math.max(prevStars, stars) };
      const prevBest = prev.levelBestScores[lvlNum] || 0;
      const nextBestScores = { ...prev.levelBestScores, [lvlNum]: Math.max(prevBest, playState.score) };
      const nextHighest = Math.min(TOTAL_LEVELS_COUNT, Math.max(prev.highestUnlockedLevel, lvlNum + 1));
      const nextTotalLevels = prev.totalLevelsWon + 1;
      const totalAllStars = Object.values(nextStarsMap).reduce((s, v) => s + v, 0);

      // Record collected keys in discovery encyclopedia
      const newDiscovered = new Set(prev.discoveredObjectKeys);
      playState.objects.filter((o) => o.collected && o.specialKind === 'normal').forEach((o) => {
        newDiscovered.add(o.spec.key);
      });
      const discoveredArr = Array.from(newDiscovered);

      const updatedLeaderboard = [
        {
          playerName: userName || 'You',
          score: prev.totalScore + playState.score,
          stars: totalAllStars,
          level: nextHighest,
          updatedAt: new Date().toISOString(),
        },
        ...prev.leaderboard.filter((e) => e.playerName !== (userName || 'You')),
      ]
        .sort((a, b) => b.score - a.score)
        .slice(0, 15);

      const sortedItemsCount = playState.categories.reduce((s, c) => s + c.collectedCount, 0);

      return {
        ...prev,
        highestUnlockedLevel: nextHighest,
        levelStars: nextStarsMap,
        levelBestScores: nextBestScores,
        coins: prev.coins + totalEarned,
        totalScore: prev.totalScore + playState.score,
        winStreak: nextStreak,
        bestWinStreak: Math.max(prev.bestWinStreak, nextStreak),
        totalLevelsWon: nextTotalLevels,
        totalObjectsSorted: prev.totalObjectsSorted + sortedItemsCount,
        discoveredObjectKeys: discoveredArr,
        dailyPuzzleCompletedDate:
          lvlNum === ((new Date().getDate() % 25) + 1) ? todayKey : prev.dailyPuzzleCompletedDate,
        weeklyChallenges: prev.weeklyChallenges.map((ch) => {
          if (ch.id === 'wk_sort_60') return { ...ch, progress: ch.progress + sortedItemsCount };
          if (ch.id === 'wk_levels_5') return { ...ch, progress: ch.progress + 1 };
          if (ch.id === 'wk_stars_12') return { ...ch, progress: totalAllStars };
          return ch;
        }),
        achievements: prev.achievements.map((ach) => {
          let p = ach.progress;
          if (ach.id === 'first_clean') p = Math.max(p, nextTotalLevels);
          if (ach.id === 'streak_5') p = Math.max(p, nextStreak);
          if (ach.id === 'collector_30') p = Math.max(p, discoveredArr.length);
          if (ach.id === 'master_25') p = Math.max(p, nextTotalLevels);
          if (ach.id === 'century_100') p = Math.max(p, nextHighest);
          return { ...ach, progress: p, unlocked: ach.unlocked || p >= ach.target };
        }),
        leaderboard: updatedLeaderboard,
        rewardHistory: [
          {
            id: `win_${lvlNum}_${Date.now()}`,
            title: `Level ${lvlNum} Complete (${stars}★)`,
            coins: totalEarned,
            createdAt: new Date().toISOString(),
          },
          ...prev.rewardHistory,
        ].slice(0, 80),
        savedRunSnapshot: null,
      };
    });
  }, [onGameProgressEvent, playState, profile.settings.soundEnabled, profile.winStreak, todayKey, userName, vibrate]);

  // Reset winStreak if player loses without continuing
  const handleRetryAfterLoss = () => {
    if (!playState) return;
    setProfile((prev) => ({ ...prev, winStreak: 0 }));
    startLevel(playState.levelConfig.levelNumber);
  };

  const handleNextLevelFromWin = async () => {
    if (!playState) return;
    const completed = playState.levelConfig.levelNumber;
    await maybeShowMessyLevelInterstitial(completed, userEmail);
    const nextLvl = Math.min(TOTAL_LEVELS_COUNT, completed + 1);
    startLevel(nextLvl);
  };

  // =========================================================================
  // GAMEPLAY INTERACTIONS
  // =========================================================================
  const handleObjectTap = (objectId: string) => {
    if (!playState || isPaused || playState.status !== 'playing') return;
    const outcome = tapRoomObject(playState, objectId);
    setPlayState(outcome.nextState);

    if (outcome.reason === 'bonus_collected' || outcome.reason === 'mystery_opened') {
      if (profile.settings.soundEnabled) audioRef.current?.playCoin();
      vibrate(25);
      setFloatingFeedback({ text: outcome.rewardText || '+Bonus!', tone: 'coin', id: Date.now() });
      return;
    }

    if (outcome.accepted) {
      if (outcome.reason === 'category_completed' || outcome.reason === 'level_won') {
        if (profile.settings.soundEnabled) audioRef.current?.playCategoryComplete();
        vibrate([20, 25, 30]);
        if (outcome.completedCategoryId) {
          setLastCompletedCatBanner(`${OBJECT_CATEGORIES[outcome.completedCategoryId].label} Complete!`);
        }
      } else {
        if (profile.settings.soundEnabled) audioRef.current?.playMatch(outcome.nextState.comboStreak);
        vibrate(15);
      }
      setFloatingFeedback({
        text: outcome.nextState.comboStreak >= 2 ? `+${outcome.pointsGained} COMBO x${outcome.nextState.comboStreak}` : `+${outcome.pointsGained}`,
        tone: 'good',
        id: Date.now(),
      });
    } else if (outcome.reason === 'wrong_item_slotted' || outcome.reason === 'slots_full') {
      if (profile.settings.soundEnabled) audioRef.current?.playMistake();
      vibrate([35, 30]);
      setFloatingFeedback({
        text: outcome.reason === 'slots_full' ? 'SLOTS FULL!' : 'Wrong Category!',
        tone: 'bad',
        id: Date.now(),
      });
    }
  };

  const handlePeekOccluder = (occluderId: string) => {
    if (!playState || isPaused || playState.status !== 'playing') return;
    if (profile.settings.soundEnabled) audioRef.current?.playTap();
    setPlayState(peekOccluderInRoom(playState, occluderId));
  };

  // =========================================================================
  // 6 POWER-UPS + REWARDED AD RESCUE
  // =========================================================================
  const usePowerUp = (key: MessyPowerUpKey) => {
    if (!playState || isPaused) return;
    const count = profile.powerUps[key] || 0;
    if (count <= 0) {
      setToast(`Out of ${key}! Buy more in the Coin Shop or watch a quick Rewarded Ad.`);
      return;
    }

    if (key === 'removeOne') {
      if (playState.slots.length === 0) {
        setToast('Your collection slots are currently empty.');
        return;
      }
      if (!removeModeActive && playState.slots.some((s) => !s.isMatch)) {
        const res = applyRemoveOnePowerUp(playState);
        if (res.applied) {
          setPlayState(res.nextState);
          setProfile((p) => ({ ...p, powerUps: { ...p.powerUps, removeOne: p.powerUps.removeOne - 1 } }));
          if (profile.settings.soundEnabled) audioRef.current?.playTap();
          setToast('Removed unwanted item from slot!');
        }
      } else {
        setRemoveModeActive(true);
        setToast('Tap any item in the 7 slots to remove it.');
      }
      return;
    }

    let applied = false;
    let next = playState;
    if (key === 'hint') {
      const r = applyHintPowerUp(playState);
      applied = r.applied;
      next = r.nextState;
    } else if (key === 'extraSlot') {
      const r = applyExtraSlotPowerUp(playState);
      applied = r.applied;
      next = r.nextState;
      if (!applied) setToast('Extra 8th slot is already unlocked in this level!');
    } else if (key === 'shuffle') {
      const r = applyShufflePowerUp(playState);
      applied = r.applied;
      next = r.nextState;
    } else if (key === 'undo') {
      const r = applyUndoPowerUp(playState);
      applied = r.applied;
      next = r.nextState;
      if (!applied) setToast('Nothing to undo yet.');
    } else if (key === 'freezeTimer') {
      const r = applyFreezeTimerPowerUp(playState);
      applied = r.applied;
      next = r.nextState;
    }

    if (applied) {
      setPlayState(next);
      setProfile((p) => ({
        ...p,
        powerUps: { ...p.powerUps, [key]: Math.max(0, (p.powerUps[key] || 0) - 1) },
      }));
      if (profile.settings.soundEnabled) audioRef.current?.playMatch(2);
      vibrate(20);
    }
  };

  const handleSlotTapInRemoveMode = (slotIndex: number) => {
    if (!removeModeActive || !playState) return;
    const res = applyRemoveOnePowerUp(playState, slotIndex);
    setRemoveModeActive(false);
    if (res.applied) {
      setPlayState(res.nextState);
      setProfile((p) => ({ ...p, powerUps: { ...p.powerUps, removeOne: Math.max(0, p.powerUps.removeOne - 1) } }));
      if (profile.settings.soundEnabled) audioRef.current?.playTap();
    }
  };

  const handleWatchAd = async (placement: 'free_hint' | 'extra_slot' | 'continue_failed_level' | 'bonus_coins') => {
    if (adBusy) return;
    setAdBusy(true);
    const res = await showMessyRewardedAd({
      placement,
      adNonce: `${placement}_${Date.now()}`,
      uid: userUid,
      profileSnapshot: profile,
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
        placement: `messy_room_${placement}`,
        sdkVerified: true,
        adStatus: 'reward_earned',
      });
    }

    if (profile.settings.soundEnabled) audioRef.current?.playCoin();

    if (placement === 'continue_failed_level' && playState) {
      setPlayState(applyRewardedContinueRescue(playState));
      setToast('Rescued! Wrong items cleared & +1 slot / +30s added.');
    } else if (placement === 'free_hint') {
      setProfile((p) => ({ ...p, powerUps: { ...p.powerUps, hint: p.powerUps.hint + 1 } }));
      setToast('+1 Free Hint added!');
    } else if (placement === 'extra_slot') {
      setProfile((p) => ({ ...p, powerUps: { ...p.powerUps, extraSlot: p.powerUps.extraSlot + 1 } }));
      setToast('+1 Extra Slot Booster added!');
    } else if (placement === 'bonus_coins') {
      setProfile((p) => ({
        ...p,
        coins: p.coins + 80,
        rewardHistory: [
          { id: `adcoins_${Date.now()}`, title: 'Watched Optional Rewarded Ad', coins: 80, createdAt: new Date().toISOString() },
          ...p.rewardHistory,
        ].slice(0, 80),
      }));
      setToast('+80 Bonus Coins added!');
    }
  };

  // =========================================================================
  // ENGAGEMENT ACTIONS (7-Day Rewards, Shop, Themes, Challenges)
  // =========================================================================
  const [dailyRewardAdError, setDailyRewardAdError] = useState<string | null>(null);

  const handleClaimCalendarReward = async () => {
    if (adBusy) return;
    if (!canClaimDaily) {
      setToast('Today’s reward is already claimed!');
      return;
    }
    setDailyRewardAdError(null);
    setAdBusy(true);
    const res = await showMessyRewardedAd({
      placement: 'daily_calendar_reward',
      adNonce: `daily_cal_${todayKey}_${Date.now()}`,
      uid: userUid,
      profileSnapshot: profile,
    });
    setAdBusy(false);

    if (res.status !== 'reward_earned' || !res.sdkVerified) {
      const msg = res.message || 'Ad did not finish. Daily reward was not claimed — tap Retry.';
      setDailyRewardAdError(msg);
      setToast(msg);
      return;
    }

    if (res.txId && onVerifiedRewardedAd) {
      onVerifiedRewardedAd({
        txId: res.txId,
        format: 'rewarded',
        placement: 'messy_room_daily_calendar_reward',
        sdkVerified: true,
        adStatus: 'reward_earned',
      });
    }

    const nextDay = (profile.dailyCalendarDay % 7) + 1;
    const reward = SEVEN_DAY_CALENDAR_REWARDS[nextDay - 1];
    if (profile.settings.soundEnabled) audioRef.current?.playCoin();

    setProfile((prev) => {
      const nextPowerUps = { ...prev.powerUps };
      if (reward.bonusPowerUp) {
        nextPowerUps[reward.bonusPowerUp] = (nextPowerUps[reward.bonusPowerUp] || 0) + 1;
      }
      return {
        ...prev,
        coins: prev.coins + reward.coins,
        dailyCalendarDay: nextDay,
        dailyLoginClaimedDate: todayKey,
        powerUps: nextPowerUps,
        rewardHistory: [
          {
            id: `cal_${Date.now()}`,
            title: `Day ${nextDay} Login Calendar (${reward.label})`,
            coins: reward.coins,
            createdAt: new Date().toISOString(),
          },
          ...prev.rewardHistory,
        ].slice(0, 80),
      };
    });
    setToast(`Claimed Day ${nextDay}: ${reward.label}`);
  };

  const handleBuyPowerUp = (key: MessyPowerUpKey, cost: number, title: string) => {
    if (profile.coins < cost) {
      setToast(`Need ${cost} Coins for ${title}. Complete levels or claim daily rewards!`);
      return;
    }
    if (profile.settings.soundEnabled) audioRef.current?.playCoin();
    setProfile((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      powerUps: { ...prev.powerUps, [key]: (prev.powerUps[key] || 0) + 1 },
    }));
    setToast(`Unlocked +1 ${title}!`);
  };

  if (!isOpen) return null;

  const nativeAdsReady = isMessyNativeAdMobAvailable();
  const isTestModeAds = adMobManager.isUsingTestAdUnits();

  // =========================================================================
  // 1. LOADING SCREEN
  // =========================================================================
  if (screen === 'loading') {
    return (
      <div className="fixed inset-0 z-50 bg-gradient-to-b from-[#6D28D9] via-[#7C3AED] to-[#4C1D95] text-white flex flex-col items-center justify-center p-6 select-none">
        <div className="w-24 h-24 rounded-3xl bg-white/15 border-2 border-purple-200/50 flex items-center justify-center shadow-2xl mb-4 animate-bounce">
          <Sparkles className="w-12 h-12 text-amber-300" />
        </div>
        <h1 className="text-2xl font-black tracking-tight text-center">Messy Room – Find &amp; Sort</h1>
        <p className="text-xs text-purple-200 mt-1">Preparing 10 rooms &amp; 205 sorting puzzles...</p>
        <div className="w-48 h-2.5 bg-purple-950/70 rounded-full overflow-hidden mt-5 border border-white/20">
          <div className="h-full w-4/5 bg-gradient-to-r from-amber-300 to-pink-400 rounded-full animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-b from-[#F5F0FF] via-[#EDE4FF] to-[#E2D4FF] text-slate-900 flex flex-col overflow-hidden select-none">
      {/* Global Toast */}
      {toast && (
        <div className="fixed top-14 inset-x-0 z-[80] flex justify-center px-4 pointer-events-none">
          <div className="max-w-sm bg-slate-900/95 text-white text-xs font-bold px-4 py-2.5 rounded-2xl shadow-xl border border-purple-300/40 text-center">
            {toast}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 2. MAIN MENU SCREEN                                                 */}
      {/* =================================================================== */}
      {screen === 'menu' && (
        <div className="flex-1 flex flex-col max-w-md w-full mx-auto overflow-y-auto px-4 py-3">
          {/* Top Bar */}
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={onClose}
              className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white border border-purple-200 text-purple-900 text-xs font-black shadow-xs active:scale-95 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>JoyEarn</span>
            </button>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 bg-amber-100 border border-amber-300 px-3 py-1.5 rounded-2xl text-amber-900 font-black text-xs tabular-nums shadow-xs">
                <Coins className="w-4 h-4 text-amber-600" />
                <span>{profile.coins}</span>
              </div>
              <div className="flex items-center gap-1 bg-purple-100 border border-purple-300 px-2.5 py-1.5 rounded-2xl text-purple-900 font-black text-xs tabular-nums">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                <span>{totalStarsEarned}</span>
              </div>
              <button
                onClick={() => setShowSettingsModal(true)}
                aria-label="Settings"
                className="w-9 h-9 rounded-2xl bg-white border border-purple-200 flex items-center justify-center text-purple-800 shadow-xs active:scale-95"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Hero Artwork Banner */}
          <div className="mt-3 rounded-[28px] bg-gradient-to-br from-[#6D28D9] via-[#7C3AED] to-[#A855F7] text-white p-5 shadow-xl border-2 border-purple-300/60 relative overflow-hidden">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold text-purple-200 uppercase tracking-wider">
                  205 Levels · 10 Unique Rooms
                </div>
                <h1 className="text-2xl font-black leading-tight mt-0.5">
                  Messy Room
                  <span className="block text-amber-300 text-lg">Find &amp; Sort</span>
                </h1>
                <p className="text-xs text-purple-100 mt-1.5 max-w-[230px]">
                  Spot scattered treasures, fill purple category boxes, manage 7 sorting slots &amp; restore every room!
                </p>
              </div>
              <div className="w-16 h-16 rounded-2xl bg-white/15 border border-white/30 flex items-center justify-center shrink-0 shadow-inner">
                <Layers className="w-9 h-9 text-amber-300" />
              </div>
            </div>

            {/* Primary Play Buttons */}
            <div className="mt-4 space-y-2.5">
              <button
                onClick={() => startLevel(profile.highestUnlockedLevel)}
                className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-slate-950 font-black text-base shadow-lg hover:brightness-105 active:scale-95 transition flex items-center justify-center gap-2"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Play Now — Level {profile.highestUnlockedLevel}</span>
              </button>

              {profile.savedRunSnapshot && (
                <button
                  onClick={resumeSavedRun}
                  className="w-full py-2.5 px-4 rounded-2xl bg-white/20 hover:bg-white/30 border border-white/35 text-white font-bold text-xs flex items-center justify-center gap-2 active:scale-95 transition"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Resume Saved Room (Level {profile.savedRunSnapshot.levelConfig.levelNumber})</span>
                </button>
              )}
            </div>
          </div>

          {/* Action Grid */}
          <div className="grid grid-cols-2 gap-2.5 mt-3">
            <button
              onClick={() => setScreen('level_map')}
              className="rounded-2xl bg-white border border-purple-200 p-3.5 text-left shadow-xs hover:border-purple-400 active:scale-95 transition"
            >
              <div className="flex items-center justify-between">
                <MapIcon className="w-5 h-5 text-purple-700" />
                <span className="text-[11px] font-black text-purple-700 tabular-nums">
                  {profile.highestUnlockedLevel}/{TOTAL_LEVELS_COUNT}
                </span>
              </div>
              <div className="font-black text-sm text-slate-900 mt-1.5">Level Map</div>
              <div className="text-[11px] text-slate-500">10 themed rooms</div>
            </button>

            <button
              onClick={() => setScreen('daily_rewards')}
              className="rounded-2xl bg-white border border-purple-200 p-3.5 text-left shadow-xs hover:border-purple-400 active:scale-95 transition relative"
            >
              {canClaimDaily && (
                <span className="absolute top-2.5 right-2.5 bg-rose-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full">
                  CLAIM
                </span>
              )}
              <Gift className="w-5 h-5 text-pink-600" />
              <div className="font-black text-sm text-slate-900 mt-1.5">7-Day Rewards</div>
              <div className="text-[11px] text-slate-500">Calendar &amp; Daily Puzzle</div>
            </button>

            <button
              onClick={() => setScreen('shop')}
              className="rounded-2xl bg-white border border-purple-200 p-3.5 text-left shadow-xs hover:border-purple-400 active:scale-95 transition"
            >
              <ShoppingBag className="w-5 h-5 text-amber-600" />
              <div className="font-black text-sm text-slate-900 mt-1.5">Coin Shop</div>
              <div className="text-[11px] text-slate-500">Boosters &amp; Power-ups</div>
            </button>

            <button
              onClick={() => setScreen('challenges')}
              className="rounded-2xl bg-white border border-purple-200 p-3.5 text-left shadow-xs hover:border-purple-400 active:scale-95 transition"
            >
              <Trophy className="w-5 h-5 text-indigo-600" />
              <div className="font-black text-sm text-slate-900 mt-1.5">Challenges &amp; Ranks</div>
              <div className="text-[11px] text-slate-500">Badges &amp; Leaderboard</div>
            </button>
          </div>

          {/* Daily Puzzle + Collection Showcase */}
          <div className="grid grid-cols-2 gap-2.5 mt-2.5">
            <button
              onClick={() => startLevel((new Date().getDate() % 25) + 1)}
              className="rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-3 text-left shadow-sm active:scale-95 transition"
            >
              <div className="flex items-center justify-between text-xs font-black">
                <span>Daily Puzzle</span>
                <Calendar className="w-4 h-4 text-amber-300" />
              </div>
              <div className="text-[11px] text-purple-100 mt-0.5">
                {dailyPuzzleDone ? 'Completed Today ★' : 'Today’s Special Room'}
              </div>
            </button>

            <button
              onClick={() => setScreen('collection')}
              className="rounded-2xl bg-white border border-purple-200 p-3 text-left shadow-xs active:scale-95 transition"
            >
              <div className="flex items-center justify-between text-xs font-black text-slate-900">
                <span>Themes &amp; Items</span>
                <BookOpen className="w-4 h-4 text-purple-600" />
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {profile.discoveredObjectKeys.length}/{OBJECT_CATALOG.length} Discovered
              </div>
            </button>
          </div>

          {/* Non-Gameplay Menu Banner Slot */}
          <div className="mt-3 rounded-2xl bg-white/80 border border-purple-200 px-3.5 py-2.5 flex items-center justify-between text-[11px] text-slate-600">
            <span className="font-bold">AdMob Menu Banner</span>
            <span className="font-semibold text-purple-700">
              {nativeAdsReady ? (isTestModeAds ? 'Google Test Banner Ready' : 'Live AdMob Banner Ready') : 'Active in Android Build'}
            </span>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 3. 205-LEVEL PROGRESSION MAP SCREEN                                 */}
      {/* =================================================================== */}
      {screen === 'level_map' && (
        <div className="flex-1 flex flex-col max-w-md w-full mx-auto overflow-hidden">
          <div className="px-4 py-3 bg-white border-b border-purple-200 flex items-center justify-between">
            <button
              onClick={() => setScreen('menu')}
              className="w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center text-purple-900"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="text-center">
              <h2 className="font-black text-sm text-slate-900">205 Puzzle Levels</h2>
              <p className="text-[11px] text-slate-500">Unlocked up to Level {profile.highestUnlockedLevel}</p>
            </div>
            <div className="text-xs font-black text-amber-700 bg-amber-100 px-2.5 py-1 rounded-xl">
              ★ {totalStarsEarned}
            </div>
          </div>

          {/* Room Environment Filter Pills */}
          <div className="px-3 py-2 bg-purple-50 border-b border-purple-200 flex gap-1.5 overflow-x-auto">
            <button
              onClick={() => setMapEnvFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${
                mapEnvFilter === 'all' ? 'bg-purple-700 text-white' : 'bg-white text-slate-700 border border-purple-200'
              }`}
            >
              All 205
            </button>
            {ROOM_ENVIRONMENTS.map((env) => (
              <button
                key={env.id}
                onClick={() => setMapEnvFilter(env.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${
                  mapEnvFilter === env.id ? 'bg-purple-700 text-white' : 'bg-white text-slate-700 border border-purple-200'
                }`}
              >
                {env.name}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-3 grid grid-cols-4 gap-2">
            {Array.from({ length: TOTAL_LEVELS_COUNT }, (_, idx) => idx + 1)
              .filter((lvl) => mapEnvFilter === 'all' || getLevelConfig(lvl).environment.id === mapEnvFilter)
              .map((lvl) => {
                const cfg = getLevelConfig(lvl);
                const unlocked = lvl <= profile.highestUnlockedLevel;
                const stars = profile.levelStars[lvl] || 0;
                return (
                  <button
                    key={lvl}
                    disabled={!unlocked}
                    onClick={() => startLevel(lvl)}
                    className={`rounded-2xl p-2 border text-center transition flex flex-col items-center justify-center min-h-[74px] ${
                      !unlocked
                        ? 'bg-slate-200/70 border-slate-300 text-slate-400 cursor-not-allowed'
                        : lvl === profile.highestUnlockedLevel
                        ? 'bg-gradient-to-b from-purple-600 to-purple-800 border-amber-300 text-white shadow-md active:scale-95'
                        : 'bg-white border-purple-200 text-slate-900 hover:border-purple-500 active:scale-95'
                    }`}
                  >
                    <div className="text-[9px] font-bold uppercase opacity-75 truncate w-full">
                      {cfg.isBonusLevel ? 'Bonus' : cfg.difficultyTier}
                    </div>
                    <div className="text-base font-black tabular-nums leading-tight mt-0.5">
                      {unlocked ? lvl : <Lock className="w-4 h-4 mx-auto my-0.5" />}
                    </div>
                    <div className="flex items-center gap-0.5 mt-1">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`w-2.5 h-2.5 ${
                            s <= stars ? 'text-amber-400 fill-amber-400' : 'text-slate-300/60'
                          }`}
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
      {/* 4. ACTIVE GAMEPLAY ARENA                                            */}
      {/* =================================================================== */}
      {screen === 'playing' && playState && (
        <div className="flex-1 flex flex-col max-w-md w-full mx-auto overflow-hidden bg-[#2E1065] text-white relative">
          {/* Top HUD */}
          <header className="px-3 pt-2.5 pb-1.5 flex items-center justify-between gap-2 bg-[#3B0764]/90 border-b border-purple-400/30">
            <button
              onClick={() => setIsPaused(true)}
              aria-label="Pause"
              className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center active:scale-95"
            >
              <Pause className="w-4 h-4" />
            </button>

            <div className="flex-1 min-w-0 text-center">
              <div className="text-[10px] font-bold text-purple-200 truncate">
                Lv.{playState.levelConfig.levelNumber} · {playState.levelConfig.environment.name}
              </div>
              <div className="text-xs font-black truncate">{playState.levelConfig.title}</div>
            </div>

            <div className="flex items-center gap-1.5">
              {playState.secondsRemaining !== null && (
                <div
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-black tabular-nums border ${
                    playState.freezeSecondsRemaining > 0
                      ? 'bg-cyan-400/25 border-cyan-300 text-cyan-200'
                      : playState.secondsRemaining <= 15
                      ? 'bg-rose-500/40 border-rose-300 text-rose-100 animate-pulse'
                      : 'bg-purple-900/80 border-purple-300/30 text-white'
                  }`}
                >
                  {playState.freezeSecondsRemaining > 0 ? (
                    <Snowflake className="w-3.5 h-3.5 text-cyan-200" />
                  ) : (
                    <Clock className="w-3.5 h-3.5 text-amber-300" />
                  )}
                  <span>{playState.secondsRemaining}s</span>
                </div>
              )}

              <div className="flex items-center gap-1 bg-amber-400/20 border border-amber-300/40 px-2.5 py-1 rounded-xl text-xs font-black text-amber-300 tabular-nums">
                <Coins className="w-3.5 h-3.5" />
                <span>{profile.coins}</span>
              </div>
            </div>
          </header>

          {/* PURPLE CATEGORY COLLECTION BOXES */}
          <section className="px-2.5 pt-2 pb-1.5 bg-gradient-to-b from-[#4C1D95] to-[#3B0764]">
            <div
              className="grid gap-1.5"
              style={{
                gridTemplateColumns: `repeat(${playState.categories.length}, minmax(0, 1fr))`,
              }}
            >
              {playState.categories.map((cat) => {
                const def = OBJECT_CATEGORIES[cat.categoryId];
                return (
                  <div
                    key={cat.categoryId}
                    className={`rounded-2xl p-2 border-2 transition-all text-center relative overflow-hidden ${
                      cat.completed
                        ? 'bg-gradient-to-b from-purple-500 to-fuchsia-700 border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.45)]'
                        : 'bg-gradient-to-b from-[#7E22CE] to-[#581C87] border-purple-300/60 shadow-md'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1">
                      <CategoryIconSvg categoryId={cat.categoryId} className="w-4 h-4 shrink-0" />
                      <span className="text-[10px] font-black truncate">{def.shortLabel}</span>
                    </div>

                    <div className="mt-1 flex items-center justify-center gap-1">
                      {cat.completed ? (
                        <div className="flex items-center gap-0.5 text-amber-300">
                          <Star className="w-3 h-3 fill-amber-300" />
                          <Star className="w-3.5 h-3.5 fill-amber-300" />
                          <Star className="w-3 h-3 fill-amber-300" />
                        </div>
                      ) : (
                        <span className="text-xs font-black tabular-nums bg-purple-950/60 px-2 py-0.5 rounded-lg border border-purple-300/30">
                          {cat.collectedCount}/{cat.targetCount}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 7 (OR 8) COLLECTION SLOTS BAR DIRECTLY BELOW CATEGORY BOXES */}
            <div className="mt-2 bg-[#1E093E]/90 border-2 border-purple-400/45 rounded-2xl p-1.5 shadow-inner">
              <div
                className="grid gap-1.5"
                style={{
                  gridTemplateColumns: `repeat(${playState.maxSlots}, minmax(0, 1fr))`,
                }}
              >
                {Array.from({ length: playState.maxSlots }).map((_, idx) => {
                  const slotItem = playState.slots[idx];
                  return (
                    <button
                      type="button"
                      key={idx}
                      disabled={!removeModeActive || !slotItem}
                      onClick={() => handleSlotTapInRemoveMode(idx)}
                      className={`h-11 rounded-xl border flex items-center justify-center relative transition-all ${
                        !slotItem
                          ? 'bg-purple-950/70 border-purple-500/35 border-dashed'
                          : !slotItem.isMatch
                          ? 'bg-rose-500/30 border-rose-400 shadow-sm'
                          : 'bg-purple-400/25 border-purple-200/70 shadow-sm'
                      } ${removeModeActive && slotItem ? 'ring-2 ring-amber-300 animate-pulse cursor-pointer' : ''}`}
                    >
                      {slotItem && (
                        <div key={slotItem.objectId} className="w-8 h-8 p-0.5 animate-game-tile-pop">
                          <MessyObjectSvg spec={slotItem.spec} />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
              {removeModeActive && (
                <div className="text-center text-[10px] font-bold text-amber-300 mt-1">
                  Tap any slotted item to remove it &amp; free space
                </div>
              )}
            </div>
          </section>

          {/* INTERACTIVE CARTOON MESSY ROOM CANVAS */}
          <main className="relative flex-1 min-h-0 overflow-hidden bg-slate-900">
            <RoomBackdropSvg env={playState.levelConfig.environment} />

            {/* Freeze frost overlay */}
            {playState.freezeSecondsRemaining > 0 && (
              <div className="pointer-events-none absolute inset-0 z-30 border-4 border-cyan-300/80 bg-cyan-300/10" />
            )}

            {/* Category Celebration Callout */}
            {lastCompletedCatBanner && (
              <div className="pointer-events-none absolute top-3 inset-x-0 z-40 flex justify-center animate-badge-pop">
                <div className="bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 px-4 py-1.5 rounded-full text-xs font-black shadow-xl border-2 border-white">
                  ★ {lastCompletedCatBanner} ★
                </div>
              </div>
            )}

            {/* Floating Score / Combo Feedback */}
            {floatingFeedback && (
              <div
                key={floatingFeedback.id}
                className="pointer-events-none absolute top-12 inset-x-0 z-40 flex justify-center animate-float-up-points"
              >
                <span
                  className={`px-3 py-1 rounded-full text-xs font-black shadow-lg border ${
                    floatingFeedback.tone === 'bad'
                      ? 'bg-rose-600 text-white border-rose-200'
                      : floatingFeedback.tone === 'coin'
                      ? 'bg-amber-400 text-slate-950 border-white'
                      : 'bg-purple-700 text-white border-purple-200'
                  }`}
                >
                  {floatingFeedback.text}
                </span>
              </div>
            )}

            {/* Occluders (Cushions, Coffee Table, Rug Corner — tap to peek!) */}
            {playState.occluders.map((occ) => (
              <OccluderPropView
                key={occ.id}
                prop={occ}
                isPeeked={playState.peekedOccluderIds.includes(occ.id)}
                onPeek={() => handlePeekOccluder(occ.id)}
              />
            ))}

            {/* Scattered Household Objects */}
            {playState.objects.map((obj) => {
              if (obj.collected) return null;
              const isHighlighted = playState.highlightedObjectId === obj.objectId;
              return (
                <button
                  type="button"
                  key={obj.objectId}
                  onClick={() => handleObjectTap(obj.objectId)}
                  aria-label={obj.spec.name}
                  style={{
                    left: `${obj.xPct}%`,
                    top: `${obj.yPct}%`,
                    width: `${obj.spec.width}px`,
                    height: `${obj.spec.height}px`,
                    zIndex: isHighlighted ? 35 : obj.zIndex,
                    transform: `translate(-50%, -50%) rotate(${obj.rotationDeg}deg) scale(${
                      isHighlighted ? 1.24 : obj.scale
                    })`,
                  }}
                  className={`absolute transition-all duration-150 active:scale-75 hover:scale-110 cursor-pointer drop-shadow-[0_4px_4px_rgba(0,0,0,0.4)] ${
                    isHighlighted
                      ? 'ring-4 ring-amber-300 rounded-2xl bg-amber-300/30 animate-pulse'
                      : ''
                  }`}
                >
                  <MessyObjectSvg spec={obj.spec} specialKind={obj.specialKind} />
                </button>
              );
            })}
          </main>

          {/* BOTTOM 6-POWER-UP TOOLBAR */}
          <footer className="px-2 py-2 bg-[#230B4E] border-t border-purple-400/35 grid grid-cols-6 gap-1.5">
            {(
              [
                { key: 'hint' as const, label: 'Hint', icon: Lightbulb },
                { key: 'extraSlot' as const, label: '+Slot', icon: PlusSquare },
                { key: 'shuffle' as const, label: 'Shuffle', icon: Shuffle },
                { key: 'undo' as const, label: 'Undo', icon: Undo2 },
                { key: 'removeOne' as const, label: 'Remove', icon: Trash2 },
                { key: 'freezeTimer' as const, label: 'Freeze', icon: Snowflake },
              ]
            ).map((btn) => {
              const Icon = btn.icon;
              const count = profile.powerUps[btn.key] || 0;
              return (
                <button
                  key={btn.key}
                  onClick={() => usePowerUp(btn.key)}
                  className={`relative rounded-xl py-1.5 px-1 flex flex-col items-center justify-center border transition active:scale-95 ${
                    count > 0
                      ? 'bg-purple-800/80 hover:bg-purple-700 border-purple-300/40 text-white'
                      : 'bg-purple-950/60 border-white/15 text-purple-300/60'
                  }`}
                >
                  <span className="absolute -top-1.5 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-amber-400 text-slate-950 text-[9px] font-black flex items-center justify-center">
                    {count}
                  </span>
                  <Icon className="w-4 h-4" />
                  <span className="text-[9px] font-bold mt-0.5 truncate w-full text-center">{btn.label}</span>
                </button>
              );
            })}
          </footer>

          {/* ================================================================= */}
          {/* LEVEL WON CELEBRATION MODAL                                       */}
          {/* ================================================================= */}
          {playState.status === 'won' && winCoinsBreakdown && (
            <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="w-full max-w-sm rounded-[28px] bg-gradient-to-b from-[#6D28D9] to-[#3B0764] border-2 border-amber-300 p-5 text-center text-white shadow-2xl animate-badge-pop">
                <div className="flex items-center justify-center gap-2 mb-2">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`w-10 h-10 ${
                        s <= winCoinsBreakdown.stars
                          ? 'text-amber-300 fill-amber-300 drop-shadow-[0_0_10px_rgba(251,191,36,0.7)]'
                          : 'text-purple-900'
                      }`}
                    />
                  ))}
                </div>
                <h2 className="text-2xl font-black">Room Sparkles!</h2>
                <p className="text-xs text-purple-200 mt-0.5">
                  Level {playState.levelConfig.levelNumber} Complete · Score {playState.score}
                </p>

                <div className="mt-4 rounded-2xl bg-purple-950/70 border border-purple-300/30 p-3 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-purple-200">Level Reward</span>
                    <span className="font-black text-amber-300">+{winCoinsBreakdown.base} Coins</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-purple-200">Star Mastery Bonus</span>
                    <span className="font-black text-amber-300">+{winCoinsBreakdown.starBonus} Coins</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-purple-200">Win Streak Bonus</span>
                    <span className="font-black text-amber-300">+{winCoinsBreakdown.streakBonus} Coins</span>
                  </div>
                  <div className="border-t border-white/15 pt-1.5 flex justify-between text-sm font-black">
                    <span>Total Earned</span>
                    <span className="text-amber-300">+{winCoinsBreakdown.total} Coins</span>
                  </div>
                </div>

                <button
                  onClick={handleNextLevelFromWin}
                  className="w-full mt-4 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-black text-sm shadow-lg active:scale-95 transition"
                >
                  Next Level →
                </button>
                <button
                  onClick={() => setScreen('menu')}
                  className="w-full mt-2 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-xs font-bold"
                >
                  Back to Menu
                </button>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* GAME OVER MODAL (SLOTS FULL OR TIME UP)                           */}
          {/* ================================================================= */}
          {(playState.status === 'lost_slots_full' || playState.status === 'lost_time_up') && (
            <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="w-full max-w-sm rounded-[28px] bg-gradient-to-b from-[#581C87] to-[#2E1065] border-2 border-rose-300/60 p-5 text-center text-white shadow-2xl">
                <h2 className="text-2xl font-black text-rose-200">
                  {playState.status === 'lost_slots_full' ? 'Collection Slots Full!' : 'Time Is Up!'}
                </h2>
                <p className="text-xs text-purple-200 mt-1">
                  {playState.status === 'lost_slots_full'
                    ? 'Watch an optional Ad to clear wrong items & unlock Extra Space, or retry cleanly.'
                    : 'Watch an optional Ad for +30s Extra Time, or try this room again.'}
                </p>

                <button
                  onClick={() => handleWatchAd('continue_failed_level')}
                  disabled={adBusy}
                  className="w-full mt-4 py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-black text-sm shadow-lg active:scale-95 transition flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{adBusy ? 'Loading Ad...' : 'Watch Ad & Continue'}</span>
                </button>

                <button
                  onClick={handleRetryAfterLoss}
                  className="w-full mt-2.5 py-3 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/25 text-sm font-black flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Retry Level</span>
                </button>

                <button
                  onClick={() => setScreen('menu')}
                  className="w-full mt-2 py-2 text-xs font-bold text-purple-200 hover:text-white"
                >
                  Return to Menu
                </button>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* PAUSE MENU OVERLAY                                                */}
          {/* ================================================================= */}
          {isPaused && playState.status === 'playing' && (
            <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="w-full max-w-xs rounded-[28px] bg-gradient-to-b from-[#6D28D9] to-[#3B0764] border-2 border-purple-300/60 p-5 text-center text-white shadow-2xl space-y-2.5">
                <h3 className="text-xl font-black">Game Paused</h3>
                <button
                  onClick={() => setIsPaused(false)}
                  className="w-full py-3 rounded-2xl bg-amber-400 text-slate-950 font-black text-sm"
                >
                  Resume
                </button>
                <button
                  onClick={() => startLevel(playState.levelConfig.levelNumber)}
                  className="w-full py-2.5 rounded-2xl bg-white/15 text-sm font-bold"
                >
                  Restart Level
                </button>
                <button
                  onClick={() => setShowSettingsModal(true)}
                  className="w-full py-2.5 rounded-2xl bg-white/15 text-sm font-bold"
                >
                  Settings &amp; Audio
                </button>
                <button
                  onClick={() => {
                    setIsPaused(false);
                    setScreen('menu');
                  }}
                  className="w-full py-2.5 rounded-2xl bg-white/10 text-xs font-bold text-purple-200"
                >
                  Save &amp; Exit to Menu
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* 5. COIN SHOP & FREE AD BOOSTERS SCREEN                              */}
      {/* =================================================================== */}
      {screen === 'shop' && (
        <div className="flex-1 flex flex-col max-w-md w-full mx-auto overflow-hidden">
          <div className="px-4 py-3 bg-white border-b border-purple-200 flex items-center justify-between">
            <button onClick={() => setScreen('menu')} className="w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center text-purple-900">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h2 className="font-black text-sm text-slate-900">Coin Shop &amp; Boosters</h2>
            <div className="flex items-center gap-1 bg-amber-100 px-2.5 py-1 rounded-xl text-xs font-black text-amber-800">
              <Coins className="w-3.5 h-3.5" /> {profile.coins}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
            {/* Rewarded Ad Quick Earners */}
            <div className="rounded-2xl bg-gradient-to-r from-purple-700 to-indigo-700 text-white p-3.5 space-y-2 shadow-md">
              <div className="text-xs font-black">Free Rewards via Optional AdMob Video</div>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  disabled={adBusy}
                  onClick={() => handleWatchAd('free_hint')}
                  className="py-2 px-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-[10px] font-black"
                >
                  Ad → +1 Hint
                </button>
                <button
                  disabled={adBusy}
                  onClick={() => handleWatchAd('extra_slot')}
                  className="py-2 px-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-[10px] font-black"
                >
                  Ad → +1 Slot
                </button>
                <button
                  disabled={adBusy}
                  onClick={() => handleWatchAd('bonus_coins')}
                  className="py-2 px-1.5 rounded-xl bg-amber-400 text-slate-950 text-[10px] font-black"
                >
                  Ad → +80 Coins
                </button>
              </div>
            </div>

            {POWERUP_SHOP_CATALOG.map((item) => (
              <div
                key={item.key}
                className="rounded-2xl bg-white border border-purple-200 p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-black text-slate-900">
                    {item.title} <span className="text-purple-700">({profile.powerUps[item.key] || 0})</span>
                  </div>
                  <div className="text-[11px] text-slate-500">{item.description}</div>
                </div>
                <button
                  onClick={() => handleBuyPowerUp(item.key, item.costCoins, item.title)}
                  className="shrink-0 px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black"
                >
                  {item.costCoins} Coins
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 6. 7-DAY REWARDS CALENDAR SCREEN                                    */}
      {/* =================================================================== */}
      {screen === 'daily_rewards' && (
        <div className="flex-1 flex flex-col max-w-md w-full mx-auto overflow-hidden">
          <div className="px-4 py-3 bg-white border-b border-purple-200 flex items-center justify-between">
            <button onClick={() => setScreen('menu')} className="w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center text-purple-900">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h2 className="font-black text-sm text-slate-900">7-Day Login Rewards</h2>
            <div className="text-xs font-black text-amber-700 bg-amber-100 px-2.5 py-1 rounded-xl">
              {profile.coins} Coins
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              {SEVEN_DAY_CALENDAR_REWARDS.map((r) => {
                const claimed = r.day <= profile.dailyCalendarDay;
                const isNext = r.day === (profile.dailyCalendarDay % 7) + 1;
                return (
                  <div
                    key={r.day}
                    className={`rounded-2xl p-3 border text-center ${
                      r.day === 7 ? 'col-span-2' : ''
                    } ${
                      claimed
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : isNext && canClaimDaily
                        ? 'bg-purple-700 border-amber-300 text-white shadow-md'
                        : 'bg-white border-purple-200 text-slate-700'
                    }`}
                  >
                    <div className="text-[11px] font-black uppercase">Day {r.day}</div>
                    <div className="text-xs font-bold mt-1">{r.label}</div>
                    {claimed && <CheckCircle2 className="w-4 h-4 text-emerald-600 mx-auto mt-1" />}
                  </div>
                );
              })}
            </div>

            {dailyRewardAdError && canClaimDaily && (
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-800">
                {dailyRewardAdError}
              </div>
            )}

            <button
              onClick={() => {
                void handleClaimCalendarReward();
              }}
              disabled={!canClaimDaily || adBusy}
              className={`w-full py-3.5 rounded-2xl font-black text-sm shadow-md ${
                canClaimDaily
                  ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 active:scale-95 disabled:opacity-60'
                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
              }`}
            >
              {adBusy
                ? 'Watching Ad...'
                : canClaimDaily
                ? dailyRewardAdError
                  ? 'Retry Ad & Claim Today’s Reward'
                  : 'Watch Ad & Claim Today’s Reward'
                : 'Already Claimed Today'}
            </button>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 7. CHALLENGES, BADGES & LEADERBOARD SCREEN                          */}
      {/* =================================================================== */}
      {screen === 'challenges' && (
        <div className="flex-1 flex flex-col max-w-md w-full mx-auto overflow-hidden">
          <div className="px-4 py-3 bg-white border-b border-purple-200 flex items-center justify-between">
            <button onClick={() => setScreen('menu')} className="w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center text-purple-900">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h2 className="font-black text-sm text-slate-900">Challenges &amp; Badges</h2>
            <span className="text-xs font-black text-purple-700">Streak {profile.winStreak}</span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-purple-900 mb-2">Weekly Challenges</h3>
              <div className="space-y-2">
                {profile.weeklyChallenges.map((ch) => {
                  const ready = ch.progress >= ch.target && !ch.claimed;
                  return (
                    <div key={ch.id} className="rounded-2xl bg-white border border-purple-200 p-3 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-black text-slate-900">{ch.title}</div>
                        <div className="text-[11px] text-slate-500">{Math.min(ch.progress, ch.target)} / {ch.target}</div>
                      </div>
                      <button
                        disabled={!ready}
                        onClick={() => {
                          setProfile((p) => ({
                            ...p,
                            coins: p.coins + ch.rewardCoins,
                            weeklyChallenges: p.weeklyChallenges.map((c) => (c.id === ch.id ? { ...c, claimed: true } : c)),
                          }));
                          setToast(`+${ch.rewardCoins} Coins claimed!`);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-black ${
                          ch.claimed ? 'bg-emerald-100 text-emerald-700' : ready ? 'bg-amber-400 text-slate-950' : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        {ch.claimed ? 'Done' : `+${ch.rewardCoins}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-purple-900 mb-2">Achievement Badges</h3>
              <div className="space-y-2">
                {profile.achievements.map((ach) => {
                  const ready = ach.unlocked && !ach.claimed;
                  return (
                    <div key={ach.id} className="rounded-2xl bg-white border border-purple-200 p-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <Award className={`w-5 h-5 ${ach.unlocked ? 'text-amber-500' : 'text-slate-300'}`} />
                        <div>
                          <div className="text-xs font-black text-slate-900">{ach.title}</div>
                          <div className="text-[11px] text-slate-500">{ach.description}</div>
                        </div>
                      </div>
                      <button
                        disabled={!ready}
                        onClick={() => {
                          setProfile((p) => ({
                            ...p,
                            coins: p.coins + ach.rewardCoins,
                            achievements: p.achievements.map((a) => (a.id === ach.id ? { ...a, claimed: true } : a)),
                          }));
                          setToast(`+${ach.rewardCoins} Badge Coins claimed!`);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-black ${
                          ach.claimed ? 'bg-emerald-100 text-emerald-700' : ready ? 'bg-amber-400 text-slate-950' : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        {ach.claimed ? 'Claimed' : `+${ach.rewardCoins}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-purple-900 mb-2">Leaderboard</h3>
              {profile.leaderboard.length === 0 ? (
                <div className="rounded-2xl bg-white border border-purple-200 p-4 text-center text-xs text-slate-500">
                  Complete your first room to record your high score!
                </div>
              ) : (
                profile.leaderboard.map((entry, idx) => (
                  <div key={idx} className="rounded-xl bg-white border border-purple-200 px-3 py-2 flex items-center justify-between text-xs mb-1.5">
                    <span className="font-black text-slate-900">#{idx + 1} {entry.playerName} (Lv.{entry.level})</span>
                    <span className="font-black text-purple-700 tabular-nums">{entry.score.toLocaleString()} pts</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 8. UNLOCKABLE ROOM THEMES & OBJECT COLLECTION SCREEN                */}
      {/* =================================================================== */}
      {screen === 'collection' && (
        <div className="flex-1 flex flex-col max-w-md w-full mx-auto overflow-hidden">
          <div className="px-4 py-3 bg-white border-b border-purple-200 flex items-center justify-between">
            <button onClick={() => setScreen('menu')} className="w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center text-purple-900">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h2 className="font-black text-sm text-slate-900">Room Themes &amp; Collection</h2>
            <div className="text-xs font-black text-amber-700">{profile.coins} Coins</div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-purple-900 mb-2">Unlockable Room Themes</h3>
              <div className="grid grid-cols-2 gap-2">
                {ROOM_ENVIRONMENTS.map((env) => {
                  const unlocked = profile.unlockedThemes.includes(env.id);
                  const active = profile.selectedThemeOverride === env.id;
                  return (
                    <div key={env.id} className="rounded-2xl bg-white border border-purple-200 p-3 flex flex-col justify-between">
                      <div>
                        <div className="w-full h-3 rounded-full mb-2" style={{ background: `linear-gradient(90deg, ${env.wallTop}, ${env.accentColor})` }} />
                        <div className="text-xs font-black text-slate-900">{env.name}</div>
                      </div>
                      <button
                        onClick={() => {
                          if (unlocked) {
                            setProfile((p) => ({
                              ...p,
                              selectedThemeOverride: active ? null : env.id,
                            }));
                          } else if (profile.coins >= env.unlockCostCoins) {
                            setProfile((p) => ({
                              ...p,
                              coins: p.coins - env.unlockCostCoins,
                              unlockedThemes: [...p.unlockedThemes, env.id],
                              selectedThemeOverride: env.id,
                            }));
                            setToast(`Unlocked ${env.name} theme!`);
                          } else {
                            setToast(`Need ${env.unlockCostCoins} Coins to unlock ${env.name}.`);
                          }
                        }}
                        className={`mt-2 w-full py-1.5 rounded-xl text-[11px] font-black ${
                          active
                            ? 'bg-emerald-600 text-white'
                            : unlocked
                            ? 'bg-purple-100 text-purple-900'
                            : 'bg-amber-400 text-slate-950'
                        }`}
                      >
                        {active ? 'Active Theme' : unlocked ? 'Use Theme' : `Unlock ${env.unlockCostCoins}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-purple-900 mb-2">
                Discovered Objects ({profile.discoveredObjectKeys.length}/{OBJECT_CATALOG.length})
              </h3>
              <div className="grid grid-cols-5 gap-2">
                {OBJECT_CATALOG.map((obj) => {
                  const found = profile.discoveredObjectKeys.includes(obj.key);
                  return (
                    <div
                      key={obj.key}
                      title={found ? obj.name : 'Undiscovered'}
                      className={`rounded-xl p-1.5 border flex flex-col items-center ${
                        found ? 'bg-white border-purple-200' : 'bg-slate-200/70 border-slate-300 opacity-50'
                      }`}
                    >
                      <div className="w-8 h-8">
                        <MessyObjectSvg spec={obj} />
                      </div>
                      <span className="text-[8px] font-bold text-center truncate w-full mt-0.5">
                        {found ? obj.name : '???'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 9. SETTINGS MODAL                                                   */}
      {/* =================================================================== */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xs rounded-[28px] bg-white text-slate-900 p-5 shadow-2xl border-2 border-purple-200 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-base">Messy Room Settings</h3>
              <button onClick={() => setShowSettingsModal(false)} className="w-8 h-8 rounded-xl bg-purple-100 flex items-center justify-center">
                <X className="w-4 h-4 text-purple-900" />
              </button>
            </div>

            <button
              onClick={() =>
                setProfile((p) => ({
                  ...p,
                  settings: { ...p.settings, soundEnabled: !p.settings.soundEnabled },
                }))
              }
              className="w-full rounded-2xl p-3 bg-purple-50 border border-purple-200 flex items-center justify-between text-xs font-black"
            >
              <span className="flex items-center gap-2">
                {profile.settings.soundEnabled ? <Volume2 className="w-4 h-4 text-purple-700" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
                Sound Effects
              </span>
              <span>{profile.settings.soundEnabled ? 'ON' : 'OFF'}</span>
            </button>

            <button
              onClick={() =>
                setProfile((p) => ({
                  ...p,
                  settings: { ...p.settings, musicEnabled: !p.settings.musicEnabled },
                }))
              }
              className="w-full rounded-2xl p-3 bg-purple-50 border border-purple-200 flex items-center justify-between text-xs font-black"
            >
              <span className="flex items-center gap-2">
                <Music className="w-4 h-4 text-purple-700" />
                Background Music
              </span>
              <span>{profile.settings.musicEnabled ? 'ON' : 'OFF'}</span>
            </button>

            <button
              onClick={() =>
                setProfile((p) => ({
                  ...p,
                  settings: { ...p.settings, vibrationEnabled: !p.settings.vibrationEnabled },
                }))
              }
              className="w-full rounded-2xl p-3 bg-purple-50 border border-purple-200 flex items-center justify-between text-xs font-black"
            >
              <span className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-purple-700" />
                Haptic Vibration
              </span>
              <span>{profile.settings.vibrationEnabled ? 'ON' : 'OFF'}</span>
            </button>

            <div className="rounded-xl bg-slate-100 p-2.5 text-[11px] text-slate-600">
              In-game Messy Room Coins are virtual game currency only (not withdrawable cash). AdMob SDK:{' '}
              <strong>{nativeAdsReady ? (isTestModeAds ? 'Google Test IDs' : 'Live Production') : 'Android Native Bridge Required'}</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

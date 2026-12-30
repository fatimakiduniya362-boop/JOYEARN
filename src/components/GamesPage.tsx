import React, { useMemo, useState } from 'react';
import { CheckCircle2, Loader2, Play, Plus, Sparkles, Star, Trophy, X } from 'lucide-react';
import { AppUser } from '../types';
import { AdBannerSlot } from './AdBannerSlot';
import { soundService } from '../services/soundService';
import { ArcadeArtworkId, GameArcadeArtwork } from './GameArcadeArtwork';
import { GameId, GameTaskItem } from '../services/gameTasksService';

export type StandaloneGameTarget =
  | 'treasure_maze'
  | 'block_blast'
  | 'messy_room'
  | 'cannon_blast'
  | 'ludo'
  | 'wheel'
  | 'garden'
  | 'kids'
  | 'car_racing'
  | 'candy_ball_rush';

export type MiniGameTarget = 'match' | 'puzzle' | 'memory';

interface GamesPageProps {
  seniorMode: boolean;
  userUid?: string | null;
  userEmail?: string | null;
  currentUser?: AppUser | null;
  points?: number;
  hasAdFree?: boolean;
  reducedMotion?: boolean;
  onBackToHome: () => void;
  onOpenWallet?: () => void;
  onOpenNotifications?: () => void;
  onOpenProfile?: () => void;
  unreadNotificationCount?: number;
  gameProgressVersion?: number;
  gameTasks?: GameTaskItem[];
  onClaimGameTask?: (taskId: string) => void;
  claimingGameTaskId?: string | null;
  onLaunchStandaloneGame: (target: StandaloneGameTarget) => void;
  onLaunchMiniGame: (target: MiniGameTarget) => void;
}

interface ArcadeGameCard {
  id: ArcadeArtworkId;
  title: string;
  urduTitle: string;
  isTreasureHighlight?: boolean;
  action: () => void;
}

const HEADER_ARTWORK_SRC = '/assets/aistudio/JoyEarn_Fantasy_Games_Arcade_a787ad59.png';

export const GamesPage: React.FC<GamesPageProps> = ({
  seniorMode,
  userEmail = null,
  points = 0,
  hasAdFree = false,
  reducedMotion = false,
  onBackToHome,
  onOpenWallet,
  gameTasks = [],
  onClaimGameTask,
  claimingGameTaskId = null,
  onLaunchStandaloneGame,
  onLaunchMiniGame,
}) => {
  const [showQuestsModal, setShowQuestsModal] = useState(false);

  const readyQuestsCount = useMemo(
    () => gameTasks.filter((t) => t.status === 'ready_to_claim').length,
    [gameTasks]
  );

  const launchGameById = (gameId: GameId) => {
    setShowQuestsModal(false);
    soundService.playClick();
    if (gameId === 'garden_match') {
      onLaunchMiniGame('match');
    } else if (gameId === 'animal_puzzle') {
      onLaunchMiniGame('puzzle');
    } else if (gameId === 'rainbow_memory') {
      onLaunchMiniGame('memory');
    } else if (gameId === 'lucky_wheel') {
      onLaunchStandaloneGame('wheel');
    } else {
      onLaunchStandaloneGame(gameId);
    }
  };
  const games: ArcadeGameCard[] = useMemo(
    () => [
      {
        id: 'candy_ball_rush',
        title: 'Candy Ball Rush 3D',
        urduTitle: 'کینڈی بال رش 3D',
        isTreasureHighlight: true,
        action: () => onLaunchStandaloneGame('candy_ball_rush'),
      },
      {
        id: 'car_racing',
        title: 'JoyEarn Car Racing',
        urduTitle: 'جوائے ارن کار ریسنگ',
        isTreasureHighlight: true,
        action: () => onLaunchStandaloneGame('car_racing'),
      },
      {
        id: 'treasure_maze',
        title: 'Treasure Maze Escape',
        urduTitle: 'خزانہ بھول بھلیاں',
        isTreasureHighlight: true,
        action: () => onLaunchStandaloneGame('treasure_maze'),
      },
      {
        id: 'block_blast',
        title: 'Block Blast 8×8',
        urduTitle: 'بلاک بلاسٹ',
        action: () => onLaunchStandaloneGame('block_blast'),
      },
      {
        id: 'messy_room',
        title: 'Messy Room – Find & Sort',
        urduTitle: 'میسی روم سورٹ',
        action: () => onLaunchStandaloneGame('messy_room'),
      },
      {
        id: 'cannon_blast',
        title: 'Cannon Blast 3D',
        urduTitle: 'کینن بلاسٹ',
        isTreasureHighlight: true,
        action: () => onLaunchStandaloneGame('cannon_blast'),
      },
      {
        id: 'ludo',
        title: 'JoyLudo Royal',
        urduTitle: 'جوائے لڈو',
        action: () => onLaunchStandaloneGame('ludo'),
      },
      {
        id: 'garden_match',
        title: 'Cute Garden Match',
        urduTitle: 'گارڈن میچ',
        action: () => onLaunchMiniGame('match'),
      },
      {
        id: 'animal_puzzle',
        title: 'Happy Animal Puzzle',
        urduTitle: 'اینیمل پزل',
        action: () => onLaunchMiniGame('puzzle'),
      },
      {
        id: 'rainbow_memory',
        title: 'Rainbow Memory',
        urduTitle: 'رینبو میموری',
        action: () => onLaunchMiniGame('memory'),
      },
      {
        id: 'lucky_wheel',
        title: 'Lucky Joy Wheel',
        urduTitle: 'لکی وہیل',
        isTreasureHighlight: true,
        action: () => onLaunchStandaloneGame('wheel'),
      },
      {
        id: 'virtual_garden',
        title: 'Joy Virtual Garden',
        urduTitle: 'ورچوئل گارڈن',
        action: () => onLaunchStandaloneGame('garden'),
      },
      {
        id: 'kids',
        title: 'Kids Fun Zone',
        urduTitle: 'بچوں کا فن زون',
        action: () => onLaunchStandaloneGame('kids'),
      },
    ],
    [onLaunchMiniGame, onLaunchStandaloneGame]
  );

  const handleOpenGame = (launch: () => void) => {
    soundService.playClick();
    launch();
  };

  return (
    <div
      className={`min-h-screen w-full bg-gradient-to-b from-[#081b76] via-[#0a1352] to-[#060934] text-white pb-8 relative overflow-x-hidden ${
        !reducedMotion ? 'animate-arcade-screen-in' : ''
      }`}
    >
      {/* Subtle Cosmic Starry Glow Backdrop */}
      {!reducedMotion && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
          <div className="absolute top-[28%] left-[12%] w-1.5 h-1.5 rounded-full bg-amber-200/70 animate-pulse" />
          <div
            className="absolute top-[42%] right-[14%] w-2 h-2 rounded-full bg-cyan-300/60 animate-pulse"
            style={{ animationDelay: '0.8s' }}
          />
          <div
            className="absolute bottom-[25%] left-[22%] w-1.5 h-1.5 rounded-full bg-fuchsia-300/60 animate-pulse"
            style={{ animationDelay: '1.4s' }}
          />
        </div>
      )}

      <div className="relative z-10 max-w-md mx-auto">
        {/* TOP FANTASY CASTLES + JOYEARN CROWN + GAMES RIBBON + PLAY & EARN BANNER */}
        <header
          className="relative w-full aspect-[1024/428] overflow-hidden select-none"
          style={{
            backgroundImage: `url('${HEADER_ARTWORK_SRC}')`,
            backgroundSize: '100% auto',
            backgroundPosition: 'top center',
            backgroundRepeat: 'no-repeat',
          }}
        >
          {/* Seamless bottom fade into the deep blue arcade canvas */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[#081b76] to-transparent" />

          {/* Interactive Top-Left Gold Back Button (<) */}
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onBackToHome();
            }}
            aria-label="Back to Home"
            className="absolute top-[5%] left-[3.5%] w-[12%] h-[28%] rounded-full active:scale-90 transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          />

          {/* Interactive Top-Left Quests Trophy Pill */}
          {gameTasks.length > 0 && (
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setShowQuestsModal(true);
              }}
              aria-label={seniorMode ? 'گیم کویسٹس دیکھیں' : 'Open Game Quests'}
              className="absolute top-[6.8%] left-[17%] h-[21%] px-2.5 rounded-full bg-gradient-to-b from-[#3f168f] via-[#2b0d6a] to-[#1a0548] border-[1.5px] border-[#ffd85c] shadow-[0_3px_12px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.3)] flex items-center gap-1.5 active:scale-95 transition-transform duration-150"
            >
              <Trophy className="w-3.5 h-3.5 text-[#ffd85c] shrink-0" />
              <span className="text-[11px] font-black text-white tracking-tight">
                {seniorMode ? 'کویسٹس' : 'Quests'}
              </span>
              {readyQuestsCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-black leading-none">
                  {readyQuestsCount}
                </span>
              )}
            </button>
          )}

          {/* Interactive Top-Right Live Points Balance Pill */}
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onOpenWallet?.();
            }}
            aria-label={`Wallet Balance ${points.toLocaleString()} Points`}
            className="absolute top-[6.8%] right-[3%] min-w-[28.5%] h-[21%] rounded-full bg-gradient-to-b from-[#3f168f] via-[#2b0d6a] to-[#1a0548] border-[1.5px] border-[#ffd85c] shadow-[0_3px_12px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.3)] px-1 flex items-center justify-between gap-1.5 active:scale-95 transition-transform duration-150"
          >
            <span className="w-6 h-6 rounded-full bg-gradient-to-b from-[#fff08a] to-[#e08900] border border-[#fff7c2] flex items-center justify-center shrink-0 shadow-xs">
              <Star className="w-3.5 h-3.5 text-[#8a3e00] fill-[#fff7c2]" />
            </span>
            <span className="text-[13px] font-black text-white tabular-nums tracking-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
              {points.toLocaleString()}
            </span>
            <span className="w-6 h-6 rounded-full bg-gradient-to-b from-[#6ef57d] to-[#16a34a] border border-[#bbf7d0] flex items-center justify-center shrink-0 shadow-xs">
              <Plus className="w-3.5 h-3.5 text-white stroke-[3]" />
            </span>
          </button>
        </header>

        {/* 2-COLUMN FANTASY GAME CARDS GRID (ARTWORK + TITLE + PLAY NOW BUTTON ONLY) */}
        <main className="px-3 pt-1 space-y-5">
          <div className="grid grid-cols-2 gap-3">
            {games.map((game, idx) => (
              <div
                key={game.id}
                style={!reducedMotion ? { animationDelay: `${Math.min(idx, 10) * 45}ms` } : undefined}
                className={`relative rounded-[18px] p-[2.5px] bg-gradient-to-br from-[#fff296] via-[#ffb124] to-[#b548f8] shadow-[0_8px_20px_rgba(3,5,32,0.82),0_0_16px_rgba(255,186,42,0.24)] ${
                  !reducedMotion ? 'animate-arcade-card-enter' : ''
                }`}
              >
                {/* Soft Border Glow Layer */}
                {!reducedMotion && (
                  <div
                    className="pointer-events-none absolute -inset-[1px] rounded-[19px] border border-amber-200/50 animate-arcade-border-glow"
                    aria-hidden="true"
                  />
                )}

                {/* Corner Gold Sparkle Accent on Featured/Treasure Cards */}
                {game.isTreasureHighlight && !reducedMotion && (
                  <span
                    className="pointer-events-none absolute -top-1.5 -right-1.5 z-20 w-4 h-4 flex items-center justify-center animate-pulse"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 16 16" className="w-4 h-4 drop-shadow-[0_0_5px_rgba(253,224,71,0.9)]">
                      <path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" fill="#fef08a" />
                    </svg>
                  </span>
                )}

                {/* Card Interior */}
                <div className="relative h-[146px] sm:h-[156px] w-full rounded-[15.5px] overflow-hidden bg-[#13083d] flex flex-col justify-end">
                  {/* Full-bleed Custom Fantasy Artwork */}
                  <div className="absolute inset-0 z-0">
                    <GameArcadeArtwork gameId={game.id} reducedMotion={reducedMotion} />
                  </div>

                  {/* Middle-Right Stylized Game Title */}
                  <div className="relative z-10 px-2.5 pt-3 flex justify-end items-center flex-1">
                    <h2
                      className="text-right font-black uppercase tracking-tight leading-[1.06] text-[14.5px] sm:text-[15.5px] max-w-[66%] text-white"
                      style={{
                        textShadow:
                          '0 2px 0 #1f084d, 1px 0 0 #1f084d, -1px 0 0 #1f084d, 0 -1px 0 #1f084d, 0 3px 8px rgba(0,0,0,0.9)',
                      }}
                    >
                      {seniorMode ? game.urduTitle : game.title}
                    </h2>
                  </div>

                  {/* Bottom Centered Glossy Gold Play Now Pill Button */}
                  <div className="relative z-10 pb-2 px-2 flex justify-center">
                    <button
                      type="button"
                      onClick={() => handleOpenGame(game.action)}
                      aria-label={`Play ${game.title}`}
                      className="relative overflow-hidden h-[32px] min-w-[116px] px-4 rounded-full bg-gradient-to-b from-[#fff07a] via-[#ffb91e] to-[#df6f00] border-[1.5px] border-[#fff7bf] shadow-[0_4px_10px_rgba(0,0,0,0.65),inset_0_1px_1px_rgba(255,255,255,0.85)] flex items-center justify-center gap-1.5 active:scale-95 transition-transform duration-150 cursor-pointer"
                    >
                      {/* Animated Sheen Sweep */}
                      {!reducedMotion && (
                        <span
                          className="pointer-events-none absolute inset-y-0 w-7 bg-white/45 blur-[2px] animate-arcade-gold-shine"
                          style={{ animationDelay: `${(idx % 4) * 0.45}s` }}
                          aria-hidden="true"
                        />
                      )}
                      <Play className="w-3.5 h-3.5 text-white fill-white drop-shadow-[0_1px_1px_rgba(88,28,0,0.9)] shrink-0 relative z-10" />
                      <span
                        className="text-[13px] font-black text-white tracking-tight relative z-10"
                        style={{
                          textShadow:
                            '0 1px 2px rgba(78,24,0,0.95), 0 0 1px rgba(78,24,0,0.95)',
                        }}
                      >
                        {seniorMode ? 'کھیلیں' : 'Play Now'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* AdMob Native & Banner Slots cleanly separated below the arcade cards */}
          <div className="space-y-3 pt-1">
            <AdBannerSlot
              placement="games"
              variant="native_card"
              userEmail={userEmail}
              hasAdFree={hasAdFree}
              seniorMode={seniorMode}
            />
            <AdBannerSlot
              placement="games"
              variant="adaptive_banner"
              userEmail={userEmail}
              hasAdFree={hasAdFree}
              seniorMode={seniorMode}
            />
          </div>
        </main>
      </div>

      {/* Daily & Weekly Game Quests Modal Overlay */}
      {showQuestsModal && gameTasks.length > 0 && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label={seniorMode ? 'روزانہ اور ہفتہ وار گیم کویسٹس' : 'Daily & Weekly Game Quests'}
        >
          <div className="w-full max-w-md max-h-[85vh] bg-gradient-to-b from-[#17124e] via-[#110c3c] to-[#0b0729] border-2 border-[#ffd85c]/70 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-white">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-[#221968]/80">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-amber-400/20 border border-amber-300/50 flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h3 className="font-black text-base tracking-tight">
                    {seniorMode ? 'روزانہ اور ہفتہ وار گیم کویسٹس' : 'Daily & Weekly Game Quests'}
                  </h3>
                  <p className="text-[11px] text-indigo-200 font-medium">
                    {seniorMode
                      ? 'گیمز کھیلیں اور تصدیق شدہ پوائنٹس حاصل کریں'
                      : 'Complete goals inside any JoyEarn game to claim points'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowQuestsModal(false)}
                aria-label="Close Quests"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 overflow-y-auto">
              {gameTasks.map((task) => {
                const pct = Math.min(100, Math.round((task.currentProgress / Math.max(1, task.targetProgress)) * 100));
                const isClaiming = claimingGameTaskId === task.id;
                return (
                  <div
                    key={task.id}
                    className="rounded-2xl p-3.5 bg-white/5 border border-white/15 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span className="text-2xl leading-none shrink-0 mt-0.5">{task.gameEmoji}</span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/30 text-indigo-200 border border-indigo-400/30">
                              {task.gameName} • {task.cadence}
                            </span>
                            {task.isNew && (
                              <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950">
                                NEW
                              </span>
                            )}
                          </div>
                          <h4 className="font-bold text-sm text-white mt-1 leading-snug">{task.title}</h4>
                          <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">{task.instructions}</p>
                        </div>
                      </div>
                      <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/50 text-amber-200 font-black text-xs">
                        <Sparkles className="w-3 h-3" />+{task.rewardPoints}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-bold text-indigo-200">
                        <span>Progress</span>
                        <span className="tabular-nums">
                          {Math.min(task.currentProgress, task.targetProgress)} / {task.targetProgress}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            task.status === 'claimed'
                              ? 'bg-emerald-400'
                              : task.status === 'ready_to_claim'
                              ? 'bg-amber-400'
                              : 'bg-indigo-400'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex justify-end">
                      {task.status === 'claimed' ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-black">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {seniorMode ? 'حاصل شدہ' : 'Claimed'}
                        </span>
                      ) : task.status === 'ready_to_claim' ? (
                        <button
                          type="button"
                          disabled={isClaiming}
                          onClick={() => onClaimGameTask?.(task.id)}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-black shadow-md active:scale-95 transition-transform disabled:opacity-60"
                        >
                          {isClaiming ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                          {seniorMode ? 'پوائنٹس حاصل کریں' : `Claim +${task.rewardPoints} Pts`}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => launchGameById(task.gameId)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 text-xs font-black shadow-md active:scale-95 transition-transform"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          {seniorMode ? 'ابھی کھیلیں' : 'Play to Complete'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useMemo } from 'react';
import { Play, Plus, Star } from 'lucide-react';
import { AppUser } from '../types';
import { AdBannerSlot } from './AdBannerSlot';
import { soundService } from '../services/soundService';
import { ArcadeArtworkId, GameArcadeArtwork } from './GameArcadeArtwork';

export type StandaloneGameTarget =
  | 'treasure_maze'
  | 'block_blast'
  | 'messy_room'
  | 'cannon_blast'
  | 'ludo'
  | 'wheel'
  | 'garden'
  | 'kids';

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
  onLaunchStandaloneGame,
  onLaunchMiniGame,
}) => {
  const games: ArcadeGameCard[] = useMemo(
    () => [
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

          {/* AdMob Banner Slot cleanly separated below the arcade cards */}
          <div className="pt-1">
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
    </div>
  );
};

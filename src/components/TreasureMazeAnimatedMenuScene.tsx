import React from 'react';

export const TREASURE_MAZE_REFERENCE_ASSET =
  '/assets/aistudio/file_00000000dae48211a0e18da58347a68d_c765e85b.gif';

const MAZE_BACKDROP_SRC = '/assets/aistudio/maze_menu_backdrop.jpg';
const MAZE_BOY_SPRITE_SRC = '/assets/aistudio/maze_menu_boy.png';
const MAZE_CAT_SPRITE_SRC = '/assets/aistudio/maze_menu_cat.png';
const MAZE_COIN_SPRITE_SRC = '/assets/aistudio/maze_menu_coin.png';
const MAZE_DIAMOND_SPRITE_SRC = '/assets/aistudio/maze_menu_diamond.png';

interface TreasureMazeAnimatedMenuSceneProps {
  playerName: string;
  bestScore: number;
  coins: number;
  heartsLabel?: string;
  reducedMotion: boolean;
  onPlay: () => void;
  onOpenLevels: () => void;
  onOpenCoinsBonus: () => void;
  onOpenRules: () => void;
  onOpenSettings: () => void;
  onMoreGames: () => void;
  onDailyRewards: () => void;
  onSpinAndWin: () => void;
  onOpenScore: () => void;
  onOpenRewards: () => void;
}

const FLOATING_COINS = [
  { left: '0.6%', top: '56.4%', width: '8.0%', delay: '0s', showSparkles: true },
  { left: '4.1%', top: '41.0%', width: '6.5%', delay: '0.55s', showSparkles: true },
  { left: '11.2%', top: '50.2%', width: '3.6%', delay: '1.15s', showSparkles: false },
  { left: '48.6%', top: '20.4%', width: '5.5%', delay: '0.35s', showSparkles: true },
  { left: '51.0%', top: '43.1%', width: '3.6%', delay: '0.9s', showSparkles: false },
];

const FLOATING_DIAMONDS = [
  { left: '49.4%', top: '49.6%', width: '5.8%', delay: '0s' },
  { left: '67.4%', top: '50.8%', width: '3.5%', delay: '0.85s' },
  { left: '93.2%', top: '46.2%', width: '6.6%', delay: '0.42s' },
];

const MAGICAL_PARTICLES = [
  { top: '20%', left: '26%', size: 5, color: '#fef08a', delay: '0s' },
  { top: '28%', left: '46%', size: 6, color: '#ffffff', delay: '0.6s' },
  { top: '44%', left: '21%', size: 4, color: '#7dd3fc', delay: '1.2s' },
  { top: '54%', left: '43%', size: 5, color: '#fde047', delay: '0.4s' },
  { top: '25%', left: '56%', size: 4, color: '#f9a8d4', delay: '1.5s' },
  { top: '65%', left: '52%', size: 5, color: '#fef08a', delay: '0.9s' },
  { top: '50%', left: '88%', size: 6, color: '#fde047', delay: '1.7s' },
  { top: '59%', left: '95%', size: 4, color: '#ffffff', delay: '0.3s' },
  { top: '34%', left: '12%', size: 4, color: '#fef08a', delay: '2.0s' },
  { top: '69%', left: '84%', size: 5, color: '#fde047', delay: '1.1s' },
  { top: '56%', left: '91%', size: 5, color: '#f9a8d4', delay: '0.7s' },
];

interface BackdropCutoutButtonProps {
  leftPct: number;
  topPct: number;
  widthPct: number;
  heightPct: number;
  roundedClass: string;
  label: string;
  onClick: () => void;
  className?: string;
  children?: React.ReactNode;
}

/**
 * Renders an exact sub-pixel-aligned interactive button cutout from the approved
 * reference design so hover, press-down, and glow animations move the real
 * 3D artwork button without altering any pixel of its design.
 */
const BackdropCutoutButton: React.FC<BackdropCutoutButtonProps> = ({
  leftPct,
  topPct,
  widthPct,
  heightPct,
  roundedClass,
  label,
  onClick,
  className = '',
  children,
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    className={`group absolute overflow-hidden cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 transition-transform duration-150 ease-out hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.93] active:translate-y-0.5 ${roundedClass} ${className}`}
    style={{
      left: `${leftPct}%`,
      top: `${topPct}%`,
      width: `${widthPct}%`,
      height: `${heightPct}%`,
    }}
  >
    <img
      src={MAZE_BACKDROP_SRC}
      alt=""
      aria-hidden="true"
      draggable={false}
      className="pointer-events-none absolute max-w-none select-none"
      style={{
        width: `${(100 / widthPct) * 100}%`,
        height: `${(100 / heightPct) * 100}%`,
        left: `${-(leftPct / widthPct) * 100}%`,
        top: `${-(topPct / heightPct) * 100}%`,
      }}
    />
    {/* Subtle touch gleam highlight on press/hover */}
    <span
      className="pointer-events-none absolute inset-0 bg-white/0 group-hover:bg-white/10 group-active:bg-white/20 transition-colors duration-150"
      aria-hidden="true"
    />
    {children}
  </button>
);

export const TreasureMazeAnimatedMenuScene: React.FC<TreasureMazeAnimatedMenuSceneProps> = ({
  playerName,
  bestScore,
  coins,
  heartsLabel = '5',
  reducedMotion,
  onPlay,
  onOpenLevels,
  onOpenCoinsBonus,
  onOpenRules,
  onOpenSettings,
  onMoreGames,
  onDailyRewards,
  onSpinAndWin,
  onOpenScore,
  onOpenRewards,
}) => {
  const displayName =
    playerName && playerName !== 'Explorer' && playerName.trim().length > 0
      ? playerName.split(' ')[0]
      : 'Player';

  return (
    <div
      className="relative w-full h-full flex items-center justify-center bg-gradient-to-b from-[#2177e4] via-[#1555bd] to-[#092256] overflow-hidden px-0 sm:px-2"
      data-reference-asset={TREASURE_MAZE_REFERENCE_ASSET}
    >
      {/* Accessible semantic markers preserving exact reference labels */}
      <div className="sr-only">
        <h1>Treasure Maze Escape — Find the Treasure &amp; Win!</h1>
        <span>Player</span>
        <span>Full</span>
        <span>More Games</span>
        <span>Daily Rewards</span>
        <span>Spin &amp; Win</span>
        <span>Score</span>
        <span>Rewards</span>
      </div>

      {/* Exact 508:336 Stage Preserving 100% of Original Proportions & Design */}
      <div className="relative w-full max-w-[940px] aspect-[1264/848] max-h-full rounded-[10px] sm:rounded-[20px] overflow-hidden shadow-[0_24px_64px_rgba(0,0,0,0.68)] border border-sky-300/35 sm:border-2 sm:border-sky-300/35 select-none">
        {/* ================================================================= */}
        {/* LAYER 1: EXACT CLEAN HD REFERENCE ARTWORK BACKDROP                */}
        {/* ================================================================= */}
        <img
          src={MAZE_BACKDROP_SRC}
          alt="Treasure Maze Escape Menu"
          draggable={false}
          className="absolute inset-0 w-full h-full object-fill pointer-events-none select-none"
        />

        {/* ================================================================= */}
        {/* LAYER 2: ANIMATED SUNBEAMS, CASTLE FLAG WAVE & MAGICAL PARTICLES  */}
        {/* ================================================================= */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {/* Gentle Moving Diagonal Sunlight Beams */}
          {!reducedMotion && (
            <>
              <div className="absolute -top-[20%] left-[10%] w-[26%] h-[135%] bg-gradient-to-b from-amber-100/35 via-yellow-100/15 to-transparent blur-md animate-maze-sunbeam" />
              <div
                className="absolute -top-[20%] left-[44%] w-[22%] h-[135%] bg-gradient-to-b from-white/30 via-amber-100/12 to-transparent blur-md animate-maze-sunbeam"
                style={{ animationDelay: '2.2s' }}
              />
            </>
          )}

          {/* Subtle Shimmer Over Castle Flag */}
          {!reducedMotion && (
            <div
              className="absolute top-[15.2%] left-[9.8%] w-[5.4%] h-[4.5%] origin-left animate-maze-flag-wave opacity-45 mix-blend-screen"
              style={{
                background: 'radial-gradient(circle, rgba(254,240,138,0.55) 0%, transparent 70%)',
              }}
            />
          )}

          {/* Treasure Chest Golden Light Rays & Sparkle Aura */}
          {!reducedMotion && (
            <div className="absolute left-[79%] top-[43%] w-[21%] h-[36%]">
              <div className="absolute inset-0 rounded-full bg-gradient-radial from-amber-200/55 via-yellow-300/25 to-transparent blur-md animate-maze-chest-rays" />
              <svg
                viewBox="0 0 180 180"
                className="relative w-full h-full animate-maze-chest-rays mix-blend-screen"
                style={{ transformOrigin: '55% 78%' }}
              >
                <polygon points="98,142 28,22 68,14" fill="#fef08a" opacity="0.48" />
                <polygon points="98,142 84,8 122,12" fill="#fde047" opacity="0.55" />
                <polygon points="98,142 140,26 172,56" fill="#fef08a" opacity="0.42" />
              </svg>
            </div>
          )}

          {/* Floating Magical Particles across Valley & Chest */}
          {!reducedMotion &&
            MAGICAL_PARTICLES.map((sp, idx) => (
              <span
                key={idx}
                className="absolute rounded-full animate-maze-sparkle"
                style={{
                  top: sp.top,
                  left: sp.left,
                  width: `${sp.size}px`,
                  height: `${sp.size}px`,
                  backgroundColor: sp.color,
                  boxShadow: `0 0 10px ${sp.color}`,
                  animationDelay: sp.delay,
                }}
              />
            ))}
        </div>

        {/* ================================================================= */}
        {/* LAYER 3: ANIMATED COINS & GLOWING PURPLE DIAMONDS                 */}
        {/* ================================================================= */}
        <div className="pointer-events-none absolute inset-0 z-10" aria-hidden="true">
          {FLOATING_COINS.map((c, idx) => (
            <div
              key={`coin_${idx}`}
              className="absolute"
              style={{ left: c.left, top: c.top, width: c.width }}
            >
              <img
                src={MAZE_COIN_SPRITE_SRC}
                alt=""
                draggable={false}
                className={`w-full h-auto drop-shadow-[0_4px_10px_rgba(120,53,15,0.45)] ${
                  !reducedMotion ? 'animate-maze-coin-spin' : ''
                }`}
                style={{ animationDelay: c.delay }}
              />
              {c.showSparkles && !reducedMotion && (
                <>
                  <span
                    className="absolute -top-[10%] -right-[8%] w-[36%] h-[36%] animate-maze-sparkle-twinkle"
                    style={{ animationDelay: c.delay }}
                  >
                    <svg viewBox="0 0 24 24" className="w-full h-full">
                      <path
                        d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2Z"
                        fill="#fffbeb"
                      />
                    </svg>
                  </span>
                  <span
                    className="absolute bottom-[4%] -left-[8%] w-[26%] h-[26%] animate-maze-sparkle-twinkle"
                    style={{ animationDelay: '0.95s' }}
                  >
                    <svg viewBox="0 0 24 24" className="w-full h-full">
                      <path
                        d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2Z"
                        fill="#fef08a"
                      />
                    </svg>
                  </span>
                </>
              )}
            </div>
          ))}

          {FLOATING_DIAMONDS.map((d, idx) => (
            <div
              key={`diamond_${idx}`}
              className={`absolute ${!reducedMotion ? 'animate-maze-diamond-glow' : ''}`}
              style={{ left: d.left, top: d.top, width: d.width, animationDelay: d.delay }}
            >
              <div className="absolute -inset-2 rounded-full bg-gradient-to-tr from-fuchsia-500/45 via-cyan-300/35 to-amber-300/30 blur-md" />
              <img
                src={MAZE_DIAMOND_SPRITE_SRC}
                alt=""
                draggable={false}
                className="relative w-full h-auto"
              />
            </div>
          ))}
        </div>

        {/* ================================================================= */}
        {/* LAYER 4: ANIMATED BOY (RUNNING & JUMPING) + CUTE ANIMATED CAT     */}
        {/* ================================================================= */}
        <div className="pointer-events-none absolute inset-0 z-20" aria-hidden="true">
          {/* Soft Blue-White Leap Ring Under Boy's Front Sneaker */}
          <div
            className={`absolute left-[22.5%] top-[76%] w-[15%] h-[5.2%] rounded-full bg-sky-200/70 blur-[3px] border border-white/60 ${
              !reducedMotion ? 'animate-maze-boy-shadow' : ''
            }`}
          />

          {/* BOY CHARACTER — Multi-Layer Masked Sprite Puppet (Exact Original Artwork) */}
          <div
            className={`absolute left-[11.5%] top-[10.5%] w-[34%] aspect-[361/512] ${
              !reducedMotion ? 'animate-maze-boy-jump' : ''
            }`}
          >
            {/* 1. Back Arm (left sleeve/hand swinging opposite leg stride) */}
            <img
              src={MAZE_BOY_SPRITE_SRC}
              alt=""
              draggable={false}
              className={`absolute inset-0 w-full h-full object-contain ${
                !reducedMotion ? 'animate-maze-boy-arm-back' : ''
              }`}
              style={{
                clipPath: 'polygon(0% 42%, 34% 42%, 34% 63%, 0% 63%)',
                transformOrigin: '33% 47%',
              }}
            />

            {/* 2. Back Leg (left kicking red/white sneaker) */}
            <img
              src={MAZE_BOY_SPRITE_SRC}
              alt=""
              draggable={false}
              className={`absolute inset-0 w-full h-full object-contain ${
                !reducedMotion ? 'animate-maze-boy-leg-back' : ''
              }`}
              style={{
                clipPath: 'polygon(4% 64%, 47% 64%, 44% 92%, 4% 92%)',
                transformOrigin: '45% 68%',
              }}
            />

            {/* 3. Center Core (Head, Messy Hair, Backpack, Open Red Hoodie, Star Tee) */}
            <img
              src={MAZE_BOY_SPRITE_SRC}
              alt="Adventurer Boy"
              draggable={false}
              className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_6px_12px_rgba(15,23,42,0.35)]"
              style={{
                clipPath:
                  'polygon(16% 0%, 100% 0%, 100% 42%, 71% 43%, 71% 62%, 100% 62%, 100% 66%, 30% 66%, 30% 44%, 14% 44%)',
              }}
            />

            {/* 4. Front Leg (forward blue jeans + raised red/white sneaker) */}
            <img
              src={MAZE_BOY_SPRITE_SRC}
              alt=""
              draggable={false}
              className={`absolute inset-0 w-full h-full object-contain ${
                !reducedMotion ? 'animate-maze-boy-leg-front' : ''
              }`}
              style={{
                clipPath: 'polygon(30% 64%, 82% 64%, 82% 100%, 30% 100%)',
                transformOrigin: '52% 67%',
              }}
            />

            {/* 5. Front Arm (raised fist pumping forward) */}
            <img
              src={MAZE_BOY_SPRITE_SRC}
              alt=""
              draggable={false}
              className={`absolute inset-0 w-full h-full object-contain ${
                !reducedMotion ? 'animate-maze-boy-arm-front' : ''
              }`}
              style={{
                clipPath: 'polygon(69% 41%, 100% 41%, 100% 63%, 69% 63%)',
                transformOrigin: '72% 52%',
              }}
            />
          </div>

          {/* CUTE TABBY CAT — Tail Wag + Blinking Eyelids + Cute Jump (Exact Original Artwork) */}
          <div
            className={`absolute left-[32.6%] top-[53.2%] w-[17.8%] aspect-[457/512] ${
              !reducedMotion ? 'animate-maze-cat-jump' : ''
            }`}
          >
            {/* 1. Wagging Striped Tail */}
            <img
              src={MAZE_CAT_SPRITE_SRC}
              alt=""
              draggable={false}
              className={`absolute inset-0 w-full h-full object-contain ${
                !reducedMotion ? 'animate-maze-cat-tail' : ''
              }`}
              style={{
                clipPath: 'polygon(0% 33%, 23% 33%, 21% 63%, 0% 65%)',
                transformOrigin: '21% 57%',
              }}
            />

            {/* 2. Main Cat Body, Head & Paws */}
            <img
              src={MAZE_CAT_SPRITE_SRC}
              alt="Cute Tabby Cat"
              draggable={false}
              className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_5px_10px_rgba(15,23,42,0.35)]"
              style={{
                clipPath:
                  'polygon(20% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 65%, 21% 63%, 23% 33%, 20% 31%)',
              }}
            />

            {/* 3. Natural Smooth Blinking Eyelids Over Cat Eyes */}
            {!reducedMotion && (
              <>
                <div
                  className="absolute left-[39.5%] top-[30.5%] w-[19.5%] h-[18.5%] rounded-full animate-maze-cat-blink overflow-hidden"
                  style={{
                    transformOrigin: '50% 10%',
                    background:
                      'linear-gradient(180deg, #f59e0b 0%, #ea580c 82%, #7c2d12 100%)',
                    boxShadow: 'inset 0 -2px 0 #7c2d12',
                  }}
                />
                <div
                  className="absolute left-[62.2%] top-[30%] w-[17.5%] h-[18%] rounded-full animate-maze-cat-blink overflow-hidden"
                  style={{
                    transformOrigin: '50% 10%',
                    background:
                      'linear-gradient(180deg, #f59e0b 0%, #ea580c 82%, #7c2d12 100%)',
                    boxShadow: 'inset 0 -2px 0 #7c2d12',
                  }}
                />
              </>
            )}
          </div>
        </div>

        {/* ================================================================= */}
        {/* LAYER 5: INTERACTIVE PULSING PLAY BUTTON & ALL DOCK/HUD BUTTONS   */}
        {/* ================================================================= */}
        <div className="absolute inset-0 z-30">
          {/* TOP HUD CONTROLS */}
          {/* 1. Player Profile + Best Score Pill */}
          <BackdropCutoutButton
            leftPct={1.4}
            topPct={1.6}
            widthPct={27.2}
            heightPct={14.0}
            roundedClass="rounded-full"
            label={`Player Profile (${displayName}) — Best Score ${bestScore}`}
            onClick={onOpenLevels}
          >
            {/* Seamless live readout patch when player score/name updates */}
            {(bestScore > 0 || displayName !== 'Player') && (
              <div
                className="pointer-events-none absolute left-[35%] right-[5%] top-[13%] bottom-[14%] rounded-full flex flex-col justify-center pl-[4%] text-left leading-none"
                style={{
                  background: 'linear-gradient(180deg, #5218bf 0%, #3d0c9b 58%, #28056d 100%)',
                }}
              >
                <div className="text-[clamp(9px,1.45vw,13.5px)] font-black text-white tracking-tight truncate drop-shadow">
                  {displayName}
                </div>
                <div className="flex items-center gap-0.5 mt-0.5">
                  <span className="text-[#fde047] text-[clamp(9px,1.35vw,12px)] leading-none">
                    ★
                  </span>
                  <span className="text-[clamp(9px,1.45vw,13.5px)] font-black text-[#fde047] tabular-nums drop-shadow">
                    {bestScore.toLocaleString()}
                  </span>
                </div>
              </div>
            )}
          </BackdropCutoutButton>

          {/* 2. Coins Balance + Bonus Ad Pill */}
          <BackdropCutoutButton
            leftPct={36.0}
            topPct={1.8}
            widthPct={21.6}
            heightPct={9.5}
            roundedClass="rounded-full"
            label={`Coins ${coins} — Watch Ad for Bonus`}
            onClick={onOpenCoinsBonus}
          >
            {coins > 0 && (
              <div className="pointer-events-none absolute left-[28%] right-[25%] top-[14%] bottom-[14%] rounded-full bg-gradient-to-b from-[#0b2e6e] to-[#081f4f] flex items-center justify-center">
                <span className="text-[clamp(9px,1.45vw,14px)] font-black text-white tabular-nums drop-shadow">
                  {coins.toLocaleString()}
                </span>
              </div>
            )}
          </BackdropCutoutButton>

          {/* 3. Hearts (5 Full +) Pill -> Game Rules */}
          <BackdropCutoutButton
            leftPct={71.4}
            topPct={1.8}
            widthPct={18.8}
            heightPct={9.5}
            roundedClass="rounded-full"
            label={`Hearts ${heartsLabel} Full — Game Rules`}
            onClick={onOpenRules}
          />

          {/* 4. Blue Settings Gear Button */}
          <BackdropCutoutButton
            leftPct={91.2}
            topPct={1.6}
            widthPct={7.5}
            heightPct={11.0}
            roundedClass="rounded-full"
            label="Game Settings"
            onClick={onOpenSettings}
          />

          {/* GREEN PLAY BUTTON — Subtle Glowing Pulse + Smooth Touch Press */}
          {!reducedMotion && (
            <div
              className="pointer-events-none absolute left-[54.0%] top-[56.6%] w-[32.6%] h-[20.6%] rounded-full bg-gradient-to-r from-lime-300/65 via-emerald-300/75 to-yellow-200/65 blur-md animate-maze-play-aura"
              aria-hidden="true"
            />
          )}
          <BackdropCutoutButton
            leftPct={54.6}
            topPct={57.6}
            widthPct={31.4}
            heightPct={18.6}
            roundedClass="rounded-full"
            label="Play Treasure Maze Escape"
            onClick={onPlay}
            className={!reducedMotion ? 'animate-maze-play-pulse' : ''}
          />

          {/* BOTTOM 5 DOCK BUTTONS — Exact Positions + Smooth Touch/Press Animations */}
          <BackdropCutoutButton
            leftPct={3.5}
            topPct={81.5}
            widthPct={15.4}
            heightPct={17.3}
            roundedClass="rounded-[18px]"
            label="More Games"
            onClick={onMoreGames}
          />
          <BackdropCutoutButton
            leftPct={21.7}
            topPct={81.5}
            widthPct={15.5}
            heightPct={17.3}
            roundedClass="rounded-[18px]"
            label="Daily Rewards"
            onClick={onDailyRewards}
          />
          <BackdropCutoutButton
            leftPct={40.9}
            topPct={81.5}
            widthPct={15.6}
            heightPct={17.3}
            roundedClass="rounded-[18px]"
            label="Spin & Win"
            onClick={onSpinAndWin}
          />
          <BackdropCutoutButton
            leftPct={61.9}
            topPct={81.5}
            widthPct={15.5}
            heightPct={17.3}
            roundedClass="rounded-[18px]"
            label="Score"
            onClick={onOpenScore}
          />
          <BackdropCutoutButton
            leftPct={81.1}
            topPct={81.5}
            widthPct={15.4}
            heightPct={17.3}
            roundedClass="rounded-[18px]"
            label="Rewards"
            onClick={onOpenRewards}
          />
        </div>
      </div>
    </div>
  );
};

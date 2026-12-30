import React from 'react';

export type ArcadeArtworkId =
  | 'treasure_maze'
  | 'block_blast'
  | 'messy_room'
  | 'cannon_blast'
  | 'ludo'
  | 'garden_match'
  | 'animal_puzzle'
  | 'rainbow_memory'
  | 'lucky_wheel'
  | 'virtual_garden'
  | 'kids'
  | 'car_racing'
  | 'candy_ball_rush';

interface GameArcadeArtworkProps {
  gameId: ArcadeArtworkId;
  reducedMotion?: boolean;
}

export const GameArcadeArtwork: React.FC<GameArcadeArtworkProps> = ({
  gameId,
  reducedMotion = false,
}) => {
  const floatCls = !reducedMotion ? 'animate-arcade-art-float' : '';

  switch (gameId) {
    case 'treasure_maze':
      return (
        <div className="relative w-full h-full overflow-hidden bg-[#1e0b4e]">
          <img
            src="/assets/aistudio/Treasure_Maze_Escape_Game_Menu_1bf18499.png"
            alt="Treasure Maze Escape"
            className={`w-full h-full object-cover object-[28%_18%] scale-[1.12] ${floatCls}`}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-[#1b0848]/35 to-[#16063d]/90" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#120434]/95 to-transparent" />
        </div>
      );

    case 'car_racing':
      return (
        <div className="relative w-full h-full overflow-hidden bg-[#1e0b4e]">
          <img
            src="/assets/aistudio/JoyEarn_Coastal_Nitro_Race_dc42beef.png"
            alt="JoyEarn Car Racing"
            className={`w-full h-full object-cover object-center scale-[1.08] ${floatCls}`}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-[#1b0848]/30 to-[#16063d]/88" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#120434]/95 to-transparent" />
        </div>
      );

    case 'candy_ball_rush':
      return (
        <div className="relative w-full h-full overflow-hidden bg-[#2b0f6e]">
          <img
            src="/assets/aistudio/Joy_Earn__Candy_Ball_Rush_14523846.png"
            alt="Candy Ball Rush 3D"
            className={`w-full h-full object-cover object-center scale-[1.06] ${floatCls}`}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-[#1b0848]/25 to-[#16063d]/82" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#120434]/92 to-transparent" />
        </div>
      );

    case 'block_blast':
      return (
        <div className="relative w-full h-full overflow-hidden bg-gradient-to-br from-[#2a0c8e] via-[#1c1178] to-[#0a1e6c]">
          <svg viewBox="0 0 240 160" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <radialGradient id="bbGlow" cx="35%" cy="45%" r="60%">
                <stop offset="0%" stopColor="#818cf8" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#0b1548" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="blkRed" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ff6b6b" />
                <stop offset="100%" stopColor="#c81e1e" />
              </linearGradient>
              <linearGradient id="blkCyan" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#0284c7" />
              </linearGradient>
              <linearGradient id="blkGold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fde047" />
                <stop offset="100%" stopColor="#ea580c" />
              </linearGradient>
              <linearGradient id="blkGreen" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4ade80" />
                <stop offset="100%" stopColor="#16a34a" />
              </linearGradient>
              <linearGradient id="blkPurple" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e879f9" />
                <stop offset="100%" stopColor="#7e22ce" />
              </linearGradient>
            </defs>
            <rect width="240" height="160" fill="url(#bbGlow)" />
            {/* Ambient stars */}
            <circle cx="24" cy="22" r="2" fill="#fef08a" opacity="0.85" />
            <circle cx="110" cy="18" r="1.6" fill="#93c5fd" opacity="0.8" />
            <circle cx="188" cy="24" r="2.2" fill="#f9a8d4" opacity="0.7" />
            {/* Leaf vignette */}
            <path d="M0 140 Q32 120 55 160 L0 160 Z" fill="#15803d" opacity="0.85" />
            <path d="M240 132 Q205 112 182 160 L240 160 Z" fill="#166534" opacity="0.85" />
            {/* 3D Jewel Blocks */}
            <g className={floatCls} transform="translate(14, 24)">
              {/* Row 1 */}
              <rect x="28" y="4" width="26" height="26" rx="5" fill="url(#blkRed)" stroke="#fecaca" strokeWidth="1.4" />
              <rect x="31" y="7" width="20" height="7" rx="3" fill="#ffffff" opacity="0.35" />
              <rect x="57" y="4" width="26" height="26" rx="5" fill="url(#blkCyan)" stroke="#bae6fd" strokeWidth="1.4" />
              <rect x="60" y="7" width="20" height="7" rx="3" fill="#ffffff" opacity="0.35" />
              {/* Row 2 */}
              <rect x="0" y="33" width="26" height="26" rx="5" fill="url(#blkPurple)" stroke="#f5d0fe" strokeWidth="1.4" />
              <rect x="3" y="36" width="20" height="7" rx="3" fill="#ffffff" opacity="0.35" />
              <rect x="28" y="33" width="26" height="26" rx="5" fill="url(#blkRed)" stroke="#fecaca" strokeWidth="1.4" />
              <rect x="31" y="36" width="20" height="7" rx="3" fill="#ffffff" opacity="0.35" />
              <rect x="57" y="33" width="26" height="26" rx="5" fill="url(#blkGold)" stroke="#fef08a" strokeWidth="1.4" />
              <rect x="60" y="36" width="20" height="7" rx="3" fill="#ffffff" opacity="0.35" />
              <rect x="86" y="33" width="26" height="26" rx="5" fill="url(#blkGreen)" stroke="#bbf7d0" strokeWidth="1.4" />
              <rect x="89" y="36" width="20" height="7" rx="3" fill="#ffffff" opacity="0.35" />
              {/* Row 3 */}
              <rect x="0" y="62" width="26" height="26" rx="5" fill="url(#blkCyan)" stroke="#bae6fd" strokeWidth="1.4" />
              <rect x="28" y="62" width="26" height="26" rx="5" fill="url(#blkCyan)" stroke="#bae6fd" strokeWidth="1.4" />
              <rect x="57" y="62" width="26" height="26" rx="5" fill="url(#blkGold)" stroke="#fef08a" strokeWidth="1.4" />
              <rect x="86" y="62" width="26" height="26" rx="5" fill="url(#blkPurple)" stroke="#f5d0fe" strokeWidth="1.4" />
            </g>
          </svg>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#0d104b]/80" />
        </div>
      );

    case 'messy_room':
      return (
        <div className="relative w-full h-full overflow-hidden bg-gradient-to-br from-[#6d28d9] via-[#9333ea] to-[#db2777]">
          <svg viewBox="0 0 240 160" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <radialGradient id="roomSun" cx="30%" cy="25%" r="70%">
                <stop offset="0%" stopColor="#fde68a" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#4c1d95" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="240" height="160" fill="url(#roomSun)" />
            {/* Wooden shelf */}
            <rect x="8" y="88" width="114" height="12" rx="4" fill="#92400e" stroke="#f59e0b" strokeWidth="1.2" />
            {/* Cozy chest & toys */}
            <g className={floatCls}>
              {/* Gift box */}
              <rect x="18" y="52" width="32" height="34" rx="5" fill="#f43f5e" stroke="#fecdd3" strokeWidth="1.4" />
              <rect x="31" y="52" width="6" height="34" fill="#fde047" />
              <rect x="18" y="65" width="32" height="6" fill="#fde047" />
              {/* Teacup */}
              <path d="M62 66 h24 v14 a10 10 0 0 1 -24 0 z" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.5" />
              <circle cx="90" cy="73" r="5" fill="none" stroke="#e0f2fe" strokeWidth="2.2" />
              {/* Teddy star cushion */}
              <circle cx="52" cy="120" r="21" fill="#fbbf24" stroke="#fef3c7" strokeWidth="1.6" />
              <circle cx="38" cy="103" r="7" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.2" />
              <circle cx="66" cy="103" r="7" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.2" />
              <circle cx="46" cy="117" r="2.2" fill="#451a03" />
              <circle cx="58" cy="117" r="2.2" fill="#451a03" />
              <ellipse cx="52" cy="124" rx="5" ry="3.5" fill="#fef3c7" />
              {/* Magnifying Glass */}
              <g transform="translate(80, 22) rotate(22)">
                <circle cx="20" cy="20" r="17" fill="#bae6fd" fillOpacity="0.4" stroke="#fde047" strokeWidth="4" />
                <path d="M13 13 Q20 8 27 14" stroke="#ffffff" strokeWidth="2.2" fill="none" strokeLinecap="round" />
                <rect x="17" y="37" width="6" height="22" rx="3" fill="#b45309" stroke="#fde68a" strokeWidth="1.2" />
              </g>
            </g>
            <circle cx="106" cy="30" r="3" fill="#fef08a" />
            <circle cx="22" cy="34" r="2.2" fill="#fde68a" />
          </svg>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-[#2e1065]/85" />
        </div>
      );

    case 'cannon_blast':
      return (
        <div className="relative w-full h-full overflow-hidden bg-gradient-to-br from-[#0284c7] via-[#1d4ed8] to-[#0f172a]">
          <svg viewBox="0 0 240 160" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <radialGradient id="blastFire" cx="62%" cy="40%" r="45%">
                <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
                <stop offset="45%" stopColor="#f97316" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="240" height="160" fill="url(#blastFire)" />
            {/* Flying tower blocks */}
            <g className={floatCls}>
              <rect x="78" y="34" width="22" height="22" rx="4" transform="rotate(-14 89 45)" fill="#ef4444" stroke="#fecaca" strokeWidth="1.4" />
              <rect x="96" y="64" width="22" height="22" rx="4" transform="rotate(10 107 75)" fill="#38bdf8" stroke="#bae6fd" strokeWidth="1.4" />
              <rect x="66" y="70" width="20" height="20" rx="4" transform="rotate(-8 76 80)" fill="#facc15" stroke="#fef08a" strokeWidth="1.4" />
              {/* Fire slash arc */}
              <path d="M40 104 Q72 64 114 42" stroke="#fef08a" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.85" />
              {/* Golden Cannon */}
              <g transform="translate(14, 72) rotate(-24)">
                <rect x="0" y="8" width="44" height="22" rx="9" fill="#334155" stroke="#fde047" strokeWidth="2" />
                <rect x="34" y="6" width="12" height="26" rx="4" fill="#fbbf24" stroke="#fffbeb" strokeWidth="1.5" />
                <circle cx="14" cy="30" r="12" fill="#92400e" stroke="#fde68a" strokeWidth="2.5" />
                <circle cx="14" cy="30" r="4" fill="#fde047" />
              </g>
              {/* Cannonball */}
              <circle cx="88" cy="54" r="9.5" fill="#1e293b" stroke="#fbbf24" strokeWidth="2" />
              <circle cx="85" cy="50" r="3" fill="#ffffff" opacity="0.65" />
            </g>
            {/* Foliage */}
            <path d="M0 138 Q35 120 62 160 L0 160 Z" fill="#15803d" opacity="0.88" />
          </svg>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-[#0b1544]/85" />
        </div>
      );

    case 'ludo':
      return (
        <div className="relative w-full h-full overflow-hidden bg-gradient-to-br from-[#059669] via-[#047857] to-[#0f172a]">
          <svg viewBox="0 0 240 160" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            {/* Tilted royal board */}
            <g transform="translate(14, 24) rotate(-8)">
              <rect x="0" y="0" width="96" height="96" rx="12" fill="#fffbeb" stroke="#fde047" strokeWidth="3" />
              <rect x="6" y="6" width="38" height="38" rx="6" fill="#ef4444" />
              <rect x="52" y="6" width="38" height="38" rx="6" fill="#22c55e" />
              <rect x="6" y="52" width="38" height="38" rx="6" fill="#3b82f6" />
              <rect x="52" y="52" width="38" height="38" rx="6" fill="#eab308" />
              <polygon points="48,36 60,48 48,60 36,48" fill="#a855f7" stroke="#fef08a" strokeWidth="1.5" />
            </g>
            {/* Floating Dice & Golden Crown */}
            <g className={floatCls}>
              <g transform="translate(76, 62) rotate(14)">
                <rect x="0" y="0" width="34" height="34" rx="8" fill="#ffffff" stroke="#fde047" strokeWidth="2" />
                <circle cx="10" cy="10" r="3" fill="#be123c" />
                <circle cx="24" cy="10" r="3" fill="#be123c" />
                <circle cx="17" cy="17" r="3" fill="#be123c" />
                <circle cx="10" cy="24" r="3" fill="#be123c" />
                <circle cx="24" cy="24" r="3" fill="#be123c" />
              </g>
              {/* Royal Pawn */}
              <path d="M52 94 c-8 0-12 20-12 26 h24 c0-6-4-26-12-26z" fill="#f43f5e" stroke="#fff1f2" strokeWidth="1.8" />
              <circle cx="52" cy="86" r="8" fill="#fb7185" stroke="#fff1f2" strokeWidth="1.8" />
            </g>
          </svg>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-[#052e2b]/85" />
        </div>
      );

    case 'garden_match':
      return (
        <div className="relative w-full h-full overflow-hidden bg-gradient-to-br from-[#ec4899] via-[#db2777] to-[#7c3aed]">
          <svg viewBox="0 0 240 160" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <circle cx="58" cy="68" r="50" fill="#fbcfe8" opacity="0.22" />
            <g className={floatCls}>
              {/* Pink blossom */}
              <g transform="translate(46, 64)">
                {[0, 72, 144, 216, 288].map((deg) => (
                  <ellipse key={deg} cx="0" cy="-16" rx="10" ry="15" transform={`rotate(${deg})`} fill="#fdf2f8" stroke="#f9a8d4" strokeWidth="1.4" />
                ))}
                <circle cx="0" cy="0" r="10" fill="#fde047" stroke="#f59e0b" strokeWidth="1.6" />
              </g>
              {/* Sunny flower */}
              <g transform="translate(94, 42) scale(0.76)">
                {[0, 60, 120, 180, 240, 300].map((deg) => (
                  <ellipse key={deg} cx="0" cy="-15" rx="8" ry="13" transform={`rotate(${deg})`} fill="#fde047" stroke="#fef9c3" strokeWidth="1.2" />
                ))}
                <circle cx="0" cy="0" r="9" fill="#ea580c" />
              </g>
              {/* Azure Butterfly */}
              <g transform="translate(86, 98) rotate(-15)">
                <ellipse cx="-8" cy="-4" rx="10" ry="7" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.4" />
                <ellipse cx="8" cy="-4" rx="10" ry="7" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.4" />
                <rect x="-2" y="-10" width="4" height="16" rx="2" fill="#1e293b" />
              </g>
            </g>
            <path d="M0 135 Q40 115 78 160 L0 160 Z" fill="#16a34a" opacity="0.88" />
          </svg>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-[#4a044e]/82" />
        </div>
      );

    case 'animal_puzzle':
      return (
        <div className="relative w-full h-full overflow-hidden bg-gradient-to-br from-[#0ea5e9] via-[#2563eb] to-[#4338ca]">
          <svg viewBox="0 0 240 160" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <path d="M0 130 Q55 104 110 160 L0 160 Z" fill="#15803d" opacity="0.9" />
            <g className={floatCls}>
              {/* Puzzle frame */}
              <rect x="18" y="28" width="84" height="84" rx="14" fill="#ecfdf5" stroke="#fde047" strokeWidth="3" />
              {/* Cute Panda Face */}
              <circle cx="44" cy="52" r="8" fill="#1e293b" />
              <circle cx="76" cy="52" r="8" fill="#1e293b" />
              <circle cx="60" cy="70" r="22" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
              <ellipse cx="51" cy="67" rx="5.5" ry="6.5" transform="rotate(-15 51 67)" fill="#1e293b" />
              <ellipse cx="69" cy="67" rx="5.5" ry="6.5" transform="rotate(15 69 67)" fill="#1e293b" />
              <circle cx="51" cy="66" r="2" fill="#ffffff" />
              <circle cx="69" cy="66" r="2" fill="#ffffff" />
              <ellipse cx="60" cy="75" rx="4" ry="2.6" fill="#1e293b" />
              <path d="M56 79 Q60 83 64 79" stroke="#1e293b" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              {/* Golden puzzle piece */}
              <rect x="86" y="76" width="26" height="26" rx="6" fill="#fbbf24" stroke="#fffbeb" strokeWidth="1.6" />
              <circle cx="99" cy="76" r="5" fill="#fbbf24" />
            </g>
          </svg>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-[#1e1b4b]/85" />
        </div>
      );

    case 'rainbow_memory':
      return (
        <div className="relative w-full h-full overflow-hidden bg-gradient-to-br from-[#6366f1] via-[#7c3aed] to-[#4338ca]">
          <svg viewBox="0 0 240 160" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            {/* Rainbow glow arc */}
            <path d="M8 128 A 72 72 0 0 1 136 80" stroke="#f472b6" strokeWidth="6" fill="none" opacity="0.5" />
            <path d="M12 132 A 68 68 0 0 1 134 86" stroke="#fde047" strokeWidth="5" fill="none" opacity="0.55" />
            <path d="M16 136 A 64 64 0 0 1 132 92" stroke="#38bdf8" strokeWidth="5" fill="none" opacity="0.55" />
            <g className={floatCls}>
              {/* Blue Star Card */}
              <g transform="translate(16, 30) rotate(-10)">
                <rect x="0" y="0" width="48" height="68" rx="8" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2.5" />
                <path d="M24 18 L28.5 28 L39 29.5 L31.2 37 L33 47.5 L24 42.5 L15 47.5 L16.8 37 L9 29.5 L19.5 28 Z" fill="#fde047" stroke="#f59e0b" strokeWidth="1.4" />
              </g>
              {/* Lavender Heart Card */}
              <g transform="translate(58, 28) rotate(8)">
                <rect x="0" y="0" width="48" height="68" rx="8" fill="#f3e8ff" stroke="#d8b4fe" strokeWidth="2.5" />
                <path d="M24 45 C14 38 11 31 11 25 C11 20 15 17 19.5 17 C22 17 24 19 24 20.5 C24 19 26 17 28.5 17 C33 17 37 20 37 25 C37 31 34 38 24 45 Z" fill="#ec4899" stroke="#fbcfe8" strokeWidth="1.2" />
              </g>
            </g>
          </svg>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-[#2e1065]/85" />
        </div>
      );

    case 'lucky_wheel':
      return (
        <div className="relative w-full h-full overflow-hidden bg-gradient-to-br from-[#be185d] via-[#9333ea] to-[#312e81]">
          <svg viewBox="0 0 240 160" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <g className={floatCls} transform="translate(56, 72)">
              <circle cx="0" cy="0" r="46" fill="#fde047" stroke="#fffbeb" strokeWidth="3" />
              <path d="M0 0 L0 -42 A42 42 0 0 1 36 -21 Z" fill="#f43f5e" />
              <path d="M0 0 L36 -21 A42 42 0 0 1 36 21 Z" fill="#38bdf8" />
              <path d="M0 0 L36 21 A42 42 0 0 1 0 42 Z" fill="#22c55e" />
              <path d="M0 0 L0 42 A42 42 0 0 1 -36 21 Z" fill="#f97316" />
              <path d="M0 0 L-36 21 A42 42 0 0 1 -36 -21 Z" fill="#a855f7" />
              <path d="M0 0 L-36 -21 A42 42 0 0 1 0 -42 Z" fill="#eab308" />
              <circle cx="0" cy="0" r="11" fill="#fde047" stroke="#ffffff" strokeWidth="2.5" />
              <polygon points="0,-36 -7,-50 7,-50" fill="#fde047" stroke="#b45309" strokeWidth="1.5" />
            </g>
            <circle cx="105" cy="24" r="3" fill="#fef08a" />
            <circle cx="16" cy="24" r="2.5" fill="#fbcfe8" />
          </svg>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-[#2e1065]/85" />
        </div>
      );

    case 'virtual_garden':
      return (
        <div className="relative w-full h-full overflow-hidden bg-gradient-to-br from-[#0284c7] via-[#059669] to-[#064e3b]">
          <svg viewBox="0 0 240 160" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            {/* Warm sun */}
            <circle cx="34" cy="30" r="16" fill="#fde047" opacity="0.9" />
            {/* Garden hills */}
            <path d="M0 112 Q65 92 140 118 L240 106 L240 160 L0 160 Z" fill="#16a34a" />
            <g className={floatCls}>
              {/* Blooming Tulips & Rose */}
              <rect x="42" y="76" width="5" height="38" rx="2" fill="#15803d" />
              <circle cx="44.5" cy="70" r="14" fill="#fb7185" stroke="#ffe4e6" strokeWidth="1.6" />
              <rect x="78" y="82" width="5" height="34" rx="2" fill="#15803d" />
              <circle cx="80.5" cy="78" r="12" fill="#facc15" stroke="#fef9c3" strokeWidth="1.6" />
              {/* Cozy Watering Drop */}
              <path d="M104 42 C104 42 114 55 114 62 A 10 10 0 1 1 94 62 C94 55 104 42 104 42 Z" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.6" />
            </g>
          </svg>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-[#052e16]/85" />
        </div>
      );

    case 'kids':
      return (
        <div className="relative w-full h-full overflow-hidden bg-gradient-to-br from-[#f59e0b] via-[#ec4899] to-[#7c3aed]">
          <svg viewBox="0 0 240 160" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <g className={floatCls}>
              {/* ABC Toy Blocks */}
              <rect x="18" y="64" width="30" height="30" rx="6" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2" />
              <text x="33" y="85" textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="900">A</text>
              <rect x="52" y="70" width="30" height="30" rx="6" fill="#4ade80" stroke="#dcfce7" strokeWidth="2" />
              <text x="67" y="91" textAnchor="middle" fill="#064e3b" fontSize="16" fontWeight="900">B</text>
              {/* Artist Palette */}
              <ellipse cx="66" cy="40" rx="26" ry="17" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
              <circle cx="52" cy="36" r="4.5" fill="#ef4444" />
              <circle cx="64" cy="32" r="4.5" fill="#3b82f6" />
              <circle cx="77" cy="37" r="4.5" fill="#22c55e" />
              <circle cx="71" cy="48" r="4.5" fill="#a855f7" />
              {/* Musical Note */}
              <path d="M96 48 V26 L112 22 V44" stroke="#fde047" strokeWidth="3.5" fill="none" strokeLinecap="round" />
              <circle cx="92" cy="49" r="5" fill="#fde047" />
              <circle cx="108" cy="45" r="5" fill="#fde047" />
            </g>
          </svg>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-[#4c1d95]/85" />
        </div>
      );
  }
};

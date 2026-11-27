import React from 'react';
import {
  ObjectCategoryId,
  ObjectSpec,
  RoomEnvironmentDef,
  RoomOccluderProp,
} from '../services/messyRoomData';

/**
 * ============================================================================
 * 100% ORIGINAL CARTOON ROOM BACKGROUNDS & HOUSEHOLD OBJECT ILLUSTRATIONS
 * ============================================================================
 * Every environment, furniture silhouette, occluder prop, and object sprite
 * is hand-crafted original vector artwork with crisp ink outlines, soft drop
 * shadows, and glossy cartoon highlights.
 */

export const RoomBackdropSvg: React.FC<{ env: RoomEnvironmentDef }> = ({ env }) => {
  return (
    <svg
      viewBox="0 0 400 420"
      preserveAspectRatio="none"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
    >
      <defs>
        <linearGradient id={`wall_${env.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={env.wallTop} />
          <stop offset="100%" stopColor={env.wallBottom} />
        </linearGradient>
        <linearGradient id={`floor_${env.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={env.floorTop} />
          <stop offset="100%" stopColor={env.floorBottom} />
        </linearGradient>
      </defs>

      {/* Wall */}
      <rect x="0" y="0" width="400" height="190" fill={`url(#wall_${env.id})`} />
      {/* Baseboard trim */}
      <rect x="0" y="180" width="400" height="12" fill="#FFFFFF" fillOpacity="0.45" />
      <line x1="0" y1="192" x2="400" y2="192" stroke="#334155" strokeWidth="2.5" strokeOpacity="0.35" />

      {/* Sunlit / Night Window */}
      <g transform="translate(26, 22)">
        <rect
          x="0"
          y="0"
          width="88"
          height="92"
          rx="10"
          fill={env.id === 'music_studio' ? '#0F172A' : '#E0F2FE'}
          stroke="#475569"
          strokeWidth="3"
        />
        <line x1="44" y1="0" x2="44" y2="92" stroke="#475569" strokeWidth="2.5" />
        <line x1="0" y1="46" x2="88" y2="46" stroke="#475569" strokeWidth="2.5" />
        {/* Curtains */}
        <path d="M-4,0 Q16,25 6,94 L-4,94 Z" fill={env.accentColor} fillOpacity="0.72" />
        <path d="M92,0 Q72,25 82,94 L92,94 Z" fill={env.accentColor} fillOpacity="0.72" />
      </g>

      {/* Wall Decor Shelf / Picture Frame */}
      <g transform="translate(274, 30)">
        <rect x="0" y="0" width="96" height="58" rx="8" fill="#FFFFFF" stroke="#475569" strokeWidth="2.5" />
        <rect x="7" y="7" width="82" height="44" rx="4" fill={env.rugColor} fillOpacity="0.22" />
        <circle cx="32" cy="26" r="10" fill={env.accentColor} fillOpacity="0.6" />
        <path d="M18,46 L46,24 L66,46 Z" fill={env.rugColor} fillOpacity="0.45" />
        <path d="M44,46 L68,28 L84,46 Z" fill="#10B981" fillOpacity="0.4" />
      </g>

      {/* Floor */}
      <rect x="0" y="192" width="400" height="228" fill={`url(#floor_${env.id})`} />
      {/* Floor plank lines */}
      <g stroke="#000000" strokeOpacity="0.1" strokeWidth="1.5">
        <line x1="0" y1="235" x2="400" y2="235" />
        <line x1="0" y1="280" x2="400" y2="280" />
        <line x1="0" y1="330" x2="400" y2="330" />
        <line x1="0" y1="380" x2="400" y2="380" />
      </g>

      {/* Cozy Center Rug */}
      <ellipse
        cx="200"
        cy="315"
        rx="162"
        ry="76"
        fill={env.rugColor}
        fillOpacity="0.38"
        stroke="#FFFFFF"
        strokeOpacity="0.55"
        strokeWidth="3"
        strokeDasharray="8 5"
      />
      <ellipse
        cx="200"
        cy="315"
        rx="132"
        ry="56"
        fill={env.rugColor}
        fillOpacity="0.24"
      />

      {/* Environment-specific signature main furniture */}
      {env.furnitureStyle === 'cozy_bed' ? (
        <g transform="translate(88, 128)">
          <rect x="0" y="0" width="224" height="72" rx="14" fill="#A855F7" stroke="#3B0764" strokeWidth="3" />
          <rect x="12" y="14" width="88" height="32" rx="10" fill="#FAF5FF" stroke="#6B21A8" strokeWidth="2" />
          <rect x="120" y="14" width="88" height="32" rx="10" fill="#FAF5FF" stroke="#6B21A8" strokeWidth="2" />
          <rect x="0" y="48" width="224" height="58" rx="12" fill="#EC4899" stroke="#831843" strokeWidth="3" />
        </g>
      ) : env.furnitureStyle === 'kitchen_island' ? (
        <g transform="translate(65, 134)">
          <rect x="0" y="0" width="270" height="76" rx="10" fill="#F8FAFC" stroke="#475569" strokeWidth="3" />
          <rect x="-8" y="-6" width="286" height="16" rx="6" fill="#CBD5E1" stroke="#334155" strokeWidth="2.5" />
          <rect x="18" y="20" width="66" height="44" rx="4" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
          <rect x="102" y="20" width="66" height="44" rx="4" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
          <rect x="186" y="20" width="66" height="44" rx="4" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
        </g>
      ) : env.furnitureStyle === 'sound_booth' ? (
        <g transform="translate(72, 132)">
          <rect x="0" y="0" width="256" height="74" rx="12" fill="#1E293B" stroke="#818CF8" strokeWidth="3" />
          <circle cx="48" cy="36" r="22" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.5" />
          <circle cx="48" cy="36" r="9" fill="#6366F1" />
          <circle cx="208" cy="36" r="22" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.5" />
          <circle cx="208" cy="36" r="9" fill="#6366F1" />
          <rect x="86" y="16" width="84" height="42" rx="6" fill="#312E81" stroke="#A5B4FC" strokeWidth="2" />
        </g>
      ) : (
        /* Plush Living Room / Lounge / Playroom Sofa */
        <g transform="translate(70, 126)">
          {/* Backrest */}
          <rect x="14" y="0" width="232" height="58" rx="18" fill={env.accentColor} stroke="#1E1B4B" strokeWidth="3" />
          {/* Left & Right Armrests */}
          <rect x="0" y="24" width="32" height="62" rx="12" fill={env.accentColor} stroke="#1E1B4B" strokeWidth="3" />
          <rect x="228" y="24" width="32" height="62" rx="12" fill={env.accentColor} stroke="#1E1B4B" strokeWidth="3" />
          {/* Cushions */}
          <rect x="28" y="42" width="100" height="40" rx="10" fill="#FFFFFF" fillOpacity="0.22" stroke="#1E1B4B" strokeWidth="2.5" />
          <rect x="132" y="42" width="100" height="40" rx="10" fill="#FFFFFF" fillOpacity="0.22" stroke="#1E1B4B" strokeWidth="2.5" />
          {/* Wooden Sofa Feet */}
          <rect x="18" y="84" width="12" height="10" rx="3" fill="#78350F" />
          <rect x="230" y="84" width="12" height="10" rx="3" fill="#78350F" />
        </g>
      )}

      {/* Decorative Potted Plant on Right Corner */}
      <g transform="translate(342, 140)">
        <path d="M10,36 L34,36 L30,58 L14,58 Z" fill="#EA580C" stroke="#7C2D12" strokeWidth="2.5" />
        <ellipse cx="22" cy="24" rx="16" ry="18" fill="#16A34A" stroke="#14532D" strokeWidth="2.5" />
        <ellipse cx="14" cy="18" rx="8" ry="12" fill="#22C55E" />
      </g>
    </svg>
  );
};

export const OccluderPropView: React.FC<{
  prop: RoomOccluderProp;
  isPeeked: boolean;
  onPeek: () => void;
}> = ({ prop, isPeeked, onPeek }) => {
  return (
    <button
      type="button"
      onClick={onPeek}
      title={`Tap to peek under ${prop.label}`}
      style={{
        left: `${prop.xPct}%`,
        top: `${prop.yPct}%`,
        width: `${prop.widthPct}%`,
        height: `${prop.heightPct}%`,
        transform: isPeeked ? 'translate(-50%, -62%) rotate(-12deg) scale(0.95)' : 'translate(-50%, -50%)',
      }}
      className={`absolute z-10 transition-all duration-300 cursor-pointer group ${
        isPeeked ? 'opacity-65' : 'opacity-95 hover:scale-105'
      }`}
    >
      {prop.kind === 'cushion' && (
        <svg viewBox="0 0 80 65" className="w-full h-full drop-shadow-md">
          <rect x="6" y="6" width="68" height="52" rx="16" fill={prop.color} stroke="#1E1B4B" strokeWidth="3.5" />
          <path d="M18,18 Q40,28 62,18" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="40" cy="32" r="5" fill="#FDE047" stroke="#1E1B4B" strokeWidth="2" />
        </svg>
      )}
      {prop.kind === 'coffee_table' && (
        <svg viewBox="0 0 140 75" className="w-full h-full drop-shadow-lg">
          <rect x="18" y="45" width="10" height="22" rx="3" fill="#78350F" stroke="#451A03" strokeWidth="2" />
          <rect x="112" y="45" width="10" height="22" rx="3" fill="#78350F" stroke="#451A03" strokeWidth="2" />
          <rect x="6" y="10" width="128" height="40" rx="14" fill="#F59E0B" stroke="#78350F" strokeWidth="3.5" />
          <rect x="14" y="16" width="112" height="26" rx="10" fill="#FDE68A" fillOpacity="0.55" />
        </svg>
      )}
      {prop.kind === 'rug_corner' && (
        <svg viewBox="0 0 90 60" className="w-full h-full drop-shadow-md">
          <path
            d="M8,48 Q20,10 82,12 L80,50 Z"
            fill={prop.color}
            stroke="#1E293B"
            strokeWidth="3"
          />
          <path d="M14,44 Q30,22 72,20" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="2.5" fill="none" strokeDasharray="5 4" />
        </svg>
      )}
      <span className="sr-only">{prop.label}</span>
    </button>
  );
};

export const CategoryIconSvg: React.FC<{ categoryId: ObjectCategoryId; className?: string }> = ({
  categoryId,
  className = 'w-5 h-5',
}) => {
  switch (categoryId) {
    case 'scrap_paper':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <path d="M6,5 L22,5 L26,11 L26,27 L6,27 Z" fill="#FEF08A" stroke="#1E293B" strokeWidth="2.2" />
          <line x1="10" y1="13" x2="21" y2="13" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
          <line x1="10" y1="19" x2="18" y2="19" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'musical_instruments':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <circle cx="11" cy="23" r="4.5" fill="#FDE047" stroke="#1E293B" strokeWidth="2" />
          <circle cx="22" cy="20" r="4.5" fill="#FDE047" stroke="#1E293B" strokeWidth="2" />
          <path d="M15,22 L15,8 L26,6 L26,19" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'handbags':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <path d="M11,11 C11,6 21,6 21,11" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
          <rect x="5" y="11" width="22" height="16" rx="4" fill="#F472B6" stroke="#1E293B" strokeWidth="2.2" />
          <circle cx="16" cy="18" r="2.2" fill="#FDE047" />
        </svg>
      );
    case 'clothes_shoes':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <path d="M6,10 L11,7 L21,7 L26,10 L24,16 L21,15 L21,26 L11,26 L11,15 L8,16 Z" fill="#60A5FA" stroke="#1E293B" strokeWidth="2" />
        </svg>
      );
    case 'books_media':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <rect x="6" y="5" width="19" height="22" rx="3" fill="#34D399" stroke="#1E293B" strokeWidth="2.2" />
          <rect x="10" y="9" width="11" height="5" rx="1.5" fill="#FFFFFF" />
        </svg>
      );
    case 'toys_plush':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <circle cx="10" cy="9" r="3.5" fill="#F59E0B" stroke="#1E293B" strokeWidth="2" />
          <circle cx="22" cy="9" r="3.5" fill="#F59E0B" stroke="#1E293B" strokeWidth="2" />
          <circle cx="16" cy="17" r="9" fill="#FBBF24" stroke="#1E293B" strokeWidth="2.2" />
          <circle cx="13" cy="15" r="1.4" fill="#1E293B" />
          <circle cx="19" cy="15" r="1.4" fill="#1E293B" />
        </svg>
      );
    case 'cosmetics':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <rect x="11" y="15" width="10" height="12" rx="2" fill="#1E293B" stroke="#FFFFFF" strokeWidth="1.5" />
          <path d="M13,15 L13,8 L19,5 L19,15 Z" fill="#FB7185" stroke="#1E293B" strokeWidth="1.8" />
        </svg>
      );
    case 'bottles':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <rect x="13" y="4" width="6" height="4" rx="1" fill="#FDE047" stroke="#1E293B" strokeWidth="1.8" />
          <rect x="10" y="8" width="12" height="19" rx="4" fill="#22D3EE" stroke="#1E293B" strokeWidth="2" />
        </svg>
      );
    case 'hats_glasses':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <ellipse cx="16" cy="21" rx="13" ry="4" fill="#FACC15" stroke="#1E293B" strokeWidth="2" />
          <path d="M8,20 C8,10 24,10 24,20 Z" fill="#F59E0B" stroke="#1E293B" strokeWidth="2" />
        </svg>
      );
    case 'electronics':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <rect x="8" y="4" width="16" height="24" rx="3.5" fill="#334155" stroke="#FFFFFF" strokeWidth="1.8" />
          <rect x="10.5" y="7.5" width="11" height="15" rx="1.5" fill="#38BDF8" />
        </svg>
      );
    case 'kitchenware':
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <rect x="7" y="10" width="15" height="15" rx="4" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <path d="M22,13 C27,13 27,21 22,21" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 32 32" className={className}>
          <polygon points="16,4 20,12 28,13 22,19 24,27 16,23 8,27 10,19 4,13 12,12" fill="#FDE047" stroke="#1E293B" strokeWidth="2" />
        </svg>
      );
  }
};

/**
 * Crisp original cartoon SVG artwork for each of the 60 household objects + mystery/bonus items.
 */
export const MessyObjectSvg: React.FC<{
  spec: ObjectSpec;
  specialKind?: 'normal' | 'bonus_coins' | 'mystery_box';
  className?: string;
}> = ({ spec, specialKind = 'normal', className = 'w-full h-full' }) => {
  if (specialKind === 'mystery_box') {
    return (
      <svg viewBox="0 0 60 60" className={className}>
        <rect x="8" y="18" width="44" height="34" rx="7" fill="#9333EA" stroke="#1E1B4B" strokeWidth="3" />
        <rect x="5" y="12" width="50" height="12" rx="4" fill="#A855F7" stroke="#1E1B4B" strokeWidth="3" />
        <rect x="26" y="12" width="8" height="40" fill="#FACC15" stroke="#1E1B4B" strokeWidth="2" />
        <text x="30" y="41" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="900">?</text>
      </svg>
    );
  }

  if (specialKind === 'bonus_coins') {
    return (
      <svg viewBox="0 0 60 60" className={className}>
        <circle cx="30" cy="30" r="22" fill="#FACC15" stroke="#854D0E" strokeWidth="3.5" />
        <circle cx="30" cy="30" r="15" fill="#FDE047" stroke="#CA8A04" strokeWidth="2" />
        <text x="30" y="36" textAnchor="middle" fill="#854D0E" fontSize="19" fontWeight="900">★</text>
      </svg>
    );
  }

  const p = spec.primaryColor;
  const s = spec.secondaryColor;
  const a = spec.accentColor;

  switch (spec.key) {
    case 'crumpled_note':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <path d="M15,12 L42,10 L48,26 L44,47 L16,49 L10,32 Z" fill={p} stroke="#1E293B" strokeWidth="3" strokeLinejoin="round" />
          <path d="M18,22 L38,18 M20,31 L39,34 M22,40 L33,38" stroke={a} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'paper_plane':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <polygon points="8,28 52,12 36,48 26,35" fill={p} stroke="#1E293B" strokeWidth="3" strokeLinejoin="round" />
          <polygon points="26,35 52,12 31,38" fill={s} stroke="#1E293B" strokeWidth="2" />
        </svg>
      );
    case 'sticky_memo':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <rect x="12" y="12" width="36" height="36" rx="4" fill={p} stroke="#1E293B" strokeWidth="3" />
          <rect x="12" y="12" width="36" height="9" fill={s} stroke="#1E293B" strokeWidth="2" />
          <line x1="18" y1="29" x2="40" y2="29" stroke={a} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="18" y1="38" x2="34" y2="38" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'torn_ticket':
    case 'open_envelope':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <rect x="9" y="16" width="42" height="28" rx="4" fill={p} stroke="#1E293B" strokeWidth="3" />
          <path d="M9,16 L30,32 L51,16" fill={s} stroke="#1E293B" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="30" cy="31" r="4" fill={a} />
        </svg>
      );
    case 'guitar':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <rect x="34" y="6" width="8" height="24" rx="2" transform="rotate(35 38 18)" fill={a} stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="22" cy="40" r="14" fill={p} stroke="#1E293B" strokeWidth="3" />
          <circle cx="30" cy="31" r="10" fill={p} stroke="#1E293B" strokeWidth="3" />
          <circle cx="24" cy="38" r="5" fill={a} stroke={s} strokeWidth="2" />
        </svg>
      );
    case 'trumpet':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <rect x="10" y="26" width="28" height="8" rx="4" fill={p} stroke="#1E293B" strokeWidth="2.5" />
          <polygon points="36,24 52,14 52,46 36,36" fill={p} stroke="#1E293B" strokeWidth="2.8" strokeLinejoin="round" />
          <rect x="20" y="20" width="12" height="6" rx="2" fill={s} stroke="#1E293B" strokeWidth="2" />
        </svg>
      );
    case 'drum':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <rect x="11" y="20" width="38" height="24" rx="6" fill={p} stroke="#1E293B" strokeWidth="3" />
          <ellipse cx="30" cy="20" rx="19" ry="7" fill={s} stroke="#1E293B" strokeWidth="2.8" />
          <line x1="18" y1="25" x2="24" y2="42" stroke={a} strokeWidth="2.5" />
          <line x1="36" y1="25" x2="42" y2="42" stroke={a} strokeWidth="2.5" />
        </svg>
      );
    case 'maraca':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <rect x="27" y="34" width="7" height="18" rx="3.5" fill={a} stroke="#1E293B" strokeWidth="2.5" />
          <ellipse cx="30" cy="22" rx="13" ry="15" fill={p} stroke="#1E293B" strokeWidth="3" />
          <path d="M18,22 Q30,27 42,22" stroke={s} strokeWidth="4" fill="none" />
        </svg>
      );
    case 'keyboard_mini':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <rect x="7" y="18" width="46" height="24" rx="5" fill={p} stroke="#1E293B" strokeWidth="3" />
          <rect x="12" y="26" width="36" height="12" rx="2" fill={s} />
          <rect x="17" y="26" width="4" height="7" fill={p} />
          <rect x="25" y="26" width="4" height="7" fill={p} />
          <rect x="33" y="26" width="4" height="7" fill={p} />
          <rect x="41" y="26" width="4" height="7" fill={p} />
        </svg>
      );
    case 'tote_bag':
    case 'purple_purse':
    case 'leather_satchel':
    case 'evening_clutch':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <path d="M21,21 C21,10 39,10 39,21" fill="none" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
          <rect x="11" y="21" width="38" height="29" rx="7" fill={p} stroke="#1E293B" strokeWidth="3" />
          <path d="M11,29 L49,29" stroke={s} strokeWidth="3" />
          <circle cx="30" cy="34" r="4" fill={a} stroke="#1E293B" strokeWidth="2" />
        </svg>
      );
    case 'mini_backpack':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <path d="M23,13 C23,7 37,7 37,13" fill="none" stroke="#1E293B" strokeWidth="3.5" />
          <rect x="14" y="13" width="32" height="37" rx="10" fill={p} stroke="#1E293B" strokeWidth="3" />
          <rect x="19" y="30" width="22" height="14" rx="5" fill={s} stroke="#1E293B" strokeWidth="2.5" />
        </svg>
      );
    case 'sneaker':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <path d="M12,38 L15,20 L27,20 L35,29 L49,31 L50,42 L10,42 Z" fill={p} stroke="#1E293B" strokeWidth="3" strokeLinejoin="round" />
          <rect x="10" y="39" width="41" height="6" rx="3" fill={s} stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="24" cy="27" r="2.2" fill={a} />
        </svg>
      );
    case 'high_heel':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <path d="M12,18 L22,18 L24,33 L49,38 L49,45 L24,42 L19,45 L14,45 L14,29 Z" fill={p} stroke="#1E293B" strokeWidth="3" strokeLinejoin="round" />
        </svg>
      );
    case 'sweater':
    case 'winter_scarf':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <path d="M10,20 L20,12 L40,12 L50,20 L46,31 L40,28 L40,48 L20,48 L20,28 L14,31 Z" fill={p} stroke="#1E293B" strokeWidth="3" strokeLinejoin="round" />
          <rect x="21" y="25" width="18" height="6" fill={a} />
        </svg>
      );
    case 'striped_sock':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <path d="M22,10 L36,10 L36,33 L47,39 C50,43 47,49 41,49 L24,44 C21,42 22,38 22,34 Z" fill={p} stroke="#1E293B" strokeWidth="3" />
          <rect x="23" y="16" width="12" height="5" fill={s} />
        </svg>
      );
    case 'red_book':
    case 'spiral_pad':
    case 'comic_mag':
    case 'green_atlas':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <rect x="13" y="10" width="34" height="40" rx="5" fill={p} stroke="#1E293B" strokeWidth="3" />
          <rect x="13" y="10" width="8" height="40" rx="3" fill={a} stroke="#1E293B" strokeWidth="2.5" />
          <rect x="25" y="17" width="16" height="9" rx="2" fill={s} />
        </svg>
      );
    case 'newspaper':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <rect x="10" y="13" width="40" height="34" rx="4" fill={p} stroke="#1E293B" strokeWidth="3" />
          <rect x="15" y="18" width="16" height="11" rx="2" fill={a} />
          <line x1="34" y1="20" x2="45" y2="20" stroke={a} strokeWidth="2.5" />
          <line x1="34" y1="26" x2="45" y2="26" stroke={a} strokeWidth="2.5" />
          <line x1="15" y1="35" x2="45" y2="35" stroke={s} strokeWidth="3" />
          <line x1="15" y1="41" x2="39" y2="41" stroke={s} strokeWidth="3" />
        </svg>
      );
    case 'teddy_bear':
    case 'rag_doll':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <circle cx="18" cy="15" r="6" fill={p} stroke="#1E293B" strokeWidth="2.8" />
          <circle cx="42" cy="15" r="6" fill={p} stroke="#1E293B" strokeWidth="2.8" />
          <circle cx="30" cy="40" r="13" fill={p} stroke="#1E293B" strokeWidth="3" />
          <circle cx="30" cy="24" r="12" fill={p} stroke="#1E293B" strokeWidth="3" />
          <ellipse cx="30" cy="27" rx="5.5" ry="4" fill={s} />
          <circle cx="25.5" cy="21" r="2" fill="#1E293B" />
          <circle cx="34.5" cy="21" r="2" fill="#1E293B" />
          <circle cx="30" cy="25.5" r="1.8" fill="#1E293B" />
        </svg>
      );
    case 'rubber_duck':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <ellipse cx="28" cy="39" rx="16" ry="12" fill={p} stroke="#1E293B" strokeWidth="3" />
          <circle cx="35" cy="22" r="10" fill={p} stroke="#1E293B" strokeWidth="3" />
          <polygon points="44,21 53,24 44,27" fill={s} stroke="#1E293B" strokeWidth="2" />
          <circle cx="37" cy="20" r="2" fill={a} />
        </svg>
      );
    case 'toy_robot':
    case 'stack_blocks':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <line x1="30" y1="6" x2="30" y2="14" stroke="#1E293B" strokeWidth="3" />
          <circle cx="30" cy="6" r="3" fill={a} stroke="#1E293B" strokeWidth="2" />
          <rect x="17" y="14" width="26" height="18" rx="5" fill={p} stroke="#1E293B" strokeWidth="3" />
          <circle cx="24" cy="22" r="2.5" fill="#FFFFFF" />
          <circle cx="36" cy="22" r="2.5" fill="#FFFFFF" />
          <rect x="15" y="34" width="30" height="17" rx="5" fill={s} stroke="#1E293B" strokeWidth="3" />
        </svg>
      );
    case 'lipstick':
    case 'nail_polish':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <rect x="21" y="29" width="18" height="22" rx="4" fill={s} stroke="#1E293B" strokeWidth="3" />
          <rect x="23" y="22" width="14" height="8" fill={a} stroke="#1E293B" strokeWidth="2" />
          <path d="M25,22 L25,11 L35,7 L35,22 Z" fill={p} stroke="#1E293B" strokeWidth="2.5" />
        </svg>
      );
    case 'perfume':
    case 'cream_jar':
    case 'makeup_brush':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <rect x="23" y="10" width="14" height="9" rx="3" fill={a} stroke="#1E293B" strokeWidth="2.5" />
          <rect x="14" y="19" width="32" height="31" rx="10" fill={p} stroke="#1E293B" strokeWidth="3" />
          <rect x="21" y="27" width="18" height="13" rx="3" fill="#FFFFFF" fillOpacity="0.7" />
        </svg>
      );
    case 'water_bottle':
    case 'thermos':
    case 'milk_bottle':
    case 'soda_can':
    case 'juice_box':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <rect x="23" y="7" width="14" height="7" rx="2.5" fill={a} stroke="#1E293B" strokeWidth="2.5" />
          <rect x="18" y="14" width="24" height="37" rx="7" fill={p} stroke="#1E293B" strokeWidth="3" />
          <rect x="20" y="26" width="20" height="12" fill={s} />
        </svg>
      );
    case 'sun_hat':
    case 'baseball_cap':
    case 'beanie':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <ellipse cx="30" cy="39" rx="23" ry="8" fill={p} stroke="#1E293B" strokeWidth="3" />
          <path d="M16,37 C16,17 44,17 44,37 Z" fill={s} stroke="#1E293B" strokeWidth="3" />
          <path d="M16,33 L44,33" stroke={a} strokeWidth="4" />
        </svg>
      );
    case 'sunglasses':
    case 'round_glasses':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <rect x="8" y="23" width="19" height="14" rx="5" fill={p} stroke="#1E293B" strokeWidth="3" />
          <rect x="33" y="23" width="19" height="14" rx="5" fill={p} stroke="#1E293B" strokeWidth="3" />
          <path d="M27,28 L33,28" stroke="#1E293B" strokeWidth="3.5" />
          <line x1="12" y1="27" x2="17" y2="33" stroke={a} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'smartphone':
    case 'tablet':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <rect x="16" y="8" width="28" height="44" rx="6" fill={p} stroke="#1E293B" strokeWidth="3" />
          <rect x="20" y="13" width="20" height="31" rx="2.5" fill={s} />
          <circle cx="30" cy="47.5" r="2" fill="#FFFFFF" />
        </svg>
      );
    case 'gamepad':
    case 'camera':
    case 'headphones':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <rect x="10" y="20" width="40" height="22" rx="10" fill={p} stroke="#1E293B" strokeWidth="3" />
          <circle cx="21" cy="31" r="4.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <circle cx="38" cy="28" r="2.8" fill={a} />
          <circle cx="42" cy="34" r="2.8" fill="#FACC15" />
        </svg>
      );
    case 'coffee_mug':
    case 'teapot':
    case 'ceramic_bowl':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <path d="M40,24 C49,24 49,38 40,38" fill="none" stroke="#1E293B" strokeWidth="4" />
          <rect x="13" y="18" width="28" height="28" rx="7" fill={p} stroke="#1E293B" strokeWidth="3" />
          <ellipse cx="27" cy="21" rx="10" ry="3.5" fill={a} />
          <circle cx="27" cy="32" r="4.5" fill={s} />
        </svg>
      );
    case 'frying_pan':
    case 'whisk':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <rect x="36" y="27" width="18" height="7" rx="3.5" fill={a} stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="23" cy="30" r="16" fill={p} stroke="#1E293B" strokeWidth="3" />
          <circle cx="23" cy="30" r="10" fill={s} />
        </svg>
      );
    default:
      /* Snow globe, trophy cup, candle, succulent, alarm clock */
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <circle cx="30" cy="26" r="16" fill={p} stroke="#1E293B" strokeWidth="3" />
          <rect x="18" y="40" width="24" height="10" rx="4" fill={s} stroke="#1E293B" strokeWidth="2.8" />
          <polygon points="30,17 33,24 40,25 35,30 36,36 30,33 24,36 25,30 20,25 27,24" fill={a} />
        </svg>
      );
  }
};

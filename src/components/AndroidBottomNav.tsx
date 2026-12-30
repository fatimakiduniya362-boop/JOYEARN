import React from 'react';
import { Gamepad2, CheckSquare, Bookmark } from 'lucide-react';
import { motion } from 'motion/react';
import { hapticService } from '../services/haptics';

export type BottomNavTab = 'home' | 'past_papers' | 'watch' | 'vlogs' | 'games' | 'tasks' | 'wallet' | 'saved_papers' | 'profile' | 'badges';

interface AndroidBottomNavProps {
  activeTab: BottomNavTab;
  onSelectTab: (tab: BottomNavTab) => void;
  seniorMode: boolean;
  uncompletedTasksCount?: number;
  reducedMotion?: boolean;
  darkMode?: boolean;
}

/**
 * Custom vector Reels short-video icon (clapperboard notch top + crisp rounded play emblem).
 * Inactive: crisp precision outline. Active: vibrant pink fill with high-contrast play cutout.
 */
export const ReelsNavIcon: React.FC<{ active: boolean; className?: string }> = ({
  active,
  className = 'w-[22px] h-[22px]',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {active ? (
      <>
        <rect x="2.5" y="3.5" width="19" height="17" rx="4.5" fill="currentColor" />
        <path d="M2.8 8.2H21.2" stroke="#09090b" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M8.5 3.6L6.8 8.1" stroke="#09090b" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M15.4 3.6L13.7 8.1" stroke="#09090b" strokeWidth="1.6" strokeLinecap="round" />
        <path
          d="M10.2 11.1C10.2 10.65 10.7 10.38 11.08 10.62L15.35 13.3C15.7 13.52 15.7 14.04 15.35 14.26L11.08 16.94C10.7 17.18 10.2 16.91 10.2 16.46V11.1Z"
          fill="#ffffff"
        />
      </>
    ) : (
      <>
        <rect
          x="3"
          y="4"
          width="18"
          height="16"
          rx="4.2"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path d="M3.3 8.4H20.7" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
        <path d="M8.8 4.2L7.1 8.3" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
        <path d="M15.2 4.2L13.5 8.3" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
        <path
          d="M10.4 11.45C10.4 11.08 10.8 10.85 11.12 11.05L14.78 13.35C15.08 13.54 15.08 13.97 14.78 14.16L11.12 16.46C10.8 16.66 10.4 16.43 10.4 16.06V11.45Z"
          fill="currentColor"
        />
      </>
    )}
  </svg>
);

/**
 * Custom premium faceted diamond/gem icon for the Violet navigation tab.
 * Features a crisp neon purple-violet outline and subtle luminous glow in both
 * unselected and selected states.
 */
export const VioletDiamondIcon: React.FC<{ active: boolean; className?: string }> = ({
  active,
  className = 'w-[22px] h-[22px]',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="violetGemStroke" x1="3" y1="4" x2="21" y2="20" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor={active ? '#e9d5ff' : '#c084fc'} />
        <stop offset="50%" stopColor={active ? '#a855f7' : '#9333ea'} />
        <stop offset="100%" stopColor={active ? '#ec4899' : '#7c3aed'} />
      </linearGradient>
      <linearGradient id="violetGemFill" x1="12" y1="3.5" x2="12" y2="20.5" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#c084fc" stopOpacity={active ? '0.95' : '0.2'} />
        <stop offset="48%" stopColor="#9333ea" stopOpacity={active ? '0.92' : '0.1'} />
        <stop offset="100%" stopColor="#6d28d9" stopOpacity={active ? '0.95' : '0.14'} />
      </linearGradient>
      <filter id="violetGemGlow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation={active ? '1.2' : '0.6'} result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    <g filter="url(#violetGemGlow)">
      {/* Outer faceted diamond silhouette */}
      <path
        d="M6.3 4.2H17.7L21.3 9.4L12 20.1L2.7 9.4L6.3 4.2Z"
        fill="url(#violetGemFill)"
        stroke="url(#violetGemStroke)"
        strokeWidth={active ? '1.9' : '1.75'}
        strokeLinejoin="round"
      />
      {/* Crown girdle line */}
      <path
        d="M2.9 9.4H21.1"
        stroke={active ? '#f3e8ff' : '#a855f7'}
        strokeWidth={active ? '1.35' : '1.2'}
        strokeOpacity={active ? '0.95' : '0.8'}
      />
      {/* Inner crown & pavilion facet lines */}
      <path
        d="M9.1 4.3L7.7 9.4L12 19.8L16.3 9.4L14.9 4.3"
        stroke={active ? '#f3e8ff' : '#c084fc'}
        strokeWidth={active ? '1.2' : '1.05'}
        strokeOpacity={active ? '0.9' : '0.7'}
        strokeLinejoin="round"
      />
      <path
        d="M9.1 4.3L12 9.4L14.9 4.3"
        stroke={active ? '#ffffff' : '#d8b4fe'}
        strokeWidth="1.05"
        strokeOpacity={active ? '0.85' : '0.55'}
        strokeLinejoin="round"
      />
      {/* Subtle top-left crystal highlight */}
      {active && (
        <path
          d="M7.2 6.2L9.4 6.2"
          stroke="#ffffff"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeOpacity="0.9"
        />
      )}
    </g>
  </svg>
);

export const AndroidBottomNav: React.FC<AndroidBottomNavProps> = ({
  activeTab,
  onSelectTab,
  seniorMode,
  reducedMotion = false,
  darkMode = false,
}) => {
  const tabs: Array<{
    id: 'past_papers' | 'games' | 'tasks' | 'wallet' | 'saved_papers';
    label: string;
    urduLabel: string;
    iconType: 'past_papers' | 'games' | 'tasks' | 'violet' | 'save';
  }> = [
    {
      id: 'past_papers',
      label: 'PAST PAPERS',
      urduLabel: 'ماضی کے پرچے',
      iconType: 'past_papers',
    },
    {
      id: 'games',
      label: 'GAMES',
      urduLabel: 'گیمز',
      iconType: 'games',
    },
    {
      id: 'tasks',
      label: 'TASKS',
      urduLabel: 'ٹاسک',
      iconType: 'tasks',
    },
    {
      id: 'wallet',
      label: 'VIOLET',
      urduLabel: 'وائلیٹ',
      iconType: 'violet',
    },
    {
      id: 'saved_papers',
      label: 'SAVE',
      urduLabel: 'محفوظ',
      iconType: 'save',
    },
  ];

  const handleTabClick = (tabId: 'past_papers' | 'games' | 'tasks' | 'wallet' | 'saved_papers') => {
    hapticService.selection();
    onSelectTab(tabId);
  };

  return (
    <nav
      aria-label="Primary Navigation"
      className={`w-full backdrop-blur-xl border-t px-1 min-[360px]:px-2 pt-1 pb-[max(env(safe-area-inset-bottom),6px)] grid grid-cols-5 z-30 transition-colors ${
        darkMode
          ? 'bg-black/95 border-white/10 text-white'
          : 'bg-white/95 dark:bg-slate-950/95 border-slate-200/80 dark:border-white/10'
      }`}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const isViolet = tab.iconType === 'violet';

        return (
          <motion.button
            key={tab.id}
            type="button"
            whileTap={reducedMotion ? undefined : { scale: 0.92 }}
            onClick={() => handleTabClick(tab.id)}
            aria-label={tab.label}
            aria-current={isActive ? 'page' : undefined}
            className="flex-1 flex flex-col items-center justify-center relative min-h-[46px] py-1 select-none group focus-visible:outline-2 focus-visible:outline-pink-500 rounded-lg"
          >
            {isActive &&
              (reducedMotion ? (
                <span
                  className={`absolute top-0 w-7 h-[2.5px] rounded-full ${
                    isViolet
                      ? 'bg-gradient-to-r from-purple-500 via-violet-400 to-pink-500 shadow-[0_0_8px_rgba(168,85,247,0.75)]'
                      : 'bg-pink-500'
                  }`}
                />
              ) : (
                <motion.span
                  layoutId="bottomNavIndicator"
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                  className={`absolute top-0 w-7 h-[2.5px] rounded-full ${
                    isViolet
                      ? 'bg-gradient-to-r from-purple-500 via-violet-400 to-pink-500 shadow-[0_0_8px_rgba(168,85,247,0.75)]'
                      : 'bg-pink-500'
                  }`}
                />
              ))}

            <motion.span
              animate={
                isActive && !reducedMotion
                  ? { scale: [1, 1.12, 1], y: -1 }
                  : { scale: 1, y: 0 }
              }
              transition={{ duration: 0.2 }}
              className={`relative z-10 inline-flex items-center justify-center transition-colors ${
                isViolet
                  ? isActive
                    ? 'text-purple-400 drop-shadow-[0_0_8px_rgba(168,85,247,0.65)]'
                    : 'text-purple-400/85 group-hover:text-purple-300'
                  : isActive
                  ? 'text-pink-500'
                  : darkMode
                  ? 'text-white/80 group-hover:text-white'
                  : 'text-slate-600 dark:text-slate-300 group-hover:text-pink-500'
              }`}
            >
              {tab.iconType === 'past_papers' ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-[22px] h-[22px]"
                  aria-hidden="true"
                >
                  <rect
                    x="6.5"
                    y="2.5"
                    width="13"
                    height="16"
                    rx="2"
                    transform="rotate(6 6.5 2.5)"
                    fill={activeTab === 'past_papers' ? '#f472b6' : 'currentColor'}
                    fillOpacity={activeTab === 'past_papers' ? '0.35' : '0.16'}
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M4 6.5C4 5.39543 4.89543 4.5 6 4.5H15C16.1046 4.5 17 5.39543 17 6.5V19.5C17 20.6046 16.1046 21.5 15 21.5H6C4.89543 21.5 4 20.6046 4 19.5V6.5Z"
                    fill={activeTab === 'past_papers' ? 'currentColor' : 'none'}
                    fillOpacity={activeTab === 'past_papers' ? '0.18' : '0'}
                    stroke="currentColor"
                    strokeWidth={activeTab === 'past_papers' ? '1.9' : '1.7'}
                  />
                  <path
                    d="M7.2 9H13.8M7.2 12.2H13.8M7.2 15.4H11.2"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M11.6 17.8L12.9 19.1L15.1 16.6"
                    stroke="#34d399"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : tab.iconType === 'violet' ? (
                <VioletDiamondIcon active={isActive} className="w-[23px] h-[23px]" />
              ) : tab.iconType === 'games' ? (
                <Gamepad2 className="w-[21px] h-[21px]" strokeWidth={isActive ? 2.25 : 1.75} />
              ) : tab.iconType === 'tasks' ? (
                <CheckSquare className="w-[21px] h-[21px]" strokeWidth={isActive ? 2.25 : 1.75} />
              ) : (
                <Bookmark
                  className="w-[21px] h-[21px]"
                  strokeWidth={isActive ? 2.2 : 1.75}
                  fill={isActive ? 'currentColor' : 'none'}
                />
              )}
            </motion.span>

            <span
              className={`text-[10px] mt-1 transition-colors tracking-tight truncate max-w-full leading-none ${
                isViolet
                  ? isActive
                    ? 'text-purple-400 font-bold'
                    : darkMode
                    ? 'text-purple-200/80 font-medium group-hover:text-purple-200'
                    : 'text-purple-700/85 dark:text-purple-300 font-medium'
                  : isActive
                  ? 'text-pink-500 font-bold'
                  : darkMode
                  ? 'text-white/75 font-medium group-hover:text-white'
                  : 'text-slate-600 dark:text-slate-400 font-medium'
              }`}
            >
              {seniorMode ? tab.urduLabel : tab.label}
            </span>
          </motion.button>
        );
      })}
    </nav>
  );
};

import React from 'react';
import { Gamepad2, CheckSquare, Wallet, MonitorPlay } from 'lucide-react';
import { motion } from 'motion/react';
import { hapticService } from '../services/haptics';

interface AndroidBottomNavProps {
  activeTab: 'home' | 'watch' | 'vlogs' | 'games' | 'tasks' | 'wallet' | 'badges';
  onSelectTab: (tab: 'home' | 'watch' | 'vlogs' | 'games' | 'tasks' | 'wallet' | 'badges') => void;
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

export const AndroidBottomNav: React.FC<AndroidBottomNavProps> = ({
  activeTab,
  onSelectTab,
  seniorMode,
  reducedMotion = false,
  darkMode = false,
}) => {
  const tabs = [
    {
      id: 'home' as const,
      label: 'Reels',
      urduLabel: 'ریلز',
      isCustomReels: true,
      icon: MonitorPlay,
    },
    {
      id: 'vlogs' as const,
      label: 'Vlogs',
      urduLabel: 'وی لاگز',
      isCustomReels: false,
      icon: MonitorPlay,
    },
    {
      id: 'games' as const,
      label: 'Games',
      urduLabel: 'گیمز',
      isCustomReels: false,
      icon: Gamepad2,
    },
    {
      id: 'tasks' as const,
      label: 'Tasks',
      urduLabel: 'ٹاسک',
      isCustomReels: false,
      icon: CheckSquare,
    },
    {
      id: 'wallet' as const,
      label: 'Wallet',
      urduLabel: 'والیٹ',
      isCustomReels: false,
      icon: Wallet,
    },
  ];

  const handleTabClick = (tabId: 'home' | 'vlogs' | 'games' | 'tasks' | 'wallet') => {
    hapticService.selection();
    onSelectTab(tabId);
  };

  return (
    <nav
      aria-label="Primary Navigation"
      className={`w-full backdrop-blur-xl border-t px-2 pt-1 pb-[max(env(safe-area-inset-bottom),6px)] grid grid-cols-5 z-30 transition-colors ${
        darkMode
          ? 'bg-black/95 border-white/10 text-white'
          : 'bg-white/95 dark:bg-slate-950/95 border-slate-200/80 dark:border-white/10'
      }`}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const IconComponent = tab.icon;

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
                <span className="absolute top-0 w-7 h-[2.5px] rounded-full bg-pink-500" />
              ) : (
                <motion.span
                  layoutId="bottomNavIndicator"
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                  className="absolute top-0 w-7 h-[2.5px] rounded-full bg-pink-500"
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
                isActive
                  ? 'text-pink-500'
                  : darkMode
                  ? 'text-white/80 group-hover:text-white'
                  : 'text-slate-600 dark:text-slate-300 group-hover:text-pink-500'
              }`}
            >
              {tab.isCustomReels ? (
                <ReelsNavIcon active={isActive} className="w-[22px] h-[22px]" />
              ) : (
                <IconComponent
                  className="w-[21px] h-[21px]"
                  strokeWidth={isActive ? 2.25 : 1.75}
                />
              )}
            </motion.span>

            <span
              className={`text-[10px] mt-1 transition-colors tracking-tight truncate max-w-full leading-none ${
                isActive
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

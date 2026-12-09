import React from 'react';
import { Home, Gamepad2, CheckSquare, Wallet, Video } from 'lucide-react';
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
      label: 'Home',
      urduLabel: 'ہوم',
      icon: Home,
    },
    {
      id: 'vlogs' as const,
      label: 'Vlogs',
      urduLabel: 'وی لاگز',
      icon: Video,
    },
    {
      id: 'games' as const,
      label: 'Games',
      urduLabel: 'گیمز',
      icon: Gamepad2,
    },
    {
      id: 'tasks' as const,
      label: 'Tasks',
      urduLabel: 'ٹاسک',
      icon: CheckSquare,
    },
    {
      id: 'wallet' as const,
      label: 'Wallet',
      urduLabel: 'والیٹ',
      icon: Wallet,
    },
  ];

  const handleTabClick = (tabId: 'home' | 'vlogs' | 'games' | 'tasks' | 'wallet') => {
    hapticService.selection();
    onSelectTab(tabId);
  };

  return (
    <nav
      className={`w-full backdrop-blur-md border-t px-2 py-1.5 grid grid-cols-5 z-30 shadow-lg transition-colors ${
        darkMode
          ? 'bg-black/95 border-white/10 text-white'
          : 'bg-white/95 dark:bg-slate-900/95 border-pink-100 dark:border-slate-800'
      }`}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const IconComponent = tab.icon;

        return (
          <motion.button
            key={tab.id}
            type="button"
            whileTap={reducedMotion ? undefined : { scale: 0.94 }}
            onClick={() => handleTabClick(tab.id)}
            aria-label={tab.label}
            aria-current={isActive ? 'page' : undefined}
            className="flex-1 flex flex-col items-center justify-center relative py-1 select-none group"
          >
            <div
              className={`relative w-12 h-7 rounded-full flex items-center justify-center transition-colors ${
                isActive
                  ? darkMode
                    ? 'text-pink-400'
                    : 'text-rose-600 dark:text-rose-400'
                  : darkMode
                  ? 'text-slate-400 group-hover:text-pink-300 hover:bg-white/10'
                  : 'text-gray-500 dark:text-gray-400 group-hover:text-rose-600 hover:bg-pink-50/70'
              }`}
            >
              {isActive &&
                (reducedMotion ? (
                  <span
                    className={`absolute inset-0 rounded-full shadow-xs ${
                      darkMode ? 'bg-pink-500/20 border border-pink-500/30' : 'bg-rose-100 dark:bg-rose-950/70'
                    }`}
                  />
                ) : (
                  <motion.span
                    layoutId="bottomNavPill"
                    transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                    className={`absolute inset-0 rounded-full shadow-xs ${
                      darkMode ? 'bg-pink-500/20 border border-pink-500/30' : 'bg-rose-100 dark:bg-rose-950/70'
                    }`}
                  />
                ))}
              <motion.span
                animate={
                  isActive && !reducedMotion
                    ? { scale: [1, 1.16, 1], y: -1 }
                    : { scale: 1, y: 0 }
                }
                transition={{ duration: 0.25 }}
                className="relative z-10 inline-flex items-center justify-center"
              >
                <IconComponent className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.4 : 2} />
              </motion.span>
            </div>

            <span
              className={`text-[10px] mt-0.5 font-bold transition-colors tracking-tight truncate max-w-full ${
                isActive
                  ? darkMode
                    ? 'text-pink-400 font-extrabold'
                    : 'text-rose-600 dark:text-rose-400 font-extrabold'
                  : darkMode
                  ? 'text-slate-400'
                  : 'text-gray-600 dark:text-gray-400'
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

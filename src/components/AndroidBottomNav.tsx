import React from 'react';
import { Home, BookOpen, CheckSquare, Wallet, Video } from 'lucide-react';
import { motion } from 'motion/react';
import { hapticService } from '../services/haptics';

interface AndroidBottomNavProps {
  activeTab: 'home' | 'watch' | 'vlogs' | 'learn' | 'tasks' | 'wallet' | 'badges';
  onSelectTab: (tab: 'home' | 'watch' | 'vlogs' | 'learn' | 'tasks' | 'wallet' | 'badges') => void;
  seniorMode: boolean;
  uncompletedTasksCount: number;
  reducedMotion?: boolean;
}

export const AndroidBottomNav: React.FC<AndroidBottomNavProps> = ({
  activeTab,
  onSelectTab,
  seniorMode,
  uncompletedTasksCount,
  reducedMotion = false,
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
      id: 'learn' as const,
      label: 'Learn',
      urduLabel: 'کوئز',
      icon: BookOpen,
    },
    {
      id: 'tasks' as const,
      label: 'Tasks',
      urduLabel: 'ٹاسک',
      icon: CheckSquare,
      badge: uncompletedTasksCount > 0 ? uncompletedTasksCount : undefined,
    },
    {
      id: 'wallet' as const,
      label: 'Wallet',
      urduLabel: 'والیٹ',
      icon: Wallet,
    },
  ];

  const handleTabClick = (tabId: 'home' | 'vlogs' | 'learn' | 'tasks' | 'wallet') => {
    hapticService.selection();
    onSelectTab(tabId);
  };

  return (
    <nav className="w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-pink-100 dark:border-slate-800 px-2 py-1.5 grid grid-cols-5 z-30 shadow-lg">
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
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-gray-500 dark:text-gray-400 group-hover:text-rose-600 hover:bg-pink-50/70'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId={reducedMotion ? undefined : 'bottomNavPill'}
                  transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-rose-100 dark:bg-rose-950/70 shadow-xs"
                />
              )}
              <IconComponent className="w-[18px] h-[18px] relative z-10" strokeWidth={isActive ? 2.4 : 2} />
              {tab.badge && (
                <motion.span
                  initial={reducedMotion ? false : { scale: 0.75 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-0.5 right-0.5 z-20 w-4 h-4 rounded-full bg-rose-600 text-white text-[9px] font-black flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-xs"
                >
                  {tab.badge}
                </motion.span>
              )}
            </div>

            <span
              className={`text-[10px] mt-0.5 font-bold transition-colors tracking-tight truncate max-w-full ${
                isActive ? 'text-rose-600 dark:text-rose-400 font-extrabold' : 'text-gray-600 dark:text-gray-400'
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

import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { Play, Flame, Eye, Sparkles, TrendingUp, Award, Heart, ChevronRight } from 'lucide-react';
import { VlogItem, filterValidFeedVideos } from '../services/vlogService';
import {
  ENTERTAINMENT_BANNER_IMAGE,
  ENTERTAINMENT_CATEGORY_CARDS,
  FunnyEntertainmentCategory,
  inferEntertainmentCategory,
} from '../data/entertainmentCategories';
import {
  getEntertainmentDiscoverySections,
  UserTasteProfile,
} from '../services/recommendationService';
import { soundService } from '../services/soundService';

interface FunnyWorldSheetProps {
  videos: VlogItem[];
  tasteProfile: UserTasteProfile;
  selectedFunnyCategory: FunnyEntertainmentCategory | 'All';
  onSelectCategory: (cat: FunnyEntertainmentCategory | 'All') => void;
  onPlayVideo: (vlog: VlogItem, filteredList?: VlogItem[]) => void;
  reducedMotion?: boolean;
}

export const FunnyWorldSheet: React.FC<FunnyWorldSheetProps> = ({
  videos,
  tasteProfile,
  selectedFunnyCategory,
  onSelectCategory,
  onPlayVideo,
  reducedMotion = false,
}) => {
  const validVideos = useMemo(
    () => filterValidFeedVideos(videos, { requireDirectStream: true }),
    [videos]
  );

  const sections = useMemo(
    () => getEntertainmentDiscoverySections(validVideos, tasteProfile),
    [validVideos, tasteProfile]
  );

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const v of validVideos) {
      const cat = inferEntertainmentCategory(v);
      if (cat) map[cat] = (map[cat] || 0) + 1;
    }
    return map;
  }, [validVideos]);

  const filteredCategoryVideos = useMemo(() => {
    if (selectedFunnyCategory === 'All') return validVideos;
    return validVideos.filter(
      (v) =>
        v.entertainmentCategory === selectedFunnyCategory ||
        inferEntertainmentCategory(v) === selectedFunnyCategory
    );
  }, [validVideos, selectedFunnyCategory]);

  const renderShelf = (
    title: string,
    icon: React.ReactNode,
    items: VlogItem[]
  ) => {
    if (items.length === 0) return null;
    return (
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-black text-white flex items-center gap-2 tracking-tight">
            {icon}
            <span>{title}</span>
          </h3>
          <button
            type="button"
            onClick={() => onPlayVideo(items[0], items)}
            className="text-[11px] font-extrabold text-pink-400 hover:text-pink-300 flex items-center gap-0.5"
          >
            <span>Play All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
          {items.map((item, idx) => (
            <motion.button
              key={`${title}_${item.id}`}
              type="button"
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: reducedMotion ? 0 : Math.min(idx * 0.03, 0.24) }}
              whileTap={reducedMotion ? undefined : { scale: 0.95 }}
              onClick={() => {
                soundService.playClick();
                onPlayVideo(item, items);
              }}
              className="w-36 sm:w-40 shrink-0 aspect-[9/14] rounded-2xl overflow-hidden relative bg-slate-900 border border-white/10 hover:border-pink-500/70 group text-left transition-colors"
            >
              <img
                src={item.thumbnail}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent" />
              <div className="absolute top-2 left-2 right-2 flex items-center justify-between">
                {item.isTrending && (
                  <span className="px-1.5 py-0.5 rounded bg-gradient-to-r from-pink-600 to-purple-600 text-[9px] font-black uppercase text-white">
                    Hot
                  </span>
                )}
                <span className="ml-auto px-1.5 py-0.5 rounded bg-black/60 text-[9px] font-bold text-slate-200">
                  {item.duration || '0:30'}
                </span>
              </div>
              <div className="absolute bottom-0 inset-x-0 p-2.5 space-y-1">
                <p className="text-[11px] font-extrabold text-white line-clamp-2 leading-snug">
                  {item.title}
                </p>
                <div className="flex items-center justify-between text-[10px] text-slate-300">
                  <span className="truncate max-w-[65%]">{item.creatorName}</span>
                  <span className="flex items-center gap-0.5 text-pink-300 font-bold">
                    <Heart className="w-2.5 h-2.5 fill-pink-400 text-pink-400" />
                    {item.likeCount || 0}
                  </span>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </section>
    );
  };

  return (
    <div className="h-full overflow-y-auto bg-[#04040a] text-white px-3 sm:px-5 pt-20 pb-24 space-y-6">
      {/* Hero Banner */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="relative rounded-3xl overflow-hidden border border-pink-500/30 shadow-xl shadow-pink-950/30"
      >
        <img
          src={ENTERTAINMENT_BANNER_IMAGE}
          alt="JoyEarn Funny & Entertainment World"
          className="w-full h-36 sm:h-44 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-purple-950/60 flex flex-col justify-center p-5 space-y-1.5">
          <span className="inline-flex w-fit items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-pink-300 bg-pink-600/25 border border-pink-500/40 px-2.5 py-0.5 rounded-lg">
            <Sparkles className="w-3 h-3" /> Funny & Entertainment World
          </span>
          <h2 className="text-lg sm:text-xl font-black tracking-tight text-white">
            15 Comedy Worlds · Endless Pure Laughs
          </h2>
          <p className="text-xs text-slate-300 max-w-md">
            Tap any comedy category to launch continuous short-video playback — family-safe, smooth, and fast.
          </p>
        </div>
      </motion.div>

      {/* 15 Funny Category Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-white">All 15 Funny Categories</h3>
          {selectedFunnyCategory !== 'All' && (
            <button
              type="button"
              onClick={() => onSelectCategory('All')}
              className="text-xs font-extrabold text-pink-400 hover:text-pink-300"
            >
              Show All Categories
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
          {ENTERTAINMENT_CATEGORY_CARDS.map((card, idx) => {
            const isSelected = selectedFunnyCategory === card.id;
            const count = categoryCounts[card.id] || 0;
            return (
              <motion.button
                key={card.id}
                type="button"
                initial={reducedMotion ? false : { opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2, delay: reducedMotion ? 0 : Math.min(idx * 0.02, 0.25) }}
                whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                onClick={() => {
                  soundService.playClick();
                  onSelectCategory(isSelected ? 'All' : card.id);
                }}
                className={`relative rounded-2xl p-3 text-left overflow-hidden border transition-colors min-h-[96px] flex flex-col justify-between ${
                  isSelected
                    ? 'border-pink-400 ring-2 ring-pink-500/40 bg-gradient-to-br ' + card.gradient
                    : 'border-white/10 bg-[#0d0d18] hover:border-pink-500/50'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xl leading-none">{card.emoji}</span>
                  <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-black/40 text-pink-200">
                    {count} clips
                  </span>
                </div>
                <div className="mt-2">
                  <p className="text-xs font-black text-white leading-tight line-clamp-1">{card.id}</p>
                  <p className="text-[10px] text-slate-300/90 line-clamp-1 mt-0.5">{card.tagline}</p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Selected Category Filtered Grid */}
      {selectedFunnyCategory !== 'All' && (
        <section className="space-y-3 bg-white/5 border border-pink-500/25 rounded-3xl p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-white">
              {selectedFunnyCategory} ({filteredCategoryVideos.length})
            </h3>
            {filteredCategoryVideos.length > 0 && (
              <button
                type="button"
                onClick={() => onPlayVideo(filteredCategoryVideos[0], filteredCategoryVideos)}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 text-xs font-extrabold text-white flex items-center gap-1"
              >
                <Play className="w-3.5 h-3.5 fill-white" /> Watch Feed
              </button>
            )}
          </div>
          {filteredCategoryVideos.length === 0 ? (
            <p className="text-xs text-slate-400">
              No videos uploaded to {selectedFunnyCategory} yet — be the first creator!
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {filteredCategoryVideos.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => onPlayVideo(v, filteredCategoryVideos)}
                  className="aspect-[9/13] rounded-2xl overflow-hidden relative bg-slate-900 border border-white/10 hover:border-pink-400 text-left group"
                >
                  <img src={v.thumbnail} alt={v.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
                  <div className="absolute bottom-2 inset-x-2">
                    <p className="text-xs font-bold text-white line-clamp-2">{v.title}</p>
                    <p className="text-[10px] text-pink-300 mt-0.5">{v.creatorName}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 6 Viral & Recommendation Discovery Sections */}
      {renderShelf(
        'Trending Now',
        <Flame className="w-4 h-4 text-pink-500" />,
        sections.trendingNow
      )}
      {renderShelf(
        'Popular Comedy',
        <Sparkles className="w-4 h-4 text-purple-400" />,
        sections.popularComedy
      )}
      {renderShelf(
        "Today's Viral Videos",
        <TrendingUp className="w-4 h-4 text-rose-400" />,
        sections.todaysViralVideos
      )}
      {renderShelf(
        'Most Watched',
        <Eye className="w-4 h-4 text-cyan-400" />,
        sections.mostWatched
      )}
      {renderShelf(
        'New Creators',
        <Award className="w-4 h-4 text-amber-400" />,
        sections.newCreators
      )}
      {renderShelf(
        'Recommended For You',
        <Heart className="w-4 h-4 text-pink-400 fill-pink-400" />,
        sections.recommendedForYou
      )}
    </div>
  );
};

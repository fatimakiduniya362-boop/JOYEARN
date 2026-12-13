import React, { useMemo, useState } from 'react';
import {
  X,
  Search,
  Hash,
  UserCheck,
  UserPlus,
  Play,
  Flame,
  Clock,
  Trash2,
  Heart,
  BadgeCheck,
} from 'lucide-react';
import { VlogItem, filterValidFeedVideos } from '../services/vlogService';
import {
  FUNNY_ENTERTAINMENT_CATEGORIES,
  FunnyEntertainmentCategory,
} from '../data/entertainmentCategories';
import {
  extractTrendingHashtags,
  searchEntertainmentCatalog,
} from '../services/recommendationService';
import { soundService } from '../services/soundService';

const RECENT_SEARCH_KEY = 'joyearn_recent_searches_v1';

interface SearchDiscoveryModalProps {
  isOpen: boolean;
  onClose: () => void;
  videos: VlogItem[];
  followedCreators: string[];
  onToggleFollow: (creatorUid: string) => void;
  onSelectVideo: (vlog: VlogItem) => void;
  onOpenCreator: (uid: string, name?: string, photo?: string) => void;
}

export const SearchDiscoveryModal: React.FC<SearchDiscoveryModalProps> = ({
  isOpen,
  onClose,
  videos,
  followedCreators,
  onToggleFollow,
  onSelectVideo,
  onOpenCreator,
}) => {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FunnyEntertainmentCategory | 'All'>('All');
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(RECENT_SEARCH_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.slice(0, 8) : [];
    } catch {
      return [];
    }
  });

  const validVideos = useMemo(
    () => filterValidFeedVideos(videos, { requireDirectStream: true }),
    [videos]
  );

  const trendingHashtags = useMemo(() => extractTrendingHashtags(validVideos, 10), [validVideos]);

  const results = useMemo(
    () => searchEntertainmentCatalog(validVideos, query, selectedCategory),
    [validVideos, query, selectedCategory]
  );

  const commitRecentSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    const next = [clean, ...recentSearches.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 8);
    setRecentSearches(next);
    try {
      localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(next));
    } catch {}
  };

  const clearRecent = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem(RECENT_SEARCH_KEY);
    } catch {}
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#05050a] text-white flex flex-col">
      {/* Top Search Header */}
      <div className="px-3 py-3 border-b border-white/10 bg-black/80 backdrop-blur-xl flex items-center gap-2.5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Search"
          className="w-11 h-11 rounded-2xl bg-white/10 hover:bg-white/15 flex items-center justify-center shrink-0 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-pink-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            autoFocus
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query.trim()) {
                commitRecentSearch(query);
              }
            }}
            placeholder="Search funny videos, @creators, #hashtags..."
            className="w-full h-11 pl-10 pr-10 rounded-2xl bg-white/10 border border-white/15 focus:border-pink-500 text-sm text-white placeholder-slate-400 focus:outline-hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-slate-300"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="px-3 py-2.5 border-b border-white/10 flex items-center gap-2 overflow-x-auto no-scrollbar bg-[#090912]">
        <button
          type="button"
          onClick={() => setSelectedCategory('All')}
          className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all ${
            selectedCategory === 'All'
              ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-md shadow-pink-600/30'
              : 'bg-white/8 text-slate-300 hover:bg-white/15'
          }`}
        >
          All Categories
        </button>
        {FUNNY_ENTERTAINMENT_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all ${
              selectedCategory === cat
                ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-md shadow-pink-600/30'
                : 'bg-white/8 text-slate-300 hover:bg-white/15'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Recent Searches */}
        {recentSearches.length > 0 && !query.trim() && (
          <section>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-pink-400" />
                Recent Searches
              </h3>
              <button
                type="button"
                onClick={clearRecent}
                className="text-[11px] font-bold text-slate-400 hover:text-pink-400 flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" /> Clear
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {recentSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className="px-3 py-1.5 rounded-xl bg-white/8 hover:bg-pink-600/25 border border-white/10 text-xs font-semibold text-slate-200"
                >
                  {term}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Trending Hashtags */}
        {trendingHashtags.length > 0 && (
          <section>
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2.5">
              <Flame className="w-3.5 h-3.5 text-pink-500" />
              Trending Hashtags
            </h3>
            <div className="flex flex-wrap gap-2">
              {trendingHashtags.map((item) => (
                <button
                  key={item.tag}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setQuery(item.tag);
                    commitRecentSearch(item.tag);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-pink-600/20 to-purple-600/20 border border-pink-500/30 hover:border-pink-400 text-xs font-bold text-pink-200 flex items-center gap-1"
                >
                  <Hash className="w-3 h-3 text-pink-400" />
                  <span>{item.tag.replace(/^#/, '')}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Recommended Creators */}
        {results.creators.length > 0 && (
          <section>
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-3">
              {query.trim() ? 'Matching Creators' : 'Recommended Creators'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {results.creators.slice(0, 6).map((creator) => {
                const isFollowing = followedCreators.includes(creator.uid);
                return (
                  <div
                    key={creator.uid}
                    className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white/5 border border-white/10"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        commitRecentSearch(creator.creatorName);
                        onOpenCreator(creator.uid, creator.creatorName, creator.creatorPhotoURL);
                      }}
                      className="flex items-center gap-3 min-w-0 text-left flex-1"
                    >
                      {creator.creatorPhotoURL ? (
                        <img
                          src={creator.creatorPhotoURL}
                          alt={creator.creatorName}
                          className="w-11 h-11 rounded-full object-cover border border-pink-500/40 shrink-0"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-pink-600 to-purple-700 flex items-center justify-center font-black text-sm shrink-0">
                          {creator.creatorName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <p className="text-sm font-bold text-white truncate">{creator.creatorName}</p>
                          <BadgeCheck className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                        </div>
                        <p className="text-[11px] text-slate-400">
                          {creator.videoCount} videos · {creator.totalLikes} likes
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleFollow(creator.uid)}
                      className={`px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shrink-0 min-h-[40px] ${
                        isFollowing
                          ? 'bg-white/10 text-slate-200 border border-white/15'
                          : 'bg-gradient-to-r from-pink-600 to-purple-600 text-white'
                      }`}
                    >
                      {isFollowing ? <UserCheck className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                      <span>{isFollowing ? 'Following' : 'Follow'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Video Results */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
              Videos ({results.videos.length})
            </h3>
          </div>

          {results.videos.length === 0 ? (
            <div className="rounded-3xl bg-white/5 border border-white/10 p-8 text-center space-y-2">
              <p className="text-sm font-bold text-slate-200">No matching videos found</p>
              <p className="text-xs text-slate-400">
                Try another keyword, creator name, or switch categories above.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {results.videos.slice(0, 24).map((vid) => (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    if (query.trim()) commitRecentSearch(query);
                    onSelectVideo(vid);
                    onClose();
                  }}
                  className="group relative aspect-[9/14] rounded-2xl overflow-hidden bg-slate-900 border border-white/10 hover:border-pink-500/60 text-left transition-all"
                >
                  <img
                    src={vid.thumbnail}
                    alt={vid.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
                  <div className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center">
                    <Play className="w-3.5 h-3.5 text-white fill-white ml-0.5" />
                  </div>
                  <div className="absolute bottom-0 inset-x-0 p-2.5 space-y-1">
                    {vid.entertainmentCategory && (
                      <span className="inline-block text-[9px] font-extrabold uppercase tracking-wide px-1.5 py-0.5 rounded bg-pink-600/80 text-white">
                        {vid.entertainmentCategory}
                      </span>
                    )}
                    <p className="text-xs font-bold text-white line-clamp-2 leading-snug">{vid.title}</p>
                    <div className="flex items-center justify-between text-[10px] text-slate-300">
                      <span className="truncate max-w-[65%]">{vid.creatorName}</span>
                      <span className="flex items-center gap-0.5 shrink-0">
                        <Heart className="w-2.5 h-2.5 text-pink-400 fill-pink-400" />
                        {vid.likeCount || 0}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

import type { VlogCategory, VlogItem } from '../services/vlogService';
import { createCategoryPosterDataUrl } from '../utils/posterSvg';
const comedyStageImg = '/images/comedy_stage_neon_1796660495136.jpg';
const viralStudioImg = '/images/viral_creator_studio_1796660495974.jpg';
const funnyWorldBannerImg = '/images/funny_world_banner_1796660496999.jpg';

export const ENTERTAINMENT_BANNER_IMAGE = funnyWorldBannerImg;
export const COMEDY_STAGE_IMAGE = comedyStageImg;
export const VIRAL_STUDIO_IMAGE = viralStudioImg;

export const FUNNY_ENTERTAINMENT_CATEGORIES = [
  'Pakistani Funny Videos',
  'Desi Comedy',
  'Funny Memes',
  'Comedy Acting',
  'Funny Animals',
  'Family Fun',
  'Funny Dance',
  'Comedy Challenges',
  'Viral Short Clips',
  'Funny Moments',
  'Funny Voiceovers',
  'Cute & Wholesome Videos',
  'Gaming Funny Moments',
  'Trending Challenges',
  'Mini Vlogs',
] as const;

export type FunnyEntertainmentCategory = (typeof FUNNY_ENTERTAINMENT_CATEGORIES)[number];

export interface EntertainmentCategoryMeta {
  id: FunnyEntertainmentCategory;
  shortLabel: string;
  emoji: string;
  tagline: string;
  gradient: string;
  accentHex: string;
  posterUrl: string;
}

export const ENTERTAINMENT_CATEGORY_CARDS: EntertainmentCategoryMeta[] = [
  {
    id: 'Pakistani Funny Videos',
    shortLabel: 'Pakistani Funny',
    emoji: '😂',
    tagline: 'Chai-time banter & Lahore-to-Karachi laughs',
    gradient: 'from-pink-600 via-rose-500 to-purple-700',
    accentHex: '#ec0078',
    posterUrl: createCategoryPosterDataUrl({ label: 'Pakistani Funny Videos', sublabel: 'Chai-time Skits & Laughs' }),
  },
  {
    id: 'Desi Comedy',
    shortLabel: 'Desi Comedy',
    emoji: '🎭',
    tagline: 'Relatable rishta, school & cricket humor',
    gradient: 'from-rose-600 via-fuchsia-600 to-indigo-700',
    accentHex: '#f43f5e',
    posterUrl: createCategoryPosterDataUrl({ label: 'Desi Comedy', sublabel: 'Family & Friend Banter' }),
  },
  {
    id: 'Funny Memes',
    shortLabel: 'Funny Memes',
    emoji: '🤣',
    tagline: 'Quick reaction clips & relatable humor',
    gradient: 'from-fuchsia-600 via-pink-600 to-violet-700',
    accentHex: '#db2777',
    posterUrl: createCategoryPosterDataUrl({ label: 'Funny Memes', sublabel: 'Instant Reaction Loops' }),
  },
  {
    id: 'Comedy Acting',
    shortLabel: 'Comedy Acting',
    emoji: '🎬',
    tagline: 'Double-role sketches & expressive acting',
    gradient: 'from-purple-600 via-pink-600 to-rose-600',
    accentHex: '#9333ea',
    posterUrl: comedyStageImg,
  },
  {
    id: 'Funny Animals',
    shortLabel: 'Funny Animals',
    emoji: '🐾',
    tagline: 'Goofy cats, playful pups & wildlife bloopers',
    gradient: 'from-pink-500 via-purple-600 to-indigo-700',
    accentHex: '#ec4899',
    posterUrl: createCategoryPosterDataUrl({ label: 'Funny Animals', sublabel: 'Playful Critters & Moments' }),
  },
  {
    id: 'Family Fun',
    shortLabel: 'Family Fun',
    emoji: '🏡',
    tagline: 'Clean all-ages dinner-table jokes & skits',
    gradient: 'from-violet-600 via-fuchsia-600 to-pink-500',
    accentHex: '#7c3aed',
    posterUrl: createCategoryPosterDataUrl({ label: 'Family Fun', sublabel: 'Wholesome Laughs Together' }),
  },
  {
    id: 'Funny Dance',
    shortLabel: 'Funny Dance',
    emoji: '💃',
    tagline: 'Sync fails, mehndi steps & celebratory grooves',
    gradient: 'from-pink-600 via-purple-500 to-fuchsia-700',
    accentHex: '#ec0078',
    posterUrl: createCategoryPosterDataUrl({ label: 'Funny Dance', sublabel: 'Joyful Moves & Beats' }),
  },
  {
    id: 'Comedy Challenges',
    shortLabel: 'Comedy Challenges',
    emoji: '🔥',
    tagline: 'Try-not-to-laugh & 10-second acting prompts',
    gradient: 'from-rose-600 via-pink-600 to-purple-800',
    accentHex: '#e11d48',
    posterUrl: createCategoryPosterDataUrl({ label: 'Comedy Challenges', sublabel: 'Creator Skits & Stunts' }),
  },
  {
    id: 'Viral Short Clips',
    shortLabel: 'Viral Clips',
    emoji: '⚡',
    tagline: 'Snappy vertical clips built for instant smiles',
    gradient: 'from-indigo-600 via-purple-600 to-pink-600',
    accentHex: '#6366f1',
    posterUrl: viralStudioImg,
  },
  {
    id: 'Funny Moments',
    shortLabel: 'Funny Moments',
    emoji: '✨',
    tagline: 'Unscripted bloopers & surprise reactions',
    gradient: 'from-pink-600 via-rose-500 to-violet-700',
    accentHex: '#f43f5e',
    posterUrl: createCategoryPosterDataUrl({ label: 'Funny Moments', sublabel: 'Real Bloopers & Smiles' }),
  },
  {
    id: 'Funny Voiceovers',
    shortLabel: 'Voiceovers',
    emoji: '🎙️',
    tagline: 'Comic dubbing & witty narration clips',
    gradient: 'from-purple-700 via-fuchsia-600 to-pink-600',
    accentHex: '#a855f7',
    posterUrl: createCategoryPosterDataUrl({ label: 'Funny Voiceovers', sublabel: 'Clever Dubs & Commentary' }),
  },
  {
    id: 'Cute & Wholesome Videos',
    shortLabel: 'Cute & Wholesome',
    emoji: '💖',
    tagline: 'Heartwarming pets, babies & positive energy',
    gradient: 'from-pink-500 via-rose-400 to-purple-600',
    accentHex: '#ec4899',
    posterUrl: createCategoryPosterDataUrl({ label: 'Cute & Wholesome Videos', sublabel: 'Pure Joy & Warmth' }),
  },
  {
    id: 'Gaming Funny Moments',
    shortLabel: 'Gaming Funny',
    emoji: '🎮',
    tagline: 'Clutch fails, Block Blast comebacks & laughs',
    gradient: 'from-violet-700 via-purple-600 to-pink-600',
    accentHex: '#7c3aed',
    posterUrl: createCategoryPosterDataUrl({ label: 'Gaming Funny Moments', sublabel: 'Arcade Fails & Clutches' }),
  },
  {
    id: 'Trending Challenges',
    shortLabel: 'Trending',
    emoji: '🏆',
    tagline: 'Community challenges & trending sounds',
    gradient: 'from-fuchsia-700 via-pink-600 to-rose-600',
    accentHex: '#ec0078',
    posterUrl: funnyWorldBannerImg,
  },
  {
    id: 'Mini Vlogs',
    shortLabel: 'Mini Vlogs',
    emoji: '📹',
    tagline: 'Fast 30-second day-in-the-life & food runs',
    gradient: 'from-rose-500 via-pink-600 to-indigo-700',
    accentHex: '#f43f5e',
    posterUrl: createCategoryPosterDataUrl({ label: 'Mini Vlogs', sublabel: 'Fast Daily Stories' }),
  },
];

export interface CuratedEntertainmentClip extends VlogItem {
  entertainmentCategory: FunnyEntertainmentCategory;
  isFeatured?: boolean;
  isTrending?: boolean;
  shareCount?: number;
  completionRate?: number;
  watchSecondsTotal?: number;
}

// Demo/stock video seed feed removed. Only genuine user-uploaded content should appear in feeds.
export const CURATED_FUNNY_CLIPS: CuratedEntertainmentClip[] = [];

export function mapEntertainmentCategoryToVlogCategory(cat: string): VlogCategory {
  const lower = String(cat || '').toLowerCase();
  if (lower.includes('family')) return 'home and family';
  if (lower.includes('mini vlog')) return 'travel';
  if (lower.includes('animal') || lower.includes('funny') || lower.includes('comedy') || lower.includes('meme') || lower.includes('challenge') || lower.includes('viral') || lower.includes('voice') || lower.includes('cute') || lower.includes('gaming') || lower.includes('dance')) {
    return 'funny and wholesome';
  }
  return 'other';
}

export function inferEntertainmentCategory(vlog: Pick<VlogItem, 'category' | 'entertainmentCategory' | 'title' | 'description' | 'hashtags'>): FunnyEntertainmentCategory | null {
  if (vlog.entertainmentCategory && (FUNNY_ENTERTAINMENT_CATEGORIES as readonly string[]).includes(vlog.entertainmentCategory)) {
    return vlog.entertainmentCategory as FunnyEntertainmentCategory;
  }
  const haystack = `${vlog.title || ''} ${vlog.description || ''} ${(vlog.hashtags || []).join(' ')}`.toLowerCase();
  for (const cat of FUNNY_ENTERTAINMENT_CATEGORIES) {
    const tokens = cat.toLowerCase().split(/\s+/).filter((t) => t.length > 3 && t !== 'videos' && t !== 'funny' && t !== 'moments');
    if (haystack.includes(cat.toLowerCase()) || (tokens.length > 0 && tokens.some((t) => haystack.includes(t)))) {
      return cat;
    }
  }
  if (vlog.category === 'funny and wholesome') return 'Funny Moments';
  if (vlog.category === 'home and family') return 'Family Fun';
  if (vlog.category === 'travel') return 'Mini Vlogs';
  return null;
}

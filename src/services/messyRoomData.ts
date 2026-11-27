/**
 * ============================================================================
 * MESSY ROOM: FIND & SORT — ENVIRONMENTS, OBJECT CATALOG & 205 LEVEL CONFIGS
 * ============================================================================
 * Pure original game data module defining:
 * - 10 distinct cartoon room environments with custom palettes & furniture props
 * - 12 sorting categories with 60 original illustrated household object specs
 * - 205 deterministic, progressively scaled level configurations
 */

export type RoomEnvironmentId =
  | 'living_room'
  | 'bedroom'
  | 'playroom'
  | 'kitchen'
  | 'fashion_room'
  | 'music_studio'
  | 'office_room'
  | 'storage_room'
  | 'luxury_apartment'
  | 'garden_house';

export type ObjectCategoryId =
  | 'scrap_paper'
  | 'musical_instruments'
  | 'handbags'
  | 'clothes_shoes'
  | 'books_media'
  | 'toys_plush'
  | 'cosmetics'
  | 'bottles'
  | 'hats_glasses'
  | 'electronics'
  | 'kitchenware'
  | 'decor_collectibles';

export interface RoomEnvironmentDef {
  id: RoomEnvironmentId;
  name: string;
  subtitle: string;
  wallTop: string;
  wallBottom: string;
  floorTop: string;
  floorBottom: string;
  accentColor: string;
  rugColor: string;
  furnitureStyle: string;
  unlockCostCoins: number;
}

export interface ObjectCategoryDef {
  id: ObjectCategoryId;
  label: string;
  shortLabel: string;
  badgeColor: string;
}

export interface ObjectSpec {
  key: string;
  categoryId: ObjectCategoryId;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  width: number;
  height: number;
}

export interface RoomOccluderProp {
  id: string;
  label: string;
  kind: 'cushion' | 'coffee_table' | 'rug_corner' | 'cardboard_flap' | 'blanket';
  xPct: number;
  yPct: number;
  widthPct: number;
  heightPct: number;
  color: string;
}

export interface MessyLevelConfig {
  levelNumber: number;
  title: string;
  environment: RoomEnvironmentDef;
  difficultyTier: 'Tutorial' | 'Normal' | 'Challenging' | 'Advanced' | 'Expert' | 'Master';
  isBonusLevel: boolean;
  timeLimitSeconds: number | null; // null for gentle onboarding tutorials 1-3
  categoryTargets: { categoryId: ObjectCategoryId; count: number }[];
  totalObjectsInRoom: number;
  distractorCount: number;
  occludedRatio: number;
  hasMysteryBox: boolean;
  hasBonusCoinItem: boolean;
  baseCoinReward: number;
  seed: number;
}

export const ROOM_ENVIRONMENTS: RoomEnvironmentDef[] = [
  {
    id: 'living_room',
    name: 'Messy Living Room',
    subtitle: 'Cozy sofa, scattered cushions & coffee table clutter',
    wallTop: '#FDE8D7',
    wallBottom: '#F7D0B5',
    floorTop: '#D89B6A',
    floorBottom: '#B87847',
    accentColor: '#7C3AED',
    rugColor: '#E11D48',
    furnitureStyle: 'plush_sofa',
    unlockCostCoins: 0,
  },
  {
    id: 'bedroom',
    name: 'Untidy Bedroom',
    subtitle: 'Unmade bed, nightstands & scattered wardrobe items',
    wallTop: '#E9D5FF',
    wallBottom: '#D8B4FE',
    floorTop: '#C49A6C',
    floorBottom: '#9C7248',
    accentColor: '#9333EA',
    rugColor: '#EC4899',
    furnitureStyle: 'cozy_bed',
    unlockCostCoins: 0,
  },
  {
    id: 'playroom',
    name: "Children's Playroom",
    subtitle: 'Toy chests, colorful playmats & stuffed friends',
    wallTop: '#DBEAFE',
    wallBottom: '#BFDBFE',
    floorTop: '#FCD34D',
    floorBottom: '#F59E0B',
    accentColor: '#2563EB',
    rugColor: '#10B981',
    furnitureStyle: 'toy_shelf',
    unlockCostCoins: 150,
  },
  {
    id: 'kitchen',
    name: 'Messy Kitchen',
    subtitle: 'Counters, island bar, mugs & cookware chaos',
    wallTop: '#FEF3C7',
    wallBottom: '#FDE68A',
    floorTop: '#E2E8F0',
    floorBottom: '#CBD5E1',
    accentColor: '#D97706',
    rugColor: '#0EA5E9',
    furnitureStyle: 'kitchen_island',
    unlockCostCoins: 200,
  },
  {
    id: 'fashion_room',
    name: 'Fashion Room',
    subtitle: 'Vanity mirror, designer bags, cosmetics & heels',
    wallTop: '#FCE7F3',
    wallBottom: '#FBCFE8',
    floorTop: '#E7C8A9',
    floorBottom: '#C9A27E',
    accentColor: '#DB2777',
    rugColor: '#8B5CF6',
    furnitureStyle: 'vanity_rack',
    unlockCostCoins: 250,
  },
  {
    id: 'music_studio',
    name: 'Music Studio',
    subtitle: 'Acoustic guitars, amp stacks, vinyls & headphones',
    wallTop: '#312E81',
    wallBottom: '#1E1B4B',
    floorTop: '#78350F',
    floorBottom: '#451A03',
    accentColor: '#6366F1',
    rugColor: '#F43F5E',
    furnitureStyle: 'sound_booth',
    unlockCostCoins: 300,
  },
  {
    id: 'office_room',
    name: 'Office Room',
    subtitle: 'Busy executive desk, bookshelves & gadgets',
    wallTop: '#E0F2FE',
    wallBottom: '#BAE6FD',
    floorTop: '#94A3B8',
    floorBottom: '#64748B',
    accentColor: '#0284C7',
    rugColor: '#4F46E5',
    furnitureStyle: 'study_desk',
    unlockCostCoins: 350,
  },
  {
    id: 'storage_room',
    name: 'Storage Room',
    subtitle: 'Stacked crates, metal shelves & forgotten treasures',
    wallTop: '#F3F4F6',
    wallBottom: '#D1D5DB',
    floorTop: '#A8A29E',
    floorBottom: '#78716C',
    accentColor: '#57534E',
    rugColor: '#D97706',
    furnitureStyle: 'crate_racks',
    unlockCostCoins: 400,
  },
  {
    id: 'luxury_apartment',
    name: 'Luxury Apartment',
    subtitle: 'Marble lounge, crystal accents & designer collectibles',
    wallTop: '#FAF5FF',
    wallBottom: '#E9D5FF',
    floorTop: '#D6D3D1',
    floorBottom: '#A8A29E',
    accentColor: '#7E22CE',
    rugColor: '#BE185D',
    furnitureStyle: 'penthouse_lounge',
    unlockCostCoins: 500,
  },
  {
    id: 'garden_house',
    name: 'Garden House',
    subtitle: 'Sunlit conservatory, rattan bench & botanical charm',
    wallTop: '#DCFCE7',
    wallBottom: '#BBF7D0',
    floorTop: '#B45309',
    floorBottom: '#92400E',
    accentColor: '#059669',
    rugColor: '#84CC16',
    furnitureStyle: 'sunroom_bench',
    unlockCostCoins: 600,
  },
];

export const OBJECT_CATEGORIES: Record<ObjectCategoryId, ObjectCategoryDef> = {
  scrap_paper: {
    id: 'scrap_paper',
    label: 'Scrap Paper',
    shortLabel: 'Paper',
    badgeColor: '#F59E0B',
  },
  musical_instruments: {
    id: 'musical_instruments',
    label: 'Musical Instruments',
    shortLabel: 'Music',
    badgeColor: '#8B5CF6',
  },
  handbags: {
    id: 'handbags',
    label: 'Handbags & Purses',
    shortLabel: 'Handbags',
    badgeColor: '#EC4899',
  },
  clothes_shoes: {
    id: 'clothes_shoes',
    label: 'Clothes & Shoes',
    shortLabel: 'Clothes',
    badgeColor: '#3B82F6',
  },
  books_media: {
    id: 'books_media',
    label: 'Books & News',
    shortLabel: 'Books',
    badgeColor: '#10B981',
  },
  toys_plush: {
    id: 'toys_plush',
    label: 'Toys & Dolls',
    shortLabel: 'Toys',
    badgeColor: '#F97316',
  },
  cosmetics: {
    id: 'cosmetics',
    label: 'Cosmetics & Care',
    shortLabel: 'Beauty',
    badgeColor: '#F43F5E',
  },
  bottles: {
    id: 'bottles',
    label: 'Bottles & Flasks',
    shortLabel: 'Bottles',
    badgeColor: '#06B6D4',
  },
  hats_glasses: {
    id: 'hats_glasses',
    label: 'Hats & Shades',
    shortLabel: 'Hats',
    badgeColor: '#EAB308',
  },
  electronics: {
    id: 'electronics',
    label: 'Gadgets',
    shortLabel: 'Gadgets',
    badgeColor: '#6366F1',
  },
  kitchenware: {
    id: 'kitchenware',
    label: 'Kitchen Items',
    shortLabel: 'Kitchen',
    badgeColor: '#EF4444',
  },
  decor_collectibles: {
    id: 'decor_collectibles',
    label: 'Decor & Gifts',
    shortLabel: 'Decor',
    badgeColor: '#14B8A6',
  },
};

export const OBJECT_CATALOG: ObjectSpec[] = [
  // 1. Scrap Paper (5)
  { key: 'crumpled_note', categoryId: 'scrap_paper', name: 'Crumpled Note', primaryColor: '#FEF9C3', secondaryColor: '#FDE047', accentColor: '#94A3B8', width: 42, height: 42 },
  { key: 'paper_plane', categoryId: 'scrap_paper', name: 'Paper Plane', primaryColor: '#F8FAFC', secondaryColor: '#CBD5E1', accentColor: '#3B82F6', width: 46, height: 40 },
  { key: 'sticky_memo', categoryId: 'scrap_paper', name: 'Sticky Memo', primaryColor: '#FDE047', secondaryColor: '#FACC15', accentColor: '#EF4444', width: 40, height: 40 },
  { key: 'torn_ticket', categoryId: 'scrap_paper', name: 'Torn Ticket', primaryColor: '#FED7AA', secondaryColor: '#FB923C', accentColor: '#7C2D12', width: 44, height: 34 },
  { key: 'open_envelope', categoryId: 'scrap_paper', name: 'Scrap Letter', primaryColor: '#FFE4E6', secondaryColor: '#FDA4AF', accentColor: '#E11D48', width: 44, height: 38 },

  // 2. Musical Instruments (5)
  { key: 'guitar', categoryId: 'musical_instruments', name: 'Acoustic Guitar', primaryColor: '#EA580C', secondaryColor: '#FDBA74', accentColor: '#431407', width: 52, height: 52 },
  { key: 'trumpet', categoryId: 'musical_instruments', name: 'Gold Trumpet', primaryColor: '#FACC15', secondaryColor: '#CA8A04', accentColor: '#FEF08A', width: 48, height: 40 },
  { key: 'drum', categoryId: 'musical_instruments', name: 'Snare Drum', primaryColor: '#EF4444', secondaryColor: '#F8FAFC', accentColor: '#FBBF24', width: 44, height: 44 },
  { key: 'maraca', categoryId: 'musical_instruments', name: 'Party Maraca', primaryColor: '#A855F7', secondaryColor: '#F43F5E', accentColor: '#FDE047', width: 42, height: 44 },
  { key: 'keyboard_mini', categoryId: 'musical_instruments', name: 'Synth Keys', primaryColor: '#1E293B', secondaryColor: '#F8FAFC', accentColor: '#38BDF8', width: 50, height: 38 },

  // 3. Handbags & Purses (5)
  { key: 'tote_bag', categoryId: 'handbags', name: 'Coral Tote Bag', primaryColor: '#FB7185', secondaryColor: '#E11D48', accentColor: '#FDE047', width: 46, height: 48 },
  { key: 'purple_purse', categoryId: 'handbags', name: 'Velvet Purse', primaryColor: '#9333EA', secondaryColor: '#6B21A8', accentColor: '#FBBF24', width: 44, height: 42 },
  { key: 'leather_satchel', categoryId: 'handbags', name: 'Leather Satchel', primaryColor: '#B45309', secondaryColor: '#78350F', accentColor: '#FCD34D', width: 48, height: 44 },
  { key: 'mini_backpack', categoryId: 'handbags', name: 'Mini Backpack', primaryColor: '#EC4899', secondaryColor: '#BE185D', accentColor: '#FBCFE8', width: 44, height: 48 },
  { key: 'evening_clutch', categoryId: 'handbags', name: 'Star Clutch', primaryColor: '#0EA5E9', secondaryColor: '#0369A1', accentColor: '#FEF08A', width: 46, height: 36 },

  // 4. Clothes & Shoes (5)
  { key: 'sneaker', categoryId: 'clothes_shoes', name: 'Sport Sneaker', primaryColor: '#3B82F6', secondaryColor: '#FFFFFF', accentColor: '#EF4444', width: 48, height: 40 },
  { key: 'sweater', categoryId: 'clothes_shoes', name: 'Cozy Sweater', primaryColor: '#10B981', secondaryColor: '#047857', accentColor: '#A7F3D0', width: 48, height: 46 },
  { key: 'high_heel', categoryId: 'clothes_shoes', name: 'Ruby Heel', primaryColor: '#E11D48', secondaryColor: '#9F1239', accentColor: '#FDE047', width: 44, height: 44 },
  { key: 'striped_sock', categoryId: 'clothes_shoes', name: 'Striped Sock', primaryColor: '#F97316', secondaryColor: '#FEF3C7', accentColor: '#0EA5E9', width: 42, height: 44 },
  { key: 'winter_scarf', categoryId: 'clothes_shoes', name: 'Plaid Scarf', primaryColor: '#6366F1', secondaryColor: '#C7D2FE', accentColor: '#F43F5E', width: 46, height: 42 },

  // 5. Books & News (5)
  { key: 'red_book', categoryId: 'books_media', name: 'Story Book', primaryColor: '#DC2626', secondaryColor: '#FEF3C7', accentColor: '#FACC15', width: 44, height: 46 },
  { key: 'newspaper', categoryId: 'books_media', name: 'Morning Paper', primaryColor: '#E2E8F0', secondaryColor: '#94A3B8', accentColor: '#1E293B', width: 48, height: 42 },
  { key: 'spiral_pad', categoryId: 'books_media', name: 'Sketch Pad', primaryColor: '#0EA5E9', secondaryColor: '#F8FAFC', accentColor: '#0F172A', width: 44, height: 46 },
  { key: 'comic_mag', categoryId: 'books_media', name: 'Comic Magazine', primaryColor: '#F59E0B', secondaryColor: '#7C3AED', accentColor: '#FFFFFF', width: 44, height: 46 },
  { key: 'green_atlas', categoryId: 'books_media', name: 'Green Journal', primaryColor: '#16A34A', secondaryColor: '#DCFCE7', accentColor: '#FACC15', width: 44, height: 44 },

  // 6. Toys & Dolls (5)
  { key: 'teddy_bear', categoryId: 'toys_plush', name: 'Teddy Bear', primaryColor: '#B45309', secondaryColor: '#FDE68A', accentColor: '#EF4444', width: 46, height: 48 },
  { key: 'rubber_duck', categoryId: 'toys_plush', name: 'Yellow Duck', primaryColor: '#FACC15', secondaryColor: '#F97316', accentColor: '#0F172A', width: 42, height: 42 },
  { key: 'toy_robot', categoryId: 'toys_plush', name: 'Tin Robot', primaryColor: '#38BDF8', secondaryColor: '#64748B', accentColor: '#F43F5E', width: 44, height: 48 },
  { key: 'rag_doll', categoryId: 'toys_plush', name: 'Cute Doll', primaryColor: '#F472B6', secondaryColor: '#FDE68A', accentColor: '#8B5CF6', width: 44, height: 48 },
  { key: 'stack_blocks', categoryId: 'toys_plush', name: 'Toy Blocks', primaryColor: '#EF4444', secondaryColor: '#3B82F6', accentColor: '#22C55E', width: 44, height: 42 },

  // 7. Cosmetics & Care (5)
  { key: 'lipstick', categoryId: 'cosmetics', name: 'Rose Lipstick', primaryColor: '#E11D48', secondaryColor: '#1E293B', accentColor: '#FBBF24', width: 36, height: 46 },
  { key: 'perfume', categoryId: 'cosmetics', name: 'Perfume Bottle', primaryColor: '#F9A8D4', secondaryColor: '#EC4899', accentColor: '#FDE047', width: 42, height: 46 },
  { key: 'cream_jar', categoryId: 'cosmetics', name: 'Skincare Jar', primaryColor: '#A7F3D0', secondaryColor: '#10B981', accentColor: '#FFFFFF', width: 42, height: 40 },
  { key: 'makeup_brush', categoryId: 'cosmetics', name: 'Blush Brush', primaryColor: '#EC4899', secondaryColor: '#78350F', accentColor: '#FCD34D', width: 38, height: 46 },
  { key: 'nail_polish', categoryId: 'cosmetics', name: 'Nail Lacquer', primaryColor: '#A855F7', secondaryColor: '#1E293B', accentColor: '#F3E8FF', width: 36, height: 44 },

  // 8. Bottles & Flasks (5)
  { key: 'water_bottle', categoryId: 'bottles', name: 'Sport Bottle', primaryColor: '#06B6D4', secondaryColor: '#CFFAFE', accentColor: '#0369A1', width: 38, height: 48 },
  { key: 'soda_can', categoryId: 'bottles', name: 'Fizz Can', primaryColor: '#EF4444', secondaryColor: '#E2E8F0', accentColor: '#FACC15', width: 36, height: 44 },
  { key: 'thermos', categoryId: 'bottles', name: 'Tea Thermos', primaryColor: '#14B8A6', secondaryColor: '#0F766E', accentColor: '#F8FAFC', width: 38, height: 48 },
  { key: 'juice_box', categoryId: 'bottles', name: 'Mango Juice', primaryColor: '#F59E0B', secondaryColor: '#FEF3C7', accentColor: '#16A34A', width: 38, height: 44 },
  { key: 'milk_bottle', categoryId: 'bottles', name: 'Glass Milk', primaryColor: '#F8FAFC', secondaryColor: '#BAE6FD', accentColor: '#2563EB', width: 38, height: 46 },

  // 9. Hats & Shades (5)
  { key: 'sun_hat', categoryId: 'hats_glasses', name: 'Straw Sunhat', primaryColor: '#FDE047', secondaryColor: '#D97706', accentColor: '#EC4899', width: 50, height: 40 },
  { key: 'baseball_cap', categoryId: 'hats_glasses', name: 'Blue Cap', primaryColor: '#2563EB', secondaryColor: '#93C5FD', accentColor: '#FFFFFF', width: 48, height: 38 },
  { key: 'sunglasses', categoryId: 'hats_glasses', name: 'Cool Shades', primaryColor: '#1E293B', secondaryColor: '#EC4899', accentColor: '#38BDF8', width: 48, height: 34 },
  { key: 'beanie', categoryId: 'hats_glasses', name: 'Cozy Beanie', primaryColor: '#E11D48', secondaryColor: '#FDA4AF', accentColor: '#FFFFFF', width: 44, height: 44 },
  { key: 'round_glasses', categoryId: 'hats_glasses', name: 'Retro Glasses', primaryColor: '#B45309', secondaryColor: '#BAE6FD', accentColor: '#FDE047', width: 46, height: 34 },

  // 10. Gadgets (5)
  { key: 'smartphone', categoryId: 'electronics', name: 'Smartphone', primaryColor: '#334155', secondaryColor: '#38BDF8', accentColor: '#F43F5E', width: 38, height: 46 },
  { key: 'gamepad', categoryId: 'electronics', name: 'Controller', primaryColor: '#6366F1', secondaryColor: '#1E1B4B', accentColor: '#22C55E', width: 50, height: 38 },
  { key: 'camera', categoryId: 'electronics', name: 'Retro Camera', primaryColor: '#475569', secondaryColor: '#E2E8F0', accentColor: '#F59E0B', width: 46, height: 40 },
  { key: 'tablet', categoryId: 'electronics', name: 'Mini Tablet', primaryColor: '#1E293B', secondaryColor: '#A78BFA', accentColor: '#FFFFFF', width: 44, height: 48 },
  { key: 'headphones', categoryId: 'electronics', name: 'Headphones', primaryColor: '#EC4899', secondaryColor: '#1E293B', accentColor: '#38BDF8', width: 46, height: 46 },

  // 11. Kitchen Items (5)
  { key: 'coffee_mug', categoryId: 'kitchenware', name: 'Coffee Mug', primaryColor: '#FFFFFF', secondaryColor: '#EF4444', accentColor: '#78350F', width: 42, height: 42 },
  { key: 'frying_pan', categoryId: 'kitchenware', name: 'Skillet Pan', primaryColor: '#334155', secondaryColor: '#94A3B8', accentColor: '#F97316', width: 50, height: 42 },
  { key: 'teapot', categoryId: 'kitchenware', name: 'Blue Teapot', primaryColor: '#0284C7', secondaryColor: '#BAE6FD', accentColor: '#FACC15', width: 48, height: 44 },
  { key: 'whisk', categoryId: 'kitchenware', name: 'Steel Whisk', primaryColor: '#CBD5E1', secondaryColor: '#EF4444', accentColor: '#475569', width: 38, height: 48 },
  { key: 'ceramic_bowl', categoryId: 'kitchenware', name: 'Snack Bowl', primaryColor: '#FDE047', secondaryColor: '#F97316', accentColor: '#FFFFFF', width: 46, height: 38 },

  // 12. Decor & Gifts (5)
  { key: 'snow_globe', categoryId: 'decor_collectibles', name: 'Snow Globe', primaryColor: '#BAE6FD', secondaryColor: '#78350F', accentColor: '#FFFFFF', width: 44, height: 46 },
  { key: 'trophy_cup', categoryId: 'decor_collectibles', name: 'Gold Trophy', primaryColor: '#FACC15', secondaryColor: '#CA8A04', accentColor: '#FEF9C3', width: 44, height: 48 },
  { key: 'candle', categoryId: 'decor_collectibles', name: 'Scent Candle', primaryColor: '#FBCFE8', secondaryColor: '#F97316', accentColor: '#FDE047', width: 38, height: 46 },
  { key: 'succulent', categoryId: 'decor_collectibles', name: 'Mini Plant', primaryColor: '#22C55E', secondaryColor: '#EA580C', accentColor: '#86EFAC', width: 42, height: 46 },
  { key: 'alarm_clock', categoryId: 'decor_collectibles', name: 'Twin Clock', primaryColor: '#EF4444', secondaryColor: '#FFFFFF', accentColor: '#FACC15', width: 44, height: 46 },
];

export const ALL_CATEGORY_IDS: ObjectCategoryId[] = Object.keys(OBJECT_CATEGORIES) as ObjectCategoryId[];

export function getObjectsByCategory(categoryId: ObjectCategoryId): ObjectSpec[] {
  return OBJECT_CATALOG.filter((o) => o.categoryId === categoryId);
}

/**
 * Deterministic 32-bit PRNG (Mulberry32) so every level 1..205 has reproducible,
 * balanced, unique object placements and targets.
 */
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Preferred themed categories per room environment so levels match their room naturally
 * while mixing across all 12 categories as difficulty scales.
 */
const ENV_PREFERRED_CATEGORIES: Record<RoomEnvironmentId, ObjectCategoryId[]> = {
  living_room: ['scrap_paper', 'handbags', 'books_media', 'toys_plush', 'decor_collectibles', 'electronics'],
  bedroom: ['clothes_shoes', 'cosmetics', 'handbags', 'hats_glasses', 'books_media', 'decor_collectibles'],
  playroom: ['toys_plush', 'scrap_paper', 'books_media', 'clothes_shoes', 'musical_instruments', 'bottles'],
  kitchen: ['kitchenware', 'bottles', 'scrap_paper', 'decor_collectibles', 'electronics', 'clothes_shoes'],
  fashion_room: ['handbags', 'cosmetics', 'hats_glasses', 'clothes_shoes', 'decor_collectibles', 'bottles'],
  music_studio: ['musical_instruments', 'electronics', 'scrap_paper', 'hats_glasses', 'bottles', 'books_media'],
  office_room: ['books_media', 'scrap_paper', 'electronics', 'kitchenware', 'decor_collectibles', 'bottles'],
  storage_room: ['toys_plush', 'decor_collectibles', 'clothes_shoes', 'kitchenware', 'books_media', 'musical_instruments'],
  luxury_apartment: ['cosmetics', 'handbags', 'decor_collectibles', 'hats_glasses', 'musical_instruments', 'electronics'],
  garden_house: ['decor_collectibles', 'bottles', 'hats_glasses', 'books_media', 'kitchenware', 'scrap_paper'],
};

const LEVEL_NAMES_BY_ENV: Record<RoomEnvironmentId, string[]> = {
  living_room: ['Sunday Sofa Chaos', 'Coffee Table Cleanup', 'Cushion Mystery', 'Guest Arrival Rush'],
  bedroom: ['Morning Wardrobe Mix', 'Pillow Fort Sort', 'Nightstand Clutter', 'Dresser Tidy-Up'],
  playroom: ['Toybox Explosion', 'Plushie Roundup', 'Playmat Scramble', 'Craft Time Mess'],
  kitchen: ['Breakfast Scramble', 'Island Counter Sort', 'Tea Party Prep', 'Midnight Snack Cleanup'],
  fashion_room: ['Runway Ready', 'Vanity Mirror Sort', 'Designer Bag Hunt', 'Boutique Chaos'],
  music_studio: ['Jam Session Cleanup', 'Soundcheck Sort', 'Acoustic Corner', 'Backstage Scramble'],
  office_room: ['Deadline Desk', 'Archive Paper Chase', 'Coffee & Notes', 'Briefcase Sort'],
  storage_room: ['Attic Treasures', 'Crate Discovery', 'Dusty Shelf Sort', 'Mystery Boxes'],
  luxury_apartment: ['Penthouse Prep', 'Velvet Lounge Sort', 'Champagne Clutter', 'Skyline Tidy-Up'],
  garden_house: ['Sunroom Blossom', 'Potting Bench Sort', 'Conservatory Chaos', 'Botanical Hunt'],
};

export function getLevelConfig(levelNumber: number): MessyLevelConfig {
  const safeLevel = Math.max(1, Math.min(220, Math.floor(levelNumber)));
  const rng = createSeededRng(safeLevel * 7919 + 4242);

  // Environment cycles cleanly across 205+ levels (levels 1-4 start in Living Room, then rotate)
  const envIndex =
    safeLevel <= 3
      ? 0
      : Math.floor(((safeLevel - 1) / 3) % ROOM_ENVIRONMENTS.length);
  const environment = ROOM_ENVIRONMENTS[envIndex];
  const isBonusLevel = safeLevel % 10 === 0;

  let difficultyTier: MessyLevelConfig['difficultyTier'] = 'Tutorial';
  let categoryCount = 3;
  let minTarget = 2;
  let maxTarget = 3;
  let distractorCount = 4;
  let occludedRatio = 0.08;
  let timeLimitSeconds: number | null = null;

  if (safeLevel <= 10) {
    difficultyTier = 'Tutorial';
    categoryCount = safeLevel <= 2 ? 2 : 3;
    minTarget = safeLevel <= 3 ? 2 : 3;
    maxTarget = safeLevel <= 5 ? 3 : 4;
    distractorCount = safeLevel <= 3 ? 3 : 5;
    occludedRatio = safeLevel <= 3 ? 0 : 0.14;
    timeLimitSeconds = safeLevel <= 3 ? null : 110;
  } else if (safeLevel <= 30) {
    difficultyTier = 'Normal';
    categoryCount = 3;
    minTarget = 3;
    maxTarget = 5;
    distractorCount = 6 + Math.floor((safeLevel - 10) / 5);
    occludedRatio = 0.18;
    timeLimitSeconds = 115;
  } else if (safeLevel <= 60) {
    difficultyTier = 'Challenging';
    categoryCount = safeLevel % 3 === 0 ? 4 : 3;
    minTarget = 3;
    maxTarget = 6;
    distractorCount = 8 + Math.floor((safeLevel - 30) / 8);
    occludedRatio = 0.24;
    timeLimitSeconds = 120;
  } else if (safeLevel <= 100) {
    difficultyTier = 'Advanced';
    categoryCount = 4;
    minTarget = 3;
    maxTarget = 6;
    distractorCount = 10 + Math.floor((safeLevel - 60) / 10);
    occludedRatio = 0.28;
    timeLimitSeconds = 125;
  } else if (safeLevel <= 150) {
    difficultyTier = 'Expert';
    categoryCount = safeLevel % 2 === 0 ? 5 : 4;
    minTarget = 3;
    maxTarget = 6;
    distractorCount = 12 + Math.floor((safeLevel - 100) / 12);
    occludedRatio = 0.32;
    timeLimitSeconds = 130;
  } else {
    difficultyTier = 'Master';
    categoryCount = 5;
    minTarget = 4;
    maxTarget = 6;
    distractorCount = 15 + Math.floor((safeLevel - 150) / 15);
    occludedRatio = 0.36;
    timeLimitSeconds = isBonusLevel ? 140 : 125;
  }

  // Pick distinct categories anchored to this environment + variety
  const preferred = [...ENV_PREFERRED_CATEGORIES[environment.id]];
  const remaining = ALL_CATEGORY_IDS.filter((c) => !preferred.includes(c));
  const pool = [...preferred, ...remaining];

  // Rotate starting offset by level so every level has fresh combos
  const rotatedPool: ObjectCategoryId[] = [];
  const offset = (safeLevel * 3) % pool.length;
  for (let i = 0; i < pool.length; i++) {
    rotatedPool.push(pool[(offset + i) % pool.length]);
  }

  const chosenCategories = rotatedPool.slice(0, categoryCount);
  const categoryTargets = chosenCategories.map((categoryId, idx) => {
    const span = maxTarget - minTarget + 1;
    const rawCount = minTarget + Math.floor(rng() * span);
    const count = idx === 0 && isBonusLevel ? Math.min(6, rawCount + 1) : rawCount;
    return { categoryId, count };
  });

  const requiredObjectsTotal = categoryTargets.reduce((sum, c) => sum + c.count, 0);
  const totalObjectsInRoom = requiredObjectsTotal + distractorCount;

  const titleList = LEVEL_NAMES_BY_ENV[environment.id];
  const baseTitle = titleList[(safeLevel - 1) % titleList.length];

  return {
    levelNumber: safeLevel,
    title: isBonusLevel ? `Surprise Bonus: ${baseTitle}` : baseTitle,
    environment,
    difficultyTier,
    isBonusLevel,
    timeLimitSeconds,
    categoryTargets,
    totalObjectsInRoom,
    distractorCount,
    occludedRatio,
    hasMysteryBox: safeLevel >= 5 && (safeLevel % 3 === 0 || isBonusLevel),
    hasBonusCoinItem: safeLevel >= 2 && safeLevel % 2 === 0,
    baseCoinReward: isBonusLevel ? 80 + Math.floor(safeLevel / 4) : 25 + Math.floor(safeLevel / 8) * 5,
    seed: safeLevel * 104729 + 1337,
  };
}

export const TOTAL_LEVELS_COUNT = 205;

export function getRoomOccluders(envId: RoomEnvironmentId): RoomOccluderProp[] {
  const env = ROOM_ENVIRONMENTS.find((e) => e.id === envId) || ROOM_ENVIRONMENTS[0];
  return [
    {
      id: `${envId}_cushion_left`,
      label: 'Throw Cushion',
      kind: 'cushion',
      xPct: 24,
      yPct: 47,
      widthPct: 16,
      heightPct: 13,
      color: env.accentColor,
    },
    {
      id: `${envId}_coffee_table`,
      label: 'Center Table',
      kind: 'coffee_table',
      xPct: 51,
      yPct: 68,
      widthPct: 28,
      heightPct: 15,
      color: env.floorTop,
    },
    {
      id: `${envId}_rug_corner`,
      label: 'Rug Fold',
      kind: 'rug_corner',
      xPct: 78,
      yPct: 81,
      widthPct: 20,
      heightPct: 13,
      color: env.rugColor,
    },
  ];
}

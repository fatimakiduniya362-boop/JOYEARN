import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { Dt as Map$1, En as Clock, Ft as Lightbulb, H as Shuffle, I as Sparkles, It as Layers, J as Settings, L as Snowflake, M as Star, Nn as CircleCheck, P as SquarePlus, S as Trophy, T as Trash2, U as ShoppingBag, Yn as Calendar, Zt as Gift, at as Play, c as VolumeX, cr as Award, et as RotateCcw, fr as ArrowLeft, ft as Music, jt as Lock, l as Volume2, lt as Pause, nr as BookOpen, r as X, wn as Coins, y as Undo2, z as Smartphone } from "./vendor-ui-JvhZ-o4O.js";
import { F as getLocalDateKey } from "./firestoreService-BqE8LJ33.js";
import { en as adMobManager } from "./index-jklvJBEf.js";
// src/services/messyRoomData.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var ROOM_ENVIRONMENTS = [
	{
		id: "living_room",
		name: "Messy Living Room",
		subtitle: "Cozy sofa, scattered cushions & coffee table clutter",
		wallTop: "#FDE8D7",
		wallBottom: "#F7D0B5",
		floorTop: "#D89B6A",
		floorBottom: "#B87847",
		accentColor: "#7C3AED",
		rugColor: "#E11D48",
		furnitureStyle: "plush_sofa",
		unlockCostCoins: 0
	},
	{
		id: "bedroom",
		name: "Untidy Bedroom",
		subtitle: "Unmade bed, nightstands & scattered wardrobe items",
		wallTop: "#E9D5FF",
		wallBottom: "#D8B4FE",
		floorTop: "#C49A6C",
		floorBottom: "#9C7248",
		accentColor: "#9333EA",
		rugColor: "#EC4899",
		furnitureStyle: "cozy_bed",
		unlockCostCoins: 0
	},
	{
		id: "playroom",
		name: "Children's Playroom",
		subtitle: "Toy chests, colorful playmats & stuffed friends",
		wallTop: "#DBEAFE",
		wallBottom: "#BFDBFE",
		floorTop: "#FCD34D",
		floorBottom: "#F59E0B",
		accentColor: "#2563EB",
		rugColor: "#10B981",
		furnitureStyle: "toy_shelf",
		unlockCostCoins: 150
	},
	{
		id: "kitchen",
		name: "Messy Kitchen",
		subtitle: "Counters, island bar, mugs & cookware chaos",
		wallTop: "#FEF3C7",
		wallBottom: "#FDE68A",
		floorTop: "#E2E8F0",
		floorBottom: "#CBD5E1",
		accentColor: "#D97706",
		rugColor: "#0EA5E9",
		furnitureStyle: "kitchen_island",
		unlockCostCoins: 200
	},
	{
		id: "fashion_room",
		name: "Fashion Room",
		subtitle: "Vanity mirror, designer bags, cosmetics & heels",
		wallTop: "#FCE7F3",
		wallBottom: "#FBCFE8",
		floorTop: "#E7C8A9",
		floorBottom: "#C9A27E",
		accentColor: "#DB2777",
		rugColor: "#8B5CF6",
		furnitureStyle: "vanity_rack",
		unlockCostCoins: 250
	},
	{
		id: "music_studio",
		name: "Music Studio",
		subtitle: "Acoustic guitars, amp stacks, vinyls & headphones",
		wallTop: "#312E81",
		wallBottom: "#1E1B4B",
		floorTop: "#78350F",
		floorBottom: "#451A03",
		accentColor: "#6366F1",
		rugColor: "#F43F5E",
		furnitureStyle: "sound_booth",
		unlockCostCoins: 300
	},
	{
		id: "office_room",
		name: "Office Room",
		subtitle: "Busy executive desk, bookshelves & gadgets",
		wallTop: "#E0F2FE",
		wallBottom: "#BAE6FD",
		floorTop: "#94A3B8",
		floorBottom: "#64748B",
		accentColor: "#0284C7",
		rugColor: "#4F46E5",
		furnitureStyle: "study_desk",
		unlockCostCoins: 350
	},
	{
		id: "storage_room",
		name: "Storage Room",
		subtitle: "Stacked crates, metal shelves & forgotten treasures",
		wallTop: "#F3F4F6",
		wallBottom: "#D1D5DB",
		floorTop: "#A8A29E",
		floorBottom: "#78716C",
		accentColor: "#57534E",
		rugColor: "#D97706",
		furnitureStyle: "crate_racks",
		unlockCostCoins: 400
	},
	{
		id: "luxury_apartment",
		name: "Luxury Apartment",
		subtitle: "Marble lounge, crystal accents & designer collectibles",
		wallTop: "#FAF5FF",
		wallBottom: "#E9D5FF",
		floorTop: "#D6D3D1",
		floorBottom: "#A8A29E",
		accentColor: "#7E22CE",
		rugColor: "#BE185D",
		furnitureStyle: "penthouse_lounge",
		unlockCostCoins: 500
	},
	{
		id: "garden_house",
		name: "Garden House",
		subtitle: "Sunlit conservatory, rattan bench & botanical charm",
		wallTop: "#DCFCE7",
		wallBottom: "#BBF7D0",
		floorTop: "#B45309",
		floorBottom: "#92400E",
		accentColor: "#059669",
		rugColor: "#84CC16",
		furnitureStyle: "sunroom_bench",
		unlockCostCoins: 600
	}
];
var OBJECT_CATEGORIES = {
	scrap_paper: {
		id: "scrap_paper",
		label: "Scrap Paper",
		shortLabel: "Paper",
		badgeColor: "#F59E0B"
	},
	musical_instruments: {
		id: "musical_instruments",
		label: "Musical Instruments",
		shortLabel: "Music",
		badgeColor: "#8B5CF6"
	},
	handbags: {
		id: "handbags",
		label: "Handbags & Purses",
		shortLabel: "Handbags",
		badgeColor: "#EC4899"
	},
	clothes_shoes: {
		id: "clothes_shoes",
		label: "Clothes & Shoes",
		shortLabel: "Clothes",
		badgeColor: "#3B82F6"
	},
	books_media: {
		id: "books_media",
		label: "Books & News",
		shortLabel: "Books",
		badgeColor: "#10B981"
	},
	toys_plush: {
		id: "toys_plush",
		label: "Toys & Dolls",
		shortLabel: "Toys",
		badgeColor: "#F97316"
	},
	cosmetics: {
		id: "cosmetics",
		label: "Cosmetics & Care",
		shortLabel: "Beauty",
		badgeColor: "#F43F5E"
	},
	bottles: {
		id: "bottles",
		label: "Bottles & Flasks",
		shortLabel: "Bottles",
		badgeColor: "#06B6D4"
	},
	hats_glasses: {
		id: "hats_glasses",
		label: "Hats & Shades",
		shortLabel: "Hats",
		badgeColor: "#EAB308"
	},
	electronics: {
		id: "electronics",
		label: "Gadgets",
		shortLabel: "Gadgets",
		badgeColor: "#6366F1"
	},
	kitchenware: {
		id: "kitchenware",
		label: "Kitchen Items",
		shortLabel: "Kitchen",
		badgeColor: "#EF4444"
	},
	decor_collectibles: {
		id: "decor_collectibles",
		label: "Decor & Gifts",
		shortLabel: "Decor",
		badgeColor: "#14B8A6"
	}
};
var OBJECT_CATALOG = [
	{
		key: "crumpled_note",
		categoryId: "scrap_paper",
		name: "Crumpled Note",
		primaryColor: "#FEF9C3",
		secondaryColor: "#FDE047",
		accentColor: "#94A3B8",
		width: 42,
		height: 42
	},
	{
		key: "paper_plane",
		categoryId: "scrap_paper",
		name: "Paper Plane",
		primaryColor: "#F8FAFC",
		secondaryColor: "#CBD5E1",
		accentColor: "#3B82F6",
		width: 46,
		height: 40
	},
	{
		key: "sticky_memo",
		categoryId: "scrap_paper",
		name: "Sticky Memo",
		primaryColor: "#FDE047",
		secondaryColor: "#FACC15",
		accentColor: "#EF4444",
		width: 40,
		height: 40
	},
	{
		key: "torn_ticket",
		categoryId: "scrap_paper",
		name: "Torn Ticket",
		primaryColor: "#FED7AA",
		secondaryColor: "#FB923C",
		accentColor: "#7C2D12",
		width: 44,
		height: 34
	},
	{
		key: "open_envelope",
		categoryId: "scrap_paper",
		name: "Scrap Letter",
		primaryColor: "#FFE4E6",
		secondaryColor: "#FDA4AF",
		accentColor: "#E11D48",
		width: 44,
		height: 38
	},
	{
		key: "guitar",
		categoryId: "musical_instruments",
		name: "Acoustic Guitar",
		primaryColor: "#EA580C",
		secondaryColor: "#FDBA74",
		accentColor: "#431407",
		width: 52,
		height: 52
	},
	{
		key: "trumpet",
		categoryId: "musical_instruments",
		name: "Gold Trumpet",
		primaryColor: "#FACC15",
		secondaryColor: "#CA8A04",
		accentColor: "#FEF08A",
		width: 48,
		height: 40
	},
	{
		key: "drum",
		categoryId: "musical_instruments",
		name: "Snare Drum",
		primaryColor: "#EF4444",
		secondaryColor: "#F8FAFC",
		accentColor: "#FBBF24",
		width: 44,
		height: 44
	},
	{
		key: "maraca",
		categoryId: "musical_instruments",
		name: "Party Maraca",
		primaryColor: "#A855F7",
		secondaryColor: "#F43F5E",
		accentColor: "#FDE047",
		width: 42,
		height: 44
	},
	{
		key: "keyboard_mini",
		categoryId: "musical_instruments",
		name: "Synth Keys",
		primaryColor: "#1E293B",
		secondaryColor: "#F8FAFC",
		accentColor: "#38BDF8",
		width: 50,
		height: 38
	},
	{
		key: "tote_bag",
		categoryId: "handbags",
		name: "Coral Tote Bag",
		primaryColor: "#FB7185",
		secondaryColor: "#E11D48",
		accentColor: "#FDE047",
		width: 46,
		height: 48
	},
	{
		key: "purple_purse",
		categoryId: "handbags",
		name: "Velvet Purse",
		primaryColor: "#9333EA",
		secondaryColor: "#6B21A8",
		accentColor: "#FBBF24",
		width: 44,
		height: 42
	},
	{
		key: "leather_satchel",
		categoryId: "handbags",
		name: "Leather Satchel",
		primaryColor: "#B45309",
		secondaryColor: "#78350F",
		accentColor: "#FCD34D",
		width: 48,
		height: 44
	},
	{
		key: "mini_backpack",
		categoryId: "handbags",
		name: "Mini Backpack",
		primaryColor: "#EC4899",
		secondaryColor: "#BE185D",
		accentColor: "#FBCFE8",
		width: 44,
		height: 48
	},
	{
		key: "evening_clutch",
		categoryId: "handbags",
		name: "Star Clutch",
		primaryColor: "#0EA5E9",
		secondaryColor: "#0369A1",
		accentColor: "#FEF08A",
		width: 46,
		height: 36
	},
	{
		key: "sneaker",
		categoryId: "clothes_shoes",
		name: "Sport Sneaker",
		primaryColor: "#3B82F6",
		secondaryColor: "#FFFFFF",
		accentColor: "#EF4444",
		width: 48,
		height: 40
	},
	{
		key: "sweater",
		categoryId: "clothes_shoes",
		name: "Cozy Sweater",
		primaryColor: "#10B981",
		secondaryColor: "#047857",
		accentColor: "#A7F3D0",
		width: 48,
		height: 46
	},
	{
		key: "high_heel",
		categoryId: "clothes_shoes",
		name: "Ruby Heel",
		primaryColor: "#E11D48",
		secondaryColor: "#9F1239",
		accentColor: "#FDE047",
		width: 44,
		height: 44
	},
	{
		key: "striped_sock",
		categoryId: "clothes_shoes",
		name: "Striped Sock",
		primaryColor: "#F97316",
		secondaryColor: "#FEF3C7",
		accentColor: "#0EA5E9",
		width: 42,
		height: 44
	},
	{
		key: "winter_scarf",
		categoryId: "clothes_shoes",
		name: "Plaid Scarf",
		primaryColor: "#6366F1",
		secondaryColor: "#C7D2FE",
		accentColor: "#F43F5E",
		width: 46,
		height: 42
	},
	{
		key: "red_book",
		categoryId: "books_media",
		name: "Story Book",
		primaryColor: "#DC2626",
		secondaryColor: "#FEF3C7",
		accentColor: "#FACC15",
		width: 44,
		height: 46
	},
	{
		key: "newspaper",
		categoryId: "books_media",
		name: "Morning Paper",
		primaryColor: "#E2E8F0",
		secondaryColor: "#94A3B8",
		accentColor: "#1E293B",
		width: 48,
		height: 42
	},
	{
		key: "spiral_pad",
		categoryId: "books_media",
		name: "Sketch Pad",
		primaryColor: "#0EA5E9",
		secondaryColor: "#F8FAFC",
		accentColor: "#0F172A",
		width: 44,
		height: 46
	},
	{
		key: "comic_mag",
		categoryId: "books_media",
		name: "Comic Magazine",
		primaryColor: "#F59E0B",
		secondaryColor: "#7C3AED",
		accentColor: "#FFFFFF",
		width: 44,
		height: 46
	},
	{
		key: "green_atlas",
		categoryId: "books_media",
		name: "Green Journal",
		primaryColor: "#16A34A",
		secondaryColor: "#DCFCE7",
		accentColor: "#FACC15",
		width: 44,
		height: 44
	},
	{
		key: "teddy_bear",
		categoryId: "toys_plush",
		name: "Teddy Bear",
		primaryColor: "#B45309",
		secondaryColor: "#FDE68A",
		accentColor: "#EF4444",
		width: 46,
		height: 48
	},
	{
		key: "rubber_duck",
		categoryId: "toys_plush",
		name: "Yellow Duck",
		primaryColor: "#FACC15",
		secondaryColor: "#F97316",
		accentColor: "#0F172A",
		width: 42,
		height: 42
	},
	{
		key: "toy_robot",
		categoryId: "toys_plush",
		name: "Tin Robot",
		primaryColor: "#38BDF8",
		secondaryColor: "#64748B",
		accentColor: "#F43F5E",
		width: 44,
		height: 48
	},
	{
		key: "rag_doll",
		categoryId: "toys_plush",
		name: "Cute Doll",
		primaryColor: "#F472B6",
		secondaryColor: "#FDE68A",
		accentColor: "#8B5CF6",
		width: 44,
		height: 48
	},
	{
		key: "stack_blocks",
		categoryId: "toys_plush",
		name: "Toy Blocks",
		primaryColor: "#EF4444",
		secondaryColor: "#3B82F6",
		accentColor: "#22C55E",
		width: 44,
		height: 42
	},
	{
		key: "lipstick",
		categoryId: "cosmetics",
		name: "Rose Lipstick",
		primaryColor: "#E11D48",
		secondaryColor: "#1E293B",
		accentColor: "#FBBF24",
		width: 36,
		height: 46
	},
	{
		key: "perfume",
		categoryId: "cosmetics",
		name: "Perfume Bottle",
		primaryColor: "#F9A8D4",
		secondaryColor: "#EC4899",
		accentColor: "#FDE047",
		width: 42,
		height: 46
	},
	{
		key: "cream_jar",
		categoryId: "cosmetics",
		name: "Skincare Jar",
		primaryColor: "#A7F3D0",
		secondaryColor: "#10B981",
		accentColor: "#FFFFFF",
		width: 42,
		height: 40
	},
	{
		key: "makeup_brush",
		categoryId: "cosmetics",
		name: "Blush Brush",
		primaryColor: "#EC4899",
		secondaryColor: "#78350F",
		accentColor: "#FCD34D",
		width: 38,
		height: 46
	},
	{
		key: "nail_polish",
		categoryId: "cosmetics",
		name: "Nail Lacquer",
		primaryColor: "#A855F7",
		secondaryColor: "#1E293B",
		accentColor: "#F3E8FF",
		width: 36,
		height: 44
	},
	{
		key: "water_bottle",
		categoryId: "bottles",
		name: "Sport Bottle",
		primaryColor: "#06B6D4",
		secondaryColor: "#CFFAFE",
		accentColor: "#0369A1",
		width: 38,
		height: 48
	},
	{
		key: "soda_can",
		categoryId: "bottles",
		name: "Fizz Can",
		primaryColor: "#EF4444",
		secondaryColor: "#E2E8F0",
		accentColor: "#FACC15",
		width: 36,
		height: 44
	},
	{
		key: "thermos",
		categoryId: "bottles",
		name: "Tea Thermos",
		primaryColor: "#14B8A6",
		secondaryColor: "#0F766E",
		accentColor: "#F8FAFC",
		width: 38,
		height: 48
	},
	{
		key: "juice_box",
		categoryId: "bottles",
		name: "Mango Juice",
		primaryColor: "#F59E0B",
		secondaryColor: "#FEF3C7",
		accentColor: "#16A34A",
		width: 38,
		height: 44
	},
	{
		key: "milk_bottle",
		categoryId: "bottles",
		name: "Glass Milk",
		primaryColor: "#F8FAFC",
		secondaryColor: "#BAE6FD",
		accentColor: "#2563EB",
		width: 38,
		height: 46
	},
	{
		key: "sun_hat",
		categoryId: "hats_glasses",
		name: "Straw Sunhat",
		primaryColor: "#FDE047",
		secondaryColor: "#D97706",
		accentColor: "#EC4899",
		width: 50,
		height: 40
	},
	{
		key: "baseball_cap",
		categoryId: "hats_glasses",
		name: "Blue Cap",
		primaryColor: "#2563EB",
		secondaryColor: "#93C5FD",
		accentColor: "#FFFFFF",
		width: 48,
		height: 38
	},
	{
		key: "sunglasses",
		categoryId: "hats_glasses",
		name: "Cool Shades",
		primaryColor: "#1E293B",
		secondaryColor: "#EC4899",
		accentColor: "#38BDF8",
		width: 48,
		height: 34
	},
	{
		key: "beanie",
		categoryId: "hats_glasses",
		name: "Cozy Beanie",
		primaryColor: "#E11D48",
		secondaryColor: "#FDA4AF",
		accentColor: "#FFFFFF",
		width: 44,
		height: 44
	},
	{
		key: "round_glasses",
		categoryId: "hats_glasses",
		name: "Retro Glasses",
		primaryColor: "#B45309",
		secondaryColor: "#BAE6FD",
		accentColor: "#FDE047",
		width: 46,
		height: 34
	},
	{
		key: "smartphone",
		categoryId: "electronics",
		name: "Smartphone",
		primaryColor: "#334155",
		secondaryColor: "#38BDF8",
		accentColor: "#F43F5E",
		width: 38,
		height: 46
	},
	{
		key: "gamepad",
		categoryId: "electronics",
		name: "Controller",
		primaryColor: "#6366F1",
		secondaryColor: "#1E1B4B",
		accentColor: "#22C55E",
		width: 50,
		height: 38
	},
	{
		key: "camera",
		categoryId: "electronics",
		name: "Retro Camera",
		primaryColor: "#475569",
		secondaryColor: "#E2E8F0",
		accentColor: "#F59E0B",
		width: 46,
		height: 40
	},
	{
		key: "tablet",
		categoryId: "electronics",
		name: "Mini Tablet",
		primaryColor: "#1E293B",
		secondaryColor: "#A78BFA",
		accentColor: "#FFFFFF",
		width: 44,
		height: 48
	},
	{
		key: "headphones",
		categoryId: "electronics",
		name: "Headphones",
		primaryColor: "#EC4899",
		secondaryColor: "#1E293B",
		accentColor: "#38BDF8",
		width: 46,
		height: 46
	},
	{
		key: "coffee_mug",
		categoryId: "kitchenware",
		name: "Coffee Mug",
		primaryColor: "#FFFFFF",
		secondaryColor: "#EF4444",
		accentColor: "#78350F",
		width: 42,
		height: 42
	},
	{
		key: "frying_pan",
		categoryId: "kitchenware",
		name: "Skillet Pan",
		primaryColor: "#334155",
		secondaryColor: "#94A3B8",
		accentColor: "#F97316",
		width: 50,
		height: 42
	},
	{
		key: "teapot",
		categoryId: "kitchenware",
		name: "Blue Teapot",
		primaryColor: "#0284C7",
		secondaryColor: "#BAE6FD",
		accentColor: "#FACC15",
		width: 48,
		height: 44
	},
	{
		key: "whisk",
		categoryId: "kitchenware",
		name: "Steel Whisk",
		primaryColor: "#CBD5E1",
		secondaryColor: "#EF4444",
		accentColor: "#475569",
		width: 38,
		height: 48
	},
	{
		key: "ceramic_bowl",
		categoryId: "kitchenware",
		name: "Snack Bowl",
		primaryColor: "#FDE047",
		secondaryColor: "#F97316",
		accentColor: "#FFFFFF",
		width: 46,
		height: 38
	},
	{
		key: "snow_globe",
		categoryId: "decor_collectibles",
		name: "Snow Globe",
		primaryColor: "#BAE6FD",
		secondaryColor: "#78350F",
		accentColor: "#FFFFFF",
		width: 44,
		height: 46
	},
	{
		key: "trophy_cup",
		categoryId: "decor_collectibles",
		name: "Gold Trophy",
		primaryColor: "#FACC15",
		secondaryColor: "#CA8A04",
		accentColor: "#FEF9C3",
		width: 44,
		height: 48
	},
	{
		key: "candle",
		categoryId: "decor_collectibles",
		name: "Scent Candle",
		primaryColor: "#FBCFE8",
		secondaryColor: "#F97316",
		accentColor: "#FDE047",
		width: 38,
		height: 46
	},
	{
		key: "succulent",
		categoryId: "decor_collectibles",
		name: "Mini Plant",
		primaryColor: "#22C55E",
		secondaryColor: "#EA580C",
		accentColor: "#86EFAC",
		width: 42,
		height: 46
	},
	{
		key: "alarm_clock",
		categoryId: "decor_collectibles",
		name: "Twin Clock",
		primaryColor: "#EF4444",
		secondaryColor: "#FFFFFF",
		accentColor: "#FACC15",
		width: 44,
		height: 46
	}
];
var ALL_CATEGORY_IDS = Object.keys(OBJECT_CATEGORIES);
function getObjectsByCategory(categoryId) {
	return OBJECT_CATALOG.filter((o) => o.categoryId === categoryId);
}
/**
* Deterministic 32-bit PRNG (Mulberry32) so every level 1..205 has reproducible,
* balanced, unique object placements and targets.
*/
function createSeededRng(seed) {
	let a = seed >>> 0;
	return () => {
		a |= 0;
		a = a + 1831565813 | 0;
		let t = Math.imul(a ^ a >>> 15, 1 | a);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
/**
* Preferred themed categories per room environment so levels match their room naturally
* while mixing across all 12 categories as difficulty scales.
*/
var ENV_PREFERRED_CATEGORIES = {
	living_room: [
		"scrap_paper",
		"handbags",
		"books_media",
		"toys_plush",
		"decor_collectibles",
		"electronics"
	],
	bedroom: [
		"clothes_shoes",
		"cosmetics",
		"handbags",
		"hats_glasses",
		"books_media",
		"decor_collectibles"
	],
	playroom: [
		"toys_plush",
		"scrap_paper",
		"books_media",
		"clothes_shoes",
		"musical_instruments",
		"bottles"
	],
	kitchen: [
		"kitchenware",
		"bottles",
		"scrap_paper",
		"decor_collectibles",
		"electronics",
		"clothes_shoes"
	],
	fashion_room: [
		"handbags",
		"cosmetics",
		"hats_glasses",
		"clothes_shoes",
		"decor_collectibles",
		"bottles"
	],
	music_studio: [
		"musical_instruments",
		"electronics",
		"scrap_paper",
		"hats_glasses",
		"bottles",
		"books_media"
	],
	office_room: [
		"books_media",
		"scrap_paper",
		"electronics",
		"kitchenware",
		"decor_collectibles",
		"bottles"
	],
	storage_room: [
		"toys_plush",
		"decor_collectibles",
		"clothes_shoes",
		"kitchenware",
		"books_media",
		"musical_instruments"
	],
	luxury_apartment: [
		"cosmetics",
		"handbags",
		"decor_collectibles",
		"hats_glasses",
		"musical_instruments",
		"electronics"
	],
	garden_house: [
		"decor_collectibles",
		"bottles",
		"hats_glasses",
		"books_media",
		"kitchenware",
		"scrap_paper"
	]
};
var LEVEL_NAMES_BY_ENV = {
	living_room: [
		"Sunday Sofa Chaos",
		"Coffee Table Cleanup",
		"Cushion Mystery",
		"Guest Arrival Rush"
	],
	bedroom: [
		"Morning Wardrobe Mix",
		"Pillow Fort Sort",
		"Nightstand Clutter",
		"Dresser Tidy-Up"
	],
	playroom: [
		"Toybox Explosion",
		"Plushie Roundup",
		"Playmat Scramble",
		"Craft Time Mess"
	],
	kitchen: [
		"Breakfast Scramble",
		"Island Counter Sort",
		"Tea Party Prep",
		"Midnight Snack Cleanup"
	],
	fashion_room: [
		"Runway Ready",
		"Vanity Mirror Sort",
		"Designer Bag Hunt",
		"Boutique Chaos"
	],
	music_studio: [
		"Jam Session Cleanup",
		"Soundcheck Sort",
		"Acoustic Corner",
		"Backstage Scramble"
	],
	office_room: [
		"Deadline Desk",
		"Archive Paper Chase",
		"Coffee & Notes",
		"Briefcase Sort"
	],
	storage_room: [
		"Attic Treasures",
		"Crate Discovery",
		"Dusty Shelf Sort",
		"Mystery Boxes"
	],
	luxury_apartment: [
		"Penthouse Prep",
		"Velvet Lounge Sort",
		"Champagne Clutter",
		"Skyline Tidy-Up"
	],
	garden_house: [
		"Sunroom Blossom",
		"Potting Bench Sort",
		"Conservatory Chaos",
		"Botanical Hunt"
	]
};
function getLevelConfig(levelNumber) {
	const safeLevel = Math.max(1, Math.min(220, Math.floor(levelNumber)));
	const rng = createSeededRng(safeLevel * 7919 + 4242);
	const environment = ROOM_ENVIRONMENTS[safeLevel <= 3 ? 0 : Math.floor((safeLevel - 1) / 3 % ROOM_ENVIRONMENTS.length)];
	const isBonusLevel = safeLevel % 10 === 0;
	let difficultyTier = "Tutorial";
	let categoryCount = 3;
	let minTarget = 2;
	let maxTarget = 3;
	let distractorCount = 4;
	let occludedRatio = .08;
	let timeLimitSeconds = null;
	if (safeLevel <= 10) {
		difficultyTier = "Tutorial";
		categoryCount = safeLevel <= 2 ? 2 : 3;
		minTarget = safeLevel <= 3 ? 2 : 3;
		maxTarget = safeLevel <= 5 ? 3 : 4;
		distractorCount = safeLevel <= 3 ? 3 : 5;
		occludedRatio = safeLevel <= 3 ? 0 : .14;
		timeLimitSeconds = safeLevel <= 3 ? null : 110;
	} else if (safeLevel <= 30) {
		difficultyTier = "Normal";
		categoryCount = 3;
		minTarget = 3;
		maxTarget = 5;
		distractorCount = 6 + Math.floor((safeLevel - 10) / 5);
		occludedRatio = .18;
		timeLimitSeconds = 115;
	} else if (safeLevel <= 60) {
		difficultyTier = "Challenging";
		categoryCount = safeLevel % 3 === 0 ? 4 : 3;
		minTarget = 3;
		maxTarget = 6;
		distractorCount = 8 + Math.floor((safeLevel - 30) / 8);
		occludedRatio = .24;
		timeLimitSeconds = 120;
	} else if (safeLevel <= 100) {
		difficultyTier = "Advanced";
		categoryCount = 4;
		minTarget = 3;
		maxTarget = 6;
		distractorCount = 10 + Math.floor((safeLevel - 60) / 10);
		occludedRatio = .28;
		timeLimitSeconds = 125;
	} else if (safeLevel <= 150) {
		difficultyTier = "Expert";
		categoryCount = safeLevel % 2 === 0 ? 5 : 4;
		minTarget = 3;
		maxTarget = 6;
		distractorCount = 12 + Math.floor((safeLevel - 100) / 12);
		occludedRatio = .32;
		timeLimitSeconds = 130;
	} else {
		difficultyTier = "Master";
		categoryCount = 5;
		minTarget = 4;
		maxTarget = 6;
		distractorCount = 15 + Math.floor((safeLevel - 150) / 15);
		occludedRatio = .36;
		timeLimitSeconds = isBonusLevel ? 140 : 125;
	}
	const preferred = [...ENV_PREFERRED_CATEGORIES[environment.id]];
	const remaining = ALL_CATEGORY_IDS.filter((c) => !preferred.includes(c));
	const pool = [...preferred, ...remaining];
	const rotatedPool = [];
	const offset = safeLevel * 3 % pool.length;
	for (let i = 0; i < pool.length; i++) rotatedPool.push(pool[(offset + i) % pool.length]);
	const categoryTargets = rotatedPool.slice(0, categoryCount).map((categoryId, idx) => {
		const span = maxTarget - minTarget + 1;
		const rawCount = minTarget + Math.floor(rng() * span);
		return {
			categoryId,
			count: idx === 0 && isBonusLevel ? Math.min(6, rawCount + 1) : rawCount
		};
	});
	const totalObjectsInRoom = categoryTargets.reduce((sum, c) => sum + c.count, 0) + distractorCount;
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
		seed: safeLevel * 104729 + 1337
	};
}
function getRoomOccluders(envId) {
	const env = ROOM_ENVIRONMENTS.find((e) => e.id === envId) || ROOM_ENVIRONMENTS[0];
	return [
		{
			id: `${envId}_cushion_left`,
			label: "Throw Cushion",
			kind: "cushion",
			xPct: 24,
			yPct: 47,
			widthPct: 16,
			heightPct: 13,
			color: env.accentColor
		},
		{
			id: `${envId}_coffee_table`,
			label: "Center Table",
			kind: "coffee_table",
			xPct: 51,
			yPct: 68,
			widthPct: 28,
			heightPct: 15,
			color: env.floorTop
		},
		{
			id: `${envId}_rug_corner`,
			label: "Rug Fold",
			kind: "rug_corner",
			xPct: 78,
			yPct: 81,
			widthPct: 20,
			heightPct: 13,
			color: env.rugColor
		}
	];
}
function initializeLevelPlayState(levelNumber) {
	const levelConfig = getLevelConfig(levelNumber);
	const rng = createSeededRng(levelConfig.seed);
	const occluders = getRoomOccluders(levelConfig.environment.id);
	const requiredCategoryIds = new Set(levelConfig.categoryTargets.map((c) => c.categoryId));
	const distractorCategoryPool = ALL_CATEGORY_IDS.filter((c) => !requiredCategoryIds.has(c));
	const spawnSpecs = [];
	for (const target of levelConfig.categoryTargets) {
		const specs = getObjectsByCategory(target.categoryId);
		for (let i = 0; i < target.count; i++) {
			const spec = specs[(Math.floor(rng() * specs.length) + i) % specs.length];
			spawnSpecs.push({
				spec,
				isTarget: true,
				specialKind: "normal"
			});
		}
	}
	for (let i = 0; i < levelConfig.distractorCount; i++) {
		const cat = distractorCategoryPool[(i + Math.floor(rng() * distractorCategoryPool.length)) % distractorCategoryPool.length];
		const specs = getObjectsByCategory(cat);
		const spec = specs[Math.floor(rng() * specs.length)];
		spawnSpecs.push({
			spec,
			isTarget: false,
			specialKind: "normal"
		});
	}
	for (let i = spawnSpecs.length - 1; i > 0; i--) {
		const j = Math.floor(rng() * (i + 1));
		[spawnSpecs[i], spawnSpecs[j]] = [spawnSpecs[j], spawnSpecs[i]];
	}
	const cols = 6;
	const rows = Math.max(4, Math.ceil(spawnSpecs.length / cols));
	const objects = [];
	let occludedBudget = Math.floor(spawnSpecs.length * levelConfig.occludedRatio);
	spawnSpecs.forEach((entry, idx) => {
		const col = idx % cols;
		const row = Math.floor(idx / cols) % rows;
		let xPct = 10 + (col + .5) * (80 / cols) + (rng() - .5) * 9;
		let yPct = 28 + (row + .5) * (62 / rows) + (rng() - .5) * 8;
		let occludedById = null;
		if (occludedBudget > 0 && occluders.length > 0 && idx % 4 === 1) {
			const occ = occluders[occludedBudget % occluders.length];
			xPct = occ.xPct + (rng() - .5) * (occ.widthPct * .45);
			yPct = occ.yPct + (rng() - .5) * (occ.heightPct * .4);
			occludedById = occ.id;
			occludedBudget--;
		}
		xPct = Math.max(8, Math.min(92, Number(xPct.toFixed(1))));
		yPct = Math.max(25, Math.min(91, Number(yPct.toFixed(1))));
		objects.push({
			objectId: `lv${levelConfig.levelNumber}_obj_${idx}_${entry.spec.key}`,
			spec: entry.spec,
			categoryId: entry.spec.categoryId,
			xPct,
			yPct,
			rotationDeg: Math.round((rng() - .5) * 34),
			scale: Number((.92 + rng() * .18).toFixed(2)),
			zIndex: occludedById ? 6 : 12 + idx % 8,
			collected: false,
			occludedById,
			revealed: occludedById === null,
			specialKind: "normal"
		});
	});
	if (levelConfig.hasBonusCoinItem) objects.push({
		objectId: `lv${levelConfig.levelNumber}_bonus_coin`,
		spec: {
			key: "trophy_cup",
			categoryId: "decor_collectibles",
			name: "Lucky Coin Charm",
			primaryColor: "#FACC15",
			secondaryColor: "#CA8A04",
			accentColor: "#FEF9C3",
			width: 40,
			height: 40
		},
		categoryId: "decor_collectibles",
		xPct: Number((16 + rng() * 68).toFixed(1)),
		yPct: Number((34 + rng() * 50).toFixed(1)),
		rotationDeg: 0,
		scale: 1,
		zIndex: 25,
		collected: false,
		occludedById: null,
		revealed: true,
		specialKind: "bonus_coins"
	});
	if (levelConfig.hasMysteryBox) objects.push({
		objectId: `lv${levelConfig.levelNumber}_mystery_box`,
		spec: {
			key: "snow_globe",
			categoryId: "decor_collectibles",
			name: "Mystery Gift Box",
			primaryColor: "#A855F7",
			secondaryColor: "#FACC15",
			accentColor: "#FFFFFF",
			width: 42,
			height: 42
		},
		categoryId: "decor_collectibles",
		xPct: Number((18 + rng() * 64).toFixed(1)),
		yPct: Number((36 + rng() * 48).toFixed(1)),
		rotationDeg: -6,
		scale: 1,
		zIndex: 26,
		collected: false,
		occludedById: null,
		revealed: true,
		specialKind: "mystery_box"
	});
	return {
		levelConfig,
		objects,
		occluders,
		peekedOccluderIds: [],
		categories: levelConfig.categoryTargets.map((ct) => ({
			categoryId: ct.categoryId,
			targetCount: ct.count,
			collectedCount: 0,
			completed: false,
			starsEarned: 0
		})),
		slots: [],
		maxSlots: 7,
		collectedObjectIds: [],
		score: 0,
		comboStreak: 0,
		maxComboReached: 0,
		mistakesCount: 0,
		secondsRemaining: levelConfig.timeLimitSeconds,
		freezeSecondsRemaining: 0,
		highlightedObjectId: null,
		undoStack: [],
		status: "playing",
		mysteryBonusTriggered: null,
		bonusCoinsFoundInLevel: 0
	};
}
function peekOccluderInRoom(state, occluderId) {
	const nextPeeked = state.peekedOccluderIds.includes(occluderId) ? state.peekedOccluderIds : [...state.peekedOccluderIds, occluderId];
	return {
		...state,
		peekedOccluderIds: nextPeeked,
		objects: state.objects.map((o) => o.occludedById === occluderId ? {
			...o,
			revealed: true,
			zIndex: Math.max(o.zIndex, 22)
		} : o)
	};
}
function tapRoomObject(state, objectId) {
	if (state.status !== "playing") return {
		accepted: false,
		reason: "not_playing",
		nextState: state,
		pointsGained: 0,
		coinsGained: 0
	};
	if (state.collectedObjectIds.includes(objectId)) return {
		accepted: false,
		reason: "duplicate_ignored",
		nextState: state,
		pointsGained: 0,
		coinsGained: 0
	};
	const targetObj = state.objects.find((o) => o.objectId === objectId);
	if (!targetObj || targetObj.collected) return {
		accepted: false,
		reason: "duplicate_ignored",
		nextState: state,
		pointsGained: 0,
		coinsGained: 0
	};
	if (targetObj.specialKind === "bonus_coins") return {
		accepted: true,
		reason: "bonus_collected",
		nextState: {
			...state,
			objects: state.objects.map((o) => o.objectId === objectId ? {
				...o,
				collected: true
			} : o),
			collectedObjectIds: [...state.collectedObjectIds, objectId],
			score: state.score + 75,
			bonusCoinsFoundInLevel: state.bonusCoinsFoundInLevel + 15
		},
		pointsGained: 75,
		coinsGained: 15,
		rewardText: "+15 Bonus Coins!"
	};
	if (targetObj.specialKind === "mystery_box") {
		const addedTime = state.secondsRemaining !== null ? state.secondsRemaining + 10 : null;
		return {
			accepted: true,
			reason: "mystery_opened",
			nextState: {
				...state,
				objects: state.objects.map((o) => o.objectId === objectId ? {
					...o,
					collected: true
				} : o),
				collectedObjectIds: [...state.collectedObjectIds, objectId],
				secondsRemaining: addedTime,
				score: state.score + 100,
				bonusCoinsFoundInLevel: state.bonusCoinsFoundInLevel + 20,
				mysteryBonusTriggered: "Mystery Box: +20 Coins & +10s!"
			},
			pointsGained: 100,
			coinsGained: 20,
			rewardText: "Mystery Box: +20 Coins & +10s!"
		};
	}
	if (state.slots.length >= state.maxSlots) return {
		accepted: false,
		reason: "slots_full",
		nextState: {
			...state,
			status: "lost_slots_full"
		},
		pointsGained: 0,
		coinsGained: 0
	};
	const matchingCategory = state.categories.find((c) => c.categoryId === targetObj.categoryId && !c.completed);
	const isMatch = Boolean(matchingCategory);
	const undoSnapshot = {
		objectId,
		wasMatch: isMatch,
		categoryId: targetObj.categoryId,
		previousCategoryCompleted: false,
		previousSlots: state.slots.map((s) => ({ ...s })),
		previousCombo: state.comboStreak,
		previousScore: state.score
	};
	const nextObjects = state.objects.map((o) => o.objectId === objectId ? {
		...o,
		collected: true
	} : o);
	const nextCollectedIds = [...state.collectedObjectIds, objectId];
	if (!isMatch) {
		const nextSlots = [...state.slots, {
			slotIndex: state.slots.length,
			objectId,
			spec: targetObj.spec,
			categoryId: targetObj.categoryId,
			isMatch: false
		}];
		const slotsNowFull = nextSlots.length >= state.maxSlots;
		const nextState = {
			...state,
			objects: nextObjects,
			collectedObjectIds: nextCollectedIds,
			slots: nextSlots,
			comboStreak: 0,
			mistakesCount: state.mistakesCount + 1,
			highlightedObjectId: state.highlightedObjectId === objectId ? null : state.highlightedObjectId,
			undoStack: [...state.undoStack, undoSnapshot],
			status: slotsNowFull ? "lost_slots_full" : "playing"
		};
		return {
			accepted: false,
			reason: slotsNowFull ? "slots_full" : "wrong_item_slotted",
			nextState,
			pointsGained: 0,
			coinsGained: 0
		};
	}
	const nextCombo = state.comboStreak + 1;
	const maxComboReached = Math.max(state.maxComboReached, nextCombo);
	const pointsGained = 50 + (nextCombo > 1 ? (nextCombo - 1) * 15 : 0);
	let categoryJustCompleted;
	const nextCategories = state.categories.map((cat) => {
		if (cat.categoryId !== targetObj.categoryId) return cat;
		const nextCount = Math.min(cat.targetCount, cat.collectedCount + 1);
		const completed = nextCount >= cat.targetCount;
		if (completed && !cat.completed) categoryJustCompleted = cat.categoryId;
		return {
			...cat,
			collectedCount: nextCount,
			completed,
			starsEarned: completed ? 3 : 0
		};
	});
	let nextSlots = [...state.slots, {
		slotIndex: state.slots.length,
		objectId,
		spec: targetObj.spec,
		categoryId: targetObj.categoryId,
		isMatch: true
	}];
	if (categoryJustCompleted) nextSlots = nextSlots.filter((s) => !(s.isMatch && s.categoryId === categoryJustCompleted)).map((s, i) => ({
		...s,
		slotIndex: i
	}));
	const allCompleted = nextCategories.every((c) => c.completed);
	const slotsBlocked = !allCompleted && nextSlots.length >= state.maxSlots;
	const nextState = {
		...state,
		objects: nextObjects,
		collectedObjectIds: nextCollectedIds,
		categories: nextCategories,
		slots: nextSlots,
		score: state.score + pointsGained + (categoryJustCompleted ? 120 : 0),
		comboStreak: nextCombo,
		maxComboReached,
		highlightedObjectId: state.highlightedObjectId === objectId ? null : state.highlightedObjectId,
		undoStack: [...state.undoStack, undoSnapshot],
		status: allCompleted ? "won" : slotsBlocked ? "lost_slots_full" : "playing"
	};
	return {
		accepted: true,
		reason: allCompleted ? "level_won" : categoryJustCompleted ? "category_completed" : "matched",
		nextState,
		completedCategoryId: categoryJustCompleted,
		pointsGained: pointsGained + (categoryJustCompleted ? 120 : 0),
		coinsGained: 0
	};
}
/**
* Power-Up 1: HINT — Highlights one uncollected needed object and reveals its occluder if hidden.
*/
function applyHintPowerUp(state) {
	if (state.status !== "playing") return {
		applied: false,
		nextState: state
	};
	const neededCats = new Set(state.categories.filter((c) => !c.completed).map((c) => c.categoryId));
	const candidate = state.objects.find((o) => !o.collected && o.specialKind === "normal" && neededCats.has(o.categoryId));
	if (!candidate) return {
		applied: false,
		nextState: state
	};
	let nextPeeked = state.peekedOccluderIds;
	let nextObjects = state.objects;
	if (candidate.occludedById && !nextPeeked.includes(candidate.occludedById)) {
		nextPeeked = [...nextPeeked, candidate.occludedById];
		nextObjects = nextObjects.map((o) => o.occludedById === candidate.occludedById ? {
			...o,
			revealed: true,
			zIndex: 25
		} : o);
	}
	return {
		applied: true,
		nextState: {
			...state,
			objects: nextObjects,
			peekedOccluderIds: nextPeeked,
			highlightedObjectId: candidate.objectId
		}
	};
}
/**
* Power-Up 2: EXTRA SLOT — Expands slots from 7 to 8 and rescues a full-slot game-over if active.
*/
function applyExtraSlotPowerUp(state) {
	if (state.maxSlots >= 8) return {
		applied: false,
		nextState: state
	};
	return {
		applied: true,
		nextState: {
			...state,
			maxSlots: 8,
			status: state.status === "lost_slots_full" ? "playing" : state.status
		}
	};
}
/**
* Power-Up 3: SHUFFLE — Rearranges remaining uncollected objects cleanly and reveals any tucked items.
*/
function applyShufflePowerUp(state) {
	if (state.status !== "playing") return {
		applied: false,
		nextState: state
	};
	const remaining = state.objects.filter((o) => !o.collected);
	if (remaining.length === 0) return {
		applied: false,
		nextState: state
	};
	const rng = createSeededRng(Date.now() % 1e6);
	const cols = 6;
	const rows = Math.max(4, Math.ceil(remaining.length / cols));
	const shuffledOrder = [...remaining];
	for (let i = shuffledOrder.length - 1; i > 0; i--) {
		const j = Math.floor(rng() * (i + 1));
		[shuffledOrder[i], shuffledOrder[j]] = [shuffledOrder[j], shuffledOrder[i]];
	}
	const posMap = /* @__PURE__ */ new Map();
	shuffledOrder.forEach((obj, idx) => {
		const col = idx % cols;
		const row = Math.floor(idx / cols) % rows;
		posMap.set(obj.objectId, {
			xPct: Number(Math.max(8, Math.min(92, 10 + (col + .5) * (80 / cols) + (rng() - .5) * 8)).toFixed(1)),
			yPct: Number(Math.max(26, Math.min(90, 28 + (row + .5) * (60 / rows) + (rng() - .5) * 7)).toFixed(1)),
			rot: Math.round((rng() - .5) * 28),
			z: 14 + idx % 10
		});
	});
	return {
		applied: true,
		nextState: {
			...state,
			objects: state.objects.map((o) => {
				const nextPos = posMap.get(o.objectId);
				if (!nextPos) return o;
				return {
					...o,
					xPct: nextPos.xPct,
					yPct: nextPos.yPct,
					rotationDeg: nextPos.rot,
					zIndex: nextPos.z,
					occludedById: null,
					revealed: true
				};
			})
		}
	};
}
/**
* Power-Up 4: UNDO — Reverses the last object tap (restores object to room & category counter).
*/
function applyUndoPowerUp(state) {
	if (state.undoStack.length === 0) return {
		applied: false,
		nextState: state
	};
	const last = state.undoStack[state.undoStack.length - 1];
	const nextCategories = last.wasMatch ? state.categories.map((c) => {
		if (c.categoryId !== last.categoryId) return c;
		const nextCount = Math.max(0, c.collectedCount - 1);
		return {
			...c,
			collectedCount: nextCount,
			completed: nextCount >= c.targetCount,
			starsEarned: nextCount >= c.targetCount ? 3 : 0
		};
	}) : state.categories;
	return {
		applied: true,
		nextState: {
			...state,
			objects: state.objects.map((o) => o.objectId === last.objectId ? {
				...o,
				collected: false
			} : o),
			collectedObjectIds: state.collectedObjectIds.filter((id) => id !== last.objectId),
			categories: nextCategories,
			slots: last.previousSlots,
			comboStreak: last.previousCombo,
			score: last.previousScore,
			undoStack: state.undoStack.slice(0, -1),
			status: "playing"
		}
	};
}
/**
* Power-Up 5: REMOVE ONE — Removes one wrong or unwanted item from the slot tray and returns it to the room.
*/
function applyRemoveOnePowerUp(state, preferredSlotIndex) {
	if (state.slots.length === 0) return {
		applied: false,
		nextState: state
	};
	let targetSlot = preferredSlotIndex !== void 0 ? state.slots.find((s) => s.slotIndex === preferredSlotIndex) : void 0;
	if (!targetSlot) targetSlot = state.slots.find((s) => !s.isMatch) || state.slots[state.slots.length - 1];
	const nextSlots = state.slots.filter((s) => s.objectId !== targetSlot.objectId).map((s, idx) => ({
		...s,
		slotIndex: idx
	}));
	const nextCategories = targetSlot.isMatch ? state.categories.map((c) => {
		if (c.categoryId !== targetSlot.categoryId) return c;
		const nextCount = Math.max(0, c.collectedCount - 1);
		return {
			...c,
			collectedCount: nextCount,
			completed: nextCount >= c.targetCount,
			starsEarned: nextCount >= c.targetCount ? 3 : 0
		};
	}) : state.categories;
	return {
		applied: true,
		nextState: {
			...state,
			objects: state.objects.map((o) => o.objectId === targetSlot.objectId ? {
				...o,
				collected: false
			} : o),
			collectedObjectIds: state.collectedObjectIds.filter((id) => id !== targetSlot.objectId),
			categories: nextCategories,
			slots: nextSlots,
			status: state.status === "lost_slots_full" ? "playing" : state.status
		}
	};
}
/**
* Power-Up 6: FREEZE TIMER — Freezes the countdown clock for 15 seconds.
*/
function applyFreezeTimerPowerUp(state) {
	if (state.status !== "playing") return {
		applied: false,
		nextState: state
	};
	return {
		applied: true,
		nextState: {
			...state,
			freezeSecondsRemaining: state.freezeSecondsRemaining + 15
		}
	};
}
/**
* Continues after a Game Over (e.g., via verified Rewarded Ad):
* Clears any wrong items from slots, expands slots to 8 if full, and adds +30s if timed out.
*/
function applyRewardedContinueRescue(state) {
	const wrongIds = new Set(state.slots.filter((s) => !s.isMatch).map((s) => s.objectId));
	const keptSlots = state.slots.filter((s) => s.isMatch).map((s, idx) => ({
		...s,
		slotIndex: idx
	}));
	return {
		...state,
		objects: state.objects.map((o) => wrongIds.has(o.objectId) ? {
			...o,
			collected: false
		} : o),
		collectedObjectIds: state.collectedObjectIds.filter((id) => !wrongIds.has(id)),
		slots: keptSlots,
		maxSlots: Math.max(state.maxSlots, 8),
		secondsRemaining: state.secondsRemaining !== null ? Math.max(30, state.secondsRemaining + 30) : null,
		status: "playing"
	};
}
function calculateEarnedStars(state) {
	if (state.mistakesCount === 0) return 3;
	if (state.mistakesCount <= 2) return 2;
	return 1;
}
// src/services/messyRoomStorage.ts
/**
* ============================================================================
* MESSY ROOM: FIND & SORT — PERSISTENT PROGRESS, SHOP & ENGAGEMENT STORAGE
* ============================================================================
* Automatically persists player progression across all 205 levels, stars,
* virtual game coins (non-withdrawable), power-up inventory, 7-day rewards,
* daily puzzle, weekly challenges, achievement badges, unlockable themes,
* discovered object collection, local leaderboard, and active pause snapshot.
*/
var PROFILE_STORAGE_PREFIX = "joyearn_messy_room_profile_v1_";
function getMessyWeekKey() {
	const d = /* @__PURE__ */ new Date();
	const oneJan = new Date(d.getFullYear(), 0, 1);
	const week = Math.ceil(((d.getTime() - oneJan.getTime()) / 864e5 + oneJan.getDay() + 1) / 7);
	return `${d.getFullYear()}-W${String(week).padStart(2, "0")}`;
}
function getDefaultWeeklyChallenges() {
	return [
		{
			id: "wk_sort_60",
			title: "Sort 60 household objects this week",
			target: 60,
			progress: 0,
			rewardCoins: 80,
			claimed: false
		},
		{
			id: "wk_levels_5",
			title: "Complete 5 levels cleanly",
			target: 5,
			progress: 0,
			rewardCoins: 120,
			claimed: false
		},
		{
			id: "wk_stars_12",
			title: "Earn 12 total level stars",
			target: 12,
			progress: 0,
			rewardCoins: 150,
			claimed: false
		}
	];
}
function getDefaultAchievements() {
	return [
		{
			id: "first_clean",
			title: "Tidy Starter",
			description: "Complete your very first Messy Room level",
			target: 1,
			progress: 0,
			unlocked: false,
			rewardCoins: 40,
			claimed: false
		},
		{
			id: "streak_5",
			title: "Hot Streak x5",
			description: "Win 5 levels in a row without failing",
			target: 5,
			progress: 0,
			unlocked: false,
			rewardCoins: 100,
			claimed: false
		},
		{
			id: "collector_30",
			title: "Keen Eye Collector",
			description: "Discover 30 unique object types",
			target: 30,
			progress: 0,
			unlocked: false,
			rewardCoins: 120,
			claimed: false
		},
		{
			id: "master_25",
			title: "Home Organizer",
			description: "Complete 25 levels across rooms",
			target: 25,
			progress: 0,
			unlocked: false,
			rewardCoins: 200,
			claimed: false
		},
		{
			id: "century_100",
			title: "Grand Declutterer",
			description: "Unlock Level 100+",
			target: 100,
			progress: 1,
			unlocked: false,
			rewardCoins: 350,
			claimed: false
		}
	];
}
function createFreshMessyRoomProfile() {
	return {
		highestUnlockedLevel: 1,
		levelStars: {},
		levelBestScores: {},
		coins: 120,
		totalScore: 0,
		winStreak: 0,
		bestWinStreak: 0,
		totalLevelsWon: 0,
		totalObjectsSorted: 0,
		powerUps: {
			hint: 3,
			extraSlot: 2,
			shuffle: 2,
			undo: 3,
			removeOne: 2,
			freezeTimer: 2
		},
		unlockedThemes: ["living_room", "bedroom"],
		selectedThemeOverride: null,
		discoveredObjectKeys: [],
		dailyLoginClaimedDate: null,
		dailyCalendarDay: 0,
		dailyPuzzleCompletedDate: null,
		weekKey: getMessyWeekKey(),
		weeklyChallenges: getDefaultWeeklyChallenges(),
		achievements: getDefaultAchievements(),
		leaderboard: [],
		rewardHistory: [],
		settings: {
			soundEnabled: true,
			musicEnabled: false,
			vibrationEnabled: true,
			showHintsBanner: true
		},
		savedRunSnapshot: null,
		savedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
}
function loadMessyRoomProfile(uid) {
	const fresh = createFreshMessyRoomProfile();
	if (typeof window === "undefined") return fresh;
	const key = `${PROFILE_STORAGE_PREFIX}${uid || "local"}`;
	try {
		const raw = localStorage.getItem(key);
		if (!raw) return fresh;
		const parsed = JSON.parse(raw);
		const currentWeek = getMessyWeekKey();
		const sameWeek = parsed.weekKey === currentWeek;
		return {
			...fresh,
			...parsed,
			highestUnlockedLevel: Math.max(1, Math.min(205, Number(parsed.highestUnlockedLevel) || 1)),
			levelStars: parsed.levelStars || {},
			levelBestScores: parsed.levelBestScores || {},
			coins: typeof parsed.coins === "number" && Number.isFinite(parsed.coins) ? Math.max(0, parsed.coins) : fresh.coins,
			powerUps: {
				...fresh.powerUps,
				...parsed.powerUps || {}
			},
			unlockedThemes: Array.isArray(parsed.unlockedThemes) && parsed.unlockedThemes.length > 0 ? parsed.unlockedThemes : fresh.unlockedThemes,
			discoveredObjectKeys: Array.isArray(parsed.discoveredObjectKeys) ? parsed.discoveredObjectKeys : [],
			weekKey: currentWeek,
			weeklyChallenges: sameWeek && Array.isArray(parsed.weeklyChallenges) && parsed.weeklyChallenges.length > 0 ? parsed.weeklyChallenges : getDefaultWeeklyChallenges(),
			achievements: Array.isArray(parsed.achievements) && parsed.achievements.length > 0 ? parsed.achievements : getDefaultAchievements(),
			leaderboard: Array.isArray(parsed.leaderboard) ? parsed.leaderboard.slice(0, 20) : [],
			rewardHistory: Array.isArray(parsed.rewardHistory) ? parsed.rewardHistory.slice(0, 80) : [],
			settings: {
				...fresh.settings,
				...parsed.settings || {}
			},
			savedRunSnapshot: parsed.savedRunSnapshot || null,
			savedAt: typeof parsed.savedAt === "string" ? parsed.savedAt : (/* @__PURE__ */ new Date()).toISOString()
		};
	} catch {
		return fresh;
	}
}
function saveMessyRoomProfile(uid, profile) {
	if (typeof window === "undefined") return;
	const key = `${PROFILE_STORAGE_PREFIX}${uid || "local"}`;
	try {
		localStorage.setItem(key, JSON.stringify({
			...profile,
			savedAt: (/* @__PURE__ */ new Date()).toISOString()
		}));
	} catch {}
}
var SEVEN_DAY_CALENDAR_REWARDS = [
	{
		day: 1,
		label: "+50 Coins",
		coins: 50,
		bonusPowerUp: null
	},
	{
		day: 2,
		label: "+75 Coins & Hint",
		coins: 75,
		bonusPowerUp: "hint"
	},
	{
		day: 3,
		label: "+100 Coins & Undo",
		coins: 100,
		bonusPowerUp: "undo"
	},
	{
		day: 4,
		label: "+120 Coins & Shuffle",
		coins: 120,
		bonusPowerUp: "shuffle"
	},
	{
		day: 5,
		label: "+150 Coins & Freeze",
		coins: 150,
		bonusPowerUp: "freezeTimer"
	},
	{
		day: 6,
		label: "+180 Coins & Slot",
		coins: 180,
		bonusPowerUp: "extraSlot"
	},
	{
		day: 7,
		label: "Jackpot +300 Coins!",
		coins: 300,
		bonusPowerUp: "removeOne"
	}
];
function canClaimDailyCalendarToday(profile) {
	return profile.dailyLoginClaimedDate !== getLocalDateKey();
}
var POWERUP_SHOP_CATALOG = [
	{
		key: "hint",
		title: "Smart Hint",
		description: "Highlights one matching hidden object in the room.",
		costCoins: 40
	},
	{
		key: "extraSlot",
		title: "Extra Slot",
		description: "Expands your collection bar from 7 to 8 slots.",
		costCoins: 75
	},
	{
		key: "shuffle",
		title: "Room Shuffle",
		description: "Rearranges uncollected items so buried clues appear.",
		costCoins: 45
	},
	{
		key: "undo",
		title: "Undo Tap",
		description: "Reverses your last object selection cleanly.",
		costCoins: 35
	},
	{
		key: "removeOne",
		title: "Remove One",
		description: "Removes an unwanted or wrong item from a slot.",
		costCoins: 55
	},
	{
		key: "freezeTimer",
		title: "Freeze Timer",
		description: "Pauses the level countdown for 15 seconds.",
		costCoins: 60
	}
];
// src/services/messyRoomAdService.ts
/**
* ============================================================================
* MESSY ROOM: FIND & SORT — GOOGLE ADMOB INTEGRATION SERVICE
* ============================================================================
* - Connects cleanly to JoyEarn's centralized Smart AdMob Engine
*   (supports Capacitor AdMob & AndroidAdMob bridge).
* - NEVER fakes an ad completion or grants rewards before real AdMob
*   onUserEarnedReward confirmation.
* - Interstitials appear ONLY between selected completed levels (respecting
*   cooldown & owner account exemption), never interrupting active play.
* - Supports Rewarded Ads for: Free Hint, Extra Slot, Continue Level, Bonus Coins.
*/
/**
* Triggers a verified Google AdMob Rewarded Video Ad through Smart Ads Engine.
* Saves full progress snapshot first so user never loses state.
*/
async function showMessyRewardedAd(params) {
	const { placement, adNonce, uid, profileSnapshot } = params;
	saveMessyRoomProfile(uid, profileSnapshot);
	const outcome = await adMobManager.showNativeRewarded(`messy_room_${placement}`, adNonce, {
		format: "rewarded",
		userUid: uid || null,
		perkType: placement
	});
	if (outcome.status === "reward_earned") return {
		status: "reward_earned",
		txId: outcome.txId || `messy_${adNonce}`,
		sdkVerified: Boolean(outcome.sdkVerified),
		placement,
		message: "Rewarded ad completed! In-game perk unlocked (non-cash)."
	};
	if (outcome.status === "duplicate_blocked") return {
		status: "duplicate_blocked",
		placement,
		message: outcome.message
	};
	if (outcome.status === "dismissed_no_reward") return {
		status: "dismissed_no_reward",
		placement,
		message: outcome.message
	};
	return {
		status: "unavailable",
		placement,
		message: outcome.message
	};
}
/**
* Displays an Interstitial Ad ONLY after selected completed levels (never during active play).
*/
async function maybeShowMessyLevelInterstitial(completedLevelNumber, userEmail) {
	if (completedLevelNumber < 2 || completedLevelNumber % 2 !== 0) return {
		shown: false,
		reason: "tutorial_or_cadence_skip"
	};
	if (adMobManager.isWorkflowBusy()) return {
		shown: false,
		reason: "workflow_busy"
	};
	if (!adMobManager.canShowInterstitial(userEmail)) return {
		shown: false,
		reason: "cooldown_or_owner_exempt"
	};
	const res = await adMobManager.showNativeInterstitial(userEmail);
	return {
		shown: res.shown,
		reason: res.shown ? "shown" : res.error || "unavailable"
	};
}
// src/components/MessyRoomArtwork.tsx
var import_jsx_runtime = require_jsx_runtime();
/**
* ============================================================================
* 100% ORIGINAL CARTOON ROOM BACKGROUNDS & HOUSEHOLD OBJECT ILLUSTRATIONS
* ============================================================================
* Every environment, furniture silhouette, occluder prop, and object sprite
* is hand-crafted original vector artwork with crisp ink outlines, soft drop
* shadows, and glossy cartoon highlights.
*/
var RoomBackdropSvg = ({ env }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 400 420",
		preserveAspectRatio: "none",
		className: "absolute inset-0 w-full h-full pointer-events-none select-none",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
				id: `wall_${env.id}`,
				x1: "0",
				y1: "0",
				x2: "0",
				y2: "1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "0%",
					stopColor: env.wallTop
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "100%",
					stopColor: env.wallBottom
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
				id: `floor_${env.id}`,
				x1: "0",
				y1: "0",
				x2: "0",
				y2: "1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "0%",
					stopColor: env.floorTop
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "100%",
					stopColor: env.floorBottom
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "0",
				y: "0",
				width: "400",
				height: "190",
				fill: `url(#wall_${env.id})`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "0",
				y: "180",
				width: "400",
				height: "12",
				fill: "#FFFFFF",
				fillOpacity: "0.45"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
				x1: "0",
				y1: "192",
				x2: "400",
				y2: "192",
				stroke: "#334155",
				strokeWidth: "2.5",
				strokeOpacity: "0.35"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				transform: "translate(26, 22)",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "0",
						y: "0",
						width: "88",
						height: "92",
						rx: "10",
						fill: env.id === "music_studio" ? "#0F172A" : "#E0F2FE",
						stroke: "#475569",
						strokeWidth: "3"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						x1: "44",
						y1: "0",
						x2: "44",
						y2: "92",
						stroke: "#475569",
						strokeWidth: "2.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						x1: "0",
						y1: "46",
						x2: "88",
						y2: "46",
						stroke: "#475569",
						strokeWidth: "2.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M-4,0 Q16,25 6,94 L-4,94 Z",
						fill: env.accentColor,
						fillOpacity: "0.72"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M92,0 Q72,25 82,94 L92,94 Z",
						fill: env.accentColor,
						fillOpacity: "0.72"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				transform: "translate(274, 30)",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "0",
						y: "0",
						width: "96",
						height: "58",
						rx: "8",
						fill: "#FFFFFF",
						stroke: "#475569",
						strokeWidth: "2.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "7",
						y: "7",
						width: "82",
						height: "44",
						rx: "4",
						fill: env.rugColor,
						fillOpacity: "0.22"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "32",
						cy: "26",
						r: "10",
						fill: env.accentColor,
						fillOpacity: "0.6"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M18,46 L46,24 L66,46 Z",
						fill: env.rugColor,
						fillOpacity: "0.45"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M44,46 L68,28 L84,46 Z",
						fill: "#10B981",
						fillOpacity: "0.4"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "0",
				y: "192",
				width: "400",
				height: "228",
				fill: `url(#floor_${env.id})`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				stroke: "#000000",
				strokeOpacity: "0.1",
				strokeWidth: "1.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						x1: "0",
						y1: "235",
						x2: "400",
						y2: "235"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						x1: "0",
						y1: "280",
						x2: "400",
						y2: "280"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						x1: "0",
						y1: "330",
						x2: "400",
						y2: "330"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						x1: "0",
						y1: "380",
						x2: "400",
						y2: "380"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "200",
				cy: "315",
				rx: "162",
				ry: "76",
				fill: env.rugColor,
				fillOpacity: "0.38",
				stroke: "#FFFFFF",
				strokeOpacity: "0.55",
				strokeWidth: "3",
				strokeDasharray: "8 5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "200",
				cy: "315",
				rx: "132",
				ry: "56",
				fill: env.rugColor,
				fillOpacity: "0.24"
			}),
			env.furnitureStyle === "cozy_bed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				transform: "translate(88, 128)",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "0",
						y: "0",
						width: "224",
						height: "72",
						rx: "14",
						fill: "#A855F7",
						stroke: "#3B0764",
						strokeWidth: "3"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "12",
						y: "14",
						width: "88",
						height: "32",
						rx: "10",
						fill: "#FAF5FF",
						stroke: "#6B21A8",
						strokeWidth: "2"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "120",
						y: "14",
						width: "88",
						height: "32",
						rx: "10",
						fill: "#FAF5FF",
						stroke: "#6B21A8",
						strokeWidth: "2"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "0",
						y: "48",
						width: "224",
						height: "58",
						rx: "12",
						fill: "#EC4899",
						stroke: "#831843",
						strokeWidth: "3"
					})
				]
			}) : env.furnitureStyle === "kitchen_island" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				transform: "translate(65, 134)",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "0",
						y: "0",
						width: "270",
						height: "76",
						rx: "10",
						fill: "#F8FAFC",
						stroke: "#475569",
						strokeWidth: "3"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "-8",
						y: "-6",
						width: "286",
						height: "16",
						rx: "6",
						fill: "#CBD5E1",
						stroke: "#334155",
						strokeWidth: "2.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "18",
						y: "20",
						width: "66",
						height: "44",
						rx: "4",
						fill: "#E2E8F0",
						stroke: "#64748B",
						strokeWidth: "2"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "102",
						y: "20",
						width: "66",
						height: "44",
						rx: "4",
						fill: "#E2E8F0",
						stroke: "#64748B",
						strokeWidth: "2"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "186",
						y: "20",
						width: "66",
						height: "44",
						rx: "4",
						fill: "#E2E8F0",
						stroke: "#64748B",
						strokeWidth: "2"
					})
				]
			}) : env.furnitureStyle === "sound_booth" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				transform: "translate(72, 132)",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "0",
						y: "0",
						width: "256",
						height: "74",
						rx: "12",
						fill: "#1E293B",
						stroke: "#818CF8",
						strokeWidth: "3"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "48",
						cy: "36",
						r: "22",
						fill: "#0F172A",
						stroke: "#38BDF8",
						strokeWidth: "2.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "48",
						cy: "36",
						r: "9",
						fill: "#6366F1"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "208",
						cy: "36",
						r: "22",
						fill: "#0F172A",
						stroke: "#38BDF8",
						strokeWidth: "2.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "208",
						cy: "36",
						r: "9",
						fill: "#6366F1"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "86",
						y: "16",
						width: "84",
						height: "42",
						rx: "6",
						fill: "#312E81",
						stroke: "#A5B4FC",
						strokeWidth: "2"
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				transform: "translate(70, 126)",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "14",
						y: "0",
						width: "232",
						height: "58",
						rx: "18",
						fill: env.accentColor,
						stroke: "#1E1B4B",
						strokeWidth: "3"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "0",
						y: "24",
						width: "32",
						height: "62",
						rx: "12",
						fill: env.accentColor,
						stroke: "#1E1B4B",
						strokeWidth: "3"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "228",
						y: "24",
						width: "32",
						height: "62",
						rx: "12",
						fill: env.accentColor,
						stroke: "#1E1B4B",
						strokeWidth: "3"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "28",
						y: "42",
						width: "100",
						height: "40",
						rx: "10",
						fill: "#FFFFFF",
						fillOpacity: "0.22",
						stroke: "#1E1B4B",
						strokeWidth: "2.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "132",
						y: "42",
						width: "100",
						height: "40",
						rx: "10",
						fill: "#FFFFFF",
						fillOpacity: "0.22",
						stroke: "#1E1B4B",
						strokeWidth: "2.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "18",
						y: "84",
						width: "12",
						height: "10",
						rx: "3",
						fill: "#78350F"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "230",
						y: "84",
						width: "12",
						height: "10",
						rx: "3",
						fill: "#78350F"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				transform: "translate(342, 140)",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M10,36 L34,36 L30,58 L14,58 Z",
						fill: "#EA580C",
						stroke: "#7C2D12",
						strokeWidth: "2.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
						cx: "22",
						cy: "24",
						rx: "16",
						ry: "18",
						fill: "#16A34A",
						stroke: "#14532D",
						strokeWidth: "2.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
						cx: "14",
						cy: "18",
						rx: "8",
						ry: "12",
						fill: "#22C55E"
					})
				]
			})
		]
	});
};
var OccluderPropView = ({ prop, isPeeked, onPeek }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: onPeek,
		title: `Tap to peek under ${prop.label}`,
		style: {
			left: `${prop.xPct}%`,
			top: `${prop.yPct}%`,
			width: `${prop.widthPct}%`,
			height: `${prop.heightPct}%`,
			transform: isPeeked ? "translate(-50%, -62%) rotate(-12deg) scale(0.95)" : "translate(-50%, -50%)"
		},
		className: `absolute z-10 transition-all duration-300 cursor-pointer group ${isPeeked ? "opacity-65" : "opacity-95 hover:scale-105"}`,
		children: [
			prop.kind === "cushion" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 80 65",
				className: "w-full h-full drop-shadow-md",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "6",
						y: "6",
						width: "68",
						height: "52",
						rx: "16",
						fill: prop.color,
						stroke: "#1E1B4B",
						strokeWidth: "3.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M18,18 Q40,28 62,18",
						stroke: "#FFFFFF",
						strokeOpacity: "0.45",
						strokeWidth: "3",
						fill: "none",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "40",
						cy: "32",
						r: "5",
						fill: "#FDE047",
						stroke: "#1E1B4B",
						strokeWidth: "2"
					})
				]
			}),
			prop.kind === "coffee_table" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 140 75",
				className: "w-full h-full drop-shadow-lg",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "18",
						y: "45",
						width: "10",
						height: "22",
						rx: "3",
						fill: "#78350F",
						stroke: "#451A03",
						strokeWidth: "2"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "112",
						y: "45",
						width: "10",
						height: "22",
						rx: "3",
						fill: "#78350F",
						stroke: "#451A03",
						strokeWidth: "2"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "6",
						y: "10",
						width: "128",
						height: "40",
						rx: "14",
						fill: "#F59E0B",
						stroke: "#78350F",
						strokeWidth: "3.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "14",
						y: "16",
						width: "112",
						height: "26",
						rx: "10",
						fill: "#FDE68A",
						fillOpacity: "0.55"
					})
				]
			}),
			prop.kind === "rug_corner" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 90 60",
				className: "w-full h-full drop-shadow-md",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M8,48 Q20,10 82,12 L80,50 Z",
					fill: prop.color,
					stroke: "#1E293B",
					strokeWidth: "3"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M14,44 Q30,22 72,20",
					stroke: "#FFFFFF",
					strokeOpacity: "0.6",
					strokeWidth: "2.5",
					fill: "none",
					strokeDasharray: "5 4"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sr-only",
				children: prop.label
			})
		]
	});
};
var CategoryIconSvg = ({ categoryId, className = "w-5 h-5" }) => {
	switch (categoryId) {
		case "scrap_paper": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 32 32",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M6,5 L22,5 L26,11 L26,27 L6,27 Z",
					fill: "#FEF08A",
					stroke: "#1E293B",
					strokeWidth: "2.2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
					x1: "10",
					y1: "13",
					x2: "21",
					y2: "13",
					stroke: "#64748B",
					strokeWidth: "2",
					strokeLinecap: "round"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
					x1: "10",
					y1: "19",
					x2: "18",
					y2: "19",
					stroke: "#64748B",
					strokeWidth: "2",
					strokeLinecap: "round"
				})
			]
		});
		case "musical_instruments": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 32 32",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "11",
					cy: "23",
					r: "4.5",
					fill: "#FDE047",
					stroke: "#1E293B",
					strokeWidth: "2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "22",
					cy: "20",
					r: "4.5",
					fill: "#FDE047",
					stroke: "#1E293B",
					strokeWidth: "2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M15,22 L15,8 L26,6 L26,19",
					fill: "none",
					stroke: "#FFFFFF",
					strokeWidth: "2.5",
					strokeLinecap: "round"
				})
			]
		});
		case "handbags": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 32 32",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M11,11 C11,6 21,6 21,11",
					fill: "none",
					stroke: "#FFFFFF",
					strokeWidth: "2.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "5",
					y: "11",
					width: "22",
					height: "16",
					rx: "4",
					fill: "#F472B6",
					stroke: "#1E293B",
					strokeWidth: "2.2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "16",
					cy: "18",
					r: "2.2",
					fill: "#FDE047"
				})
			]
		});
		case "clothes_shoes": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
			viewBox: "0 0 32 32",
			className,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M6,10 L11,7 L21,7 L26,10 L24,16 L21,15 L21,26 L11,26 L11,15 L8,16 Z",
				fill: "#60A5FA",
				stroke: "#1E293B",
				strokeWidth: "2"
			})
		});
		case "books_media": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 32 32",
			className,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "6",
				y: "5",
				width: "19",
				height: "22",
				rx: "3",
				fill: "#34D399",
				stroke: "#1E293B",
				strokeWidth: "2.2"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "10",
				y: "9",
				width: "11",
				height: "5",
				rx: "1.5",
				fill: "#FFFFFF"
			})]
		});
		case "toys_plush": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 32 32",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "10",
					cy: "9",
					r: "3.5",
					fill: "#F59E0B",
					stroke: "#1E293B",
					strokeWidth: "2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "22",
					cy: "9",
					r: "3.5",
					fill: "#F59E0B",
					stroke: "#1E293B",
					strokeWidth: "2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "16",
					cy: "17",
					r: "9",
					fill: "#FBBF24",
					stroke: "#1E293B",
					strokeWidth: "2.2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "13",
					cy: "15",
					r: "1.4",
					fill: "#1E293B"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "19",
					cy: "15",
					r: "1.4",
					fill: "#1E293B"
				})
			]
		});
		case "cosmetics": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 32 32",
			className,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "11",
				y: "15",
				width: "10",
				height: "12",
				rx: "2",
				fill: "#1E293B",
				stroke: "#FFFFFF",
				strokeWidth: "1.5"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M13,15 L13,8 L19,5 L19,15 Z",
				fill: "#FB7185",
				stroke: "#1E293B",
				strokeWidth: "1.8"
			})]
		});
		case "bottles": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 32 32",
			className,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "13",
				y: "4",
				width: "6",
				height: "4",
				rx: "1",
				fill: "#FDE047",
				stroke: "#1E293B",
				strokeWidth: "1.8"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "10",
				y: "8",
				width: "12",
				height: "19",
				rx: "4",
				fill: "#22D3EE",
				stroke: "#1E293B",
				strokeWidth: "2"
			})]
		});
		case "hats_glasses": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 32 32",
			className,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "16",
				cy: "21",
				rx: "13",
				ry: "4",
				fill: "#FACC15",
				stroke: "#1E293B",
				strokeWidth: "2"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M8,20 C8,10 24,10 24,20 Z",
				fill: "#F59E0B",
				stroke: "#1E293B",
				strokeWidth: "2"
			})]
		});
		case "electronics": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 32 32",
			className,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "8",
				y: "4",
				width: "16",
				height: "24",
				rx: "3.5",
				fill: "#334155",
				stroke: "#FFFFFF",
				strokeWidth: "1.8"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "10.5",
				y: "7.5",
				width: "11",
				height: "15",
				rx: "1.5",
				fill: "#38BDF8"
			})]
		});
		case "kitchenware": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 32 32",
			className,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "7",
				y: "10",
				width: "15",
				height: "15",
				rx: "4",
				fill: "#FFFFFF",
				stroke: "#1E293B",
				strokeWidth: "2"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M22,13 C27,13 27,21 22,21",
				fill: "none",
				stroke: "#FFFFFF",
				strokeWidth: "2.5"
			})]
		});
		default: return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
			viewBox: "0 0 32 32",
			className,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
				points: "16,4 20,12 28,13 22,19 24,27 16,23 8,27 10,19 4,13 12,12",
				fill: "#FDE047",
				stroke: "#1E293B",
				strokeWidth: "2"
			})
		});
	}
};
/**
* Crisp original cartoon SVG artwork for each of the 60 household objects + mystery/bonus items.
*/
var MessyObjectSvg = ({ spec, specialKind = "normal", className = "w-full h-full" }) => {
	if (specialKind === "mystery_box") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 60 60",
		className,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "8",
				y: "18",
				width: "44",
				height: "34",
				rx: "7",
				fill: "#9333EA",
				stroke: "#1E1B4B",
				strokeWidth: "3"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "5",
				y: "12",
				width: "50",
				height: "12",
				rx: "4",
				fill: "#A855F7",
				stroke: "#1E1B4B",
				strokeWidth: "3"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "26",
				y: "12",
				width: "8",
				height: "40",
				fill: "#FACC15",
				stroke: "#1E1B4B",
				strokeWidth: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: "30",
				y: "41",
				textAnchor: "middle",
				fill: "#FFFFFF",
				fontSize: "18",
				fontWeight: "900",
				children: "?"
			})
		]
	});
	if (specialKind === "bonus_coins") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 60 60",
		className,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "30",
				cy: "30",
				r: "22",
				fill: "#FACC15",
				stroke: "#854D0E",
				strokeWidth: "3.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "30",
				cy: "30",
				r: "15",
				fill: "#FDE047",
				stroke: "#CA8A04",
				strokeWidth: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: "30",
				y: "36",
				textAnchor: "middle",
				fill: "#854D0E",
				fontSize: "19",
				fontWeight: "900",
				children: "★"
			})
		]
	});
	const p = spec.primaryColor;
	const s = spec.secondaryColor;
	const a = spec.accentColor;
	switch (spec.key) {
		case "crumpled_note": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M15,12 L42,10 L48,26 L44,47 L16,49 L10,32 Z",
				fill: p,
				stroke: "#1E293B",
				strokeWidth: "3",
				strokeLinejoin: "round"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M18,22 L38,18 M20,31 L39,34 M22,40 L33,38",
				stroke: a,
				strokeWidth: "2.2",
				strokeLinecap: "round"
			})]
		});
		case "paper_plane": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
				points: "8,28 52,12 36,48 26,35",
				fill: p,
				stroke: "#1E293B",
				strokeWidth: "3",
				strokeLinejoin: "round"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
				points: "26,35 52,12 31,38",
				fill: s,
				stroke: "#1E293B",
				strokeWidth: "2"
			})]
		});
		case "sticky_memo": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "12",
					y: "12",
					width: "36",
					height: "36",
					rx: "4",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "12",
					y: "12",
					width: "36",
					height: "9",
					fill: s,
					stroke: "#1E293B",
					strokeWidth: "2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
					x1: "18",
					y1: "29",
					x2: "40",
					y2: "29",
					stroke: a,
					strokeWidth: "2.5",
					strokeLinecap: "round"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
					x1: "18",
					y1: "38",
					x2: "34",
					y2: "38",
					stroke: "#475569",
					strokeWidth: "2.5",
					strokeLinecap: "round"
				})
			]
		});
		case "torn_ticket":
		case "open_envelope": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "9",
					y: "16",
					width: "42",
					height: "28",
					rx: "4",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M9,16 L30,32 L51,16",
					fill: s,
					stroke: "#1E293B",
					strokeWidth: "2.5",
					strokeLinejoin: "round"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "30",
					cy: "31",
					r: "4",
					fill: a
				})
			]
		});
		case "guitar": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "34",
					y: "6",
					width: "8",
					height: "24",
					rx: "2",
					transform: "rotate(35 38 18)",
					fill: a,
					stroke: "#1E293B",
					strokeWidth: "2.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "22",
					cy: "40",
					r: "14",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "30",
					cy: "31",
					r: "10",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "24",
					cy: "38",
					r: "5",
					fill: a,
					stroke: s,
					strokeWidth: "2"
				})
			]
		});
		case "trumpet": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "10",
					y: "26",
					width: "28",
					height: "8",
					rx: "4",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "2.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
					points: "36,24 52,14 52,46 36,36",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "2.8",
					strokeLinejoin: "round"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "20",
					y: "20",
					width: "12",
					height: "6",
					rx: "2",
					fill: s,
					stroke: "#1E293B",
					strokeWidth: "2"
				})
			]
		});
		case "drum": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "11",
					y: "20",
					width: "38",
					height: "24",
					rx: "6",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
					cx: "30",
					cy: "20",
					rx: "19",
					ry: "7",
					fill: s,
					stroke: "#1E293B",
					strokeWidth: "2.8"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
					x1: "18",
					y1: "25",
					x2: "24",
					y2: "42",
					stroke: a,
					strokeWidth: "2.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
					x1: "36",
					y1: "25",
					x2: "42",
					y2: "42",
					stroke: a,
					strokeWidth: "2.5"
				})
			]
		});
		case "maraca": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "27",
					y: "34",
					width: "7",
					height: "18",
					rx: "3.5",
					fill: a,
					stroke: "#1E293B",
					strokeWidth: "2.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
					cx: "30",
					cy: "22",
					rx: "13",
					ry: "15",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M18,22 Q30,27 42,22",
					stroke: s,
					strokeWidth: "4",
					fill: "none"
				})
			]
		});
		case "keyboard_mini": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "7",
					y: "18",
					width: "46",
					height: "24",
					rx: "5",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "12",
					y: "26",
					width: "36",
					height: "12",
					rx: "2",
					fill: s
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "17",
					y: "26",
					width: "4",
					height: "7",
					fill: p
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "25",
					y: "26",
					width: "4",
					height: "7",
					fill: p
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "33",
					y: "26",
					width: "4",
					height: "7",
					fill: p
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "41",
					y: "26",
					width: "4",
					height: "7",
					fill: p
				})
			]
		});
		case "tote_bag":
		case "purple_purse":
		case "leather_satchel":
		case "evening_clutch": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M21,21 C21,10 39,10 39,21",
					fill: "none",
					stroke: "#1E293B",
					strokeWidth: "4",
					strokeLinecap: "round"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "11",
					y: "21",
					width: "38",
					height: "29",
					rx: "7",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M11,29 L49,29",
					stroke: s,
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "30",
					cy: "34",
					r: "4",
					fill: a,
					stroke: "#1E293B",
					strokeWidth: "2"
				})
			]
		});
		case "mini_backpack": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M23,13 C23,7 37,7 37,13",
					fill: "none",
					stroke: "#1E293B",
					strokeWidth: "3.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "14",
					y: "13",
					width: "32",
					height: "37",
					rx: "10",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "19",
					y: "30",
					width: "22",
					height: "14",
					rx: "5",
					fill: s,
					stroke: "#1E293B",
					strokeWidth: "2.5"
				})
			]
		});
		case "sneaker": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M12,38 L15,20 L27,20 L35,29 L49,31 L50,42 L10,42 Z",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3",
					strokeLinejoin: "round"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "10",
					y: "39",
					width: "41",
					height: "6",
					rx: "3",
					fill: s,
					stroke: "#1E293B",
					strokeWidth: "2.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "24",
					cy: "27",
					r: "2.2",
					fill: a
				})
			]
		});
		case "high_heel": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M12,18 L22,18 L24,33 L49,38 L49,45 L24,42 L19,45 L14,45 L14,29 Z",
				fill: p,
				stroke: "#1E293B",
				strokeWidth: "3",
				strokeLinejoin: "round"
			})
		});
		case "sweater":
		case "winter_scarf": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M10,20 L20,12 L40,12 L50,20 L46,31 L40,28 L40,48 L20,48 L20,28 L14,31 Z",
				fill: p,
				stroke: "#1E293B",
				strokeWidth: "3",
				strokeLinejoin: "round"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "21",
				y: "25",
				width: "18",
				height: "6",
				fill: a
			})]
		});
		case "striped_sock": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M22,10 L36,10 L36,33 L47,39 C50,43 47,49 41,49 L24,44 C21,42 22,38 22,34 Z",
				fill: p,
				stroke: "#1E293B",
				strokeWidth: "3"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "23",
				y: "16",
				width: "12",
				height: "5",
				fill: s
			})]
		});
		case "red_book":
		case "spiral_pad":
		case "comic_mag":
		case "green_atlas": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "13",
					y: "10",
					width: "34",
					height: "40",
					rx: "5",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "13",
					y: "10",
					width: "8",
					height: "40",
					rx: "3",
					fill: a,
					stroke: "#1E293B",
					strokeWidth: "2.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "25",
					y: "17",
					width: "16",
					height: "9",
					rx: "2",
					fill: s
				})
			]
		});
		case "newspaper": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "10",
					y: "13",
					width: "40",
					height: "34",
					rx: "4",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "15",
					y: "18",
					width: "16",
					height: "11",
					rx: "2",
					fill: a
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
					x1: "34",
					y1: "20",
					x2: "45",
					y2: "20",
					stroke: a,
					strokeWidth: "2.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
					x1: "34",
					y1: "26",
					x2: "45",
					y2: "26",
					stroke: a,
					strokeWidth: "2.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
					x1: "15",
					y1: "35",
					x2: "45",
					y2: "35",
					stroke: s,
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
					x1: "15",
					y1: "41",
					x2: "39",
					y2: "41",
					stroke: s,
					strokeWidth: "3"
				})
			]
		});
		case "teddy_bear":
		case "rag_doll": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "18",
					cy: "15",
					r: "6",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "2.8"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "42",
					cy: "15",
					r: "6",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "2.8"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "30",
					cy: "40",
					r: "13",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "30",
					cy: "24",
					r: "12",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
					cx: "30",
					cy: "27",
					rx: "5.5",
					ry: "4",
					fill: s
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "25.5",
					cy: "21",
					r: "2",
					fill: "#1E293B"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "34.5",
					cy: "21",
					r: "2",
					fill: "#1E293B"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "30",
					cy: "25.5",
					r: "1.8",
					fill: "#1E293B"
				})
			]
		});
		case "rubber_duck": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
					cx: "28",
					cy: "39",
					rx: "16",
					ry: "12",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "35",
					cy: "22",
					r: "10",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
					points: "44,21 53,24 44,27",
					fill: s,
					stroke: "#1E293B",
					strokeWidth: "2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "37",
					cy: "20",
					r: "2",
					fill: a
				})
			]
		});
		case "toy_robot":
		case "stack_blocks": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
					x1: "30",
					y1: "6",
					x2: "30",
					y2: "14",
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "30",
					cy: "6",
					r: "3",
					fill: a,
					stroke: "#1E293B",
					strokeWidth: "2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "17",
					y: "14",
					width: "26",
					height: "18",
					rx: "5",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "24",
					cy: "22",
					r: "2.5",
					fill: "#FFFFFF"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "36",
					cy: "22",
					r: "2.5",
					fill: "#FFFFFF"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "15",
					y: "34",
					width: "30",
					height: "17",
					rx: "5",
					fill: s,
					stroke: "#1E293B",
					strokeWidth: "3"
				})
			]
		});
		case "lipstick":
		case "nail_polish": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "21",
					y: "29",
					width: "18",
					height: "22",
					rx: "4",
					fill: s,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "23",
					y: "22",
					width: "14",
					height: "8",
					fill: a,
					stroke: "#1E293B",
					strokeWidth: "2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M25,22 L25,11 L35,7 L35,22 Z",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "2.5"
				})
			]
		});
		case "perfume":
		case "cream_jar":
		case "makeup_brush": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "23",
					y: "10",
					width: "14",
					height: "9",
					rx: "3",
					fill: a,
					stroke: "#1E293B",
					strokeWidth: "2.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "14",
					y: "19",
					width: "32",
					height: "31",
					rx: "10",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "21",
					y: "27",
					width: "18",
					height: "13",
					rx: "3",
					fill: "#FFFFFF",
					fillOpacity: "0.7"
				})
			]
		});
		case "water_bottle":
		case "thermos":
		case "milk_bottle":
		case "soda_can":
		case "juice_box": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "23",
					y: "7",
					width: "14",
					height: "7",
					rx: "2.5",
					fill: a,
					stroke: "#1E293B",
					strokeWidth: "2.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "18",
					y: "14",
					width: "24",
					height: "37",
					rx: "7",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "20",
					y: "26",
					width: "20",
					height: "12",
					fill: s
				})
			]
		});
		case "sun_hat":
		case "baseball_cap":
		case "beanie": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
					cx: "30",
					cy: "39",
					rx: "23",
					ry: "8",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M16,37 C16,17 44,17 44,37 Z",
					fill: s,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M16,33 L44,33",
					stroke: a,
					strokeWidth: "4"
				})
			]
		});
		case "sunglasses":
		case "round_glasses": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "8",
					y: "23",
					width: "19",
					height: "14",
					rx: "5",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "33",
					y: "23",
					width: "19",
					height: "14",
					rx: "5",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M27,28 L33,28",
					stroke: "#1E293B",
					strokeWidth: "3.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
					x1: "12",
					y1: "27",
					x2: "17",
					y2: "33",
					stroke: a,
					strokeWidth: "2.2",
					strokeLinecap: "round"
				})
			]
		});
		case "smartphone":
		case "tablet": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "16",
					y: "8",
					width: "28",
					height: "44",
					rx: "6",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "20",
					y: "13",
					width: "20",
					height: "31",
					rx: "2.5",
					fill: s
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "30",
					cy: "47.5",
					r: "2",
					fill: "#FFFFFF"
				})
			]
		});
		case "gamepad":
		case "camera":
		case "headphones": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "10",
					y: "20",
					width: "40",
					height: "22",
					rx: "10",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "21",
					cy: "31",
					r: "4.5",
					fill: "#FFFFFF",
					stroke: "#1E293B",
					strokeWidth: "2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "38",
					cy: "28",
					r: "2.8",
					fill: a
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "42",
					cy: "34",
					r: "2.8",
					fill: "#FACC15"
				})
			]
		});
		case "coffee_mug":
		case "teapot":
		case "ceramic_bowl": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M40,24 C49,24 49,38 40,38",
					fill: "none",
					stroke: "#1E293B",
					strokeWidth: "4"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "13",
					y: "18",
					width: "28",
					height: "28",
					rx: "7",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
					cx: "27",
					cy: "21",
					rx: "10",
					ry: "3.5",
					fill: a
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "27",
					cy: "32",
					r: "4.5",
					fill: s
				})
			]
		});
		case "frying_pan":
		case "whisk": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "36",
					y: "27",
					width: "18",
					height: "7",
					rx: "3.5",
					fill: a,
					stroke: "#1E293B",
					strokeWidth: "2.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "23",
					cy: "30",
					r: "16",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "23",
					cy: "30",
					r: "10",
					fill: s
				})
			]
		});
		default: return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 60",
			className,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "30",
					cy: "26",
					r: "16",
					fill: p,
					stroke: "#1E293B",
					strokeWidth: "3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "18",
					y: "40",
					width: "24",
					height: "10",
					rx: "4",
					fill: s,
					stroke: "#1E293B",
					strokeWidth: "2.8"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
					points: "30,17 33,24 40,25 35,30 36,36 30,33 24,36 25,30 20,25 27,24",
					fill: a
				})
			]
		});
	}
};
// src/components/MessyRoomGameModal.tsx
function createMessyAudio() {
	let ctx = null;
	let musicTimer = null;
	const getCtx = () => {
		if (typeof window === "undefined") return null;
		if (!ctx) {
			const Ctx = window.AudioContext || window.webkitAudioContext;
			if (Ctx) ctx = new Ctx();
		}
		if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
		return ctx;
	};
	const tone = (freq, dur, type = "sine", vol = .08, delay = 0) => {
		const c = getCtx();
		if (!c) return;
		try {
			const t = c.currentTime + delay;
			const osc = c.createOscillator();
			const gain = c.createGain();
			osc.type = type;
			osc.frequency.setValueAtTime(freq, t);
			gain.gain.setValueAtTime(.001, t);
			gain.gain.exponentialRampToValueAtTime(vol, t + .015);
			gain.gain.exponentialRampToValueAtTime(1e-4, t + dur);
			osc.connect(gain);
			gain.connect(c.destination);
			osc.start(t);
			osc.stop(t + dur + .02);
		} catch {}
	};
	return {
		playTap: () => tone(520, .06, "sine", .06),
		playMatch: (combo) => {
			const base = 523 + Math.min(combo, 6) * 55;
			tone(base, .11, "triangle", .09);
			tone(base * 1.25, .14, "sine", .08, .05);
		},
		playCategoryComplete: () => {
			tone(587.33, .12, "triangle", .1, 0);
			tone(783.99, .14, "triangle", .1, .08);
			tone(1046.5, .24, "sine", .11, .16);
		},
		playMistake: () => {
			tone(210, .14, "sawtooth", .05);
			tone(165, .16, "sawtooth", .05, .07);
		},
		playCoin: () => {
			tone(987.77, .08, "sine", .09, 0);
			tone(1318.51, .16, "sine", .09, .06);
		},
		playWin: () => {
			[
				523.25,
				659.25,
				783.99,
				1046.5
			].forEach((f, idx) => tone(f, .22, "triangle", .11, idx * .09));
		},
		startMusic: () => {
			if (musicTimer !== null || typeof window === "undefined") return;
			const chords = [
				392,
				440,
				493.88,
				523.25,
				493.88,
				440
			];
			let step = 0;
			musicTimer = window.setInterval(() => {
				tone(chords[step % chords.length], .55, "sine", .022);
				step++;
			}, 950);
		},
		stopMusic: () => {
			if (musicTimer !== null && typeof window !== "undefined") {
				window.clearInterval(musicTimer);
				musicTimer = null;
			}
		}
	};
}
var MessyRoomGameModal = ({ isOpen, onClose, userUid, userEmail, userName, onVerifiedRewardedAd, onGameProgressEvent }) => {
	const [profile, setProfile] = (0, import_react.useState)(() => loadMessyRoomProfile(userUid));
	const [screen, setScreen] = (0, import_react.useState)("loading");
	const [playState, setPlayState] = (0, import_react.useState)(null);
	const [isPaused, setIsPaused] = (0, import_react.useState)(false);
	const [showSettingsModal, setShowSettingsModal] = (0, import_react.useState)(false);
	const [adBusy, setAdBusy] = (0, import_react.useState)(false);
	const [removeModeActive, setRemoveModeActive] = (0, import_react.useState)(false);
	const [lastCompletedCatBanner, setLastCompletedCatBanner] = (0, import_react.useState)(null);
	const [floatingFeedback, setFloatingFeedback] = (0, import_react.useState)(null);
	const [toast, setToast] = (0, import_react.useState)(null);
	const [mapEnvFilter, setMapEnvFilter] = (0, import_react.useState)("all");
	const [winCoinsBreakdown, setWinCoinsBreakdown] = (0, import_react.useState)(null);
	const audioRef = (0, import_react.useRef)(null);
	const lastSavedWonLevelRef = (0, import_react.useRef)(null);
	const todayKey = getLocalDateKey();
	const canClaimDaily = canClaimDailyCalendarToday(profile);
	const dailyPuzzleDone = profile.dailyPuzzleCompletedDate === todayKey;
	const totalStarsEarned = (0, import_react.useMemo)(() => Object.values(profile.levelStars).reduce((acc, s) => acc + s, 0), [profile.levelStars]);
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		const loaded = loadMessyRoomProfile(userUid);
		setProfile(loaded);
		setScreen("loading");
		setIsPaused(false);
		setRemoveModeActive(false);
		const t = window.setTimeout(() => setScreen("menu"), 420);
		return () => window.clearTimeout(t);
	}, [isOpen, userUid]);
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		saveMessyRoomProfile(userUid, {
			...profile,
			savedRunSnapshot: playState && playState.status === "playing" ? playState : null
		});
	}, [
		profile,
		playState,
		isOpen,
		userUid
	]);
	(0, import_react.useEffect)(() => {
		if (!audioRef.current) audioRef.current = createMessyAudio();
		if (isOpen && profile.settings.musicEnabled && !isPaused) audioRef.current.startMusic();
		else audioRef.current.stopMusic();
		return () => audioRef.current?.stopMusic();
	}, [
		isOpen,
		profile.settings.musicEnabled,
		isPaused
	]);
	(0, import_react.useEffect)(() => {
		if (!isOpen || typeof window === "undefined") return;
		window.history.pushState({ messyRoomModal: true }, "");
		const handlePop = () => {
			if (showSettingsModal) {
				setShowSettingsModal(false);
				return;
			}
			if (screen === "playing" && !isPaused && playState?.status === "playing") {
				setIsPaused(true);
				return;
			}
			if (screen !== "menu") {
				setScreen("menu");
				return;
			}
			onClose();
		};
		window.addEventListener("popstate", handlePop);
		return () => window.removeEventListener("popstate", handlePop);
	}, [
		isOpen,
		showSettingsModal,
		screen,
		isPaused,
		playState?.status,
		onClose
	]);
	(0, import_react.useEffect)(() => {
		if (!toast) return;
		const t = window.setTimeout(() => setToast(null), 3200);
		return () => window.clearTimeout(t);
	}, [toast]);
	(0, import_react.useEffect)(() => {
		if (!floatingFeedback) return;
		const t = window.setTimeout(() => setFloatingFeedback(null), 1e3);
		return () => window.clearTimeout(t);
	}, [floatingFeedback]);
	(0, import_react.useEffect)(() => {
		if (!lastCompletedCatBanner) return;
		const t = window.setTimeout(() => setLastCompletedCatBanner(null), 1500);
		return () => window.clearTimeout(t);
	}, [lastCompletedCatBanner]);
	(0, import_react.useEffect)(() => {
		if (!isOpen || screen !== "playing" || isPaused || !playState || playState.status !== "playing") return;
		if (playState.secondsRemaining === null) return;
		const interval = window.setInterval(() => {
			setPlayState((prev) => {
				if (!prev || prev.status !== "playing" || prev.secondsRemaining === null) return prev;
				if (prev.freezeSecondsRemaining > 0) return {
					...prev,
					freezeSecondsRemaining: Math.max(0, prev.freezeSecondsRemaining - 1)
				};
				const nextSec = prev.secondsRemaining - 1;
				if (nextSec <= 0) return {
					...prev,
					secondsRemaining: 0,
					status: "lost_time_up"
				};
				return {
					...prev,
					secondsRemaining: nextSec
				};
			});
		}, 1e3);
		return () => window.clearInterval(interval);
	}, [
		isOpen,
		screen,
		isPaused,
		playState?.status,
		playState?.secondsRemaining !== null
	]);
	const vibrate = (0, import_react.useCallback)((ms) => {
		if (!profile.settings.vibrationEnabled) return;
		try {
			navigator.vibrate?.(ms);
		} catch {}
	}, [profile.settings.vibrationEnabled]);
	const startLevel = (0, import_react.useCallback)((levelNum) => {
		if (profile.settings.soundEnabled) audioRef.current?.playTap();
		const fresh = initializeLevelPlayState(levelNum);
		if (profile.selectedThemeOverride) {
			const themeEnv = ROOM_ENVIRONMENTS.find((e) => e.id === profile.selectedThemeOverride);
			if (themeEnv) fresh.levelConfig = {
				...fresh.levelConfig,
				environment: themeEnv
			};
		}
		lastSavedWonLevelRef.current = null;
		setWinCoinsBreakdown(null);
		setPlayState(fresh);
		setIsPaused(false);
		setRemoveModeActive(false);
		setScreen("playing");
	}, [profile.selectedThemeOverride, profile.settings.soundEnabled]);
	const resumeSavedRun = () => {
		if (!profile.savedRunSnapshot) return;
		if (profile.settings.soundEnabled) audioRef.current?.playTap();
		lastSavedWonLevelRef.current = null;
		setWinCoinsBreakdown(null);
		setPlayState(profile.savedRunSnapshot);
		setIsPaused(false);
		setScreen("playing");
	};
	(0, import_react.useEffect)(() => {
		if (!playState || playState.status !== "won") return;
		const lvlNum = playState.levelConfig.levelNumber;
		if (lastSavedWonLevelRef.current === lvlNum) return;
		lastSavedWonLevelRef.current = lvlNum;
		if (profile.settings.soundEnabled) audioRef.current?.playWin();
		vibrate([
			30,
			40,
			60
		]);
		const stars = calculateEarnedStars(playState);
		const base = playState.levelConfig.baseCoinReward;
		const starBonus = stars === 3 ? 25 : stars === 2 ? 10 : 0;
		const nextStreak = profile.winStreak + 1;
		const streakBonus = Math.min(40, nextStreak * 5);
		const totalEarned = base + starBonus + streakBonus + playState.bonusCoinsFoundInLevel;
		setWinCoinsBreakdown({
			base,
			starBonus,
			streakBonus,
			total: totalEarned,
			stars
		});
		onGameProgressEvent?.({
			gameId: "messy_room",
			type: "level_win",
			levelNumber: lvlNum,
			stars,
			score: playState.score
		});
		setProfile((prev) => {
			const prevStars = prev.levelStars[lvlNum] || 0;
			const nextStarsMap = {
				...prev.levelStars,
				[lvlNum]: Math.max(prevStars, stars)
			};
			const prevBest = prev.levelBestScores[lvlNum] || 0;
			const nextBestScores = {
				...prev.levelBestScores,
				[lvlNum]: Math.max(prevBest, playState.score)
			};
			const nextHighest = Math.min(205, Math.max(prev.highestUnlockedLevel, lvlNum + 1));
			const nextTotalLevels = prev.totalLevelsWon + 1;
			const totalAllStars = Object.values(nextStarsMap).reduce((s, v) => s + v, 0);
			const newDiscovered = new Set(prev.discoveredObjectKeys);
			playState.objects.filter((o) => o.collected && o.specialKind === "normal").forEach((o) => {
				newDiscovered.add(o.spec.key);
			});
			const discoveredArr = Array.from(newDiscovered);
			const updatedLeaderboard = [{
				playerName: userName || "You",
				score: prev.totalScore + playState.score,
				stars: totalAllStars,
				level: nextHighest,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString()
			}, ...prev.leaderboard.filter((e) => e.playerName !== (userName || "You"))].sort((a, b) => b.score - a.score).slice(0, 15);
			const sortedItemsCount = playState.categories.reduce((s, c) => s + c.collectedCount, 0);
			return {
				...prev,
				highestUnlockedLevel: nextHighest,
				levelStars: nextStarsMap,
				levelBestScores: nextBestScores,
				coins: prev.coins + totalEarned,
				totalScore: prev.totalScore + playState.score,
				winStreak: nextStreak,
				bestWinStreak: Math.max(prev.bestWinStreak, nextStreak),
				totalLevelsWon: nextTotalLevels,
				totalObjectsSorted: prev.totalObjectsSorted + sortedItemsCount,
				discoveredObjectKeys: discoveredArr,
				dailyPuzzleCompletedDate: lvlNum === (/* @__PURE__ */ new Date()).getDate() % 25 + 1 ? todayKey : prev.dailyPuzzleCompletedDate,
				weeklyChallenges: prev.weeklyChallenges.map((ch) => {
					if (ch.id === "wk_sort_60") return {
						...ch,
						progress: ch.progress + sortedItemsCount
					};
					if (ch.id === "wk_levels_5") return {
						...ch,
						progress: ch.progress + 1
					};
					if (ch.id === "wk_stars_12") return {
						...ch,
						progress: totalAllStars
					};
					return ch;
				}),
				achievements: prev.achievements.map((ach) => {
					let p = ach.progress;
					if (ach.id === "first_clean") p = Math.max(p, nextTotalLevels);
					if (ach.id === "streak_5") p = Math.max(p, nextStreak);
					if (ach.id === "collector_30") p = Math.max(p, discoveredArr.length);
					if (ach.id === "master_25") p = Math.max(p, nextTotalLevels);
					if (ach.id === "century_100") p = Math.max(p, nextHighest);
					return {
						...ach,
						progress: p,
						unlocked: ach.unlocked || p >= ach.target
					};
				}),
				leaderboard: updatedLeaderboard,
				rewardHistory: [{
					id: `win_${lvlNum}_${Date.now()}`,
					title: `Level ${lvlNum} Complete (${stars}★)`,
					coins: totalEarned,
					createdAt: (/* @__PURE__ */ new Date()).toISOString()
				}, ...prev.rewardHistory].slice(0, 80),
				savedRunSnapshot: null
			};
		});
	}, [
		onGameProgressEvent,
		playState,
		profile.settings.soundEnabled,
		profile.winStreak,
		todayKey,
		userName,
		vibrate
	]);
	const handleRetryAfterLoss = () => {
		if (!playState) return;
		setProfile((prev) => ({
			...prev,
			winStreak: 0
		}));
		startLevel(playState.levelConfig.levelNumber);
	};
	const handleNextLevelFromWin = async () => {
		if (!playState) return;
		const completed = playState.levelConfig.levelNumber;
		await maybeShowMessyLevelInterstitial(completed, userEmail);
		const nextLvl = Math.min(205, completed + 1);
		startLevel(nextLvl);
	};
	const handleObjectTap = (objectId) => {
		if (!playState || isPaused || playState.status !== "playing") return;
		const outcome = tapRoomObject(playState, objectId);
		setPlayState(outcome.nextState);
		if (outcome.reason === "bonus_collected" || outcome.reason === "mystery_opened") {
			if (profile.settings.soundEnabled) audioRef.current?.playCoin();
			vibrate(25);
			setFloatingFeedback({
				text: outcome.rewardText || "+Bonus!",
				tone: "coin",
				id: Date.now()
			});
			return;
		}
		if (outcome.accepted) {
			if (outcome.reason === "category_completed" || outcome.reason === "level_won") {
				if (profile.settings.soundEnabled) audioRef.current?.playCategoryComplete();
				vibrate([
					20,
					25,
					30
				]);
				if (outcome.completedCategoryId) setLastCompletedCatBanner(`${OBJECT_CATEGORIES[outcome.completedCategoryId].label} Complete!`);
			} else {
				if (profile.settings.soundEnabled) audioRef.current?.playMatch(outcome.nextState.comboStreak);
				vibrate(15);
			}
			setFloatingFeedback({
				text: outcome.nextState.comboStreak >= 2 ? `+${outcome.pointsGained} COMBO x${outcome.nextState.comboStreak}` : `+${outcome.pointsGained}`,
				tone: "good",
				id: Date.now()
			});
		} else if (outcome.reason === "wrong_item_slotted" || outcome.reason === "slots_full") {
			if (profile.settings.soundEnabled) audioRef.current?.playMistake();
			vibrate([35, 30]);
			setFloatingFeedback({
				text: outcome.reason === "slots_full" ? "SLOTS FULL!" : "Wrong Category!",
				tone: "bad",
				id: Date.now()
			});
		}
	};
	const handlePeekOccluder = (occluderId) => {
		if (!playState || isPaused || playState.status !== "playing") return;
		if (profile.settings.soundEnabled) audioRef.current?.playTap();
		setPlayState(peekOccluderInRoom(playState, occluderId));
	};
	const usePowerUp = (key) => {
		if (!playState || isPaused) return;
		if ((profile.powerUps[key] || 0) <= 0) {
			setToast(`Out of ${key}! Buy more in the Coin Shop or watch a quick Rewarded Ad.`);
			return;
		}
		if (key === "removeOne") {
			if (playState.slots.length === 0) {
				setToast("Your collection slots are currently empty.");
				return;
			}
			if (!removeModeActive && playState.slots.some((s) => !s.isMatch)) {
				const res = applyRemoveOnePowerUp(playState);
				if (res.applied) {
					setPlayState(res.nextState);
					setProfile((p) => ({
						...p,
						powerUps: {
							...p.powerUps,
							removeOne: p.powerUps.removeOne - 1
						}
					}));
					if (profile.settings.soundEnabled) audioRef.current?.playTap();
					setToast("Removed unwanted item from slot!");
				}
			} else {
				setRemoveModeActive(true);
				setToast("Tap any item in the 7 slots to remove it.");
			}
			return;
		}
		let applied = false;
		let next = playState;
		if (key === "hint") {
			const r = applyHintPowerUp(playState);
			applied = r.applied;
			next = r.nextState;
		} else if (key === "extraSlot") {
			const r = applyExtraSlotPowerUp(playState);
			applied = r.applied;
			next = r.nextState;
			if (!applied) setToast("Extra 8th slot is already unlocked in this level!");
		} else if (key === "shuffle") {
			const r = applyShufflePowerUp(playState);
			applied = r.applied;
			next = r.nextState;
		} else if (key === "undo") {
			const r = applyUndoPowerUp(playState);
			applied = r.applied;
			next = r.nextState;
			if (!applied) setToast("Nothing to undo yet.");
		} else if (key === "freezeTimer") {
			const r = applyFreezeTimerPowerUp(playState);
			applied = r.applied;
			next = r.nextState;
		}
		if (applied) {
			setPlayState(next);
			setProfile((p) => ({
				...p,
				powerUps: {
					...p.powerUps,
					[key]: Math.max(0, (p.powerUps[key] || 0) - 1)
				}
			}));
			if (profile.settings.soundEnabled) audioRef.current?.playMatch(2);
			vibrate(20);
		}
	};
	const handleSlotTapInRemoveMode = (slotIndex) => {
		if (!removeModeActive || !playState) return;
		const res = applyRemoveOnePowerUp(playState, slotIndex);
		setRemoveModeActive(false);
		if (res.applied) {
			setPlayState(res.nextState);
			setProfile((p) => ({
				...p,
				powerUps: {
					...p.powerUps,
					removeOne: Math.max(0, p.powerUps.removeOne - 1)
				}
			}));
			if (profile.settings.soundEnabled) audioRef.current?.playTap();
		}
	};
	const handleWatchAd = async (placement) => {
		if (adBusy) return;
		setAdBusy(true);
		const res = await showMessyRewardedAd({
			placement,
			adNonce: `${placement}_${Date.now()}`,
			uid: userUid,
			profileSnapshot: profile
		});
		setAdBusy(false);
		if (res.status !== "reward_earned") {
			setToast(res.message);
			return;
		}
		if (res.sdkVerified && res.txId && onVerifiedRewardedAd) onVerifiedRewardedAd({
			txId: res.txId,
			format: "rewarded",
			placement: `messy_room_${placement}`,
			sdkVerified: true,
			adStatus: "reward_earned"
		});
		if (profile.settings.soundEnabled) audioRef.current?.playCoin();
		if (placement === "continue_failed_level" && playState) {
			setPlayState(applyRewardedContinueRescue(playState));
			setToast("Rescued! Wrong items cleared & +1 slot / +30s added.");
		} else if (placement === "free_hint") {
			setProfile((p) => ({
				...p,
				powerUps: {
					...p.powerUps,
					hint: p.powerUps.hint + 1
				}
			}));
			setToast("+1 Free Hint added!");
		} else if (placement === "extra_slot") {
			setProfile((p) => ({
				...p,
				powerUps: {
					...p.powerUps,
					extraSlot: p.powerUps.extraSlot + 1
				}
			}));
			setToast("+1 Extra Slot Booster added!");
		} else if (placement === "bonus_coins") {
			setProfile((p) => ({
				...p,
				coins: p.coins + 80,
				rewardHistory: [{
					id: `adcoins_${Date.now()}`,
					title: "Watched Optional Rewarded Ad",
					coins: 80,
					createdAt: (/* @__PURE__ */ new Date()).toISOString()
				}, ...p.rewardHistory].slice(0, 80)
			}));
			setToast("+80 Bonus Coins added!");
		}
	};
	const [dailyRewardAdError, setDailyRewardAdError] = (0, import_react.useState)(null);
	const handleClaimCalendarReward = async () => {
		if (adBusy) return;
		if (!canClaimDaily) {
			setToast("Today’s reward is already claimed!");
			return;
		}
		setDailyRewardAdError(null);
		setAdBusy(true);
		const res = await showMessyRewardedAd({
			placement: "daily_calendar_reward",
			adNonce: `daily_cal_${todayKey}_${Date.now()}`,
			uid: userUid,
			profileSnapshot: profile
		});
		setAdBusy(false);
		if (res.status !== "reward_earned" || !res.sdkVerified) {
			const msg = res.message || "Ad did not finish. Daily reward was not claimed — tap Retry.";
			setDailyRewardAdError(msg);
			setToast(msg);
			return;
		}
		if (res.txId && onVerifiedRewardedAd) onVerifiedRewardedAd({
			txId: res.txId,
			format: "rewarded",
			placement: "messy_room_daily_calendar_reward",
			sdkVerified: true,
			adStatus: "reward_earned"
		});
		const nextDay = profile.dailyCalendarDay % 7 + 1;
		const reward = SEVEN_DAY_CALENDAR_REWARDS[nextDay - 1];
		if (profile.settings.soundEnabled) audioRef.current?.playCoin();
		setProfile((prev) => {
			const nextPowerUps = { ...prev.powerUps };
			if (reward.bonusPowerUp) nextPowerUps[reward.bonusPowerUp] = (nextPowerUps[reward.bonusPowerUp] || 0) + 1;
			return {
				...prev,
				coins: prev.coins + reward.coins,
				dailyCalendarDay: nextDay,
				dailyLoginClaimedDate: todayKey,
				powerUps: nextPowerUps,
				rewardHistory: [{
					id: `cal_${Date.now()}`,
					title: `Day ${nextDay} Login Calendar (${reward.label})`,
					coins: reward.coins,
					createdAt: (/* @__PURE__ */ new Date()).toISOString()
				}, ...prev.rewardHistory].slice(0, 80)
			};
		});
		setToast(`Claimed Day ${nextDay}: ${reward.label}`);
	};
	const handleBuyPowerUp = (key, cost, title) => {
		if (profile.coins < cost) {
			setToast(`Need ${cost} Coins for ${title}. Complete levels or claim daily rewards!`);
			return;
		}
		if (profile.settings.soundEnabled) audioRef.current?.playCoin();
		setProfile((prev) => ({
			...prev,
			coins: prev.coins - cost,
			powerUps: {
				...prev.powerUps,
				[key]: (prev.powerUps[key] || 0) + 1
			}
		}));
		setToast(`Unlocked +1 ${title}!`);
	};
	if (!isOpen) return null;
	if (screen === "loading") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-50 bg-gradient-to-b from-[#6D28D9] via-[#7C3AED] to-[#4C1D95] text-white flex flex-col items-center justify-center p-6 select-none",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "w-24 h-24 rounded-3xl bg-white/15 border-2 border-purple-200/50 flex items-center justify-center shadow-2xl mb-4 animate-bounce",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-12 h-12 text-amber-300" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-black tracking-tight text-center",
				children: "Messy Room – Find & Sort"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-purple-200 mt-1",
				children: "Preparing 10 rooms & 205 sorting puzzles..."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "w-48 h-2.5 bg-purple-950/70 rounded-full overflow-hidden mt-5 border border-white/20",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-full w-4/5 bg-gradient-to-r from-amber-300 to-pink-400 rounded-full animate-pulse" })
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-50 bg-gradient-to-b from-[#F5F0FF] via-[#EDE4FF] to-[#E2D4FF] text-slate-900 flex flex-col overflow-hidden select-none",
		children: [
			toast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed top-14 inset-x-0 z-[80] flex justify-center px-4 pointer-events-none",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "max-w-sm bg-slate-900/95 text-white text-xs font-bold px-4 py-2.5 rounded-2xl shadow-xl border border-purple-300/40 text-center",
					children: toast
				})
			}),
			screen === "menu" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 flex flex-col max-w-md w-full mx-auto overflow-y-auto px-4 py-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: onClose,
							className: "flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white border border-purple-200 text-purple-900 text-xs font-black shadow-xs active:scale-95 transition",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "JoyEarn" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 bg-amber-100 border border-amber-300 px-3 py-1.5 rounded-2xl text-amber-900 font-black text-xs tabular-nums shadow-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Coins, { className: "w-4 h-4 text-amber-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: profile.coins })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1 bg-purple-100 border border-purple-300 px-2.5 py-1.5 rounded-2xl text-purple-900 font-black text-xs tabular-nums",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "w-3.5 h-3.5 text-amber-500 fill-amber-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: totalStarsEarned })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setShowSettingsModal(true),
									"aria-label": "Settings",
									className: "w-9 h-9 rounded-2xl bg-white border border-purple-200 flex items-center justify-center text-purple-800 shadow-xs active:scale-95",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "w-4 h-4" })
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 rounded-[28px] bg-gradient-to-br from-[#6D28D9] via-[#7C3AED] to-[#A855F7] text-white p-5 shadow-xl border-2 border-purple-300/60 relative overflow-hidden",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] font-bold text-purple-200 uppercase tracking-wider",
									children: "205 Levels · 10 Unique Rooms"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
									className: "text-2xl font-black leading-tight mt-0.5",
									children: ["Messy Room", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-amber-300 text-lg",
										children: "Find & Sort"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-purple-100 mt-1.5 max-w-[230px]",
									children: "Spot scattered treasures, fill purple category boxes, manage 7 sorting slots & restore every room!"
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-16 h-16 rounded-2xl bg-white/15 border border-white/30 flex items-center justify-center shrink-0 shadow-inner",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "w-9 h-9 text-amber-300" })
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => startLevel(profile.highestUnlockedLevel),
								className: "w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-slate-950 font-black text-base shadow-lg hover:brightness-105 active:scale-95 transition flex items-center justify-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-5 h-5 fill-current" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Play Now — Level ", profile.highestUnlockedLevel] })]
							}), profile.savedRunSnapshot && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: resumeSavedRun,
								className: "w-full py-2.5 px-4 rounded-2xl bg-white/20 hover:bg-white/30 border border-white/35 text-white font-bold text-xs flex items-center justify-center gap-2 active:scale-95 transition",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 text-amber-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"Resume Saved Room (Level ",
									profile.savedRunSnapshot.levelConfig.levelNumber,
									")"
								] })]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-2.5 mt-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setScreen("level_map"),
								className: "rounded-2xl bg-white border border-purple-200 p-3.5 text-left shadow-xs hover:border-purple-400 active:scale-95 transition",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Map$1, { className: "w-5 h-5 text-purple-700" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[11px] font-black text-purple-700 tabular-nums",
											children: [
												profile.highestUnlockedLevel,
												"/",
												205
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black text-sm text-slate-900 mt-1.5",
										children: "Level Map"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-slate-500",
										children: "10 themed rooms"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setScreen("daily_rewards"),
								className: "rounded-2xl bg-white border border-purple-200 p-3.5 text-left shadow-xs hover:border-purple-400 active:scale-95 transition relative",
								children: [
									canClaimDaily && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "absolute top-2.5 right-2.5 bg-rose-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full",
										children: "CLAIM"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gift, { className: "w-5 h-5 text-pink-600" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black text-sm text-slate-900 mt-1.5",
										children: "7-Day Rewards"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-slate-500",
										children: "Calendar & Daily Puzzle"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setScreen("shop"),
								className: "rounded-2xl bg-white border border-purple-200 p-3.5 text-left shadow-xs hover:border-purple-400 active:scale-95 transition",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "w-5 h-5 text-amber-600" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black text-sm text-slate-900 mt-1.5",
										children: "Coin Shop"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-slate-500",
										children: "Boosters & Power-ups"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setScreen("challenges"),
								className: "rounded-2xl bg-white border border-purple-200 p-3.5 text-left shadow-xs hover:border-purple-400 active:scale-95 transition",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-5 h-5 text-indigo-600" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black text-sm text-slate-900 mt-1.5",
										children: "Challenges & Ranks"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-slate-500",
										children: "Badges & Leaderboard"
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-2.5 mt-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => startLevel((/* @__PURE__ */ new Date()).getDate() % 25 + 1),
							className: "rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-3 text-left shadow-sm active:scale-95 transition",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs font-black",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Daily Puzzle" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-4 h-4 text-amber-300" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] text-purple-100 mt-0.5",
								children: dailyPuzzleDone ? "Completed Today ★" : "Today’s Special Room"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setScreen("collection"),
							className: "rounded-2xl bg-white border border-purple-200 p-3 text-left shadow-xs active:scale-95 transition",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs font-black text-slate-900",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Themes & Items" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-4 h-4 text-purple-600" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] text-slate-500 mt-0.5",
								children: [
									profile.discoveredObjectKeys.length,
									"/",
									OBJECT_CATALOG.length,
									" Discovered"
								]
							})]
						})]
					})
				]
			}),
			screen === "level_map" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 flex flex-col max-w-md w-full mx-auto overflow-hidden",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-4 py-3 bg-white border-b border-purple-200 flex items-center justify-between",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setScreen("menu"),
								className: "w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center text-purple-900",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-black text-sm text-slate-900",
									children: "205 Puzzle Levels"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-slate-500",
									children: ["Unlocked up to Level ", profile.highestUnlockedLevel]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs font-black text-amber-700 bg-amber-100 px-2.5 py-1 rounded-xl",
								children: ["★ ", totalStarsEarned]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-3 py-2 bg-purple-50 border-b border-purple-200 flex gap-1.5 overflow-x-auto",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setMapEnvFilter("all"),
							className: `px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${mapEnvFilter === "all" ? "bg-purple-700 text-white" : "bg-white text-slate-700 border border-purple-200"}`,
							children: "All 205"
						}), ROOM_ENVIRONMENTS.map((env) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setMapEnvFilter(env.id),
							className: `px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${mapEnvFilter === env.id ? "bg-purple-700 text-white" : "bg-white text-slate-700 border border-purple-200"}`,
							children: env.name
						}, env.id))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 overflow-y-auto p-3 grid grid-cols-4 gap-2",
						children: Array.from({ length: 205 }, (_, idx) => idx + 1).filter((lvl) => mapEnvFilter === "all" || getLevelConfig(lvl).environment.id === mapEnvFilter).map((lvl) => {
							const cfg = getLevelConfig(lvl);
							const unlocked = lvl <= profile.highestUnlockedLevel;
							const stars = profile.levelStars[lvl] || 0;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								disabled: !unlocked,
								onClick: () => startLevel(lvl),
								className: `rounded-2xl p-2 border text-center transition flex flex-col items-center justify-center min-h-[74px] ${!unlocked ? "bg-slate-200/70 border-slate-300 text-slate-400 cursor-not-allowed" : lvl === profile.highestUnlockedLevel ? "bg-gradient-to-b from-purple-600 to-purple-800 border-amber-300 text-white shadow-md active:scale-95" : "bg-white border-purple-200 text-slate-900 hover:border-purple-500 active:scale-95"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[9px] font-bold uppercase opacity-75 truncate w-full",
										children: cfg.isBonusLevel ? "Bonus" : cfg.difficultyTier
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-base font-black tabular-nums leading-tight mt-0.5",
										children: unlocked ? lvl : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-4 h-4 mx-auto my-0.5" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex items-center gap-0.5 mt-1",
										children: [
											1,
											2,
											3
										].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `w-2.5 h-2.5 ${s <= stars ? "text-amber-400 fill-amber-400" : "text-slate-300/60"}` }, s))
									})
								]
							}, lvl);
						})
					})
				]
			}),
			screen === "playing" && playState && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 flex flex-col max-w-md w-full mx-auto overflow-hidden bg-[#2E1065] text-white relative",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "px-3 pt-2.5 pb-1.5 flex items-center justify-between gap-2 bg-[#3B0764]/90 border-b border-purple-400/30",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setIsPaused(true),
								"aria-label": "Pause",
								className: "w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center active:scale-95",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "w-4 h-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 min-w-0 text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] font-bold text-purple-200 truncate",
									children: [
										"Lv.",
										playState.levelConfig.levelNumber,
										" · ",
										playState.levelConfig.environment.name
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs font-black truncate",
									children: playState.levelConfig.title
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [playState.secondsRemaining !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-black tabular-nums border ${playState.freezeSecondsRemaining > 0 ? "bg-cyan-400/25 border-cyan-300 text-cyan-200" : playState.secondsRemaining <= 15 ? "bg-rose-500/40 border-rose-300 text-rose-100 animate-pulse" : "bg-purple-900/80 border-purple-300/30 text-white"}`,
									children: [playState.freezeSecondsRemaining > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Snowflake, { className: "w-3.5 h-3.5 text-cyan-200" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3.5 h-3.5 text-amber-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [playState.secondsRemaining, "s"] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1 bg-amber-400/20 border border-amber-300/40 px-2.5 py-1 rounded-xl text-xs font-black text-amber-300 tabular-nums",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Coins, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: profile.coins })]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "px-2.5 pt-2 pb-1.5 bg-gradient-to-b from-[#4C1D95] to-[#3B0764]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid gap-1.5",
							style: { gridTemplateColumns: `repeat(${playState.categories.length}, minmax(0, 1fr))` },
							children: playState.categories.map((cat) => {
								const def = OBJECT_CATEGORIES[cat.categoryId];
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `rounded-2xl p-2 border-2 transition-all text-center relative overflow-hidden ${cat.completed ? "bg-gradient-to-b from-purple-500 to-fuchsia-700 border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.45)]" : "bg-gradient-to-b from-[#7E22CE] to-[#581C87] border-purple-300/60 shadow-md"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryIconSvg, {
											categoryId: cat.categoryId,
											className: "w-4 h-4 shrink-0"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] font-black truncate",
											children: def.shortLabel
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-1 flex items-center justify-center gap-1",
										children: cat.completed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-0.5 text-amber-300",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "w-3 h-3 fill-amber-300" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "w-3.5 h-3.5 fill-amber-300" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "w-3 h-3 fill-amber-300" })
											]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs font-black tabular-nums bg-purple-950/60 px-2 py-0.5 rounded-lg border border-purple-300/30",
											children: [
												cat.collectedCount,
												"/",
												cat.targetCount
											]
										})
									})]
								}, cat.categoryId);
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 bg-[#1E093E]/90 border-2 border-purple-400/45 rounded-2xl p-1.5 shadow-inner",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid gap-1.5",
								style: { gridTemplateColumns: `repeat(${playState.maxSlots}, minmax(0, 1fr))` },
								children: Array.from({ length: playState.maxSlots }).map((_, idx) => {
									const slotItem = playState.slots[idx];
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: !removeModeActive || !slotItem,
										onClick: () => handleSlotTapInRemoveMode(idx),
										className: `h-11 rounded-xl border flex items-center justify-center relative transition-all ${!slotItem ? "bg-purple-950/70 border-purple-500/35 border-dashed" : !slotItem.isMatch ? "bg-rose-500/30 border-rose-400 shadow-sm" : "bg-purple-400/25 border-purple-200/70 shadow-sm"} ${removeModeActive && slotItem ? "ring-2 ring-amber-300 animate-pulse cursor-pointer" : ""}`,
										children: slotItem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-8 h-8 p-0.5 animate-game-tile-pop",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessyObjectSvg, { spec: slotItem.spec })
										}, slotItem.objectId)
									}, idx);
								})
							}), removeModeActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-center text-[10px] font-bold text-amber-300 mt-1",
								children: "Tap any slotted item to remove it & free space"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
						className: "relative flex-1 min-h-0 overflow-hidden bg-slate-900",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoomBackdropSvg, { env: playState.levelConfig.environment }),
							playState.freezeSecondsRemaining > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-0 z-30 border-4 border-cyan-300/80 bg-cyan-300/10" }),
							lastCompletedCatBanner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "pointer-events-none absolute top-3 inset-x-0 z-40 flex justify-center animate-badge-pop",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 px-4 py-1.5 rounded-full text-xs font-black shadow-xl border-2 border-white",
									children: [
										"★ ",
										lastCompletedCatBanner,
										" ★"
									]
								})
							}),
							floatingFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "pointer-events-none absolute top-12 inset-x-0 z-40 flex justify-center animate-float-up-points",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `px-3 py-1 rounded-full text-xs font-black shadow-lg border ${floatingFeedback.tone === "bad" ? "bg-rose-600 text-white border-rose-200" : floatingFeedback.tone === "coin" ? "bg-amber-400 text-slate-950 border-white" : "bg-purple-700 text-white border-purple-200"}`,
									children: floatingFeedback.text
								})
							}, floatingFeedback.id),
							playState.occluders.map((occ) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OccluderPropView, {
								prop: occ,
								isPeeked: playState.peekedOccluderIds.includes(occ.id),
								onPeek: () => handlePeekOccluder(occ.id)
							}, occ.id)),
							playState.objects.map((obj) => {
								if (obj.collected) return null;
								const isHighlighted = playState.highlightedObjectId === obj.objectId;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => handleObjectTap(obj.objectId),
									"aria-label": obj.spec.name,
									style: {
										left: `${obj.xPct}%`,
										top: `${obj.yPct}%`,
										width: `${obj.spec.width}px`,
										height: `${obj.spec.height}px`,
										zIndex: isHighlighted ? 35 : obj.zIndex,
										transform: `translate(-50%, -50%) rotate(${obj.rotationDeg}deg) scale(${isHighlighted ? 1.24 : obj.scale})`
									},
									className: `absolute transition-all duration-150 active:scale-75 hover:scale-110 cursor-pointer drop-shadow-[0_4px_4px_rgba(0,0,0,0.4)] ${isHighlighted ? "ring-4 ring-amber-300 rounded-2xl bg-amber-300/30 animate-pulse" : ""}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessyObjectSvg, {
										spec: obj.spec,
										specialKind: obj.specialKind
									})
								}, obj.objectId);
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
						className: "px-2 py-2 bg-[#230B4E] border-t border-purple-400/35 grid grid-cols-6 gap-1.5",
						children: [
							{
								key: "hint",
								label: "Hint",
								icon: Lightbulb
							},
							{
								key: "extraSlot",
								label: "+Slot",
								icon: SquarePlus
							},
							{
								key: "shuffle",
								label: "Shuffle",
								icon: Shuffle
							},
							{
								key: "undo",
								label: "Undo",
								icon: Undo2
							},
							{
								key: "removeOne",
								label: "Remove",
								icon: Trash2
							},
							{
								key: "freezeTimer",
								label: "Freeze",
								icon: Snowflake
							}
						].map((btn) => {
							const Icon = btn.icon;
							const count = profile.powerUps[btn.key] || 0;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => usePowerUp(btn.key),
								className: `relative rounded-xl py-1.5 px-1 flex flex-col items-center justify-center border transition active:scale-95 ${count > 0 ? "bg-purple-800/80 hover:bg-purple-700 border-purple-300/40 text-white" : "bg-purple-950/60 border-white/15 text-purple-300/60"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "absolute -top-1.5 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-amber-400 text-slate-950 text-[9px] font-black flex items-center justify-center",
										children: count
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-4 h-4" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[9px] font-bold mt-0.5 truncate w-full text-center",
										children: btn.label
									})
								]
							}, btn.key);
						})
					}),
					playState.status === "won" && winCoinsBreakdown && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-full max-w-sm rounded-[28px] bg-gradient-to-b from-[#6D28D9] to-[#3B0764] border-2 border-amber-300 p-5 text-center text-white shadow-2xl animate-badge-pop",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-center justify-center gap-2 mb-2",
									children: [
										1,
										2,
										3
									].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `w-10 h-10 ${s <= winCoinsBreakdown.stars ? "text-amber-300 fill-amber-300 drop-shadow-[0_0_10px_rgba(251,191,36,0.7)]" : "text-purple-900"}` }, s))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-2xl font-black",
									children: "Room Sparkles!"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-purple-200 mt-0.5",
									children: [
										"Level ",
										playState.levelConfig.levelNumber,
										" Complete · Score ",
										playState.score
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 rounded-2xl bg-purple-950/70 border border-purple-300/30 p-3 space-y-1.5 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-purple-200",
												children: "Level Reward"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-black text-amber-300",
												children: [
													"+",
													winCoinsBreakdown.base,
													" Coins"
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-purple-200",
												children: "Star Mastery Bonus"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-black text-amber-300",
												children: [
													"+",
													winCoinsBreakdown.starBonus,
													" Coins"
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-purple-200",
												children: "Win Streak Bonus"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-black text-amber-300",
												children: [
													"+",
													winCoinsBreakdown.streakBonus,
													" Coins"
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "border-t border-white/15 pt-1.5 flex justify-between text-sm font-black",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Total Earned" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-amber-300",
												children: [
													"+",
													winCoinsBreakdown.total,
													" Coins"
												]
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: handleNextLevelFromWin,
									className: "w-full mt-4 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-black text-sm shadow-lg active:scale-95 transition",
									children: "Next Level →"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setScreen("menu"),
									className: "w-full mt-2 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-xs font-bold",
									children: "Back to Menu"
								})
							]
						})
					}),
					(playState.status === "lost_slots_full" || playState.status === "lost_time_up") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-full max-w-sm rounded-[28px] bg-gradient-to-b from-[#581C87] to-[#2E1065] border-2 border-rose-300/60 p-5 text-center text-white shadow-2xl",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-2xl font-black text-rose-200",
									children: playState.status === "lost_slots_full" ? "Collection Slots Full!" : "Time Is Up!"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-purple-200 mt-1",
									children: playState.status === "lost_slots_full" ? "Watch an optional Ad to clear wrong items & unlock Extra Space, or retry cleanly." : "Watch an optional Ad for +30s Extra Time, or try this room again."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => handleWatchAd("continue_failed_level"),
									disabled: adBusy,
									className: "w-full mt-4 py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-black text-sm shadow-lg active:scale-95 transition flex items-center justify-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4 fill-current" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: adBusy ? "Loading Ad..." : "Watch Ad & Continue" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: handleRetryAfterLoss,
									className: "w-full mt-2.5 py-3 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/25 text-sm font-black flex items-center justify-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Retry Level" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setScreen("menu"),
									className: "w-full mt-2 py-2 text-xs font-bold text-purple-200 hover:text-white",
									children: "Return to Menu"
								})
							]
						})
					}),
					isPaused && playState.status === "playing" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-full max-w-xs rounded-[28px] bg-gradient-to-b from-[#6D28D9] to-[#3B0764] border-2 border-purple-300/60 p-5 text-center text-white shadow-2xl space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-xl font-black",
									children: "Game Paused"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setIsPaused(false),
									className: "w-full py-3 rounded-2xl bg-amber-400 text-slate-950 font-black text-sm",
									children: "Resume"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => startLevel(playState.levelConfig.levelNumber),
									className: "w-full py-2.5 rounded-2xl bg-white/15 text-sm font-bold",
									children: "Restart Level"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setShowSettingsModal(true),
									className: "w-full py-2.5 rounded-2xl bg-white/15 text-sm font-bold",
									children: "Settings & Audio"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => {
										setIsPaused(false);
										setScreen("menu");
									},
									className: "w-full py-2.5 rounded-2xl bg-white/10 text-xs font-bold text-purple-200",
									children: "Save & Exit to Menu"
								})
							]
						})
					})
				]
			}),
			screen === "shop" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 flex flex-col max-w-md w-full mx-auto overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-3 bg-white border-b border-purple-200 flex items-center justify-between",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setScreen("menu"),
							className: "w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center text-purple-900",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-black text-sm text-slate-900",
							children: "Coin Shop & Boosters"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1 bg-amber-100 px-2.5 py-1 rounded-xl text-xs font-black text-amber-800",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Coins, { className: "w-3.5 h-3.5" }),
								" ",
								profile.coins
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-4 space-y-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-gradient-to-r from-purple-700 to-indigo-700 text-white p-3.5 space-y-2 shadow-md",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-black",
							children: "Free Rewards via Optional AdMob Video"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-3 gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									disabled: adBusy,
									onClick: () => handleWatchAd("free_hint"),
									className: "py-2 px-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-[10px] font-black",
									children: "Ad → +1 Hint"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									disabled: adBusy,
									onClick: () => handleWatchAd("extra_slot"),
									className: "py-2 px-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-[10px] font-black",
									children: "Ad → +1 Slot"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									disabled: adBusy,
									onClick: () => handleWatchAd("bonus_coins"),
									className: "py-2 px-1.5 rounded-xl bg-amber-400 text-slate-950 text-[10px] font-black",
									children: "Ad → +80 Coins"
								})
							]
						})]
					}), POWERUP_SHOP_CATALOG.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white border border-purple-200 p-3.5 flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-sm font-black text-slate-900",
								children: [
									item.title,
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-purple-700",
										children: [
											"(",
											profile.powerUps[item.key] || 0,
											")"
										]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] text-slate-500",
								children: item.description
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => handleBuyPowerUp(item.key, item.costCoins, item.title),
							className: "shrink-0 px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black",
							children: [item.costCoins, " Coins"]
						})]
					}, item.key))]
				})]
			}),
			screen === "daily_rewards" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 flex flex-col max-w-md w-full mx-auto overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-3 bg-white border-b border-purple-200 flex items-center justify-between",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setScreen("menu"),
							className: "w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center text-purple-900",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-black text-sm text-slate-900",
							children: "7-Day Login Rewards"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs font-black text-amber-700 bg-amber-100 px-2.5 py-1 rounded-xl",
							children: [profile.coins, " Coins"]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-4 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 gap-2.5",
							children: SEVEN_DAY_CALENDAR_REWARDS.map((r) => {
								const claimed = r.day <= profile.dailyCalendarDay;
								const isNext = r.day === profile.dailyCalendarDay % 7 + 1;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `rounded-2xl p-3 border text-center ${r.day === 7 ? "col-span-2" : ""} ${claimed ? "bg-emerald-50 border-emerald-300 text-emerald-900" : isNext && canClaimDaily ? "bg-purple-700 border-amber-300 text-white shadow-md" : "bg-white border-purple-200 text-slate-700"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[11px] font-black uppercase",
											children: ["Day ", r.day]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs font-bold mt-1",
											children: r.label
										}),
										claimed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-600 mx-auto mt-1" })
									]
								}, r.day);
							})
						}),
						dailyRewardAdError && canClaimDaily && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-2xl bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-800",
							children: dailyRewardAdError
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => {
								handleClaimCalendarReward();
							},
							disabled: !canClaimDaily || adBusy,
							className: `w-full py-3.5 rounded-2xl font-black text-sm shadow-md ${canClaimDaily ? "bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 active:scale-95 disabled:opacity-60" : "bg-slate-200 text-slate-500 cursor-not-allowed"}`,
							children: adBusy ? "Watching Ad..." : canClaimDaily ? dailyRewardAdError ? "Retry Ad & Claim Today’s Reward" : "Watch Ad & Claim Today’s Reward" : "Already Claimed Today"
						})
					]
				})]
			}),
			screen === "challenges" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 flex flex-col max-w-md w-full mx-auto overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-3 bg-white border-b border-purple-200 flex items-center justify-between",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setScreen("menu"),
							className: "w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center text-purple-900",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-black text-sm text-slate-900",
							children: "Challenges & Badges"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs font-black text-purple-700",
							children: ["Streak ", profile.winStreak]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-4 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xs font-black uppercase tracking-wider text-purple-900 mb-2",
							children: "Weekly Challenges"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2",
							children: profile.weeklyChallenges.map((ch) => {
								const ready = ch.progress >= ch.target && !ch.claimed;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl bg-white border border-purple-200 p-3 flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-black text-slate-900",
										children: ch.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-slate-500",
										children: [
											Math.min(ch.progress, ch.target),
											" / ",
											ch.target
										]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										disabled: !ready,
										onClick: () => {
											setProfile((p) => ({
												...p,
												coins: p.coins + ch.rewardCoins,
												weeklyChallenges: p.weeklyChallenges.map((c) => c.id === ch.id ? {
													...c,
													claimed: true
												} : c)
											}));
											setToast(`+${ch.rewardCoins} Coins claimed!`);
										},
										className: `px-3 py-1.5 rounded-xl text-xs font-black ${ch.claimed ? "bg-emerald-100 text-emerald-700" : ready ? "bg-amber-400 text-slate-950" : "bg-slate-100 text-slate-400"}`,
										children: ch.claimed ? "Done" : `+${ch.rewardCoins}`
									})]
								}, ch.id);
							})
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xs font-black uppercase tracking-wider text-purple-900 mb-2",
							children: "Achievement Badges"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2",
							children: profile.achievements.map((ach) => {
								const ready = ach.unlocked && !ach.claimed;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl bg-white border border-purple-200 p-3 flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Award, { className: `w-5 h-5 ${ach.unlocked ? "text-amber-500" : "text-slate-300"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs font-black text-slate-900",
											children: ach.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[11px] text-slate-500",
											children: ach.description
										})] })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										disabled: !ready,
										onClick: () => {
											setProfile((p) => ({
												...p,
												coins: p.coins + ach.rewardCoins,
												achievements: p.achievements.map((a) => a.id === ach.id ? {
													...a,
													claimed: true
												} : a)
											}));
											setToast(`+${ach.rewardCoins} Badge Coins claimed!`);
										},
										className: `px-3 py-1.5 rounded-xl text-xs font-black ${ach.claimed ? "bg-emerald-100 text-emerald-700" : ready ? "bg-amber-400 text-slate-950" : "bg-slate-100 text-slate-400"}`,
										children: ach.claimed ? "Claimed" : `+${ach.rewardCoins}`
									})]
								}, ach.id);
							})
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xs font-black uppercase tracking-wider text-purple-900 mb-2",
							children: "Leaderboard"
						}), profile.leaderboard.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-2xl bg-white border border-purple-200 p-4 text-center text-xs text-slate-500",
							children: "Complete your first room to record your high score!"
						}) : profile.leaderboard.map((entry, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-white border border-purple-200 px-3 py-2 flex items-center justify-between text-xs mb-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-black text-slate-900",
								children: [
									"#",
									idx + 1,
									" ",
									entry.playerName,
									" (Lv.",
									entry.level,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-black text-purple-700 tabular-nums",
								children: [entry.score.toLocaleString(), " pts"]
							})]
						}, idx))] })
					]
				})]
			}),
			screen === "collection" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 flex flex-col max-w-md w-full mx-auto overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-3 bg-white border-b border-purple-200 flex items-center justify-between",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setScreen("menu"),
							className: "w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center text-purple-900",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-black text-sm text-slate-900",
							children: "Room Themes & Collection"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs font-black text-amber-700",
							children: [profile.coins, " Coins"]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-4 space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-xs font-black uppercase tracking-wider text-purple-900 mb-2",
						children: "Unlockable Room Themes"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 gap-2",
						children: ROOM_ENVIRONMENTS.map((env) => {
							const unlocked = profile.unlockedThemes.includes(env.id);
							const active = profile.selectedThemeOverride === env.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-white border border-purple-200 p-3 flex flex-col justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-full h-3 rounded-full mb-2",
									style: { background: `linear-gradient(90deg, ${env.wallTop}, ${env.accentColor})` }
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs font-black text-slate-900",
									children: env.name
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => {
										if (unlocked) setProfile((p) => ({
											...p,
											selectedThemeOverride: active ? null : env.id
										}));
										else if (profile.coins >= env.unlockCostCoins) {
											setProfile((p) => ({
												...p,
												coins: p.coins - env.unlockCostCoins,
												unlockedThemes: [...p.unlockedThemes, env.id],
												selectedThemeOverride: env.id
											}));
											setToast(`Unlocked ${env.name} theme!`);
										} else setToast(`Need ${env.unlockCostCoins} Coins to unlock ${env.name}.`);
									},
									className: `mt-2 w-full py-1.5 rounded-xl text-[11px] font-black ${active ? "bg-emerald-600 text-white" : unlocked ? "bg-purple-100 text-purple-900" : "bg-amber-400 text-slate-950"}`,
									children: active ? "Active Theme" : unlocked ? "Use Theme" : `Unlock ${env.unlockCostCoins}`
								})]
							}, env.id);
						})
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-xs font-black uppercase tracking-wider text-purple-900 mb-2",
						children: [
							"Discovered Objects (",
							profile.discoveredObjectKeys.length,
							"/",
							OBJECT_CATALOG.length,
							")"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-5 gap-2",
						children: OBJECT_CATALOG.map((obj) => {
							const found = profile.discoveredObjectKeys.includes(obj.key);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								title: found ? obj.name : "Undiscovered",
								className: `rounded-xl p-1.5 border flex flex-col items-center ${found ? "bg-white border-purple-200" : "bg-slate-200/70 border-slate-300 opacity-50"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-8 h-8",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessyObjectSvg, { spec: obj })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[8px] font-bold text-center truncate w-full mt-0.5",
									children: found ? obj.name : "???"
								})]
							}, obj.key);
						})
					})] })]
				})]
			}),
			showSettingsModal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-xs rounded-[28px] bg-white text-slate-900 p-5 shadow-2xl border-2 border-purple-200 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-black text-base",
								children: "Messy Room Settings"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setShowSettingsModal(false),
								className: "w-8 h-8 rounded-xl bg-purple-100 flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4 text-purple-900" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setProfile((p) => ({
								...p,
								settings: {
									...p.settings,
									soundEnabled: !p.settings.soundEnabled
								}
							})),
							className: "w-full rounded-2xl p-3 bg-purple-50 border border-purple-200 flex items-center justify-between text-xs font-black",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-2",
								children: [profile.settings.soundEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-4 h-4 text-purple-700" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "w-4 h-4 text-slate-500" }), "Sound Effects"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: profile.settings.soundEnabled ? "ON" : "OFF" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setProfile((p) => ({
								...p,
								settings: {
									...p.settings,
									musicEnabled: !p.settings.musicEnabled
								}
							})),
							className: "w-full rounded-2xl p-3 bg-purple-50 border border-purple-200 flex items-center justify-between text-xs font-black",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Music, { className: "w-4 h-4 text-purple-700" }), "Background Music"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: profile.settings.musicEnabled ? "ON" : "OFF" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setProfile((p) => ({
								...p,
								settings: {
									...p.settings,
									vibrationEnabled: !p.settings.vibrationEnabled
								}
							})),
							className: "w-full rounded-2xl p-3 bg-purple-50 border border-purple-200 flex items-center justify-between text-xs font-black",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-4 h-4 text-purple-700" }), "Haptic Vibration"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: profile.settings.vibrationEnabled ? "ON" : "OFF" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-xl bg-slate-100 p-2.5 text-[11px] text-slate-600",
							children: "In-game Messy Room Coins are virtual game currency only (not withdrawable cash)."
						})
					]
				})
			})
		]
	});
};
export { MessyRoomGameModal };
